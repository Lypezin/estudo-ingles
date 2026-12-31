import { useMemo, useState } from 'react';
import { Plus, Trash2, Clock, Star } from 'lucide-react';
import type { AppState, CefrLevel, ImmersionCategory, ImmersionRecord, ImmersionShelf } from '../types';

interface Props {
  state: AppState;
  onUpsertRecord: (rec: Omit<ImmersionRecord, 'id' | 'updatedAt'> & { id?: string }) => void;
  onDeleteRecord: (id: string) => void;
}

const CATEGORIES: ImmersionCategory[] = ['Jogo', 'Filme', 'Série', 'Livro', 'Artigo', 'Canal', 'Documentação'];
const SHELVES: { id: 'ALL' | ImmersionShelf; label: string }[] = [
  { id: 'ALL', label: 'Todos' },
  { id: 'consuming', label: 'Consumindo' },
  { id: 'want', label: 'Quero consumir' },
  { id: 'completed', label: 'Concluídos' },
  { id: 'favorite', label: 'Favoritos' },
  { id: 'dropped', label: 'Abandonados' }
];

export function MyImmersionModule({ state, onUpsertRecord, onDeleteRecord }: Props) {
  const [shelfFilter, setShelfFilter] = useState<'ALL' | ImmersionShelf>('ALL');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ImmersionCategory>('Jogo');
  const [level, setLevel] = useState<CefrLevel>('B1');
  const [shelf, setShelf] = useState<ImmersionShelf>('consuming');
  const [progressText, setProgressText] = useState('');
  const [minutesLogged, setMinutesLogged] = useState('30');
  const [languageUsed, setLanguageUsed] = useState('Inglês');
  const [subtitlesUsed, setSubtitlesUsed] = useState('Legenda em inglês');
  const [selfComp, setSelfComp] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [notes, setNotes] = useState('');

  const items = useMemo(
    () =>
      (state.immersionLog || []).filter((it) => shelfFilter === 'ALL' || it.shelf === shelfFilter),
    [state.immersionLog, shelfFilter]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onUpsertRecord({
      title: title.trim(),
      category,
      level,
      shelf,
      progressText: progressText.trim() || 'Iniciado',
      minutesLogged: Math.max(0, Number(minutesLogged) || 0),
      languageUsed,
      subtitlesUsed,
      selfComprehension: selfComp,
      wordsFound: [],
      notes: notes.trim(),
      startedAt: new Date().toISOString()
    });
    setTitle('');
    setProgressText('');
    setNotes('');
    setShowForm(false);
  };

  return (
    <div className="card">
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <span className="kpi-label" style={{ color: 'var(--brand)' }}>CENTRAL MINHA IMERSÃO · BIBLIOTECA EXTERNA</span>
          <h2 style={{ fontSize: 22, marginTop: 2 }}>Seus Jogos, Filmes, Séries, Livros e Docs</h2>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
          <Plus size={14} /> {showForm ? 'Fechar formulário' : 'Registrar mídia'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card-soft" style={{ marginBottom: 16 }}>
          <div className="grid-even">
            <div className="field">
              <label>Título *</label>
              <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Baldur's Gate 3 / Severance / React Docs" />
            </div>
            <div className="field">
              <label>Progresso (episódio, capítulo ou fase)</label>
              <input className="input" value={progressText} onChange={(e) => setProgressText(e.target.value)} placeholder="Ex: Ep 3/10 · Ato 1 · Cap 4" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <div className="field">
              <label>Categoria</label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value as ImmersionCategory)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Nível</label>
              <select className="select" value={level} onChange={(e) => setLevel(e.target.value as CefrLevel)}>
                {(['A1', 'A2', 'B1', 'B2', 'C1'] as CefrLevel[]).map((lv) => <option key={lv} value={lv}>{lv}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Estante</label>
              <select className="select" value={shelf} onChange={(e) => setShelf(e.target.value as ImmersionShelf)}>
                {SHELVES.filter((s) => s.id !== 'ALL').map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Minutos praticados</label>
              <input className="input" type="number" min={0} value={minutesLogged} onChange={(e) => setMinutesLogged(e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <div className="field">
              <label>Idioma</label>
              <input className="input" value={languageUsed} onChange={(e) => setLanguageUsed(e.target.value)} />
            </div>
            <div className="field">
              <label>Legendas</label>
              <input className="input" value={subtitlesUsed} onChange={(e) => setSubtitlesUsed(e.target.value)} />
            </div>
            <div className="field">
              <label>Compreensão (1 a 5)</label>
              <select className="select" value={selfComp} onChange={(e) => setSelfComp(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Anotações (opcional)</label>
            <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="O que foi fácil ou difícil…" />
          </div>
          <button className="btn btn-primary btn-sm" type="submit">Salvar em Minha Imersão</button>
        </form>
      )}

      <div className="row-gap" style={{ marginBottom: 14 }}>
        {SHELVES.map((s) => (
          <button key={s.id} className={`chip ${shelfFilter === s.id ? 'active' : ''}`} onClick={() => setShelfFilter(s.id)}>
            {s.label}
          </button>
        ))}
      </div>

      {items.length > 0 ? (
        <div className="grid-even">
          {items.map((it) => (
            <div key={it.id} className="card-soft" style={{ background: 'var(--surface)' }}>
              <div className="row-between" style={{ marginBottom: 6 }}>
                <div className="row-gap">
                  <span className="badge b-game">{it.category}</span>
                  <span className="badge b-neutral">{it.level}</span>
                </div>
                <div className="row-gap">
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => onUpsertRecord({ ...it, minutesLogged: it.minutesLogged + 30 })}
                    title="Somar +30 minutos nesta mídia"
                  >
                    <Clock size={12} /> +30m
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => onDeleteRecord(it.id)} title="Excluir" aria-label={`Excluir ${it.title}`}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <strong style={{ fontSize: 16 }}>{it.title}</strong>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 3 }}>
                {it.progressText} · {it.minutesLogged} min · {it.subtitlesUsed}
              </div>
              <div className="row-between" style={{ marginTop: 8, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Star size={12} color="var(--gold)" /> Compreensão: {it.selfComprehension}/5
                </span>
                <select
                  className="select"
                  style={{ width: 'auto', padding: '3px 7px', fontSize: 11.5 }}
                  value={it.shelf}
                  onChange={(e) => onUpsertRecord({ ...it, shelf: e.target.value as ImmersionShelf })}
                >
                  {SHELVES.filter((s) => s.id !== 'ALL').map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
              {it.notes && <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6 }}>{it.notes}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 26 }}>
          Nenhum conteúdo externo cadastrado nesta estante ainda. Clique em “Registrar mídia” para acompanhar seus jogos, filmes, séries e livros em inglês.
        </div>
      )}
    </div>
  );
}
