import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  GitBranch,
  Scale,
  Calendar,
  BookMarked,
  Volume2,
  Plus,
  ArrowRight,
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Crosshair,
  Cpu,
  PauseCircle,
  Trash2
} from 'lucide-react';
import type { AppState, CefrLevel, DeckName, ErrorCause, SRSCard, SkillProgress, SkillStatus } from '../types';
import { MONTHS, SESSIONS, WEEKS } from '../data/curriculum';
import { SKILL_BY_ID, SKILL_TREE } from '../data/skills';
import { GRAMMAR_COMPARISONS } from '../data/grammarComparisons';
import { getDeepLessonForWeek } from '../data/lessons';
import { QUICK_REF_ENTRIES, type RefCategory } from '../data/quickReference';
import { TECH_DATA_TRACK } from '../data/techDataTrack';
import { findWeakPrerequisites } from '../lib/adaptive';
import { getUiCopy } from '../lib/i18n';
import { buildScheduleIcs, getSessionStatus, saoPauloTodayISO } from '../lib/timezone';
import { brDate, downloadTextFile, pad, plural, shuffleOptionsWithAnswer, speakEnglish } from '../lib/utils';
import { SentenceDecoderModule } from './SentenceDecoderModule';

export type LearnSubView = 'lessons' | 'tree' | 'grammar' | 'decoder' | 'tech' | 'schedule' | 'reference';

interface Props {
  state: AppState;
  skillProgress: Record<string, SkillProgress>;
  selectedMonth: number;
  initialSubView?: LearnSubView;
  initialWeek?: number;
  initialSkillId?: string;
  initialDecoderSentence?: string;
  onSelectMonth: (m: number) => void;
  onOpenSession: (id: string) => void;
  onToggleDone: (id: string) => void;
  onPracticeSkill: (skillId: string) => void;
  onPracticeWeek: (weekNum: number) => void;
  onAddPausePeriod?: (startDate: string, endDate: string, label: string) => void;
  onDeletePausePeriod?: (id: string) => void;
  onRecordAttempt: (p: {
    questionId: string;
    skillId: string;
    topic: string;
    level: CefrLevel;
    prompt: string;
    pickedIndex: number;
    pickedText: string;
    correctText: string;
    correct: boolean;
    usedHint: boolean;
    usedTranslation: boolean;
    responseSec: number;
    probableCause: ErrorCause;
    explanation: string;
  }) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; notes?: string; source: SRSCard['source'] }) => void;
  onNotify: (msg: string) => void;
}

const STATUS_META: Record<SkillStatus, { label: string; cls: string }> = {
  not_started: { label: 'Não iniciada', cls: 'b-neutral' },
  introduced: { label: 'Introduzida', cls: 'b-text' },
  insufficient_evidence: { label: 'Evidência insuficiente', cls: 'b-neutral' },
  learning: { label: 'Em aprendizado', cls: 'b-game' },
  consolidating: { label: 'Em consolidação', cls: 'b-movie' },
  mastered: { label: 'Dominada', cls: 'b-ok' },
  needs_review: { label: 'Precisa revisar', cls: 'b-exam' }
};

const REF_CATEGORIES: ('Tudo' | RefCategory | '52 Armadilhas')[] = [
  'Tudo',
  'Falsos Amigos',
  'Conectores',
  'Contrações',
  'Modais e Prazos',
  '52 Armadilhas'
];

export function LearnHub({
  state,
  skillProgress,
  selectedMonth,
  initialSubView = 'lessons',
  initialWeek = 0,
  initialSkillId,
  initialDecoderSentence,
  onSelectMonth,
  onOpenSession,
  onToggleDone,
  onPracticeSkill,
  onPracticeWeek,
  onAddPausePeriod,
  onDeletePausePeriod,
  onRecordAttempt,
  onAddCard,
  onNotify
}: Props) {
  const [subView, setSubView] = useState<LearnSubView>(initialSubView);
  const [lessonWeek, setLessonWeek] = useState<number>(initialWeek);
  const [treeLevel, setTreeLevel] = useState<'ALL' | CefrLevel>('ALL');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(initialSkillId || SKILL_TREE[0].id);
  const [techAnswers, setTechAnswers] = useState<Record<string, number>>({});
  const [pauseStart, setPauseStart] = useState('2027-07-05');
  const [pauseEnd, setPauseEnd] = useState('2027-07-12');
  const [pauseReason, setPauseReason] = useState('Férias / Viagem');
  const uiCopy = useMemo(() => getUiCopy(state.settings.interfaceLang), [state.settings.interfaceLang]);

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  useEffect(() => {
    setLessonWeek(initialWeek);
  }, [initialWeek]);

  useEffect(() => {
    if (initialSkillId) setSelectedSkillId(initialSkillId);
  }, [initialSkillId]);

  // Gramática para interpretação
  const [cmpAnswers, setCmpAnswers] = useState<Record<string, number>>({});
  const [cmpFilter, setCmpFilter] = useState<'ALL' | CefrLevel>('ALL');

  // Cronograma (visões diária, semanal, mensal, anual)
  const [schedView, setSchedView] = useState<'month' | 'week' | 'annual'>('month');
  const [schedSearch, setSchedSearch] = useState('');
  const [schedFilter, setSchedFilter] = useState<'all' | 'pending' | 'delayed' | 'game' | 'movie' | 'text' | 'exam'>('all');

  // Consulta rápida
  const [refQuery, setRefQuery] = useState('');
  const [refCat, setRefCat] = useState<'Tudo' | RefCategory | '52 Armadilhas'>('Tudo');

  const realTodayIso = saoPauloTodayISO();
  const deepLesson = useMemo(() => getDeepLessonForWeek(lessonWeek), [lessonWeek]);

  // Árvore agrupada por nível
  const visibleSkills = useMemo(
    () => (treeLevel === 'ALL' ? SKILL_TREE : SKILL_TREE.filter((s) => s.level === treeLevel)),
    [treeLevel]
  );
  const selectedSkill = SKILL_BY_ID[selectedSkillId] || SKILL_TREE[0];
  const selectedSkillProg = skillProgress[selectedSkill.id];
  const weakPrereqs = useMemo(
    () => findWeakPrerequisites(selectedSkill, SKILL_BY_ID, skillProgress),
    [selectedSkill, skillProgress]
  );

  // Comparações gramaticais
  const visibleComparisons = useMemo(
    () => (cmpFilter === 'ALL' ? GRAMMAR_COMPARISONS : GRAMMAR_COMPARISONS.filter((c) => c.level === cmpFilter)),
    [cmpFilter]
  );

  // Cronograma filtrado
  const isFilteringSched = schedSearch.trim().length > 0 || schedFilter !== 'all';
  const filteredSessions = useMemo(() => {
    const q = schedSearch.trim().toLocaleLowerCase('pt-BR');
    const pool = isFilteringSched ? SESSIONS : SESSIONS.filter((s) => s.m === selectedMonth);
    return pool.filter((s) => {
      const st = getSessionStatus(s, state.done, realTodayIso, state.pausePeriods || []);
      if (schedFilter === 'pending' && state.done[s.id]) return false;
      if (schedFilter === 'delayed' && st !== 'delayed') return false;
      if (schedFilter === 'game' && s.kind !== 'game') return false;
      if (schedFilter === 'movie' && s.kind !== 'movie') return false;
      if (schedFilter === 'text' && s.kind !== 'text' && s.kind !== 'free') return false;
      if (schedFilter === 'exam' && !s.isExam) return false;
      if (!q) return true;
      const w = WEEKS[s.week];
      return `${s.id} ${brDate(s.id)} ${s.dowName} ${s.monthName} ${s.label} ${s.level} semana ${s.week} ${w.title} ${w.focus} ${w.trap}`
        .toLocaleLowerCase('pt-BR')
        .includes(q);
    });
  }, [schedSearch, schedFilter, isFilteringSched, selectedMonth, state.done, state.pausePeriods, realTodayIso]);

  const weekGroups = useMemo(() => {
    const out: { week: number; items: typeof filteredSessions }[] = [];
    const seen = new Map<number, { week: number; items: typeof filteredSessions }>();
    for (const s of filteredSessions) {
      let g = seen.get(s.week);
      if (!g) {
        g = { week: s.week, items: [] };
        seen.set(s.week, g);
        out.push(g);
      }
      g.items.push(s);
    }
    return out;
  }, [filteredSessions]);

  // Consulta rápida
  const filteredRefs = useMemo(() => {
    if (refCat === '52 Armadilhas') return [];
    const q = refQuery.trim().toLocaleLowerCase('pt-BR');
    return QUICK_REF_ENTRIES.filter((r) => {
      if (refCat !== 'Tudo' && r.category !== refCat) return false;
      if (!q) return true;
      return `${r.en} ${r.pt} ${r.example} ${r.note} ${r.category}`.toLocaleLowerCase('pt-BR').includes(q);
    });
  }, [refQuery, refCat]);

  const filteredTraps = useMemo(() => {
    if (refCat !== '52 Armadilhas' && (refCat !== 'Tudo' || !refQuery.trim())) return [];
    const q = refQuery.trim().toLocaleLowerCase('pt-BR');
    return Object.values(WEEKS).filter((w) => {
      if (!q) return true;
      return `${w.title} ${w.focus} ${w.trap} ${w.guide}`.toLocaleLowerCase('pt-BR').includes(q);
    });
  }, [refQuery, refCat]);

  const handleExportIcs = () => {
    const ics = buildScheduleIcs(SESSIONS, (w) => WEEKS[w]?.title || '', state.pace);
    downloadTextFile(ics, 'ingles-2027-cronograma.ics', 'text/calendar;charset=utf-8');
    onNotify('Cronograma .ics exportado com UIDs estáveis (compatível com Google Calendar e Outlook).');
  };

  const mo = MONTHS[selectedMonth - 1];

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">Aprender</span>
          <h1 className="page-title">{uiCopy.learnTitle}</h1>
          <p className="page-desc">{uiCopy.learnDesc}</p>
        </div>
      </div>

      {/* SUB-NAVEGAÇÃO EDITORIAL DE APRENDER */}
      <div className="subnav-bar" role="tablist" aria-label="Subseções de Aprender">
        <button className={`subnav-tab ${subView === 'lessons' ? 'active' : ''}`} onClick={() => setSubView('lessons')}>
          <BookOpen size={14} /> Aulas <span className="subnav-count">53</span>
        </button>
        <button className={`subnav-tab ${subView === 'tree' ? 'active' : ''}`} onClick={() => setSubView('tree')}>
          <GitBranch size={14} /> Árvore <span className="subnav-count">{SKILL_TREE.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'grammar' ? 'active' : ''}`} onClick={() => setSubView('grammar')}>
          <Scale size={14} /> Gramática <span className="subnav-count">{GRAMMAR_COMPARISONS.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'decoder' ? 'active' : ''}`} onClick={() => setSubView('decoder')}>
          <Crosshair size={14} /> Decodificador
        </button>
        <button className={`subnav-tab ${subView === 'tech' ? 'active' : ''}`} onClick={() => setSubView('tech')}>
          <Cpu size={14} /> Tech &amp; Dados <span className="subnav-count">{TECH_DATA_TRACK.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'schedule' ? 'active' : ''}`} onClick={() => setSubView('schedule')}>
          <Calendar size={14} /> Trilha 2027 <span className="subnav-count">313</span>
        </button>
        <button className={`subnav-tab ${subView === 'reference' ? 'active' : ''}`} onClick={() => setSubView('reference')}>
          <BookMarked size={14} /> Consulta
        </button>
      </div>

      {/* ==================== 1. AULAS APROFUNDADAS (16 SEÇÕES) ==================== */}
      {subView === 'lessons' && (
        <div className="card">
          <div className="row-between" style={{ marginBottom: 16 }}>
            <div className="row-gap" style={{ flex: '1 1 300px' }}>
              <select
                className="select"
                style={{ maxWidth: 420 }}
                value={lessonWeek}
                onChange={(e) => setLessonWeek(Number(e.target.value))}
                aria-label="Selecionar aula da semana"
              >
                {Object.values(WEEKS).map((w) => (
                  <option key={w.w} value={w.w}>
                    {w.w === 0 ? 'Setup' : `Semana ${pad(w.w)}`} ({w.tier}) — {w.title}
                  </option>
                ))}
              </select>
              <span className="badge b-text">Nível {deepLesson.level}</span>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => onPracticeWeek(deepLesson.week)}>
              Praticar exercícios desta aula <ArrowRight size={14} />
            </button>
          </div>

          <h2 style={{ fontSize: 24, marginBottom: 12 }}>
            {deepLesson.week === 0 ? 'Unidade 0' : `Semana ${pad(deepLesson.week)}`} · {deepLesson.title}
          </h2>

          <div className="grid-even" style={{ marginBottom: 18, paddingBottom: 16, borderBottom: '1px solid var(--rule)' }}>
            <div>
              <strong style={{ fontSize: 13, color: 'var(--ink-muted)', display: 'block', marginBottom: 4 }}>O que você vai aprender</strong>
              <p style={{ fontSize: 14.5 }}>{deepLesson.whatYouWillLearn}</p>
            </div>
            <div>
              <strong style={{ fontSize: 13, color: 'var(--ink-muted)', display: 'block', marginBottom: 4 }}>Por que isso importa</strong>
              <p style={{ fontSize: 14.5 }}>{deepLesson.whyItMatters}</p>
            </div>
          </div>

          <div style={{ marginBottom: 18, paddingBottom: 16, borderBottom: '1px solid var(--rule)' }}>
            <strong style={{ fontSize: 13, color: 'var(--ink-muted)', display: 'block', marginBottom: 6 }}>Explicação e estrutura</strong>
            <p style={{ fontSize: 14.5 }}>{deepLesson.explanationPt}</p>
            <div style={{ marginTop: 10, padding: '10px 13px', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>
              {deepLesson.grammarStructure}
            </div>
            {deepLesson.forms && (
              <div className="grid-3-resp" style={{ marginTop: 12 }}>
                <div style={{ fontSize: 13 }}><b>Afirmativa:</b> {deepLesson.forms.affirmative}</div>
                <div style={{ fontSize: 13 }}><b>Negativa:</b> {deepLesson.forms.negative}</div>
                <div style={{ fontSize: 13 }}><b>Interrogativa:</b> {deepLesson.forms.interrogative}</div>
              </div>
            )}
          </div>

          {/* ANÁLISE VISUAL DE FRASE DESTACADA */}
          <div className="card-soft" style={{ marginBottom: 16 }}>
            <div className="row-between" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 13, color: 'var(--accent-ink)' }}>Análise da frase</strong>
              <button className="btn btn-soft btn-sm" onClick={() => speakEnglish(deepLesson.highlightedSentence.sentence, state.settings.audioRate, state.settings.audioVoiceName)}>
                <Volume2 size={13} /> Ouvir frase
              </button>
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>
              “{deepLesson.highlightedSentence.sentence}”
            </div>
            <div style={{ display: 'grid', gap: 6 }}>
              {deepLesson.highlightedSentence.parts.map((pt, i) => (
                <div key={i} style={{ fontSize: 13.5, display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                  <mark className="anki-hl">{pt.token}</mark>
                  <span style={{ color: 'var(--ink-soft)' }}>→ {pt.meaning}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 5 CONTEXTOS DE EXEMPLOS */}
          <div style={{ marginBottom: 14 }}>
            <div className="kpi-label" style={{ marginBottom: 8 }}>EXEMPLOS EM 5 CONTEXTOS REAIS</div>
            <div className="grid-even">
              {(
                [
                  ['Simples', deepLesson.examples.simple, 'Texto', 'Alta Frequência B1→C1'],
                  ['Intermediário', deepLesson.examples.intermediate, 'Texto', 'Alta Frequência B1→C1'],
                  ['Jogos & RPG', deepLesson.examples.game, 'Jogo', 'Jogos, RPG & Interfaces'],
                  ['Filmes & Séries', deepLesson.examples.movie, 'Legenda', 'Filmes & Legendas EN'],
                  ['Tecnologia & Código', deepLesson.examples.tech, 'Tecnologia', 'Tecnologia & Programação']
                ] as [string, [string, string], SRSCard['source'], DeckName][]
              ).map(([lbl, pair, src, deck]) => (
                <div key={lbl} className="card-soft" style={{ background: 'var(--surface)' }}>
                  <div className="row-between" style={{ marginBottom: 5 }}>
                    <span className="badge b-neutral">{lbl}</span>
                    <div className="row-gap" style={{ gap: 4 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(pair[0], state.settings.audioRate, state.settings.audioVoiceName)} title="Ouvir" aria-label="Ouvir exemplo em inglês">
                        <Volume2 size={13} />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          onAddCard({
                            deck,
                            term: deepLesson.highlightedSentence.parts[0]?.token || pair[0].slice(0, 48),
                            context: pair[0],
                            meaning: pair[1],
                            notes: `Aula ${deepLesson.week}: ${deepLesson.title}`,
                            source: src
                          })
                        }
                      >
                        <Plus size={13} /> Anki
                      </button>
                    </div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{pair[0]}</div>
                  <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 4 }}>{pair[1]}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid-even" style={{ marginBottom: 14 }}>
            <div className="callout-trap" style={{ margin: 0 }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--gold)', marginBottom: 6 }}>
                <AlertTriangle size={13} /> ERROS COMUNS DE BRASILEIROS
              </strong>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, display: 'grid', gap: 4 }}>
                {deepLesson.commonBrazilianErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>

            <div className="card-soft">
              <div className="kpi-label" style={{ color: 'var(--brand)', marginBottom: 6 }}>RESUMO VISUAL &amp; COMPARAÇÃO</div>
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 8 }}>{deepLesson.comparisonNote}</p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, display: 'grid', gap: 4 }}>
                {deepLesson.visualSummary.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="row-between" style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{deepLesson.reviewScheduleNote}</span>
            <button className="btn btn-primary btn-sm" onClick={() => onPracticeWeek(deepLesson.week)}>
              Fazer exercícios e teste de fixação <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ==================== 2. ÁRVORE DE CONHECIMENTOS (48 SKILLS) ==================== */}
      {subView === 'tree' && (
        <div className="reader-layout">
          <div className="card">
            <div className="row-between" style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: 20 }}>Árvore de Habilidades (A1 → C1)</h2>
              <span className="badge b-ok">
                {Object.values(skillProgress).filter((p) => p.status === 'mastered').length}/{SKILL_TREE.length} dominadas
              </span>
            </div>

            <div className="row-gap" style={{ marginBottom: 14 }}>
              {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lv) => (
                <button key={lv} className={`chip ${treeLevel === lv ? 'active' : ''}`} onClick={() => setTreeLevel(lv)}>
                  {lv === 'ALL' ? 'Todos' : lv}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gap: 6 }}>
              {visibleSkills.map((sk) => {
                const prog = skillProgress[sk.id];
                const st = prog?.status || 'not_started';
                const meta = STATUS_META[st];
                const dotColor =
                  st === 'mastered' ? 'var(--ok)' :
                  st === 'needs_review' ? 'var(--err)' :
                  st === 'consolidating' ? 'var(--accent)' :
                  st === 'learning' ? 'var(--gold)' :
                  st === 'introduced' ? 'var(--blue)' :
                  'var(--border-strong)';
                return (
                  <button
                    key={sk.id}
                    className={`scene-item-btn ${selectedSkillId === sk.id ? 'active' : ''}`}
                    onClick={() => setSelectedSkillId(sk.id)}
                  >
                    <div className="row-between" style={{ flexWrap: 'nowrap' }}>
                      <div className="row-gap" style={{ gap: 9, minWidth: 0 }}>
                        <span className="status-dot" style={{ background: dotColor }} title={meta.label} />
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-muted)', flexShrink: 0 }}>
                          {sk.level}
                        </span>
                        <strong style={{ fontSize: 14, fontWeight: 500 }}>{sk.name}</strong>
                      </div>
                      {st !== 'not_started' && (
                        <div className="row-gap" style={{ flexShrink: 0 }}>
                          {prog && prog.attempts > 0 && (
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-muted)' }}>
                              {prog.accuracyPct}%
                            </span>
                          )}
                          <span className={`badge ${meta.cls}`}>{meta.label}</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="card" style={{ position: 'sticky', top: 76 }}>
            <div className="row-between" style={{ marginBottom: 8 }}>
              <span className="badge b-text">{selectedSkill.category}</span>
              <span className={`badge ${STATUS_META[selectedSkillProg?.status || 'not_started'].cls}`}>
                {STATUS_META[selectedSkillProg?.status || 'not_started'].label}
              </span>
            </div>
            <h3 style={{ fontSize: 21, marginBottom: 8 }}>{selectedSkill.name}</h3>
            <p style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 12 }}>{selectedSkill.explanation}</p>

            <div className="card-soft" style={{ marginBottom: 12 }}>
              <div className="kpi-label" style={{ marginBottom: 6 }}>EVIDÊNCIA DE DOMÍNIO REAL</div>
              <div style={{ fontSize: 13, display: 'grid', gap: 4 }}>
                <div>Tentativas: <b>{selectedSkillProg?.attempts || 0}</b> · Precisão ponderada: <b>{selectedSkillProg?.accuracyPct || 0}%</b></div>
                <div>Questões inéditas acertadas sem dica: <b>{selectedSkillProg?.unseenCorrect || 0} / {state.settings.masteryThresholds.minUnseenAttempts}</b></div>
                <div>Dias distintos revisados: <b>{selectedSkillProg?.distinctDays || 0} / {state.settings.masteryThresholds.minDistinctDays}</b></div>
                {selectedSkillProg?.retentionStage && selectedSkillProg.retentionStage !== 'none' && (
                  <div>
                    Retenção espaçada: <b>{selectedSkillProg.retentionStage}</b>
                    {selectedSkillProg.retentionIntervalDays ? ` · próximo intervalo ${selectedSkillProg.retentionIntervalDays}d` : ''}
                    {selectedSkillProg.dueForRetentionCheck ? ' (checagem vencida)' : ''}
                  </div>
                )}
              </div>
            </div>

            {selectedSkill.prerequisites.length > 0 && (
              <div className="card-soft" style={{ marginBottom: 12 }}>
                <div className="kpi-label" style={{ marginBottom: 6 }}>PRÉ-REQUISITOS</div>
                <div className="row-gap">
                  {selectedSkill.prerequisites.map((pid) => {
                    const pre = SKILL_BY_ID[pid];
                    const isWeak = weakPrereqs.some((w) => w.id === pid);
                    return pre ? (
                      <button
                        key={pid}
                        className={`chip ${isWeak ? '' : 'active'}`}
                        style={{ fontSize: 12, padding: '4px 10px' }}
                        onClick={() => setSelectedSkillId(pid)}
                      >
                        {pre.name} {isWeak ? '(revisar)' : ''}
                      </button>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            <div className="row-gap">
              <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onPracticeSkill(selectedSkill.id)}>
                Praticar esta habilidade <ArrowRight size={14} />
              </button>
              <button
                className="btn btn-soft btn-sm"
                onClick={() => {
                  setLessonWeek(selectedSkill.week);
                  setSubView('lessons');
                }}
              >
                Abrir Semana {selectedSkill.week}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ==================== 3. GRAMÁTICA VOLTADA À INTERPRETAÇÃO (15 CONTRASTES) ==================== */}
      {subView === 'grammar' && (
        <div>
          <div className="card" style={{ padding: 14 }}>
            <div className="row-between">
              <span style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
                Contrastes críticos para brasileiros: entenda quem age, prazos, obrigações, condições e falsos cognatos.
              </span>
              <div className="row-gap">
                {(['ALL', 'A2', 'B1', 'B2'] as const).map((lv) => (
                  <button key={lv} className={`chip ${cmpFilter === lv ? 'active' : ''}`} onClick={() => setCmpFilter(lv)}>
                    {lv === 'ALL' ? 'Todos' : lv}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            {visibleComparisons.map((cmp) => {
              const shuffled = shuffleOptionsWithAnswer(cmp.checkQuestion.options, cmp.checkQuestion.correctIndex, cmp.id);
              const picked = cmpAnswers[cmp.id];
              const answered = picked !== undefined;
              return (
                <article key={cmp.id} className="card" style={{ marginBottom: 0 }}>
                  <div className="row-between" style={{ marginBottom: 8 }}>
                    <div>
                      <span className="kpi-label" style={{ color: 'var(--brand)' }}>{cmp.interpretationFocus}</span>
                      <h3 style={{ fontSize: 21, marginTop: 2 }}>{cmp.title}</h3>
                    </div>
                    <span className="badge b-text">Nível {cmp.level}</span>
                  </div>

                  <div className="grid-even" style={{ marginBottom: 12 }}>
                    <div className="card-soft">
                      <strong style={{ color: 'var(--brand-ink)' }}>{cmp.leftLabel}</strong>
                      <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 4 }}>{cmp.leftMeaning}</p>
                    </div>
                    <div className="card-soft">
                      <strong style={{ color: 'var(--accent)' }}>{cmp.rightLabel}</strong>
                      <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 4 }}>{cmp.rightMeaning}</p>
                    </div>
                  </div>

                  <div className="card-soft" style={{ marginBottom: 12, background: 'var(--surface)' }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>“{cmp.breakdownSentence}”</div>
                    <div style={{ display: 'grid', gap: 4 }}>
                      {cmp.highlights.map((h, i) => (
                        <div key={i} style={{ fontSize: 13 }}>
                          <mark className="anki-hl">{h.part}</mark> → {h.role}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="callout-trap" style={{ margin: '0 0 12px' }}>
                    <b>Regra prática:</b> {cmp.keyRule} — <span style={{ color: 'var(--ink-soft)' }}>{cmp.brazilianTrap}</span>
                  </div>

                  <div className="quiz-q" style={{ marginTop: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{cmp.checkQuestion.prompt}</div>
                    {shuffled.options.map((opt, oi) => {
                      let cls = '';
                      if (answered) {
                        if (oi === shuffled.correctIndex) cls = 'correct';
                        else if (oi === picked) cls = 'wrong';
                      }
                      return (
                        <button
                          key={oi}
                          className={`quiz-opt ${cls}`}
                          disabled={answered}
                          onClick={() => {
                            setCmpAnswers((prev) => ({ ...prev, [cmp.id]: oi }));
                            onRecordAttempt({
                              questionId: `cmp-q-${cmp.id}`,
                              skillId: cmp.skillId,
                              topic: cmp.title,
                              level: cmp.level,
                              prompt: cmp.checkQuestion.prompt,
                              pickedIndex: shuffled.originalOrder[oi],
                              pickedText: opt,
                              correctText: shuffled.options[shuffled.correctIndex],
                              correct: oi === shuffled.correctIndex,
                              usedHint: false,
                              usedTranslation: false,
                              responseSec: 20,
                              probableCause: cmp.id.includes('eventually') || cmp.id.includes('actually') ? 'false_cognate' : 'condition_exception',
                              explanation: cmp.checkQuestion.explanation
                            });
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                    {answered && (
                      <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink-soft)' }}>
                        <b>{picked === shuffled.correctIndex ? 'Correto:' : 'Explicação:'}</b> {cmp.checkQuestion.explanation}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 4. CRONOGRAMA ANUAL INTELIGENTE (313 SESSÕES + ICS) ==================== */}
      {subView === 'schedule' && (
        <div className="card">
          <div className="row-between" style={{ marginBottom: 14 }}>
            <div className="row-gap">
              <button className={`chip ${schedView === 'month' ? 'active' : ''}`} onClick={() => setSchedView('month')}>Mensal</button>
              <button className={`chip ${schedView === 'week' ? 'active' : ''}`} onClick={() => setSchedView('week')}>Por Semana</button>
              <button className={`chip ${schedView === 'annual' ? 'active' : ''}`} onClick={() => setSchedView('annual')}>Resumo Anual</button>
            </div>
            <div className="row-gap">
              <button className="btn btn-soft btn-sm" onClick={handleExportIcs}>
                <Download size={14} /> Exportar .ICS
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  const next = SESSIONS.find((s) => !state.done[s.id]);
                  if (next) onOpenSession(next.id);
                }}
              >
                Próxima pendente →
              </button>
            </div>
          </div>

          {schedView === 'annual' ? (
            <div className="grid-even">
              {MONTHS.map((m) => {
                const ms = SESSIONS.filter((s) => s.m === m.m);
                const done = ms.filter((s) => state.done[s.id]).length;
                const delayed = ms.filter((s) => getSessionStatus(s, state.done, realTodayIso) === 'delayed').length;
                const pct = Math.round((done / ms.length) * 100);
                return (
                  <div key={m.m} className="card-soft" style={{ background: 'var(--surface)' }}>
                    <div className="row-between" style={{ marginBottom: 4 }}>
                      <strong>{pad(m.m)} · {m.name} ({m.level})</strong>
                      <span className="badge b-neutral">{done}/{ms.length} ({pct}%)</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 8 }}>{m.goal}</p>
                    <div className="mini-progress" style={{ height: 6, marginBottom: 8 }}>
                      <div className="mini-progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="row-between" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      <span>Avaliação: {brDate(m.exam)}{delayed > 0 ? ` · ${plural(delayed, 'atrasada', 'atrasadas')}` : ''}</span>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          onSelectMonth(m.m);
                          setSchedView('month');
                        }}
                      >
                        Abrir mês →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              <div className="month-strip">
                {MONTHS.map((m) => {
                  const ms = SESSIONS.filter((s) => s.m === m.m);
                  const done = ms.filter((s) => state.done[s.id]).length;
                  const pct = Math.round((done / ms.length) * 100);
                  return (
                    <button
                      key={m.m}
                      className={`month-pill ${selectedMonth === m.m && !isFilteringSched ? 'active' : ''}`}
                      onClick={() => {
                        onSelectMonth(m.m);
                        setSchedSearch('');
                        setSchedFilter('all');
                      }}
                    >
                      <div className="row-between" style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', flexWrap: 'nowrap', gap: 4 }}>
                        <span style={{ whiteSpace: 'nowrap' }}>{pad(m.m)} · {m.level}</span>
                        <span style={{ whiteSpace: 'nowrap' }}>{done}/{ms.length}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 14, margin: '2px 0 5px' }}>{m.short}</div>
                      <div className="mini-progress" style={{ height: 5, marginTop: 0, background: 'var(--bg-subtle)' }}>
                        <div className="mini-progress-fill" style={{ width: `${pct}%`, background: m.semester === 2 ? 'var(--accent)' : 'var(--brand)' }} />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="row-gap" style={{ marginBottom: 12 }}>
                <input
                  type="search"
                  className="input"
                  style={{ flex: '1 1 240px' }}
                  value={schedSearch}
                  onChange={(e) => setSchedSearch(e.target.value)}
                  placeholder="Buscar tema, semana ou data…"
                />
                {(
                  [
                    ['all', 'Tudo'],
                    ['pending', 'Pendentes'],
                    ['delayed', 'Atrasadas'],
                    ['game', 'Jogos'],
                    ['movie', 'Legendas'],
                    ['text', 'Textos'],
                    ['exam', 'Avaliações']
                  ] as const
                ).map(([k, lbl]) => (
                  <button key={k} className={`chip ${schedFilter === k ? 'active' : ''}`} onClick={() => setSchedFilter(k)}>
                    {lbl}
                  </button>
                ))}
              </div>

              <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginBottom: 14 }}>
                {isFilteringSched
                  ? `${plural(filteredSessions.length, 'sessão encontrada', 'sessões encontradas')}. Domingos livres preservados.`
                  : `${mo.name} · Alvo ${mo.level} — ${mo.goal} (Avaliação em ${brDate(mo.exam)} · Domingos livres)`}
              </p>

              {weekGroups.length === 0 && (
                <div className="card-soft" style={{ textAlign: 'center', padding: 28 }}>
                  <p style={{ color: 'var(--ink-soft)', marginBottom: 10 }}>Nenhuma sessão encontrada com os filtros atuais.</p>
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      setSchedSearch('');
                      setSchedFilter('all');
                    }}
                  >
                    Limpar filtros
                  </button>
                </div>
              )}

              {weekGroups.map((g) => {
                const w = WEEKS[g.week];
                const allW = SESSIONS.filter((s) => s.week === g.week);
                const wDone = allW.filter((s) => state.done[s.id]).length;
                return (
                  <div key={g.week} className="card-soft" style={{ marginBottom: 14, background: 'var(--surface)' }}>
                    <div className="row-between" style={{ marginBottom: 8 }}>
                      <div>
                        <span className="kpi-label" style={{ color: 'var(--brand)' }}>
                          {w.w === 0 ? 'SETUP' : `SEMANA ${pad(w.w)}`} · {wDone}/{allW.length} feitas
                        </span>
                        <h3 style={{ fontSize: 18.5, marginTop: 2 }}>{w.title}</h3>
                      </div>
                      <div className="row-gap">
                        <span className="badge b-neutral">Nível {w.tier}</span>
                        <button
                          className="btn btn-soft btn-sm"
                          onClick={() => {
                            setLessonWeek(w.w);
                            setSubView('lessons');
                          }}
                        >
                          Ver aula
                        </button>
                      </div>
                    </div>

                    {schedView === 'week' && (
                      <div className="row-gap" style={{ gap: 6, marginTop: 6 }}>
                        {g.items.map((s) => {
                          const done = !!state.done[s.id];
                          const st = getSessionStatus(s, state.done, realTodayIso, state.pausePeriods || []);
                          return (
                            <button
                              key={s.id}
                              className={`btn btn-sm ${done ? 'btn-ok' : st === 'today' ? 'btn-primary' : st === 'delayed' ? 'btn-accent' : 'btn-soft'}`}
                              onClick={() => onOpenSession(s.id)}
                              title={`${s.dowName} ${brDate(s.id)} · ${s.label}${st === 'paused' ? ' (Em pausa planejada)' : ''}`}
                            >
                              {s.dowName.slice(0, 3)} {brDate(s.id)} {done && <Check size={12} />} {st === 'paused' && '(Pausa)'}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {schedView === 'month' &&
                      g.items.map((s) => {
                        const done = !!state.done[s.id];
                        const st = getSessionStatus(s, state.done, realTodayIso, state.pausePeriods || []);
                        const rec = state.sessionRecords?.[s.id];
                        return (
                          <div key={s.id} className={`day-row ${done ? 'is-done' : ''}`}>
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => onToggleDone(s.id)}
                              style={{ width: 18, height: 18, accentColor: 'var(--brand)', cursor: 'pointer' }}
                              aria-label={`Concluir ${brDate(s.id)}`}
                            />
                            <div className="day-title" style={{ cursor: 'pointer' }} onClick={() => onOpenSession(s.id)}>
                              <div className="row-gap" style={{ gap: 6 }}>
                                <span style={{ fontWeight: 600 }}>
                                  {s.dowName} {brDate(s.id)} · {s.label}
                                </span>
                                {st === 'today' && <span className="badge b-ok">Hoje</span>}
                                {st === 'delayed' && <span className="badge b-exam">Atrasada</span>}
                                {st === 'paused' && <span className="badge b-neutral">Pausa</span>}
                                {st === 'ahead' && <span className="badge b-text">Antecipada</span>}
                                {rec && (
                                  <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                                    {rec.actualMin}m reais / {rec.plannedMin}m prev.
                                  </span>
                                )}
                              </div>
                              {state.notes[s.id] && <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Nota: {state.notes[s.id]}</div>}
                            </div>
                            <button className="btn btn-soft btn-sm" onClick={() => onOpenSession(s.id)}>
                              Abrir →
                            </button>
                          </div>
                        );
                      })}
                  </div>
                );
              })}
            </>
          )}

          {/* PAUSAS, FÉRIAS, MODO RETORNO & HORIZONTE 2028 (SEÇÃO 34) */}
          <div className="card-soft" style={{ marginTop: 18 }}>
            <div className="row-between" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 14.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <PauseCircle size={15} color="var(--brand)" /> Pausas Planejadas, Férias &amp; Continuidade 2028
              </strong>
              <span className="badge b-neutral">{(state.pausePeriods || []).length} pausa(s)</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 10 }}>
              Registre períodos de férias ou viagens para que o cronograma não trate sua pausa como atraso. Ao concluir 31/12/2027, o plano entra em modo Manutenção Livre 2028 (Anki leve + imersão por prazer).
            </p>
            {onAddPausePeriod && (
              <div className="row-gap" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
                <input type="date" className="input" style={{ width: 'auto' }} value={pauseStart} onChange={(e) => setPauseStart(e.target.value)} />
                <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>até</span>
                <input type="date" className="input" style={{ width: 'auto' }} value={pauseEnd} onChange={(e) => setPauseEnd(e.target.value)} />
                <input className="input" style={{ flex: '1 1 180px' }} value={pauseReason} onChange={(e) => setPauseReason(e.target.value)} placeholder="Motivo (ex: Férias)" />
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => onAddPausePeriod(pauseStart, pauseEnd, pauseReason.trim() || 'Pausa planejada')}
                >
                  Registrar pausa
                </button>
              </div>
            )}
            {(state.pausePeriods || []).length > 0 && (
              <div style={{ display: 'grid', gap: 6 }}>
                {(state.pausePeriods || []).map((pp) => (
                  <div key={pp.id} className="row-between" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', fontSize: 13 }}>
                    <span>
                      <b>{brDate(pp.startDate)}</b> → <b>{brDate(pp.endDate)}</b> · {pp.label}
                    </span>
                    {onDeletePausePeriod && (
                      <button className="btn btn-ghost btn-sm" onClick={() => onDeletePausePeriod(pp.id)} aria-label="Remover pausa">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 3B. DECODIFICADOR DE FRASES & RADAR DE JOGOS ==================== */}
      {subView === 'decoder' && (
        <SentenceDecoderModule
          audioRate={state.settings.audioRate}
          audioVoiceName={state.settings.audioVoiceName}
          initialCustomSentence={initialDecoderSentence}
          onRecordAttempt={onRecordAttempt}
          onAddCard={onAddCard}
        />
      )}

      {/* ==================== 3C. TRILHA COMPLEMENTAR: INGLÊS PARA TECNOLOGIA & DADOS ==================== */}
      {subView === 'tech' && (
        <div>
          <div className="card" style={{ padding: 18 }}>
            <h2 style={{ fontSize: 22 }}>Inglês para Engenharia de Software e Análise de Dados</h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 4 }}>
              Leitura prática de code reviews, documentação de APIs, SQL, erros de runtime, dashboards de BI, testes A/B e relatórios de ML.
            </p>
          </div>
          <div style={{ display: 'grid', gap: 14 }}>
            {TECH_DATA_TRACK.map((mod) => {
              const sh = shuffleOptionsWithAnswer(mod.checkQuestion.options, mod.checkQuestion.correctIndex, mod.id);
              const picked = techAnswers[mod.id];
              const answered = picked !== undefined;
              return (
                <article key={mod.id} className="card" style={{ marginBottom: 0 }}>
                  <div className="row-between" style={{ marginBottom: 8 }}>
                    <div>
                      <span className="badge b-text" style={{ marginRight: 6 }}>{mod.level}</span>
                      <span className="badge b-neutral">{mod.area}</span>
                      <h3 style={{ fontSize: 19, marginTop: 6 }}>{mod.title}</h3>
                    </div>
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => speakEnglish(mod.excerptEn, state.settings.audioRate, state.settings.audioVoiceName)}
                    >
                      <Volume2 size={14} /> Ouvir
                    </button>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 10 }}>{mod.goalPt}</p>
                  <div className="card-soft" style={{ fontFamily: 'var(--font-mono)', fontSize: 13.5, background: 'var(--surface)', marginBottom: 10 }}>
                    <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 4 }}>{mod.excerptTitle}</div>
                    {mod.excerptEn}
                  </div>
                  <div className="row-gap" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
                    {mod.glossary.map((g, gi) => (
                      <button
                        key={gi}
                        className="btn btn-soft btn-sm"
                        onClick={() =>
                          onAddCard({
                            deck: 'Tecnologia & Programação',
                            term: g.term,
                            context: mod.excerptEn,
                            meaning: g.pt,
                            source: 'Tecnologia'
                          })
                        }
                      >
                        <Plus size={12} /> <b>{g.term}</b>: {g.pt}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--gold)', marginBottom: 10 }}>
                    <b>Dica de leitura técnica:</b> {mod.readingTipPt}
                  </div>
                  <div className="quiz-q" style={{ marginTop: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{mod.checkQuestion.prompt}</div>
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
                            setTechAnswers((prev) => ({ ...prev, [mod.id]: oi }));
                            onRecordAttempt({
                              questionId: `tech-${mod.id}`,
                              skillId: mod.skillId,
                              topic: `Tech & Dados · ${mod.area}`,
                              level: mod.level,
                              prompt: mod.checkQuestion.prompt,
                              pickedIndex: sh.originalOrder[oi],
                              pickedText: opt,
                              correctText: sh.options[sh.correctIndex],
                              correct: oi === sh.correctIndex,
                              usedHint: false,
                              usedTranslation: false,
                              responseSec: 20,
                              probableCause: mod.checkQuestion.errorCause,
                              explanation: mod.checkQuestion.explanation
                            });
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                    {answered && (
                      <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 6 }}>
                        <b>{picked === sh.correctIndex ? 'Correto:' : 'Explicação:'}</b> {mod.checkQuestion.explanation}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 5. CONSULTA RÁPIDA ==================== */}
      {subView === 'reference' && (
        <div className="card">
          <div className="row-gap" style={{ marginBottom: 12 }}>
            <input
              type="search"
              className="input"
              style={{ flex: '1 1 260px' }}
              value={refQuery}
              onChange={(e) => setRefQuery(e.target.value)}
              placeholder="Buscar regra, falso amigo, conector ou contração (ex: unless, actually, would've)…"
            />
          </div>

          <div className="row-gap" style={{ marginBottom: 16 }}>
            {REF_CATEGORIES.map((cat) => (
              <button key={cat} className={`chip ${refCat === cat ? 'active' : ''}`} onClick={() => setRefCat(cat)}>
                {cat}
              </button>
            ))}
          </div>

          {filteredRefs.length > 0 && (
            <div className="grid-even" style={{ marginBottom: filteredTraps.length ? 18 : 0 }}>
              {filteredRefs.map((r, i) => (
                <div key={i} className="card-soft" style={{ background: 'var(--surface)' }}>
                  <div className="row-between" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: 16, color: 'var(--brand-ink)' }}>{r.en}</strong>
                    <span className="badge b-neutral">{r.category}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{r.pt}</div>
                  <div style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ink-soft)', marginBottom: 5 }}>“{r.example}”</div>
                  <div style={{ fontSize: 12.5, color: 'var(--gold)' }}>{r.note}</div>
                </div>
              ))}
            </div>
          )}

          {filteredTraps.length > 0 && (
            <div style={{ display: 'grid', gap: 10 }}>
              <div className="kpi-label" style={{ color: 'var(--brand)' }}>ARMADILHAS DAS 52 SEMANAS</div>
              {filteredTraps.map((w) => (
                <div key={w.w} className="card-soft">
                  <div className="row-between" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: 14.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <AlertTriangle size={14} color="var(--gold)" />
                      {w.w === 0 ? 'Setup' : `Semana ${pad(w.w)}`} · {w.title}
                    </strong>
                    <span className="badge b-neutral">{w.tier}</span>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>{w.trap}</p>
                </div>
              ))}
            </div>
          )}

          {!filteredRefs.length && !filteredTraps.length && (
            <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
              <CheckCircle2 size={20} style={{ marginBottom: 6 }} />
              <div>Nenhum item encontrado para essa busca.</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
