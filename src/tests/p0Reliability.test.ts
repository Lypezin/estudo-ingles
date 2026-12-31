import { describe, expect, it } from 'vitest';
import { classifyAssessmentPerformance } from '../data/exercises/assessmentBank';
import { EXERCISE_BANK } from '../data/exercises/bank';
import { SKILL_TREE } from '../data/skills';
import { computeDailyBreakdownFromEvents, mergeOverlappingIntervalsSec, syncActivityWithEvents } from '../lib/activityLedger';
import {
  buildAdaptiveRecommendations,
  buildCumulativeExerciseQueue,
  DEFAULT_MASTERY_THRESHOLDS,
  evaluateSkillProgress,
  RETENTION_LADDER_DAYS
} from '../lib/adaptive';
import { scheduleCard } from '../lib/fsrs';
import { SyncCoordinator, type CloudAdapter } from '../lib/syncController';
import { buildBackupJson, mergeAppStates, parseAndPreviewBackup } from '../lib/syncMerge';
import { compactHistoryWithRollup, createDefaultState, hydrateState } from '../store/useLexisStore';
import type { AppState, ExerciseAttempt, ReadingHistoryEntry, SRSCard, StudyActivityEvent } from '../types';

function makeCard(overrides: Partial<SRSCard> = {}): SRSCard {
  const now = '2027-01-01T12:00:00.000Z';
  return {
    id: 'p0-card-1',
    deck: 'Jogos, RPG & Interfaces',
    term: 'parry',
    context: 'Time your parry just before the strike connects.',
    meaning: 'Aparar / desviar golpe',
    source: 'Jogo',
    state: 0,
    due: now,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    lastReview: null,
    createdAt: now,
    cardRev: 0,
    ...overrides
  };
}

describe('P0 — Seção 7.1: Classificação de proficiência estritamente baseada em evidências', () => {
  it('avaliação C1 com 0% de acertos NUNCA retorna B2 (retorna evidência insuficiente / null)', () => {
    const res = classifyAssessmentPerformance('C1', 0, {
      answeredCount: 12,
      totalCount: 12,
      priorDemonstratedLevel: null
    });
    expect(res.demonstratedLevel).toBeNull();
    expect(res.consolidatingLevel).toBeNull();
    expect(res.evidenceStatus).toBe('insufficient');
    expect(res.recommendedNextLevel).toBe('A1');
    expect(res.limitationNote.toLowerCase()).toContain('evidência');
  });

  it('avaliação B2 falha com histórico prévio B1 preserva B1 sem promover nem rebaixar artificialmente', () => {
    const res = classifyAssessmentPerformance('B2', 25, {
      answeredCount: 8,
      totalCount: 8,
      priorDemonstratedLevel: 'B1'
    });
    expect(res.demonstratedLevel).toBe('B1');
    expect(res.consolidatingLevel).toBe('B1');
    expect(res.recommendedNextLevel).toBe('B2');
    expect(res.evidenceStatus).toBe('insufficient');
  });

  it('avaliação parcialmente respondida (< 50%) é marcada como evidência insuficiente mesmo acertando todas as respondidas', () => {
    const res = classifyAssessmentPerformance('B2', 100, {
      answeredCount: 3,
      totalCount: 12,
      priorDemonstratedLevel: null
    });
    expect(res.demonstratedLevel).toBeNull();
    expect(res.evidenceStatus).toBe('insufficient');
    expect(res.limitationNote.toLowerCase()).toContain('parcialmente');
  });

  it('avaliação multinível com acertos apenas em níveis inferiores demonstra somente o piso comprovado', () => {
    const res = classifyAssessmentPerformance('C1', 50, {
      answeredCount: 12,
      totalCount: 12,
      byLevel: {
        A2: { correct: 3, total: 3 },
        B1: { correct: 3, total: 3 },
        B2: { correct: 0, total: 3 },
        C1: { correct: 0, total: 3 }
      },
      priorDemonstratedLevel: null
    });
    expect(res.demonstratedLevel).toBe('B1');
    expect(res.recommendedNextLevel).toBe('B2');
    expect(res.evidenceStatus).toBe('sufficient');
  });

  it('desempenho irregular (100% em uma competência e 0% em outra) não declara domínio pleno', () => {
    const res = classifyAssessmentPerformance('B1', 75, {
      answeredCount: 8,
      totalCount: 8,
      byArea: {
        Vocabulário: { correct: 2, total: 2 },
        Gramática: { correct: 2, total: 2 },
        Interpretação: { correct: 2, total: 2 },
        'Jogos & Tech': { correct: 0, total: 2 }
      },
      priorDemonstratedLevel: 'A2'
    });
    expect(res.evidenceStatus).toBe('irregular');
    expect(res.demonstratedLevel).toBe('A2');
    expect(res.consolidatingLevel).toBe('B1');
    expect(res.limitationNote).toContain('irregular');
  });

  it('reteste aprovado em B2 explicita que foi confirmação em reteste sem claim de certificação oficial', () => {
    const res = classifyAssessmentPerformance('B2', 88, {
      answeredCount: 8,
      totalCount: 8,
      byArea: {
        Vocabulário: { correct: 2, total: 2 },
        Gramática: { correct: 2, total: 2 },
        Interpretação: { correct: 2, total: 2 },
        'Jogos & Tech': { correct: 1, total: 2 }
      },
      priorDemonstratedLevel: 'B1',
      isRetest: true
    });
    expect(res.demonstratedLevel).toBe('B2');
    expect(res.recommendedNextLevel).toBe('C1');
    expect(res.evidenceStatus).toBe('sufficient');
    expect(res.limitationNote.toLowerCase()).toContain('reteste');
  });
});

describe('P0 — Seção 7.2: Desfazer revisão Anki consistente após sincronização multi-dispositivo', () => {
  it('reconciliar cartão desfeito localmente contra remoto desatualizado NÃO ressuscita agendamento nem contador de revisões', () => {
    const base = createDefaultState();
    const initialCard = makeCard({ id: 'undo-card-1', cardRev: 1 });
    const reviewedAt = new Date('2027-01-10T14:00:00.000Z');
    const logId = 'rev-undo-test-1';

    // 1. Dispositivo A revisa o cartão -> sobe para nuvem (remoto fica com estado pós-revisão)
    const sched = scheduleCard(initialCard, 3, reviewedAt);
    const reviewedCard: SRSCard = {
      ...sched.card,
      cardRev: 2,
      lastLogId: logId,
      updatedAt: reviewedAt.toISOString()
    };
    const remoteState: AppState = {
      ...base,
      updatedAt: '2027-01-10T14:00:05.000Z',
      cards: [reviewedCard],
      reviewLogs: [{ id: logId, cardId: initialCard.id, rating: 3, at: reviewedAt.toISOString() }],
      activity: { '2027-01-10': { studyMin: 0, immersionMin: 0, reviews: 1, wordsRead: 0 } }
    };

    // 2. Dispositivo A clica "Desfazer" -> restaura snapshot anterior + incrementa cardRev + marca tombstone em deletedReviewLogIds
    const undoneAt = '2027-01-10T14:00:20.000Z';
    const undoneCard: SRSCard = {
      ...initialCard,
      cardRev: 3,
      lastLogId: initialCard.lastLogId,
      lastUndoneLogId: logId,
      lastUndoneAt: undoneAt,
      updatedAt: undoneAt
    };
    const localState: AppState = {
      ...base,
      updatedAt: undoneAt,
      cards: [undoneCard],
      reviewLogs: [],
      deletedReviewLogIds: [logId],
      activity: { '2027-01-10': { studyMin: 0, immersionMin: 0, reviews: 0, wordsRead: 0 } }
    };

    // 3. Reconcilia nos dois sentidos (local x remote e remote x local)
    const mergedLR = mergeAppStates(localState, remoteState);
    const mergedRL = mergeAppStates(remoteState, localState);

    for (const merged of [mergedLR, mergedRL]) {
      const c = merged.cards.find((x) => x.id === initialCard.id)!;
      expect(c.state).toBe(0);
      expect(c.reps).toBe(0);
      expect(c.lapses).toBe(0);
      expect(c.stability).toBe(0);
      expect(c.scheduledDays).toBe(0);
      expect(c.due).toBe(initialCard.due);
      expect(c.cardRev).toBe(3);
      expect(merged.reviewLogs.some((l) => l.id === logId)).toBe(false);
      expect(merged.deletedReviewLogIds).toContain(logId);
      expect(merged.activity['2027-01-10'].reviews).toBe(0);
    }

    // 4. Se mais tarde o usuário revisar de verdade (nova revisão independente com cardRev = 4), ela prevalece!
    const laterAt = new Date('2027-01-10T15:00:00.000Z');
    const laterLogId = 'rev-later-2';
    const reReviewed: SRSCard = {
      ...scheduleCard(undoneCard, 4, laterAt).card,
      cardRev: 4,
      lastLogId: laterLogId,
      updatedAt: laterAt.toISOString()
    };
    const deviceBReviewed: AppState = {
      ...mergedLR,
      updatedAt: laterAt.toISOString(),
      cards: [reReviewed],
      reviewLogs: [{ id: laterLogId, cardId: initialCard.id, rating: 4, at: laterAt.toISOString() }],
      activity: { '2027-01-10': { studyMin: 0, immersionMin: 0, reviews: 1, wordsRead: 0 } }
    };
    const mergedAfterNewReview = mergeAppStates(localState, deviceBReviewed);
    const finalCard = mergedAfterNewReview.cards.find((x) => x.id === initialCard.id)!;
    expect(finalCard.reps).toBe(1);
    expect(finalCard.cardRev).toBe(4);
    expect(mergedAfterNewReview.activity['2027-01-10'].reviews).toBe(1);
  });
});

describe('P0 — Seção 7.3: Tombstones e LWW impedem ressurreição de exclusões e desmarcações', () => {
  it('pausas, capturas rápidas, textos próprios, etapas desmarcadas, notas limpas e quizzes resetados NÃO ressuscitam', () => {
    const base = createDefaultState();

    const remoteOld: AppState = {
      ...base,
      updatedAt: '2027-02-01T10:00:00.000Z',
      pausePeriods: [
        { id: 'pause-del', startDate: '2027-07-01', endDate: '2027-07-07', label: 'Viagem cancelada' },
        { id: 'pause-keep', startDate: '2027-12-24', endDate: '2027-12-26', label: 'Natal' }
      ],
      quickInbox: [
        { id: 'inq-del', text: 'item removido', source: 'manual', processed: false, createdAt: '2027-02-01T09:00:00Z' },
        { id: 'inq-keep', text: 'item ativo', source: 'manual', processed: false, createdAt: '2027-02-01T09:05:00Z' }
      ],
      savedTexts: [
        { id: 'txt-del', title: 'Texto apagado', level: 'B1', content: 'Old text', createdAt: '2027-02-01T09:00:00Z' }
      ],
      stepDone: { '2027-02-01:vocab': true },
      stepDoneUpdatedAt: { '2027-02-01:vocab': '2027-02-01T09:00:00.000Z' },
      notes: { '2027-02-01': 'Nota antiga' },
      notesUpdatedAt: { '2027-02-01': '2027-02-01T09:00:00.000Z' },
      quiz: { '2027-02-01:q0': 1 },
      readingBookmarks: {
        'a1-t1': { scrollPct: 45, paragraphIndex: 3, favorite: false, completed: false, updatedAt: '2027-02-01T09:00:00.000Z' }
      }
    };

    const localNew: AppState = {
      ...base,
      updatedAt: '2027-02-01T12:00:00.000Z',
      pausePeriods: [
        { id: 'pause-keep', startDate: '2027-12-24', endDate: '2027-12-26', label: 'Natal' }
      ],
      deletedPauseIds: ['pause-del'],
      quickInbox: [
        { id: 'inq-keep', text: 'item ativo', source: 'manual', processed: true, createdAt: '2027-02-01T09:05:00Z' }
      ],
      deletedQuickInboxIds: ['inq-del'],
      savedTexts: [],
      deletedSavedTextIds: ['txt-del'],
      stepDone: { '2027-02-01:vocab': false },
      stepDoneUpdatedAt: { '2027-02-01:vocab': '2027-02-01T11:00:00.000Z' },
      notes: { '2027-02-01': '' },
      notesUpdatedAt: { '2027-02-01': '2027-02-01T11:00:00.000Z' },
      quiz: {},
      quizTombstones: { '2027-02-01:q0': '2027-02-01T11:00:00.000Z' },
      readingBookmarks: {
        'a1-t1': { scrollPct: 45, paragraphIndex: 3, favorite: true, completed: false, updatedAt: '2027-02-01T11:00:00.000Z' }
      }
    };

    const merged = mergeAppStates(localNew, remoteOld);
    expect((merged.pausePeriods || []).map((p) => p.id)).toEqual(['pause-keep']);
    expect((merged.quickInbox || []).map((i) => i.id)).toEqual(['inq-keep']);
    expect((merged.quickInbox || [])[0]?.processed).toBe(true);
    expect(merged.savedTexts.some((t) => t.id === 'txt-del')).toBe(false);
    expect(merged.stepDone['2027-02-01:vocab']).toBe(false);
    expect(merged.notes['2027-02-01']).toBe('');
    expect(merged.quiz['2027-02-01:q0']).toBeUndefined();
    expect(merged.readingBookmarks['a1-t1'].favorite).toBe(true);
    expect(merged.readingBookmarks['a1-t1'].paragraphIndex).toBe(3);
  });
});

describe('P0 — Seção 7.4 & 7.8: Concorrência single-flight e erro de armazenamento', () => {
  it('edição local feita DURANTE um pull lento NÃO desaparece e é empurrada na mesma reconciliação', async () => {
    let local = createDefaultState();
    const remoteBase = createDefaultState();
    remoteBase.done['2027-01-01'] = true;
    remoteBase.updatedAt = '2027-01-05T10:00:00.000Z';

    let cloudStorage: AppState | null = remoteBase;
    let resolvePull!: () => void;
    let pullCalls = 0;
    let pushCount = 0;

    const adapter: CloudAdapter = {
      pull: async () => {
        pullCalls++;
        if (pullCalls === 1) {
          await new Promise<void>((r) => {
            resolvePull = r;
          });
        }
        return { payload: cloudStorage, updatedAt: cloudStorage?.updatedAt || null };
      },
      push: async (st) => {
        pushCount++;
        cloudStorage = st;
      }
    };

    let offlineFlag = false;
    const coord = new SyncCoordinator({
      adapter,
      hydrate: hydrateState,
      getLocalState: () => local,
      commitMergedState: (m) => {
        local = m;
      },
      hasPendingOfflineFlag: () => offlineFlag,
      setPendingOfflineFlag: (p) => {
        offlineFlag = p;
      },
      isOnline: () => true
    });

    const p1 = coord.pullAndReconcile();
    // Enquanto o pull ainda está voando na rede, o usuário conclui a sessão 2027-01-02 localmente!
    local = {
      ...local,
      done: { ...local.done, '2027-01-02': true },
      updatedAt: '2027-01-05T10:05:00.000Z'
    };
    coord.markLocalMutation();

    // Libera o pull da rede
    resolvePull();
    const outcome = await p1;

    expect(outcome.status).toBe('synced');
    expect(outcome.mergedLocalEditsDuringFlight).toBe(true);
    expect(pushCount).toBeGreaterThanOrEqual(1);
    expect(local.done['2027-01-01']).toBe(true);
    expect(local.done['2027-01-02']).toBe(true);
    expect(cloudStorage?.done['2027-01-01']).toBe(true);
    expect(cloudStorage?.done['2027-01-02']).toBe(true);
  });

  it('edição local feita DURANTE um push lento agenda automaticamente uma nova rodada até convergir', async () => {
    let local = createDefaultState();
    local.done['2027-01-01'] = true;
    let cloudStorage: AppState | null = null as AppState | null;
    let pushCalls = 0;
    let releaseFirstPush!: () => void;

    const adapter: CloudAdapter = {
      pull: async () => ({ payload: cloudStorage, updatedAt: cloudStorage?.updatedAt || null }),
      push: async (st) => {
        pushCalls++;
        if (pushCalls === 1) {
          await new Promise<void>((r) => {
            releaseFirstPush = r;
          });
        }
        cloudStorage = st;
      }
    };

    let offlineFlag = false;
    const coord = new SyncCoordinator({
      adapter,
      hydrate: hydrateState,
      getLocalState: () => local,
      commitMergedState: (m) => {
        local = m;
      },
      hasPendingOfflineFlag: () => offlineFlag,
      setPendingOfflineFlag: (p) => {
        offlineFlag = p;
      },
      isOnline: () => true
    });

    const p = coord.pushDirty();
    // Aguarda pull resolver e push #1 iniciar
    await new Promise((r) => setTimeout(r, 15));
    // Usuário faz nova alteração ENQUANTO push #1 ainda está em andamento
    local = {
      ...local,
      done: { ...local.done, '2027-01-04': true },
      updatedAt: '2027-01-05T11:00:00.000Z'
    };
    coord.markLocalMutation();

    releaseFirstPush();
    const res = await p;

    expect(res.status).toBe('synced');
    expect(pushCalls).toBe(2);
    const savedCloud = cloudStorage as AppState | null;
    expect(savedCloud?.done['2027-01-01']).toBe(true);
    expect(savedCloud?.done['2027-01-04']).toBe(true);
  });

  it('nunca reporta synced quando há erro de gravação no armazenamento local ou quando está offline', async () => {
    const local = createDefaultState();
    let online = false;
    let storageErr = false;
    let pending = false;

    const adapter: CloudAdapter = {
      pull: async () => ({ payload: null, updatedAt: null }),
      push: async () => {}
    };

    const coord = new SyncCoordinator({
      adapter,
      hydrate: hydrateState,
      getLocalState: () => local,
      commitMergedState: () => {},
      hasPendingOfflineFlag: () => pending,
      setPendingOfflineFlag: (p) => {
        pending = p;
      },
      isOnline: () => online,
      hasLocalStorageError: () => storageErr
    });

    const offRes = await coord.pushDirty();
    expect(offRes.status).toBe('offline');
    expect(pending).toBe(true);

    online = true;
    storageErr = true;
    const quotaRes = await coord.pushDirty();
    expect(quotaRes.status).toBe('storage_error');
  });
});

describe('P0 — Seção 7.5: Tempo real em Legendas, intervalos curtos/longos e virada de meia-noite', () => {
  it('registra duração real de legenda (ex.: 20s -> 1 min mínimo real ou exato) sem fabricar 5 min e deduplica sobreposição com cronômetro global', () => {
    // Cena de 40s fora do cronômetro global: contabiliza 1 min real (NUNCA 5 min!)
    const subEvent: StudyActivityEvent = {
      id: 'ev-sub-real-1',
      kind: 'independent_subtitle',
      date: '2027-03-01',
      startedAt: '2027-03-01T14:00:00.000Z',
      endedAt: '2027-03-01T14:00:40.000Z',
      durationSec: 40,
      durationMin: 1,
      contentId: 'scene-1',
      label: 'Legendas: Cena Teste',
      source: 'subtitle',
      version: 1,
      updatedAt: '2027-03-01T14:00:40.000Z'
    };
    const breakdown = computeDailyBreakdownFromEvents([subEvent])['2027-03-01'];
    expect(breakdown.studyMin).toBe(1);
    expect(breakdown.immersionMin).toBe(0);

    // Se o cronômetro global cobriu 14:00..14:20, a legenda de 14:05..14:07 sobreposta NÃO soma extra!
    const globalTimerEv: StudyActivityEvent = {
      id: 'ev-glob-1',
      kind: 'timed_stage',
      date: '2027-03-01',
      startedAt: '2027-03-01T14:00:00.000Z',
      endedAt: '2027-03-01T14:20:00.000Z',
      durationSec: 1200,
      durationMin: 20,
      sessionId: '2027-03-01',
      stageId: 'comprehension',
      label: 'Compreensão',
      source: 'timer',
      version: 1,
      updatedAt: '2027-03-01T14:20:00.000Z'
    };
    const overlapSub: StudyActivityEvent = {
      ...subEvent,
      id: 'ev-sub-overlap',
      startedAt: '2027-03-01T14:05:00.000Z',
      endedAt: '2027-03-01T14:07:00.000Z',
      durationSec: 120,
      durationMin: 2
    };
    const synced = syncActivityWithEvents({}, [globalTimerEv, overlapSub]);
    expect(synced['2027-03-01'].studyMin).toBe(20);
    expect(synced['2027-03-01'].timedMin).toBe(20);
    expect(synced['2027-03-01'].independentMin).toBe(0);

    // Sessão cruzando meia-noite UTC (21:50 -03:00 -> 22:10 -03:00 = 20 min contínuos)
    const secCross = mergeOverlappingIntervalsSec([
      {
        startMs: new Date('2027-03-01T23:50:00.000Z').getTime(),
        endMs: new Date('2027-03-02T00:10:00.000Z').getTime()
      }
    ]);
    expect(secCross).toBe(1200);
  });
});

describe('P0 — Seção 7.7: Compactação de histórico com rollup sem descarte silencioso', () => {
  it('preserva totais de tentativas, revisões e leituras no historicalRollup quando listas excedem o limite em memória', () => {
    const base = createDefaultState();
    const manyAttempts: ExerciseAttempt[] = Array.from({ length: 5050 }, (_, i) => ({
      id: `att-${i}`,
      questionId: `q-${i % 100}`,
      skillId: 'a1-pronouns',
      level: 'A1',
      pickedIndex: 0,
      correct: i % 2 === 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 10,
      at: '2027-04-01T12:00:00.000Z'
    }));
    const manyReads: ReadingHistoryEntry[] = Array.from({ length: 515 }, (_, i) => ({
      id: `rd-${i}`,
      textId: `txt-${i % 20}`,
      title: `Text ${i}`,
      level: 'A2',
      wordCount: 200,
      elapsedSec: 120,
      presentationWpm: 100,
      comprehensionPct: 80,
      verifiedWpm: 100,
      lookupsCount: 1,
      mode: 'extensive',
      at: '2027-04-01T12:00:00.000Z'
    }));

    const heavyState: AppState = {
      ...base,
      exerciseAttempts: manyAttempts,
      readingHistory: manyReads
    };
    const { state: compacted, archivedCount } = compactHistoryWithRollup(heavyState);

    expect(compacted.exerciseAttempts.length).toBe(5000);
    expect(compacted.readingHistory.length).toBe(500);
    expect(compacted.historicalRollup?.archivedAttempts).toBe(50);
    expect(compacted.historicalRollup?.archivedAttemptsCorrect).toBe(25);
    expect(compacted.historicalRollup?.archivedReadings).toBe(15);
    expect(compacted.historicalRollup?.archivedWordsRead).toBe(3000);
    expect(archivedCount).toBe(65);

    // Backup v7 inclui archivedRecords e parseAndPreviewBackup valida e conta corretamente
    const json = buildBackupJson(compacted, undefined, [
      { id: 'exerciseAttempts::att-5000', bucket: 'exerciseAttempts', recordId: 'att-5000', at: '2027-04-01T12:00:00.000Z', payload: manyAttempts[5000] }
    ]);
    const preview = parseAndPreviewBackup(json);
    expect(preview.format).toBe('ingles27_v7');
    expect(preview.archivedCount).toBe(1);
    expect(preview.archivedRecords?.length).toBe(1);
  });
});

describe('P1 — Seção 11: Motor de Retenção Espaçada de Habilidades (1d → 90d)', () => {
  const skill = SKILL_TREE[0];

  it('progride pela escada 1d -> 3d -> 7d -> 14d -> 30d -> 60d -> 90d e distingue memória imediata, reconhecimento, retenção, transferência e sustentado', () => {
    expect([...RETENTION_LADDER_DAYS]).toEqual([1, 3, 7, 14, 30, 60, 90]);

    const mk = (id: string, qId: string, day: string, usedHint = false): ExerciseAttempt => ({
      id,
      questionId: qId,
      skillId: skill.id,
      level: 'A1',
      pickedIndex: 0,
      correct: true,
      firstAttempt: true,
      usedHint,
      usedTranslation: false,
      responseSec: 12,
      at: `${day}T15:00:00.000Z`
    });

    // 1 acerto -> immediate / 1 dia
    const p1 = evaluateSkillProgress(skill, [mk('a1', 'q1', '2027-01-01')], DEFAULT_MASTERY_THRESHOLDS, new Date('2027-01-01T16:00:00Z'));
    expect(p1.retentionStage).toBe('immediate');
    expect(p1.retentionIntervalDays).toBe(1);
    expect(p1.dueForRetentionCheck).toBe(false);

    // Após 2 dias sem revisar -> dueForRetentionCheck = true
    const p1Due = evaluateSkillProgress(skill, [mk('a1', 'q1', '2027-01-01')], DEFAULT_MASTERY_THRESHOLDS, new Date('2027-01-03T16:00:00Z'));
    expect(p1Due.dueForRetentionCheck).toBe(true);

    // 2 acertos no mesmo dia -> recognition / 3 dias
    const p2 = evaluateSkillProgress(
      skill,
      [mk('a1', 'q1', '2027-01-01'), mk('a2', 'q2', '2027-01-01')],
      DEFAULT_MASTERY_THRESHOLDS,
      new Date('2027-01-01T18:00:00Z')
    );
    expect(p2.retentionStage).toBe('recognition');
    expect(p2.retentionIntervalDays).toBe(3);

    // 2 dias distintos com 2 acertos -> retention / 7 dias
    const p3 = evaluateSkillProgress(
      skill,
      [mk('a1', 'q1', '2027-01-01'), mk('a2', 'q2', '2027-01-04')],
      DEFAULT_MASTERY_THRESHOLDS,
      new Date('2027-01-05T12:00:00Z')
    );
    expect(p3.retentionStage).toBe('retention');
    expect(p3.retentionIntervalDays).toBe(7);

    // 3 inéditas em 2 dias distintos -> transfer / 30 dias
    const p4 = evaluateSkillProgress(
      skill,
      [mk('a1', 'q1', '2027-01-01'), mk('a2', 'q2', '2027-01-04'), mk('a3', 'q3', '2027-01-04')],
      DEFAULT_MASTERY_THRESHOLDS,
      new Date('2027-01-05T12:00:00Z')
    );
    expect(p4.retentionStage).toBe('transfer');
    expect(p4.retentionIntervalDays).toBe(30);

    // 5 dias distintos ao longo de 50 dias -> sustained / 90 dias
    const p5 = evaluateSkillProgress(
      skill,
      [
        mk('a1', 'q1', '2027-01-01'),
        mk('a2', 'q2', '2027-01-05'),
        mk('a3', 'q3', '2027-01-15'),
        mk('a4', 'q4', '2027-02-01'),
        mk('a5', 'q5', '2027-02-20')
      ],
      DEFAULT_MASTERY_THRESHOLDS,
      new Date('2027-02-22T12:00:00Z')
    );
    expect(p5.retentionStage).toBe('sustained');
    expect(p5.retentionIntervalDays).toBe(90);

    // Acertar apenas com dica (0 inéditas independentes) -> insufficient_evidence
    const pHintOnly = evaluateSkillProgress(
      skill,
      [mk('h1', 'q1', '2027-01-01', true), mk('h2', 'q2', '2027-01-03', true)],
      DEFAULT_MASTERY_THRESHOLDS,
      new Date('2027-01-04T12:00:00Z')
    );
    expect(pHintOnly.status).toBe('insufficient_evidence');

    // Habilidade com dueForRetentionCheck gera recomendação explicável e entra na fila com questão inédita
    const st = createDefaultState();
    const progMap = { [skill.id]: p1Due };
    const recs = buildAdaptiveRecommendations({
      state: st,
      skills: [skill],
      skillProgress: progMap,
      currentLevel: 'A1'
    });
    expect(recs.some((r) => r.id === `rec-ret-${skill.id}`)).toBe(true);

    const queue = buildCumulativeExerciseQueue({
      bank: EXERCISE_BANK,
      currentWeek: 6,
      currentLevel: 'A2',
      attempts: [mk('a1', EXERCISE_BANK.find((q) => q.skillId === skill.id)?.id || 'q1', '2027-01-01')],
      errorSkillIds: [],
      skillProgress: progMap,
      count: 6,
      seed: 3
    });
    expect(queue.length).toBe(6);
  });
});
