import { useMemo, useState } from 'react';
import { Award, ArrowRight, CheckCircle2, TrendingUp, Activity, ShieldCheck, FileText } from 'lucide-react';
import type { AppState, CefrLevel, MonthEval, SkillProgress, SkillStatus } from '../types';
import { MONTHS, SESSIONS } from '../data/curriculum';
import { SKILL_TREE } from '../data/skills';
import { isCardMastered } from '../lib/fsrs';
import { saoPauloTodayISO } from '../lib/timezone';
import { brDate, computeStudyStreak, pad } from '../lib/utils';
import { AnnualReportModal } from './AnnualReportModal';

interface Props {
  state: AppState;
  skillProgress: Record<string, SkillProgress>;
  onUpdateEval: (month: number, field: keyof MonthEval, val: string) => void;
  onOpenDiagnostic: () => void;
  onOpenMonthlyAssessment: (monthNum: number) => void;
  onOpenSkillPractice: (skillId: string) => void;
  onNotify?: (msg: string) => void;
}

type PeriodWindow = 'week' | 'month' | 'quarter' | 'year';

const WINDOW_DAYS: Record<PeriodWindow, { label: string; days: number }> = {
  week: { label: 'Semana (7d)', days: 7 },
  month: { label: 'Mês (30d)', days: 30 },
  quarter: { label: 'Trimestre (90d)', days: 90 },
  year: { label: 'Ano (365d)', days: 365 }
};

const SKILL_CELL_COLOR: Record<SkillStatus, string> = {
  not_started: 'var(--bg-elevated)',
  introduced: 'var(--blue-soft)',
  learning: 'var(--gold-soft)',
  consolidating: 'var(--brand-soft)',
  mastered: 'var(--ok-soft)',
  needs_review: 'var(--err-soft)'
};

const SKILL_BORDER_COLOR: Record<SkillStatus, string> = {
  not_started: 'var(--border)',
  introduced: 'var(--blue)',
  learning: 'var(--gold)',
  consolidating: 'var(--brand)',
  mastered: 'var(--ok)',
  needs_review: 'var(--err)'
};

const SKILL_STATUS_PT: Record<SkillStatus, string> = {
  not_started: 'Não iniciada',
  introduced: 'Introduzida',
  learning: 'Em aprendizado',
  consolidating: 'Em consolidação',
  mastered: 'Dominada',
  needs_review: 'Precisa revisar'
};

export function ProgressModule({
  state,
  skillProgress,
  onUpdateEval,
  onOpenDiagnostic,
  onOpenMonthlyAssessment,
  onOpenSkillPractice,
  onNotify
}: Props) {
  const [period, setPeriod] = useState<PeriodWindow>('month');
  const [reportOpen, setReportOpen] = useState(false);
  const todayIso = saoPauloTodayISO();

  // ================= 1. ESFORÇO, 2. DESEMPENHO, 3. DOMÍNIO =================
  const metrics = useMemo(() => {
    const windowDays = WINDOW_DAYS[period].days;
    const todayDate = new Date(`${todayIso}T12:00:00-03:00`);
    const cutoffCurrent = new Date(todayDate.getTime() - windowDays * 86400000);
    const cutoffPrev = new Date(todayDate.getTime() - windowDays * 2 * 86400000);

    let totalStudyMin = 0;
    let totalPlannedMin = 0;
    let totalImmersionMin = 0;
    let totalReviews = 0;
    let activeDays = 0;

    let periodStudyMin = 0;
    let prevPeriodStudyMin = 0;
    let periodImmersionMin = 0;
    let periodReviews = 0;

    Object.entries(state.activity || {}).forEach(([day, a]) => {
      const sMin = a?.studyMin || 0;
      const pMin = a?.plannedMin || 0;
      const iMin = a?.immersionMin || 0;
      const rev = a?.reviews || 0;
      totalStudyMin += sMin;
      totalPlannedMin += pMin;
      totalImmersionMin += iMin;
      totalReviews += rev;
      if (sMin > 0 || iMin > 0 || rev > 0 || (a?.exercisesDone || 0) > 0) activeDays++;

      const dt = new Date(`${day}T12:00:00-03:00`);
      if (dt >= cutoffCurrent && dt <= todayDate) {
        periodStudyMin += sMin;
        periodImmersionMin += iMin;
        periodReviews += rev;
      } else if (dt >= cutoffPrev && dt < cutoffCurrent) {
        prevPeriodStudyMin += sMin;
      }
    });

    const hoursTotal = Number(((totalStudyMin + totalImmersionMin) / 60).toFixed(1));
    const doneSessions = SESSIONS.filter((s) => state.done[s.id]).length;
    const streak = computeStudyStreak(state.activity, state.settings.restDays);

    // Desempenho real em exercícios
    const attempts = state.exerciseAttempts || [];
    const totalAttempts = attempts.length;
    const correctAttempts = attempts.filter((a) => a.correct && !a.revealedBeforeAnswer).length;
    const exerciseAccPct = totalAttempts ? Math.round((correctAttempts / totalAttempts) * 100) : null;
    const firstTryList = attempts.filter((a) => a.firstAttempt);
    const firstTryPct = firstTryList.length
      ? Math.round((firstTryList.filter((a) => a.correct && !a.revealedBeforeAnswer).length / firstTryList.length) * 100)
      : null;
    const noHintPct = totalAttempts
      ? Math.round((attempts.filter((a) => !a.usedHint).length / totalAttempts) * 100)
      : null;

    // Compreensão em leituras e legendas
    const testedReads = (state.readingHistory || []).filter((r) => r.comprehensionPct !== null);
    const avgReadComp = testedReads.length
      ? Math.round(testedReads.reduce((a, b) => a + (b.comprehensionPct || 0), 0) / testedReads.length)
      : null;
    const verifiedReadsCount = testedReads.filter((r) => (r.comprehensionPct || 0) >= 75).length;

    const testedSubs = (state.subtitleHistory || []).filter((s) => s.comprehensionPct !== null);
    const avgSubComp = testedSubs.length
      ? Math.round(testedSubs.reduce((a, b) => a + (b.comprehensionPct || 0), 0) / testedSubs.length)
      : null;

    // Domínio real (habilidades + vocabulário + retenção)
    const skillVals = Object.values(skillProgress);
    const masteredSkills = skillVals.filter((p) => p.status === 'mastered').length;
    const consolidatingSkills = skillVals.filter((p) => p.status === 'consolidating').length;
    const needsReviewSkills = skillVals.filter((p) => p.status === 'needs_review').length;

    const masteredCards = state.cards.filter(isCardMastered).length;
    const lexiconConsolidated = Object.values(state.lexicon || {}).filter(
      (e) => e.status === 'familiar' || e.status === 'consolidated'
    ).length;
    const consolidatedVocab = Math.max(lexiconConsolidated, (state.knownWords || []).length) + masteredCards;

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

    return {
      totalStudyMin,
      totalPlannedMin,
      totalImmersionMin,
      totalReviews,
      activeDays,
      periodStudyMin,
      prevPeriodStudyMin,
      periodImmersionMin,
      periodReviews,
      hoursTotal,
      doneSessions,
      streak,
      totalAttempts,
      exerciseAccPct,
      firstTryPct,
      noHintPct,
      avgReadComp,
      avgSubComp,
      masteredSkills,
      consolidatingSkills,
      needsReviewSkills,
      masteredCards,
      consolidatedVocab,
      retentionPct,
      resolvedErrors,
      openErrors,
      estimatedLevel,
      levelEvidenceNote,
      latestAssessment,
      latestPlacement,
      initialPlacement,
      achievements
    };
  }, [state, skillProgress, period, todayIso]);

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
          <span className="page-kicker">EVOLUÇÃO REAL · ESFORÇO, DESEMPENHO E DOMÍNIO</span>
          <h1 className="page-title">Painel de Evolução</h1>
          <p className="page-desc">
            Indicadores baseados em tempo real, acertos na primeira tentativa, compreensão validada e domínio comprovado — sem inflar seu nível automaticamente.
          </p>
        </div>
        <div className="row-gap">
          {(Object.keys(WINDOW_DAYS) as PeriodWindow[]).map((w) => (
            <button
              key={w}
              className={`chip ${period === w ? 'active' : ''}`}
              onClick={() => setPeriod(w)}
            >
              {WINDOW_DAYS[w].label}
            </button>
          ))}
        </div>
      </div>

      {/* RESUMO HONESTO DO NÍVEL RECEPTIVO */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>ESTIMATIVA RECEPTIVA ATUAL (HEURÍSTICA PEDAGÓGICA)</span>
            <h2 style={{ fontSize: 28, marginTop: 4 }}>Nível {metrics.estimatedLevel}</h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>{metrics.levelEvidenceNote}</p>
          </div>
          <div className="row-gap">
            <button className="btn btn-soft btn-sm" onClick={() => setReportOpen(true)}>
              <FileText size={14} /> Relatório Comparativo 2027
            </button>
            <button className="btn btn-primary btn-sm" onClick={onOpenDiagnostic}>
              <Award size={14} /> Abrir Diagnóstico &amp; Avaliações <ArrowRight size={13} />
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
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <Activity size={17} color="var(--brand)" />
            <h3 style={{ fontSize: 19 }}>1. Esforço ({WINDOW_DAYS[period].label})</h3>
          </div>
          <span className="badge b-neutral">
            Comparado ao período anterior: {deltaStudy >= 0 ? `+${deltaStudy}` : deltaStudy} min
          </span>
        </div>
        <div className="topbar-metrics" style={{ marginBottom: 0 }}>
          <div className="card-soft">
            <div className="kpi-label">Estudo Real (Período)</div>
            <div className="kpi-val">{metrics.periodStudyMin} min</div>
            <div className="kpi-sub">Total ano: {metrics.totalStudyMin}m (previsto: {metrics.totalPlannedMin}m)</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Imersão Externa</div>
            <div className="kpi-val">{metrics.periodImmersionMin} min</div>
            <div className="kpi-sub">Total geral: {metrics.hoursTotal}h somadas</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Sessões &amp; Dias Ativos</div>
            <div className="kpi-val">{metrics.doneSessions}/313</div>
            <div className="kpi-sub">{metrics.activeDays} dias ativos · seq. {metrics.streak.current}d (rec. {metrics.streak.longest}d)</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Revisões FSRS</div>
            <div className="kpi-val">{metrics.periodReviews}</div>
            <div className="kpi-sub">Total acumulado: {metrics.totalReviews} revisões</div>
          </div>
        </div>
      </div>

      {/* ==================== GRUPO 2: DESEMPENHO ==================== */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <TrendingUp size={17} color="var(--brand)" />
            <h3 style={{ fontSize: 19 }}>2. Desempenho</h3>
          </div>
          <span className="badge b-neutral">{metrics.totalAttempts} tentativas registradas</span>
        </div>
        <div className="topbar-metrics" style={{ marginBottom: 0 }}>
          <div className="card-soft">
            <div className="kpi-label">Precisão em Exercícios</div>
            <div className="kpi-val">{metrics.exerciseAccPct !== null ? `${metrics.exerciseAccPct}%` : '—'}</div>
            <div className="kpi-sub">
              1ª tentativa: {metrics.firstTryPct !== null ? `${metrics.firstTryPct}%` : '—'} · sem dica: {metrics.noHintPct !== null ? `${metrics.noHintPct}%` : '—'}
            </div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Compreensão Textual</div>
            <div className="kpi-val">{metrics.avgReadComp !== null ? `${metrics.avgReadComp}%` : '—'}</div>
            <div className="kpi-sub">
              {state.wordsReadTotal.toLocaleString('pt-BR')} palavras · WPM validado: {state.bestReadingWpm || '—'}
            </div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Legendas &amp; Diálogos</div>
            <div className="kpi-val">{metrics.avgSubComp !== null ? `${metrics.avgSubComp}%` : '—'}</div>
            <div className="kpi-sub">WPM validado (75%+): {state.bestWpm ? `${state.bestWpm} WPM` : '—'}</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Avaliações Mensais/Trim.</div>
            <div className="kpi-val">{state.assessments?.length || 0}</div>
            <div className="kpi-sub">
              {metrics.latestAssessment ? `Última: ${metrics.latestAssessment.pct}% (${metrics.latestAssessment.estimatedLevel})` : 'Nenhuma realizada ainda'}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== GRUPO 3: DOMÍNIO ==================== */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <ShieldCheck size={17} color="var(--ok)" />
            <h3 style={{ fontSize: 19 }}>3. Domínio Comprovado</h3>
          </div>
          <span className="badge b-ok">
            {metrics.masteredSkills} dominadas · {metrics.consolidatingSkills} em consolidação
          </span>
        </div>
        <div className="topbar-metrics" style={{ marginBottom: 16 }}>
          <div className="card-soft">
            <div className="kpi-label">Habilidades Dominadas</div>
            <div className="kpi-val">{metrics.masteredSkills}/{SKILL_TREE.length}</div>
            <div className="kpi-sub">Exige ≥85% em ≥3 inéditas e ≥2 dias</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Precisam Revisão</div>
            <div className="kpi-val" style={{ color: metrics.needsReviewSkills > 0 ? 'var(--err)' : 'var(--ok)' }}>
              {metrics.needsReviewSkills}
            </div>
            <div className="kpi-sub">{metrics.openErrors} erro(s) em aberto · {metrics.resolvedErrors} superado(s)</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Vocabulário Consolidado</div>
            <div className="kpi-val">{metrics.consolidatedVocab.toLocaleString('pt-BR')}</div>
            <div className="kpi-sub">{metrics.masteredCards} Anki (14d+) · meta: {state.settings.vocabGoal.toLocaleString('pt-BR')}</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Retenção Real FSRS</div>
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

      {/* CONQUISTAS BASEADAS EM APRENDIZADO COMPROVADO */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>MARCOS DE APRENDIZADO COMPROVADO</span>
            <h3 style={{ fontSize: 19, marginTop: 2 }}>Conquistas</h3>
          </div>
          <span className="badge b-neutral">
            {metrics.achievements.filter((m) => m.unlocked).length} / {metrics.achievements.length} desbloqueadas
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
              <div className="row-between" style={{ marginBottom: 8 }}>
                <div>
                  <span className="kpi-label" style={{ color: 'var(--brand)' }}>
                    {pad(mo.m)} · CHECK-UP {brDate(mo.exam)} · {mo.level}
                  </span>
                  <h3 style={{ fontSize: 20 }}>{mo.name}</h3>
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
