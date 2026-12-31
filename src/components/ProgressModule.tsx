import { useMemo, useState } from 'react';
import { Award, ArrowRight, CheckCircle2, TrendingUp, Activity, ShieldCheck, FileText, Clock, Trash2, Plus, Edit3, Compass, CalendarCheck2 } from 'lucide-react';
import type { AppState, AutonomyChallengeRecord, CefrLevel, MonthEval, SkillProgress, SkillStatus } from '../types';
import { AUTONOMY_CHALLENGES } from '../data/autonomyChallenges';
import { MONTHS, SESSIONS } from '../data/curriculum';
import { SKILL_TREE } from '../data/skills';
import { computeLexicalMetrics } from '../lib/activityLedger';
import { getUiCopy } from '../lib/i18n';
import { isoToSaoPauloDay, saoPauloTodayISO } from '../lib/timezone';
import { brDate, computeStudyStreak, shuffleOptionsWithAnswer } from '../lib/utils';
import { AnnualReportModal } from './AnnualReportModal';

interface Props {
  state: AppState;
  skillProgress: Record<string, SkillProgress>;
  onUpdateEval: (month: number, field: keyof MonthEval, val: string) => void;
  onUpdateActivityEvent?: (eventId: string, patch: { durationMin?: number; label?: string }) => void;
  onDeleteActivityEvent?: (eventId: string) => void;
  onAddManualStudyEvent?: (payload: { date?: string; durationMin: number; label: string; kind: 'manual_session' | 'immersion' }) => void;
  onRecordAutonomyChallenge?: (rec: Omit<AutonomyChallengeRecord, 'id' | 'at'>) => void;
  onOpenDiagnostic: () => void;
  onOpenMonthlyAssessment: (monthNum: number) => void;
  onOpenSkillPractice: (skillId: string) => void;
  onNotify?: (msg: string) => void;
}

type PeriodWindow = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

const WINDOW_DAYS: Record<Exclude<PeriodWindow, 'custom'>, { label: string; days: number }> = {
  today: { label: 'Hoje', days: 1 },
  week: { label: 'Semana (7d)', days: 7 },
  month: { label: 'Mês (30d)', days: 30 },
  quarter: { label: 'Trimestre (90d)', days: 90 },
  year: { label: 'Ano (365d)', days: 365 }
};

function isValidIsoDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function shiftIsoDay(day: string, offset: number): string {
  const parsed = new Date(`${day}T12:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + offset);
  return parsed.toISOString().slice(0, 10);
}

function validSaoPauloDay(iso: string): string | null {
  if (isValidIsoDay(iso)) return iso;
  if (!Number.isFinite(Date.parse(iso))) return null;
  const day = isoToSaoPauloDay(iso);
  return isValidIsoDay(day) ? day : null;
}

const SKILL_CELL_COLOR: Record<SkillStatus, string> = {
  not_started: 'var(--bg-elevated)',
  introduced: 'var(--blue-soft)',
  insufficient_evidence: 'var(--bg-elevated)',
  learning: 'var(--gold-soft)',
  consolidating: 'var(--brand-soft)',
  mastered: 'var(--ok-soft)',
  needs_review: 'var(--err-soft)'
};

const SKILL_BORDER_COLOR: Record<SkillStatus, string> = {
  not_started: 'var(--border)',
  introduced: 'var(--blue)',
  insufficient_evidence: 'var(--border-strong)',
  learning: 'var(--gold)',
  consolidating: 'var(--brand)',
  mastered: 'var(--ok)',
  needs_review: 'var(--err)'
};

const SKILL_STATUS_PT: Record<SkillStatus, string> = {
  not_started: 'Não iniciada',
  introduced: 'Introduzida',
  insufficient_evidence: 'Evidência insuficiente',
  learning: 'Em aprendizado',
  consolidating: 'Em consolidação',
  mastered: 'Dominada',
  needs_review: 'Precisa revisar'
};

export function ProgressModule({
  state,
  skillProgress,
  onUpdateEval,
  onUpdateActivityEvent,
  onDeleteActivityEvent,
  onAddManualStudyEvent,
  onRecordAutonomyChallenge,
  onOpenDiagnostic,
  onOpenMonthlyAssessment,
  onOpenSkillPractice,
  onNotify
}: Props) {
  const [period, setPeriod] = useState<PeriodWindow>('month');
  const [reportOpen, setReportOpen] = useState(false);
  const [activeChallengeId, setActiveChallengeId] = useState<string>(AUTONOMY_CHALLENGES[0].id);
  const [challengePick, setChallengePick] = useState<number | null>(null);
  const [challengeSelfRating, setChallengeSelfRating] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [challengeLookups, setChallengeLookups] = useState<string>('2');
  const [challengeMinutes, setChallengeMinutes] = useState<string>('20');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editMinStr, setEditMinStr] = useState('');
  const [editLabelStr, setEditLabelStr] = useState('');
  const [newLogMin, setNewLogMin] = useState('30');
  const [newLogLabel, setNewLogLabel] = useState('Estudo independente');
  const [newLogKind, setNewLogKind] = useState<'manual_session' | 'immersion'>('manual_session');
  const todayIso = saoPauloTodayISO();
  const uiCopy = useMemo(() => getUiCopy(state.settings.interfaceLang), [state.settings.interfaceLang]);
  const [newLogDate, setNewLogDate] = useState(todayIso);
  const [customStart, setCustomStart] = useState('2027-01-01');
  const [customEnd, setCustomEnd] = useState(todayIso);

  const visibleEvents = useMemo(
    () =>
      (state.activityEvents || [])
        .filter((ev) => !ev.deleted)
        .sort((a, b) => (b.startedAt || b.date).localeCompare(a.startedAt || a.date))
        .slice(0, 25),
    [state.activityEvents]
  );

  // ================= 1. ESFORÇO, 2. DESEMPENHO, 3. DOMÍNIO =================
  const periodLabel = period === 'custom'
    ? (isValidIsoDay(customStart) && isValidIsoDay(customEnd)
      ? `${brDate(customStart <= customEnd ? customStart : customEnd)}–${brDate(customStart <= customEnd ? customEnd : customStart)}`
      : 'Selecione um intervalo válido')
    : WINDOW_DAYS[period].label;

  const metrics = useMemo(() => {
    let cutoffCurrent: string | null;
    let cutoffEnd: string | null;
    let cutoffPrev: string | null;
    let cutoffPrevEnd: string | null;
    if (period === 'custom') {
      if (isValidIsoDay(customStart) && isValidIsoDay(customEnd)) {
        cutoffCurrent = customStart <= customEnd ? customStart : customEnd;
        cutoffEnd = customStart <= customEnd ? customEnd : customStart;
        const spanDays = Math.max(1, Math.round((Date.parse(`${cutoffEnd}T00:00:00Z`) - Date.parse(`${cutoffCurrent}T00:00:00Z`)) / 86400000) + 1);
        cutoffPrevEnd = shiftIsoDay(cutoffCurrent, -1);
        cutoffPrev = shiftIsoDay(cutoffPrevEnd, -(spanDays - 1));
      } else {
        cutoffCurrent = cutoffEnd = cutoffPrev = cutoffPrevEnd = null;
      }
    } else {
      const windowDays = WINDOW_DAYS[period].days;
      cutoffEnd = todayIso;
      cutoffCurrent = shiftIsoDay(todayIso, -(windowDays - 1));
      cutoffPrevEnd = shiftIsoDay(cutoffCurrent, -1);
      cutoffPrev = shiftIsoDay(cutoffPrevEnd, -(windowDays - 1));
    }
    const inDayRange = (day: string, start: string | null, end: string | null) =>
      isValidIsoDay(day) && !!start && !!end && day >= start && day <= end;

    // Seção 2 & 7: state.activity já preserva TODOS os dias (inclusive dias com eventos arquivados via archivedDailyByDate).
    // NUNCA somar rollup.archivedStudyMin / archivedImmersionMin / archivedReviews sobre state.activity (evita dupla contagem!).
    const rollup = state.historicalRollup;
    let totalStudyMin = 0;
    let totalImmersionMin = 0;
    let totalReviews = 0;
    let activeDays = 0;

    let periodStudyMin = 0;
    let periodTimedMin = 0;
    let periodManualMin = 0;
    let periodIndependentMin = 0;
    let periodPlannedMin = 0;
    let prevPeriodStudyMin = 0;
    let periodImmersionMin = 0;
    let periodReviews = 0;
    let periodActiveDays = 0;
    let periodWordsRead = 0;

    Object.entries(state.activity || {}).forEach(([day, a]) => {
      const sMin = a?.studyMin || 0;
      const tMin = a?.timedMin || 0;
      const mMin = a?.manualMin || 0;
      const indMin = a?.independentMin || 0;
      const pMin = a?.plannedMin || 0;
      const iMin = a?.immersionMin || 0;
      const rev = a?.reviews || 0;
      const wRead = a?.wordsRead || 0;
      totalStudyMin += sMin;
      totalImmersionMin += iMin;
      totalReviews += rev;
      const isDayActive = sMin > 0 || iMin > 0 || rev > 0 || (a?.exercisesDone || 0) > 0;
      if (isDayActive) activeDays++;

      if (inDayRange(day, cutoffCurrent, cutoffEnd)) {
        periodStudyMin += sMin;
        periodTimedMin += tMin;
        periodManualMin += mMin;
        periodIndependentMin += indMin;
        periodPlannedMin += pMin;
        periodImmersionMin += iMin;
        periodReviews += rev;
        periodWordsRead += wRead;
        if (isDayActive) periodActiveDays++;
      } else if (inDayRange(day, cutoffPrev, cutoffPrevEnd)) {
        prevPeriodStudyMin += sMin;
      }
    });

    const hoursTotal = Number(((totalStudyMin + totalImmersionMin) / 60).toFixed(1));
    const doneSessions = SESSIONS.filter((s) => state.done[s.id]).length;
    const periodDoneSessions = Object.values(state.sessionRecords || {}).filter((r) => {
      if (!state.done[r.sessionId] || !r.creditedDay) return false;
      return inDayRange(r.creditedDay, cutoffCurrent, cutoffEnd);
    }).length;
    const streak = computeStudyStreak(state.activity, state.settings.restDays, new Date(), state.pausePeriods || []);

    // Desempenho real no PERÍODO SELECIONADO (nunca exibe acumulado como se fosse do período!)
    const inPeriod = (iso: string) => {
      if (typeof iso !== 'string' || !cutoffCurrent || !cutoffEnd) return false;
      const day = validSaoPauloDay(iso);
      return !!day && inDayRange(day, cutoffCurrent, cutoffEnd);
    };

    const allActiveAttempts = state.exerciseAttempts || [];
    const periodAttempts = allActiveAttempts.filter((a) => inPeriod(a.at));
    const totalAttemptsAllTime = allActiveAttempts.length + (rollup?.archivedAttempts || 0);
    const periodAttemptsCount = periodAttempts.length;
    const periodCorrectAttempts = periodAttempts.filter((a) => a.correct && !a.revealedBeforeAnswer).length;
    const exerciseAccPct = periodAttemptsCount ? Math.round((periodCorrectAttempts / periodAttemptsCount) * 100) : null;
    const firstTryList = periodAttempts.filter((a) => a.firstAttempt);
    const firstTryPct = firstTryList.length
      ? Math.round((firstTryList.filter((a) => a.correct && !a.revealedBeforeAnswer).length / firstTryList.length) * 100)
      : null;
    const noHintPct = periodAttemptsCount
      ? Math.round((periodAttempts.filter((a) => !a.usedHint).length / periodAttemptsCount) * 100)
      : null;

    // Compreensão em leituras, legendas e escuta no período selecionado
    const periodReads = (state.readingHistory || []).filter((r) => inPeriod(r.at));
    const testedReadsPeriod = periodReads.filter((r) => r.comprehensionPct !== null);
    const avgReadComp = testedReadsPeriod.length
      ? Math.round(testedReadsPeriod.reduce((a, b) => a + (b.comprehensionPct || 0), 0) / testedReadsPeriod.length)
      : null;

    const testedReads = (state.readingHistory || []).filter((r) => r.comprehensionPct !== null);
    const verifiedReadsCount = testedReads.filter((r) => (r.comprehensionPct || 0) >= 75).length;

    const periodSubs = (state.subtitleHistory || []).filter((s) => inPeriod(s.at));
    const testedSubsPeriod = periodSubs.filter((s) => s.comprehensionPct !== null);
    const avgSubComp = testedSubsPeriod.length
      ? Math.round(testedSubsPeriod.reduce((a, b) => a + (b.comprehensionPct || 0), 0) / testedSubsPeriod.length)
      : null;

    const testedSubs = (state.subtitleHistory || []).filter((s) => s.comprehensionPct !== null);
    const periodAssessments = (state.assessments || []).filter((a) => inPeriod(a.at));
    const allListening = state.listeningHistory || [];
    const independentListeningCount = allListening.filter((l) => l.independentListening).length;
    const noAudioListeningCount = allListening.filter((l) => l.evidenceClassification === 'no_audio').length;
    const noTranslationAttempts = allActiveAttempts.filter((a) => a.questionId.startsWith('nt-q-'));
    const noTranslationIndependent = noTranslationAttempts.filter((a) => !a.usedTranslation);
    const noTranslationIndepPct = noTranslationIndependent.length
      ? Math.round((noTranslationIndependent.filter((a) => a.correct).length / noTranslationIndependent.length) * 100)
      : null;

    // Domínio real (habilidades + vocabulário + retenção)
    const skillVals = Object.values(skillProgress);
    const masteredSkills = skillVals.filter((p) => p.status === 'mastered').length;
    const consolidatingSkills = skillVals.filter((p) => p.status === 'consolidating').length;
    const needsReviewSkills = skillVals.filter((p) => p.status === 'needs_review').length;

    const lexMetrics = computeLexicalMetrics(state);
    const masteredCards = lexMetrics.masteredAnkiCards;
    const consolidatedVocab = lexMetrics.uniqueConsolidatedWords;

    const recentLogs = (state.reviewLogs || []).slice(0, 150);
    const retentionPct = recentLogs.length
      ? Math.round((recentLogs.filter((l) => l.rating >= 2).length / recentLogs.length) * 100)
      : null;

    const resolvedErrors = Object.values(state.errorNotebook || {}).filter((e) => e.resolved).length;
    const openErrors = Object.values(state.errorNotebook || {}).filter((e) => !e.resolved).length;

    // Estimativa receptiva HONESTA baseada em evidências comprovadas (nunca classifica C1 só por marcar datas!)
    const latestAssessment = state.assessments?.[0] || null;
    const latestPlacement = state.placementHistory?.[0] || state.placement || null;
    const initialPlacement =
      state.placementHistory?.length
        ? state.placementHistory[state.placementHistory.length - 1]
        : state.placement || null;

    let estimatedLevel: CefrLevel = 'A1';
    let levelEvidenceNote = 'Base inicial — realize o Diagnóstico ou pratique exercícios para coletar evidências.';

    const b2C1SkillsMastered = SKILL_TREE.filter(
      (sk) => (sk.level === 'B2' || sk.level === 'C1') && skillProgress[sk.id]?.status === 'mastered'
    ).length;
    const c1SkillsMastered = SKILL_TREE.filter(
      (sk) => sk.level === 'C1' && skillProgress[sk.id]?.status === 'mastered'
    ).length;

    if (
      c1SkillsMastered >= 4 &&
      consolidatedVocab >= 1200 &&
      state.bestWpm >= 170 &&
      (latestAssessment?.estimatedLevel === 'C1' || latestPlacement?.level === 'C1')
    ) {
      estimatedLevel = 'C1';
      levelEvidenceNote = 'Evidência combinada em habilidades C1, vocabulário consolidado, avaliação e WPM validado.';
    } else if (
      (b2C1SkillsMastered >= 4 && consolidatedVocab >= 600 && (avgReadComp === null || avgReadComp >= 75)) ||
      latestAssessment?.estimatedLevel === 'B2' ||
      latestAssessment?.estimatedLevel === 'C1' ||
      latestPlacement?.level === 'B2' ||
      latestPlacement?.level === 'C1'
    ) {
      estimatedLevel = 'B2';
      levelEvidenceNote = 'Evidência de leitura autônoma e interpretação intermediária-avançada.';
    } else if (
      masteredSkills + consolidatingSkills >= 8 ||
      latestAssessment?.estimatedLevel === 'B1' ||
      latestPlacement?.level === 'B1'
    ) {
      estimatedLevel = 'B1';
      levelEvidenceNote = 'Base intermediária comprovada em exercícios/avaliação.';
    } else if (
      masteredSkills + consolidatingSkills >= 3 ||
      latestAssessment?.estimatedLevel === 'A2' ||
      latestPlacement?.level === 'A2'
    ) {
      estimatedLevel = 'A2';
      levelEvidenceNote = 'Fundamentos A2 em consolidação.';
    }

    // Conquistas discretas baseadas em aprendizado comprovado (sem punir descanso)
    const completedGames = (state.immersionLog || []).filter((i) => i.category === 'Jogo' && (i.shelf === 'completed' || i.minutesLogged >= 60)).length;
    const completedSeries = (state.immersionLog || []).filter((i) => (i.category === 'Série' || i.category === 'Filme') && (i.shelf === 'completed' || i.minutesLogged >= 60)).length;
    const advancedReads = testedReads.filter((r) => (r.level === 'B2' || r.level === 'C1') && (r.comprehensionPct || 0) >= 75).length;

    const achievements = [
      { id: 'a1', title: 'Primeira semana concluída', sub: `${Math.min(doneSessions, 6)}/6 sessões`, unlocked: doneSessions >= 6 },
      { id: 'a2', title: 'Diagnóstico realizado', sub: latestPlacement ? `Nível ${latestPlacement.level}` : 'Pendente', unlocked: !!latestPlacement },
      { id: 'a3', title: '100 revisões FSRS', sub: `${totalReviews}/100 rev.`, unlocked: totalReviews >= 100 },
      { id: 'a4', title: '3 textos compreendidos (75%+)', sub: `${verifiedReadsCount}/3 textos`, unlocked: verifiedReadsCount >= 3 },
      { id: 'a5', title: '5 erros superados', sub: `${resolvedErrors}/5 erros`, unlocked: resolvedErrors >= 5 },
      { id: 'a6', title: '5 habilidades consolidadas', sub: `${masteredSkills + consolidatingSkills}/5`, unlocked: masteredSkills + consolidatingSkills >= 5 },
      { id: 'a7', title: 'Primeiro texto B2/C1 validado', sub: `${advancedReads}/1 texto`, unlocked: advancedReads >= 1 },
      { id: 'a8', title: 'Jogo acompanhado em inglês', sub: `${completedGames}/1 jogo`, unlocked: completedGames >= 1 },
      { id: 'a9', title: 'Filme/Série acompanhado em EN', sub: `${completedSeries}/1 título`, unlocked: completedSeries >= 1 },
      { id: 'a10', title: 'Legendas B1+ validadas', sub: `${state.bestWpm || 0}/140 WPM`, unlocked: state.bestWpm >= 140 }
    ];

    const levelOrder: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const estIdx = levelOrder.indexOf(estimatedLevel);
    const consolidatingLevel: CefrLevel =
      latestAssessment?.consolidatingLevel ||
      latestPlacement?.consolidatingLevel ||
      estimatedLevel;
    const recommendedNextLevel: CefrLevel =
      latestAssessment?.recommendedNextLevel ||
      latestPlacement?.recommendedNextLevel ||
      levelOrder[Math.min(levelOrder.length - 1, estIdx + 1)];

    // Grupo 4: Autonomia real + Retrospectiva Semanal Automática (Seções 32, 35, 36)
    const autonomyRecords = state.autonomyChallenges || [];
    const latestAutonomyById = new Map<string, (typeof autonomyRecords)[number]>();
    for (const rec of autonomyRecords) {
      if (!latestAutonomyById.has(rec.challengeId)) {
        latestAutonomyById.set(rec.challengeId, rec);
      }
    }
    const passedAutonomy = Array.from(latestAutonomyById.values()).filter((c) => c.passed).length;
    const autonomousReads = testedReads.filter((r) => (r.comprehensionPct || 0) >= 75 && r.lookupsCount <= 2 && !r.usedTranslationSupport).length;
    const autonomousSubs = testedSubs.filter((s) => (s.comprehensionPct || 0) >= 75 && s.passNumber === 3 && !s.usedTranslationSupport).length;

    const cutoff7d = shiftIsoDay(todayIso, -6);
    const cutoff7dPrevEnd = shiftIsoDay(cutoff7d, -1);
    const cutoff14d = shiftIsoDay(cutoff7dPrevEnd, -6);
    let weekStudyMin = 0;
    let prevWeekStudyMin = 0;
    let weekImmersionMin = 0;
    let weekReviews = 0;
    let weekWordsRead = 0;
    Object.entries(state.activity || {}).forEach(([day, a]) => {
      if (inDayRange(day, cutoff7d, todayIso)) {
        weekStudyMin += a?.studyMin || 0;
        weekImmersionMin += a?.immersionMin || 0;
        weekReviews += a?.reviews || 0;
        weekWordsRead += a?.wordsRead || 0;
      } else if (inDayRange(day, cutoff14d, cutoff7dPrevEnd)) {
        prevWeekStudyMin += a?.studyMin || 0;
      }
    });
    const weekAttempts = allActiveAttempts.filter((a) => {
      if (typeof a.at !== 'string') return false;
      const day = validSaoPauloDay(a.at);
      return !!day && inDayRange(day, cutoff7d, todayIso);
    });
    const weekAccPct = weekAttempts.length
      ? Math.round((weekAttempts.filter((a) => a.correct && !a.revealedBeforeAnswer).length / weekAttempts.length) * 100)
      : null;

    return {
      totalStudyMin,
      totalImmersionMin,
      totalReviews,
      activeDays,
      periodStudyMin,
      periodTimedMin,
      periodManualMin,
      periodIndependentMin,
      periodPlannedMin,
      periodActiveDays,
      periodDoneSessions,
      periodWordsRead,
      prevPeriodStudyMin,
      periodImmersionMin,
      periodReviews,
      hoursTotal,
      doneSessions,
      streak,
      totalAttemptsAllTime,
      periodAttemptsCount,
      periodAssessmentsCount: periodAssessments.length,
      exerciseAccPct,
      firstTryPct,
      noHintPct,
      avgReadComp,
      avgSubComp,
      independentListeningCount,
      noAudioListeningCount,
      noTranslationIndepCount: noTranslationIndependent.length,
      noTranslationIndepPct,
      masteredSkills,
      consolidatingSkills,
      needsReviewSkills,
      masteredCards,
      consolidatedVocab,
      lexMetrics,
      retentionPct,
      resolvedErrors,
      openErrors,
      estimatedLevel,
      consolidatingLevel,
      recommendedNextLevel,
      levelEvidenceNote,
      latestAssessment,
      latestPlacement,
      initialPlacement,
      achievements,
      autonomyRecords,
      passedAutonomy,
      autonomousReads,
      autonomousSubs,
      weeklyRetro: {
        weekStudyMin,
        prevWeekStudyMin,
        weekImmersionMin,
        weekReviews,
        weekWordsRead,
        weekAttemptsCount: weekAttempts.length,
        weekAccPct
      }
    };
  }, [state, skillProgress, period, todayIso, customStart, customEnd]);

  // Mapa de calor dos últimos 364 dias (America/Sao_Paulo)
  const heatmapCols = useMemo(() => {
    const todayUtc = new Date(`${todayIso}T12:00:00Z`);
    const start = new Date(todayUtc);
    start.setUTCDate(start.getUTCDate() - 363);
    const cols: { date: string; level: number; tip: string }[][] = [];
    let curCol: { date: string; level: number; tip: string }[] = [];

    for (let i = 0; i < 364; i++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const act = state.activity[iso];
      const totalMin = (act?.studyMin || 0) + (act?.immersionMin || 0) + (act?.reviews || 0) * 0.5;
      const lvl = totalMin >= 90 ? 4 : totalMin >= 55 ? 3 : totalMin >= 20 ? 2 : totalMin > 0 ? 1 : 0;
      const tip = `${brDate(iso)}: ${act?.studyMin || 0}m estudo · ${act?.immersionMin || 0}m imersão · ${act?.reviews || 0} revisões`;
      curCol.push({ date: iso, level: lvl, tip });
      if (curCol.length === 7) {
        cols.push(curCol);
        curCol = [];
      }
    }
    if (curCol.length) cols.push(curCol);
    return cols;
  }, [state.activity, todayIso]);

  // Gráfico SVG dos 12 meses
  const W = 780, H = 220, padL = 42, padR = 18, padT = 20, padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xFor = (i: number) => padL + (i / 11) * plotW;
  const yFor = (pct: number) => padT + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH;

  const readPts: { x: number; y: number }[] = [];
  const practicalPts: { x: number; y: number }[] = [];
  MONTHS.forEach((mo, idx) => {
    const ev = state.evals[mo.m] || {};
    if (ev.read !== undefined && ev.read !== '') {
      readPts.push({ x: xFor(idx), y: yFor(Number(ev.read)) });
    }
    const subs = [ev.game, ev.movie, ev.gram].filter((v) => v !== undefined && v !== '').map(Number);
    if (subs.length) {
      const avg = (subs.reduce((a, b) => a + b, 0) / subs.length) * 20;
      practicalPts.push({ x: xFor(idx), y: yFor(avg) });
    }
  });
  const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const deltaStudy = metrics.periodStudyMin - metrics.prevPeriodStudyMin;

      return (
        <div>
          <div className="page-intro">
        <div>
          <span className="page-kicker">Evolução</span>
          <h1 className="page-title">{uiCopy.progressTitle}</h1>
          <p className="page-desc">{uiCopy.progressDesc}</p>
        </div>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          {(Object.keys(WINDOW_DAYS) as Exclude<PeriodWindow, 'custom'>[]).map((w) => (
            <button
              key={w}
              className={`chip ${period === w ? 'active' : ''}`}
              onClick={() => setPeriod(w)}
            >
              {WINDOW_DAYS[w].label}
            </button>
          ))}
          <button
            className={`chip ${period === 'custom' ? 'active' : ''}`}
            onClick={() => setPeriod('custom')}
          >
            Personalizado
          </button>
          {period === 'custom' && (
            <div className="row-gap" style={{ gap: 6 }}>
              <input type="date" className="input" style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }} value={customStart} onChange={(e) => setCustomStart(e.target.value)} aria-label="Data inicial" />
              <input type="date" className="input" style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }} value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} aria-label="Data final" />
            </div>
          )}
        </div>
      </div>

      {/* RESUMO HONESTO DO NÍVEL RECEPTIVO */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', fontWeight: 500 }}>Estimativa receptiva atual</div>
            <h2 style={{ fontSize: 28, marginTop: 2 }}>Nível {metrics.estimatedLevel}</h2>
            <div className="meta-line" style={{ marginTop: 6, marginBottom: 6 }}>
              <span style={{ color: 'var(--ok)', fontWeight: 600 }}>Demonstrado: {metrics.estimatedLevel}</span>
              <span className="meta-sep">·</span>
              <span>Em consolidação: {metrics.consolidatingLevel}</span>
              <span className="meta-sep">·</span>
              <span>Próximo alvo: {metrics.recommendedNextLevel}</span>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>{metrics.levelEvidenceNote}</p>
          </div>
          <div className="row-gap">
            <button className="btn btn-soft btn-sm" onClick={() => setReportOpen(true)}>
              <FileText size={14} /> Relatório 2027
            </button>
            <button className="btn btn-primary btn-sm" onClick={onOpenDiagnostic}>
              <Award size={14} /> Diagnóstico e Avaliações <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {metrics.initialPlacement && (
          <div className="card-soft" style={{ marginTop: 10 }}>
            <div className="row-between" style={{ fontSize: 13.5 }}>
              <span>
                <b>Diagnóstico inicial:</b> Nível {metrics.initialPlacement.level} ({metrics.initialPlacement.score}/{metrics.initialPlacement.total}) em {brDate(metrics.initialPlacement.at.slice(0, 10))}
              </span>
              {metrics.latestPlacement && metrics.latestPlacement.at !== metrics.initialPlacement.at && (
                <span className="badge b-ok">
                  Mais recente: Nível {metrics.latestPlacement.level} ({metrics.latestPlacement.score}/{metrics.latestPlacement.total})
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ==================== GRUPO 1: ESFORÇO ==================== */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="row-gap">
            <Activity size={17} color="var(--brand)" />
            <h3 style={{ fontSize: 19 }}>Esforço ({periodLabel})</h3>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Vs. período anterior: <b>{deltaStudy >= 0 ? `+${deltaStudy}` : deltaStudy} min</b>
          </span>
        </div>
        <div className="metric-strip">
          <div className="metric-cell">
            <div className="kpi-label">Estudo real ({periodLabel})</div>
            <div className="kpi-val">{metrics.periodStudyMin} min</div>
            <div className="kpi-sub">
              Cronom.: {metrics.periodTimedMin}m · Manual: {metrics.periodManualMin}m · Indep.: {metrics.periodIndependentMin}m · Prev.: {metrics.periodPlannedMin}m
            </div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Imersão ({periodLabel})</div>
            <div className="kpi-val">{metrics.periodImmersionMin} min</div>
            <div className="kpi-sub">Acumulado geral: {metrics.hoursTotal}h</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Dias ativos ({periodLabel})</div>
            <div className="kpi-val">{metrics.periodActiveDays}</div>
            <div className="kpi-sub">{metrics.periodDoneSessions} sessão(ões) no período · {metrics.doneSessions}/313 no ano · seq. {metrics.streak.current}d</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Revisões Anki ({periodLabel})</div>
            <div className="kpi-val">{metrics.periodReviews}</div>
            <div className="kpi-sub">Acumulado: {metrics.totalReviews} revisões</div>
          </div>
        </div>
      </div>

      {/* ==================== GRUPO 2: DESEMPENHO (NO PERÍODO SELECIONADO) ==================== */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="row-gap">
            <TrendingUp size={17} color="var(--brand)" />
            <h3 style={{ fontSize: 19 }}>Desempenho ({periodLabel})</h3>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            {metrics.periodAttemptsCount} no período · {metrics.totalAttemptsAllTime} acumulado(s)
          </span>
        </div>
        <div className="metric-strip">
          <div className="metric-cell">
            <div className="kpi-label">Precisão ({periodLabel})</div>
            <div className="kpi-val">{metrics.exerciseAccPct !== null ? `${metrics.exerciseAccPct}%` : '—'}</div>
            <div className="kpi-sub">
              1ª tentativa: {metrics.firstTryPct !== null ? `${metrics.firstTryPct}%` : '—'} · sem dica: {metrics.noHintPct !== null ? `${metrics.noHintPct}%` : '—'}
            </div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Leitura ({periodLabel})</div>
            <div className="kpi-val">{metrics.avgReadComp !== null ? `${metrics.avgReadComp}%` : '—'}</div>
            <div className="kpi-sub">
              {metrics.periodWordsRead.toLocaleString('pt-BR')} palavras no período · recorde WPM: {state.bestReadingWpm || '—'}
            </div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Legendas ({periodLabel})</div>
            <div className="kpi-val">{metrics.avgSubComp !== null ? `${metrics.avgSubComp}%` : '—'}</div>
            <div className="kpi-sub">Recorde WPM validado: {state.bestWpm ? `${state.bestWpm} WPM` : '—'}</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Avaliações ({periodLabel})</div>
            <div className="kpi-val">{metrics.periodAssessmentsCount}</div>
            <div className="kpi-sub">
              {metrics.latestAssessment
                ? `Última: ${metrics.latestAssessment.pct}% (${metrics.latestAssessment.estimatedLevel || 'Evidência insuf.'}) · Total: ${state.assessments?.length || 0}`
                : 'Nenhuma realizada ainda'}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== GRUPO 3: DOMÍNIO (ACUMULADO ATUAL) ==================== */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="row-gap">
            <ShieldCheck size={17} color="var(--ok)" />
            <h3 style={{ fontSize: 19 }}>Domínio comprovado (acumulado)</h3>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--ok)', fontWeight: 600 }}>
            {metrics.masteredSkills} dominadas · {metrics.consolidatingSkills} em consolidação
          </span>
        </div>
        <div className="metric-strip" style={{ marginBottom: 18 }}>
          <div className="metric-cell">
            <div className="kpi-label">Habilidades dominadas</div>
            <div className="kpi-val">{metrics.masteredSkills}/{SKILL_TREE.length}</div>
            <div className="kpi-sub">≥85% em ≥3 inéditas e ≥2 dias</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Precisam revisão</div>
            <div className="kpi-val" style={{ color: metrics.needsReviewSkills > 0 ? 'var(--err)' : 'var(--ok)' }}>
              {metrics.needsReviewSkills}
            </div>
            <div className="kpi-sub">{metrics.openErrors} erro(s) em aberto · {metrics.resolvedErrors} superado(s)</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Vocabulário consolidado</div>
            <div className="kpi-val">{metrics.consolidatedVocab.toLocaleString('pt-BR')}</div>
            <div className="kpi-sub">
              {metrics.lexMetrics.knownSensesCount} sentido(s) · {metrics.masteredCards} Anki · meta {state.settings.vocabGoal.toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Retenção FSRS</div>
            <div className="kpi-val">{metrics.retentionPct !== null ? `${metrics.retentionPct}%` : '—'}</div>
            <div className="kpi-sub">Alvo FSRS: ~90%</div>
          </div>
        </div>

        {/* MATRIZ DE DOMÍNIO POR ASSUNTO (48 HABILIDADES A1→C1) */}
        <div>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <strong style={{ fontSize: 14 }}>Matriz de Domínio (48 habilidades · clique para praticar)</strong>
            <div className="row-gap" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
              <span><b style={{ color: 'var(--ok)' }}>●</b> Dominada</span>
              <span><b style={{ color: 'var(--brand)' }}>●</b> Consolidação</span>
              <span><b style={{ color: 'var(--gold)' }}>●</b> Aprendendo</span>
              <span><b style={{ color: 'var(--err)' }}>●</b> Revisar</span>
            </div>
          </div>
          {(['A1', 'A2', 'B1', 'B2', 'C1'] as CefrLevel[]).map((lv) => {
            const list = SKILL_TREE.filter((s) => s.level === lv);
            return (
              <div key={lv} style={{ marginBottom: 10 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 5 }}>
                  NÍVEL {lv} ({list.filter((s) => skillProgress[s.id]?.status === 'mastered').length}/{list.length})
                </div>
                <div className="mastery-matrix-row">
                  {list.map((sk) => {
                    const st = skillProgress[sk.id]?.status || 'not_started';
                    const acc = skillProgress[sk.id]?.accuracyPct || 0;
                    return (
                      <button
                        key={sk.id}
                        className="mastery-cell"
                        style={{
                          background: SKILL_CELL_COLOR[st],
                          borderColor: SKILL_BORDER_COLOR[st]
                        }}
                        onClick={() => onOpenSkillPractice(sk.id)}
                        title={`${sk.name} · ${SKILL_STATUS_PT[st]} · ${acc}%`}
                      >
                        <span>{sk.name}</span>
                        {skillProgress[sk.id]?.attempts > 0 && (
                          <small style={{ fontFamily: 'var(--font-mono)', opacity: 0.8 }}>{acc}%</small>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ==================== GRUPO 4: AUTONOMIA & DESAFIOS MENSAIS ==================== */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="row-gap">
            <Compass size={17} color="var(--brand)" />
            <h3 style={{ fontSize: 19 }}>Autonomia e transferência real</h3>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--ok)', fontWeight: 600 }}>
            {metrics.passedAutonomy}/{AUTONOMY_CHALLENGES.length} desafios validados
          </span>
        </div>

        <div className="metric-strip" style={{ marginBottom: 18 }}>
          <div className="metric-cell">
            <div className="kpi-label">Desafios de autonomia</div>
            <div className="kpi-val">{metrics.passedAutonomy}/{AUTONOMY_CHALLENGES.length}</div>
            <div className="kpi-sub">Teste objetivo + autoavaliação</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Escuta independente</div>
            <div className="kpi-val">{metrics.independentListeningCount}</div>
            <div className="kpi-sub">
              Áudio completo sem texto{metrics.noAudioListeningCount > 0 ? ` · ${metrics.noAudioListeningCount} sem áudio` : ''}
            </div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Sem Tradução (EN direto)</div>
            <div className="kpi-val">{metrics.noTranslationIndepPct !== null ? `${metrics.noTranslationIndepPct}%` : '—'}</div>
            <div className="kpi-sub">
              {metrics.noTranslationIndepCount} tentativa(s) sem apoio PT · {metrics.autonomousReads} leitura(s) · {metrics.autonomousSubs} legenda(s)
            </div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">História contínua</div>
            <div className="kpi-val">
              {Object.values(state.storyProgress || {}).filter((s) => s.completed).length}/12
            </div>
            <div className="kpi-sub">Capítulos concluídos</div>
          </div>
        </div>

        {/* DESAFIOS MENSAIS INTERATIVOS */}
        {(() => {
          const activeCh = AUTONOMY_CHALLENGES.find((c) => c.id === activeChallengeId) || AUTONOMY_CHALLENGES[0];
          const chShuffled = shuffleOptionsWithAnswer(
            activeCh.objectiveCheckQuestion.options,
            activeCh.objectiveCheckQuestion.correctIndex,
            activeCh.id
          );
          const alreadyDone = (state.autonomyChallenges || []).find((r) => r.challengeId === activeCh.id);
          return (
            <div className="card-soft" style={{ background: 'var(--surface)' }}>
              <div className="row-between" style={{ marginBottom: 10 }}>
                <strong style={{ fontSize: 14.5 }}>Desafio Mensal de Autonomia</strong>
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 9px', fontSize: 12.5 }}
                  value={activeChallengeId}
                  onChange={(e) => {
                    setActiveChallengeId(e.target.value);
                    setChallengePick(null);
                  }}
                >
                  {AUTONOMY_CHALLENGES.map((c) => (
                    <option key={c.id} value={c.id}>
                      Mês {c.month} ({c.level}) · {c.title.split('·')[1]?.trim() || c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{activeCh.title}</div>
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 6 }}>{activeCh.taskPt}</p>
              <div style={{ fontSize: 12.5, color: 'var(--gold)', marginBottom: 10 }}>
                <b>Regra de autonomia:</b> {activeCh.noTranslationRule}
              </div>

              <div className="quiz-q" style={{ marginTop: 0, marginBottom: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 6 }}>
                  Verificação objetiva: {activeCh.objectiveCheckQuestion.prompt}
                </div>
                {chShuffled.options.map((opt, oi) => {
                  let cls = '';
                  if (challengePick !== null) {
                    if (oi === chShuffled.correctIndex) cls = 'correct';
                    else if (oi === challengePick) cls = 'wrong';
                  }
                  return (
                    <button
                      key={oi}
                      className={`quiz-opt ${cls}`}
                      disabled={challengePick !== null}
                      onClick={() => setChallengePick(oi)}
                    >
                      {opt}
                    </button>
                  );
                })}
                {challengePick !== null && (
                  <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 6 }}>
                    <b>{challengePick === chShuffled.correctIndex ? 'Validação objetiva aprovada:' : 'Explicação:'}</b>{' '}
                    {activeCh.objectiveCheckQuestion.explanation}
                  </div>
                )}
              </div>

              <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                <div className="row-gap" style={{ fontSize: 12.5 }}>
                  <label>
                    Clareza (1–5):
                    <select
                      className="select"
                      style={{ width: 'auto', marginLeft: 5, padding: '3px 7px' }}
                      value={challengeSelfRating}
                      onChange={(e) => setChallengeSelfRating(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                    >
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </label>
                  <label>
                    Consultas:
                    <input type="number" min={0} max={50} className="input" style={{ width: 64, marginLeft: 5, padding: '3px 7px' }} value={challengeLookups} onChange={(e) => setChallengeLookups(e.target.value)} />
                  </label>
                  <label>
                    Min:
                    <input type="number" min={1} max={240} className="input" style={{ width: 68, marginLeft: 5, padding: '3px 7px' }} value={challengeMinutes} onChange={(e) => setChallengeMinutes(e.target.value)} />
                  </label>
                </div>
                {onRecordAutonomyChallenge && (
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={challengePick === null}
                    onClick={() => {
                      const passed = challengePick === chShuffled.correctIndex;
                      onRecordAutonomyChallenge({
                        challengeId: activeCh.id,
                        month: activeCh.month,
                        perceivedDifficulty: challengeSelfRating,
                        objectiveScorePct: passed ? 100 : 0,
                        selfAssessmentPct: challengeSelfRating * 20,
                        lookupsCount: Math.max(0, Number(challengeLookups) || 0),
                        supportUsed: Number(challengeLookups) === 0 ? 'none' : 'en_only',
                        durationMin: Math.max(1, Number(challengeMinutes) || 15),
                        passed
                      });
                    }}
                  >
                    {alreadyDone ? 'Atualizar registro do desafio' : 'Registrar resultado do desafio'}
                  </button>
                )}
              </div>
              {alreadyDone && (
                <div style={{ fontSize: 12, color: 'var(--ok)', marginTop: 6 }}>
                  Último registro: objetivo {alreadyDone.passed ? 'aprovado (100%)' : 'pendente'} · autoavaliação {alreadyDone.selfAssessmentPct}% · {alreadyDone.lookupsCount} consulta(s).
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* RETROSPECTIVA SEMANAL */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: 19, display: 'flex', alignItems: 'center', gap: 7 }}>
            <CalendarCheck2 size={16} color="var(--brand)" /> Retrospectiva dos últimos 7 dias
          </h3>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Vs. semana anterior: <b>{metrics.weeklyRetro.weekStudyMin - metrics.weeklyRetro.prevWeekStudyMin >= 0 ? '+' : ''}
            {metrics.weeklyRetro.weekStudyMin - metrics.weeklyRetro.prevWeekStudyMin} min</b>
          </span>
        </div>
        <div className="metric-strip">
          <div className="metric-cell">
            <div className="kpi-label">Estudo e imersão</div>
            <div className="kpi-val">{metrics.weeklyRetro.weekStudyMin + metrics.weeklyRetro.weekImmersionMin}m</div>
            <div className="kpi-sub">{metrics.weeklyRetro.weekStudyMin}m estudo · {metrics.weeklyRetro.weekImmersionMin}m imersão</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Revisões e leitura</div>
            <div className="kpi-val">{metrics.weeklyRetro.weekReviews}</div>
            <div className="kpi-sub">{metrics.weeklyRetro.weekWordsRead.toLocaleString('pt-BR')} palavras lidas</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Precisão semanal</div>
            <div className="kpi-val">{metrics.weeklyRetro.weekAccPct !== null ? `${metrics.weeklyRetro.weekAccPct}%` : '—'}</div>
            <div className="kpi-sub">{metrics.weeklyRetro.weekAttemptsCount} questão(ões)</div>
          </div>
          <div className="metric-cell">
            <div className="kpi-label">Próximo foco</div>
            <div className="kpi-val" style={{ fontSize: 17 }}>
              {metrics.openErrors > 0 ? `${metrics.openErrors} erro(s)` : metrics.needsReviewSkills > 0 ? `${metrics.needsReviewSkills} revisão(ões)` : 'Ritmo em dia'}
            </div>
            <div className="kpi-sub">
              {metrics.openErrors > 0 ? 'Revisar Caderno de Erros' : 'Seguir Trilha 2027'}
            </div>
          </div>
        </div>
      </div>

      {/* CONQUISTAS BASEADAS EM APRENDIZADO COMPROVADO */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: 19 }}>Conquistas</h3>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            {metrics.achievements.filter((m) => m.unlocked).length} de {metrics.achievements.length} desbloqueadas
          </span>
        </div>
        <div className="milestone-grid">
          {metrics.achievements.map((ms) => (
            <div key={ms.id} className={`milestone-card ${ms.unlocked ? 'unlocked' : ''}`}>
              <div className="row-between" style={{ marginBottom: 4 }}>
                <strong style={{ fontSize: 13.5 }}>{ms.title}</strong>
                {ms.unlocked ? <CheckCircle2 size={15} color="var(--ok)" /> : <Award size={14} color="var(--ink-muted)" />}
              </div>
              <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: ms.unlocked ? 'var(--ok)' : 'var(--ink-muted)' }}>
                {ms.sub}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HISTÓRICO EDITÁVEL DE SESSÕES E ATIVIDADES */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: 19, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Clock size={16} color="var(--brand)" /> Histórico Editável de Atividades
          </h3>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{visibleEvents.length} registro(s) recente(s)</span>
        </div>

        {onAddManualStudyEvent && (
          <div className="card-soft" style={{ marginBottom: 12 }}>
            <strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>Registrar atividade manual ou estudo independente</strong>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <input
                type="date"
                className="input"
                style={{ width: 'auto' }}
                value={newLogDate}
                onChange={(e) => setNewLogDate(e.target.value)}
              />
              <select
                className="select"
                style={{ width: 'auto' }}
                value={newLogKind}
                onChange={(e) => setNewLogKind(e.target.value as 'manual_session' | 'immersion')}
              >
                <option value="manual_session">Estudo informado manualmente</option>
                <option value="immersion">Imersão externa</option>
              </select>
              <input
                type="number"
                min={1}
                max={480}
                className="input"
                style={{ width: 92 }}
                value={newLogMin}
                onChange={(e) => setNewLogMin(e.target.value)}
                placeholder="Min"
              />
              <input
                className="input"
                style={{ flex: '1 1 200px' }}
                value={newLogLabel}
                onChange={(e) => setNewLogLabel(e.target.value)}
                placeholder="Ex: Leitura de documentação Python"
              />
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  const mins = Math.max(1, Number(newLogMin) || 0);
                  onAddManualStudyEvent({
                    date: newLogDate || todayIso,
                    durationMin: mins,
                    label: newLogLabel.trim() || 'Estudo registrado',
                    kind: newLogKind
                  });
                }}
              >
                <Plus size={14} /> Adicionar
              </button>
            </div>
          </div>
        )}

        {visibleEvents.length === 0 ? (
          <div className="card-soft" style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
            Ainda não há eventos detalhados registrados. Use o cronômetro em Hoje, leia textos ou adicione um registro manual acima.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {visibleEvents.map((ev) => {
              const isEditing = editingEventId === ev.id;
              const mins = Math.max(1, ev.durationMin || Math.round(ev.durationSec / 60));
              const kindBadge =
                ev.kind === 'timed_stage' ? 'Cronometrado' :
                ev.kind === 'manual_session' ? 'Manual' :
                ev.kind === 'independent_reading' ? 'Leitura' :
                ev.kind === 'independent_subtitle' ? 'Legendas' :
                ev.kind === 'immersion' ? 'Imersão' :
                ev.kind === 'anki_review' ? 'Anki' :
                'Prática';
              return (
                <div key={ev.id} className="card-soft" style={{ padding: '9px 12px' }}>
                  {isEditing ? (
                    <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                      <input
                        className="input"
                        style={{ flex: '1 1 180px' }}
                        value={editLabelStr}
                        onChange={(e) => setEditLabelStr(e.target.value)}
                      />
                      <input
                        type="number"
                        min={1}
                        max={480}
                        className="input"
                        style={{ width: 90 }}
                        value={editMinStr}
                        onChange={(e) => setEditMinStr(e.target.value)}
                      />
                      <button
                        className="btn btn-ok btn-sm"
                        onClick={() => {
                          onUpdateActivityEvent?.(ev.id, {
                            durationMin: Math.max(1, Number(editMinStr) || 1),
                            label: editLabelStr.trim() || ev.label || 'Atividade'
                          });
                          setEditingEventId(null);
                        }}
                      >
                        Salvar
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingEventId(null)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="row-between">
                      <div className="row-gap">
                        <span className="badge b-neutral">{brDate(ev.date)}</span>
                        <span className="badge b-text">{kindBadge}</span>
                        <strong style={{ fontSize: 13.5 }}>{ev.label || 'Atividade registrada'}</strong>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--brand-ink)', fontWeight: 700 }}>
                          {mins} min
                        </span>
                      </div>
                      <div className="row-gap">
                        {onUpdateActivityEvent && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              setEditingEventId(ev.id);
                              setEditMinStr(String(mins));
                              setEditLabelStr(ev.label || '');
                            }}
                            title="Editar duração ou descrição"
                          >
                            <Edit3 size={13} />
                          </button>
                        )}
                        {onDeleteActivityEvent && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => onDeleteActivityEvent(ev.id)}
                            title="Remover registro"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MAPA DE CALOR ANUAL */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <h3>Mapa de Calor de Estudos (Últimos 12 meses)</h3>
          <div className="row-gap" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            <span>Menos</span>
            <span className="hm-cell" />
            <span className="hm-cell hm-1" />
            <span className="hm-cell hm-2" />
            <span className="hm-cell hm-3" />
            <span className="hm-cell hm-4" />
            <span>Mais (90m+)</span>
          </div>
        </div>
        <div className="heatmap">
          {heatmapCols.map((col, ci) => (
            <div key={ci} className="hm-col">
              {col.map((cell) => (
                <div key={cell.date} className={`hm-cell ${cell.level ? `hm-${cell.level}` : ''}`} title={cell.tip} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* GRÁFICO DE CHECK-UPS */}
      <div className="card">
        <h3>Curva dos 12 Check-ups Mensais (2027)</h3>
        <div className="row-gap" style={{ fontSize: 12.5, color: 'var(--ink-soft)', margin: '6px 0 8px' }}>
          <span><b style={{ color: 'var(--brand)' }}>●</b> Leitura (%)</span>
          <span><b style={{ color: 'var(--accent)' }}>●</b> Média Jogos + Legendas + Gramática (%)</span>
          <span><b>---</b> 60% (revisão) e 85% (consolidação)</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W, height: 'auto', display: 'block' }}>
            {[0, 25, 50, 60, 85, 100].map((v) => {
              const y = yFor(v);
              const special = v === 60 || v === 85;
              return (
                <g key={v}>
                  <line
                    x1={padL} y1={y} x2={W - padR} y2={y}
                    stroke={special ? 'var(--brand)' : 'var(--border)'}
                    strokeDasharray={special ? '4 4' : undefined}
                    opacity={special ? 0.55 : 0.8}
                  />
                  <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
                    {v}%
                  </text>
                </g>
              );
            })}
            {MONTHS.map((mo, i) => (
              <text key={mo.m} x={xFor(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--ink-soft)" fontFamily="var(--font-mono)">
                {mo.short}
              </text>
            ))}
            {readPts.length > 1 && (
              <polyline fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={poly(readPts)} />
            )}
            {readPts.map((p, i) => (
              <circle key={`r${i}`} cx={p.x} cy={p.y} r="4.5" fill="var(--brand)" stroke="var(--surface)" strokeWidth="2" />
            ))}
            {practicalPts.length > 1 && (
              <polyline fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={poly(practicalPts)} />
            )}
            {practicalPts.map((p, i) => (
              <circle key={`p${i}`} cx={p.x} cy={p.y} r="4.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />
            ))}
            {!readPts.length && !practicalPts.length && (
              <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="13" fill="var(--ink-muted)">
                Preencha seu primeiro Check-up abaixo para desenhar a curva de 2027.
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* 12 CHECK-UPS MENSAIS (PRESERVA NOTAS EXISTENTES) */}
      <div className="grid-even">
        {MONTHS.map((mo) => {
          const ev = state.evals[mo.m] || {};
          const ms = SESSIONS.filter((s) => s.m === mo.m);
          const done = ms.filter((s) => state.done[s.id]).length;
          return (
            <div key={mo.m} className="card" style={{ marginBottom: 0 }}>
              <div className="row-between" style={{ marginBottom: 10 }}>
                <div>
                  <h3 style={{ fontSize: 20 }}>{mo.name}</h3>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    Check-up {brDate(mo.exam)} · {mo.level}
                  </div>
                </div>
                <div className="row-gap">
                  <span className="badge b-neutral">{done}/{ms.length}</span>
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => onOpenMonthlyAssessment(mo.m)}
                    title={`Abrir avaliação estruturada de 4 áreas do mês ${mo.m}`}
                  >
                    Prova Mês {mo.m} <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)' }}>
                  Leitura (%)
                  <input className="input" style={{ marginTop: 3, padding: '7px 9px' }} type="number" min={0} max={100} value={ev.read || ''} onChange={(e) => onUpdateEval(mo.m, 'read', e.target.value)} />
                </label>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)' }}>
                  Jogos / 5
                  <input className="input" style={{ marginTop: 3, padding: '7px 9px' }} type="number" min={0} max={5} step={0.5} value={ev.game || ''} onChange={(e) => onUpdateEval(mo.m, 'game', e.target.value)} />
                </label>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)' }}>
                  Legendas / 5
                  <input className="input" style={{ marginTop: 3, padding: '7px 9px' }} type="number" min={0} max={5} step={0.5} value={ev.movie || ''} onChange={(e) => onUpdateEval(mo.m, 'movie', e.target.value)} />
                </label>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)' }}>
                  Gramática / 5
                  <input className="input" style={{ marginTop: 3, padding: '7px 9px' }} type="number" min={0} max={5} step={0.5} value={ev.gram || ''} onChange={(e) => onUpdateEval(mo.m, 'gram', e.target.value)} />
                </label>
              </div>

              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)', display: 'block' }}>
                O que travou / próximo foco:
                <textarea className="textarea" rows={2} style={{ marginTop: 4, fontSize: 13.5 }} value={ev.note || ''} onChange={(e) => onUpdateEval(mo.m, 'note', e.target.value)} />
              </label>
            </div>
          );
        })}
      </div>

      <AnnualReportModal
        open={reportOpen}
        state={state}
        skillProgress={skillProgress}
        onClose={() => setReportOpen(false)}
        onNotify={onNotify}
      />
    </div>
  );
}
