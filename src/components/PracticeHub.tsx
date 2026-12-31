import { useMemo, useRef, useState } from 'react';
import {
  Dumbbell,
  AlertCircle,
  Gamepad2,
  ClipboardCheck,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  BookOpen,
  Plus,
  HelpCircle,
  Languages
} from 'lucide-react';
import type {
  AppState,
  AssessmentEvidenceStatus,
  CefrLevel,
  DeckName,
  ErrorCause,
  ExerciseItem,
  SRSCard,
  SkillProgress
} from '../types';
import {
  buildStructuredAssessment,
  classifyAssessmentPerformance,
  EXERCISE_BANK
} from '../data/exercises/bank';
import { DIAGNOSTIC_QUESTIONS, evaluateDiagnostic } from '../data/exercises/diagnostic';
import { INTERACTIVE_EXERCISES, type InteractiveExerciseKind } from '../data/exercises/interactiveLab';
import { GAME_LAB_SCENARIOS } from '../data/gameLab';
import { NO_TRANSLATION_DRILLS } from '../data/noTranslationDrills';
import { SKILL_BY_ID } from '../data/skills';
import { buildCumulativeExerciseQueue } from '../lib/adaptive';
import { getUiCopy } from '../lib/i18n';
import { shuffleOptionsWithAnswer } from '../lib/utils';
import { InteractiveExerciseCard } from './InteractiveExerciseCard';
import { NoTranslationModule } from './NoTranslationModule';

export type PracticeSubView = 'exercises' | 'notranslation' | 'errors' | 'gamelab' | 'assessments';
export type AssessmentMode = 'diag30' | 'diag15' | 'monthly' | 'quarterly' | 'final';

interface Props {
  state: AppState;
  currentWeek: number;
  currentLevel: CefrLevel;
  currentSessionId: string;
  skillProgress: Record<string, SkillProgress>;
  initialSubView?: PracticeSubView;
  initialSkillFilter?: string;
  initialWeekFilter?: number;
  initialAsmtMode?: AssessmentMode;
  initialAsmtPeriod?: number;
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
  onToggleErrorResolved: (questionId: string) => void;
  onUpdateErrorCause?: (questionId: string, cause: ErrorCause) => void;
  onSavePlacement: (res: {
    level: CefrLevel;
    demonstratedLevel?: CefrLevel;
    consolidatingLevel?: CefrLevel;
    recommendedNextLevel?: CefrLevel;
    score: number;
    total: number;
    byCategory?: Record<string, { correct: number; total: number }>;
    weakAreas?: string[];
    suggestedWeek?: number;
  }) => void;
  onSaveAssessment: (res: {
    kind: 'diagnostic' | 'monthly' | 'quarterly' | 'final';
    periodKey: string;
    form?: 'A' | 'B';
    score: number;
    total: number;
    pct: number;
    answeredCount?: number;
    isRetest?: boolean;
    estimatedLevel: CefrLevel | null;
    demonstratedLevel?: CefrLevel | null;
    consolidatingLevel?: CefrLevel | null;
    recommendedNextLevel?: CefrLevel;
    evidenceStatus?: AssessmentEvidenceStatus;
    limitationNote?: string;
    byCategory: Record<string, { correct: number; total: number }>;
    weakSkills: string[];
    strongSkills: string[];
    suggestedWeek: number;
  }) => void;
  onOpenLessonWeek: (weekNum: number) => void;
  onOpenWeekSession: (weekNum: number) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
}

const CAUSE_LABELS: Record<ErrorCause, string> = {
  vocabulary: 'Vocabulário',
  grammar: 'Gramática',
  interpretation: 'Interpretação',
  false_cognate: 'Falso cognato',
  condition_exception: 'Condição / Exceção',
  verb_tense: 'Tempo verbal',
  literal_translation: 'Tradução literal',
  detail_attention: 'Atenção a detalhe',
  idiom: 'Expressão idiomática',
  negation: 'Negação',
  quantity: 'Quantidade',
  pronoun_ref: 'Referência pronominal',
  sarcasm: 'Sarcasmo / Ironia',
  inference: 'Inferência',
  phrasal_verb: 'Phrasal verb',
  listening: 'Compreensão auditiva'
};

export function PracticeHub({
  state,
  currentWeek,
  currentLevel,
  currentSessionId,
  skillProgress,
  initialSubView = 'exercises',
  initialSkillFilter,
  initialWeekFilter,
  initialAsmtMode = 'diag30',
  initialAsmtPeriod = 1,
  onRecordAttempt,
  onToggleErrorResolved,
  onUpdateErrorCause,
  onSavePlacement,
  onSaveAssessment,
  onOpenLessonWeek,
  onOpenWeekSession,
  onAddCard
}: Props) {
  const [subView, setSubView] = useState<PracticeSubView>(initialSubView);
  const uiCopy = useMemo(() => getUiCopy(state.settings.interfaceLang), [state.settings.interfaceLang]);

  const biasedLevel = useMemo<CefrLevel>(() => {
    const order: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const idx = order.indexOf(currentLevel);
    return order[Math.min(order.length - 1, Math.max(0, idx + (state.settings.difficultyBias || 0)))];
  }, [currentLevel, state.settings.difficultyBias]);

  // ================= 1. CENTRAL DE EXERCÍCIOS =================
  const [practiceMode, setPracticeMode] = useState<'cumulative' | 'interactive' | 'week' | 'skill' | 'level' | 'recovery'>(
    initialSkillFilter ? 'skill' : initialWeekFilter !== undefined ? 'week' : 'cumulative'
  );
  const [interactiveKind, setInteractiveKind] = useState<'ALL' | InteractiveExerciseKind>('ALL');
  const [interactiveIdx, setInteractiveIdx] = useState(0);
  const [filterSkill, setFilterSkill] = useState<string>(initialSkillFilter || '');
  const [filterWeek, setFilterWeek] = useState<number>(initialWeekFilter ?? currentWeek);
  const [filterLevel, setFilterLevel] = useState<CefrLevel>(biasedLevel);
  const [roundSeed, setRoundSeed] = useState(1);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [sessionHits, setSessionHits] = useState({ ok: 0, total: 0 });
  const qStartRef = useRef<number>(Date.now());

  const unresolvedErrors = useMemo(
    () => Object.values(state.errorNotebook || {}).filter((e) => !e.resolved),
    [state.errorNotebook]
  );

  // Snapshot para evitar que a fila mude no meio da questão ao registrar uma tentativa!
  const attemptsRef = useRef(state.exerciseAttempts);
  attemptsRef.current = state.exerciseAttempts;
  const unresolvedRef = useRef(unresolvedErrors);
  unresolvedRef.current = unresolvedErrors;
  const skillProgRef = useRef(skillProgress);
  skillProgRef.current = skillProgress;

  const exerciseQueue: ExerciseItem[] = useMemo(() => {
    const errorSkillIds = unresolvedRef.current.map((e) => e.skillId);
    if (practiceMode === 'skill' && filterSkill) {
      const exact = EXERCISE_BANK.filter((q) => q.skillId === filterSkill);
      if (exact.length) return exact;
    }
    if (practiceMode === 'week') {
      const exact = EXERCISE_BANK.filter((q) => q.week === filterWeek);
      if (exact.length) return exact;
    }
    if (practiceMode === 'level') {
      return buildCumulativeExerciseQueue({
        bank: EXERCISE_BANK.filter((q) => q.level === filterLevel),
        currentWeek,
        currentLevel: filterLevel,
        attempts: attemptsRef.current,
        errorSkillIds,
        skillProgress: skillProgRef.current,
        count: 10,
        seed: roundSeed
      });
    }
    if (practiceMode === 'recovery' && errorSkillIds.length) {
      return buildCumulativeExerciseQueue({
        bank: EXERCISE_BANK.filter((q) => errorSkillIds.includes(q.skillId)),
        currentWeek,
        currentLevel,
        attempts: attemptsRef.current,
        errorSkillIds,
        skillProgress: skillProgRef.current,
        count: 8,
        seed: roundSeed
      });
    }
    return buildCumulativeExerciseQueue({
      bank: EXERCISE_BANK,
      currentWeek,
      currentLevel,
      attempts: attemptsRef.current,
      errorSkillIds,
      skillProgress: skillProgRef.current,
      count: 8,
      seed: roundSeed
    });
  }, [practiceMode, filterSkill, filterWeek, filterLevel, currentWeek, currentLevel, roundSeed]);

  const activeQuestion = exerciseQueue[qIdx] || null;
  const activeShuffled = useMemo(() => {
    if (!activeQuestion) return null;
    return shuffleOptionsWithAnswer(
      activeQuestion.options,
      activeQuestion.correctIndex,
      `${activeQuestion.id}-${currentSessionId}-${roundSeed}`
    );
  }, [activeQuestion, currentSessionId, roundSeed]);

  const handleAnswerExercise = (optIdx: number) => {
    if (!activeQuestion || !activeShuffled || pickedOpt !== null) return;
    setPickedOpt(optIdx);
    const correct = optIdx === activeShuffled.correctIndex;
    const elapsedSec = Math.max(1, Math.round((Date.now() - qStartRef.current) / 1000));
    setSessionHits((prev) => ({ ok: prev.ok + (correct ? 1 : 0), total: prev.total + 1 }));

    onRecordAttempt({
      questionId: activeQuestion.id,
      skillId: activeQuestion.skillId,
      topic: activeQuestion.topic,
      level: activeQuestion.level,
      sessionId: currentSessionId,
      prompt: activeQuestion.prompt,
      pickedIndex: activeShuffled.originalOrder[optIdx],
      pickedText: activeShuffled.options[optIdx],
      correctText: activeShuffled.options[activeShuffled.correctIndex],
      correct,
      usedHint,
      usedTranslation: false,
      responseSec: elapsedSec,
      probableCause: activeQuestion.defaultErrorCause,
      explanation: activeQuestion.explanation
    });
  };

  const resetExerciseCursor = () => {
    setQIdx(0);
    setPickedOpt(null);
    setUsedHint(false);
    qStartRef.current = Date.now();
  };

  const nextExercise = () => {
    setPickedOpt(null);
    setUsedHint(false);
    qStartRef.current = Date.now();
    if (qIdx + 1 >= exerciseQueue.length) {
      setQIdx(0);
      setRoundSeed((s) => s + 1);
    } else {
      setQIdx((i) => i + 1);
    }
  };

  const interactivePool = useMemo(() => {
    return interactiveKind === 'ALL'
      ? INTERACTIVE_EXERCISES
      : INTERACTIVE_EXERCISES.filter((ex) => ex.kind === interactiveKind);
  }, [interactiveKind]);

  const activeInteractive = interactivePool[interactiveIdx % Math.max(1, interactivePool.length)] || null;

  // ================= 2. CADERNO DE ERROS (AGRUPAMENTO CONCEITUAL POR HABILIDADE) =================
  const allErrors = useMemo(
    () =>
      Object.values(state.errorNotebook || {}).sort(
        (a, b) => new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime()
      ),
    [state.errorNotebook]
  );
  const conceptualErrorGroups = useMemo(() => {
    const bySkill = new Map<
      string,
      {
        skillId: string;
        skillName: string;
        level: CefrLevel;
        week?: number;
        totalMistakes: number;
        activeCount: number;
        entries: typeof allErrors;
      }
    >();
    for (const err of allErrors) {
      const sk = SKILL_BY_ID[err.skillId];
      const existing = bySkill.get(err.skillId) || {
        skillId: err.skillId,
        skillName: sk?.name || err.topic,
        level: err.level,
        week: sk?.week,
        totalMistakes: 0,
        activeCount: 0,
        entries: []
      };
      existing.totalMistakes += err.count;
      if (!err.resolved) existing.activeCount += 1;
      existing.entries.push(err);
      bySkill.set(err.skillId, existing);
    }
    return Array.from(bySkill.values()).sort((a, b) => b.activeCount - a.activeCount || b.totalMistakes - a.totalMistakes);
  }, [allErrors]);
  const errorsByCause = useMemo(() => {
    const counts: Partial<Record<ErrorCause, number>> = {};
    for (const e of unresolvedErrors) {
      counts[e.probableCause] = (counts[e.probableCause] || 0) + e.count;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [unresolvedErrors]);

  // ================= 3. LABORATÓRIO DE JOGOS (FOCO 1 CENÁRIO POR VEZ) =================
  const [gameLevel, setGameLevel] = useState<'ALL' | CefrLevel>('ALL');
  const [gameIdx, setGameIdx] = useState(0);
  const [gameAnswers, setGameAnswers] = useState<Record<string, number>>({});
  const visibleGames = useMemo(
    () => (gameLevel === 'ALL' ? GAME_LAB_SCENARIOS : GAME_LAB_SCENARIOS.filter((g) => g.level === gameLevel)),
    [gameLevel]
  );
  const activeGame = visibleGames[gameIdx % Math.max(1, visibleGames.length)] || null;

  // ================= 4. DIAGNÓSTICO (30Q / 15Q) & AVALIAÇÕES RESERVADAS (MENSAL/TRIMESTRAL/FINAL) =================
  const [asmtMode, setAsmtMode] = useState<AssessmentMode>(initialAsmtMode);
  const [asmtForm, setAsmtForm] = useState<'A' | 'B'>('A');
  const [asmtPeriod, setAsmtPeriod] = useState<number>(
    initialAsmtMode === 'quarterly' ? Math.min(4, Math.max(1, initialAsmtPeriod)) : Math.min(12, Math.max(1, initialAsmtPeriod))
  );
  const [asmtAnswers, setAsmtAnswers] = useState<Record<string, number>>({});
  const [asmtSubmitted, setAsmtSubmitted] = useState(false);
  const [asmtSeed, setAsmtSeed] = useState(1);
  const [asmtPage, setAsmtPage] = useState(0);
  const ASMT_PAGE_SIZE = 5;
  const [lastSubmittedReport, setLastSubmittedReport] = useState<{
    title: string;
    score: number;
    total: number;
    pct: number;
    level: CefrLevel | null;
    demonstratedLevel: CefrLevel | null;
    consolidatingLevel: CefrLevel | null;
    recommendedNextLevel: CefrLevel;
    evidenceStatus?: AssessmentEvidenceStatus;
    limitationNote?: string;
    isRetest?: boolean;
    byCategory: Record<string, { correct: number; total: number }>;
    weakItems: string[];
    suggestedWeek: number;
    summary: string;
    prevPct?: number | null;
  } | null>(null);

  const diagQuestions = useMemo(() => {
    if (asmtMode === 'diag15') {
      const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
      return levels.flatMap((lv) => DIAGNOSTIC_QUESTIONS.filter((q) => q.level === lv).slice(0, 3));
    }
    return DIAGNOSTIC_QUESTIONS;
  }, [asmtMode]);

  const safeAsmtPeriod = asmtMode === 'quarterly' ? Math.min(4, Math.max(1, asmtPeriod)) : Math.min(12, Math.max(1, asmtPeriod));

  const structuredAsmt = useMemo(() => {
    if (asmtMode === 'monthly') return buildStructuredAssessment('monthly', safeAsmtPeriod, asmtForm);
    if (asmtMode === 'quarterly') return buildStructuredAssessment('quarterly', safeAsmtPeriod, asmtForm);
    if (asmtMode === 'final') return buildStructuredAssessment('final', 1, asmtForm);
    return null;
  }, [asmtMode, safeAsmtPeriod, asmtForm]);

  const currentPeriodKey =
    asmtMode === 'final' ? 'final-2027' : asmtMode === 'monthly' || asmtMode === 'quarterly' ? `${asmtMode}-${safeAsmtPeriod}` : '';

  const previousAttemptsForPeriod = useMemo(
    () => (currentPeriodKey ? (state.assessments || []).filter((a) => a.periodKey === currentPeriodKey) : []),
    [state.assessments, currentPeriodKey]
  );

  const alreadyTookExactForm = useMemo(
    () => previousAttemptsForPeriod.some((a) => (a.form || 'A') === asmtForm),
    [previousAttemptsForPeriod, asmtForm]
  );

  const activeAsmtQuestions = useMemo(() => {
    const raw =
      asmtMode === 'diag30' || asmtMode === 'diag15'
        ? diagQuestions.map((q) => ({
            id: q.id,
            level: q.level,
            area: q.category,
            skillId: q.skillId,
            prompt: q.prompt,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation
          }))
        : (structuredAsmt?.items || []).map((q) => ({
            id: q.id,
            level: q.level,
            area: q.area,
            skillId: q.skillId,
            prompt: q.passage ? `${q.passage}\n\n${q.prompt}` : q.prompt,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation
          }));
    return raw.map((q) => {
      const sh = shuffleOptionsWithAnswer(q.options, q.correctIndex, `${q.id}-asmt-${asmtSeed}`);
      return { ...q, shuffledOptions: sh.options, shuffledCorrect: sh.correctIndex };
    });
  }, [asmtMode, diagQuestions, structuredAsmt, asmtSeed]);

  const handleSubmitAssessment = () => {
    setAsmtSubmitted(true);
    if (asmtMode === 'diag30' || asmtMode === 'diag15') {
      // Mapeia índice embaralhado de volta para o índice original para evaluateDiagnostic
      const normalizedAnswers: Record<string, number> = {};
      for (const q of activeAsmtQuestions) {
        const picked = asmtAnswers[q.id];
        if (picked === undefined) continue;
        normalizedAnswers[q.id] = picked === q.shuffledCorrect ? q.correctIndex : -1;
      }
      const res = evaluateDiagnostic(diagQuestions, normalizedAnswers);
      const prevDiag = state.placementHistory?.[0];
      const prevPct = prevDiag && prevDiag.total ? Math.round((prevDiag.score / prevDiag.total) * 100) : null;
      setLastSubmittedReport({
        title: asmtMode === 'diag30' ? 'Diagnóstico Completo (30q)' : 'Diagnóstico Rápido (15q)',
        score: res.score,
        total: res.total,
        pct: res.pct,
        level: res.demonstratedLevel,
        demonstratedLevel: res.demonstratedLevel,
        consolidatingLevel: res.consolidatingLevel,
        recommendedNextLevel: res.recommendedNextLevel,
        byCategory: res.byCategory,
        weakItems: res.weakAreas,
        suggestedWeek: res.suggestedWeek,
        summary: res.summary,
        prevPct
      });
      onSavePlacement({
        level: res.demonstratedLevel,
        demonstratedLevel: res.demonstratedLevel,
        consolidatingLevel: res.consolidatingLevel,
        recommendedNextLevel: res.recommendedNextLevel,
        score: res.score,
        total: res.total,
        byCategory: res.byCategory,
        weakAreas: res.weakAreas,
        suggestedWeek: res.suggestedWeek
      });
    } else if (structuredAsmt) {
      let score = 0;
      let answeredCount = 0;
      const byCategory: Record<string, { correct: number; total: number }> = {};
      const byLevel: Partial<Record<CefrLevel, { correct: number; total: number }>> = {};
      const weakSet = new Set<string>();
      const strongSet = new Set<string>();
      for (const q of activeAsmtQuestions) {
        const picked = asmtAnswers[q.id];
        if (picked !== undefined) answeredCount++;
        const ok = picked === q.shuffledCorrect;
        if (ok) {
          score++;
          strongSet.add(q.skillId);
        } else {
          weakSet.add(q.skillId);
        }
        if (!byCategory[q.area]) byCategory[q.area] = { correct: 0, total: 0 };
        byCategory[q.area].total++;
        if (ok) byCategory[q.area].correct++;

        if (!byLevel[q.level]) byLevel[q.level] = { correct: 0, total: 0 };
        byLevel[q.level]!.total++;
        if (ok) byLevel[q.level]!.correct++;
      }
      const total = activeAsmtQuestions.length || 1;
      const pct = Math.round((score / total) * 100);
      const levelOrder: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
      let priorDemonstratedLevel: CefrLevel | null = null;
      for (const prev of state.assessments || []) {
        if (prev.evidenceStatus === 'insufficient') continue;
        const lv = prev.demonstratedLevel ?? prev.estimatedLevel;
        if (lv && (!priorDemonstratedLevel || levelOrder.indexOf(lv) > levelOrder.indexOf(priorDemonstratedLevel))) {
          priorDemonstratedLevel = lv;
        }
      }
      if (!priorDemonstratedLevel && state.placement?.demonstratedLevel) {
        priorDemonstratedLevel = state.placement.demonstratedLevel;
      }

      const periodKey = asmtMode === 'final' ? 'final-2027' : `${asmtMode}-${safeAsmtPeriod}`;
      const isRetest = (state.assessments || []).some((a) => a.periodKey === periodKey);

      const cls = classifyAssessmentPerformance(structuredAsmt.targetLevel, pct, {
        answeredCount,
        totalCount: total,
        byArea: byCategory,
        byLevel,
        priorDemonstratedLevel,
        isRetest
      });
      const prevSameKind = (state.assessments || []).find((a) => a.kind === asmtMode);
      const suggestedWeek =
        asmtMode === 'final'
          ? 52
          : Math.max(0, (safeAsmtPeriod - 1) * (asmtMode === 'monthly' ? 4 : 13));
      const weakNames = Array.from(weakSet).map((id) => SKILL_BY_ID[id]?.name || id);
      setLastSubmittedReport({
        title: structuredAsmt.title,
        score,
        total,
        pct,
        level: cls.demonstratedLevel,
        demonstratedLevel: cls.demonstratedLevel,
        consolidatingLevel: cls.consolidatingLevel,
        recommendedNextLevel: cls.recommendedNextLevel,
        evidenceStatus: cls.evidenceStatus,
        limitationNote: cls.limitationNote,
        isRetest,
        byCategory,
        weakItems: weakNames,
        suggestedWeek,
        summary: cls.limitationNote,
        prevPct: prevSameKind ? prevSameKind.pct : null
      });
      onSaveAssessment({
        kind: asmtMode,
        periodKey,
        form: structuredAsmt.form,
        score,
        total,
        pct,
        answeredCount,
        isRetest,
        estimatedLevel: cls.demonstratedLevel,
        demonstratedLevel: cls.demonstratedLevel,
        consolidatingLevel: cls.consolidatingLevel,
        recommendedNextLevel: cls.recommendedNextLevel,
        evidenceStatus: cls.evidenceStatus,
        limitationNote: cls.limitationNote,
        byCategory,
        weakSkills: Array.from(weakSet),
        strongSkills: Array.from(strongSet).filter((s) => !weakSet.has(s)),
        suggestedWeek
      });
    }
  };

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">Praticar</span>
          <h1 className="page-title">{uiCopy.practiceTitle}</h1>
          <p className="page-desc">{uiCopy.practiceDesc}</p>
        </div>
      </div>

      {/* SUB-NAVEGAÇÃO EDITORIAL */}
      <div className="subnav-bar" role="tablist" aria-label="Subseções de Praticar">
        <button className={`subnav-tab ${subView === 'exercises' ? 'active' : ''}`} onClick={() => setSubView('exercises')}>
          <Dumbbell size={14} /> Exercícios <span className="subnav-count">{EXERCISE_BANK.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'notranslation' ? 'active' : ''}`} onClick={() => setSubView('notranslation')}>
          <Languages size={14} /> Sem Tradução <span className="subnav-count">{NO_TRANSLATION_DRILLS.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'errors' ? 'active' : ''}`} onClick={() => setSubView('errors')}>
          <AlertCircle size={14} /> Caderno de Erros <span className="subnav-count">{unresolvedErrors.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'gamelab' ? 'active' : ''}`} onClick={() => setSubView('gamelab')}>
          <Gamepad2 size={14} /> Laboratório de Jogos <span className="subnav-count">{GAME_LAB_SCENARIOS.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'assessments' ? 'active' : ''}`} onClick={() => setSubView('assessments')}>
          <ClipboardCheck size={14} /> Diagnóstico e Avaliações
        </button>
      </div>

      {/* ==================== 1. CENTRAL DE EXERCÍCIOS ==================== */}
      {subView === 'exercises' && (
        <div className="card">
          {alreadyTookExactForm && !asmtSubmitted && (
            <div className="callout-trap" style={{ margin: '0 0 12px', fontSize: 13 }}>
              <div className="row-between">
                <span>
                  Você já concluiu a <b>Forma {asmtForm}</b> deste período — repetir o mesmo formulário conta como revisão, não como questão inédita.
                </span>
                {asmtForm === 'A' && (
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      setAsmtForm('B');
                      setAsmtAnswers({});
                      setAsmtPage(0);
                    }}
                  >
                    Mudar para Forma B (Reteste inédito)
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="row-between" style={{ marginBottom: 14 }}>
            <div className="row-gap">
              <button
                className={`chip ${practiceMode === 'cumulative' ? 'active' : ''}`}
                onClick={() => {
                  setPracticeMode('cumulative');
                  resetExerciseCursor();
                }}
              >
                Cumulativa (50/30/20)
              </button>
              <button
                className={`chip ${practiceMode === 'interactive' ? 'active' : ''}`}
                onClick={() => {
                  setPracticeMode('interactive');
                  setInteractiveIdx(0);
                }}
              >
                Multi-Formato ({INTERACTIVE_EXERCISES.length})
              </button>
              <button
                className={`chip ${practiceMode === 'week' ? 'active' : ''}`}
                onClick={() => {
                  setPracticeMode('week');
                  resetExerciseCursor();
                }}
              >
                Semana {filterWeek}
              </button>
              <button
                className={`chip ${practiceMode === 'level' ? 'active' : ''}`}
                onClick={() => {
                  setPracticeMode('level');
                  resetExerciseCursor();
                }}
              >
                Por Nível ({filterLevel})
              </button>
              {practiceMode === 'skill' && filterSkill && (
                <button
                  className="chip active"
                  onClick={() => {
                    setPracticeMode('cumulative');
                    setFilterSkill('');
                    resetExerciseCursor();
                  }}
                  title="Clique para voltar à fila cumulativa"
                >
                  Habilidade: {SKILL_BY_ID[filterSkill]?.name || filterSkill} ×
                </button>
              )}
              {unresolvedErrors.length > 0 && (
                <button
                  className={`chip ${practiceMode === 'recovery' ? 'active' : ''}`}
                  onClick={() => {
                    setPracticeMode('recovery');
                    resetExerciseCursor();
                  }}
                >
                  Recuperação de Erros
                </button>
              )}
            </div>

            <div className="row-gap">
              {practiceMode === 'interactive' && (
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 10px' }}
                  value={interactiveKind}
                  onChange={(e) => {
                    setInteractiveKind(e.target.value as 'ALL' | InteractiveExerciseKind);
                    setInteractiveIdx(0);
                  }}
                >
                  <option value="ALL">Todos os 6 formatos</option>
                  <option value="true_false">Verdadeiro ou Falso</option>
                  <option value="multi_select">Seleção Múltipla</option>
                  <option value="pair_match">Associação de Pares</option>
                  <option value="order_sequence">Ordenação (↑/↓)</option>
                  <option value="cloze_bank">Preenchimento por Banco</option>
                  <option value="evidence_highlight">Seleção de Evidência</option>
                </select>
              )}
              {practiceMode === 'level' && (
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 10px' }}
                  value={filterLevel}
                  onChange={(e) => {
                    setFilterLevel(e.target.value as CefrLevel);
                    resetExerciseCursor();
                  }}
                >
                  {(['A1', 'A2', 'B1', 'B2', 'C1'] as CefrLevel[]).map((lv) => (
                    <option key={lv} value={lv}>Nível {lv}</option>
                  ))}
                </select>
              )}
              {practiceMode === 'week' && (
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 10px' }}
                  value={filterWeek}
                  onChange={(e) => {
                    setFilterWeek(Number(e.target.value));
                    resetExerciseCursor();
                  }}
                >
                  {Array.from({ length: 53 }, (_, i) => (
                    <option key={i} value={i}>{i === 0 ? 'Setup' : `Semana ${i}`}</option>
                  ))}
                </select>
              )}
              <span className="badge b-neutral">
                Sessão: {sessionHits.ok}/{sessionHits.total}
              </span>
            </div>
          </div>

          {practiceMode === 'interactive' ? (
            activeInteractive ? (
              <InteractiveExerciseCard
                exercise={activeInteractive}
                indexLabel={`Atividade ${(interactiveIdx % interactivePool.length) + 1} / ${interactivePool.length}`}
                onAttemptComplete={(payload) => {
                  setSessionHits((prev) => ({ ok: prev.ok + (payload.correct ? 1 : 0), total: prev.total + 1 }));
                  onRecordAttempt({ ...payload, sessionId: currentSessionId });
                }}
                onNext={() => setInteractiveIdx((i) => (i + 1) % Math.max(1, interactivePool.length))}
              />
            ) : (
              <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                Nenhuma atividade interativa nesse filtro.
              </div>
            )
          ) : activeQuestion && activeShuffled ? (
            <div className="card-soft" style={{ background: 'var(--surface)', padding: 20 }}>
              <div className="row-between" style={{ marginBottom: 10 }}>
                <div className="row-gap">
                  <span className="badge b-text">{activeQuestion.level}</span>
                  <span className="badge b-neutral">{activeQuestion.topic}</span>
                  <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                    Questão {qIdx + 1} / {exerciseQueue.length}
                  </span>
                </div>
                <div className="row-gap">
                  {pickedOpt === null && !usedHint && (
                    <button className="btn btn-ghost btn-sm" onClick={() => setUsedHint(true)}>
                      <HelpCircle size={13} /> Dica
                    </button>
                  )}
                  {activeQuestion.week !== undefined && (
                    <button className="btn btn-soft btn-sm" onClick={() => onOpenLessonWeek(activeQuestion.week!)}>
                      <BookOpen size={13} /> Ver aula
                    </button>
                  )}
                </div>
              </div>

              {activeQuestion.passage && (
                <div className="card-soft" style={{ fontFamily: 'var(--font-mono)', fontSize: 13.5, whiteSpace: 'pre-wrap', marginBottom: 12 }}>
                  {activeQuestion.passage}
                </div>
              )}

              <div style={{ fontSize: 16.5, fontWeight: 700, marginBottom: 12 }}>{activeQuestion.prompt}</div>

              {usedHint && pickedOpt === null && (
                <div className="callout-trap" style={{ margin: '0 0 12px', fontSize: 13.5 }}>
                  <b>Dica (habilidade {SKILL_BY_ID[activeQuestion.skillId]?.name || activeQuestion.skillId}):</b>{' '}
                  {SKILL_BY_ID[activeQuestion.skillId]?.explanation || 'Leia toda a frase até o ponto final observando negações e conectores.'}
                </div>
              )}

              <div style={{ display: 'grid', gap: 8 }}>
                {activeShuffled.options.map((opt, oi) => {
                  let cls = '';
                  if (pickedOpt !== null) {
                    if (oi === activeShuffled.correctIndex) cls = 'correct';
                    else if (oi === pickedOpt) cls = 'wrong';
                  }
                  const origIdx = activeShuffled.originalOrder[oi];
                  const reason = activeQuestion.wrongReasons?.[origIdx];
                  return (
                    <div key={oi}>
                      <button
                        className={`quiz-opt ${cls}`}
                        style={{ marginTop: 0 }}
                        disabled={pickedOpt !== null}
                        onClick={() => handleAnswerExercise(oi)}
                      >
                        {opt}
                      </button>
                      {pickedOpt !== null && reason && oi !== activeShuffled.correctIndex && oi === pickedOpt && (
                        <div style={{ fontSize: 12.5, color: 'var(--err)', marginTop: 3, paddingLeft: 6 }}>
                          Por que está incorreta: {reason}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {pickedOpt !== null && (
                <div className="card-soft" style={{ marginTop: 14 }}>
                  <div className="row-between" style={{ marginBottom: 6 }}>
                    <strong style={{ color: pickedOpt === activeShuffled.correctIndex ? 'var(--ok)' : 'var(--err)' }}>
                      {pickedOpt === activeShuffled.correctIndex
                        ? 'Correto!'
                        : `Registrado no Caderno de Erros (${CAUSE_LABELS[activeQuestion.defaultErrorCause]})`}
                    </strong>
                    <button className="btn btn-primary btn-sm" onClick={nextExercise}>
                      Próxima questão <ArrowRight size={14} />
                    </button>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>{activeQuestion.explanation}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
              Nenhuma questão disponível para esse filtro.
            </div>
          )}
        </div>
      )}

      {/* ==================== 1B. COMPREENSÃO SEM TRADUÇÃO (SEÇÃO 22) ==================== */}
      {subView === 'notranslation' && (
        <NoTranslationModule
          currentLevel={currentLevel}
          currentSessionId={currentSessionId}
          audioRate={state.settings.audioRate}
          audioVoiceName={state.settings.audioVoiceName}
          onRecordAttempt={onRecordAttempt}
        />
      )}

      {/* ==================== 2. CADERNO INTELIGENTE DE ERROS ==================== */}
      {subView === 'errors' && (
        <div>
          <div className="card">
            <div className="row-between" style={{ marginBottom: 12 }}>
              <div>
                <h2 style={{ fontSize: 21 }}>Mapa das Suas Dificuldades</h2>
                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
                  Todo erro em exercício é classificado automaticamente por causa provável para gerar recuperação com questões inéditas equivalentes.
                </p>
              </div>
              {unresolvedErrors.length > 0 && (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setPracticeMode('recovery');
                    setQIdx(0);
                    setPickedOpt(null);
                    setSubView('exercises');
                  }}
                >
                  Iniciar Sessão de Recuperação <ArrowRight size={14} />
                </button>
              )}
            </div>

            {errorsByCause.length > 0 ? (
              <div className="row-gap" style={{ marginBottom: 14 }}>
                {errorsByCause.map(([cause, count]) => (
                  <span key={cause} className="badge b-exam" style={{ padding: '6px 11px' }}>
                    {CAUSE_LABELS[cause as ErrorCause]}: {count} erro(s)
                  </span>
                ))}
              </div>
            ) : (
              <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>
                <CheckCircle2 size={24} color="var(--ok)" style={{ marginBottom: 6 }} />
                <div>Nenhum erro pendente registrado ainda. Conforme você praticar exercícios, qualquer erro aparecerá aqui com causa provável e plano de recuperação.</div>
              </div>
            )}

            {conceptualErrorGroups.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 8 }}>
                  Dificuldades agrupadas por conceito (Seção 16 · trilha de recuperação: explicação → questão equivalente inédita):
                </div>
                <div className="grid-even">
                  {conceptualErrorGroups.slice(0, 6).map((grp) => (
                    <div
                      key={grp.skillId}
                      className="card-soft"
                      style={{
                        borderColor: grp.activeCount > 0 ? 'var(--err)' : 'var(--ok)',
                        padding: '10px 12px'
                      }}
                    >
                      <div className="row-between" style={{ marginBottom: 4 }}>
                        <strong style={{ fontSize: 13.5 }}>{grp.skillName}</strong>
                        <span className={`badge ${grp.activeCount > 0 ? 'b-exam' : 'b-ok'}`}>
                          {grp.activeCount > 0 ? `${grp.activeCount} ativo(s) · ${grp.totalMistakes}x` : 'Recuperado'}
                        </span>
                      </div>
                      <div className="row-gap" style={{ marginTop: 6 }}>
                        {grp.week !== undefined && (
                          <button className="btn btn-soft btn-sm" onClick={() => onOpenLessonWeek(grp.week!)}>
                            1 · Aula Sem. {grp.week}
                          </button>
                        )}
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setFilterSkill(grp.skillId);
                            setPracticeMode('skill');
                            setQIdx(0);
                            setPickedOpt(null);
                            setSubView('exercises');
                          }}
                        >
                          2 · Praticar equivalentes
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gap: 10 }}>
              {allErrors.map((err) => {
                const skill = SKILL_BY_ID[err.skillId];
                return (
                  <div key={err.id} className="card-soft" style={{ opacity: err.resolved ? 0.62 : 1 }}>
                    <div className="row-between" style={{ marginBottom: 6 }}>
                      <div className="row-gap">
                        <span className={`badge ${err.resolved ? 'b-ok' : 'b-exam'}`}>
                          {err.resolved ? 'Superado' : `Ativo (${err.count}x)`}
                        </span>
                        <span className="badge b-neutral">
                          {err.level} · {CAUSE_LABELS[err.probableCause] || err.probableCause}
                          {err.causeManuallyEdited ? ' (ajustado)' : ''}
                        </span>
                        {onUpdateErrorCause && (
                          <select
                            className="select"
                            style={{ width: 'auto', padding: '2px 7px', fontSize: 11.5 }}
                            value={err.probableCause}
                            aria-label={`Corrigir causa provável de ${err.topic}`}
                            onChange={(e) => onUpdateErrorCause(err.questionId, e.target.value as ErrorCause)}
                          >
                            {(Object.keys(CAUSE_LABELS) as ErrorCause[]).map((causeKey) => (
                              <option key={causeKey} value={causeKey}>
                                Causa: {CAUSE_LABELS[causeKey]}
                              </option>
                            ))}
                          </select>
                        )}
                        <strong style={{ fontSize: 14 }}>{err.topic}</strong>
                      </div>
                      <div className="row-gap">
                        {skill && (
                          <button className="btn btn-soft btn-sm" onClick={() => onOpenLessonWeek(skill.week)}>
                            <BookOpen size={13} /> Aula Sem. {skill.week}
                          </button>
                        )}
                        <button
                          className="btn btn-soft btn-sm"
                          onClick={() => {
                            setFilterSkill(err.skillId);
                            setPracticeMode('skill');
                            setQIdx(0);
                            setPickedOpt(null);
                            setSubView('exercises');
                          }}
                        >
                          Praticar assunto
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => onToggleErrorResolved(err.questionId)}>
                          {err.resolved ? 'Reabrir' : 'Marcar superado'}
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{err.prompt}</div>
                    <div style={{ fontSize: 13, color: 'var(--err)' }}>Sua resposta: {err.pickedText}</div>
                    <div style={{ fontSize: 13, color: 'var(--ok)' }}>Resposta correta: {err.correctText}</div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 4 }}>{err.explanation}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. LABORATÓRIO DE JOGOS (CONSOLE FOCADO 1 POR VEZ) ==================== */}
      {subView === 'gamelab' && (
        <div className="card">
          <div className="row-between" style={{ marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--rule)' }}>
            <div className="row-gap">
              {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lv) => (
                <button
                  key={lv}
                  className={`chip ${gameLevel === lv ? 'active' : ''}`}
                  onClick={() => {
                    setGameLevel(lv);
                    setGameIdx(0);
                  }}
                >
                  {lv === 'ALL' ? `Todos (${GAME_LAB_SCENARIOS.length})` : lv}
                </button>
              ))}
            </div>
            <div className="row-gap">
              <select
                className="select"
                style={{ width: 'auto', maxWidth: 280, padding: '5px 10px', fontSize: 13 }}
                value={gameIdx % Math.max(1, visibleGames.length)}
                onChange={(e) => setGameIdx(Number(e.target.value))}
                aria-label="Escolher cenário de jogo"
              >
                {visibleGames.map((sc, i) => (
                  <option key={sc.id} value={i}>
                    {gameAnswers[sc.id] !== undefined ? '✓ ' : ''}#{i + 1} ({sc.level}) · {sc.title}
                  </option>
                ))}
              </select>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-muted)' }}>
                {Object.keys(gameAnswers).length}/{GAME_LAB_SCENARIOS.length} resolvidos
              </span>
            </div>
          </div>

          {activeGame && (() => {
            const sc = activeGame;
            const sh = shuffleOptionsWithAnswer(sc.options, sc.correctIndex, sc.id);
            const picked = gameAnswers[sc.id];
            const answered = picked !== undefined;
            const curPos = gameIdx % visibleGames.length;
            return (
              <div>
                <div className="row-between" style={{ marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                      Cenário {curPos + 1} de {visibleGames.length} · {sc.kind} · Nível {sc.level}
                    </div>
                    <h3 style={{ fontSize: 22, marginTop: 2 }}>{sc.title}</h3>
                  </div>
                  <div className="row-gap">
                    <button
                      className="btn btn-soft btn-sm"
                      disabled={curPos <= 0}
                      onClick={() => setGameIdx((i) => Math.max(0, i - 1))}
                    >
                      Anterior
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setGameIdx((i) => (i + 1) % visibleGames.length)}
                    >
                      Próximo <ArrowRight size={13} />
                    </button>
                  </div>
                </div>

                <div
                  className="card-soft"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 13.5, whiteSpace: 'pre-wrap', marginBottom: 12 }}
                >
                  {sc.gameText}
                </div>

                <div className="row-gap" style={{ marginBottom: 16 }}>
                  {sc.glossary.map((g, gi) => (
                    <button
                      key={gi}
                      className="btn btn-ghost btn-sm"
                      style={{ border: '1px solid var(--border)' }}
                      onClick={() =>
                        onAddCard({
                          deck: 'Jogos, RPG & Interfaces',
                          term: g.term,
                          context: sc.gameText.split('\n')[0],
                          meaning: g.pt,
                          source: 'Jogo'
                        })
                      }
                      title="Enviar este termo ao Anki"
                    >
                      <Plus size={12} /> <b>{g.term}</b>: {g.pt}
                    </button>
                  ))}
                </div>

                <div style={{ paddingTop: 14, borderTop: '1px solid var(--rule)' }}>
                  <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>{sc.question}</div>
                  {sh.options.map((opt, oi) => {
                    let cls = '';
                    if (answered) {
                      if (oi === sh.correctIndex) cls = 'correct';
                      else if (oi === picked) cls = 'wrong';
                    }
                    return (
                      <button
                        key={oi}
                        className={`quiz-opt ${cls}`}
                        disabled={answered}
                        onClick={() => {
                          setGameAnswers((prev) => ({ ...prev, [sc.id]: oi }));
                          onRecordAttempt({
                            questionId: `gl-q-${sc.id}`,
                            skillId: sc.skillId,
                            topic: `Jogos · ${sc.title}`,
                            level: sc.level,
                            sessionId: currentSessionId,
                            prompt: sc.question,
                            pickedIndex: sh.originalOrder[oi],
                            pickedText: opt,
                            correctText: sh.options[sh.correctIndex],
                            correct: oi === sh.correctIndex,
                            usedHint: false,
                            usedTranslation: false,
                            responseSec: 25,
                            probableCause: sc.errorCause,
                            explanation: sc.explanation
                          });
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                  {answered && (
                    <div style={{ marginTop: 10, fontSize: 13.5, color: 'var(--ink-soft)' }}>
                      <b>{picked === sh.correctIndex ? 'Correto:' : 'Explicação:'}</b> {sc.explanation}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ==================== 4. DIAGNÓSTICO (30Q / 15Q) E AVALIAÇÕES MENSAIS/TRIMESTRAIS ==================== */}
      {subView === 'assessments' && (
        <div className="card">
          {alreadyTookExactForm && !asmtSubmitted && (
            <div className="callout-trap" style={{ margin: '0 0 12px', fontSize: 13 }}>
              <div className="row-between">
                <span>
                  Você já concluiu a <b>Forma {asmtForm}</b> deste período — repetir o mesmo formulário conta como revisão, não como questão inédita.
                </span>
                {asmtForm === 'A' && (
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      setAsmtForm('B');
                      setAsmtAnswers({});
                      setAsmtPage(0);
                    }}
                  >
                    Mudar para Forma B (Reteste inédito)
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="row-between" style={{ marginBottom: 14 }}>
            <div className="row-gap">
              <button
                className={`chip ${asmtMode === 'diag30' ? 'active' : ''}`}
                onClick={() => { setAsmtMode('diag30'); setAsmtAnswers({}); setAsmtSubmitted(false); setLastSubmittedReport(null); setAsmtPage(0); }}
              >
                Diagnóstico Completo (30q)
              </button>
              <button
                className={`chip ${asmtMode === 'diag15' ? 'active' : ''}`}
                onClick={() => { setAsmtMode('diag15'); setAsmtAnswers({}); setAsmtSubmitted(false); setLastSubmittedReport(null); setAsmtPage(0); }}
              >
                Diagnóstico Rápido (15q)
              </button>
              <button
                className={`chip ${asmtMode === 'monthly' ? 'active' : ''}`}
                onClick={() => { setAsmtMode('monthly'); setAsmtAnswers({}); setAsmtSubmitted(false); setLastSubmittedReport(null); setAsmtPage(0); }}
              >
                Mensal
              </button>
              <button
                className={`chip ${asmtMode === 'quarterly' ? 'active' : ''}`}
                onClick={() => {
                  setAsmtMode('quarterly');
                  setAsmtPeriod((p) => Math.min(4, Math.max(1, p)));
                  setAsmtAnswers({});
                  setAsmtSubmitted(false);
                  setLastSubmittedReport(null);
                  setAsmtPage(0);
                }}
              >
                Trimestral
              </button>
              <button
                className={`chip ${asmtMode === 'final' ? 'active' : ''}`}
                onClick={() => {
                  setAsmtMode('final');
                  setAsmtAnswers({});
                  setAsmtSubmitted(false);
                  setLastSubmittedReport(null);
                  setAsmtPage(0);
                }}
              >
                Final 2027 (12q)
              </button>
            </div>

            <div className="row-gap">
              {(asmtMode === 'monthly' || asmtMode === 'quarterly' || asmtMode === 'final') && (
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 10px' }}
                  value={asmtForm}
                  onChange={(e) => {
                    setAsmtForm(e.target.value as 'A' | 'B');
                    setAsmtAnswers({});
                    setAsmtSubmitted(false);
                    setLastSubmittedReport(null);
                    setAsmtPage(0);
                  }}
                  title="Forma B usa questões alternativas inéditas reservadas exclusivamente para reteste"
                >
                  <option value="A">Forma A (Principal)</option>
                  <option value="B">Forma B (Reteste inédito)</option>
                </select>
              )}
              {asmtMode === 'monthly' && (
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 10px' }}
                  value={asmtPeriod}
                  onChange={(e) => {
                    setAsmtPeriod(Number(e.target.value));
                    setAsmtAnswers({});
                    setAsmtSubmitted(false);
                    setLastSubmittedReport(null);
                    setAsmtPage(0);
                  }}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>Mês {i + 1}</option>
                  ))}
                </select>
              )}
              {asmtMode === 'quarterly' && (
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 10px' }}
                  value={Math.min(4, asmtPeriod)}
                  onChange={(e) => {
                    setAsmtPeriod(Number(e.target.value));
                    setAsmtAnswers({});
                    setAsmtSubmitted(false);
                    setLastSubmittedReport(null);
                    setAsmtPage(0);
                  }}
                >
                  {[1, 2, 3, 4].map((q) => (
                    <option key={q} value={q}>{q}º Trimestre</option>
                  ))}
                </select>
              )}
              <button
                className="btn btn-soft btn-sm"
                onClick={() => {
                  setAsmtAnswers({});
                  setAsmtSubmitted(false);
                  setLastSubmittedReport(null);
                  setAsmtPage(0);
                  setAsmtSeed((s) => s + 1);
                }}
              >
                <RotateCcw size={13} /> Reiniciar e embaralhar
              </button>
            </div>
          </div>

          {alreadyTookExactForm && !asmtSubmitted && (
            <div className="callout-trap" style={{ margin: '0 0 12px', fontSize: 13 }}>
              <div className="row-between">
                <span>
                  Você já concluiu a <b>Forma {asmtForm}</b> deste período — repetir o mesmo formulário conta como revisão, não como questão inédita.
                </span>
                {asmtForm === 'A' && (
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      setAsmtForm('B');
                      setAsmtAnswers({});
                      setAsmtPage(0);
                    }}
                  >
                    Mudar para Forma B (Reteste inédito)
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="row-between" style={{ marginBottom: 14 }}>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', margin: 0 }}>
              Alternativas embaralhadas automaticamente. O gabarito aparece apenas ao finalizar.
            </p>
            {activeAsmtQuestions.length > ASMT_PAGE_SIZE && (() => {
              const totalPages = Math.ceil(activeAsmtQuestions.length / ASMT_PAGE_SIZE);
              const safePage = Math.min(asmtPage, totalPages - 1);
              return (
                <div className="row-gap" style={{ gap: 6 }}>
                  <button className="btn btn-soft btn-sm" disabled={safePage <= 0} onClick={() => setAsmtPage(safePage - 1)}>
                    Anterior
                  </button>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-muted)' }}>
                    Bloco {safePage + 1}/{totalPages}
                  </span>
                  <button className="btn btn-soft btn-sm" disabled={safePage >= totalPages - 1} onClick={() => setAsmtPage(safePage + 1)}>
                    Próximo
                  </button>
                </div>
              );
            })()}
          </div>

          {(() => {
            const totalPages = Math.max(1, Math.ceil(activeAsmtQuestions.length / ASMT_PAGE_SIZE));
            const safePage = Math.min(asmtPage, totalPages - 1);
            const sliceStart = asmtSubmitted ? 0 : safePage * ASMT_PAGE_SIZE;
            const sliceEnd = asmtSubmitted ? activeAsmtQuestions.length : sliceStart + ASMT_PAGE_SIZE;
            const visibleSlice = activeAsmtQuestions.slice(sliceStart, sliceEnd);
            return (
              <div className="flat-list">
                {visibleSlice.map((q, localIdx) => {
                  const qi = sliceStart + localIdx;
                  const picked = asmtAnswers[q.id];
                  return (
                    <div key={q.id} className="flat-list-row" style={{ padding: '16px 0' }}>
                      <div className="row-between" style={{ marginBottom: 6 }}>
                        <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 500 }}>
                          Questão {qi + 1} de {activeAsmtQuestions.length} · {q.level} · {q.area}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 15, whiteSpace: 'pre-wrap', marginBottom: 8 }}>{q.prompt}</div>
                      {q.shuffledOptions.map((opt, oi) => {
                        let cls = '';
                        if (asmtSubmitted) {
                          if (oi === q.shuffledCorrect) cls = 'correct';
                          else if (oi === picked) cls = 'wrong';
                        }
                        const selectedStyle = !asmtSubmitted && picked === oi
                          ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)', fontWeight: 600 }
                          : undefined;
                        return (
                          <button
                            key={oi}
                            className={`quiz-opt ${cls}`}
                            style={selectedStyle}
                            disabled={asmtSubmitted}
                            onClick={() => setAsmtAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                          >
                            {opt}
                          </button>
                        );
                      })}
                      {asmtSubmitted && (
                        <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink-soft)' }}>
                          <b>{picked === q.shuffledCorrect ? 'Correto:' : 'Explicação:'}</b> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}

          <div className="row-between" style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div className="row-gap">
              <span style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
                Respondidas: <b>{Object.keys(asmtAnswers).length} / {activeAsmtQuestions.length}</b>
              </span>
              {!asmtSubmitted && activeAsmtQuestions.length > ASMT_PAGE_SIZE && (() => {
                const totalPages = Math.ceil(activeAsmtQuestions.length / ASMT_PAGE_SIZE);
                const safePage = Math.min(asmtPage, totalPages - 1);
                return safePage < totalPages - 1 ? (
                  <button className="btn btn-soft btn-sm" onClick={() => setAsmtPage(safePage + 1)}>
                    Próximo bloco ({safePage + 2}/{totalPages}) <ArrowRight size={13} />
                  </button>
                ) : null;
              })()}
            </div>
            {!asmtSubmitted ? (
              <button
                className="btn btn-primary"
                disabled={Object.keys(asmtAnswers).length < activeAsmtQuestions.length}
                onClick={handleSubmitAssessment}
              >
                Finalizar e corrigir avaliação
              </button>
            ) : (
              <button
                className="btn btn-soft btn-sm"
                onClick={() => {
                  setAsmtAnswers({});
                  setAsmtSubmitted(false);
                  setLastSubmittedReport(null);
                  setAsmtSeed((s) => s + 1);
                }}
              >
                <RotateCcw size={13} /> Nova tentativa embaralhada
              </button>
            )}
          </div>

          {asmtSubmitted && lastSubmittedReport && (
            <div className="card-soft" style={{ marginTop: 16, borderColor: 'var(--brand)' }}>
              <div className="row-between" style={{ marginBottom: 10 }}>
                <div>
                  <span className="kpi-label" style={{ color: 'var(--brand)' }}>RELATÓRIO DA AVALIAÇÃO</span>
                  <h3 style={{ fontSize: 21, marginTop: 2 }}>
                    {lastSubmittedReport.title} · {lastSubmittedReport.score}/{lastSubmittedReport.total} ({lastSubmittedReport.pct}%)
                  </h3>
                </div>
                <div className="row-gap">
                  {lastSubmittedReport.isRetest && <span className="badge b-game">Reteste</span>}
                  <span className={`badge ${lastSubmittedReport.demonstratedLevel ? 'b-ok' : 'b-exam'}`}>
                    Demonstrado: {lastSubmittedReport.demonstratedLevel || 'Evidência insuficiente'}
                  </span>
                  <span className="badge b-text">
                    Consolidação: {lastSubmittedReport.consolidatingLevel || 'Base inicial'}
                  </span>
                  <span className="badge b-neutral">Próximo alvo: {lastSubmittedReport.recommendedNextLevel}</span>
                  {lastSubmittedReport.prevPct !== null && lastSubmittedReport.prevPct !== undefined && (
                    <span className="badge b-neutral">
                      Vs. anterior: {lastSubmittedReport.pct - lastSubmittedReport.prevPct >= 0 ? '+' : ''}
                      {lastSubmittedReport.pct - lastSubmittedReport.prevPct}%
                    </span>
                  )}
                </div>
              </div>
              <p style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 12 }}>{lastSubmittedReport.summary}</p>
              <div className="grid-even" style={{ marginBottom: 12 }}>
                {Object.entries(lastSubmittedReport.byCategory).map(([cat, vals]) => {
                  const catPct = vals.total ? Math.round((vals.correct / vals.total) * 100) : 0;
                  return (
                    <div key={cat} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 11px' }}>
                      <div className="row-between" style={{ fontSize: 12.5 }}>
                        <strong>{cat}</strong>
                        <span className={`badge ${catPct >= 75 ? 'b-ok' : catPct >= 50 ? 'b-game' : 'b-exam'}`}>
                          {vals.correct}/{vals.total} ({catPct}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              {lastSubmittedReport.weakItems.length > 0 && (
                <div style={{ fontSize: 13, color: 'var(--err)', marginBottom: 12 }}>
                  <b>Áreas prioritárias para reforço:</b> {lastSubmittedReport.weakItems.join(' · ')}
                </div>
              )}
              <div className="row-gap">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => onOpenWeekSession(lastSubmittedReport.suggestedWeek)}
                >
                  Ir para Semana {lastSubmittedReport.suggestedWeek} <ArrowRight size={14} />
                </button>
                <button
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    setPracticeMode('cumulative');
                    setQIdx(0);
                    setPickedOpt(null);
                    setSubView('exercises');
                  }}
                >
                  Praticar exercícios de reforço
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
