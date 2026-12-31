import type { AppState } from '../types';
import { mergeAppStates } from './syncMerge';

export interface CloudAdapter {
  pull: () => Promise<{ payload: Partial<AppState> | null; updatedAt: string | null }>;
  push: (state: AppState) => Promise<void>;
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
}

export interface SyncRunOutcome {
  status: 'synced' | 'offline' | 'error' | 'storage_error';
  pushed: boolean;
  pulled: boolean;
  mergedLocalEditsDuringFlight: boolean;
}

/**
 * Coordenador serializado (single-flight) de sincronização multi-dispositivo (Seção 7.4):
 * - Impede requisições simultâneas conflitantes ou respostas fora de ordem.
 * - Sempre reconcilia contra o estado local MAIS RECENTE após o pull (edições feitas
 *   enquanto a rede responde nunca desaparecem).
 * - Se ocorrer mutação local durante o push, executa automaticamente um novo ciclo até convergir.
 * - Nunca reporta 'synced' quando há falha real de persistência local.
 */
export class SyncCoordinator {
  private hooks: SyncCoordinatorHooks;
  private inFlight: Promise<SyncRunOutcome> | null = null;
  private pendingPush = false;
  private pendingPull = false;
  private lastRemoteUpdatedAt: string | null = null;
  private localMutationEpoch = 0;

  constructor(hooks: SyncCoordinatorHooks) {
    this.hooks = hooks;
  }

  markLocalMutation(): void {
    this.localMutationEpoch++;
    this.pendingPush = true;
  }

  getLastRemoteUpdatedAt(): string | null {
    return this.lastRemoteUpdatedAt;
  }

  async pullAndReconcile(): Promise<SyncRunOutcome> {
    this.pendingPull = true;
    return this.drain();
  }

  async pushDirty(): Promise<SyncRunOutcome> {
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
    let lastOutcome: SyncRunOutcome = {
      status: 'synced',
      pushed: false,
      pulled: false,
      mergedLocalEditsDuringFlight: false
    };

    let guard = 0;
    while ((this.pendingPull || this.pendingPush) && guard < 8) {
      guard++;
      const doPull = this.pendingPull;
      const doPush = this.pendingPush;
      this.pendingPull = false;
      this.pendingPush = false;

      if (!this.hooks.isOnline()) {
        if (doPush) this.hooks.setPendingOfflineFlag(true);
        return { ...lastOutcome, status: 'offline' };
      }

      if (this.hooks.hasLocalStorageError?.()) {
        if (doPush) this.hooks.setPendingOfflineFlag(true);
        return { ...lastOutcome, status: 'storage_error' };
      }

      try {
        const epochBeforePull = this.localMutationEpoch;
        const { payload: cloud, updatedAt: remoteTs } = await this.hooks.adapter.pull();
        const latestLocal = this.hooks.getLocalState();
        const editedDuringPull = this.localMutationEpoch !== epochBeforePull;

        if (cloud) {
          const hydratedRemote = this.hooks.hydrate(cloud);
          const merged = mergeAppStates(latestLocal, hydratedRemote);
          const hadOfflinePending = this.hooks.hasPendingOfflineFlag();
          const differsFromRemote =
            doPush || hadOfflinePending || JSON.stringify(merged) !== JSON.stringify(hydratedRemote);

          // Sempre commita o estado reconciliado usando o local MAIS RECENTE
          this.hooks.commitMergedState(merged);
          lastOutcome.pulled = lastOutcome.pulled || doPull || true;
          lastOutcome.mergedLocalEditsDuringFlight =
            lastOutcome.mergedLocalEditsDuringFlight || editedDuringPull;

          if (differsFromRemote) {
            const epochBeforePush = this.localMutationEpoch;
            await this.hooks.adapter.push(merged);
            this.lastRemoteUpdatedAt = merged.updatedAt;
            lastOutcome.pushed = true;

            if (this.localMutationEpoch !== epochBeforePush) {
              // O usuário editou localmente ENQUANTO o push estava em andamento -> agenda nova rodada!
              this.pendingPush = true;
              lastOutcome.mergedLocalEditsDuringFlight = true;
              continue;
            }
            this.hooks.setPendingOfflineFlag(false);
          } else {
            this.lastRemoteUpdatedAt = remoteTs || hydratedRemote.updatedAt;
            this.hooks.setPendingOfflineFlag(false);
          }
        } else {
          // Nuvem ainda vazia: envia estado local atual
          const toPush: AppState = {
            ...latestLocal,
            updatedAt: latestLocal.updatedAt || new Date().toISOString()
          };
          const epochBeforePush = this.localMutationEpoch;
          await this.hooks.adapter.push(toPush);
          this.lastRemoteUpdatedAt = toPush.updatedAt;
          lastOutcome.pushed = true;

          if (this.localMutationEpoch !== epochBeforePush) {
            this.pendingPush = true;
            lastOutcome.mergedLocalEditsDuringFlight = true;
            continue;
          }
          this.hooks.setPendingOfflineFlag(false);
        }

        lastOutcome.status = this.hooks.hasLocalStorageError?.() ? 'storage_error' : 'synced';
      } catch {
        this.hooks.setPendingOfflineFlag(true);
        return {
          ...lastOutcome,
          status: !this.hooks.isOnline() ? 'offline' : 'error'
        };
      }
    }

    return lastOutcome;
  }
}
