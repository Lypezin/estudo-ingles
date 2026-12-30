import { useEffect, useMemo, useState } from 'react';
import { Volume2, Plus, Download, Upload, Trash2, Layers, CheckCircle2, Sparkles } from 'lucide-react';
import type { AppState, DeckName, Rating, SRSCard } from '../types';
import { ALL_DECKS } from '../data/starterDecks';
import { isCardDue, isCardMastered, previewCardRatings } from '../lib/fsrs';
import { downloadTextFile, speakEnglish } from '../lib/utils';

interface Props {
  state: AppState;
  onReview: (cardId: string, rating: Rating) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; notes?: string; source: SRSCard['source'] }) => void;
  onDeleteCard: (cardId: string) => void;
  onToggleAutoSpeak: () => void;
  onNotify: (msg: string) => void;
}

export function AnkiModule({ state, onReview, onAddCard, onDeleteCard, onToggleAutoSpeak, onNotify }: Props) {
  const [selectedDeck, setSelectedDeck] = useState<'ALL' | DeckName>('ALL');
  const [subView, setSubView] = useState<'study' | 'browse' | 'add'>('study');
  const [flipped, setFlipped] = useState(false);
  const [search, setSearch] = useState('');

  // Form para novo cartão
  const [term, setTerm] = useState('');
  const [context, setContext] = useState('');
  const [meaning, setMeaning] = useState('');
  const [notes, setNotes] = useState('');
  const [deck, setDeck] = useState<DeckName>('Minhas Minerações');
  const [source, setSource] = useState<SRSCard['source']>('Jogo');

  const now = new Date();

  const deckFiltered = useMemo(
    () => (selectedDeck === 'ALL' ? state.cards : state.cards.filter((c) => c.deck === selectedDeck)),
    [state.cards, selectedDeck]
  );

  // Prioridade da fila: 1) Em aprendizado/reaprendizado vencidos, 2) Revisões vencidas, 3) Novos (até 15 por sessão)
  const queue = useMemo(() => {
    const dueLearning = deckFiltered.filter((c) => (c.state === 1 || c.state === 3) && isCardDue(c, now));
    const dueReview = deckFiltered.filter((c) => c.state === 2 && isCardDue(c, now));
    const newCards = deckFiltered.filter((c) => c.state === 0);
    return [...dueLearning, ...dueReview, ...newCards];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckFiltered, state.reviewLogs.length]);

  const currentCard = queue[0] || null;
  const previews = useMemo(() => (currentCard ? previewCardRatings(currentCard) : null), [currentCard]);

  // Estatísticas globais
  const dueCount = state.cards.filter((c) => c.state !== 0 && isCardDue(c, now)).length;
  const newCount = state.cards.filter((c) => c.state === 0).length;
  const masteredCount = state.cards.filter(isCardMastered).length;
  const recentLogs = state.reviewLogs.slice(0, 100);
  const retentionPct = recentLogs.length
    ? Math.round((recentLogs.filter((l) => l.rating >= 2).length / recentLogs.length) * 100)
    : 0;

  // Previsão dos próximos 7 dias
  const forecast = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + i);
      const next = new Date(d.getTime() + 86400000);
      const count = state.cards.filter((c) => {
        if (c.state === 0) return false;
        const t = new Date(c.due).getTime();
        return i === 0 ? t < next.getTime() : t >= d.getTime() && t < next.getTime();
      }).length;
      const lbl = i === 0 ? 'Hoje' : new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(d).slice(0, 3);
      return { lbl, count };
    });
    return days;
  }, [state.cards]);

  // Atalhos de teclado estilo Anki (Espaço = virar, 1-4 = avaliar)
  useEffect(() => {
    if (subView !== 'study' || !currentCard) return;
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => {
          const next = !f;
          if (next && state.autoSpeak) speakEnglish(currentCard.context || currentCard.term);
          return next;
        });
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleRate(Number(e.key) as Rating);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subView, currentCard, flipped, state.autoSpeak]);

  const handleRate = (r: Rating) => {
    if (!currentCard) return;
    onReview(currentCard.id, r);
    setFlipped(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !meaning.trim()) return;
    onAddCard({ deck, term, context, meaning, notes, source });
    setTerm('');
    setContext('');
    setMeaning('');
    setNotes('');
    setSubView('browse');
  };

  const handleExportTSV = () => {
    const clean = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim();
    const lines = state.cards.map((c) => {
      const front = c.context ? `${clean(c.term)} — "${clean(c.context)}"` : clean(c.term);
      const back = `${clean(c.meaning)}${c.notes ? ` (${clean(c.notes)})` : ''} [${clean(c.deck)}]`;
      return `${front}\t${back}`;
    });
    downloadTextFile(lines.join('\n'), 'lexis-2027-anki.tsv', 'text/tab-separated-values;charset=utf-8');
    onNotify('Baralhos exportados em formato .tsv compatível com o Anki!');
  };

  const handleImportTSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = text.split(/\r?\n/).filter((l) => l.includes('\t'));
    let added = 0;
    for (const row of rows) {
      const [front, back] = row.split('\t');
      if (front?.trim() && back?.trim()) {
        onAddCard({
          deck: 'Minhas Minerações',
          term: front.trim().slice(0, 90),
          context: front.trim().length > 90 ? front.trim() : '',
          meaning: back.trim(),
          source: 'Mineração'
        });
        added++;
      }
    }
    e.target.value = '';
    onNotify(added ? `${added} cartões importados para Minhas Minerações!` : 'Nenhum par separado por TAB encontrado.');
  };

  const browseList = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('pt-BR');
    return deckFiltered.filter(
      (c) => !q || `${c.term} ${c.context} ${c.meaning} ${c.deck}`.toLocaleLowerCase('pt-BR').includes(q)
    );
  }, [deckFiltered, search]);

  const maxForecast = Math.max(1, ...forecast.map((f) => f.count));

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">REPETIÇÃO ESPAÇADA · MOTOR FSRS-5</span>
          <h1 className="page-title">Anki Próprio</h1>
          <p className="page-desc">
            Faça 10 min por dia: leia a frase, aperte <b>Espaço</b> para revelar o significado e avalie de <b>1 a 4</b>. O sistema agenda o dia exato de revisar antes de você esquecer.
          </p>
        </div>
      </div>

      {/* BARRA SUPERIOR DE ESTATÍSTICAS FSRS */}
      <div className="topbar-metrics">
        <div className="kpi-card">
          <div className="kpi-label">Revisões p/ Hoje</div>
          <div className="kpi-val" style={{ color: dueCount > 0 ? 'var(--accent)' : 'var(--ok)' }}>
            {dueCount}
          </div>
          <div className="kpi-sub">Motor FSRS (retenção alvo 90%)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Cartões Novos</div>
          <div className="kpi-val">{newCount}</div>
          <div className="kpi-sub">Total no banco: {state.cards.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Dominados (14d+)</div>
          <div className="kpi-val" style={{ color: 'var(--brand)' }}>
            {masteredCount}
          </div>
          <div className="kpi-sub">Meta B2→C1: 4.000+ expressões</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Taxa de Retenção</div>
          <div className="kpi-val">{recentLogs.length ? `${retentionPct}%` : '—'}</div>
          <div className="kpi-sub">Últimas {recentLogs.length} revisões</div>
        </div>
      </div>

      {/* SELETOR DE BARALHOS + ABAS INTERNAS */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="row-gap">
            <button className={`btn btn-sm ${subView === 'study' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('study')}>
              <Sparkles size={14} /> Estudar Fila ({queue.length})
            </button>
            <button className={`btn btn-sm ${subView === 'browse' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('browse')}>
              <Layers size={14} /> Explorar Cartões ({deckFiltered.length})
            </button>
            <button className={`btn btn-sm ${subView === 'add' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('add')}>
              <Plus size={14} /> Novo Cartão
            </button>
          </div>
          <div className="row-gap">
            <button className={`btn btn-sm ${state.autoSpeak ? 'btn-primary' : 'btn-soft'}`} onClick={onToggleAutoSpeak}>
              <Volume2 size={14} /> Auto-áudio: {state.autoSpeak ? 'ON' : 'OFF'}
            </button>
            <button className="btn btn-soft btn-sm" onClick={handleExportTSV}>
              <Download size={14} /> .TSV
            </button>
            <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Importar .TSV
              <input type="file" accept=".tsv,.txt" hidden onChange={handleImportTSV} />
            </label>
          </div>
        </div>

        <div className="row-gap" style={{ marginBottom: 16 }}>
          <button className={`chip ${selectedDeck === 'ALL' ? 'active' : ''}`} onClick={() => { setSelectedDeck('ALL'); setFlipped(false); }}>
            Todos os Baralhos ({state.cards.length})
          </button>
          {ALL_DECKS.map((d) => {
            const cnt = state.cards.filter((c) => c.deck === d).length;
            return (
              <button key={d} className={`chip ${selectedDeck === d ? 'active' : ''}`} onClick={() => { setSelectedDeck(d); setFlipped(false); }}>
                {d} ({cnt})
              </button>
            );
          })}
        </div>

        {/* MODO 1: ESTUDO FSRS */}
        {subView === 'study' && (
          <div>
            {currentCard && previews ? (
              <div className="anki-stage">
                <div className="row-between" style={{ width: '100%' }}>
                  <span className="badge b-neutral">{currentCard.deck}</span>
                  <div className="row-gap">
                    <span className="badge b-game">
                      {currentCard.state === 0 ? 'Novo' : currentCard.state === 2 ? `Revisão (${currentCard.scheduledDays}d)` : 'Aprendendo'}
                    </span>
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => speakEnglish(currentCard.context || currentCard.term)}
                      title="Ouvir frase em inglês"
                    >
                      <Volume2 size={15} /> Ouvir
                    </button>
                  </div>
                </div>

                <div style={{ margin: '18px 0' }}>
                  <div className="anki-term">{currentCard.term}</div>
                  {currentCard.context && <div className="anki-context">“{currentCard.context}”</div>}
                </div>

                {!flipped ? (
                  <div style={{ width: '100%', maxWidth: 420 }}>
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '13px 20px', fontSize: 15.5 }}
                      onClick={() => {
                        setFlipped(true);
                        if (state.autoSpeak) speakEnglish(currentCard.context || currentCard.term);
                      }}
                    >
                      Mostrar significado (Espaço)
                    </button>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 8 }}>
                      Tente entender o sentido da frase inteira antes de virar. Atalhos: Espaço + teclas 1, 2, 3, 4.
                    </p>
                  </div>
                ) : (
                  <div className="anki-answer">
                    <div className="anki-meaning">{currentCard.meaning}</div>
                    {currentCard.notes && (
                      <p style={{ fontSize: 13.5, color: 'var(--gold)', marginTop: 6 }}>💡 {currentCard.notes}</p>
                    )}
                    <div className="anki-ratings">
                      <button className="rate-btn rate-1" onClick={() => handleRate(1)}>
                        1 · Errei <span>{previews[1]}</span>
                      </button>
                      <button className="rate-btn rate-2" onClick={() => handleRate(2)}>
                        2 · Difícil <span>{previews[2]}</span>
                      </button>
                      <button className="rate-btn rate-3" onClick={() => handleRate(3)}>
                        3 · Bom <span>{previews[3]}</span>
                      </button>
                      <button className="rate-btn rate-4" onClick={() => handleRate(4)}>
                        4 · Fácil <span>{previews[4]}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="card-soft" style={{ textAlign: 'center', padding: 36 }}>
                <CheckCircle2 size={38} color="var(--ok)" style={{ marginBottom: 8 }} />
                <h3>Fila zerada neste baralho!</h3>
                <p style={{ color: 'var(--ink-soft)', marginTop: 6 }}>
                  Todas as revisões devidas agora foram concluídas. Use o Leitor Interativo para minerar novas expressões reais ou escolha outro baralho acima.
                </p>
              </div>
            )}

            {/* PREVISÃO DE 7 DIAS */}
            <div className="card-soft" style={{ marginTop: 18 }}>
              <div className="row-between" style={{ marginBottom: 10 }}>
                <strong style={{ fontSize: 14 }}>Previsão de Revisões (Próximos 7 dias)</strong>
                <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Algoritmo FSRS-5</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, alignItems: 'end', height: 96 }}>
                {forecast.map((f, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-soft)' }}>{f.count}</span>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 34,
                        height: `${Math.max(6, Math.round((f.count / maxForecast) * 58))}px`,
                        borderRadius: 6,
                        background: idx === 0 ? 'var(--accent)' : 'var(--brand)'
                      }}
                    />
                    <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{f.lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MODO 2: EXPLORAR / BUSCAR CARTÕES */}
        {subView === 'browse' && (
          <div>
            <input
              type="search"
              className="input"
              style={{ marginBottom: 14 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar termo em inglês, frase ou tradução…"
            />
            <div style={{ display: 'grid', gap: 10 }}>
              {browseList.map((c) => (
                <div key={c.id} className="card-soft">
                  <div className="row-between">
                    <div className="row-gap">
                      <strong style={{ fontSize: 16, color: 'var(--brand-ink)' }}>{c.term}</strong>
                      <span className="badge b-neutral">{c.deck}</span>
                      {isCardMastered(c) && <span className="badge b-ok">Dominado ({c.scheduledDays}d)</span>}
                    </div>
                    <div className="row-gap">
                      <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(c.context || c.term)}>
                        <Volume2 size={14} />
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => onDeleteCard(c.id)} title="Excluir cartão">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {c.context && <p style={{ fontStyle: 'italic', margin: '5px 0', fontSize: 14 }}>“{c.context}”</p>}
                  <p style={{ color: 'var(--ink-soft)', fontSize: 14 }}>{c.meaning}</p>
                </div>
              ))}
              {!browseList.length && <p style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 24 }}>Nenhum cartão encontrado.</p>}
            </div>
          </div>
        )}

        {/* MODO 3: ADICIONAR NOVO CARTÃO */}
        {subView === 'add' && (
          <form onSubmit={handleAddSubmit} style={{ maxWidth: 620 }}>
            <div className="field">
              <label>Expressão / Palavra em inglês *</label>
              <input className="input" required value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Ex: pull off / stagger / however" />
            </div>
            <div className="field">
              <label>Frase real onde você viu (contexto de jogo, filme ou texto)</label>
              <input className="input" value={context} onChange={(e) => setContext(e.target.value)} placeholder="Ex: I can't believe we pulled that off!" />
            </div>
            <div className="field">
              <label>Significado em português *</label>
              <input className="input" required value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="Ex: Conseguir realizar algo difícil com sucesso" />
            </div>
            <div className="grid-even">
              <div className="field">
                <label>Baralho</label>
                <select className="select" value={deck} onChange={(e) => setDeck(e.target.value as DeckName)}>
                  {ALL_DECKS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Origem</label>
                <select className="select" value={source} onChange={(e) => setSource(e.target.value as SRSCard['source'])}>
                  <option value="Jogo">🎮 Jogo</option>
                  <option value="Legenda">🎬 Filme / Legenda</option>
                  <option value="Texto">📖 Texto / Artigo</option>
                  <option value="Mineração">⚡ Mineração</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Dica / Armadilha (opcional)</label>
              <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex: Cuidado para não confundir com..." />
            </div>
            <button className="btn btn-primary" type="submit">
              <Plus size={15} /> Criar cartão FSRS
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
