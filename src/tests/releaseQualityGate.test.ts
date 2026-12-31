import { describe, expect, it } from 'vitest';
import type { AppState, ExerciseAttempt, StudyActivityEvent } from '../types';
import { SKILL_TREE } from '../data/skills';
import { createDefaultState, hydrateState } from '../store/useLexisStore';
import { mergeAppStates } from '../lib/syncMerge';
import { SyncCoordinator, type CloudAdapter, type CloudPullResult, type CloudPushResult } from '../lib/syncController';
import { applyConfirmedArchival, planHistoryArchival, runConfirmedArchival } from '../lib/archival';
import { computeDailyBreakdownFromEvents, mergeActivityEvents, syncActivityWithEvents } from '../lib/activityLedger';
import { splitActiveSegmentsBySaoPauloDay, sumActiveSegmentsSec } from '../lib/activeTimerSegments';
import { evaluateSkillProgress } from '../lib/adaptive';
import { classifyListeningEvidence } from '../components/ListeningLabModule';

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
});
