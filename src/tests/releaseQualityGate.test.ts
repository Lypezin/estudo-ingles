import { describe, expect, it, vi } from 'vitest';
import type { AppState, ExerciseAttempt, QuickInboxItem, ReviewRecord, SRSCard, StudyActivityEvent } from '../types';
import { SKILL_TREE } from '../data/skills';
import { createDefaultState, hydrateState } from '../store/useLexisStore';
import { mergeAppStates, parseAndPreviewBackup } from '../lib/syncMerge';
import { SyncCoordinator, type CloudAdapter, type CloudPullResult, type CloudPushResult } from '../lib/syncController';
import { applyConfirmedArchival, planHistoryArchival, runConfirmedArchival } from '../lib/archival';
import { computeDailyBreakdownFromEvents, mergeActivityEvents, syncActivityWithEvents } from '../lib/activityLedger';
import { splitActiveSegmentsBySaoPauloDay, sumActiveSegmentsSec } from '../lib/activeTimerSegments';
import { evaluateSkillProgress } from '../lib/adaptive';
import { classifyListeningEvidence } from '../components/ListeningLabModule';
import { computeEffectiveDailyNewLimit, scheduleCard } from '../lib/fsrs';
import { isoToSaoPauloDay } from '../lib/timezone';
import { parseSrtContent, translateEnglishText } from '../lib/utils';

/**
 * Simulador atômico de backend Supabase (espelho exato da migration 003_atomic_cas_sync.sql):
 * - Verifica `expectedRev === currentRev` atomicamente antes de gravar.
 * - Em caso de divergência, rejeita com `{ ok: false, conflict: true, rev, payload, updatedAt }`
 *   sem sobrescrever o estado remoto.
 */
function createAtomicCasRemote(initial: AppState) {
  let currentRev = initial.rev || 1;
  let storedPayload: AppState = JSON.parse(JSON.stringify({ ...initial, rev: currentRev }));
  let storedUpdatedAt = initial.updatedAt;
  let conflictCount = 0;

  // Barreira determinística para garantir que 2 coordenadores leiam o MESMO rev antes de qualquer push
  let barrierTarget = 0;
  let barrierCount = 0;
  let barrierResolvers: (() => void)[] = [];

  const adapter: CloudAdapter = {
    async pull(): Promise<CloudPullResult> {
      const snapshot: CloudPullResult = {
        payload: JSON.parse(JSON.stringify(storedPayload)),
        updatedAt: storedUpdatedAt,
        rev: currentRev
      };
      if (barrierTarget > 0) {
        barrierCount++;
        if (barrierCount >= barrierTarget) {
          const toRelease = barrierResolvers;
          barrierTarget = 0;
          barrierCount = 0;
          barrierResolvers = [];
          toRelease.forEach((fn) => fn());
        } else {
          await new Promise<void>((resolve) => barrierResolvers.push(resolve));
        }
      }
      return snapshot;
    },
    async push(state: AppState, expectedRev: number): Promise<CloudPushResult> {
      if (expectedRev !== currentRev) {
        conflictCount++;
        return {
          ok: false,
          conflict: true,
          rev: currentRev,
          payload: JSON.parse(JSON.stringify(storedPayload)),
          updatedAt: storedUpdatedAt
        };
      }
      currentRev += 1;
      storedUpdatedAt = state.updatedAt || new Date().toISOString();
      storedPayload = JSON.parse(JSON.stringify({ ...state, rev: currentRev, updatedAt: storedUpdatedAt }));
      return {
        ok: true,
        rev: currentRev,
        updatedAt: storedUpdatedAt
      };
    }
  };

  return {
    adapter,
    armPullBarrier: (count: number) => {
      barrierTarget = count;
      barrierCount = 0;
      barrierResolvers = [];
    },
    getStored: () => storedPayload,
    getRev: () => currentRev,
    getConflictCount: () => conflictCount
  };
}

function makeDeviceCoordinator(initial: AppState, adapter: CloudAdapter) {
  let local: AppState = JSON.parse(JSON.stringify(initial));
  let pendingOffline = false;
  const coord = new SyncCoordinator({
    adapter,
    hydrate: (raw) => hydrateState(raw),
    getLocalState: () => local,
    commitMergedState: (merged) => {
      local = merged;
    },
    hasPendingOfflineFlag: () => pendingOffline,
    setPendingOfflineFlag: (p) => {
      pendingOffline = p;
    },
    isOnline: () => true
  });
  return {
    coord,
    getLocal: () => local,
    mutateLocal: (fn: (s: AppState) => AppState) => {
      local = fn(local);
      coord.markLocalMutation();
    },
    isPendingOffline: () => pendingOffline
  };
}

describe('Final Release Quality Gate — Regressões Obrigatórias (Seções 1–7)', () => {
  // =========================================================================
  // SEÇÃO 1 — CONCORRÊNCIA REAL ENTRE DOIS DISPOSITIVOS (CAS ATÔMICO)
  // =========================================================================
  it('1.1 Dois coordenadores independentes puxando o mesmo rev e gravando notas distintas preservam AMBAS sem perda', async () => {
    const seed = {
      ...createDefaultState(),
      rev: 1,
      updatedAt: '2027-01-01T10:00:00.000Z'
    };
    const remote = createAtomicCasRemote(seed);

    const devA = makeDeviceCoordinator(seed, remote.adapter);
    const devB = makeDeviceCoordinator(seed, remote.adapter);

    // Sincronização inicial: ambos começam exatamente no mesmo rev 1
    await devA.coord.pullAndReconcile();
    await devB.coord.pullAndReconcile();
    expect(remote.getRev()).toBe(1);

    // Barreira determinística: ambos puxam exatamente o mesmo rev 1 antes de qualquer push!
    remote.armPullBarrier(2);

    devA.mutateLocal((s) => ({
      ...s,
      updatedAt: '2027-01-01T12:00:00.000Z',
      notes: { ...s.notes, '2027-01-01': 'Nota gravada no Computador' },
      notesUpdatedAt: { ...(s.notesUpdatedAt || {}), '2027-01-01': '2027-01-01T12:00:00.000Z' }
    }));

    devB.mutateLocal((s) => ({
      ...s,
      updatedAt: '2027-01-01T12:00:05.000Z',
      notes: { ...s.notes, '2027-01-02': 'Nota gravada no Celular' },
      notesUpdatedAt: { ...(s.notesUpdatedAt || {}), '2027-01-02': '2027-01-01T12:00:05.000Z' }
    }));

    const [outA, outB] = await Promise.all([devA.coord.pushDirty(), devB.coord.pushDirty()]);

    expect(outA.status).toBe('synced');
    expect(outB.status).toBe('synced');
    expect(remote.getConflictCount()).toBeGreaterThanOrEqual(1);
    expect(outA.conflictRetries + outB.conflictRetries).toBeGreaterThanOrEqual(1);

    // Estado remoto final TEM QUE conter as duas notas independentes!
    const stored = remote.getStored();
    expect(stored.notes['2027-01-01']).toBe('Nota gravada no Computador');
    expect(stored.notes['2027-01-02']).toBe('Nota gravada no Celular');

    // Após pull final, ambos dispositivos convergem com 100% das notas
    await devA.coord.pullAndReconcile();
    await devB.coord.pullAndReconcile();
    expect(devA.getLocal().notes['2027-01-01']).toBe('Nota gravada no Computador');
    expect(devA.getLocal().notes['2027-01-02']).toBe('Nota gravada no Celular');
    expect(devB.getLocal().notes['2027-01-01']).toBe('Nota gravada no Computador');
    expect(devB.getLocal().notes['2027-01-02']).toBe('Nota gravada no Celular');
  });

  it('1.2 Replace de backup substitui o snapshot remoto sem mesclar dados antigos da nuvem', async () => {
    const remoteSeed = { ...createDefaultState(), rev: 4, knownWords: ['cloud-only'] };
    const remote = createAtomicCasRemote(remoteSeed);
    const localSeed = { ...createDefaultState(), rev: 2, knownWords: ['backup-only'] };
    const device = makeDeviceCoordinator(localSeed, remote.adapter);

    const pending = device.coord.pullAndReconcile();
    device.mutateLocal(() => localSeed);
    const outcome = await device.coord.replaceSnapshot();
    await pending;
    expect(device.getLocal().knownWords).toEqual(['backup-only']);

    expect(outcome.status).toBe('synced');
    expect(remote.getStored().knownWords).toEqual(['backup-only']);
    expect(remote.getRev()).toBe(5);
  });

  it('1.2 Dois dispositivos enviando eventos de estudo simultâneos somam 20m + 30m = 50m sem sobrescrever', async () => {
    const seed = { ...createDefaultState(), rev: 1, updatedAt: '2027-02-10T08:00:00.000Z' };
    const remote = createAtomicCasRemote(seed);
    remote.armPullBarrier(2);

    const pc = makeDeviceCoordinator(seed, remote.adapter);
    const mobile = makeDeviceCoordinator(seed, remote.adapter);

    const evPc: StudyActivityEvent = {
      id: 'ev-pc-20m',
      kind: 'timed_stage',
      date: '2027-02-10',
      startedAt: '2027-02-10T10:00:00.000Z',
      endedAt: '2027-02-10T10:20:00.000Z',
      durationSec: 1200,
      durationMin: 20,
      label: 'Estudo PC',
      source: 'timer',
      version: 1,
      updatedAt: '2027-02-10T10:20:00.000Z'
    };

    const evMob: StudyActivityEvent = {
      id: 'ev-mob-30m',
      kind: 'timed_stage',
      date: '2027-02-10',
      startedAt: '2027-02-10T15:00:00.000Z',
      endedAt: '2027-02-10T15:30:00.000Z',
      durationSec: 1800,
      durationMin: 30,
      label: 'Estudo Celular',
      source: 'timer',
      version: 1,
      updatedAt: '2027-02-10T15:30:00.000Z'
    };

    pc.mutateLocal((s) => ({
      ...s,
      updatedAt: '2027-02-10T10:20:00.000Z',
      activityEvents: [evPc],
      activity: syncActivityWithEvents(s.activity, [evPc])
    }));
    mobile.mutateLocal((s) => ({
      ...s,
      updatedAt: '2027-02-10T15:30:00.000Z',
      activityEvents: [evMob],
      activity: syncActivityWithEvents(s.activity, [evMob])
    }));

    const [r1, r2] = await Promise.all([pc.coord.pushDirty(), mobile.coord.pushDirty()]);
    expect(r1.status).toBe('synced');
    expect(r2.status).toBe('synced');
    expect(remote.getStored().activity['2027-02-10']?.studyMin).toBe(50);
    expect(remote.getStored().activityEvents?.length).toBe(2);
  });

  it('1.3 Contenção extrema acima de MAX_CAS_RETRIES nunca reporta synced e mantém fila pendente', async () => {
    const seed = { ...createDefaultState(), rev: 1 };
    const alwaysConflictAdapter: CloudAdapter = {
      pull: async () => ({ payload: seed, updatedAt: seed.updatedAt, rev: 1 }),
      push: async (_state, expectedRev) => ({
        ok: false,
        conflict: true,
        rev: expectedRev + 1,
        payload: seed,
        updatedAt: seed.updatedAt
      })
    };
    const dev = makeDeviceCoordinator(seed, alwaysConflictAdapter);
    dev.mutateLocal((s) => ({ ...s, notes: { '2027-01-01': 'Tentativa' } }));
    const outcome = await dev.coord.pushDirty();
    expect(outcome.status).toBe('error');
    expect(outcome.conflictRetries).toBe(8);
    expect(dev.isPendingOffline()).toBe(true);
  });

  // =========================================================================
  // SEÇÃO 2 — ARQUIVAMENTO CONFIRMADO, ZERO TRUNCAMENTO PRÉVIO, ZERO DUPLA CONTAGEM
  // =========================================================================
  it('2.1 Repro exato da auditoria: 2.501 tentativas em cada dispositivo preservam TODAS as 5.002 no merge e arquivam somente após confirmação do IndexedDB', async () => {
    const makeAttempt = (prefix: string, i: number): ExerciseAttempt => ({
      id: `${prefix}-${i}`,
      questionId: `q-${prefix}-${i}`,
      skillId: 'a1-simple-present',
      level: 'A1',
      at: new Date(Date.UTC(2027, 0, 1) + i * 60_000).toISOString(),
      correct: i % 2 === 0,
      pickedIndex: 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 12
    });

    const devA: AppState = {
      ...createDefaultState(),
      exerciseAttempts: Array.from({ length: 2501 }, (_, i) => makeAttempt('A', i))
    };
    const devB: AppState = {
      ...createDefaultState(),
      exerciseAttempts: Array.from({ length: 2501 }, (_, i) => makeAttempt('B', i))
    };

    // Merge NÃO pode truncar para 5.000 antes do arquivamento!
    const merged = mergeAppStates(devA, devB);
    expect(merged.exerciseAttempts.length).toBe(5002);
    expect(merged.historicalRollup?.archivedAttempts || 0).toBe(0);

    // 1) Se o IndexedDB falhar (retorna 0 ou lança erro), NENHUM registro pode ser removido!
    const failedRun = await runConfirmedArchival(merged, async () => {
      throw new Error('IndexedDB unavailable');
    });
    expect(failedRun.confirmedBatches.length).toBe(0);
    expect(failedRun.failedBuckets).toContain('exerciseAttempts');
    const afterFail = applyConfirmedArchival(merged, failedRun.confirmedBatches);
    expect(afterFail.state.exerciseAttempts.length).toBe(5002);

    // 2) Quando o IndexedDB confirma gravação exata (written === 2), remove exatamente os 2 mais antigos e preserva rollup!
    const persistedStore: Record<string, unknown>[] = [];
    const okRun = await runConfirmedArchival(merged, async (_bucket, records) => {
      persistedStore.push(...records);
      return records.length;
    });
    expect(okRun.failedBuckets.length).toBe(0);
    expect(okRun.archivedCount).toBe(2);
    expect(persistedStore.length).toBe(2);

    const committed = applyConfirmedArchival(merged, okRun.confirmedBatches);
    expect(committed.state.exerciseAttempts.length).toBe(5000);
    expect(committed.state.historicalRollup?.archivedAttempts).toBe(2);
    expect(committed.state.exerciseAttempts.length + (committed.state.historicalRollup?.archivedAttempts || 0)).toBe(5002);
    expect(committed.state.historicalRollup?.archivedBySkill?.['a1-simple-present']?.attempts).toBe(2);

    // 3) Idempotência: reaplicar o mesmo lote confirmado NÃO duplica contagem!
    const idempotent = applyConfirmedArchival(committed.state, okRun.confirmedBatches);
    expect(idempotent.archivedCount).toBe(0);
    expect(idempotent.state.historicalRollup?.archivedAttempts).toBe(2);

    // 4) Reconciliar com o outro dispositivo (que ainda tem os 2 registros ativos) NÃO duplica nem ressuscita!
    const reconciled = mergeAppStates(committed.state, devB);
    expect(reconciled.exerciseAttempts.length).toBe(5000);
    expect(reconciled.historicalRollup?.archivedAttempts).toBe(2);
  });

  it('2.2 Arquivamento disjunto em dois dispositivos soma rollups sem perder registros nem contar em dobro', () => {
    const base = createDefaultState();
    const attA: ExerciseAttempt = {
      id: 'att-only-A',
      questionId: 'qA',
      skillId: 'a1-be',
      level: 'A1',
      at: '2027-01-01T10:00:00.000Z',
      correct: true,
      pickedIndex: 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 10
    };
    const attB: ExerciseAttempt = {
      id: 'att-only-B',
      questionId: 'qB',
      skillId: 'a1-be',
      level: 'A1',
      at: '2027-01-01T10:05:00.000Z',
      correct: false,
      pickedIndex: 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 14
    };

    const stA = applyConfirmedArchival(
      { ...base, exerciseAttempts: [attA] },
      planHistoryArchival({ ...base, exerciseAttempts: [attA] }, { exerciseAttempts: 0 })
    ).state;
    const stB = applyConfirmedArchival(
      { ...base, exerciseAttempts: [attB] },
      planHistoryArchival({ ...base, exerciseAttempts: [attB] }, { exerciseAttempts: 0 })
    ).state;

    const merged = mergeAppStates(stA, stB);
    expect(merged.exerciseAttempts.length).toBe(0);
    expect(merged.historicalRollup?.archivedAttempts).toBe(2);
    expect(merged.historicalRollup?.archivedAttemptsCorrect).toBe(1);
    expect(merged.historicalRollup?.archivedBySkill?.['a1-be']?.attempts).toBe(2);
  });

  it('2.2b Arquivamentos depois de uma base compartilhada preservam deltas por evento, dia e habilidade', () => {
    const base = createDefaultState();
    const event = (id: string, startMinute: number, durationSec: number): StudyActivityEvent => {
      const startedAt = new Date(Date.UTC(2027, 0, 1, 12, startMinute)).toISOString();
      const endedAt = new Date(Date.parse(startedAt) + durationSec * 1000).toISOString();
      return {
        id,
        kind: 'timed_stage',
        date: '2027-01-01',
        startedAt,
        endedAt,
        durationSec,
        durationMin: Math.round(durationSec / 60),
        label: id,
        source: 'timer',
        version: 1,
        updatedAt: endedAt
      };
    };
    const attempt = (id: string, questionId: string, at: string, correct: boolean): ExerciseAttempt => ({
      id,
      questionId,
      skillId: 'a1-be',
      level: 'A1',
      at,
      correct,
      pickedIndex: 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 9
    });
    const commonEvents = [event('base-e1', 180, 600), event('base-e2', 190, 600), event('base-e3', 200, 600)];
    const commonAttempts = [
      attempt('base-a1', 'base-q1', '2027-01-01T10:00:00.000Z', true),
      attempt('base-a2', 'base-q2', '2027-01-01T10:02:00.000Z', true),
      attempt('base-a3', 'base-q3', '2027-01-01T10:04:00.000Z', true)
    ];
    const sharedState = {
      ...base,
      activityEvents: commonEvents,
      exerciseAttempts: commonAttempts,
      activity: syncActivityWithEvents({}, commonEvents)
    };
    const shared = applyConfirmedArchival(
      sharedState,
      planHistoryArchival(sharedState, { activityEvents: 1, exerciseAttempts: 0 })
    ).state;

    const branchA = {
      ...shared,
      activityEvents: [...(shared.activityEvents || []), event('a-e1', 60, 600), event('a-e2', 70, 900), event('a-e3', 85, 900)],
      exerciseAttempts: [
        ...(shared.exerciseAttempts || []),
        attempt('a-a1', 'a-q1', '2027-01-01T11:00:00.000Z', true),
        attempt('a-a2', 'a-q2', '2027-01-01T11:02:00.000Z', false)
      ]
    };
    const branchB = {
      ...shared,
      activityEvents: [...(shared.activityEvents || []), event('b-e1', 120, 600), event('b-e2', 130, 600), event('b-e3', 140, 900)],
      exerciseAttempts: [
        ...(shared.exerciseAttempts || []),
        attempt('b-a1', 'b-q1', '2027-01-01T11:10:00.000Z', true),
        attempt('b-a2', 'b-q2', '2027-01-01T11:12:00.000Z', true)
      ]
    };
    const archivedA = applyConfirmedArchival(
      branchA,
      planHistoryArchival(branchA, { activityEvents: 1, exerciseAttempts: 0 })
    ).state;
    const archivedB = applyConfirmedArchival(
      branchB,
      planHistoryArchival(branchB, { activityEvents: 1, exerciseAttempts: 0 })
    ).state;

    const merged = mergeAppStates(archivedA, archivedB);
    expect(merged.historicalRollup?.archivedStudyMin).toBe(95);
    expect(merged.historicalRollup?.archivedDailyByDate?.['2027-01-01']?.studyMin).toBe(95);
    expect(merged.activity['2027-01-01']?.studyMin).toBe(105);
    expect(merged.historicalRollup?.archivedAttempts).toBe(7);
    expect(merged.historicalRollup?.archivedAttemptsCorrect).toBe(6);
    expect(merged.historicalRollup?.archivedBySkill?.['a1-be']?.attempts).toBe(7);
    expect(merged.historicalRollup?.archivedBySkill?.['a1-be']?.correct).toBe(6);
  });

  it('2.3 Eventos arquivados preservam totais por dia em state.activity sem dupla contagem e ignoram eventos excluídos', () => {
    const base = createDefaultState();
    const activeEv: StudyActivityEvent = {
      id: 'ev-active-day2',
      kind: 'timed_stage',
      date: '2027-01-02',
      startedAt: '2027-01-02T14:00:00.000Z',
      endedAt: '2027-01-02T14:15:00.000Z',
      durationSec: 900,
      durationMin: 15,
      label: 'Sessão Dia 2',
      source: 'timer',
      version: 1,
      updatedAt: '2027-01-02T14:15:00.000Z'
    };
    const oldValidEv: StudyActivityEvent = {
      id: 'ev-old-day1',
      kind: 'timed_stage',
      date: '2027-01-01',
      startedAt: '2027-01-01T14:00:00.000Z',
      endedAt: '2027-01-01T14:25:00.000Z',
      durationSec: 1500,
      durationMin: 25,
      label: 'Sessão Dia 1',
      source: 'timer',
      version: 1,
      updatedAt: '2027-01-01T14:25:00.000Z'
    };
    const oldDeletedEv: StudyActivityEvent = {
      id: 'ev-old-deleted',
      kind: 'manual_session',
      date: '2027-01-01',
      startedAt: '2027-01-01T16:00:00.000Z',
      endedAt: '2027-01-01T16:40:00.000Z',
      durationSec: 2400,
      durationMin: 40,
      label: 'Excluído',
      source: 'manual',
      version: 2,
      updatedAt: '2027-01-01T16:41:00.000Z',
      deleted: true
    };

    const st: AppState = {
      ...base,
      activityEvents: [activeEv, oldValidEv, oldDeletedEv],
      activity: syncActivityWithEvents({}, [activeEv, oldValidEv, oldDeletedEv])
    };
    // Mantém 1 evento ativo, arquiva os 2 mais antigos (1 válido de 25m + 1 deleted de 40m)
    const plan = planHistoryArchival(st, { activityEvents: 1 });
    const { state: afterArch } = applyConfirmedArchival(st, plan);

    expect(afterArch.activityEvents?.length).toBe(1);
    expect(afterArch.historicalRollup?.archivedEvents).toBe(1); // excluiu deleted!
    expect(afterArch.historicalRollup?.archivedStudyMin).toBe(25);
    expect(afterArch.historicalRollup?.archivedDailyByDate?.['2027-01-01']?.studyMin).toBe(25);
    // state.activity preserva 25m no dia 1 e 15m no dia 2 = 40m total (ZERO dupla contagem!)
    expect(afterArch.activity['2027-01-01']?.studyMin).toBe(25);
    expect(afterArch.activity['2027-01-02']?.studyMin).toBe(15);
    const totalFromActivity = Object.values(afterArch.activity).reduce((s, a) => s + (a.studyMin || 0), 0);
    expect(totalFromActivity).toBe(40);
    // mergeActivityEvents também não trunca listas maiores que 4000
    const big1 = Array.from({ length: 2100 }, (_, i) => ({ ...activeEv, id: `big1-${i}` }));
    const big2 = Array.from({ length: 2100 }, (_, i) => ({ ...activeEv, id: `big2-${i}` }));
    expect(mergeActivityEvents(big1, big2).length).toBe(4200);
  });

  it('2.4 Arquivamento de eventos usa histerese e mantém segundos exatos entre lotes do mesmo dia', () => {
    const base = createDefaultState();
    const makeEvent = (id: string, minute: number, deleted = false): StudyActivityEvent => {
      const startedAt = new Date(Date.UTC(2027, 0, 3, 10, minute)).toISOString();
      const endedAt = new Date(Date.parse(startedAt) + 20_000).toISOString();
      return {
        id,
        kind: 'independent_reading',
        date: '2027-01-03',
        startedAt,
        endedAt,
        durationSec: 20,
        durationMin: 0,
        label: id,
        source: 'reader',
        version: 1,
        updatedAt: endedAt,
        deleted
      };
    };
    const firstBatchState = { ...base, activityEvents: [makeEvent('short-1', 0), makeEvent('deleted-1', 5, true), makeEvent('keep-1', 10)] };
    const firstPlan = planHistoryArchival(firstBatchState, { activityEvents: 1 });
    const afterFirst = applyConfirmedArchival(firstBatchState, firstPlan).state;
    expect(afterFirst.historicalRollup?.archivedDailyByDate?.['2027-01-03']?.studyMin).toBe(0);

    const secondBatchState = {
      ...afterFirst,
      activityEvents: [...(afterFirst.activityEvents || []), makeEvent('short-2', 15), makeEvent('keep-2', 20)]
    };
    const secondPlan = planHistoryArchival(secondBatchState, { activityEvents: 1 });
    const afterSecond = applyConfirmedArchival(secondBatchState, secondPlan).state;
    expect(afterSecond.historicalRollup?.archivedDailyByDate?.['2027-01-03']?.studySec).toBe(60);
    expect(afterSecond.historicalRollup?.archivedDailyByDate?.['2027-01-03']?.studyMin).toBe(1);

    const belowHighWater = Array.from({ length: 4001 }, (_, index) => makeEvent(`under-${index}`, index % 50));
    const overHighWater = Array.from({ length: 4201 }, (_, index) => makeEvent(`over-${index}`, index % 50));
    expect(planHistoryArchival({ ...base, activityEvents: belowHighWater }).length).toBe(0);
    expect(planHistoryArchival({ ...base, activityEvents: overHighWater })[0].records).toHaveLength(201);

    const completedSessionWasUndone = syncActivityWithEvents({
      '2027-01-03': { studyMin: 60, plannedMin: 60, immersionMin: 0, reviews: 0, wordsRead: 0, exercisesDone: 0 }
    }, [{
      ...makeEvent('undone-session', 25),
      kind: 'manual_session',
      plannedMin: 60,
      deleted: true
    }]);
    expect(completedSessionWasUndone['2027-01-03']?.plannedMin).toBe(0);
  });

  it('2.5 Undo de revisão arquivada conserva as outras revisões do mesmo dia e não zera dias alheios', () => {
    const base = createDefaultState();
    const deleted: ReviewRecord = {
      id: 'deleted-archived-review', cardId: 'card-a', rating: 3, at: '2027-01-04T10:00:00.000Z'
    };
    const kept: ReviewRecord = {
      id: 'kept-archived-review', cardId: 'card-b', rating: 4, at: '2027-01-04T11:00:00.000Z'
    };
    const archivedRecordIds = {
      'reviewLogs::deleted-archived-review': true as const,
      'reviewLogs::kept-archived-review': true as const
    };
    const archivedRecordDeltas = {
      'reviewLogs::deleted-archived-review': { bucket: 'reviewLogs' as const, record: deleted as unknown as Record<string, unknown> },
      'reviewLogs::kept-archived-review': { bucket: 'reviewLogs' as const, record: kept as unknown as Record<string, unknown> }
    };
    const rollup = {
      ...base.historicalRollup,
      archivedEvents: 0,
      archivedStudyMin: 0,
      archivedImmersionMin: 0,
      archivedAttempts: 0,
      archivedAttemptsCorrect: 0,
      archivedReviews: 2,
      archivedReviewsPass: 2,
      archivedReadings: 0,
      archivedWordsRead: 0,
      archivedSubtitles: 0,
      archivedListening: 0,
      archivedRecordIds,
      archivedRecordDeltas
    };
    const state: AppState = {
      ...base,
      historicalRollup: rollup,
      deletedReviewLogIds: [deleted.id!],
      reviewLogs: [{ id: 'other-day-review', cardId: 'card-c', rating: 3, at: '2027-01-05T10:00:00.000Z' }],
      activity: {
        '2027-01-04': { studyMin: 0, plannedMin: 0, immersionMin: 0, reviews: 2, wordsRead: 0, exercisesDone: 0 },
        '2027-01-05': { studyMin: 0, plannedMin: 0, immersionMin: 0, reviews: 1, wordsRead: 0, exercisesDone: 0 }
      }
    };

    const merged = mergeAppStates(state, state);

    expect(merged.activity['2027-01-04']?.reviews).toBe(1);
    expect(merged.activity['2027-01-05']?.reviews).toBe(1);
    expect(merged.historicalRollup?.archivedReviews).toBe(1);
    expect(merged.historicalRollup?.archivedReviewsPass).toBe(1);
  });

  // =========================================================================
  // SEÇÃO 3 — TEMPO ATIVO POR SEGMENTOS (ZERO INFLAÇÃO POR PAUSAS)
  // =========================================================================
  it('3.1 Repro exato da auditoria: 2 minutos ativos dentro de 10 minutos corridos contabilizam EXATAMENTE 2 minutos', () => {
    const segments = [
      { startedAt: '2027-03-10T14:00:00-03:00', endedAt: '2027-03-10T14:01:00-03:00' }, // 1 min ativo
      // 8 minutos pausado / aba oculta
      { startedAt: '2027-03-10T14:09:00-03:00', endedAt: '2027-03-10T14:10:00-03:00' } // 1 min ativo
    ];
    expect(sumActiveSegmentsSec(segments)).toBe(120);

    const slices = splitActiveSegmentsBySaoPauloDay(segments);
    expect(slices.length).toBe(2);

    const events: StudyActivityEvent[] = slices.map((sl, i) => ({
      id: `ev-sub-seg-${i}`,
      kind: 'independent_subtitle',
      date: sl.date,
      startedAt: sl.startedAt,
      endedAt: sl.endedAt,
      durationSec: sl.durationSec,
      durationMin: Math.round(sl.durationSec / 60),
      label: 'Legendas',
      source: 'subtitle',
      version: 1,
      updatedAt: sl.endedAt
    }));

    const breakdown = computeDailyBreakdownFromEvents(events);
    expect(breakdown['2027-03-10']?.studyMin).toBe(2);
    expect(breakdown['2027-03-10']?.independentMin).toBe(2);

    // Deduplicação contra cronômetro global sobreposto no 1º segmento: soma total continua 2m, nunca 3m!
    const overlappingGlobal: StudyActivityEvent = {
      id: 'ev-global-overlap',
      kind: 'timed_stage',
      date: '2027-03-10',
      startedAt: '2027-03-10T14:00:00-03:00',
      endedAt: '2027-03-10T14:01:00-03:00',
      durationSec: 60,
      durationMin: 1,
      label: 'Cronômetro global',
      source: 'timer',
      version: 1,
      updatedAt: '2027-03-10T14:01:00-03:00'
    };
    const deduped = computeDailyBreakdownFromEvents([...events, overlappingGlobal]);
    expect(deduped['2027-03-10']?.studyMin).toBe(2);
  });

  it('3.2 Segmento ativo que atravessa meia-noite em America/Sao_Paulo divide corretamente entre os 2 dias', () => {
    const slices = splitActiveSegmentsBySaoPauloDay([
      { startedAt: '2027-03-01T23:55:00-03:00', endedAt: '2027-03-02T00:10:00-03:00' }
    ]);
    expect(slices.length).toBe(2);
    expect(slices[0].date).toBe('2027-03-01');
    expect(slices[0].durationSec).toBe(300); // 5 minutos
    expect(slices[1].date).toBe('2027-03-02');
    expect(slices[1].durationSec).toBe(600); // 10 minutos
  });

  // =========================================================================
  // SEÇÃO 4 — EVIDÊNCIAS AUDITIVAS VALIDADAS POR REPRODUÇÃO REAL
  // =========================================================================
  it('4.1 ListeningLab classifica rigorosamente áudio ausente, parcial, falho, com apoio, repetição e independente', () => {
    expect(
      classifyListeningEvidence({
        audioState: 'not_started',
        everUsedTranscript: false,
        everUsedTranslation: false,
        isRepeat: false
      })
    ).toEqual({ classification: 'no_audio', independentListening: false });

    expect(
      classifyListeningEvidence({
        audioState: 'started',
        everUsedTranscript: false,
        everUsedTranslation: false,
        isRepeat: false
      })
    ).toEqual({ classification: 'partial_audio', independentListening: false });

    expect(
      classifyListeningEvidence({
        audioState: 'partial',
        everUsedTranscript: false,
        everUsedTranslation: false,
        isRepeat: false
      })
    ).toEqual({ classification: 'partial_audio', independentListening: false });

    expect(
      classifyListeningEvidence({
        audioState: 'failed',
        everUsedTranscript: false,
        everUsedTranslation: false,
        isRepeat: false
      })
    ).toEqual({ classification: 'audio_failed', independentListening: false });

    expect(
      classifyListeningEvidence({
        audioState: 'completed',
        everUsedTranscript: true,
        everUsedTranslation: false,
        isRepeat: false
      })
    ).toEqual({ classification: 'assisted', independentListening: false });

    expect(
      classifyListeningEvidence({
        audioState: 'completed',
        everUsedTranscript: false,
        everUsedTranslation: false,
        isRepeat: true
      })
    ).toEqual({ classification: 'repeat', independentListening: false });

    expect(
      classifyListeningEvidence({
        audioState: 'completed',
        everUsedTranscript: false,
        everUsedTranslation: false,
        isRepeat: false
      })
    ).toEqual({ classification: 'independent', independentListening: true });
  });

  // =========================================================================
  // SEÇÃO 5 — MOTOR DE RETENÇÃO (RESPOSTA REVELADA + ESCADA 30/60/90 DIAS)
  // =========================================================================
  it('5.1 Repro exato da auditoria: resposta revelada NUNCA renova lastValidAttemptAt nem promove needs_review → consolidating', () => {
    const skill = SKILL_TREE[0];
    const now = new Date('2027-05-01T12:00:00.000Z');

    // Habilidade praticada 40 dias atrás -> está em needs_review por decaimento
    const oldValidAttempts: ExerciseAttempt[] = [
      {
        id: 'old-1',
        questionId: 'q1',
        skillId: skill.id,
        level: skill.level,
        at: '2027-03-20T10:00:00.000Z',
        correct: true,
        pickedIndex: 0,
      firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 12
      },
      {
        id: 'old-2',
        questionId: 'q2',
        skillId: skill.id,
        level: skill.level,
        at: '2027-03-21T10:00:00.000Z',
        correct: true,
        pickedIndex: 0,
      firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 12
      },
      {
        id: 'old-3',
        questionId: 'q3',
        skillId: skill.id,
        level: skill.level,
        at: '2027-03-22T10:00:00.000Z',
        correct: false,
        pickedIndex: 0,
      firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 12
      }
    ];

    const beforeReveal = evaluateSkillProgress(skill, oldValidAttempts, undefined, now);
    expect(beforeReveal.status).toBe('needs_review');

    // Usuário abre resposta revelada hoje (revealedBeforeAnswer: true)
    const revealedToday: ExerciseAttempt = {
      id: 'rev-today',
      questionId: 'q4',
      skillId: skill.id,
      level: skill.level,
      at: '2027-05-01T11:00:00.000Z',
      correct: true,
      pickedIndex: 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      revealedBeforeAnswer: true,
      responseSec: 5
    };

    const afterReveal = evaluateSkillProgress(skill, [...oldValidAttempts, revealedToday], undefined, now);
    expect(afterReveal.status).toBe('needs_review'); // JAMAIS pode virar consolidating!
    expect(afterReveal.lastInteractionAt).toBe('2027-05-01T11:00:00.000Z');
    expect(afterReveal.lastValidAttemptAt).toBe('2027-03-22T10:00:00.000Z');
    expect(afterReveal.lastReviewedAt).toBe('2027-03-22T10:00:00.000Z');
  });

  it('5.2 Escada de retenção 30d/60d/90d harmonizada (sem teto artificial de 28 dias) + tradução não conta como domínio independente', () => {
    const skill = SKILL_TREE[1];
    // 3 acertos inéditos independentes em 2 dias distintos -> estágio 'transfer', intervalo 30 dias
    const masteredAttempts: ExerciseAttempt[] = [
      {
        id: 'm1',
        questionId: 'mq1',
        skillId: skill.id,
        level: skill.level,
        at: '2027-01-01T12:00:00.000Z',
        correct: true,
        pickedIndex: 0,
      firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 10
      },
      {
        id: 'm2',
        questionId: 'mq2',
        skillId: skill.id,
        level: skill.level,
        at: '2027-01-01T12:05:00.000Z',
        correct: true,
        pickedIndex: 0,
      firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 10
      },
      {
        id: 'm3',
        questionId: 'mq3',
        skillId: skill.id,
        level: skill.level,
        at: '2027-01-03T12:00:00.000Z',
        correct: true,
        pickedIndex: 0,
      firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 10
      }
    ];

    // Dia 29 após a última evidência: intervalo é 30d -> continua mastered e NÃO vencido!
    const day29 = evaluateSkillProgress(skill, masteredAttempts, undefined, new Date('2027-02-01T12:00:00.000Z'));
    expect(day29.retentionIntervalDays).toBe(30);
    expect(day29.status).toBe('mastered');
    expect(day29.dueForRetentionCheck).toBe(false);

    // Dia 30: entra na fila de checagem de retenção, mas ainda não expira para needs_review até 30+15 = 45d
    const day30 = evaluateSkillProgress(skill, masteredAttempts, undefined, new Date('2027-02-02T12:00:00.000Z'));
    expect(day30.status).toBe('mastered');
    expect(day30.dueForRetentionCheck).toBe(true);

    // Dia 46 (>= 45d): degrada para needs_review
    const day46 = evaluateSkillProgress(skill, masteredAttempts, undefined, new Date('2027-02-18T12:00:00.000Z'));
    expect(day46.status).toBe('needs_review');

    // Acertos COM tradução PT nunca contam como unseenCorrect nem promovem para mastered
    const withTranslation: ExerciseAttempt[] = masteredAttempts.map((a) => ({ ...a, usedTranslation: true }));
    const resPt = evaluateSkillProgress(skill, withTranslation, undefined, new Date('2027-01-04T12:00:00.000Z'));
    expect(resPt.unseenCorrect).toBe(0);
    expect(resPt.status).not.toBe('mastered');
  });

  it('5.3 Respostas erradas e assistidas não completam dias de domínio; evidência arquivada continua contando', () => {
    const skill = SKILL_TREE[1];
    const attempts: ExerciseAttempt[] = Array.from({ length: 6 }, (_, index) => ({
      id: `day-one-${index}`,
      questionId: `new-question-${index}`,
      skillId: skill.id,
      level: skill.level,
      at: `2027-06-01T10:0${index}:00.000Z`,
      correct: true,
      pickedIndex: 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 7
    }));
    attempts.push({
      id: 'wrong-day-two',
      questionId: 'new-question-0',
      skillId: skill.id,
      level: skill.level,
      at: '2027-06-02T10:00:00.000Z',
      correct: false,
      pickedIndex: 1,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 8
    });
    const progress = evaluateSkillProgress(skill, attempts, undefined, new Date('2027-06-02T12:00:00.000Z'));
    expect(progress.accuracyPct).toBeGreaterThanOrEqual(85);
    expect(progress.distinctDays).toBe(2);
    expect(progress.status).not.toBe('mastered');

    const archivedProgress = evaluateSkillProgress(
      skill,
      [],
      undefined,
      new Date('2027-06-01T12:00:00.000Z'),
      {
        attempts: 3,
        validAttempts: 3,
        correct: 3,
        unseenCorrect: 3,
        firstTryCorrect: 3,
        distinctValidDays: ['2027-06-01'],
        distinctPassDays: ['2027-06-01'],
        unseenCorrectQuestionIds: ['old-q1', 'old-q2', 'old-q3'],
        lastQuestionDayById: { 'old-q1': '2027-06-01', 'old-q2': '2027-06-01', 'old-q3': '2027-06-01' },
        lastValidAt: '2027-06-01T10:00:00.000Z',
        lastIndependentCorrectAt: '2027-06-01T10:00:00.000Z',
        recentValidAttempts: attempts.slice(0, 3)
      }
    );
    expect(archivedProgress.attempts).toBe(3);
    expect(archivedProgress.unseenCorrect).toBe(3);
    expect(archivedProgress.status).not.toBe('not_started');
  });

  it('6.1 FSRS protege datas inválidas e estabilidade zero; limite diário zero continua zero sob carga', () => {
    const malformed = {
      id: 'bad-card',
      deck: 'Tecnologia & Programação',
      term: 'test',
      context: '',
      meaning: '',
      notes: '',
      tags: [],
      level: 'A1',
      source: 'Aula',
      state: 2,
      due: 'bad-date',
      stability: 0,
      difficulty: 0,
      elapsedDays: 0,
      scheduledDays: 0,
      reps: 0,
      lapses: 0,
      lastReview: 'not-a-date',
      createdAt: '2027-01-01T00:00:00.000Z',
      updatedAt: '2027-01-01T00:00:00.000Z'
    } as SRSCard;
    const scheduled = scheduleCard(malformed, 1, new Date('2027-06-01T12:00:00.000Z')).card;
    expect(Number.isFinite(new Date(scheduled.due).getTime())).toBe(true);
    expect(scheduled.stability).toBeGreaterThan(0);
    expect(computeEffectiveDailyNewLimit(0, 100).effectiveLimit).toBe(0);
    expect(computeEffectiveDailyNewLimit(1, 15).effectiveLimit).toBe(1);
    expect(isoToSaoPauloDay('2027-03-10')).toBe('2027-03-10');
  });

  it('6.2 Sync respeita revisão da Caixa de Entrada e tombstone de quiz por chave; parsers rejeitam warning e removem BOM', async () => {
    const base = createDefaultState();
    const oldInbox: QuickInboxItem = {
      id: 'inbox-item', text: 'word', createdAt: '2027-06-01T10:00:00.000Z',
      updatedAt: '2027-06-01T10:02:00.000Z', processed: false
    };
    const newerCloudInbox: QuickInboxItem = {
      ...oldInbox, updatedAt: '2027-06-01T10:01:00.000Z', processed: true
    };
    const quizKey = '2027-06-01:q0';
    const merged = mergeAppStates(
      {
        ...base,
        quickInbox: [oldInbox],
        quiz: {},
        quizTombstones: { [quizKey]: '2027-06-01T10:05:00.000Z' }
      },
      {
        ...base,
        updatedAt: '2027-06-01T10:06:00.000Z',
        quickInbox: [newerCloudInbox],
        quiz: { [quizKey]: 2 }
      }
    );
    expect(merged.quickInbox?.[0]?.processed).toBe(false);
    expect(merged.quiz[quizKey]).toBeUndefined();
    expect(parseSrtContent('\uFEFF1\n00:00:01,000 --> 00:00:02,000\nHello there').join(' ')).toBe('Hello there');
    expect(() => parseAndPreviewBackup(JSON.stringify({
      format: 'ingles27_v7',
      state: { done: {}, cards: [], lexicon: { broken: null }, errorNotebook: {} }
    }))).toThrow(/Entrada do dicionário/);
    const sanitized = hydrateState({
      errorNotebook: [] as unknown as AppState['errorNotebook'],
      sessionRecords: 'bad' as unknown as AppState['sessionRecords'],
      reviewLogs: [null] as unknown as AppState['reviewLogs']
    });
    expect(Array.isArray(sanitized.errorNotebook)).toBe(false);
    expect(sanitized.sessionRecords).toEqual({});
    expect(sanitized.reviewLogs).toEqual([]);

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
      responseStatus: 429,
      responseData: { translatedText: 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS' }
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
    try {
      expect(await translateEnglishText('a short line for translation')).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
