import type { AppState } from '../types';
import { mergeAppStates } from './syncMerge';

export interface CloudPullResult {
  payload: Partial<AppState> | null;
  updatedAt: string | null;
  rev?: number;
}

export type CloudPushResult =
  | {
      ok: true;
      rev?: number;
      updatedAt?: string | null;
    }
  | {
      ok: false;
      conflict: true;
      payload?: Partial<AppState> | null;
      updatedAt?: string | null;
      rev: number;
    };

export interface CloudAdapter {
  pull: () => Promise<CloudPullResult>;
  push: (state: AppState, expectedRev: number) => Promise<CloudPushResult | void>;
}

export interface SyncCoordinatorHooks {
  adapter: CloudAdapter;
  hydrate: (raw: Partial<AppState>) => AppState;
  getLocalState: () => AppState;
  commitMergedState: (merged: AppState) => void;
  hasPendingOfflineFlag: () => boolean;
  setPendingOfflineFlag: (pending: boolean) => void;
  isOnline: () => boolean;
  hasLocalStorageError?: () => boolean;
  resumeReplacement?: boolean;
  onReplacementConfirmed?: () => void;
}

export interface SyncRunOutcome {
  status: 'synced' | 'offline' | 'error' | 'storage_error';
  pushed: boolean;
  pulled: boolean;
  mergedLocalEditsDuringFlight: boolean;
  conflictRetries: number;
  remoteRev: number;
  errorMessage?: string;
}

const MAX_CAS_RETRIES = 8;

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

function statesEqualIgnoringRev(a: AppState, b: AppState): boolean {
  const { rev: _ra, ...restA } = a;
  const { rev: _rb, ...restB } = b;
  return canonicalJson(restA) === canonicalJson(restB);
}

function safeErrorMessage(error: unknown): string {
  const rawMessage =
    error instanceof Error
      ? error.message
      : error && typeof error === 'object' && typeof (error as { message?: unknown }).message === 'string'
        ? (error as { message: string }).message
        : '';
  const message = rawMessage
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/(p_secret|secret|api[_-]?key|token|password|authorization)\s*[:=]\s*[^\s,;]+/gi, '$1=[redigido]')
    .trim()
    .slice(0, 240);
  return message || 'Falha ao sincronizar com a nuvem.';
}

/**
 * Coordenador serializado (single-flight) com controle atômico de concorrência CAS (Seção 1):
 * - Serializa operações dentro do dispositivo (evita chamadas paralelas e respostas fora de ordem).
 * - Envia `expectedRev` ao remoto; se outro dispositivo gravou concorrentemente, recebe `conflict: true`,
 *   reconcilia contra o estado remoto mais recente + estado local mais recente e tenta novamente até convergir.
 * - Nunca reporta 'synced' quando há falha real de persistência local ou conflito não resolvido.
 */
export class SyncCoordinator {
  private hooks: SyncCoordinatorHooks;
  private inFlight: Promise<SyncRunOutcome> | null = null;
  private pendingPush = false;
  private pendingPull = false;
  private pendingReplaceSnapshot = false;
  private lastRemoteUpdatedAt: string | null = null;
  private lastRemoteRev = 0;
  private localMutationEpoch = 0;

  constructor(hooks: SyncCoordinatorHooks) {
    this.hooks = hooks;
    if (hooks.resumeReplacement) this.pendingReplaceSnapshot = this.pendingPush = true;
  }

  markLocalMutation(): void {
    this.localMutationEpoch++;
    this.pendingPush = true;
  }

  getLastRemoteUpdatedAt(): string | null {
    return this.lastRemoteUpdatedAt;
  }

  getLastRemoteRev(): number {
    return this.lastRemoteRev;
  }

  async pullAndReconcile(): Promise<SyncRunOutcome> {
    this.pendingPull = true;
    return this.drain();
  }

  async pushDirty(): Promise<SyncRunOutcome> {
    this.pendingPush = true;
    return this.drain();
  }

  /**
   * Replaces the cloud snapshot with the current local state. The pull is used only
   * to obtain the CAS revision; cloud data is never merged into this replacement.
   */
  async replaceSnapshot(): Promise<SyncRunOutcome> {
    this.pendingReplaceSnapshot = true;
    this.pendingPush = true;
    return this.drain();
  }

  private drain(): Promise<SyncRunOutcome> {
    if (this.inFlight) return this.inFlight;
    this.inFlight = this.runLoop().finally(() => {
      this.inFlight = null;
    });
    return this.inFlight;
  }

  private async runLoop(): Promise<SyncRunOutcome> {
    const lastOutcome: SyncRunOutcome = {
      status: 'synced',
      pushed: false,
      pulled: false,
      mergedLocalEditsDuringFlight: false,
      conflictRetries: 0,
      remoteRev: this.lastRemoteRev
    };

    let guard = 0;
    drainQueue: while ((this.pendingPull || this.pendingPush) && guard < 10) {
      guard++;
      const doPush = this.pendingPush;
      const doReplaceSnapshot = this.pendingReplaceSnapshot;
      this.pendingPull = false;
      this.pendingPush = false;
      this.pendingReplaceSnapshot = false;

      if (!this.hooks.isOnline()) {
        if (doPush) this.hooks.setPendingOfflineFlag(true);
        if (doReplaceSnapshot) {
          this.pendingReplaceSnapshot = true;
          this.pendingPush = true;
        }
        return { ...lastOutcome, status: 'offline' };
      }

      if (this.hooks.hasLocalStorageError?.()) {
        if (doPush) this.hooks.setPendingOfflineFlag(true);
        if (doReplaceSnapshot) {
          this.pendingReplaceSnapshot = true;
          this.pendingPush = true;
        }
        return { ...lastOutcome, status: 'storage_error' };
      }

      try {
        const epochBeforePull = this.localMutationEpoch;
        const pulled = await this.hooks.adapter.pull();
        lastOutcome.pulled = true;

        let remotePayload = pulled.payload;
        let remoteUpdatedAt = pulled.updatedAt;
        let expectedRev = typeof pulled.rev === 'number' ? pulled.rev : (remotePayload?.rev ?? 0);

        if (this.localMutationEpoch !== epochBeforePull) {
          lastOutcome.mergedLocalEditsDuringFlight = true;
        }

        // Loop atômico de reconciliação + CAS push (trata conflito real entre 2+ dispositivos!)
        let casAttempt = 0;
        let committed = false;

        while (casAttempt < MAX_CAS_RETRIES) {
          // A restore supersedes any pull or conflict response already in flight.
          if (this.pendingReplaceSnapshot) continue drainQueue;
          casAttempt++;
          const latestLocal = this.hooks.getLocalState();
          const hadOfflinePending = this.hooks.hasPendingOfflineFlag();

          let candidateToPush: AppState;
          let needsPush = false;

          if (doReplaceSnapshot) {
            candidateToPush = {
              ...latestLocal,
              rev: expectedRev + 1,
              updatedAt: latestLocal.updatedAt || new Date().toISOString()
            };
            needsPush = true;
          } else if (remotePayload) {
            const hydratedRemote = this.hooks.hydrate(remotePayload);
            const merged = mergeAppStates(latestLocal, hydratedRemote);
            const differsFromRemote =
              doPush ||
              hadOfflinePending ||
              casAttempt > 1 ||
              !statesEqualIgnoringRev(merged, hydratedRemote);

            candidateToPush = {
              ...merged,
              rev: expectedRev + (differsFromRemote ? 1 : 0)
            };
            this.hooks.commitMergedState(
              differsFromRemote ? candidateToPush : { ...merged, rev: expectedRev }
            );
            needsPush = differsFromRemote;
          } else {
            candidateToPush = {
              ...latestLocal,
              rev: expectedRev + 1,
              updatedAt: latestLocal.updatedAt || new Date().toISOString()
            };
            needsPush = true;
          }

          if (!needsPush) {
            this.lastRemoteRev = expectedRev;
            this.lastRemoteUpdatedAt = remoteUpdatedAt || candidateToPush.updatedAt;
            lastOutcome.remoteRev = expectedRev;
            this.hooks.setPendingOfflineFlag(false);
            committed = true;
            break;
          }

          const epochBeforePush = this.localMutationEpoch;
          const pushRes = await this.hooks.adapter.push(candidateToPush, expectedRev);

          if (pushRes && pushRes.ok === false && pushRes.conflict === true) {
            // Conflito CAS real detectado: outro dispositivo gravou entre nosso pull e nosso push!
            lastOutcome.conflictRetries++;
            if (pushRes.payload !== undefined) {
              remotePayload = pushRes.payload;
              remoteUpdatedAt = pushRes.updatedAt ?? null;
              expectedRev = pushRes.rev;
            } else {
              // Se o servidor não devolveu payload no conflito, faz nova leitura explícita
              const freshPull = await this.hooks.adapter.pull();
              remotePayload = freshPull.payload;
              remoteUpdatedAt = freshPull.updatedAt;
              expectedRev = typeof freshPull.rev === 'number' ? freshPull.rev : pushRes.rev;
            }
            continue;
          }

          const confirmedRev =
            pushRes && pushRes.ok === true && typeof pushRes.rev === 'number'
              ? pushRes.rev
              : expectedRev + 1;
          this.lastRemoteRev = confirmedRev;
          this.lastRemoteUpdatedAt =
            (pushRes && pushRes.ok === true && pushRes.updatedAt) || candidateToPush.updatedAt;
          lastOutcome.remoteRev = confirmedRev;
          lastOutcome.pushed = true;
          if (doReplaceSnapshot && !this.pendingReplaceSnapshot) this.hooks.onReplacementConfirmed?.();

          // Atualiza o rev local confirmado sem sobrescrever mutações feitas durante o voo
          if (this.localMutationEpoch === epochBeforePush) {
            const currentLocal = this.hooks.getLocalState();
            if ((currentLocal.rev || 0) !== confirmedRev) {
              this.hooks.commitMergedState({ ...currentLocal, rev: confirmedRev });
            }
            this.hooks.setPendingOfflineFlag(false);
          } else {
            // O usuário editou localmente ENQUANTO o push estava em andamento -> nova rodada!
            this.pendingPush = true;
            lastOutcome.mergedLocalEditsDuringFlight = true;
          }
          committed = true;
          break;
        }

        if (!committed) {
          // Excedeu MAX_CAS_RETRIES por contenção extrema
          if (doReplaceSnapshot) {
            this.pendingReplaceSnapshot = true;
            this.pendingPush = true;
          }
          this.hooks.setPendingOfflineFlag(true);
          return {
            ...lastOutcome,
            status: 'error',
            errorMessage: 'Muitas alterações simultâneas impediram concluir a sincronização. Tente novamente.'
          };
        }

        lastOutcome.status = this.hooks.hasLocalStorageError?.() ? 'storage_error' : 'synced';
      } catch (error) {
        if (doReplaceSnapshot) {
          this.pendingReplaceSnapshot = true;
          this.pendingPush = true;
        }
        this.hooks.setPendingOfflineFlag(true);
        return {
          ...lastOutcome,
          status: !this.hooks.isOnline() ? 'offline' : 'error',
          errorMessage: safeErrorMessage(error)
        };
      }
    }

    if (this.pendingPull || this.pendingPush || this.pendingReplaceSnapshot) {
      this.hooks.setPendingOfflineFlag(true);
      return {
        ...lastOutcome,
        status: 'error',
        errorMessage: 'A sincronização continua pendente. Tente novamente.'
      };
    }

    return lastOutcome;
  }
}
