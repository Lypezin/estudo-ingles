import { describe, expect, it } from 'vitest';
import { MONTHS, SESSIONS, WEEKS } from '../data/curriculum';
import { EXERCISE_BANK } from '../data/exercises/bank';
import { SKILL_BY_ID, SKILL_TREE } from '../data/skills';
import {
  buildCumulativeExerciseQueue,
  DEFAULT_MASTERY_THRESHOLDS,
  evaluateSkillProgress,
  findWeakPrerequisites
} from '../lib/adaptive';
import { formatIntervalLabel, getOverduePriority, isCardDue, isCardMastered, scheduleCard } from '../lib/fsrs';
import {
  buildBackupJson,
  buildStatsCsv,
  mergeAppStates,
  parseAndPreviewBackup
} from '../lib/syncMerge';
import { analyzeScheduleForToday, buildScheduleIcs } from '../lib/timezone';
import { computeStudyStreak, parseTimedSubtitles, plural, shuffleOptionsWithAnswer } from '../lib/utils';
import { createDefaultState, getTimerElapsedSec, hydrateState } from '../store/useLexisStore';
import type { ExerciseAttempt, GlobalTimerState, SRSCard } from '../types';

function makeCard(overrides: Partial<SRSCard> = {}): SRSCard {
  const now = '2027-01-01T12:00:00.000Z';
  return {
    id: 'test-card-1',
    deck: 'Jogos, RPG & Interfaces',
    term: 'stagger',
    context: 'Heavy attacks stagger armored enemies.',
    meaning: 'Atordoar / desequilibrar',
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
    ...overrides
  };
}

describe('Calendário Anual 2027, Atrasos e .ICS', () => {
  it('gera exatamente 313 sessões (segunda a sábado), sem domingos, com 01 e 02/01 de preparação e 12 check-ups', () => {
    expect(SESSIONS.length).toBe(313);
    expect(SESSIONS[0].id).toBe('2027-01-01');
    expect(SESSIONS[1].id).toBe('2027-01-02');
    expect(SESSIONS[0].week).toBe(0);
    expect(SESSIONS[1].week).toBe(0);
    expect(SESSIONS.some((s) => s.id === '2027-01-03')).toBe(false); // domingo livre
    expect(SESSIONS.every((s) => s.dow !== 0)).toBe(true);
    expect(SESSIONS[SESSIONS.length - 1].id).toBe('2027-12-31');

    const examSessions = SESSIONS.filter((s) => s.isExam);
    expect(examSessions.length).toBe(12);
    expect(MONTHS.every((mo) => examSessions.some((s) => s.id === mo.exam))).toBe(true);
  });

  it('identifica sessões atrasadas em 2027 sem acumular horas e reconhece domingo livre', () => {
    const pre = analyzeScheduleForToday(SESSIONS, {}, [0], new Date('2026-12-30T15:00:00Z'));
    expect(pre.isPre2027).toBe(true);
    expect(pre.delayedSessions.length).toBe(0);
    expect(pre.recommendedSession.id).toBe('2027-01-01');

    const sunday = analyzeScheduleForToday(SESSIONS, { '2027-01-01': true }, [0], new Date('2027-01-03T15:00:00Z'));
    expect(sunday.isRestDayToday).toBe(true);
    expect(sunday.delayedSessions.map((s) => s.id)).toEqual(['2027-01-02']);

    const midJan = analyzeScheduleForToday(SESSIONS, { '2027-01-01': true }, [0], new Date('2027-01-05T15:00:00Z'));
    expect(midJan.todaySession?.id).toBe('2027-01-05');
    expect(midJan.recommendedSession.id).toBe('2027-01-05');
    expect(midJan.delayedSessions.map((s) => s.id)).toEqual(['2027-01-02', '2027-01-04']);
  });

  it('gera arquivo .ics válido com 313 eventos e UIDs determinísticos', () => {
    const ics = buildScheduleIcs(SESSIONS, (w) => WEEKS[w]?.title || '', '60');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('UID:ingles2027-20270101@estudo-ingles.local');
    expect(ics).toContain('UID:ingles2027-20271231@estudo-ingles.local');
    const eventCount = (ics.match(/BEGIN:VEVENT/g) || []).length;
    expect(eventCount).toBe(313);
  });
});

describe('Cronômetro Global Persistente (baseado em timestamps reais)', () => {
  it('calcula tempo decorrido corretamente enquanto rodando e congela ao pausar', () => {
    const runningTimer: GlobalTimerState = {
      sessionId: '2027-01-01',
      stageId: 'vocab',
      label: 'Vocabulário',
      durationSec: 600,
      accumulatedSec: 45,
      startedAt: '2027-01-01T12:00:00.000Z'
    };
    const nowAfter90s = new Date('2027-01-01T12:01:30.000Z').getTime();
    expect(getTimerElapsedSec(runningTimer, nowAfter90s)).toBe(135);

    const pausedTimer: GlobalTimerState = { ...runningTimer, accumulatedSec: 135, startedAt: null };
    const nowAfterHour = new Date('2027-01-01T13:01:30.000Z').getTime();
    expect(getTimerElapsedSec(pausedTimer, nowAfterHour)).toBe(135);
  });
});

describe('Motor FSRS-5, Cartões Suspensos e Prioridade de Atraso', () => {
  it('agenda cartões novos corretamente e cresce intervalos com revisões bem-sucedidas', () => {
    const t0 = new Date('2027-01-01T12:00:00.000Z');
    const base = makeCard();
    const again = scheduleCard(base, 1, t0).card;
    const good = scheduleCard(base, 3, t0).card;
    const easy = scheduleCard(base, 4, t0).card;

    expect(again.state).toBe(1);
    expect(again.scheduledDays).toBe(0);
    expect(good.state).toBe(2);
    expect(good.scheduledDays).toBeGreaterThanOrEqual(1);
    expect(easy.scheduledDays).toBeGreaterThan(good.scheduledDays);

    // Revisão após vencer e erro (lapse)
    const t1 = new Date(t0.getTime() + good.scheduledDays * 86400000);
    const lapsed = scheduleCard(good, 1, t1).card;
    expect(lapsed.state).toBe(3);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.stability).toBeLessThanOrEqual(good.stability);
  });

  it('exclui cartões suspensos da fila vencida e prioriza mais atrasados', () => {
    const now = new Date('2027-02-01T12:00:00.000Z');
    const suspended = makeCard({ state: 2, scheduledDays: 20, due: '2027-01-10T12:00:00.000Z', suspended: true });
    expect(isCardDue(suspended, now)).toBe(false);
    expect(isCardMastered(suspended)).toBe(false);

    const slightlyDue = makeCard({
      id: 'c1',
      state: 2,
      stability: 10,
      due: '2027-02-01T10:00:00.000Z',
      lastReview: '2027-01-22T10:00:00.000Z'
    });
    const veryOverdue = makeCard({
      id: 'c2',
      state: 2,
      stability: 5,
      lapses: 3,
      due: '2027-01-15T10:00:00.000Z',
      lastReview: '2027-01-10T10:00:00.000Z'
    });
    expect(getOverduePriority(veryOverdue, now)).toBeGreaterThan(getOverduePriority(slightlyDue, now));
  });
});

describe('Embaralhamento Determinístico de Alternativas', () => {
  it('mantém o vínculo com a resposta correta e varia posições entre seeds', () => {
    const opts = ['Errada A', 'Correta X', 'Errada B', 'Errada C'];
    const positions = new Set<number>();
    for (let i = 0; i < 20; i++) {
      const sh = shuffleOptionsWithAnswer(opts, 1, `seed-${i}`);
      expect(sh.options[sh.correctIndex]).toBe('Correta X');
      expect(sh.options.length).toBe(4);
      positions.add(sh.correctIndex);
      // Determinismo com mesmo seed
      const repeat = shuffleOptionsWithAnswer(opts, 1, `seed-${i}`);
      expect(repeat).toEqual(sh);
    }
    expect(positions.size).toBeGreaterThanOrEqual(3);
  });
});

describe('Motor Adaptativo: Critérios de Domínio e Revisão Cumulativa', () => {
  const skill = SKILL_TREE[0];

  it('nunca marca habilidade como dominada com 1 acerto ou após revelar a resposta', () => {
    const single: ExerciseAttempt[] = [
      {
        id: 'a1',
        questionId: 'q1',
        skillId: skill.id,
        level: 'A1',
        pickedIndex: 0,
        correct: true,
        firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 12,
        at: '2027-01-04T15:00:00.000Z'
      }
    ];
    expect(evaluateSkillProgress(skill, single).status).toBe('introduced');

    const revealedAttempts: ExerciseAttempt[] = [1, 2, 3, 4].map((n) => ({
      id: `rev-${n}`,
      questionId: `q-${n}`,
      skillId: skill.id,
      level: 'A1',
      pickedIndex: 0,
      correct: true,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      revealedBeforeAnswer: true,
      responseSec: 8,
      at: `2027-01-0${n}T15:00:00.000Z`
    }));
    const revProg = evaluateSkillProgress(skill, revealedAttempts, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-01-05T12:00:00Z'));
    expect(revProg.status).toBe('needs_review');
    expect(revProg.accuracyPct).toBe(0);
  });

  it('exige >=85%, >=3 inéditas sem dica e >=2 dias distintos para status mastered', () => {
    const sameDay: ExerciseAttempt[] = [1, 2, 3].map((n) => ({
      id: `sd-${n}`,
      questionId: `q-${n}`,
      skillId: skill.id,
      level: 'A1',
      pickedIndex: 0,
      correct: true,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 15,
      at: '2027-01-04T15:00:00.000Z'
    }));
    expect(evaluateSkillProgress(skill, sameDay, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-01-05T12:00:00Z')).status).toBe(
      'consolidating'
    );

    const multiDay: ExerciseAttempt[] = [
      ...sameDay.slice(0, 2),
      { ...sameDay[2], at: '2027-01-06T15:00:00.000Z' }
    ];
    const mastered = evaluateSkillProgress(skill, multiDay, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-01-07T12:00:00Z'));
    expect(mastered.status).toBe('mastered');
    expect(mastered.distinctDays).toBe(2);
    expect(mastered.unseenCorrect).toBe(3);
  });

  it('atinge o estágio intermediário "learning" (2 tentativas ou 60-74%) antes de "consolidating"', () => {
    const twoCorrect: ExerciseAttempt[] = [1, 2].map((n) => ({
      id: `lrn-${n}`,
      questionId: `q-lrn-${n}`,
      skillId: skill.id,
      level: 'A1',
      pickedIndex: 0,
      correct: true,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 12,
      at: '2027-01-04T15:00:00.000Z'
    }));
    const prog = evaluateSkillProgress(skill, twoCorrect, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-01-05T12:00:00Z'));
    expect(prog.status).toBe('learning');

    const threeMixed: ExerciseAttempt[] = [
      ...twoCorrect,
      {
        id: 'lrn-3',
        questionId: 'q-lrn-3',
        skillId: skill.id,
        level: 'A1',
        pickedIndex: 1,
        correct: false,
        firstAttempt: true,
        usedHint: false,
        usedTranslation: false,
        responseSec: 14,
        at: '2027-01-04T16:00:00.000Z'
      }
    ];
    expect(
      evaluateSkillProgress(skill, threeMixed, DEFAULT_MASTERY_THRESHOLDS, new Date('2027-01-05T12:00:00Z')).status
    ).toBe('learning');
  });

  it('identifica pré-requisitos fracos e gera fila cumulativa sem duplicatas priorizando inéditas', () => {
    const b1Cond = SKILL_BY_ID['b1-conditionals'];
    const weak = findWeakPrerequisites(b1Cond, SKILL_BY_ID, {});
    expect(weak.length).toBeGreaterThan(0);

    const queue = buildCumulativeExerciseQueue({
      bank: EXERCISE_BANK,
      currentWeek: 4,
      currentLevel: 'A2',
      attempts: [],
      errorSkillIds: ['a1-negatives'],
      skillProgress: {},
      count: 6,
      seed: 42
    });
    expect(queue.length).toBe(6);
    expect(new Set(queue.map((q) => q.id)).size).toBe(6);
  });
});

describe('Sincronização Multi-Dispositivo, Migração Legada e Backups', () => {
  it('mescla progresso de dois dispositivos sem sobrescrever sessões nem cartões e respeita deleções', () => {
    const base = createDefaultState();
    const devA = {
      ...base,
      updatedAt: '2027-01-10T18:00:00.000Z',
      done: { '2027-01-01': true, '2027-01-02': true },
      cards: [makeCard({ id: 'c-shared', reps: 4, lastReview: '2027-01-10T17:00:00.000Z' }), makeCard({ id: 'c-only-a' })],
      deletedCardIds: ['c-deleted-on-a'],
      activity: { '2027-01-10': { studyMin: 60, immersionMin: 15, reviews: 20, wordsRead: 300 } }
    };
    const devB = {
      ...base,
      updatedAt: '2027-01-10T19:00:00.000Z',
      done: { '2027-01-04': true },
      cards: [
        makeCard({ id: 'c-shared', reps: 2, lastReview: '2027-01-09T17:00:00.000Z' }),
        makeCard({ id: 'c-only-b' }),
        makeCard({ id: 'c-deleted-on-a' })
      ],
      activity: { '2027-01-10': { studyMin: 25, immersionMin: 45, reviews: 10, wordsRead: 500 } }
    };

    const merged = mergeAppStates(devA, devB);
    expect(merged.done['2027-01-01']).toBe(true);
    expect(merged.done['2027-01-02']).toBe(true);
    expect(merged.done['2027-01-04']).toBe(true);
    expect(merged.cards.some((c) => c.id === 'c-only-a')).toBe(true);
    expect(merged.cards.some((c) => c.id === 'c-only-b')).toBe(true);
    expect(merged.cards.some((c) => c.id === 'c-deleted-on-a')).toBe(false);
    expect(merged.cards.find((c) => c.id === 'c-shared')?.reps).toBe(4);
    expect(merged.activity['2027-01-10'].studyMin).toBe(60);
    expect(merged.activity['2027-01-10'].immersionMin).toBe(45);
    expect(merged.activity['2027-01-10'].wordsRead).toBe(500);
  });

  it('não ressuscita cronômetro já zerado localmente quando remoto está desatualizado', () => {
    const base = createDefaultState();
    const localCleared = {
      ...base,
      updatedAt: '2027-01-10T20:00:00.000Z',
      activeTimer: null
    };
    const remoteOldTimer = {
      ...base,
      updatedAt: '2027-01-10T19:00:00.000Z',
      activeTimer: {
        sessionId: '2027-01-01',
        stageId: 'vocab' as const,
        label: 'Vocabulário',
        durationSec: 600,
        accumulatedSec: 30,
        startedAt: null
      }
    };
    const merged = mergeAppStates(localCleared, remoteOldTimer);
    expect(merged.activeTimer).toBeNull();
  });

  it('reconcilia resolução de erros (lastReviewedAt), rebaixamento no léxico, tombstones e bookmarks por timestamp', () => {
    const base = createDefaultState();
    const errEntry = {
      id: 'err-q1',
      questionId: 'q1',
      skillId: 'a1-pronouns',
      topic: 'Pronomes',
      level: 'A1' as const,
      prompt: 'Teste',
      pickedText: 'A',
      correctText: 'B',
      probableCause: 'grammar' as const,
      explanation: 'Exp',
      count: 1,
      resolved: false,
      createdAt: '2027-01-05T10:00:00.000Z',
      lastSeenAt: '2027-01-05T10:00:00.000Z'
    };

    const devA = {
      ...base,
      updatedAt: '2027-01-06T12:00:00.000Z',
      errorNotebook: { q1: { ...errEntry, resolved: true, lastReviewedAt: '2027-01-06T11:00:00.000Z' } },
      lexicon: {
        stagger: {
          word: 'stagger',
          display: 'stagger',
          status: 'learning' as const,
          meaning: 'atordoar',
          exposures: 3,
          examples: [],
          firstSeenAt: '2027-01-01T10:00:00.000Z',
          updatedAt: '2027-01-06T11:00:00.000Z'
        }
      },
      knownWords: [],
      deletedLexiconWords: ['obsolete'],
      deletedImmersionIds: ['imm-del'],
      readingBookmarks: {
        'sample-a1': { scrollPct: 100, favorite: true, completed: true, updatedAt: '2027-01-06T11:00:00.000Z' }
      },
      sessionTrackedSec: { '2027-01-01': 900 }
    };

    const devB = {
      ...base,
      updatedAt: '2027-01-06T10:00:00.000Z',
      errorNotebook: { q1: errEntry },
      lexicon: {
        stagger: {
          word: 'stagger',
          display: 'stagger',
          status: 'familiar' as const,
          meaning: 'atordoar',
          exposures: 2,
          examples: [],
          firstSeenAt: '2027-01-01T10:00:00.000Z',
          updatedAt: '2027-01-05T10:00:00.000Z'
        },
        obsolete: {
          word: 'obsolete',
          display: 'obsolete',
          status: 'familiar' as const,
          meaning: 'obsoleto',
          exposures: 1,
          examples: [],
          firstSeenAt: '2027-01-01T10:00:00.000Z',
          updatedAt: '2027-01-05T10:00:00.000Z'
        }
      },
      knownWords: ['stagger', 'obsolete'],
      immersionLog: [
        {
          id: 'imm-del',
          title: 'Deleted Game',
          category: 'Jogo' as const,
          level: 'A2' as const,
          shelf: 'consuming' as const,
          progressText: '1h',
          minutesLogged: 60,
          languageUsed: 'EN',
          subtitlesUsed: 'EN',
          selfComprehension: 4 as const,
          wordsFound: [],
          notes: '',
          startedAt: '2027-01-02T10:00:00.000Z',
          updatedAt: '2027-01-05T10:00:00.000Z'
        }
      ],
      readingBookmarks: {
        'sample-a1': { scrollPct: 40, favorite: false, completed: false, updatedAt: '2027-01-05T10:00:00.000Z' }
      },
      sessionTrackedSec: { '2027-01-01': 1500 }
    };

    const merged = mergeAppStates(devA, devB);
    expect(merged.errorNotebook['q1']?.resolved).toBe(true);
    expect(merged.lexicon['stagger']?.status).toBe('learning');
    expect(merged.knownWords).not.toContain('stagger');
    expect(merged.lexicon['obsolete']).toBeUndefined();
    expect(merged.knownWords).not.toContain('obsolete');
    expect(merged.immersionLog.some((x) => x.id === 'imm-del')).toBe(false);
    expect(merged.readingBookmarks['sample-a1']?.favorite).toBe(true);
    expect(merged.sessionTrackedSec?.['2027-01-01']).toBe(1500);

    // Garante que cartão seed editado manualmente sobrevive à hidratação após revisões FSRS
    const seed = base.cards[0];
    const editedAndReviewed: SRSCard = {
      ...scheduleCard(seed, 3, new Date('2027-01-05T10:00:00.000Z')).card,
      meaning: 'Significado customizado pelo Luiz',
      userEdited: true
    };
    const hydrated = hydrateState({ cards: [editedAndReviewed] });
    expect(hydrated.cards[0].meaning).toBe('Significado customizado pelo Luiz');
  });

  it('valida prévia de backup JSON, gera CSV e migra dados legados v1/v2 sem perda', () => {
    const state = createDefaultState();
    state.done['2027-01-01'] = true;
    state.activity['2027-01-01'] = { studyMin: 60, immersionMin: 30, reviews: 15, wordsRead: 400, exercisesDone: 5 };

    const json = buildBackupJson(state);
    const preview = parseAndPreviewBackup(json);
    expect(preview.format).toBe('ingles27_v5');
    expect(preview.sessionsDone).toBe(1);
    expect(preview.cardsCount).toBe(state.cards.length);

    const csv = buildStatsCsv(state);
    expect(csv).toContain('2027-01-01,60,30,15,400,5');

    const legacyHydrated = hydrateState({
      knownWords: ['stagger', 'however'],
      placement: { level: 'B1', score: 6, total: 10, at: '2027-01-01T10:00:00.000Z' }
    });
    expect(legacyHydrated.lexicon['stagger']?.status).toBe('familiar');
    expect(legacyHydrated.placementHistory.length).toBe(1);
    expect(() => parseAndPreviewBackup('{"broken": true}')).toThrow();
  });
});

describe('Parser de Legendas .SRT/.VTT e Sequência com Domingo Livre', () => {
  it('interpreta timestamps de .SRT e .VTT corretamente', () => {
    const srt = `1\n00:00:01,500 --> 00:00:04,250\nWatch your stamina bar.\n\n2\n00:00:05,000 --> 00:00:08,000\nDodge before the strike lands!`;
    const cuesSrt = parseTimedSubtitles(srt);
    expect(cuesSrt.length).toBe(2);
    expect(cuesSrt[0].startSec).toBeCloseTo(1.5, 2);
    expect(cuesSrt[0].endSec).toBeCloseTo(4.25, 2);
    expect(cuesSrt[1].text).toBe('Dodge before the strike lands!');

    const vtt = `WEBVTT\n\n00:01.000 --> 00:03.500\nHello world\nSecond line`;
    const cuesVtt = parseTimedSubtitles(vtt);
    expect(cuesVtt.length).toBe(1);
    expect(cuesVtt[0].startSec).toBeCloseTo(1.0, 2);
    expect(cuesVtt[0].text).toBe('Hello world Second line');
  });

  it('preserva sequência de estudos mesmo com domingo livre (sem penalizar descanso)', () => {
    // 2027-01-02 (Sáb), 2027-01-03 (Dom livre sem atividade), 2027-01-04 (Seg)
    const activity = {
      '2027-01-01': { studyMin: 60, immersionMin: 0, reviews: 10, wordsRead: 0 },
      '2027-01-02': { studyMin: 60, immersionMin: 0, reviews: 10, wordsRead: 0 },
      '2027-01-04': { studyMin: 60, immersionMin: 0, reviews: 10, wordsRead: 0 }
    };
    const streak = computeStudyStreak(activity, [0], new Date('2027-01-04T15:00:00Z'));
    expect(streak.current).toBe(3);
    expect(streak.longest).toBe(3);
  });

  it('formata intervalos FSRS e plurais PT-BR sem ambiguidade', () => {
    expect(formatIntervalLabel(15)).toBe('15 min');
    expect(formatIntervalLabel(1440)).toBe('1 dia');
    expect(formatIntervalLabel(43200)).toBe('1 mês');
    expect(formatIntervalLabel(129600)).toBe('3 meses');
    expect(formatIntervalLabel(525600)).toBe('1 ano');
    expect(formatIntervalLabel(1051200)).toBe('2 anos');
    expect(plural(1, 'palavra', 'palavras')).toBe('1 palavra');
    expect(plural(3, 'sessão', 'sessões')).toBe('3 sessões');
  });
});
