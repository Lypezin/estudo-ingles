import { useMemo, useState } from 'react';
import { Calendar, BookMarked, AlertTriangle } from 'lucide-react';
import type { AppState, StudySession } from '../types';
import { MONTHS, SESSIONS, WEEKS } from '../data/curriculum';
import { QUICK_REF_ENTRIES, type RefCategory } from '../data/quickReference';
import { brDate, pad } from '../lib/utils';

interface Props {
  state: AppState;
  selectedMonth: number;
  onSelectMonth: (m: number) => void;
  onOpenSession: (id: string) => void;
  onToggleDone: (id: string) => void;
}

const REF_CATEGORIES: ('Tudo' | RefCategory | '52 Armadilhas')[] = [
  'Tudo',
  'Falsos Amigos',
  'Conectores',
  'Contrações',
  'Modais e Prazos',
  '52 Armadilhas'
];

export function ScheduleModule({ state, selectedMonth, onSelectMonth, onOpenSession, onToggleDone }: Props) {
  const [viewMode, setViewMode] = useState<'calendar' | 'reference'>('calendar');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'game' | 'movie' | 'text' | 'exam'>('all');

  const [refQuery, setRefQuery] = useState('');
  const [refCat, setRefCat] = useState<'Tudo' | RefCategory | '52 Armadilhas'>('Tudo');

  const isFiltering = search.trim().length > 0 || filter !== 'all';

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('pt-BR');
    const pool = isFiltering ? SESSIONS : SESSIONS.filter((s) => s.m === selectedMonth);
    return pool.filter((s) => {
      if (filter === 'pending' && state.done[s.id]) return false;
      if (filter === 'game' && s.kind !== 'game') return false;
      if (filter === 'movie' && s.kind !== 'movie') return false;
      if (filter === 'text' && s.kind !== 'text' && s.kind !== 'free') return false;
      if (filter === 'exam' && !s.isExam) return false;
      if (!q) return true;
      const w = WEEKS[s.week];
      const hay = [
        s.id, brDate(s.id), s.dowName, s.monthName, s.label, s.level,
        `semana ${s.week}`, w.title, w.focus, w.guide, w.trap, w.ex.t[0], w.ex.g[0], w.ex.m[0]
      ]
        .join(' ')
        .toLocaleLowerCase('pt-BR');
      return hay.includes(q);
    });
  }, [search, filter, isFiltering, selectedMonth, state.done]);

  const groups = useMemo(() => {
    const out: { week: number; items: StudySession[] }[] = [];
    const seen = new Map<number, { week: number; items: StudySession[] }>();
    for (const s of filtered) {
      let g = seen.get(s.week);
      if (!g) {
        g = { week: s.week, items: [] };
        seen.set(s.week, g);
        out.push(g);
      }
      g.items.push(s);
    }
    return out;
  }, [filtered]);

  const filteredRefs = useMemo(() => {
    const q = refQuery.trim().toLocaleLowerCase('pt-BR');
    return QUICK_REF_ENTRIES.filter((r) => {
      if (refCat !== 'Tudo' && refCat !== '52 Armadilhas' && r.category !== refCat) return false;
      if (refCat === '52 Armadilhas') return false;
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

  const mo = MONTHS[selectedMonth - 1];

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">MAPA ANUAL · 52 SEMANAS (313 SESSÕES) + GUIA DE REFERÊNCIA</span>
          <h1 className="page-title">Trilha 2027 · A1 → C1</h1>
          <p className="page-desc">
            <b>Jan–Jun:</b> gramática de leitura (A1→B1+). <b>Jul–Dez:</b> acelerador B2→C1. Alterne para Consulta Rápida sempre que travar em uma regra durante um jogo ou filme.
          </p>
        </div>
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

      {/* ALTERNADOR: MAPA 2027 vs CONSULTA RÁPIDA DE LEITURA */}
      <div className="row-gap" style={{ marginBottom: 18 }}>
        <button
          className={`btn btn-sm ${viewMode === 'calendar' ? 'btn-primary' : 'btn-soft'}`}
          onClick={() => setViewMode('calendar')}
        >
          <Calendar size={14} /> Mapa 2027 (313 sessões)
        </button>
        <button
          className={`btn btn-sm ${viewMode === 'reference' ? 'btn-primary' : 'btn-soft'}`}
          onClick={() => setViewMode('reference')}
        >
          <BookMarked size={14} /> Consulta Rápida (Regras e Falsos Amigos)
        </button>
      </div>

      {viewMode === 'reference' ? (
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
              Nenhum item encontrado para essa busca.
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          {/* 12 MESES */}
          <div className="month-strip">
            {MONTHS.map((m) => {
              const ms = SESSIONS.filter((s) => s.m === m.m);
              const done = ms.filter((s) => state.done[s.id]).length;
              const pct = Math.round((done / ms.length) * 100);
              return (
                <button
                  key={m.m}
                  className={`month-pill ${selectedMonth === m.m && !isFiltering ? 'active' : ''}`}
                  onClick={() => {
                    onSelectMonth(m.m);
                    setSearch('');
                    setFilter('all');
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

          {/* BUSCA GLOBAL + FILTROS */}
          <div className="row-gap" style={{ marginBottom: 12 }}>
            <input
              type="search"
              className="input"
              style={{ flex: '1 1 240px' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tema, palavra EN (ex: unless, gonna) ou data…"
            />
            {(
              [
                ['all', 'Tudo'],
                ['pending', 'Pendentes'],
                ['game', 'Jogos'],
                ['movie', 'Legendas'],
                ['text', 'Textos'],
                ['exam', 'Check-ups']
              ] as const
            ).map(([k, lbl]) => (
              <button key={k} className={`chip ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>
                {lbl}
              </button>
            ))}
          </div>

          <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginBottom: 14 }}>
            {isFiltering
              ? `${filtered.length} sessão(ões) encontrada(s) em 2027.`
              : `${mo.name} · Semestre ${mo.semester} · Alvo ${mo.level} — ${mo.goal} (Check-up em ${brDate(mo.exam)})`}
          </p>

          {/* SEMANAS */}
          {groups.map((g) => {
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
                    <h3 style={{ fontSize: 19, marginTop: 2 }}>{w.title}</h3>
                    <div style={{ fontSize: 12.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-soft)' }}>{w.focus}</div>
                  </div>
                  <span className="badge b-neutral">Nível {w.tier}</span>
                </div>

                {g.items.map((s) => {
                  const done = !!state.done[s.id];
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
                        <span style={{ fontWeight: 600 }}>
                          {s.dowName} {brDate(s.id)} · {s.label}
                        </span>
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

          {!groups.length && (
            <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>
              Nenhuma sessão encontrada com esse filtro.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
