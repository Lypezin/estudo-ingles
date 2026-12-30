import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Plus,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Check,
  Clock,
  AlertTriangle,
  BookOpen,
  Gamepad2,
  Film,
  Flame,
  Compass
} from 'lucide-react';
import type { AppState, DeckName, NavTab, SRSCard } from '../types';
import { SESSIONS, SESSION_BY_ID, WEEKS, getStepsForSession } from '../data/curriculum';
import { LEVEL_SUMMARIES, MEDIA_CATALOG, type CefrLevel } from '../data/immersionGuide';
import { brDate, computeStudyStreak, formatClock, longBrDate, pad, playGentleChime, speakEnglish } from '../lib/utils';

interface Props {
  state: AppState;
  selectedSessionId: string;
  onSelectSession: (id: string) => void;
  onSetPace: (pace: '60' | '25') => void;
  onToggleStep: (sessionId: string, idx: number) => void;
  onToggleDone: (sessionId: string) => void;
  onSaveNote: (sessionId: string, note: string) => void;
  onLogImmersion: (min: number, label: string) => void;
  onAnswerQuiz: (w: number, qi: number, picked: number) => void;
  onResetQuiz: (w: number, count: number) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenGuide: (level: CefrLevel) => void;
}

type PhaseNum = 1 | 2 | 3 | 4;

export function TodayCockpit({
  state,
  selectedSessionId,
  onSelectSession,
  onSetPace,
  onToggleStep,
  onToggleDone,
  onSaveNote,
  onLogImmersion,
  onAnswerQuiz,
  onResetQuiz,
  onAddCard,
  onNavigate,
  onOpenGuide
}: Props) {
  const session = SESSION_BY_ID[selectedSessionId] || SESSIONS[0];
  const idx = SESSIONS.findIndex((x) => x.id === session.id);
  const week = WEEKS[session.week];
  const steps = getStepsForSession(session, state.pace);
  const isDone = !!state.done[session.id];
  const totalMins = steps.reduce((a, b) => a + b.min, 0);

  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lexis2027_hide_intro') !== '1';
    } catch {
      return true;
    }
  });

  // Persiste leitura do conceito no AppState usando índice -1
  const phase1Done = !!state.stepDone[`${session.id}:-1`] || isDone;
  const completedStepsCount = steps.filter((_, i) => !!state.stepDone[`${session.id}:${i}`]).length;
  const phase2Done = completedStepsCount === steps.length || isDone;
  const answeredQuizCount = week.q.filter((_, qi) => state.quiz[`${week.w}-${qi}`] !== undefined).length;
  const phase3Done = answeredQuizCount === week.q.length || isDone;
  const phase4Done = isDone;

  const initialOpenPhase: PhaseNum = !phase1Done ? 1 : !phase2Done ? 2 : !phase3Done ? 3 : 4;
  const [activePhase, setActivePhase] = useState<PhaseNum>(initialOpenPhase);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  // Timer do Passo 02
  const [timerSec, setTimerSec] = useState(steps[0].min * 60);
  const [timerBase, setTimerBase] = useState(steps[0].min * 60);
  const [timerLabel, setTimerLabel] = useState(`${steps[0].title} (${steps[0].min} min)`);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRevealed({});
    const p1 = !!state.stepDone[`${session.id}:-1`] || !!state.done[session.id];
    const p2 = steps.every((_, i) => !!state.stepDone[`${session.id}:${i}`]) || !!state.done[session.id];
    const p3 = week.q.every((_, qi) => state.quiz[`${week.w}-${qi}`] !== undefined) || !!state.done[session.id];
    setActivePhase(!p1 ? 1 : !p2 ? 2 : !p3 ? 3 : 4);
    setRunning(false);
    setTimerBase(steps[0].min * 60);
    setTimerSec(steps[0].min * 60);
    setTimerLabel(`${steps[0].title} (${steps[0].min} min)`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id, state.pace]);

  const levelMovies = MEDIA_CATALOG.filter((m) => m.level === week.tier && (m.kind === 'Filme' || m.kind === 'Série')).slice(0, 1);
  const levelGames = MEDIA_CATALOG.filter((m) => m.level === week.tier && m.kind === 'Jogo').slice(0, 1);
  const levelMeta = LEVEL_SUMMARIES[week.tier];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const startBlock = (min: number, title: string) => {
    setTimerBase(min * 60);
    setTimerSec(min * 60);
    setTimerLabel(`${title} (${min} min)`);
    setRunning(true);
  };

  const donePhasesCount = [phase1Done, phase2Done, phase3Done, phase4Done].filter(Boolean).length;
  const nextPending = SESSIONS.find((s) => !state.done[s.id]);
  const streak = computeStudyStreak(state.activity);
  const dailyGoalMin = state.pace === '25' ? 25 : 60;

  const primaryCta = !phase1Done
    ? { label: 'Começar Passo 01 · Mini-Aula', phase: 1 as PhaseNum }
    : !phase2Done
      ? { label: 'Continuar Passo 02 · Prática', phase: 2 as PhaseNum }
      : !phase3Done
        ? { label: 'Ir para Passo 03 · Quiz', phase: 3 as PhaseNum }
        : { label: isDone ? 'Sessão concluída' : 'Passo 04 · Concluir dia', phase: 4 as PhaseNum };

  const scrollToPhase = (p: PhaseNum) => {
    setActivePhase(p);
    window.setTimeout(() => {
      document.getElementById(`phase-${p}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };

  const handleCompleteAndNext = () => {
    const willComplete = !isDone;
    onToggleDone(session.id);
    if (willComplete) {
      const next = SESSIONS.find((s) => s.id !== session.id && !state.done[s.id]);
      if (next) onSelectSession(next.id);
    }
  };

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    try {
      localStorage.setItem('lexis2027_hide_intro', '1');
    } catch {
      // ignore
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

  return (
    <div className="stepper-stack">
      {/* GUIA INICIAL ENXUTO (DISPENSÁVEL) */}
      {showOnboarding && (
        <div className="guide-banner">
          <div className="row-between">
            <div>
              <span className="page-kicker" style={{ marginBottom: 2 }}>ROTEIRO DIÁRIO</span>
              <h3 style={{ fontSize: 17 }}>Siga os 4 passos abaixo na ordem — sem precisar procurar nada fora</h3>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={dismissOnboarding}>
              Ocultar
            </button>
          </div>
          <div className="guide-steps-row">
            <div className="guide-mini-step">
              <div className="guide-mini-num">01 · MINI-AULA</div>
              <span style={{ color: 'var(--ink-soft)' }}>Leia o conceito da semana e os 3 exemplos.</span>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">02 · PRÁTICA</div>
              <span style={{ color: 'var(--ink-soft)' }}>Execute os blocos com Anki, Leitor, Jogo ou Legendas.</span>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">03 · QUIZ</div>
              <span style={{ color: 'var(--ink-soft)' }}>Responda às 2 questões de fixação.</span>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">04 · FECHAMENTO</div>
              <span style={{ color: 'var(--ink-soft)' }}>Conclua o dia e some seu lazer em inglês.</span>
            </div>
          </div>
        </div>
      )}

      {/* CABEÇALHO DO DIA */}
      <section className="hero-mission">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <span className="badge b-game">{session.label}</span>
            <span className="badge b-neutral">Nível {session.level}</span>
            <span className="badge b-text" title="Sequência de dias ativos (domingo livre não quebra a sequência)">
              <Flame size={12} /> {streak.current} {streak.current === 1 ? 'dia' : 'dias'}
            </span>
            <span className="badge b-neutral" title="Tempo registrado hoje frente à sua meta diária">
              Hoje: {streak.todayMin}/{dailyGoalMin}m
            </span>
            {isDone && (
              <span className="badge b-ok">
                <Check size={12} /> Concluído
              </span>
            )}
          </div>

          <div className="row-gap">
            {idx > 0 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx - 1].id)}>
                <ArrowLeft size={14} /> Anterior
              </button>
            )}
            {idx < SESSIONS.length - 1 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx + 1].id)}>
                Próximo <ArrowRight size={14} />
              </button>
            )}
            {nextPending && nextPending.id !== session.id && (
              <button className="btn btn-ghost btn-sm" onClick={() => onSelectSession(nextPending.id)}>
                Ir para pendente ({brDate(nextPending.id)})
              </button>
            )}
          </div>
        </div>

        <span className="page-kicker">
          DIA {idx + 1} DE {SESSIONS.length} · {session.week === 0 ? 'PREPARAÇÃO' : `SEMANA ${pad(session.week)}`}
        </span>
        <h1 className="page-title">
          {longBrDate(session.id)}
        </h1>
        <p className="page-desc">
          <b>{week.title}</b> — {week.focus.split('·').slice(0, 3).join(' · ')}
        </p>

        <div className="row-between" style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ flex: '1 1 260px' }}>
            <div className="row-between" style={{ fontSize: 13, marginBottom: 6 }}>
              <span style={{ color: 'var(--ink-soft)', fontWeight: 600 }}>Progresso de hoje</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--brand)' }}>
                {donePhasesCount} / 4 etapas
              </span>
            </div>
            <div className="mini-progress" style={{ height: 7 }}>
              <div className="mini-progress-fill" style={{ width: `${Math.round((donePhasesCount / 4) * 100)}%` }} />
            </div>
          </div>

          <button className="btn btn-primary btn-lg" onClick={() => scrollToPhase(primaryCta.phase)}>
            {primaryCta.label}
          </button>
        </div>
      </section>

      {/* PASSO 01: MINI-AULA */}
      <section
        id="phase-1"
        className={`phase-card ${activePhase === 1 ? 'is-current' : ''} ${phase1Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 1 ? 2 : 1)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase1Done ? <Check size={17} /> : '01'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>Mini-Aula · {week.title}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>Conceito essencial e 3 exemplos reais</div>
            </div>
          </div>
          {activePhase === 1 ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activePhase === 1 && (
          <div className="phase-body">
            <p style={{ fontSize: 15, marginTop: 12 }}>{week.guide}</p>

            <div className="callout-trap">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 4 }}>
                <AlertTriangle size={13} /> Armadilha de leitura
              </strong>
              <div>{week.trap}</div>
            </div>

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
                        <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(ex.pair[0])} title="Ouvir frase">
                          <Volume2 size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            onAddCard({
                              deck: ex.deck,
                              term: week.focus.split('·')[0].trim(),
                              context: ex.pair[0],
                              meaning: ex.pair[1],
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
                        Ver tradução
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="row-between" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Passo 1 de 4</span>
              <div className="row-gap">
                {state.stepDone[`${session.id}:-1`] && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => onToggleStep(session.id, -1)}
                  >
                    Desmarcar leitura
                  </button>
                )}
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (!state.stepDone[`${session.id}:-1`]) onToggleStep(session.id, -1);
                    scrollToPhase(2);
                  }}
                >
                  Avançar para Passo 02 <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* PASSO 02: PRÁTICA */}
      <section
        id="phase-2"
        className={`phase-card ${activePhase === 2 ? 'is-current' : ''} ${phase2Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 2 ? 3 : 2)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase2Done ? <Check size={17} /> : '02'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>
                Prática do Dia ({totalMins} min · {completedStepsCount}/{steps.length})
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>Execute os blocos na ordem abaixo</div>
            </div>
          </div>
          {activePhase === 2 ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activePhase === 2 && (
          <div className="phase-body">
            <div className="row-between" style={{ marginTop: 14 }}>
              <div className="pace-switch" role="group" aria-label="Duração da sessão">
                <button className={`pace-btn ${state.pace === '60' ? 'active' : ''}`} onClick={() => onSetPace('60')}>
                  Padrão · 60 min
                </button>
                <button className={`pace-btn ${state.pace === '25' ? 'active' : ''}`} onClick={() => onSetPace('25')}>
                  Express · 25 min
                </button>
              </div>
              <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Marque ao concluir cada bloco</span>
            </div>

            <div className="timer-strip">
              <div className="row-gap">
                <span className="timer-clock">{formatClock(timerSec)}</span>
                <span style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 600 }}>{timerLabel}</span>
              </div>
              <div className="row-gap">
                <button className="btn btn-primary btn-sm" onClick={() => setRunning((r) => !r)}>
                  {running ? <><Pause size={14} /> Pausar</> : <><Play size={14} /> Iniciar</>}
                </button>
                <button
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    setRunning(false);
                    setTimerSec(timerBase);
                  }}
                >
                  <RotateCcw size={14} /> Zerar
                </button>
              </div>
            </div>

            <ul className="step-list">
              {steps.map((st, i) => {
                const checked = !!state.stepDone[`${session.id}:${i}`];
                return (
                  <li key={i} className={`step-item ${checked ? 'checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleStep(session.id, i)}
                      aria-label={`Concluir bloco ${i + 1}`}
                    />
                    <div>
                      <span className="step-min">
                        Bloco {i + 1} · {st.min} min
                      </span>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{st.title}</div>
                      <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>{st.desc}</div>
                      {(st.actionTab || st.link) && (
                        <div className="row-gap" style={{ marginTop: 8 }}>
                          {st.actionTab && (
                            <button className="btn btn-primary btn-sm" onClick={() => onNavigate(st.actionTab!)}>
                              {st.actionText || 'Abrir módulo'} <ArrowRight size={13} />
                            </button>
                          )}
                          {st.link && (
                            <a href={st.link} target="_blank" rel="noopener noreferrer" className="btn btn-soft btn-sm">
                              <ExternalLink size={13} /> {st.linkText || 'Abrir leitura'}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                    <button className="btn btn-soft btn-sm" onClick={() => startBlock(st.min, st.title)} title="Iniciar cronômetro">
                      <Clock size={13} /> {st.min}m
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="row-between" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Passo 2 de 4</span>
              <button className="btn btn-primary" onClick={() => scrollToPhase(3)}>
                Ir para Passo 03 · Quiz <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* PASSO 03: QUIZ */}
      <section
        id="phase-3"
        className={`phase-card ${activePhase === 3 ? 'is-current' : ''} ${phase3Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 3 ? 4 : 3)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase3Done ? <Check size={17} /> : '03'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>
                Teste de Fixação ({answeredQuizCount}/{week.q.length})
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>Verifique se o conceito ficou claro na prática</div>
            </div>
          </div>
          {activePhase === 3 ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activePhase === 3 && (
          <div className="phase-body">
            {answeredQuizCount > 0 && (
              <div className="row-between" style={{ marginTop: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Clique na alternativa correta</span>
                <button className="btn btn-ghost btn-sm" onClick={() => onResetQuiz(week.w, week.q.length)}>
                  <RotateCcw size={13} /> Refazer
                </button>
              </div>
            )}

            {week.q.map((q, qi) => {
              const picked = state.quiz[`${week.w}-${qi}`];
              const answered = picked !== undefined;
              return (
                <div key={qi} className="quiz-q">
                  <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 6 }}>
                    {qi + 1}. {q.p}
                  </div>
                  {q.o.map((opt, oi) => {
                    let cls = '';
                    if (answered) {
                      if (oi === q.a) cls = 'correct';
                      else if (oi === picked) cls = 'wrong';
                    }
                    return (
                      <button key={oi} className={`quiz-opt ${cls}`} disabled={answered} onClick={() => onAnswerQuiz(week.w, qi, oi)}>
                        {opt}
                      </button>
                    );
                  })}
                  {answered && (
                    <div style={{ marginTop: 10, fontSize: 13.5, color: 'var(--ink-soft)', padding: '9px 12px', borderRadius: 9, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                      <b>{picked === q.a ? 'Correto:' : 'Atenção:'}</b> {q.e}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="row-between" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Passo 3 de 4</span>
              <button className="btn btn-primary" onClick={() => scrollToPhase(4)}>
                Ir para Passo 04 · Fechamento <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* PASSO 04: FECHAMENTO */}
      <section
        id="phase-4"
        className={`phase-card ${activePhase === 4 ? 'is-current' : ''} ${phase4Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 4 ? 1 : 4)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase4Done ? <Check size={17} /> : '04'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>Fechamento e Imersão Extra</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>Registre tempo extra de jogos ou filmes e encerre o dia</div>
            </div>
          </div>
          {activePhase === 4 ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activePhase === 4 && (
          <div className="phase-body">
            <div className="card-soft" style={{ marginTop: 14, marginBottom: 14 }}>
              <strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                Lazer em inglês (soma na meta de 550h rumo ao C1)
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
                  <Flame size={14} /> +60 min Maratona
                </button>
              </div>
            </div>

            <div className="field">
              <label>Anotação do dia (opcional)</label>
              <textarea
                className="textarea"
                rows={2}
                value={state.notes[session.id] || ''}
                onChange={(e) => onSaveNote(session.id, e.target.value)}
                placeholder="Ex: Joguei 40 min de Hades em inglês / Vi um episódio com legenda em inglês"
              />
            </div>

            <div className="row-gap">
              <button className={`btn btn-lg ${isDone ? 'btn-soft' : 'btn-ok'}`} style={{ flex: 1 }} onClick={handleCompleteAndNext}>
                <CheckCircle2 size={18} />
                {isDone ? 'Desmarcar este dia' : 'Concluir dia e avançar'}
              </button>
              {session.isExam && (
                <button className="btn btn-accent btn-lg" onClick={() => onNavigate('progress')}>
                  Lançar notas do Check-up <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* RECOMENDAÇÃO DE IMERSÃO PARA O NÍVEL ATUAL */}
      <section className="card" style={{ marginBottom: 0 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>
              IMERSÃO RECOMENDADA · NÍVEL {week.tier} ({levelMeta.targetWpm})
            </span>
            <h3 style={{ fontSize: 18, marginTop: 2 }}>O que assistir e jogar nesta fase</h3>
          </div>
          <button className="btn btn-soft btn-sm" onClick={() => onOpenGuide(week.tier)}>
            <Compass size={14} /> Catálogo e método <ArrowRight size={13} />
          </button>
        </div>

        <div className="grid-even">
          {[...levelMovies, ...levelGames].map((rec) => (
            <div key={rec.id} className="card-soft">
              <div className="row-between" style={{ marginBottom: 4 }}>
                <span className={`badge ${rec.kind === 'Jogo' ? 'b-game' : 'b-movie'}`}>{rec.kind}</span>
                <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>{rec.wpm}</span>
              </div>
              <strong style={{ fontSize: 15, display: 'block', marginBottom: 3 }}>{rec.title}</strong>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{rec.whyItWorks}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
