import { useMemo, useState } from 'react';
import { Award, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type { AppState, MonthEval } from '../types';
import { MONTHS, SESSIONS } from '../data/curriculum';
import { evaluatePlacement, PLACEMENT_QUESTIONS, type CefrLevel } from '../data/immersionGuide';
import { isCardMastered } from '../lib/fsrs';
import { brDate, computeStudyStreak, pad } from '../lib/utils';

interface Props {
  state: AppState;
  onUpdateEval: (month: number, field: keyof MonthEval, val: string) => void;
  onSavePlacement: (res: { level: CefrLevel; score: number; total: number }) => void;
  onOpenWeek: (weekNum: number) => void;
}

export function ProgressModule({ state, onUpdateEval, onSavePlacement, onOpenWeek }: Props) {
  const [testOpen, setTestOpen] = useState(false);
  const [testAnswers, setTestAnswers] = useState<Record<number, number>>({});

  // Métricas compostas para estimar nível real (A1 -> A2 -> B1 -> B2 -> C1)
  const totals = useMemo(() => {
    let studyMin = 0;
    let immersionMin = 0;
    let reviews = 0;
    Object.values(state.activity).forEach((d) => {
      studyMin += d.studyMin || 0;
      immersionMin += d.immersionMin || 0;
      reviews += d.reviews || 0;
    });
    const hoursTotal = Number(((studyMin + immersionMin) / 60).toFixed(1));
    const mastered = state.cards.filter(isCardMastered).length;
    const knownWordsCount = (state.knownWords || []).length;
    const vocabTotal = mastered + knownWordsCount;
    const doneSessions = SESSIONS.filter((s) => state.done[s.id]).length;

    // Índice composto realista rumo ao B2 Alto / C1 (0..100)
    const hoursScore = Math.min(35, (hoursTotal / 550) * 35);
    const vocabScore = Math.min(30, (vocabTotal / 2500) * 30);
    const wpmScore = Math.min(15, (Math.max(0, state.bestWpm - 90) / 90) * 15);
    const sessScore = Math.min(20, (doneSessions / 313) * 20);
    const overall = Math.round(hoursScore + vocabScore + wpmScore + sessScore);

    const level =
      overall >= 78 ? 'C1 · Compreensão Fluente' :
      overall >= 52 ? 'B2 Alto · Autônomo em Jogos e Filmes' :
      overall >= 26 ? 'B1 Sólido · Leitor Independente' :
      overall >= 10 ? 'A2 · Base em Consolidação' :
      'A1 · Primeiros Passos';

    const streak = computeStudyStreak(state.activity);
    const milestones = [
      { id: 'm1', title: 'Primeiro passo', sub: `${doneSessions}/1 sessão`, unlocked: doneSessions >= 1 },
      { id: 'm2', title: 'Ritmo de 7 dias', sub: `${streak.longest}/7 dias`, unlocked: streak.longest >= 7 },
      { id: 'm3', title: '100 revisões FSRS', sub: `${reviews}/100 rev.`, unlocked: reviews >= 100 },
      { id: 'm4', title: '100 palavras', sub: `${vocabTotal}/100 pal.`, unlocked: vocabTotal >= 100 },
      { id: 'm5', title: 'Leitor ativo', sub: `${state.wordsReadTotal.toLocaleString('pt-BR')}/10.000`, unlocked: state.wordsReadTotal >= 10000 },
      { id: 'm6', title: 'Legendas B1', sub: `${state.bestWpm || 0}/140 WPM`, unlocked: state.bestWpm >= 140 },
      { id: 'm7', title: 'Cinema C1', sub: `${state.bestWpm || 0}/175 WPM`, unlocked: state.bestWpm >= 175 },
      { id: 'm8', title: 'Semestre 1 (B1+)', sub: `${doneSessions}/156 sessões`, unlocked: doneSessions >= 156 }
    ];
    return { studyMin, immersionMin, hoursTotal, reviews, mastered, knownWordsCount, vocabTotal, doneSessions, overall, level, streak, milestones };
  }, [state]);

  // Diagnóstico de nivelamento (10 questões A1→C1)
  const answeredCount = Object.keys(testAnswers).length;
  const testCompleted = answeredCount === PLACEMENT_QUESTIONS.length;
  const testScore = testCompleted
    ? PLACEMENT_QUESTIONS.filter((q, idx) => testAnswers[idx] === q.a).length
    : 0;
  const testDiagnosis = testCompleted ? evaluatePlacement(testScore) : null;

  const handleFinishPlacement = () => {
    if (!testDiagnosis) return;
    onSavePlacement({ level: testDiagnosis.level, score: testScore, total: PLACEMENT_QUESTIONS.length });
  };

  // Mapa de calor dos últimos 364 dias (52 semanas x 7 dias)
  const heatmapCols = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - 363);
    const cols: { date: string; level: number; tip: string }[][] = [];
    let curCol: { date: string; level: number; tip: string }[] = [];

    for (let i = 0; i < 364; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const act = state.activity[iso];
      const totalMin = (act?.studyMin || 0) + (act?.immersionMin || 0) + (act?.reviews || 0) * 0.5;
      const lvl = totalMin >= 90 ? 4 : totalMin >= 55 ? 3 : totalMin >= 20 ? 2 : totalMin > 0 ? 1 : 0;
      const tip = `${brDate(iso)}: ${act?.studyMin || 0}m estudo · ${act?.immersionMin || 0}m lazer · ${act?.reviews || 0} revisões`;
      curCol.push({ date: iso, level: lvl, tip });
      if (curCol.length === 7) {
        cols.push(curCol);
        curCol = [];
      }
    }
    if (curCol.length) cols.push(curCol);
    return cols;
  }, [state.activity]);

  // Gráfico SVG dos 12 meses
  const W = 780, H = 220, padL = 42, padR = 18, padT = 20, padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xFor = (i: number) => padL + (i / 11) * plotW;
  const yFor = (pct: number) => padT + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH;

  const readPts: { x: number; y: number; val: number }[] = [];
  const practicalPts: { x: number; y: number; val: number }[] = [];
  MONTHS.forEach((mo, idx) => {
    const ev = state.evals[mo.m] || {};
    if (ev.read !== undefined && ev.read !== '') {
      readPts.push({ x: xFor(idx), y: yFor(Number(ev.read)), val: Number(ev.read) });
    }
    const subs = [ev.game, ev.movie, ev.gram].filter((v) => v !== undefined && v !== '').map(Number);
    if (subs.length) {
      const avg = (subs.reduce((a, b) => a + b, 0) / subs.length) * 20;
      practicalPts.push({ x: xFor(idx), y: yFor(avg), val: Math.round(avg) });
    }
  });
  const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">PAINEL DE EVOLUÇÃO &amp; CHECK-UPS MENSAIS</span>
          <h1 className="page-title">Seu Progresso até o C1</h1>
          <p className="page-desc">
            Acompanhe suas horas reais (estudo + jogos/filmes), vocabulário conhecido, teste de nível e os check-ups de fim de mês.
          </p>
        </div>
      </div>

      {/* MEDIDOR DE NÍVEL RUMO AO B2 / C1 */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>ESTIMATIVA REAL DE COMPREENSÃO</span>
            <h2 style={{ fontSize: 28, marginTop: 4 }}>{totals.level}</h2>
          </div>
          <span className="badge b-ok" style={{ fontSize: 14, padding: '6px 14px' }}>
            Índice C1: {totals.overall} / 100
          </span>
        </div>

        <div className="mini-progress" style={{ height: 10, background: 'var(--bg-subtle)' }}>
          <div className="mini-progress-fill" style={{ width: `${Math.max(4, totals.overall)}%` }} />
        </div>

        <div className="topbar-metrics" style={{ marginTop: 16, marginBottom: 0 }}>
          <div className="card-soft">
            <div className="kpi-label">Horas e Sequência</div>
            <div className="kpi-val">{totals.hoursTotal} h</div>
            <div className="kpi-sub">
              Sequência: {totals.streak.current}d · Recorde: {totals.streak.longest}d (dom. livre)
            </div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Palavras Lidas no Leitor</div>
            <div className="kpi-val">{state.wordsReadTotal.toLocaleString('pt-BR')}</div>
            <div className="kpi-sub">
              {state.bestReadingWpm ? `Melhor ritmo: ${state.bestReadingWpm} WPM` : 'Meta anual: 250.000 palavras'}
            </div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Vocabulário Dominado</div>
            <div className="kpi-val">{totals.vocabTotal.toLocaleString('pt-BR')}</div>
            <div className="kpi-sub">{totals.mastered} Anki · {totals.knownWordsCount} Leitor ({totals.reviews} rev.)</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Recorde de Legendas</div>
            <div className="kpi-val">{state.bestWpm ? `${state.bestWpm} WPM` : '—'}</div>
            <div className="kpi-sub">Alvo cinema C1: 175+ WPM</div>
          </div>
        </div>
      </div>

      {/* MARCOS DESBLOQUEADOS (CONQUISTAS REAIS SEM INFANTILIZAR) */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>MARCOS DE EVOLUÇÃO</span>
            <h3 style={{ fontSize: 19, marginTop: 2 }}>Conquistas Reais</h3>
          </div>
          <span className="badge b-neutral">
            {totals.milestones.filter((m) => m.unlocked).length} / {totals.milestones.length} desbloqueados
          </span>
        </div>
        <div className="milestone-grid">
          {totals.milestones.map((ms) => (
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

      {/* TESTE RÁPIDO DE NIVELAMENTO RECEPTIVO (A1 → C1) */}
      <div className="card">
        <div className="row-between">
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>DIAGNÓSTICO DE LEITURA (10 QUESTÕES · A1→C1)</span>
            <h3 style={{ fontSize: 20, marginTop: 2 }}>Teste de Nivelamento Rápido</h3>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 3 }}>
              {state.placement
                ? `Último resultado salvo: Nível ${state.placement.level} (${state.placement.score}/${state.placement.total}). Refaça a cada trimestre para medir seu salto.`
                : 'Descubra em 3 minutos qual é o seu nível real de compreensão em leitura, jogos e legendas.'}
            </p>
          </div>
          <div className="row-gap">
            {state.placement && (
              <span className="badge b-ok">
                <Award size={13} /> Nível {state.placement.level}
              </span>
            )}
            <button
              className={`btn btn-sm ${testOpen ? 'btn-soft' : 'btn-primary'}`}
              onClick={() => setTestOpen((v) => !v)}
            >
              {testOpen ? 'Fechar teste' : state.placement ? 'Refazer teste' : 'Fazer teste agora'}
            </button>
          </div>
        </div>

        {testOpen && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                Respondidas: {answeredCount} / {PLACEMENT_QUESTIONS.length}
              </span>
              {answeredCount > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={() => setTestAnswers({})}>
                  <RotateCcw size={13} /> Limpar respostas
                </button>
              )}
            </div>

            {PLACEMENT_QUESTIONS.map((q, qi) => {
              const picked = testAnswers[qi];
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
                      <button
                        key={oi}
                        className={`quiz-opt ${cls}`}
                        disabled={answered}
                        onClick={() => setTestAnswers((prev) => ({ ...prev, [qi]: oi }))}
                      >
                        {opt}
                      </button>
                    );
                  })}
                  {answered && (
                    <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink-soft)' }}>
                      <b>{picked === q.a ? 'Correto:' : 'Explicação:'}</b> {q.e}
                    </div>
                  )}
                </div>
              );
            })}

            {testCompleted && testDiagnosis && (
              <div className="card-soft" style={{ marginTop: 16, borderColor: 'var(--brand)' }}>
                <div className="row-between" style={{ marginBottom: 8 }}>
                  <div>
                    <span className="kpi-label" style={{ color: 'var(--brand)' }}>RESULTADO DO DIAGNÓSTICO</span>
                    <h3 style={{ fontSize: 22, marginTop: 2 }}>
                      Nível {testDiagnosis.level} · {testScore}/{PLACEMENT_QUESTIONS.length} acertos
                    </h3>
                  </div>
                  <CheckCircle2 size={24} color="var(--ok)" />
                </div>
                <p style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 12 }}>{testDiagnosis.summary}</p>
                <div className="row-gap">
                  <button className="btn btn-primary btn-sm" onClick={handleFinishPlacement}>
                    Salvar resultado no perfil
                  </button>
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      handleFinishPlacement();
                      onOpenWeek(testDiagnosis.suggestedWeek);
                    }}
                  >
                    Abrir Semana {testDiagnosis.suggestedWeek} <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MAPA DE CALOR ANUAL */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <h3>Mapa de Constância (Últimos 12 meses)</h3>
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
          <span><b style={{ color: 'var(--brand)' }}>●</b> Leitura de Texto (%)</span>
          <span><b style={{ color: 'var(--accent)' }}>●</b> Média Jogos + Legendas + Gramática (%)</span>
          <span><b>---</b> 60% (base) e 85% (pronto para subir nível)</span>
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

      {/* 12 CHECK-UPS */}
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
                <span className="badge b-neutral">{done}/{ms.length}</span>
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
    </div>
  );
}
