import { describe, expect, it } from 'vitest';
import { SESSIONS, WEEKS } from '../data/curriculum';
import { EXERCISE_BANK } from '../data/exercises/bank';
import { DIAGNOSTIC_QUESTIONS, evaluateDiagnostic } from '../data/exercises/diagnostic';
import { getDeepLessonForWeek } from '../data/lessons';
import { GRADED_READINGS } from '../data/readings';
import { SUBTITLE_SCENES } from '../data/readerLibrary';
import { SKILL_TREE } from '../data/skills';
import { buildCumulativeExerciseQueue, evaluateAllSkills } from '../lib/adaptive';
import { scheduleCard } from '../lib/fsrs';
import { analyzeScheduleForToday } from '../lib/timezone';
import { computeStudyStreak, shuffleOptionsWithAnswer } from '../lib/utils';
import { createDefaultState, getTimerElapsedSec } from '../store/useLexisStore';

describe('Prontidão Completa para 01/01/2027 (Primeiras 14 Sessões e Fluxo Dia 1)', () => {
  it('inicia exatamente em 01/01/2027 (Preparação), mantém 02/01 preparação e 03/01 domingo livre', () => {
    const day1 = analyzeScheduleForToday(SESSIONS, {}, [0], new Date('2027-01-01T14:00:00Z'));
    expect(day1.realTodayIso).toBe('2027-01-01');
    expect(day1.isPre2027).toBe(false);
    expect(day1.isRestDayToday).toBe(false);
    expect(day1.delayedSessions.length).toBe(0);
    expect(day1.todaySession?.id).toBe('2027-01-01');
    expect(day1.recommendedSession.id).toBe('2027-01-01');

    const day2 = analyzeScheduleForToday(SESSIONS, { '2027-01-01': true }, [0], new Date('2027-01-02T14:00:00Z'));
    expect(day2.todaySession?.id).toBe('2027-01-02');
    expect(day2.todaySession?.week).toBe(0);
    expect(day2.delayedSessions.length).toBe(0);

    const sunday = analyzeScheduleForToday(
      SESSIONS,
      { '2027-01-01': true, '2027-01-02': true },
      [0],
      new Date('2027-01-03T14:00:00Z')
    );
    expect(sunday.isRestDayToday).toBe(true);
    expect(sunday.todaySession).toBeNull();
    expect(sunday.delayedSessions.length).toBe(0);

    const monday = analyzeScheduleForToday(
      SESSIONS,
      { '2027-01-01': true, '2027-01-02': true },
      [0],
      new Date('2027-01-04T14:00:00Z')
    );
    expect(monday.todaySession?.id).toBe('2027-01-04');
    expect(monday.todaySession?.week).toBe(1);
    expect(monday.delayedSessions.length).toBe(0);
  });

  it('garante que todas as primeiras 14 sessões (01/01 a 16/01) possuem aula artesanal, exercícios inéditos e leitura/cena compatível', () => {
    const first14 = SESSIONS.slice(0, 14);
    expect(first14[0].id).toBe('2027-01-01');
    expect(first14[13].id).toBe('2027-01-16');

    for (const s of first14) {
      const week = WEEKS[s.week];
      const deep = getDeepLessonForWeek(s.week);
      expect(deep.whatYouWillLearn.length).toBeGreaterThan(20);
      expect(deep.highlightedSentence.parts.length).toBeGreaterThanOrEqual(2);
      expect(deep.examples.game[0].length).toBeGreaterThan(10);
      expect(deep.examples.movie[0].length).toBeGreaterThan(10);
      expect(deep.examples.tech[0].length).toBeGreaterThan(10);

      const queue = buildCumulativeExerciseQueue({
        bank: EXERCISE_BANK,
        currentWeek: s.week,
        currentLevel: week.tier,
        attempts: [],
        errorSkillIds: [],
        skillProgress: {},
        count: 3,
        seed: s.day
      });
      expect(queue.length).toBe(3);
      expect(new Set(queue.map((q) => q.id)).size).toBe(3);

      const readingsForLevel = GRADED_READINGS.filter((r) => r.level === week.tier);
      const scenesForLevel = SUBTITLE_SCENES.filter((sc) => sc.level === week.tier);
      expect(readingsForLevel.length).toBeGreaterThanOrEqual(4);
      expect(scenesForLevel.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('simula a jornada completa do Dia 1 (Diagnóstico → Timer → Anki → Exercícios → Evolução) sem inconsistências', () => {
    const state = createDefaultState();

    // 1. Diagnóstico Inicial (simulando estudante acertando A1/A2 = 12/30)
    const diagAnswers: Record<string, number> = {};
    for (const q of DIAGNOSTIC_QUESTIONS) {
      diagAnswers[q.id] = q.level === 'A1' || q.level === 'A2' ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
    }
    const diag = evaluateDiagnostic(DIAGNOSTIC_QUESTIONS, diagAnswers);
    // Seção 6.6: acertou apenas A1 e A2 → demonstrado é A2 e próximo recomendado é B1 (nunca promove sem evidência no nível!)
    expect(diag.level).toBe('A2');
    expect(diag.demonstratedLevel).toBe('A2');
    expect(diag.recommendedNextLevel).toBe('B1');
    expect(diag.score).toBe(12);
    expect(diag.total).toBe(30);

    // 2. Cronômetro global rodando 10 min na Etapa 01
    const timer = {
      sessionId: '2027-01-01',
      stageId: 'vocab' as const,
      label: 'Revisão de Vocabulário',
      durationSec: 600,
      accumulatedSec: 0,
      startedAt: '2027-01-01T19:00:00.000Z'
    };
    expect(getTimerElapsedSec(timer, new Date('2027-01-01T19:10:00.000Z').getTime())).toBe(600);

    // 3. Revisão de 10 cartões novos no Anki FSRS
    const nowDay1 = new Date('2027-01-01T19:10:00.000Z');
    const reviewed = state.cards.slice(0, 10).map((c) => scheduleCard(c, 3, nowDay1).card);
    expect(reviewed.every((c) => c.state === 2 && c.scheduledDays >= 1)).toBe(true);

    // 4. Exercícios do Dia 1 com embaralhamento preservando gabarito
    const dailyQ = buildCumulativeExerciseQueue({
      bank: EXERCISE_BANK,
      currentWeek: 0,
      currentLevel: 'A1',
      attempts: [],
      errorSkillIds: [],
      skillProgress: {},
      count: 3,
      seed: 1
    });
    for (const q of dailyQ) {
      const sh = shuffleOptionsWithAnswer(q.options, q.correctIndex, `2027-01-01:${q.id}`);
      expect(sh.options[sh.correctIndex]).toBe(q.options[q.correctIndex]);
    }

    // 5. Avaliação adaptativa inicial nunca infla para C1 nem marca mastered com 1 acerto
    const sp = evaluateAllSkills(
      SKILL_TREE,
      [
        {
          id: 'att-d1',
          questionId: dailyQ[0].id,
          skillId: dailyQ[0].skillId,
          level: 'A1',
          sessionId: '2027-01-01',
          pickedIndex: dailyQ[0].correctIndex,
          correct: true,
          firstAttempt: true,
          usedHint: false,
          usedTranslation: false,
          responseSec: 14,
          at: '2027-01-01T19:25:00.000Z'
        }
      ],
      state.settings.masteryThresholds,
      nowDay1
    );
    expect(sp[dailyQ[0].skillId].status).toBe('introduced');
    expect(Object.values(sp).filter((p) => p.status === 'mastered').length).toBe(0);

    // 6. Sequência protegida no primeiro domingo livre (03/01)
    const streakOnMon = computeStudyStreak(
      {
        '2027-01-01': { studyMin: 60, immersionMin: 30, reviews: 10, wordsRead: 180 },
        '2027-01-02': { studyMin: 60, immersionMin: 45, reviews: 12, wordsRead: 220 },
        '2027-01-04': { studyMin: 60, immersionMin: 20, reviews: 15, wordsRead: 250 }
      },
      [0],
      new Date('2027-01-04T20:00:00Z')
    );
    expect(streakOnMon.current).toBe(3);
  });
});
