import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, Plus, CheckCircle2, ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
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

  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [timerSec, setTimerSec] = useState(steps[0].min * 60);
  const [timerBase, setTimerBase] = useState(steps[0].min * 60);
  const [timerLabel, setTimerLabel] = useState(`${steps[0].title} (${steps[0].min}m)`);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRevealed({});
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

  const nextPending = SESSIONS.find((s) => !state.done[s.id]);
  const badgeForKind: Record<string, string> = {
    text: 'b-text',
    gram: 'b-gram',
    game: 'b-game',
    movie: 'b-movie',
    free: 'b-free',
    exam: 'b-exam'
  };

  const handleCompleteAndNext = () => {
    const willComplete = !isDone;
    onToggleDone(session.id);
    if (willComplete) {
      const next = SESSIONS.find((s) => s.id !== session.id && !state.done[s.id]);
      if (next) onSelectSession(next.id);
    }
  };

  const examples: { k: 't' | 'g' | 'm'; badge: string; tag: string; source: SRSCard['source']; deck: DeckName; pair: [string, string] }[] = [
    { k: 't', badge: 'b-text', tag: '📖 Texto', source: 'Texto', deck: 'Alta Frequência B1→C1', pair: week.ex.t },
    { k: 'g', badge: 'b-game', tag: '🎮 Jogo', source: 'Jogo', deck: 'Jogos, RPG & Interfaces', pair: week.ex.g },
    { k: 'm', badge: 'b-movie', tag: '🎬 Legenda', source: 'Legenda', deck: 'Filmes & Legendas EN', pair: week.ex.m }
  ];

  const hasQuizAnswer = week.q.some((_, qi) => state.quiz[`${week.w}-${qi}`] !== undefined);

  return (
    <div className="grid-2">
      {/* COLUNA ESQUERDA: SESSÃO DO DIA */}
      <article className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <span className={`badge ${badgeForKind[session.kind]}`}>
              {session.icon} {session.label}
            </span>
            <span className="badge b-neutral">Alvo {session.level}</span>
            {isDone && <span className="badge b-ok">✓ Concluída</span>}
          </div>
          <div className="row-gap">
            {idx > 0 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx - 1].id)} title="Sessão anterior">
                <ArrowLeft size={14} /> Anterior
              </button>
            )}
            {idx < SESSIONS.length - 1 && (
              <button className="btn btn-soft btn-sm" onClick={() => onSelectSession(SESSIONS[idx + 1].id)} title="Próxima sessão">
                Próxima <ArrowRight size={14} />
              </button>
            )}
            {nextPending && nextPending.id !== session.id && (
              <button className="btn btn-ghost btn-sm" onClick={() => onSelectSession(nextPending.id)}>
                Pendente ({brDate(nextPending.id)})
              </button>
            )}
          </div>
        </div>

        <h2 style={{ fontSize: 'clamp(22px, 3vw, 29px)', textTransform: 'capitalize' }}>{longBrDate(session.id)}</h2>
        <div className="row-gap" style={{ color: 'var(--ink-soft)', fontSize: 13.5, marginTop: 4 }}>
          <span>
            Sessão <b>#{idx + 1}</b> / {SESSIONS.length}
          </span>
          <span>•</span>
          <span>{session.week === 0 ? 'Preparação Inicial' : `Semana ${pad(session.week)} · ${week.title}`}</span>
        </div>

        <div className="row-between" style={{ marginTop: 14 }}>
          <div className="pace-switch" role="group" aria-label="Ritmo da sessão">
            <button className={`pace-btn ${state.pace === '60' ? 'active' : ''}`} onClick={() => onSetPace('60')}>
              Padrão · 60 min
            </button>
            <button className={`pace-btn ${state.pace === '25' ? 'active' : ''}`} onClick={() => onSetPace('25')}>
              Express · 25 min
            </button>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            Estudo ativo: <b>{totalMins} min</b>
          </span>
        </div>

        {/* CRONÔMETRO INTEGRADO */}
        <div className="timer-bar">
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

        {/* BLOCOS DO DIA */}
        <ul className="step-list">
          {steps.map((st, i) => {
            const checked = !!state.stepDone[`${session.id}:${i}`];
            return (
              <li key={i} className={`step-item ${checked ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleStep(session.id, i)}
                  aria-label={`Concluir etapa ${i + 1}`}
                />
                <div>
                  <span className="step-min">{st.min} min</span>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{st.title}</div>
                  <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>{st.desc}</div>
                  <div className="row-gap" style={{ marginTop: 7 }}>
                    {st.actionTab && (
                      <button className="btn btn-primary btn-sm" onClick={() => onNavigate(st.actionTab!)}>
                        {st.actionText || 'Abrir módulo'} →
                      </button>
                    )}
                    {st.link && (
                      <a href={st.link} target="_blank" rel="noopener noreferrer" className="btn btn-soft btn-sm">
                        <ExternalLink size={13} /> {st.linkText || 'Abrir material'}
                      </a>
                    )}
                  </div>
                </div>
                <button className="btn btn-soft btn-sm" onClick={() => startBlock(st.min, st.title)}>
                  ⏱ {st.min}m
                </button>
              </li>
            );
          })}
        </ul>

        {/* RASTREADOR DE LAZER IMERSIVO (CHAVE DO B2 ALTO / C1!) */}
        <div className="immersion-box">
          <div className="row-between" style={{ marginBottom: 8 }}>
            <div>
              <strong style={{ fontSize: 14 }}>⚡ Bônus Lazer Imersivo (Meta B2→C1: +30 a 60 min/dia)</strong>
              <p style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                Jogou em inglês ou viu filme/série com legenda EN fora do estudo? Some aqui para seu mapa de calor e nível C1!
              </p>
            </div>
          </div>
          <div className="row-gap">
            <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(30, 'Jogo em inglês')}>
              +30m 🎮 Jogo
            </button>
            <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(45, 'Filme / Série EN')}>
              +45m 🎬 Filme/Série
            </button>
            <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(20, 'Leitura livre')}>
              +20m 📖 Leitura
            </button>
            <button className="btn btn-soft btn-sm" onClick={() => onLogImmersion(60, 'Sessão longa')}>
              +60m 🔥 Maratona
            </button>
          </div>
        </div>

        {/* DIÁRIO & CONCLUIR */}
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <div className="field">
            <label>Diário rápido da sessão (jogo, episódio ou artigo usado hoje)</label>
            <textarea
              className="textarea"
              rows={2}
              value={state.notes[session.id] || ''}
              onChange={(e) => onSaveNote(session.id, e.target.value)}
              placeholder="Ex: Joguei 40 min de Hades em inglês / Vi 1 ep de Severance com legenda EN…"
            />
          </div>
          <div className="row-gap">
            <button className={`btn ${isDone ? 'btn-soft' : 'btn-ok'}`} style={{ flex: 1 }} onClick={handleCompleteAndNext}>
              <CheckCircle2 size={16} />
              {isDone ? 'Desmarcar sessão' : 'Concluir sessão e avançar →'}
            </button>
            {session.isExam && (
              <button className="btn btn-accent" onClick={() => onNavigate('progress')}>
                Lançar Check-up →
              </button>
            )}
          </div>
        </div>
      </article>

      {/* COLUNA DIREITA: MINI-COLA + EXEMPLOS + QUIZ */}
      <aside className="card">
        <div className="row-between" style={{ marginBottom: 6 }}>
          <span className="kpi-label" style={{ color: 'var(--brand)' }}>
            {week.w === 0 ? 'SETUP 2027' : `MINI-COLA · SEMANA ${pad(week.w)} · NÍVEL ${week.tier}`}
          </span>
          <span className="badge b-neutral">{session.m <= 6 ? 'Semestre 1 · Base→B1' : 'Semestre 2 · B2→C1'}</span>
        </div>

        <h3 style={{ fontSize: 22, marginBottom: 5 }}>{week.title}</h3>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--brand)', marginBottom: 10 }}>{week.focus}</p>
        <p style={{ fontSize: 14.5 }}>{week.guide}</p>

        <div className="callout-trap">
          <strong style={{ display: 'block', fontSize: 11.5, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 3 }}>
            ⚠ Armadilha clássica ao ler
          </strong>
          {week.trap}
        </div>

        <h4 style={{ fontSize: 15.5, marginTop: 14, marginBottom: 8 }}>Exemplos reais (leia ou ouça antes de revelar)</h4>
        {examples.map((ex) => {
          const open = !!revealed[ex.k];
          return (
            <div key={ex.k} className="ex-row">
              <div className="row-between" style={{ marginBottom: 5 }}>
                <span className={`badge ${ex.badge}`}>{ex.tag}</span>
                <div className="row-gap">
                  <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(ex.pair[0])} title="Ouvir pronúncia natural">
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
                    title="Enviar esta frase direto para o Anki Próprio"
                  >
                    <Plus size={14} /> Anki
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setRevealed((r) => ({ ...r, [ex.k]: !r[ex.k] }))}>
                    {open ? 'Ocultar' : 'Revelar'}
                  </button>
                </div>
              </div>
              <div style={{ fontWeight: 600, fontSize: 14.5 }}>{ex.pair[0]}</div>
              {open && <div className="ex-pt">{ex.pair[1]}</div>}
            </div>
          );
        })}

        {/* MINI-QUIZ INTERATIVO */}
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <div className="row-between" style={{ marginBottom: 4 }}>
            <h4 style={{ fontSize: 16 }}>Mini-Quiz de Compreensão</h4>
            {hasQuizAnswer && (
              <button className="btn btn-ghost btn-sm" onClick={() => onResetQuiz(week.w, week.q.length)}>
                ↺ Refazer
              </button>
            )}
          </div>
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
                  <div style={{ marginTop: 8, fontSize: 13.5, color: 'var(--ink-soft)', padding: '8px 10px', borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                    <b>{picked === q.a ? '✓ Acertou!' : '✗ Atenção:'}</b> {q.e}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
