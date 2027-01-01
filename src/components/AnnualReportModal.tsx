import { useEffect, useMemo, useState } from 'react';
import { X, Download, ShieldCheck, CheckCircle2, FileText, TrendingUp, AlertCircle } from 'lucide-react';
import type { AppState, CefrLevel, SkillProgress } from '../types';
import { SESSIONS } from '../data/curriculum';
import { SKILL_TREE } from '../data/skills';
import { computeLexicalMetrics } from '../lib/activityLedger';
import { isoToSaoPauloDay, saoPauloTodayISO } from '../lib/timezone';
import { brDate, computeStudyStreak, downloadTextFile, plural } from '../lib/utils';

interface Props {
  open: boolean;
  state: AppState;
  skillProgress: Record<string, SkillProgress>;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

interface CategoryDeltaRow {
  category: string;
  initialPct: number | null;
  initialLabel: string;
  latestPct: number | null;
  latestLabel: string;
  deltaPp: number | null;
}

export function AnnualReportModal({ open, state, skillProgress, onClose, onNotify }: Props) {
  const [exportedFeedback, setExportedFeedback] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      if (document.querySelectorAll('.modal-backdrop').length <= 1) {
        document.body.style.overflow = '';
      }
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const report = useMemo(() => {
    const history = state.placementHistory || [];
    const initialPlacement = history.length > 0 ? history[history.length - 1] : state.placement || null;
    const latestPlacement = history.length > 0 ? history[0] : state.placement || null;
    const latestAssessment = state.assessments?.[0] || null;

    // Define o ponto de comparação mais recente (diagnóstico mais novo ou avaliação estruturada mais recente)
    let latestSnapshot: {
      sourceLabel: string;
      level: CefrLevel | null;
      score: number;
      total: number;
      pct: number;
      at: string;
      byCategory?: Record<string, { correct: number; total: number }>;
    } | null = null;

    const placementIsNewerThanInitial =
      !!latestPlacement && (!initialPlacement || latestPlacement.at !== initialPlacement.at);

    const getAsmtLabel = (kind: string) =>
      kind === 'final'
        ? 'Avaliação Final Anual'
        : kind === 'quarterly'
          ? 'Avaliação Trimestral'
          : kind === 'monthly'
            ? 'Avaliação Mensal'
            : 'Avaliação Diagnóstica';

    if (latestAssessment && placementIsNewerThanInitial && latestPlacement) {
      if (latestAssessment.at >= latestPlacement.at) {
        latestSnapshot = {
          sourceLabel: getAsmtLabel(latestAssessment.kind),
          level: latestAssessment.estimatedLevel,
          score: latestAssessment.score,
          total: latestAssessment.total,
          pct: latestAssessment.pct,
          at: latestAssessment.at,
          byCategory: latestAssessment.byCategory
        };
      } else {
        latestSnapshot = {
          sourceLabel: 'Diagnóstico Mais Recente',
          level: latestPlacement.level,
          score: latestPlacement.score,
          total: latestPlacement.total,
          pct: latestPlacement.total ? Math.round((latestPlacement.score / latestPlacement.total) * 100) : 0,
          at: latestPlacement.at,
          byCategory: latestPlacement.byCategory
        };
      }
    } else if (latestAssessment) {
      latestSnapshot = {
        sourceLabel: getAsmtLabel(latestAssessment.kind),
        level: latestAssessment.estimatedLevel,
        score: latestAssessment.score,
        total: latestAssessment.total,
        pct: latestAssessment.pct,
        at: latestAssessment.at,
        byCategory: latestAssessment.byCategory
      };
    } else if (placementIsNewerThanInitial && latestPlacement) {
      latestSnapshot = {
        sourceLabel: 'Diagnóstico Mais Recente',
        level: latestPlacement.level,
        score: latestPlacement.score,
        total: latestPlacement.total,
        pct: latestPlacement.total ? Math.round((latestPlacement.score / latestPlacement.total) * 100) : 0,
        at: latestPlacement.at,
        byCategory: latestPlacement.byCategory
      };
    }

    // Deltas por categoria entre Diagnóstico Inicial e mais recente
    const categoryKeys = new Set<string>();
    if (initialPlacement?.byCategory) {
      Object.keys(initialPlacement.byCategory).forEach((k) => categoryKeys.add(k));
    }
    if (latestSnapshot?.byCategory) {
      Object.keys(latestSnapshot.byCategory).forEach((k) => categoryKeys.add(k));
    }

    const categoryDeltas: CategoryDeltaRow[] = Array.from(categoryKeys).map((cat) => {
      const initCat = initialPlacement?.byCategory?.[cat];
      const latCat = latestSnapshot?.byCategory?.[cat];
      const initialPct = initCat && initCat.total > 0 ? Math.round((initCat.correct / initCat.total) * 100) : null;
      const latestPct = latCat && latCat.total > 0 ? Math.round((latCat.correct / latCat.total) * 100) : null;
      return {
        category: cat,
        initialPct,
        initialLabel: initCat ? `${initCat.correct}/${initCat.total} (${initialPct}%)` : '—',
        latestPct,
        latestLabel: latCat ? `${latCat.correct}/${latCat.total} (${latestPct}%)` : '—',
        deltaPp: initialPct !== null && latestPct !== null ? latestPct - initialPct : null
      };
    });

    // Esforço anual de 2027 (e acumulado separado quando houver atividade fora de 2027 — sem dupla contagem com historicalRollup!)
    const doneSessions = SESSIONS.filter((s) => state.done[s.id]).length;
    const sessionsPct = Math.round((doneSessions / SESSIONS.length) * 100);

    let totalStudyMin2027 = 0;
    let totalPlannedMin2027 = 0;
    let totalImmersionMin2027 = 0;
    let totalReviews2027 = 0;
    let activeDays2027 = 0;
    let wordsRead2027 = 0;

    let totalStudyMinAll = 0;
    let totalPlannedMinAll = 0;
    let totalImmersionMinAll = 0;
    let totalReviewsAll = 0;
    let activeDaysAll = 0;

    Object.entries(state.activity || {}).forEach(([day, a]) => {
      const sMin = a?.studyMin || 0;
      const pMin = a?.plannedMin || 0;
      const iMin = a?.immersionMin || 0;
      const rev = a?.reviews || 0;
      const wRead = a?.wordsRead || 0;
      const isAct = sMin > 0 || iMin > 0 || rev > 0 || (a?.exercisesDone || 0) > 0;

      totalStudyMinAll += sMin;
      totalPlannedMinAll += pMin;
      totalImmersionMinAll += iMin;
      totalReviewsAll += rev;
      if (isAct) activeDaysAll++;

      if (day.startsWith('2027-')) {
        totalStudyMin2027 += sMin;
        totalPlannedMin2027 += pMin;
        totalImmersionMin2027 += iMin;
        totalReviews2027 += rev;
        wordsRead2027 += wRead;
        if (isAct) activeDays2027++;
      }
    });

    // Se ainda estamos em pré-2027 (sem atividade 2027), apresenta explicitamente o acumulado de preparação
    const has2027Activity = activeDays2027 > 0;
    const studyHours = Number(((has2027Activity ? totalStudyMin2027 : totalStudyMinAll) / 60).toFixed(1));
    const plannedHours = Number(((has2027Activity ? totalPlannedMin2027 : totalPlannedMinAll) / 60).toFixed(1));
    const immersionHours = Number(((has2027Activity ? totalImmersionMin2027 : totalImmersionMinAll) / 60).toFixed(1));
    const totalReviews = has2027Activity ? totalReviews2027 : totalReviewsAll;
    const activeDays = has2027Activity ? activeDays2027 : activeDaysAll;
    const wordsReadDisplay = has2027Activity ? wordsRead2027 : state.wordsReadTotal || 0;
    const periodScopeLabel = has2027Activity ? 'Ano letivo 2027' : 'Acumulado (pré-2027 / preparação)';
    const streak = computeStudyStreak(state.activity, state.settings.restDays, new Date(), state.pausePeriods || []);

    // Evolução receptiva por nível A1..C1
    const levelBreakdown = LEVELS.map((lv) => {
      const skills = SKILL_TREE.filter((sk) => sk.level === lv);
      const mastered = skills.filter((sk) => skillProgress[sk.id]?.status === 'mastered').length;
      const consolidating = skills.filter((sk) => skillProgress[sk.id]?.status === 'consolidating').length;
      const needsReview = skills.filter((sk) => skillProgress[sk.id]?.status === 'needs_review').length;
      return {
        level: lv,
        total: skills.length,
        mastered,
        consolidating,
        needsReview,
        advancedPct: skills.length ? Math.round(((mastered + consolidating) / skills.length) * 100) : 0
      };
    });

    const totalMasteredSkills = levelBreakdown.reduce((sum, r) => sum + r.mastered, 0);
    const totalConsolidatingSkills = levelBreakdown.reduce((sum, r) => sum + r.consolidating, 0);

    const lexMetrics = computeLexicalMetrics(state);
    const masteredCards = lexMetrics.masteredAnkiCards;
    const consolidatedVocab = lexMetrics.uniqueConsolidatedWords;

    const bestReadingWpm = state.bestReadingWpm || 0;
    const bestSubtitleWpm = state.bestWpm || 0;

    const errorsList = Object.values(state.errorNotebook || {});
    const resolvedErrors = errorsList.filter((e) => e.resolved).length;
    const openErrors = errorsList.filter((e) => !e.resolved).length;

    return {
      initialPlacement,
      latestSnapshot,
      categoryDeltas,
      doneSessions,
      sessionsTotal: SESSIONS.length,
      sessionsPct,
      studyHours,
      plannedHours,
      immersionHours,
      totalReviews,
      wordsReadTotal: wordsReadDisplay,
      periodScopeLabel,
      activeDays,
      streak,
      levelBreakdown,
      totalMasteredSkills,
      totalConsolidatingSkills,
      totalSkills: SKILL_TREE.length,
      masteredCards,
      consolidatedVocab,
      vocabGoal: state.settings.vocabGoal,
      bestReadingWpm,
      bestSubtitleWpm,
      resolvedErrors,
      openErrors
    };
  }, [state, skillProgress]);

  if (!open) return null;

  const buildMarkdownReport = (): string => {
    const todayIso = saoPauloTodayISO();
    const lines: string[] = [
      '# Relatório Comparativo de Encerramento — Inglês 2027',
      '',
      `- **Data de geração:** ${brDate(todayIso)}/${todayIso.slice(0, 4)}`,
      `- **Objetivo do plano:** Leitura, Compreensão e Imersão (A1 → C1)`,
      '',
      '## 1. Diagnóstico Inicial vs. Avaliação Mais Recente',
      ''
    ];

    if (report.initialPlacement) {
      const initPct = report.initialPlacement.total
        ? Math.round((report.initialPlacement.score / report.initialPlacement.total) * 100)
        : 0;
      lines.push(
        `- **Diagnóstico Inicial:** Nível **${report.initialPlacement.level}** — ${report.initialPlacement.score}/${report.initialPlacement.total} (${initPct}%) em ${brDate(isoToSaoPauloDay(report.initialPlacement.at))}`
      );
    } else {
      lines.push('- **Diagnóstico Inicial:** Ainda não realizado.');
    }

    if (report.latestSnapshot) {
      lines.push(
        `- **${report.latestSnapshot.sourceLabel}:** ${report.latestSnapshot.level ? `Nível **${report.latestSnapshot.level}**` : '**Evidência insuficiente**'} — ${report.latestSnapshot.score}/${report.latestSnapshot.total} (${report.latestSnapshot.pct}%) em ${brDate(isoToSaoPauloDay(report.latestSnapshot.at))}`
      );
    } else {
      lines.push('- **Comparativo Mais Recente:** Realize um novo diagnóstico ou uma avaliação mensal/trimestral para calcular a evolução.');
    }

    if (report.categoryDeltas.length > 0) {
      lines.push('', '### Evolução por Categoria', '', '| Categoria | Inicial | Mais Recente | Variação |', '| --- | --- | --- | --- |');
      for (const row of report.categoryDeltas) {
        const deltaStr =
          row.deltaPp === null ? '—' : row.deltaPp > 0 ? `+${row.deltaPp} pp` : `${row.deltaPp} pp`;
        lines.push(`| ${row.category} | ${row.initialLabel} | ${row.latestLabel} | ${deltaStr} |`);
      }
    }

    lines.push(
      '',
      '## 2. Esforço (' + report.periodScopeLabel + ')',
      '',
      `- **Sessões concluídas:** ${report.doneSessions}/${report.sessionsTotal} (${report.sessionsPct}%)`,
      `- **Horas reais estudadas vs. previstas:** ${report.studyHours}h reais / ${report.plannedHours}h previstas`,
      `- **Horas de imersão externa:** ${report.immersionHours}h`,
      `- **Revisões FSRS concluídas:** ${report.totalReviews}`,
      `- **Palavras lidas acumuladas:** ${report.wordsReadTotal.toLocaleString('pt-BR')}`,
      `- **Dias ativos / maior sequência:** ${report.activeDays} dias ativos · recorde de ${report.streak.longest} dias`,
      '',
      '## 3. Evolução Receptiva (Domínio Comprovado)',
      '',
      `- **Habilidades dominadas:** ${report.totalMasteredSkills}/${report.totalSkills} (${report.totalConsolidatingSkills} em consolidação)`,
      `- **Vocabulário consolidado:** ${report.consolidatedVocab.toLocaleString('pt-BR')} (meta: ${report.vocabGoal.toLocaleString('pt-BR')} · Anki dominados 14d+: ${report.masteredCards})`,
      `- **Melhor WPM validado (compreensão >= 75%):** Leitor ${report.bestReadingWpm ? `${report.bestReadingWpm} WPM` : 'não validado'} · Legendas ${report.bestSubtitleWpm ? `${report.bestSubtitleWpm} WPM` : 'não validado'}`,
      `- **Caderno de Erros:** ${plural(report.resolvedErrors, 'superado', 'superados')} · ${report.openErrors} em aberto`,
      '',
      '### Distribuição por Nível (A1 → C1)',
      '',
      '| Nível | Dominadas | Em Consolidação | Revisar | Total |',
      '| --- | --- | --- | --- | --- |'
    );

    for (const row of report.levelBreakdown) {
      lines.push(`| ${row.level} | ${row.mastered} | ${row.consolidating} | ${row.needsReview} | ${row.total} |`);
    }

    lines.push(
      '',
      '## 4. Nota Metodológica Honesta',
      '',
      'Este relatório nunca classifica automaticamente o estudante como C1 apenas por concluir datas do calendário ou marcar sessões. A estimativa de domínio receptivo depende de evidências reais: precisão consistente em questões inéditas em dias distintos, compreensão validada (>= 75%) em leituras e legendas, retenção em revisão espaçada e avaliações estruturadas.',
      ''
    );

    return lines.join('\n');
  };

  const handleExportMarkdown = () => {
    const todayIso = saoPauloTodayISO();
    const md = buildMarkdownReport();
    downloadTextFile(md, `ingles-2027-relatorio-comparativo-${todayIso}.md`, 'text/markdown;charset=utf-8');
    setExportedFeedback(true);
    onNotify?.('Relatório comparativo (.md) exportado.');
    window.setTimeout(() => setExportedFeedback(false), 3000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card modal-wide settings-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Relatório Comparativo 2027"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>
              FECHAMENTO &amp; COMPARATIVO BASEADO EM EVIDÊNCIAS
            </span>
            <h2 style={{ fontSize: 22 }}>Relatório Comparativo 2027</h2>
          </div>
          <div className="row-gap">
            <button className="btn btn-primary btn-sm" onClick={handleExportMarkdown}>
              <Download size={14} /> Exportar Relatório (.md)
            </button>
            <button className="icon-btn" onClick={onClose} aria-label="Fechar relatório comparativo">
              <X size={16} />
            </button>
          </div>
        </div>

        {exportedFeedback && (
          <div
            className="card-soft"
            style={{
              marginBottom: 12,
              padding: '8px 12px',
              borderColor: 'var(--ok)',
              color: 'var(--ok)',
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <CheckCircle2 size={14} /> Relatório (.md) exportado com sucesso.
          </div>
        )}

        <div className="settings-scroll">
          {/* 1. DIAGNÓSTICO INICIAL VS. MAIS RECENTE */}
          <div className="card-soft" style={{ marginBottom: 12 }}>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <strong style={{ fontSize: 14.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <TrendingUp size={15} color="var(--brand)" /> 1. Diagnóstico Inicial vs. Avaliação Mais Recente
              </strong>
            </div>

            <div className="grid-even" style={{ marginBottom: report.categoryDeltas.length > 0 ? 12 : 0 }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 12 }}>
                <div className="kpi-label">Ponto de Partida</div>
                {report.initialPlacement ? (
                  <>
                    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                      Nível {report.initialPlacement.level}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {report.initialPlacement.score}/{report.initialPlacement.total} (
                      {report.initialPlacement.total
                        ? Math.round((report.initialPlacement.score / report.initialPlacement.total) * 100)
                        : 0}
                      %) · {brDate(isoToSaoPauloDay(report.initialPlacement.at))}
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 6 }}>
                    Diagnóstico inicial ainda não realizado.
                  </div>
                )}
              </div>

              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 12 }}>
                <div className="kpi-label">
                  {report.latestSnapshot ? report.latestSnapshot.sourceLabel : 'Comparativo Mais Recente'}
                </div>
                {report.latestSnapshot ? (
                  <>
                    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, color: 'var(--brand-ink)' }}>
                      {report.latestSnapshot.level ? `Nível ${report.latestSnapshot.level}` : 'Evidência insuficiente'}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {report.latestSnapshot.score}/{report.latestSnapshot.total} ({report.latestSnapshot.pct}%) ·{' '}
                      {brDate(isoToSaoPauloDay(report.latestSnapshot.at))}
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 6 }}>
                    Refaça o diagnóstico ou conclua uma avaliação mensal/trimestral para comparar a evolução.
                  </div>
                )}
              </div>
            </div>

            {report.categoryDeltas.length > 0 && (
              <div style={{ overflowX: 'auto' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-soft)', marginBottom: 6 }}>
                  Comparativo por categoria avaliada
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {report.categoryDeltas.map((row) => (
                    <div
                      key={row.category}
                      className="row-between"
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        padding: '7px 10px',
                        fontSize: 12.5
                      }}
                    >
                      <strong style={{ color: 'var(--ink)' }}>{row.category}</strong>
                      <div className="row-gap" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                        <span style={{ color: 'var(--ink-muted)' }}>Inicial: {row.initialLabel}</span>
                        <span>Atual: {row.latestLabel}</span>
                        {row.deltaPp !== null && (
                          <span className={`badge ${row.deltaPp >= 0 ? 'b-ok' : 'b-exam'}`}>
                            {row.deltaPp > 0 ? `+${row.deltaPp} pp` : `${row.deltaPp} pp`}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. ESFORÇO ANUAL */}
          <div className="card-soft" style={{ marginBottom: 12 }}>
            <strong style={{ fontSize: 14.5, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <FileText size={15} color="var(--brand)" /> 2. Esforço ({report.periodScopeLabel})
            </strong>
            <div className="topbar-metrics" style={{ marginBottom: 0 }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">Sessões Concluídas</div>
                <div className="kpi-val" style={{ fontSize: 21 }}>
                  {report.doneSessions}/{report.sessionsTotal}
                </div>
                <div className="kpi-sub">{report.sessionsPct}% do calendário anual</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">Horas Estudadas</div>
                <div className="kpi-val" style={{ fontSize: 21 }}>
                  {report.studyHours}h
                </div>
                <div className="kpi-sub">Previsto: {report.plannedHours}h · Imersão: {report.immersionHours}h</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">Revisões FSRS</div>
                <div className="kpi-val" style={{ fontSize: 21 }}>
                  {report.totalReviews.toLocaleString('pt-BR')}
                </div>
                <div className="kpi-sub">{report.activeDays} dias ativos · seq. máx. {report.streak.longest}d</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">Palavras Lidas</div>
                <div className="kpi-val" style={{ fontSize: 21 }}>
                  {report.wordsReadTotal.toLocaleString('pt-BR')}
                </div>
                <div className="kpi-sub">Leituras registradas no ano</div>
              </div>
            </div>
          </div>

          {/* 3. EVOLUÇÃO RECEPTIVA */}
          <div className="card-soft" style={{ marginBottom: 12 }}>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <strong style={{ fontSize: 14.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={15} color="var(--ok)" /> 3. Evolução Receptiva (A1 → C1)
              </strong>
              <span className="badge b-ok">
                {report.totalMasteredSkills} dominadas · {report.totalConsolidatingSkills} em consolidação
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              {report.levelBreakdown.map((row) => (
                <div
                  key={row.level}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: '8px 11px'
                  }}
                >
                  <div className="row-between" style={{ fontSize: 12.5, marginBottom: 5 }}>
                    <strong>Nível {row.level}</strong>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-soft)' }}>
                      {row.mastered} dominadas · {row.consolidating} em consolidação
                      {row.needsReview > 0 ? ` · ${row.needsReview} revisar` : ''} / {row.total}
                    </span>
                  </div>
                  <div className="mini-progress">
                    <div className="mini-progress-fill" style={{ width: `${row.advancedPct}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="topbar-metrics" style={{ marginBottom: 0 }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">Vocabulário Consolidado</div>
                <div className="kpi-val" style={{ fontSize: 20 }}>
                  {report.consolidatedVocab.toLocaleString('pt-BR')}
                </div>
                <div className="kpi-sub">
                  Meta: {report.vocabGoal.toLocaleString('pt-BR')} · Anki 14d+: {report.masteredCards}
                </div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">WPM Validado (Leitor)</div>
                <div className="kpi-val" style={{ fontSize: 20 }}>
                  {report.bestReadingWpm ? `${report.bestReadingWpm} WPM` : '—'}
                </div>
                <div className="kpi-sub">Exige compreensão &gt;= 75%</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">WPM Validado (Legendas)</div>
                <div className="kpi-val" style={{ fontSize: 20 }}>
                  {report.bestSubtitleWpm ? `${report.bestSubtitleWpm} WPM` : '—'}
                </div>
                <div className="kpi-sub">Exige compreensão &gt;= 75%</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                <div className="kpi-label">Caderno de Erros</div>
                <div className="kpi-val" style={{ fontSize: 20 }}>
                  {report.resolvedErrors} / {report.resolvedErrors + report.openErrors}
                </div>
                <div className="kpi-sub">
                  {report.resolvedErrors} superado(s) · {report.openErrors} em aberto
                </div>
              </div>
            </div>
          </div>

          {/* 4. NOTA HONESTA */}
          <div
            className="callout-trap"
            style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: 10 }}
          >
            <AlertCircle size={17} color="var(--gold)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13 }}>
              <strong>Critério honesto de certificação interna:</strong> o sistema nunca atribui nível C1 apenas por
              concluir datas do cronograma ou completar 313 sessões. A progressão real reflete evidências verificáveis em
              questões inéditas em dias diferentes, compreensão validada (&gt;= 75%), retenção FSRS e avaliações
              estruturadas.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
