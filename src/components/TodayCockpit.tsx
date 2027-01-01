import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Plus,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Check,
  Clock,
  AlertTriangle,
  BookOpen,
  Gamepad2,
  Film,
  Flame,
  Compass,
  Layers,
  Dumbbell,
  Focus,
  CalendarClock,
  Award
} from 'lucide-react';
import type {
  AppState,
  CefrLevel,
  DeckName,
  ErrorCause,
  NavTab,
  RecFeedbackRating,
  SRSCard,
  SessionStageId,
  SkillProgress
} from '../types';
import { SESSIONS, SESSION_BY_ID, WEEKS } from '../data/curriculum';
import { getDeepLessonForWeek } from '../data/lessons';
import { EXERCISE_BANK, EXERCISE_BY_ID } from '../data/exercises/bank';
import { GRADED_READINGS } from '../data/readings';
import { SKILL_BY_ID, SKILL_TREE } from '../data/skills';
import { getSessionTimedSeconds } from '../lib/activityLedger';
import { buildAdaptiveRecommendations, buildCumulativeExerciseQueue } from '../lib/adaptive';
import { isCardDue } from '../lib/fsrs';
import { getUiCopy } from '../lib/i18n';
import { analyzeScheduleForToday } from '../lib/timezone';
import { getTimerElapsedSec } from '../store/useLexisStore';
import {
  brDate,
  computeStudyStreak,
  formatClock,
  longBrDate,
  pad,
  plural,
  shuffleOptionsWithAnswer,
  speakEnglish
} from '../lib/utils';

interface Props {
  state: AppState;
  liveTodayIso?: string;
  selectedSessionId: string;
  skillProgress: Record<string, SkillProgress>;
  onSelectSession: (id: string) => void;
  onSetPace: (pace: '60' | '25') => void;
  onToggleStep: (sessionId: string, stepKey: string) => void;
  onSetStepValue: (sessionId: string, stepKey: string, val: boolean) => void;
  onToggleDone: (sessionId: string, actualMinOverride?: number) => void;
  onSaveNote: (sessionId: string, note: string) => void;
  onLogImmersion: (min: number, label: string) => void;
  onAnswerQuiz: (key: string, picked: number) => void;
  onResetQuizKeys: (keys: string[]) => void;
  onRecordAttempt: (p: {
    questionId: string;
    skillId: string;
    topic: string;
    level: CefrLevel;
    sessionId?: string;
    prompt: string;
    pickedIndex: number;
    pickedText: string;
    correctText: string;
    correct: boolean;
    usedHint: boolean;
    usedTranslation: boolean;
    revealedBeforeAnswer?: boolean;
    responseSec: number;
    probableCause: ErrorCause;
    explanation: string;
  }) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; notes?: string; source: SRSCard['source'] }) => void;
  onStartGlobalTimer: (sessionId: string, stageId: SessionStageId, label: string, durationSec: number) => void;
  onPauseGlobalTimer: () => void;
  onResumeGlobalTimer: () => void;
  onResetGlobalTimer: () => void;
  onRecFeedback: (recId: string, rating: RecFeedbackRating) => void;
  onCompleteOnboarding: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenDeepLesson: (weekNum: number) => void;
  onOpenReaderText: (textId: string) => void;
  onOpenSubtitles: () => void;
  onOpenGameLab: () => void;
  onOpenDiagnostic: () => void;
  onOpenMonthlyAssessment: (monthNum: number) => void;
  onOpenSkillPractice: (skillId: string) => void;
  onOpenErrorNotebook: () => void;
  onOpenSchedule: () => void;
  onOpenGuide: (level: CefrLevel) => void;
}

const STAGE_ORDER: SessionStageId[] = ['vocab', 'lesson', 'exercises', 'comprehension', 'review'];

export function TodayCockpit({
  state,
  liveTodayIso,
  selectedSessionId,
  skillProgress,
  onSelectSession,
  onSetPace,
  onToggleStep,
  onSetStepValue,
  onToggleDone,
  onSaveNote,
  onLogImmersion,
  onAnswerQuiz,
  onResetQuizKeys,
  onRecordAttempt,
  onAddCard,
  onStartGlobalTimer,
  onPauseGlobalTimer,
  onResumeGlobalTimer,
  onResetGlobalTimer,
  onRecFeedback,
  onCompleteOnboarding,
  onNavigate,
  onOpenDeepLesson,
  onOpenReaderText,
  onOpenSubtitles,
  onOpenGameLab,
  onOpenDiagnostic,
  onOpenMonthlyAssessment,
  onOpenSkillPractice,
  onOpenErrorNotebook,
  onOpenSchedule,
  onOpenGuide
}: Props) {
  const session = SESSION_BY_ID[selectedSessionId] || SESSIONS[0];
  const idx = SESSIONS.findIndex((x) => x.id === session.id);
  const week = WEEKS[session.week];
  const deepLesson = useMemo(() => getDeepLessonForWeek(session.week), [session.week]);
  const isDone = !!state.done[session.id];
  const existingRecord = state.sessionRecords?.[session.id];

  const durations = state.pace === '25' ? state.settings.expressDurations : state.settings.standardDurations;
  const totalPlannedMins = STAGE_ORDER.reduce((acc, k) => acc + (durations[k] || 0), 0);

  const sched = useMemo(
    () =>
      analyzeScheduleForToday(
        SESSIONS,
        state.done,
        state.settings.restDays,
        liveTodayIso ? new Date(`${liveTodayIso}T12:00:00-03:00`) : new Date(),
        state.pausePeriods || []
      ),
    [state.done, state.settings.restDays, state.pausePeriods, liveTodayIso]
  );

  const [focusMode, setFocusMode] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [actualMinInput, setActualMinInput] = useState<string>('');
  const questionStartRef = useRef<number>(Date.now());

  // Estágios estáveis independentes do modo 60m vs 25m
  const stageDone: Record<SessionStageId, boolean> = {
    vocab: !!state.stepDone[`${session.id}:vocab`] || isDone,
    lesson: !!state.stepDone[`${session.id}:lesson`] || !!state.stepDone[`${session.id}:-1`] || isDone,
    exercises: !!state.stepDone[`${session.id}:exercises`] || isDone,
    comprehension: !!state.stepDone[`${session.id}:comprehension`] || isDone,
    review: isDone
  };

  const firstPendingStage: SessionStageId =
    STAGE_ORDER.find((st) => !stageDone[st]) || 'review';
  const [activeStage, setActiveStage] = useState<SessionStageId | null>(firstPendingStage);
  const displayStage: SessionStageId = activeStage || firstPendingStage;

  // Ticking local display synced to global persistent timestamp timer (chime & auto-pause run globally in App.tsx)
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!state.activeTimer?.startedAt) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.activeTimer?.startedAt]);

  const activeTimer = state.activeTimer;
  const timerElapsedSec = getTimerElapsedSec(activeTimer, nowMs);
  const timerRemainingSec = activeTimer
    ? Math.max(0, activeTimer.durationSec - timerElapsedSec)
    : durations[displayStage] * 60;

  useEffect(() => {
    setRevealed({});
    setActualMinInput('');
    const nextStage = STAGE_ORDER.find((st) => {
      if (st === 'review') return !state.done[session.id];
      if (st === 'lesson') return !state.stepDone[`${session.id}:lesson`] && !state.stepDone[`${session.id}:-1`] && !state.done[session.id];
      return !state.stepDone[`${session.id}:${st}`] && !state.done[session.id];
    }) || 'review';
    setActiveStage(nextStage);
    questionStartRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id]);

  // Fila diária de exercícios cumulativos isolada por sessão (nunca vaza entre dias da semana!)
  const errorSkillIds = useMemo(
    () => Object.values(state.errorNotebook || {}).filter((e) => !e.resolved).map((e) => e.skillId),
    [state.errorNotebook]
  );

  const anchoredQuizSig = useMemo(
    () =>
      Object.keys(state.quiz || {})
        .filter((k) => k.startsWith(`${session.id}:`))
        .sort()
        .join('|'),
    [state.quiz, session.id]
  );

  const dailyQuestions = useMemo(() => {
    const targetCount = state.pace === '25' ? 2 : 3;
    const prefix = `${session.id}:`;
    // Ancora primeiro questões já respondidas nesta sessão (nunca desaparecem ao recarregar/sincronizar!)
    const anchored = Object.keys(state.quiz || {})
      .filter((k) => k.startsWith(prefix))
      .map((k) => EXERCISE_BY_ID[k.slice(prefix.length)])
      .filter((q): q is (typeof EXERCISE_BANK)[number] => !!q);
    const anchoredIds = new Set(anchored.map((q) => q.id));

    const seed = session.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const needed = Math.max(0, targetCount - anchored.length);
    const extra = needed > 0
      ? buildCumulativeExerciseQueue({
          bank: EXERCISE_BANK.filter((q) => !anchoredIds.has(q.id)),
          currentWeek: session.week,
          currentLevel: week.tier,
          attempts: state.exerciseAttempts,
          errorSkillIds,
          skillProgress,
          count: needed,
          seed
        })
      : [];

    return [...anchored.slice(0, targetCount), ...extra].map((q) => {
      const sh = shuffleOptionsWithAnswer(q.options, q.correctIndex, `${session.id}:${q.id}`);
      return {
        ...q,
        shuffledOptions: sh.options,
        shuffledCorrectIndex: sh.correctIndex,
        originalOrder: sh.originalOrder
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id, session.week, week.tier, state.pace, anchoredQuizSig]);

  const dailyQuizKeys = dailyQuestions.map((q) => `${session.id}:${q.id}`);
  const answeredDailyCount = dailyQuestions.filter((q) => state.quiz[`${session.id}:${q.id}`] !== undefined).length;

  useEffect(() => {
    if (dailyQuestions.length > 0 && answeredDailyCount === dailyQuestions.length && !state.stepDone[`${session.id}:exercises`]) {
      onSetStepValue(session.id, 'exercises', true);
    }
  }, [answeredDailyCount, dailyQuestions.length, session.id, state.stepDone, onSetStepValue]);

  // Texto graduado contextual para o bloco de compreensão (respeita difficultyBias das Configurações)
  const uiCopy = useMemo(() => getUiCopy(state.settings.interfaceLang), [state.settings.interfaceLang]);
  const recommendedReading = useMemo(() => {
    const order: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const baseIdx = order.indexOf(week.tier);
    const targetLevel = order[Math.min(order.length - 1, Math.max(0, baseIdx + (state.settings.difficultyBias || 0)))];
    const unreadSame = GRADED_READINGS.find(
      (r) => r.level === targetLevel && !state.readingBookmarks?.[r.id]?.completed
    );
    return unreadSame || GRADED_READINGS.find((r) => r.level === targetLevel) || GRADED_READINGS[0];
  }, [week.tier, state.readingBookmarks, state.settings.difficultyBias]);

  const dueCardsCount = useMemo(
    () => state.cards.filter((c) => !c.suspended && c.state !== 0 && isCardDue(c)).length,
    [state.cards]
  );
  const newCardsAvail = useMemo(
    () => state.cards.filter((c) => !c.suspended && c.state === 0).length,
    [state.cards]
  );
  const openErrorsCount = useMemo(
    () => Object.values(state.errorNotebook || {}).filter((e) => !e.resolved).length,
    [state.errorNotebook]
  );
  const priorityReviewSkills = useMemo(
    () =>
      SKILL_TREE.filter((sk) => skillProgress[sk.id]?.status === 'needs_review')
        .sort((a, b) => (skillProgress[a.id]?.accuracyPct || 0) - (skillProgress[b.id]?.accuracyPct || 0))
        .slice(0, 3),
    [skillProgress]
  );

  const recommendations = useMemo(
    () =>
      buildAdaptiveRecommendations({
        state,
        skills: SKILL_TREE,
        skillProgress,
        currentLevel: week.tier
      }),
    [state, skillProgress, week.tier]
  );

  const streak = computeStudyStreak(state.activity, state.settings.restDays, new Date(), state.pausePeriods || []);
  const doneStagesCount = STAGE_ORDER.filter((st) => stageDone[st]).length;

  const goStage = (st: SessionStageId) => {
    setActiveStage(st);
    window.setTimeout(() => {
      document.getElementById(`stage-${st}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };

  const handleDailyExercisePick = (q: (typeof dailyQuestions)[number], pickedIdx: number) => {
    const key = `${session.id}:${q.id}`;
    if (state.quiz[key] !== undefined) return;
    onAnswerQuiz(key, pickedIdx);
    const correct = pickedIdx === q.shuffledCorrectIndex;
    const elapsedSec = Math.max(2, Math.round((Date.now() - questionStartRef.current) / 1000));
    questionStartRef.current = Date.now();
    onRecordAttempt({
      questionId: q.id,
      skillId: q.skillId,
      topic: q.topic,
      level: q.level,
      sessionId: session.id,
      prompt: q.prompt,
      pickedIndex: q.originalOrder[pickedIdx] ?? pickedIdx,
      pickedText: q.shuffledOptions[pickedIdx] || '',
      correctText: q.shuffledOptions[q.shuffledCorrectIndex] || '',
      correct,
      usedHint: false,
      usedTranslation: false,
      responseSec: elapsedSec,
      probableCause: q.defaultErrorCause,
      explanation: q.explanation
    });
  };

  const handleCompleteSession = () => {
    const willComplete = !isDone;
    const rawParsed = actualMinInput.trim() !== '' ? Number(actualMinInput) : undefined;
    // O campo pede "Tempo manual adicional (min)": soma ao tempo cronometrado real para nunca descartá-lo!
    const totalMinOverride =
      rawParsed !== undefined && Number.isFinite(rawParsed) && rawParsed >= 0
        ? trackedMinutesForThisSession + Math.round(rawParsed)
        : undefined;
    onToggleDone(session.id, totalMinOverride);
    if (willComplete) {
      const next =
        SESSIONS.slice(idx + 1).find((s) => !state.done[s.id]) ||
        SESSIONS.find((s) => s.id !== session.id && !state.done[s.id]);
      if (next) onSelectSession(next.id);
    }
  };

  const openComprehensionActivity = () => {
    if (session.isExam) {
      onOpenMonthlyAssessment(session.m);
      return;
    }
    if (session.kind === 'game') {
      onOpenGameLab();
    } else if (session.kind === 'movie') {
      onOpenSubtitles();
    } else {
      onOpenReaderText(recommendedReading.id);
    }
  };

  const hasLedgerTimedForSession = (state.activityEvents || []).some(
    (e) => e.sessionId === session.id && e.kind === 'timed_stage'
  );
  const flushedSessionSec = hasLedgerTimedForSession
    ? getSessionTimedSeconds(state.activityEvents || [], session.id)
    : Math.max(
        state.sessionTrackedSec?.[session.id] || 0,
        getSessionTimedSeconds(state.activityEvents || [], session.id)
      );
  // Soma apenas o segmento ativo ainda NÃO gravado (startedAt → agora), evitando dupla contagem após pausar!
  const liveUnflushedSec =
    activeTimer && activeTimer.sessionId === session.id && activeTimer.startedAt
      ? Math.max(0, Math.floor((nowMs - Date.parse(activeTimer.startedAt)) / 1000))
      : 0;
  const trackedMinutesForThisSession = Math.round((flushedSessionSec + liveUnflushedSec) / 60);

  const stageMeta: Record<SessionStageId, { num: string; title: string; subtitle: string; min: number }> = {
    vocab: {
      num: '01',
      title: `Revisão de Vocabulário (${durations.vocab} min)`,
      subtitle: `${dueCardsCount} vencidos no Anki · até ${Math.min(newCardsAvail, state.settings.dailyNewCardLimit)} novos hoje`,
      min: durations.vocab
    },
    lesson: {
      num: '02',
      title: `Conteúdo Novo · ${week.title} (${durations.lesson} min)`,
      subtitle: deepLesson.whatYouWillLearn,
      min: durations.lesson
    },
    exercises: {
      num: '03',
      title: `Exercícios Cumulativos (${durations.exercises} min · ${answeredDailyCount}/${dailyQuestions.length})`,
      subtitle: '50% assunto atual · 30% revisões anteriores · 20% dificuldades',
      min: durations.exercises
    },
    comprehension: {
      num: '04',
      title: `Compreensão Prática (${durations.comprehension} min)`,
      subtitle:
        session.isExam
          ? 'Avaliação mensal estruturada em 4 áreas'
          : session.kind === 'game'
            ? 'Laboratório de Jogos: missões, itens, buffs e diálogos'
            : session.kind === 'movie'
              ? 'Treinador de Legendas (método de 3 passadas)'
              : `Leitura graduada ${week.tier}: ${recommendedReading.title}`,
      min: durations.comprehension
    },
    review: {
      num: '05',
      title: `Revisão dos Erros & Fechamento (${durations.review} min)`,
      subtitle: `${plural(openErrorsCount, 'erro em aberto', 'erros em aberto')} · registro honesto do tempo real estudado`,
      min: durations.review
    }
  };

  const examples: {
    k: 't' | 'g' | 'm';
    badge: string;
    tag: string;
    icon: typeof BookOpen;
    source: SRSCard['source'];
    deck: DeckName;
    pair: [string, string];
  }[] = [
    { k: 't', badge: 'b-text', tag: 'Texto', icon: BookOpen, source: 'Texto', deck: 'Alta Frequência B1→C1', pair: week.ex.t },
    { k: 'g', badge: 'b-game', tag: 'Jogo', icon: Gamepad2, source: 'Jogo', deck: 'Jogos, RPG & Interfaces', pair: week.ex.g },
    { k: 'm', badge: 'b-movie', tag: 'Legenda', icon: Film, source: 'Legenda', deck: 'Filmes & Legendas EN', pair: week.ex.m }
  ];

  const nextPendingAfterCurrent = useMemo(
    () =>
      SESSIONS.slice(idx + 1).find((s) => !state.done[s.id]) ||
      SESSIONS.find((s) => s.id !== session.id && !state.done[s.id]) ||
      null,
    [idx, session.id, state.done]
  );

  const primaryCtaLabel = isDone
    ? nextPendingAfterCurrent
      ? `Ir para próxima sessão (${brDate(nextPendingAfterCurrent.id)})`
      : 'Ano completo'
    : `Continuar Etapa ${stageMeta[firstPendingStage].num} · ${stageMeta[firstPendingStage].title.split('(')[0].trim()}`;

  return (
    <div className="stepper-stack">
      {/* BOAS-VINDAS / PREPARAÇÃO OBRIGATÓRIA PARA 01/01/2027 */}
      {!focusMode && !state.onboardingCompleted && (
        <div className="guide-banner">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div>
              <span className="page-kicker" style={{ marginBottom: 2 }}>PREPARAÇÃO INICIAL · 01/01/2027</span>
              <h3 style={{ fontSize: 18 }}>Seu plano pessoal de inglês receptivo está pronto</h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 3 }}>
                Foco 100% em leitura, jogos, filmes com legendas em inglês e documentação técnica — sem fala nem redação obrigatória.
              </p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={onCompleteOnboarding}>
              Confirmar plano e começar
            </button>
          </div>
          <div className="guide-steps-row">
            <div className="guide-mini-step">
              <div className="guide-mini-num">1 · RITMO DIÁRIO</div>
              <div className="row-gap" style={{ marginTop: 4 }}>
                <button className={`btn btn-sm ${state.pace === '60' ? 'btn-primary' : 'btn-soft'}`} onClick={() => onSetPace('60')}>60m</button>
                <button className={`btn btn-sm ${state.pace === '25' ? 'btn-primary' : 'btn-soft'}`} onClick={() => onSetPace('25')}>25m</button>
              </div>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">2 · DIAGNÓSTICO</div>
              <button
                className="btn btn-soft btn-sm"
                style={{ marginTop: 4, whiteSpace: 'nowrap' }}
                onClick={onOpenDiagnostic}
              >
                <Award size={13} /> Fazer diagnóstico
              </button>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">3 · FLUXO GUIADO</div>
              <span style={{ color: 'var(--ink-soft)', fontSize: 12.5 }}>Siga as 5 etapas abaixo sem escolher manualmente.</span>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">4 · DOMINGO LIVRE</div>
              <span style={{ color: 'var(--ink-soft)', fontSize: 12.5 }}>01 e 02/01 preparação · 03/01 descanso livre.</span>
            </div>
          </div>
        </div>
      )}

      {/* AVISO INTELIGENTE DE ATRASO (SEM ACUMULAR HORAS AUTOMATICAMENTE) */}
      {!focusMode && sched.delayedSessions.length > 0 && (
        <div className="card-soft" style={{ borderColor: 'var(--gold)' }}>
          <div className="row-between" style={{ gap: 12 }}>
            <div>
              <span className="kpi-label" style={{ color: 'var(--gold)' }}>
                <CalendarClock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                AJUSTE SEM CULPA · {plural(sched.delayedSessions.length, 'SESSÃO ANTERIOR EM ABERTO', 'SESSÕES ANTERIORES EM ABERTO').toUpperCase()}
              </span>
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                O sistema não acumula horas em um único dia. Escolha como retomar hoje:
              </p>
            </div>
            <div className="row-gap">
              {sched.todaySession && (
                <button className="btn btn-primary btn-sm" onClick={() => onSelectSession(sched.todaySession!.id)}>
                  Fazer sessão de hoje
                </button>
              )}
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(sched.delayedSessions[0].id)}>
                Recuperar 1 anterior ({brDate(sched.delayedSessions[0].id)})
              </button>
              <button className="btn btn-soft btn-sm" onClick={() => onSetPace('25')}>
                Sessão Express (25m)
              </button>
              <button className="btn btn-ghost btn-sm" onClick={onOpenSchedule}>
                Ver Trilha
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CABEÇALHO DO DIA (EDITORIAL LIMPO · SEM POLUIÇÃO DE BADGES) */}
      <section className="hero-mission">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="meta-line">
            <span className="meta-accent">
              {session.week === 0 ? 'Preparação' : `Semana ${pad(session.week)}`} · Dia {idx + 1}/{SESSIONS.length}
            </span>
            <span className="meta-sep">·</span>
            <span>{session.label}{session.dailyStageRole ? ` (${session.dailyStageRole})` : ''}</span>
            <span className="meta-sep">·</span>
            <span>Nível {session.level}</span>
            <span className="meta-sep">·</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }} title="Sequência de dias ativos (dias de descanso e pausas não quebram)">
              <Flame size={13} color="var(--accent)" /> {streak.current} {streak.current === 1 ? 'dia' : 'dias'}
            </span>
            <span className="meta-sep">·</span>
            <span>Hoje: {streak.todayMin}/{totalPlannedMins} min</span>
            {dueCardsCount > 0 && (
              <>
                <span className="meta-sep">·</span>
                <span style={{ color: 'var(--accent-ink)', fontWeight: 600 }}>{dueCardsCount} revisões Anki</span>
              </>
            )}
            {isDone && (
              <>
                <span className="meta-sep">·</span>
                <span style={{ color: 'var(--ok)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Check size={13} /> Concluída{existingRecord ? ` (${existingRecord.actualMin} min)` : ''}
                </span>
              </>
            )}
          </div>

          <div className="row-gap" style={{ gap: 6 }}>
            <button
              className={`btn btn-sm ${focusMode ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFocusMode((v) => !v)}
              title="Oculta cartões extras para focar apenas na sessão atual"
            >
              <Focus size={14} /> {focusMode ? uiCopy.focusModeOn : uiCopy.focusModeOff}
            </button>
            {idx > 0 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx - 1].id)} aria-label="Sessão anterior">
                <ArrowLeft size={14} /> Anterior
              </button>
            )}
            {idx < SESSIONS.length - 1 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx + 1].id)} aria-label="Próxima sessão">
                Próximo <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        <h1 className="page-title">{longBrDate(session.id)}</h1>
        <p className="page-desc" style={{ marginTop: 8 }}>
          <b>{week.title}</b> — {session.dailyObjective || deepLesson.whatYouWillLearn}
        </p>
        {session.completionCriteria && (
          <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 6 }}>
            Meta da sessão: {session.completionCriteria}
          </div>
        )}

        {sched.isRestDayToday && (
          <div style={{ marginTop: 10, fontSize: 13, color: 'var(--brand-ink)', fontWeight: 500 }}>
            Hoje é seu dia livre configurado — descansar faz parte da retenção. Se quiser, faça apenas imersão leve ou adiante uma sessão.
          </div>
        )}
        {sched.isPausedToday && (
          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--gold)', fontWeight: 500 }}>
            Período de pausa/férias ativo hoje — sua constância está protegida e nenhum dia em pausa conta como atraso.
          </div>
        )}

        {/* CRONÔMETRO GLOBAL INTEGRADO (SEM CAIXA PESADA ANINHADA) */}
        <div className="timer-strip">
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="timer-clock">{formatClock(timerRemainingSec)}</span>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>
                {activeTimer ? activeTimer.label : `Etapa ${stageMeta[displayStage].num} · ${stageMeta[displayStage].min} min`}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontVariantNumeric: 'tabular-nums' }}>
                Decorrido: {formatClock(timerElapsedSec)} · continua ativo ao navegar entre abas
              </div>
            </div>
          </div>
          <div className="row-gap">
            <div className="pace-switch" role="group" aria-label="Duração da sessão">
              <button className={`pace-btn ${state.pace === '60' ? 'active' : ''}`} onClick={() => onSetPace('60')}>
                Padrão · {Object.values(state.settings.standardDurations).reduce((a, b) => a + b, 0)} min
              </button>
              <button className={`pace-btn ${state.pace === '25' ? 'active' : ''}`} onClick={() => onSetPace('25')}>
                Express · {Object.values(state.settings.expressDurations).reduce((a, b) => a + b, 0)} min
              </button>
            </div>
            {activeTimer?.startedAt ? (
              <button className="btn btn-accent btn-sm" onClick={onPauseGlobalTimer}>
                <Pause size={14} /> Pausar
              </button>
            ) : activeTimer ? (
              <button className="btn btn-primary btn-sm" onClick={onResumeGlobalTimer}>
                <Play size={14} /> Continuar
              </button>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={() =>
                  onStartGlobalTimer(
                    session.id,
                    displayStage,
                    stageMeta[displayStage].title,
                    stageMeta[displayStage].min * 60
                  )
                }
              >
                <Play size={14} /> Iniciar bloco
              </button>
            )}
            {activeTimer && (
              <button className="btn btn-soft btn-sm" onClick={onResetGlobalTimer} title="Zerar cronômetro" aria-label="Zerar cronômetro">
                <RotateCcw size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="row-between" style={{ marginTop: 14 }}>
          <div style={{ flex: '1 1 260px' }}>
            <div className="row-between" style={{ fontSize: 13, marginBottom: 6 }}>
              <span style={{ color: 'var(--ink-soft)', fontWeight: 500 }}>Progresso da sessão guiada</span>
              <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: 'var(--ink)' }}>
                {doneStagesCount} de 5 etapas · {totalPlannedMins} min previstos
              </span>
            </div>
            <div className="mini-progress" style={{ height: 5 }}>
              <div className="mini-progress-fill" style={{ width: `${Math.round((doneStagesCount / 5) * 100)}%` }} />
            </div>
          </div>

          <button
            className={`btn btn-sm ${activeStage === firstPendingStage && !isDone ? 'btn-soft' : 'btn-accent'}`}
            onClick={() => {
              if (isDone && nextPendingAfterCurrent) {
                onSelectSession(nextPendingAfterCurrent.id);
              } else {
                goStage(firstPendingStage);
              }
            }}
          >
            {primaryCtaLabel}
          </button>
        </div>
      </section>

      {/* ASSUNTOS PRIORITÁRIOS DE REVISÃO (SE HOUVER) */}
      {!focusMode && priorityReviewSkills.length > 0 && (
        <div className="card-soft" style={{ borderColor: 'var(--err)' }}>
          <div className="row-between">
            <div>
              <span className="kpi-label" style={{ color: 'var(--err)' }}>ASSUNTOS PRIORITÁRIOS DE REVISÃO</span>
              <div style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
                Detectados pelo motor adaptativo (desempenho abaixo de {state.settings.masteryThresholds.reviewBelow}% ou revisão vencida):
              </div>
            </div>
            <div className="row-gap">
              {priorityReviewSkills.map((sk) => (
                <button key={sk.id} className="btn btn-soft btn-sm" onClick={() => onOpenSkillPractice(sk.id)}>
                  {sk.level} · {sk.name} ({skillProgress[sk.id]?.accuracyPct || 0}%)
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ETAPA 01: VOCABULÁRIO ==================== */}
      <section
        id="stage-vocab"
        className={`phase-card ${activeStage === 'vocab' ? 'is-current' : ''} ${stageDone.vocab ? 'is-complete' : ''}`}
      >
        <button className="phase-header" aria-expanded={activeStage === 'vocab'} onClick={() => setActiveStage(activeStage === 'vocab' ? null : 'vocab')}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{stageDone.vocab ? <Check size={17} /> : '01'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{stageMeta.vocab.title}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{stageMeta.vocab.subtitle}</div>
            </div>
          </div>
          {activeStage === 'vocab' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activeStage === 'vocab' && (
          <div className="phase-body">
            <p style={{ fontSize: 14.5, color: 'var(--ink-soft)', marginTop: 12 }}>
              Inicie limpando sua fila FSRS do Anki (revisões atrasadas aparecem primeiro). O cronômetro global continua rodando enquanto você estuda no módulo Vocabulário.
            </p>
            <div className="row-gap" style={{ marginTop: 14 }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  onStartGlobalTimer(session.id, 'vocab', stageMeta.vocab.title, durations.vocab * 60);
                  onNavigate('vocab');
                }}
              >
                <Layers size={15} /> Abrir Anki FSRS ({dueCardsCount} vencidos) <ArrowRight size={14} />
              </button>
              <button
                className="btn btn-soft btn-sm"
                onClick={() => onStartGlobalTimer(session.id, 'vocab', stageMeta.vocab.title, durations.vocab * 60)}
              >
                <Clock size={14} /> Cronometrar {durations.vocab}m
              </button>
            </div>
            <div className="row-between" style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={!!state.stepDone[`${session.id}:vocab`]}
                  onChange={() => onToggleStep(session.id, 'vocab')}
                />
                Revisão de vocabulário concluída
              </label>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onSetStepValue(session.id, 'vocab', true);
                  goStage('lesson');
                }}
              >
                Avançar para Etapa 02 <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== ETAPA 02: AULA / CONTEÚDO NOVO ==================== */}
      <section
        id="stage-lesson"
        className={`phase-card ${activeStage === 'lesson' ? 'is-current' : ''} ${stageDone.lesson ? 'is-complete' : ''}`}
      >
        <button className="phase-header" aria-expanded={activeStage === 'lesson'} onClick={() => setActiveStage(activeStage === 'lesson' ? null : 'lesson')}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{stageDone.lesson ? <Check size={17} /> : '02'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{stageMeta.lesson.title}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{stageMeta.lesson.subtitle}</div>
            </div>
          </div>
          {activeStage === 'lesson' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activeStage === 'lesson' && (
          <div className="phase-body">
            <p style={{ fontSize: 15, marginTop: 12 }}>{deepLesson.explanationPt}</p>

            <div className="callout-trap">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 4 }}>
                <AlertTriangle size={13} /> Armadilha de leitura
              </strong>
              <div>{week.trap}</div>
            </div>

            {deepLesson.highlightedSentence.parts.length > 0 && (
              <div className="card-soft" style={{ marginTop: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
                  Estrutura destacada: “{deepLesson.highlightedSentence.sentence}”
                </div>
                <div className="row-gap" style={{ gap: 8 }}>
                  {deepLesson.highlightedSentence.parts.map((hp, i) => (
                    <span key={i} className="badge b-text" style={{ padding: '5px 10px' }}>
                      <b>{hp.token}</b>: {hp.meaning}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="ex-grid">
              {examples.map((ex) => {
                const Icon = ex.icon;
                const open = !!revealed[ex.k];
                return (
                  <div key={ex.k} className="ex-card">
                    <div className="row-between">
                      <span className={`badge ${ex.badge}`}>
                        <Icon size={12} /> {ex.tag}
                      </span>
                      <div className="row-gap" style={{ gap: 4 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => speakEnglish(ex.pair[0], state.settings.audioRate, state.settings.audioVoiceName)}
                          title="Ouvir frase"
                          aria-label="Ouvir frase em inglês"
                        >
                          <Volume2 size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            onAddCard({
                              deck: ex.deck,
                              term: ex.pair[0].slice(0, 56),
                              context: ex.pair[0],
                              meaning: ex.pair[1],
                              notes: `${week.title} (${week.focus})`,
                              source: ex.source
                            })
                          }
                          title="Salvar no Anki"
                        >
                          <Plus size={14} /> Anki
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 14.5, flex: 1 }}>{ex.pair[0]}</div>
                    {open ? (
                      <div className="ex-pt">{ex.pair[1]}</div>
                    ) : (
                      <button
                        className="btn btn-soft btn-sm"
                        style={{ alignSelf: 'flex-start' }}
                        onClick={() => setRevealed((r) => ({ ...r, [ex.k]: true }))}
                      >
                        {uiCopy.showTranslation}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="row-between" style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-soft btn-sm" onClick={() => onOpenDeepLesson(session.week)}>
                <BookOpen size={14} /> Abrir Aula Completa
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onSetStepValue(session.id, 'lesson', true);
                  questionStartRef.current = Date.now();
                  goStage('exercises');
                }}
              >
                Avançar para Etapa 03 · Exercícios <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== ETAPA 03: EXERCÍCIOS CUMULATIVOS ISOLADOS POR SESSÃO ==================== */}
      <section
        id="stage-exercises"
        className={`phase-card ${activeStage === 'exercises' ? 'is-current' : ''} ${stageDone.exercises ? 'is-complete' : ''}`}
      >
        <button className="phase-header" aria-expanded={activeStage === 'exercises'} onClick={() => setActiveStage(activeStage === 'exercises' ? null : 'exercises')}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{stageDone.exercises ? <Check size={17} /> : '03'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{stageMeta.exercises.title}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{stageMeta.exercises.subtitle}</div>
            </div>
          </div>
          {activeStage === 'exercises' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activeStage === 'exercises' && (
          <div className="phase-body">
            <div className="row-between" style={{ marginTop: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                Questões inéditas/cumulativas exclusivas da sessão {brDate(session.id)} (erros vão para o Caderno de Erros)
              </span>
              <div className="row-gap">
                {answeredDailyCount > 0 && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      onResetQuizKeys(dailyQuizKeys);
                      onSetStepValue(session.id, 'exercises', false);
                    }}
                  >
                    <RotateCcw size={13} /> Refazer
                  </button>
                )}
                <button className="btn btn-soft btn-sm" onClick={() => onNavigate('practice')}>
                  <Dumbbell size={13} /> Central de Exercícios
                </button>
              </div>
            </div>

            {dailyQuestions.map((q, qi) => {
              const key = `${session.id}:${q.id}`;
              const picked = state.quiz[key];
              const answered = picked !== undefined;
              const skillName = SKILL_BY_ID[q.skillId]?.name || q.topic;
              return (
                <div key={q.id} className="quiz-q">
                  <div className="row-between" style={{ marginBottom: 6 }}>
                    <span className="badge b-neutral">{q.level} · {skillName}</span>
                    <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                      {q.week === session.week ? 'Assunto atual' : 'Revisão cumulativa'}
                    </span>
                  </div>
                  {q.passage && (
                    <div className="card-soft" style={{ marginBottom: 8, fontSize: 13.5, whiteSpace: 'pre-wrap' }}>
                      {q.passage}
                    </div>
                  )}
                  <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 6 }}>
                    {qi + 1}. {q.prompt}
                  </div>
                  {q.shuffledOptions.map((opt, oi) => {
                    let cls = '';
                    if (answered) {
                      if (oi === q.shuffledCorrectIndex) cls = 'correct';
                      else if (oi === picked) cls = 'wrong';
                    }
                    return (
                      <button
                        key={oi}
                        className={`quiz-opt ${cls}`}
                        disabled={answered}
                        onClick={() => handleDailyExercisePick(q, oi)}
                      >
                        {opt}
                      </button>
                    );
                  })}
                  {answered && (
                    <div style={{ marginTop: 10, fontSize: 13.5, color: 'var(--ink-soft)', padding: '9px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                      <b>{picked === q.shuffledCorrectIndex ? 'Correto:' : 'Salvo no Caderno de Erros:'}</b> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="row-between" style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Etapa 3 de 5</span>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onSetStepValue(session.id, 'exercises', true);
                  goStage('comprehension');
                }}
              >
                Avançar para Etapa 04 · Compreensão <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== ETAPA 04: COMPREENSÃO PRÁTICA DIRECIONADA ==================== */}
      <section
        id="stage-comprehension"
        className={`phase-card ${activeStage === 'comprehension' ? 'is-current' : ''} ${stageDone.comprehension ? 'is-complete' : ''}`}
      >
        <button className="phase-header" aria-expanded={activeStage === 'comprehension'} onClick={() => setActiveStage(activeStage === 'comprehension' ? null : 'comprehension')}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{stageDone.comprehension ? <Check size={17} /> : '04'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{stageMeta.comprehension.title}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{stageMeta.comprehension.subtitle}</div>
            </div>
          </div>
          {activeStage === 'comprehension' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activeStage === 'comprehension' && (
          <div className="phase-body">
            <div className="card-soft" style={{ marginTop: 12 }}>
              <div className="row-between" style={{ marginBottom: 8 }}>
                <strong style={{ fontSize: 15 }}>Atividade principal de hoje ({durations.comprehension} min)</strong>
                <span className="badge b-text">{session.label}</span>
              </div>
              <p style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 12 }}>
                {session.isExam
                  ? 'Conclua a avaliação estruturada deste mês (gramática, vocabulário, leitura e diálogos/jogos) para registrar sua evolução real.'
                  : session.kind === 'game'
                    ? 'Resolva cenários no Laboratório de Jogos ou jogue sua campanha em inglês anotando 3 a 5 expressões novas no Anki.'
                    : session.kind === 'movie'
                      ? 'Faça as 3 passadas em uma cena do Treinador de Legendas ou assista a um trecho com legenda em inglês.'
                      : `Leia "${recommendedReading.title}" (${recommendedReading.level}) no Leitor Interativo e responda às perguntas de compreensão.`}
              </p>
              <div className="row-gap">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    onStartGlobalTimer(session.id, 'comprehension', stageMeta.comprehension.title, durations.comprehension * 60);
                    openComprehensionActivity();
                  }}
                >
                  {session.isExam
                    ? 'Abrir Avaliação Mensal'
                    : session.kind === 'game'
                      ? 'Abrir Laboratório de Jogos'
                      : session.kind === 'movie'
                        ? 'Abrir Treinador de Legendas'
                        : `Abrir Leitura: ${recommendedReading.title.slice(0, 26)}`}
                  <ArrowRight size={14} />
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => onOpenGuide(week.tier)}>
                  <Compass size={13} /> Guia de mídia {week.tier}
                </button>
              </div>
            </div>

            <div className="row-between" style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={!!state.stepDone[`${session.id}:comprehension`]}
                  onChange={() => onToggleStep(session.id, 'comprehension')}
                />
                Atividade de compreensão concluída
              </label>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onSetStepValue(session.id, 'comprehension', true);
                  goStage('review');
                }}
              >
                Avançar para Etapa 05 · Fechamento <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== ETAPA 05: REVISÃO DE ERROS & FECHAMENTO HONESTO ==================== */}
      <section
        id="stage-review"
        className={`phase-card ${activeStage === 'review' ? 'is-current' : ''} ${stageDone.review ? 'is-complete' : ''}`}
      >
        <button className="phase-header" aria-expanded={activeStage === 'review'} onClick={() => setActiveStage(activeStage === 'review' ? null : 'review')}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{stageDone.review ? <Check size={17} /> : '05'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{stageMeta.review.title}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{stageMeta.review.subtitle}</div>
            </div>
          </div>
          {activeStage === 'review' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activeStage === 'review' && (
          <div className="phase-body">
            {openErrorsCount > 0 && (
              <div className="card-soft" style={{ marginTop: 12, marginBottom: 12, borderColor: 'var(--err)' }}>
                <div className="row-between">
                  <div>
                    <strong style={{ fontSize: 14 }}>Revisão rápida dos erros ({plural(openErrorsCount, 'pendente', 'pendentes')})</strong>
                    <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                      Revise suas causas prováveis antes de encerrar para consolidar a memória.
                    </p>
                  </div>
                  <button className="btn btn-soft btn-sm" onClick={onOpenErrorNotebook}>
                    Abrir Caderno de Erros <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}

            <div className="card-soft" style={{ marginTop: 12, marginBottom: 12 }}>
              <strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                Imersão extra de hoje (jogos, filmes, séries ou leitura livre em inglês)
              </strong>
              <div className="row-gap">
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(30, 'Jogo em inglês')}>
                  <Gamepad2 size={14} /> +30 min Jogo
                </button>
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(45, 'Filme ou série')}>
                  <Film size={14} /> +45 min Filme/Série
                </button>
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(20, 'Leitura livre')}>
                  <BookOpen size={14} /> +20 min Leitura
                </button>
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(60, 'Sessão longa')}>
                  <Flame size={14} /> +60 min Imersão
                </button>
              </div>
            </div>

            <div className="grid-even" style={{ marginBottom: 12 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <label style={{ marginBottom: 0 }}>
                    Tempo manual adicional (min) — cronometrado: {trackedMinutesForThisSession}m · previsto: {totalPlannedMins}m
                  </label>
                  {trackedMinutesForThisSession === 0 && actualMinInput === '' && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 7px', fontSize: 11.5 }}
                      onClick={() => setActualMinInput(String(totalPlannedMins))}
                    >
                      Usar previsto ({totalPlannedMins}m)
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  min={0}
                  max={360}
                  className="input"
                  value={actualMinInput}
                  onChange={(e) => setActualMinInput(e.target.value)}
                  placeholder={
                    trackedMinutesForThisSession > 0
                      ? `Cronometrado real: ${trackedMinutesForThisSession} min (deixe vazio para manter)`
                      : 'Deixe vazio para concluir sem inventar tempo, ou informe minutos reais'
                  }
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Anotação do dia (opcional)</label>
                <input
                  className="input"
                  value={state.notes[session.id] || ''}
                  onChange={(e) => onSaveNote(session.id, e.target.value)}
                  placeholder="Ex: Joguei 40m de RPG em inglês / entendi diálogos sem pausar"
                />
              </div>
            </div>

            <div className="row-gap">
              <button className={`btn btn-lg ${isDone ? 'btn-soft' : 'btn-ok'}`} style={{ flex: 1 }} onClick={handleCompleteSession}>
                <CheckCircle2 size={18} />
                {isDone ? uiCopy.unmarkSession : uiCopy.completeSession}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== RECOMENDAÇÕES INTELIGENTES COM FEEDBACK ==================== */}
      {!focusMode && recommendations.length > 0 && (
        <section className="card" style={{ marginBottom: 0 }}>
          <div className="row-between" style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 19 }}>Próximas atividades recomendadas</h3>
            <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Ajustado pelo seu desempenho</span>
          </div>

          <div className="grid-even">
            {recommendations.map((rec) => {
              const fb = state.recommendationFeedback?.[rec.id]?.rating;
              return (
                <div key={rec.id} className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="row-between">
                    <span className="badge b-text">{rec.targetLevel}</span>
                    {fb && <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Salvo</span>}
                  </div>
                  <strong style={{ fontSize: 15 }}>{rec.title}</strong>
                  <p style={{ fontSize: 13, color: 'var(--ink-soft)', flex: 1 }}>{rec.reason}</p>
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      if (rec.kind === 'skill_review' && rec.targetId) onOpenSkillPractice(rec.targetId);
                      else if (rec.kind === 'assessment') onOpenDiagnostic();
                      else if (rec.kind === 'reading') {
                        const match =
                          GRADED_READINGS.find((r) => r.level === rec.targetLevel && !state.readingBookmarks?.[r.id]?.completed) ||
                          GRADED_READINGS.find((r) => r.level === rec.targetLevel) ||
                          GRADED_READINGS[0];
                        onOpenReaderText(match.id);
                      } else if (rec.kind === 'game_lab') onOpenGameLab();
                      else onNavigate(rec.actionTab);
                    }}
                  >
                    Iniciar agora <ArrowRight size={13} />
                  </button>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                      paddingTop: 7,
                      borderTop: '1px solid var(--rule)'
                    }}
                  >
                    {(
                      [
                        ['useful', 'Útil'],
                        ['adequate', 'Boa'],
                        ['too_easy', 'Fácil'],
                        ['too_hard', 'Difícil'],
                        ['uninteresting', 'Ocultar']
                      ] as [RecFeedbackRating, string][]
                    ).map(([code, lbl]) => (
                      <button
                        key={code}
                        className={`btn btn-sm ${fb === code ? 'btn-soft' : 'btn-ghost'}`}
                        style={{ padding: '2px 5px', fontSize: 11, whiteSpace: 'nowrap' }}
                        onClick={() => onRecFeedback(rec.id, code)}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
