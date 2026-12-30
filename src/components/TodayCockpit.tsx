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
  Sparkles
} from 'lucide-react';
import type { AppState, DeckName, NavTab, SRSCard } from '../types';
import { SESSIONS, SESSION_BY_ID, WEEKS, getStepsForSession } from '../data/curriculum';
import { brDate, formatClock, longBrDate, pad, playGentleChime, speakEnglish } from '../lib/utils';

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
  onNavigate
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
  const [activePhase, setActivePhase] = useState<PhaseNum>(1);
  const [conceptRead, setConceptRead] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  // Timer discreto do Passo 02
  const [timerSec, setTimerSec] = useState(steps[0].min * 60);
  const [timerBase, setTimerBase] = useState(steps[0].min * 60);
  const [timerLabel, setTimerLabel] = useState(`${steps[0].title} (${steps[0].min}m)`);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRevealed({});
    setActivePhase(1);
    if (!running) {
      setTimerBase(steps[0].min * 60);
      setTimerSec(steps[0].min * 60);
      setTimerLabel(`${steps[0].title} (${steps[0].min}m)`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id, state.pace]);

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

  // Status de cada uma das 4 etapas do roteiro guiado
  const phase1Done = !!conceptRead[session.id] || isDone;
  const completedStepsCount = steps.filter((_, i) => !!state.stepDone[`${session.id}:${i}`]).length;
  const phase2Done = completedStepsCount === steps.length || isDone;
  const answeredQuizCount = week.q.filter((_, qi) => state.quiz[`${week.w}-${qi}`] !== undefined).length;
  const phase3Done = answeredQuizCount === week.q.length || isDone;
  const phase4Done = isDone;

  const donePhasesCount = [phase1Done, phase2Done, phase3Done, phase4Done].filter(Boolean).length;
  const nextPending = SESSIONS.find((s) => !state.done[s.id]);

  const primaryCta = !phase1Done
    ? { label: 'Começar pelo Passo 01 · Ler Mini-Aula (3 min)', phase: 1 as PhaseNum }
    : !phase2Done
      ? { label: 'Continuar Passo 02 · Prática do Dia', phase: 2 as PhaseNum }
      : !phase3Done
        ? { label: 'Ir para Passo 03 · Mini-Quiz Rápido', phase: 3 as PhaseNum }
        : { label: isDone ? 'Sessão Concluída ✓' : 'Passo 04 · Concluir Dia & Avançar', phase: 4 as PhaseNum };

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

  const examples: { k: 't' | 'g' | 'm'; badge: string; tag: string; source: SRSCard['source']; deck: DeckName; pair: [string, string] }[] = [
    { k: 't', badge: 'b-text', tag: '📖 Texto', source: 'Texto', deck: 'Alta Frequência B1→C1', pair: week.ex.t },
    { k: 'g', badge: 'b-game', tag: '🎮 Jogo', source: 'Jogo', deck: 'Jogos, RPG & Interfaces', pair: week.ex.g },
    { k: 'm', badge: 'b-movie', tag: '🎬 Legenda', source: 'Legenda', deck: 'Filmes & Legendas EN', pair: week.ex.m }
  ];

  return (
    <div className="stepper-stack">
      {/* GUIA RÁPIDO DIDÁTICO (DISPENSÁVEL) */}
      {showOnboarding && (
        <div className="guide-banner">
          <div className="row-between">
            <div>
              <span className="page-kicker" style={{ marginBottom: 2 }}>PRIMEIRA VEZ AQUI? COMECE ASSIM</span>
              <h3 style={{ fontSize: 18 }}>Siga sempre os 4 passos numerados abaixo — sem precisar adivinhar nada</h3>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={dismissOnboarding}>
              Ocultar guia
            </button>
          </div>
          <div className="guide-steps-row">
            <div className="guide-mini-step">
              <div className="guide-mini-num">PASSO 01 · 3 MIN</div>
              <b>Leia a Mini-Aula</b>
              <p style={{ color: 'var(--ink-soft)', marginTop: 2 }}>Entenda a regra do dia em português e veja 3 exemplos reais.</p>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">PASSO 02 · PRÁTICA</div>
              <b>Faça o Roteiro</b>
              <p style={{ color: 'var(--ink-soft)', marginTop: 2 }}>Clique nos botões prontos (Anki, Leitor, Legendas ou Jogo).</p>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">PASSO 03 · 2 MIN</div>
              <b>Resolva o Quiz</b>
              <p style={{ color: 'var(--ink-soft)', marginTop: 2 }}>2 pegadinhas rápidas para fixar o que você acabou de aprender.</p>
            </div>
            <div className="guide-mini-step">
              <div className="guide-mini-num">PASSO 04 · 1 MIN</div>
              <b>Conclua o Dia</b>
              <p style={{ color: 'var(--ink-soft)', marginTop: 2 }}>Marque como feito e some seu tempo extra de jogo ou filme!</p>
            </div>
          </div>
        </div>
      )}

      {/* CARTÃO DE COMANDO DO DIA (HERO LIMPO) */}
      <section className="hero-mission">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <span className="badge b-game">
              {session.icon} {session.label}
            </span>
            <span className="badge b-neutral">Nível {session.level}</span>
            <span className="badge b-neutral">{session.m <= 6 ? 'Semestre 1 · Base→B1' : 'Semestre 2 · B2→C1'}</span>
            {isDone && <span className="badge b-ok">✓ Dia Concluído</span>}
          </div>

          <div className="row-gap">
            {idx > 0 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx - 1].id)}>
                <ArrowLeft size={14} /> Dia anterior
              </button>
            )}
            {idx < SESSIONS.length - 1 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx + 1].id)}>
                Próximo dia <ArrowRight size={14} />
              </button>
            )}
            {nextPending && nextPending.id !== session.id && (
              <button className="btn btn-ghost btn-sm" onClick={() => onSelectSession(nextPending.id)}>
                Voltar p/ pendente ({brDate(nextPending.id)})
              </button>
            )}
          </div>
        </div>

        <span className="page-kicker">
          DIA #{idx + 1} DE {SESSIONS.length} · {session.week === 0 ? 'PREPARAÇÃO INICIAL' : `SEMANA ${pad(session.week)}`}
        </span>
        <h1 className="page-title" style={{ textTransform: 'capitalize' }}>
          {longBrDate(session.id)}
        </h1>
        <p className="page-desc">
          Tema da semana: <b>{week.title}</b> — foco em <code>{week.focus.split('·').slice(0, 3).join(' · ')}</code>.
        </p>

        <div className="row-between" style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ flex: '1 1 260px' }}>
            <div className="row-between" style={{ fontSize: 13, marginBottom: 6 }}>
              <span style={{ color: 'var(--ink-soft)', fontWeight: 600 }}>Progresso desta sessão</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--brand)' }}>
                {donePhasesCount} / 4 passos
              </span>
            </div>
            <div className="mini-progress" style={{ height: 8 }}>
              <div className="mini-progress-fill" style={{ width: `${Math.round((donePhasesCount / 4) * 100)}%` }} />
            </div>
          </div>

          <button className="btn btn-primary btn-lg" onClick={() => scrollToPhase(primaryCta.phase)}>
            <Sparkles size={16} /> {primaryCta.label}
          </button>
        </div>
      </section>

      {/* ==================== PASSO 01: MINI-AULA DO CONCEITO ==================== */}
      <section
        id="phase-1"
        className={`phase-card ${activePhase === 1 ? 'is-current' : ''} ${phase1Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 1 ? 2 : 1)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase1Done ? <Check size={18} /> : '01'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16.5 }}>Entenda o Conceito (Mini-Aula de 3 min)</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                Leia a explicação rápida de “{week.title}” e teste os 3 exemplos antes de partir para a prática.
              </div>
            </div>
          </div>
          {activePhase === 1 ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activePhase === 1 && (
          <div className="phase-body">
            <p style={{ fontSize: 15.5, marginTop: 12 }}>{week.guide}</p>

            <div className="callout-trap">
              <strong style={{ display: 'block', fontSize: 11.5, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 3 }}>
                ⚠ Atenção — Armadilha clássica de leitura
              </strong>
              {week.trap}
            </div>

            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-soft)', marginTop: 16 }}>
              Exemplos reais nos seus 3 objetivos (tente ler em inglês antes de clicar em “Ver tradução”):
            </div>

            <div className="ex-grid">
              {examples.map((ex) => {
                const open = !!revealed[ex.k];
                return (
                  <div key={ex.k} className="ex-card">
                    <div className="row-between">
                      <span className={`badge ${ex.badge}`}>{ex.tag}</span>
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
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Pronto para colocar a mão na massa?</span>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setConceptRead((c) => ({ ...c, [session.id]: true }));
                  scrollToPhase(2);
                }}
              >
                Entendi o conceito → Ir para Passo 02 <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== PASSO 02: ROTEIRO PRÁTICO DO DIA ==================== */}
      <section
        id="phase-2"
        className={`phase-card ${activePhase === 2 ? 'is-current' : ''} ${phase2Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 2 ? 3 : 2)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase2Done ? <Check size={18} /> : '02'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16.5 }}>
                Roteiro Prático de Hoje ({totalMins} min · {completedStepsCount}/{steps.length} feitos)
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                Faça na ordem abaixo. Se o dia estiver corrido, mude para o Modo Express (25 min).
              </div>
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
                  Express · 25 min (dia corrido)
                </button>
              </div>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Marque cada caixa conforme terminar</span>
            </div>

            {/* CRONÔMETRO DISCRETO */}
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
                      aria-label={`Concluir tarefa ${i + 1}`}
                    />
                    <div>
                      <span className="step-min">
                        Atividade {i + 1} · {st.min} min
                      </span>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{st.title}</div>
                      <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>{st.desc}</div>
                      <div className="row-gap" style={{ marginTop: 8 }}>
                        {st.actionTab && (
                          <button className="btn btn-primary btn-sm" onClick={() => onNavigate(st.actionTab!)}>
                            {st.actionText || 'Abrir ferramenta'} →
                          </button>
                        )}
                        {st.link && (
                          <a href={st.link} target="_blank" rel="noopener noreferrer" className="btn btn-soft btn-sm">
                            <ExternalLink size={13} /> {st.linkText || 'Abrir leitura'}
                          </a>
                        )}
                      </div>
                    </div>
                    <button className="btn btn-soft btn-sm" onClick={() => startBlock(st.min, st.title)} title="Iniciar cronômetro para esta tarefa">
                      ⏱ {st.min}m
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="row-between" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Terminou as atividades de hoje?</span>
              <button className="btn btn-primary" onClick={() => scrollToPhase(3)}>
                Ir para o Quiz (Passo 03) <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== PASSO 03: MINI-QUIZ DE FIXAÇÃO ==================== */}
      <section
        id="phase-3"
        className={`phase-card ${activePhase === 3 ? 'is-current' : ''} ${phase3Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 3 ? 4 : 3)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase3Done ? <Check size={18} /> : '03'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16.5 }}>
                Teste Rápido de Fixação ({answeredQuizCount}/{week.q.length} respondidas)
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                Confirme se você não cai nas pegadinhas de leitura de “{week.title}”.
              </div>
            </div>
          </div>
          {activePhase === 3 ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activePhase === 3 && (
          <div className="phase-body">
            {answeredQuizCount > 0 && (
              <div className="row-between" style={{ marginTop: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Responda sem medo de errar — a explicação aparece na hora.</span>
                <button className="btn btn-ghost btn-sm" onClick={() => onResetQuiz(week.w, week.q.length)}>
                  ↺ Refazer quiz
                </button>
              </div>
            )}

            {week.q.map((q, qi) => {
              const picked = state.quiz[`${week.w}-${qi}`];
              const answered = picked !== undefined;
              return (
                <div key={qi} className="quiz-q">
                  <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>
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
                      <b>{picked === q.a ? '✓ Acertou!' : '✗ Atenção:'}</b> {q.e}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="row-between" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Última etapa: encerrar o dia!</span>
              <button className="btn btn-primary" onClick={() => scrollToPhase(4)}>
                Ir para Fechamento (Passo 04) <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ==================== PASSO 04: FECHAMENTO & LAZER IMERSIVO ==================== */}
      <section
        id="phase-4"
        className={`phase-card ${activePhase === 4 ? 'is-current' : ''} ${phase4Done ? 'is-complete' : ''}`}
      >
        <button className="phase-header" onClick={() => setActivePhase(activePhase === 4 ? 1 : 4)}>
          <div className="row-gap" style={{ gap: 14 }}>
            <span className="phase-num">{phase4Done ? <Check size={18} /> : '04'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16.5 }}>Fechamento do Dia &amp; Lazer em Inglês</div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                Marque a sessão como concluída e some seus minutos extras jogando ou assistindo séries em inglês.
              </div>
            </div>
          </div>
          {activePhase === 4 ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {activePhase === 4 && (
          <div className="phase-body">
            <div className="card-soft" style={{ marginTop: 14, marginBottom: 14 }}>
              <strong style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>
                ⚡ Bônus de Imersão (o que acelera você até B2 Alto / C1)
              </strong>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 10 }}>
                Jogou em inglês ou assistiu filme/série com legenda em inglês fora do estudo? Clique para somar ao seu total anual:
              </p>
              <div className="row-gap">
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(30, 'Jogo em inglês')}>
                  +30 min 🎮 Jogo
                </button>
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(45, 'Filme / Série EN')}>
                  +45 min 🎬 Filme / Série
                </button>
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(20, 'Leitura livre')}>
                  +20 min 📖 Leitura
                </button>
                <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(60, 'Maratona EN')}>
                  +60 min 🔥 Maratona
                </button>
              </div>
            </div>

            <div className="field">
              <label>Nota rápida do dia (opcional — qual jogo, filme ou texto você usou?)</label>
              <textarea
                className="textarea"
                rows={2}
                value={state.notes[session.id] || ''}
                onChange={(e) => onSaveNote(session.id, e.target.value)}
                placeholder="Ex: Joguei 40 min de Hades em inglês / Assisti 1 episódio com legenda EN…"
              />
            </div>

            <div className="row-gap">
              <button className={`btn btn-lg ${isDone ? 'btn-soft' : 'btn-ok'}`} style={{ flex: 1 }} onClick={handleCompleteAndNext}>
                <CheckCircle2 size={18} />
                {isDone ? 'Desmarcar este dia' : 'Concluir Dia e Avançar para o Próximo →'}
              </button>
              {session.isExam && (
                <button className="btn btn-accent btn-lg" onClick={() => onNavigate('progress')}>
                  Lançar notas do Check-up →
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
