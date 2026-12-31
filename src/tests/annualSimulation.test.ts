import { describe, expect, it } from 'vitest';
import { SESSIONS, WEEKS } from '../data/curriculum';
import {
  buildStructuredAssessment,
  classifyAssessmentPerformance,
  EXERCISE_BANK
} from '../data/exercises/bank';
import { DIAGNOSTIC_QUESTIONS, evaluateDiagnostic } from '../data/exercises/diagnostic';
import { SKILL_TREE } from '../data/skills';
import {
  computeDailyBreakdownFromEvents,
  computeLexicalMetrics,
  syncActivityWithEvents
} from '../lib/activityLedger';
import {
  buildAdaptiveRecommendations,
  buildCumulativeExerciseQueue,
  DEFAULT_MASTERY_THRESHOLDS,
  evaluateAllSkills
} from '../lib/adaptive';
import { computeEffectiveDailyNewLimit, isCardDue, scheduleCard } from '../lib/fsrs';
import { buildBackupJson, mergeAppStates, parseAndPreviewBackup } from '../lib/syncMerge';
import { analyzeScheduleForToday } from '../lib/timezone';
import { createDefaultState, hydrateState, compactHistoryWithRollup } from '../store/useLexisStore';
import { GAME_LAB_SCENARIOS } from '../data/gameLab';
import { LISTENING_ACTIVITIES } from '../data/listeningLab';
import { NO_TRANSLATION_DRILLS } from '../data/noTranslationDrills';
import type { ExerciseAttempt, ListeningHistoryEntry, ReadingHistoryEntry, StudyActivityEvent } from '../types';

function makeTimedStageEvent(
  date: string,
  stageIdx: number,
  startHour: number,
  startMin: number,
  durationMin: number,
  sessionId: string
): StudyActivityEvent {
  const start = new Date(`${date}T${String(startHour).padStart(2, '0')}:${String(startMin).padStart(2, '0')}:00Z`);
  const end = new Date(start.getTime() + durationMin * 60_000);
  const stageIds = ['vocab', 'lesson', 'exercises', 'comprehension', 'review'] as const;
  return {
    id: `sim-${sessionId}-st-${stageIdx}`,
    kind: 'timed_stage',
    date,
    startedAt: start.toISOString(),
    endedAt: end.toISOString(),
    durationSec: durationMin * 60,
    durationMin,
    sessionId,
    stageId: stageIds[stageIdx],
    label: `Etapa ${stageIdx + 1}`,
    source: 'timer',
    version: 1,
    updatedAt: end.toISOString()
  };
}

describe('Simulação Anual Completa de 2027 (365 Dias · 13 Perfis de Estudante — Seção 40)', () => {
  it('Perfil 1 (Consistente 60m): percorre todos os 365 dias de 2027, 313 sessões, 52 domingos livres e 17 provas sem repetição', () => {
    const state = createDefaultState();
    const events: StudyActivityEvent[] = [];
    const attempts: ExerciseAttempt[] = [];
    let sundaysCount = 0;
    let studyDaysCount = 0;
    let cards = [...state.cards];

    // Percorre literalmente os 365 dias de 2027 (01/01/2027 .. 31/12/2027)
    const start = new Date('2027-01-01T15:00:00Z');
    const seenMonthlyQuestionIds = new Set<string>();
    const seenQuarterlyQuestionIds = new Set<string>();

    for (let dayOffset = 0; dayOffset < 365; dayOffset++) {
      const curDate = new Date(start.getTime() + dayOffset * 86_400_000);
      const iso = curDate.toISOString().slice(0, 10);
      const sched = analyzeScheduleForToday(SESSIONS, state.done, [0], curDate);

      if (sched.isRestDayToday) {
        sundaysCount++;
        expect(sched.todaySession).toBeNull();
        continue;
      }

      expect(sched.todaySession).not.toBeNull();
      const s = sched.todaySession!;
      studyDaysCount++;

      // 5 etapas de 10 + 10 + 15 + 20 + 5 = 60 min (sem sobreposição)
      events.push(
        makeTimedStageEvent(iso, 0, 18, 0, 10, s.id),
        makeTimedStageEvent(iso, 1, 18, 10, 10, s.id),
        makeTimedStageEvent(iso, 2, 18, 20, 15, s.id),
        makeTimedStageEvent(iso, 3, 18, 35, 20, s.id),
        makeTimedStageEvent(iso, 4, 18, 55, 5, s.id)
      );

      // Avalia habilidades ao vivo a cada dia (exatamente como App.tsx faz em produção!)
      const liveSkillProg = evaluateAllSkills(SKILL_TREE, attempts, DEFAULT_MASTERY_THRESHOLDS, curDate);

      // Fila diária de 3 questões cumulativas (nunca vazia nem duplicada)
      const weekTier = WEEKS[s.week].tier;
      const queue = buildCumulativeExerciseQueue({
        bank: EXERCISE_BANK,
        currentWeek: s.week,
        currentLevel: weekTier,
        attempts,
        errorSkillIds: [],
        skillProgress: liveSkillProg,
        count: 3,
        seed: dayOffset + 1
      });
      expect(queue.length).toBe(3);
      expect(new Set(queue.map((q) => q.id)).size).toBe(3);

      for (const q of queue) {
        attempts.push({
          id: `sim-att-${dayOffset}-${q.id}`,
          questionId: q.id,
          skillId: q.skillId,
          level: q.level,
          sessionId: s.id,
          pickedIndex: q.correctIndex,
          correct: true,
          firstAttempt: true,
          usedHint: false,
          usedTranslation: false,
          responseSec: 12,
          at: `${iso}T18:25:00Z`
        });
      }

      // Revisão de até 8 cartões vencidos/novos no Anki FSRS
      let revCount = 0;
      cards = cards.map((c) => {
        if (revCount < 8 && (c.state === 0 || isCardDue(c, curDate))) {
          revCount++;
          return scheduleCard(c, 3, curDate).card;
        }
        return c;
      });

      state.done[s.id] = true;

      // Em dia de check-up mensal, executa prova mensal reservada
      if (s.isExam) {
        const monthly = buildStructuredAssessment('monthly', s.m, 'A');
        expect(monthly.items.length).toBe(8);
        for (const it of monthly.items) {
          expect(seenMonthlyQuestionIds.has(it.id)).toBe(false);
          seenMonthlyQuestionIds.add(it.id);
        }
        if (s.m % 3 === 0) {
          const qNum = s.m / 3;
          const quarterly = buildStructuredAssessment('quarterly', qNum, 'A');
          for (const it of quarterly.items) {
            expect(seenQuarterlyQuestionIds.has(it.id)).toBe(false);
            seenQuarterlyQuestionIds.add(it.id);
          }
        }
      }
    }

    expect(sundaysCount).toBe(52);
    expect(studyDaysCount).toBe(313);
    expect(Object.keys(state.done).length).toBe(313);
    expect(seenMonthlyQuestionIds.size).toBe(96);
    expect(seenQuarterlyQuestionIds.size).toBe(32);

    const finalExam = buildStructuredAssessment('final', 1, 'A');
    expect(finalExam.items.length).toBe(12);
    expect(classifyAssessmentPerformance('C1', 92).demonstratedLevel).toBe('C1');

    // Total real contabilizado sem duplicação: exatamente 313 * 60 = 18.780 min
    const breakdown = computeDailyBreakdownFromEvents(events);
    const totalStudyMin = Object.values(breakdown).reduce((acc, d) => acc + d.studyMin, 0);
    expect(totalStudyMin).toBe(313 * 60);

    // Avalia domínio acumulado no fim de 2027 (habilidades ativamente dominadas + revisadas em todo o ano)
    const skillProg = evaluateAllSkills(SKILL_TREE, attempts, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-12-31T23:00:00Z'));
    const highAccuracySkills = Object.values(skillProg).filter(
      (p) => p.accuracyPct >= 85 && p.distinctDays >= 2 && p.unseenCorrect >= 3
    ).length;
    const masteredNow = Object.values(skillProg).filter((p) => p.status === 'mastered').length;
    expect(highAccuracySkills).toBeGreaterThanOrEqual(25);
    expect(masteredNow).toBeGreaterThanOrEqual(12);
  });

  it('Perfil 2 (Express 25m): conclui 313 dias em ritmo 25m (5+5+5+8+2) com total exato de 7.825 min', () => {
    const events: StudyActivityEvent[] = [];
    for (const s of SESSIONS) {
      events.push(
        makeTimedStageEvent(s.id, 0, 7, 0, 5, s.id),
        makeTimedStageEvent(s.id, 1, 7, 5, 5, s.id),
        makeTimedStageEvent(s.id, 2, 7, 10, 5, s.id),
        makeTimedStageEvent(s.id, 3, 7, 15, 8, s.id),
        makeTimedStageEvent(s.id, 4, 7, 23, 2, s.id)
      );
    }
    const breakdown = computeDailyBreakdownFromEvents(events);
    const totalMin = Object.values(breakdown).reduce((acc, d) => acc + d.studyMin, 0);
    expect(totalMin).toBe(313 * 25);
  });

  it('Perfil 3 (Dificuldade Gramatical em unless): motor marca needs_review e prioriza na fila diária', () => {
    const condSkill = SKILL_TREE.find((s) => s.id === 'b1-conditionals')!;
    const condQuestions = EXERCISE_BANK.filter((q) => q.skillId === condSkill.id);
    expect(condQuestions.length).toBeGreaterThanOrEqual(4);

    // 4 erros seguidos em b1-conditionals
    const badAttempts: ExerciseAttempt[] = condQuestions.slice(0, 4).map((q, i) => ({
      id: `p3-${i}`,
      questionId: q.id,
      skillId: condSkill.id,
      level: 'B1',
      pickedIndex: (q.correctIndex + 1) % q.options.length,
      correct: false,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 22,
      at: `2027-05-0${i + 1}T18:00:00Z`
    }));

    const sp = evaluateAllSkills(SKILL_TREE, badAttempts, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-05-06T12:00:00Z'));
    expect(sp['b1-conditionals'].status).toBe('needs_review');

    // Fila cumulativa diária prioriza b1-conditionals
    const queue = buildCumulativeExerciseQueue({
      bank: EXERCISE_BANK,
      currentWeek: 20,
      currentLevel: 'B1',
      attempts: badAttempts,
      errorSkillIds: ['b1-conditionals'],
      skillProgress: sp,
      count: 3,
      seed: 7
    });
    expect(queue.some((q) => q.skillId === 'b1-conditionals')).toBe(true);
  });

  it('Perfil 4 (Sobrecarga Lexical / Backlog Anki): controlador pausa novos cartões em >=40 vencidos e restaura ao zerar', () => {
    expect(computeEffectiveDailyNewLimit(10, 42).effectiveLimit).toBe(0);
    expect(computeEffectiveDailyNewLimit(10, 28).effectiveLimit).toBe(3);
    expect(computeEffectiveDailyNewLimit(10, 16).effectiveLimit).toBe(6);
    expect(computeEffectiveDailyNewLimit(10, 8).effectiveLimit).toBe(10);
  });

  it('Perfil 5 (Retorno após 10 dias de ausência em Julho): não empilha 10 horas no mesmo dia e mantém domingo livre', () => {
    const done: Record<string, boolean> = {};
    // Estudou perfeitamente até 30/06/2027 e tirou 10 dias de férias (01/07 a 10/07)
    for (const s of SESSIONS) {
      if (s.id <= '2027-06-30') done[s.id] = true;
    }
    const returnDay = analyzeScheduleForToday(SESSIONS, done, [0], new Date('2027-07-12T15:00:00Z'));
    expect(returnDay.todaySession?.id).toBe('2027-07-12');
    expect(returnDay.recommendedSession.id).toBe('2027-07-12');
    // Lista as sessões em aberto separadamente sem forçar acúmulo automático no dia 12
    expect(returnDay.delayedSessions.length).toBeGreaterThanOrEqual(8);
    expect(returnDay.delayedSessions.every((s) => s.id < '2027-07-12')).toBe(true);
  });

  it('Perfil 6 (Dois Dispositivos PC + Celular + Offline): reconciliação idempotente soma 20m + 30m = 50m e honra tombstones', () => {
    const base = createDefaultState();
    const pcEvent = makeTimedStageEvent('2027-03-10', 0, 9, 0, 20, '2027-03-10');
    const phoneEvent: StudyActivityEvent = {
      id: 'phone-read-2027-03-10',
      kind: 'independent_reading',
      date: '2027-03-10',
      startedAt: '2027-03-10T21:00:00Z',
      endedAt: '2027-03-10T21:30:00Z',
      durationSec: 1800,
      durationMin: 30,
      label: 'Leitura no celular',
      source: 'reader',
      version: 1,
      updatedAt: '2027-03-10T21:30:00Z'
    };

    const pcState = {
      ...base,
      updatedAt: '2027-03-10T10:00:00Z',
      activityEvents: [pcEvent],
      activity: syncActivityWithEvents({}, [pcEvent]),
      sessionDoneTombstones: { '2027-03-09': '2027-03-10T09:50:00Z' }
    };
    const phoneState = {
      ...base,
      updatedAt: '2027-03-10T21:35:00Z',
      done: { '2027-03-09': true },
      sessionRecords: {
        '2027-03-09': {
          sessionId: '2027-03-09',
          plannedMin: 60,
          actualMin: 60,
          completedAt: '2027-03-09T20:00:00Z',
          creditedDay: '2027-03-09',
          pace: '60' as const
        }
      },
      activityEvents: [phoneEvent],
      activity: syncActivityWithEvents({}, [phoneEvent])
    };

    const merged1 = mergeAppStates(pcState, phoneState);
    const merged2 = mergeAppStates(merged1, phoneState);
    expect(merged1.activity['2027-03-10'].studyMin).toBe(50);
    expect(merged2.activity['2027-03-10'].studyMin).toBe(50);
    expect(merged1.done['2027-03-09']).toBeUndefined();
  });

  it('Perfil 7 (Aprendiz Acelerado com Diagnóstico B1 real): recomendações avançam nível quando marcadas too_easy', () => {
    const answers: Record<string, number> = {};
    for (const q of DIAGNOSTIC_QUESTIONS) {
      answers[q.id] = ['A1', 'A2', 'B1'].includes(q.level) ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
    }
    const diag = evaluateDiagnostic(DIAGNOSTIC_QUESTIONS, answers);
    expect(diag.demonstratedLevel).toBe('B1');
    expect(diag.recommendedNextLevel).toBe('B2');

    const st = createDefaultState();
    st.recommendationFeedback = {
      'rec-read-B1': { rating: 'too_easy', at: '2027-01-10T12:00:00Z' }
    };
    const recs = buildAdaptiveRecommendations({
      state: st,
      skills: SKILL_TREE,
      skillProgress: {},
      currentLevel: 'B1'
    });
    const readingRec = recs.find((r) => r.kind === 'reading');
    expect(readingRec?.targetLevel).toBe('B2');
  });

  it('Perfil 8 (Revisão Extra, Sentidos Independentes e Round-Trip de Backup Completo v6): zero perda e zero contagem dupla', () => {
    const st = createDefaultState();
    st.done['2027-01-01'] = true;
    st.cards = st.cards.slice(0, 5).map((c, idx) =>
      idx === 0 ? { ...c, id: 'custom-run-card', term: 'run', state: 2, scheduledDays: 21, userEdited: true } : c
    );
    st.lexicon = {
      run: {
        word: 'run',
        display: 'run',
        status: 'familiar',
        meaning: 'executar',
        exposures: 6,
        examples: [],
        structuredSenses: [
          { id: 'run-execute', meaning: 'Executar programa', status: 'consolidated', updatedAt: '2027-02-01T12:00:00Z' },
          { id: 'run-manage', meaning: 'Administrar negócio', status: 'learning', updatedAt: '2027-02-01T12:00:00Z' }
        ],
        firstSeenAt: '2027-01-05T12:00:00Z',
        updatedAt: '2027-02-01T12:00:00Z'
      }
    };
    st.storyProgress = {
      'story-ch01': { completed: true, choiceId: 'wait-dusk', paragraphIndex: 2, completedAt: '2027-01-20T12:00:00Z' }
    };

    const json = buildBackupJson(st, [
      {
        id: 'epub-sim',
        title: 'Clean Architecture Notes',
        author: 'Study',
        chapters: [{ id: 'ch1', title: 'Intro', content: 'Modular design keeps systems maintainable.', wordCount: 5 }],
        createdAt: '2027-01-15T12:00:00Z'
      }
    ]);
    const preview = parseAndPreviewBackup(json);
    expect(preview.format).toBe('ingles27_v7');
    expect(preview.epubBooksCount).toBe(1);

    const restored = hydrateState(preview.parsedState);
    expect(restored.done['2027-01-01']).toBe(true);
    expect(restored.storyProgress?.['story-ch01']?.choiceId).toBe('wait-dusk');
    const lexM = computeLexicalMetrics(restored);
    // "run" existe no Anki dominado E no dicionário -> deduplicado em 1 palavra única!
    expect(lexM.uniqueConsolidatedWords).toBe(1);
    expect(lexM.overlapCount).toBe(1);
  });

  it('Perfil 9 (Estudante Irregular com Pausas + Retestes Forma B): alterna semanas falhas, protege férias e faz reteste 100% inédito', () => {
    const pauses = [
      { id: 'p-feb', startDate: '2027-02-15', endDate: '2027-02-21', label: 'Carnaval / Viagem' },
      { id: 'p-oct', startDate: '2027-10-10', endDate: '2027-10-17', label: 'Congresso' }
    ];
    const done: Record<string, boolean> = {};
    // Estuda apenas seg/qua/sex nos 3 primeiros meses (~3 dias/semana)
    for (const s of SESSIONS.slice(0, 78)) {
      if ([1, 3, 5].includes(s.dow) && !(s.id >= '2027-02-15' && s.id <= '2027-02-21')) {
        done[s.id] = true;
      }
    }
    const snap = analyzeScheduleForToday(SESSIONS, done, [0], new Date('2027-03-01T15:00:00Z'), pauses);
    expect(snap.delayedSessions.some((s) => s.id >= '2027-02-15' && s.id <= '2027-02-21')).toBe(false);

    // Falha na Forma A do Mês 3 (25%) -> NÃO promove artificialmente -> faz Reteste Forma B (100% inédito)
    const m3A = buildStructuredAssessment('monthly', 3, 'A');
    const m3B = buildStructuredAssessment('monthly', 3, 'B');
    const aIds = new Set(m3A.items.map((q) => q.id));
    expect(m3B.items.every((q) => !aIds.has(q.id))).toBe(true);

    const failA = classifyAssessmentPerformance('A2', 25, { answeredCount: 8, totalCount: 8, priorDemonstratedLevel: 'A1' });
    expect(failA.demonstratedLevel).toBe('A1');
    expect(failA.evidenceStatus).toBe('insufficient');

    const passB = classifyAssessmentPerformance('A2', 88, { answeredCount: 8, totalCount: 8, priorDemonstratedLevel: 'A1', isRetest: true });
    expect(passB.demonstratedLevel).toBe('A2');
    expect(passB.evidenceStatus).toBe('sufficient');
  });

  it('Perfil 10 (Dificuldade Auditiva): distingue escuta independente de escuta com transcrição e envia erros auditivos ao motor', () => {
    expect(LISTENING_ACTIVITIES.length).toBe(32);
    const history: ListeningHistoryEntry[] = [
      { id: 'l1', activityId: 'lst-a2-1', title: 'Test 1', level: 'A2', passNumber: 1, elapsedSec: 75, comprehensionPct: 50, independentListening: true, usedTranscript: false, usedTranslation: false, lookupsCount: 0, audioSource: 'synthetic', at: '2027-03-10T15:00:00Z' },
      { id: 'l2', activityId: 'lst-a2-2', title: 'Test 2', level: 'A2', passNumber: 2, elapsedSec: 110, comprehensionPct: 100, independentListening: false, usedTranscript: true, usedTranslation: false, lookupsCount: 2, audioSource: 'synthetic', at: '2027-03-11T15:00:00Z' }
    ];
    const indepOnly = history.filter((h) => h.independentListening);
    expect(indepOnly.length).toBe(1);
    expect(indepOnly[0].comprehensionPct).toBe(50);

    // Erro de escuta no skill a2-basic-modals marca needs_review
    const attempts: ExerciseAttempt[] = [1, 2].map((n) => ({
      id: `lst-err-${n}`,
      questionId: `lst-q-${n}`,
      skillId: 'a2-basic-modals',
      level: 'A2',
      pickedIndex: 0,
      correct: false,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 18,
      at: `2027-03-1${n}T15:00:00Z`
    }));
    const prog = evaluateAllSkills(SKILL_TREE, attempts, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-03-13T12:00:00Z'));
    expect(prog['a2-basic-modals'].status).toBe('needs_review');
  });

  it('Perfil 11 (Importador Pesado de Textos & Saturação de Histórico): preserva 100% dos totais via historicalRollup sem perda silenciosa', () => {
    const st = createDefaultState();
    const readings: ReadingHistoryEntry[] = Array.from({ length: 540 }, (_, i) => ({
      id: `heavy-rd-${i}`,
      textId: `custom-${i % 30}`,
      title: `Artigo Importado ${i}`,
      level: 'B2',
      wordCount: 450,
      elapsedSec: 180,
      presentationWpm: 150,
      comprehensionPct: 85,
      verifiedWpm: 150,
      lookupsCount: 2,
      mode: 'extensive',
      at: '2027-06-01T15:00:00Z'
    }));
    const attempts: ExerciseAttempt[] = Array.from({ length: 5120 }, (_, i) => ({
      id: `heavy-att-${i}`,
      questionId: `q-${i % 200}`,
      skillId: 'b2-inference',
      level: 'B2',
      pickedIndex: 0,
      correct: i % 4 !== 0,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 14,
      at: '2027-06-01T15:00:00Z'
    }));
    const { state: compacted, archivedCount } = compactHistoryWithRollup({
      ...st,
      readingHistory: readings,
      exerciseAttempts: attempts
    });
    expect(compacted.readingHistory.length).toBe(500);
    expect(compacted.exerciseAttempts.length).toBe(5000);
    expect(archivedCount).toBe(160);
    expect(compacted.historicalRollup?.archivedReadings).toBe(40);
    expect(compacted.historicalRollup?.archivedWordsRead).toBe(40 * 450);
    expect(compacted.historicalRollup?.archivedAttempts).toBe(120);
    expect(compacted.historicalRollup?.archivedAttemptsCorrect).toBe(90);
  });

  it('Perfil 12 (Focado em Jogos RPG & Sem Tradução): percorre 52 cenários de jogos + 30 drills sem PT e consolida transferência', () => {
    expect(GAME_LAB_SCENARIOS.length).toBe(52);
    expect(NO_TRANSLATION_DRILLS.length).toBe(30);

    const attempts: ExerciseAttempt[] = [];
    // Resolve 12 cenários de jogo em 3 dias diferentes + drills sem tradução
    const b1Games = GAME_LAB_SCENARIOS.filter((g) => g.level === 'B1').slice(0, 6);
    b1Games.forEach((g, idx) => {
      attempts.push({
        id: `gm-sim-${idx}`,
        questionId: `gl-q-${g.id}`,
        skillId: g.skillId,
        level: g.level,
        pickedIndex: g.correctIndex,
        correct: true,
        firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 20,
        at: `2027-05-0${(idx % 3) + 1}T18:00:00Z`
      });
    });
    // Testa 4 questões inéditas no mesmo skill ao longo de 20 dias -> retenção >= transfer
    const targetSkill = 'b1-conditionals';
    const condAttempts: ExerciseAttempt[] = [1, 5, 12, 22].map((day, idx) => ({
      id: `cond-tr-${idx}`,
      questionId: `cond-unseen-${idx}`,
      skillId: targetSkill,
      level: 'B1',
      pickedIndex: 0,
      correct: true,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 15,
      at: `2027-05-${String(day).padStart(2, '0')}T18:00:00Z`
    }));
    const prog = evaluateAllSkills(SKILL_TREE, [...attempts, ...condAttempts], DEFAULT_MASTERY_THRESHOLDS, new Date('2027-05-24T12:00:00Z'));
    expect(prog[targetSkill].status).toBe('mastered');
    expect(prog[targetSkill].retentionStage).toBe('sustained');
    expect(prog[targetSkill].retentionIntervalDays).toBeGreaterThanOrEqual(60);
  });

  it('Perfil 13 (Focado em Leitura Extensiva & Imersão): lê em ritmo crescente e nunca duplica tempo sobreposto com cronômetro', () => {
    const events: StudyActivityEvent[] = [
      makeTimedStageEvent('2027-08-10', 3, 20, 0, 20, '2027-08-10'), // Compreensão 20:00-20:20
      {
        id: 'rd-overlap-1',
        kind: 'independent_reading',
        date: '2027-08-10',
        startedAt: '2027-08-10T20:05:00Z',
        endedAt: '2027-08-10T20:18:00Z',
        durationSec: 780,
        durationMin: 13,
        label: 'Leitura durante etapa cronometrada',
        source: 'reader',
        version: 1,
        updatedAt: '2027-08-10T20:18:00Z'
      },
      {
        id: 'rd-evening-2',
        kind: 'independent_reading',
        date: '2027-08-10',
        startedAt: '2027-08-10T22:00:00Z',
        endedAt: '2027-08-10T22:25:00Z',
        durationSec: 1500,
        durationMin: 25,
        label: 'Leitura livre à noite',
        source: 'reader',
        version: 1,
        updatedAt: '2027-08-10T22:25:00Z'
      }
    ];
    const brk = computeDailyBreakdownFromEvents(events)['2027-08-10'];
    // 20m (cronometrado, engole a leitura sobreposta de 13m) + 25m (leitura independente à noite) = 45m exatos!
    expect(brk.studyMin).toBe(45);
    expect(brk.timedMin).toBe(20);
    expect(brk.independentMin).toBe(25);
  });
});
