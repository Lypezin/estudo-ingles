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
import { createDefaultState, hydrateState } from '../store/useLexisStore';
import type { ExerciseAttempt, StudyActivityEvent } from '../types';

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

describe('Simulação Anual Completa de 2027 (365 Dias · 8 Perfis de Estudante — Seção 46)', () => {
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
    expect(preview.format).toBe('ingles27_v6');
    expect(preview.epubBooksCount).toBe(1);

    const restored = hydrateState(preview.parsedState);
    expect(restored.done['2027-01-01']).toBe(true);
    expect(restored.storyProgress?.['story-ch01']?.choiceId).toBe('wait-dusk');
    const lexM = computeLexicalMetrics(restored);
    // "run" existe no Anki dominado E no dicionário -> deduplicado em 1 palavra única!
    expect(lexM.uniqueConsolidatedWords).toBe(1);
    expect(lexM.overlapCount).toBe(1);
  });
});
