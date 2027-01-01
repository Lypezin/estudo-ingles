import { useMemo, useState } from 'react';
import { Layers, BookA, PackagePlus, Volume2, Plus, Check, Undo2, PauseCircle, PlayCircle, CopyCheck, Trash2, Network } from 'lucide-react';
import type { AppState, DeckName, LexiconSense, LexiconStatus, Rating, SRSCard } from '../types';
import { CONFUSABLE_CLUSTERS, POLYSEMY_ENTRIES, WORD_FAMILIES } from '../data/lexicalExplorer';
import { EXPANDED_VOCAB_PACKS } from '../data/vocab/expandedPacks';
import { ALL_DECKS } from '../data/starterDecks';
import { AnkiModule } from './AnkiModule';
import { normalizeWord, plural, speakEnglish } from '../lib/utils';

export type VocabSubView = 'anki' | 'dictionary' | 'explorer' | 'packs';

interface Props {
  state: AppState;
  canUndoReview: boolean;
  initialSubView?: VocabSubView;
  initialSearch?: string;
  onReview: (cardId: string, rating: Rating) => void;
  onUndoReview: () => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; notes?: string; source: SRSCard['source'] }) => void;
  onAddCardsBatch: (cards: SRSCard[]) => number;
  onUpdateCard: (cardId: string, patch: { deck: DeckName; term: string; context: string; meaning: string; notes: string }) => void;
  onDeleteCard: (cardId: string) => void;
  onToggleSuspendCard: (cardId: string) => void;
  onBatchUpdateCards: (cardIds: string[], action: { deck?: DeckName; suspended?: boolean; addTag?: string; remove?: boolean }) => void;
  onToggleAutoSpeak: () => void;
  onUpsertLexicon: (p: {
    word: string;
    status?: LexiconStatus;
    meaning?: string;
    example?: { en: string; pt?: string; source: string };
  }) => void;
  onUpsertLexiconSense?: (word: string, sense: Omit<LexiconSense, 'updatedAt'>) => void;
  onDeleteLexicon?: (word: string) => void;
  onNotify: (msg: string) => void;
}

const LEX_STATUS_LABELS: Record<LexiconStatus, { label: string; cls: string }> = {
  unknown: { label: 'Desconhecida', cls: 'b-neutral' },
  encountered: { label: 'Encontrada', cls: 'b-text' },
  learning: { label: 'Em aprendizado', cls: 'b-game' },
  familiar: { label: 'Familiar', cls: 'b-movie' },
  consolidated: { label: 'Consolidada', cls: 'b-ok' },
  needs_review: { label: 'Precisa revisar', cls: 'b-exam' },
  ignored: { label: 'Ignorada', cls: 'b-neutral' }
};

export function VocabHub({
  state,
  canUndoReview,
  initialSubView = 'anki',
  initialSearch = '',
  onReview,
  onUndoReview,
  onAddCard,
  onAddCardsBatch,
  onUpdateCard,
  onDeleteCard,
  onToggleSuspendCard,
  onBatchUpdateCards,
  onToggleAutoSpeak,
  onUpsertLexicon,
  onUpsertLexiconSense,
  onDeleteLexicon,
  onNotify
}: Props) {
  const [subView, setSubView] = useState<VocabSubView>(initialSubView);
  const [explorerTab, setExplorerTab] = useState<'senses' | 'families' | 'confusables'>(() => {
    if (initialSubView !== 'explorer' || !initialSearch.trim()) return 'senses';
    const q = initialSearch.trim().toLowerCase();
    if (POLYSEMY_ENTRIES.some((e) => `${e.word} ${e.senses.map((s) => s.meaningPt).join(' ')}`.toLowerCase().includes(q))) {
      return 'senses';
    }
    if (WORD_FAMILIES.some((f) => `${f.baseWord} ${f.members.map((m) => `${m.word} ${m.pt}`).join(' ')}`.toLowerCase().includes(q))) {
      return 'families';
    }
    if (CONFUSABLE_CLUSTERS.some((c) => `${c.title} ${c.items.map((i) => `${i.word} ${i.pt}`).join(' ')}`.toLowerCase().includes(q))) {
      return 'confusables';
    }
    return 'senses';
  });
  const [explorerQuery, setExplorerQuery] = useState(initialSubView === 'explorer' ? initialSearch : '');
  const [dictQuery, setDictQuery] = useState(initialSubView === 'dictionary' ? initialSearch : '');
  const [dictStatus, setDictStatus] = useState<'ALL' | LexiconStatus>('ALL');
  const [newWord, setNewWord] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newExample, setNewExample] = useState('');

  // Ferramentas avançadas Anki Pro (desfazer, duplicatas, lote)
  const [showManageTools, setShowManageTools] = useState(false);
  const [manageQuery, setManageQuery] = useState('');
  const [manageFilter, setManageFilter] = useState<'all' | 'suspended' | 'duplicates'>('all');
  const [selectedCardIds, setSelectedCardIds] = useState<Record<string, boolean>>({});
  const [batchDeck, setBatchDeck] = useState<DeckName>('Minhas Minerações');

  const lexiconList = useMemo(() => {
    const q = dictQuery.trim().toLocaleLowerCase('pt-BR');
    return Object.values(state.lexicon || {})
      .filter((entry) => {
        if (dictStatus !== 'ALL' && entry.status !== dictStatus) return false;
        if (!q) return true;
        return `${entry.word} ${entry.display} ${entry.meaning}`.toLocaleLowerCase('pt-BR').includes(q);
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [state.lexicon, dictQuery, dictStatus]);

  // Detector de duplicatas no Anki
  const duplicateGroups = useMemo(() => {
    const byTerm = new Map<string, SRSCard[]>();
    for (const c of state.cards) {
      const k = normalizeWord(c.term);
      if (!k) continue;
      const arr = byTerm.get(k) || [];
      arr.push(c);
      byTerm.set(k, arr);
    }
    return Array.from(byTerm.values()).filter((arr) => arr.length > 1);
  }, [state.cards]);

  const duplicateIdSet = useMemo(() => new Set(duplicateGroups.flat().map((c) => c.id)), [duplicateGroups]);
  const managedCards = useMemo(() => {
    const q = manageQuery.trim().toLocaleLowerCase('pt-BR');
    return state.cards.filter((c) => {
      if (manageFilter === 'suspended' && !c.suspended) return false;
      if (manageFilter === 'duplicates' && !duplicateIdSet.has(c.id)) return false;
      if (!q) return true;
      return `${c.term} ${c.meaning} ${c.deck}`.toLocaleLowerCase('pt-BR').includes(q);
    });
  }, [state.cards, manageQuery, manageFilter, duplicateIdSet]);

  const suspendedCount = state.cards.filter((c) => c.suspended).length;
  const chosenIds = Object.keys(selectedCardIds).filter((id) => selectedCardIds[id]);

  const handleAddLexiconSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim()) return;
    onUpsertLexicon({
      word: newWord,
      meaning: newMeaning.trim(),
      status: 'learning',
      example: newExample.trim() ? { en: newExample.trim(), source: 'Dicionário Pessoal' } : undefined
    });
    setNewWord('');
    setNewMeaning('');
    setNewExample('');
  };

  return (
    <div>
      {/* CABEÇALHO UNIFICADO DE VOCABULÁRIO */}
      <div className="page-intro">
        <div>
          <span className="page-kicker">Vocabulário</span>
          <h1 className="page-title">Anki, Léxico e Sentidos</h1>
          <p className="page-desc">
            Revisão espaçada FSRS com recuperação ativa, dicionário pessoal unificado, sentidos múltiplos, famílias de palavras e pacotes progressivos.
          </p>
        </div>
        {subView === 'anki' && (
          <div className="row-gap">
            {canUndoReview && (
              <button className="btn btn-accent btn-sm" onClick={onUndoReview}>
                <Undo2 size={14} /> Desfazer revisão
              </button>
            )}
            <button
              className={`btn btn-sm ${showManageTools ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => setShowManageTools((v) => !v)}
            >
              <CopyCheck size={14} /> Gestão em lote
            </button>
          </div>
        )}
      </div>

      {/* SUB-NAVEGAÇÃO EDITORIAL */}
      <div className="subnav-bar" role="tablist" aria-label="Subseções de Vocabulário">
        <button className={`subnav-tab ${subView === 'anki' ? 'active' : ''}`} onClick={() => setSubView('anki')}>
          <Layers size={14} /> Anki FSRS <span className="subnav-count">{state.cards.length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'dictionary' ? 'active' : ''}`} onClick={() => setSubView('dictionary')}>
          <BookA size={14} /> Dicionário <span className="subnav-count">{Object.keys(state.lexicon || {}).length}</span>
        </button>
        <button className={`subnav-tab ${subView === 'explorer' ? 'active' : ''}`} onClick={() => setSubView('explorer')}>
          <Network size={14} /> Explorador &amp; Sentidos
        </button>
        <button className={`subnav-tab ${subView === 'packs' ? 'active' : ''}`} onClick={() => setSubView('packs')}>
          <PackagePlus size={14} /> Coleções <span className="subnav-count">{EXPANDED_VOCAB_PACKS.length}</span>
        </button>
      </div>

      {/* PAINEL DE GESTÃO AVANÇADA ANKI PRO (SUSPENDER, DUPLICATAS, LOTE) */}
      {subView === 'anki' && showManageTools && (
        <div className="card">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div>
              <h3 style={{ fontSize: 18 }}>Gestão Avançada do Baralho</h3>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                Suspenda cartões temporariamente, resolva duplicatas ou mova vários cartões de baralho de uma vez.
              </p>
            </div>
            {chosenIds.length > 0 && (
              <div className="row-gap">
                <select className="select" style={{ width: 'auto', padding: '5px 8px' }} value={batchDeck} onChange={(e) => setBatchDeck(e.target.value as DeckName)}>
                  {ALL_DECKS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    onBatchUpdateCards(chosenIds, { deck: batchDeck });
                    setSelectedCardIds({});
                  }}
                >
                  Mover ({chosenIds.length})
                </button>
                <button
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    onBatchUpdateCards(chosenIds, { suspended: true });
                    setSelectedCardIds({});
                  }}
                >
                  Suspender
                </button>
                <button
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    onBatchUpdateCards(chosenIds, { suspended: false });
                    setSelectedCardIds({});
                  }}
                >
                  Reativar
                </button>
                <button
                  className="btn btn-err btn-sm"
                  onClick={() => {
                    if (
                      typeof window !== 'undefined' &&
                      !window.confirm(`Excluir permanentemente ${plural(chosenIds.length, 'cartão selecionado', 'cartões selecionados')}?`)
                    ) {
                      return;
                    }
                    onBatchUpdateCards(chosenIds, { remove: true });
                    setSelectedCardIds({});
                  }}
                >
                  Excluir ({chosenIds.length})
                </button>
              </div>
            )}
          </div>

          <div className="row-gap" style={{ marginBottom: 10 }}>
            <input
              type="search"
              className="input"
              style={{ flex: '1 1 220px', padding: '6px 10px', fontSize: 13 }}
              value={manageQuery}
              onChange={(e) => setManageQuery(e.target.value)}
              placeholder="Filtrar todos os cartões por termo, tradução ou baralho…"
            />
            <button className={`chip ${manageFilter === 'all' ? 'active' : ''}`} onClick={() => setManageFilter('all')}>
              Todos ({state.cards.length})
            </button>
            <button className={`chip ${manageFilter === 'suspended' ? 'active' : ''}`} onClick={() => setManageFilter('suspended')}>
              Suspensos ({suspendedCount})
            </button>
            <button className={`chip ${manageFilter === 'duplicates' ? 'active' : ''}`} onClick={() => setManageFilter('duplicates')}>
              Duplicatas ({duplicateIdSet.size})
            </button>
          </div>

          {duplicateGroups.length > 0 && (
            <div className="callout-trap" style={{ margin: '0 0 12px' }}>
              <strong>{plural(duplicateGroups.length, 'termo com possível duplicata', 'termos com possíveis duplicatas')}:</strong>{' '}
              {duplicateGroups.map((g) => g[0].term).join(', ')}. Clique no filtro “Duplicatas” acima para revisar.
            </div>
          )}

          <div style={{ maxHeight: 280, overflowY: 'auto', display: 'grid', gap: 6 }}>
            {managedCards.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: '20px 10px', fontSize: 13 }}>
                Nenhum cartão encontrado neste filtro.
              </div>
            ) : (
              managedCards.map((c) => (
              <div key={c.id} className="row-between" style={{ padding: '7px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <label className="row-gap" style={{ cursor: 'pointer', fontSize: 13.5 }}>
                  <input
                    type="checkbox"
                    checked={!!selectedCardIds[c.id]}
                    onChange={() => setSelectedCardIds((prev) => ({ ...prev, [c.id]: !prev[c.id] }))}
                  />
                  <b>{c.term}</b>
                  <span className="badge b-neutral">{c.deck}</span>
                  {c.suspended && <span className="badge b-exam">Suspenso</span>}
                </label>
                <button className="btn btn-ghost btn-sm" onClick={() => onToggleSuspendCard(c.id)}>
                  {c.suspended ? <><PlayCircle size={13} /> Reativar</> : <><PauseCircle size={13} /> Suspender</>}
                </button>
              </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================== 1. ANKI FSRS ==================== */}
      {subView === 'anki' && (
        <AnkiModule
          state={state}
          initialSearch={initialSubView === 'anki' ? initialSearch : ''}
          onReview={onReview}
          onAddCard={onAddCard}
          onAddCardsBatch={onAddCardsBatch}
          onUpdateCard={onUpdateCard}
          onDeleteCard={onDeleteCard}
          onToggleAutoSpeak={onToggleAutoSpeak}
          onNotify={onNotify}
        />
      )}

      {/* ==================== 2. DICIONÁRIO PESSOAL UNIFICADO ==================== */}
      {subView === 'dictionary' && (
        <div>
          <div className="card">
            <form onSubmit={handleAddLexiconSubmit} className="row-gap" style={{ marginBottom: 14 }}>
              <input className="input" style={{ flex: '1 1 160px' }} value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="Nova palavra/expressão EN…" />
              <input className="input" style={{ flex: '1 1 200px' }} value={newMeaning} onChange={(e) => setNewMeaning(e.target.value)} placeholder="Significado em PT…" />
              <input className="input" style={{ flex: '1 1 220px' }} value={newExample} onChange={(e) => setNewExample(e.target.value)} placeholder="Frase de contexto (opcional)…" />
              <button className="btn btn-primary btn-sm" type="submit">
                <Plus size={14} /> Adicionar
              </button>
            </form>

            <div className="row-gap" style={{ marginBottom: 12 }}>
              <input
                type="search"
                className="input"
                style={{ flex: '1 1 240px' }}
                value={dictQuery}
                onChange={(e) => setDictQuery(e.target.value)}
                placeholder="Buscar no seu dicionário pessoal…"
              />
              {(['ALL', 'encountered', 'learning', 'familiar', 'consolidated', 'needs_review', 'ignored'] as const).map((st) => (
                <button key={st} className={`chip ${dictStatus === st ? 'active' : ''}`} onClick={() => setDictStatus(st)}>
                  {st === 'ALL' ? 'Todos' : LEX_STATUS_LABELS[st].label}
                </button>
              ))}
            </div>

            {lexiconList.length > 0 ? (
              <div style={{ display: 'grid', gap: 10 }}>
                {lexiconList.map((entry) => (
                  <div key={entry.word} className="card-soft">
                    <div className="row-between" style={{ marginBottom: 6 }}>
                      <div className="row-gap">
                        <strong style={{ fontSize: 16, color: 'var(--brand-ink)' }}>{entry.display}</strong>
                        {entry.phonetic && <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>{entry.phonetic}</span>}
                        <span className={`badge ${LEX_STATUS_LABELS[entry.status].cls}`}>{LEX_STATUS_LABELS[entry.status].label}</span>
                        <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                          {entry.exposures}x vista
                        </span>
                      </div>
                      <div className="row-gap">
                        <select
                          className="select"
                          style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                          value={entry.status}
                          onChange={(e) => onUpsertLexicon({ word: entry.word, status: e.target.value as LexiconStatus })}
                          aria-label={`Status de ${entry.word}`}
                        >
                          {(Object.keys(LEX_STATUS_LABELS) as LexiconStatus[]).map((st) => (
                            <option key={st} value={st}>{LEX_STATUS_LABELS[st].label}</option>
                          ))}
                        </select>
                        <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(entry.display, state.settings.audioRate, state.settings.audioVoiceName)}>
                          <Volume2 size={14} />
                        </button>
                        <button
                          className="btn btn-soft btn-sm"
                          onClick={() =>
                            onAddCard({
                              deck: 'Minhas Minerações',
                              term: entry.display,
                              context: entry.examples[0]?.en || '',
                              meaning: entry.meaning || 'Revise o significado',
                              source: 'Mineração'
                            })
                          }
                        >
                          <Plus size={13} /> Anki
                        </button>
                        {onDeleteLexicon && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => onDeleteLexicon(entry.word)}
                            title="Remover do dicionário pessoal"
                            aria-label={`Remover ${entry.display}`}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                    {entry.meaning && <div style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 4 }}>{entry.meaning}</div>}
                    {entry.examples.slice(0, 2).map((ex, i) => (
                      <div key={i} style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                        “{ex.en}” ({ex.source})
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 28 }}>
                Nenhuma palavra registrada neste filtro. Consulte palavras no Leitor ou em Legendas para construir seu dicionário pessoal.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 2B. EXPLORADOR LEXICAL & DICIONÁRIO POR SENTIDOS ==================== */}
      {subView === 'explorer' && (
        <div>
          <div className="card">
            <div className="row-between" style={{ marginBottom: 16 }}>
              <div className="row-gap">
                <button className={`chip ${explorerTab === 'senses' ? 'active' : ''}`} onClick={() => setExplorerTab('senses')}>
                  Sentidos Independentes ({POLYSEMY_ENTRIES.length})
                </button>
                <button className={`chip ${explorerTab === 'families' ? 'active' : ''}`} onClick={() => setExplorerTab('families')}>
                  Famílias de Palavras ({WORD_FAMILIES.length})
                </button>
                <button className={`chip ${explorerTab === 'confusables' ? 'active' : ''}`} onClick={() => setExplorerTab('confusables')}>
                  Palavras Confundidas ({CONFUSABLE_CLUSTERS.length})
                </button>
              </div>
              <input
                type="search"
                className="input"
                style={{ width: 240 }}
                value={explorerQuery}
                onChange={(e) => setExplorerQuery(e.target.value)}
                placeholder="Filtrar palavra ou sentido…"
              />
            </div>

            {explorerTab === 'senses' && (
              <div className="flat-list">
                {POLYSEMY_ENTRIES.filter((p) => {
                  const q = explorerQuery.trim().toLowerCase();
                  if (!q) return true;
                  return `${p.word} ${p.senses.map((s) => `${s.meaningPt} ${s.exampleEn}`).join(' ')}`.toLowerCase().includes(q);
                }).map((entry) => {
                  const lexEntry = state.lexicon?.[entry.word];
                  return (
                    <div key={entry.word} className="flat-list-row" style={{ padding: '18px 0' }}>
                      <div className="row-between" style={{ marginBottom: 10 }}>
                        <div className="row-gap">
                          <strong style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600 }}>{entry.word}</strong>
                          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                            Nível {entry.level} · {entry.senses.length} sentidos
                          </span>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(entry.word, state.settings.audioRate, state.settings.audioVoiceName)}>
                          <Volume2 size={14} /> Ouvir
                        </button>
                      </div>
                      <div className="flat-list" style={{ paddingLeft: 12, borderLeft: '2px solid var(--rule)' }}>
                        {entry.senses.map((s) => {
                          const savedSense = lexEntry?.structuredSenses?.find((x) => x.id === s.id);
                          const st: LexiconStatus = savedSense?.status || 'encountered';
                          const dotColor =
                            st === 'consolidated' ? 'var(--ok)' :
                            st === 'familiar' ? 'var(--blue)' :
                            st === 'learning' ? 'var(--gold)' :
                            'var(--border-strong)';
                          return (
                            <div key={s.id} className="flat-list-row" style={{ padding: '9px 0' }}>
                              <div className="row-between" style={{ marginBottom: 3 }}>
                                <div className="row-gap" style={{ gap: 8 }}>
                                  <span className="status-dot" style={{ background: dotColor }} title={LEX_STATUS_LABELS[st].label} />
                                  <strong style={{ fontSize: 14.5 }}>{s.meaningPt}</strong>
                                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                                    {s.pos} · {s.contextTag}
                                  </span>
                                </div>
                                <div className="row-gap" style={{ gap: 6 }}>
                                  {onUpsertLexiconSense && (
                                    <select
                                      className="select"
                                      style={{ width: 'auto', padding: '3px 8px', fontSize: 12 }}
                                      value={st}
                                      onChange={(e) =>
                                        onUpsertLexiconSense(entry.word, {
                                          id: s.id,
                                          meaning: s.meaningPt,
                                          partOfSpeech: s.pos,
                                          context: s.exampleEn,
                                          status: e.target.value as LexiconStatus
                                        })
                                      }
                                      aria-label={`Status do sentido ${s.meaningPt} de ${entry.word}`}
                                    >
                                      <option value="encountered">Encontrada</option>
                                      <option value="learning">Em aprendizado</option>
                                      <option value="familiar">Familiar</option>
                                      <option value="consolidated">Consolidada</option>
                                    </select>
                                  )}
                                  <button
                                    className="btn btn-ghost btn-sm"
                                    style={{ border: '1px solid var(--border)' }}
                                    onClick={() =>
                                      onAddCard({
                                        deck: 'Multi-Sentidos & Phrasal Verbs',
                                        term: `${entry.word} (${s.contextTag})`,
                                        context: s.exampleEn,
                                        meaning: s.meaningPt,
                                        source: 'Texto'
                                      })
                                    }
                                  >
                                    <Plus size={12} /> Anki
                                  </button>
                                </div>
                              </div>
                              <div style={{ fontSize: 13.5, fontStyle: 'italic', paddingLeft: 15 }}>“{s.exampleEn}”</div>
                              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', paddingLeft: 15 }}>{s.examplePt}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {explorerTab === 'families' && (
              <div style={{ display: 'grid', gap: 14 }}>
                {WORD_FAMILIES.filter((f) => {
                  const q = explorerQuery.trim().toLowerCase();
                  if (!q) return true;
                  return `${f.baseWord} ${f.coreMeaningPt} ${f.members.map((m) => m.word).join(' ')}`.toLowerCase().includes(q);
                }).map((fam) => (
                  <div key={fam.id} className="card-soft" style={{ background: 'var(--surface)' }}>
                    <div className="row-between" style={{ marginBottom: 8 }}>
                      <div>
                        <span className="badge b-text" style={{ marginRight: 6 }}>{fam.level}</span>
                        <strong style={{ fontSize: 18, color: 'var(--brand-ink)' }}>{fam.baseWord}</strong>
                        <span style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginLeft: 8 }}>— {fam.coreMeaningPt}</span>
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{fam.members.length} derivados</span>
                    </div>
                    <div className="grid-even" style={{ marginBottom: 8 }}>
                      {fam.members.map((m) => (
                        <div key={m.word} className="card-soft" style={{ padding: '8px 10px' }}>
                          <div className="row-between">
                            <strong>{m.word} <small style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>({m.pos})</small></strong>
                            <button
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '2px 6px' }}
                              onClick={() =>
                                onAddCard({
                                  deck: 'Alta Frequência B1→C1',
                                  term: m.word,
                                  context: m.exampleEn,
                                  meaning: m.pt,
                                  source: 'Texto'
                                })
                              }
                            >
                              <Plus size={12} /> Anki
                            </button>
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--brand-ink)' }}>{m.pt}</div>
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontStyle: 'italic' }}>“{m.exampleEn}”</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      <b>Colocações comuns:</b> {fam.collocations.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {explorerTab === 'confusables' && (
              <div style={{ display: 'grid', gap: 14 }}>
                {CONFUSABLE_CLUSTERS.filter((cl) => {
                  const q = explorerQuery.trim().toLowerCase();
                  if (!q) return true;
                  return `${cl.title} ${cl.tipPt} ${cl.items.map((i) => `${i.word} ${i.pt}`).join(' ')}`.toLowerCase().includes(q);
                }).map((cl) => (
                  <div key={cl.id} className="card-soft" style={{ background: 'var(--surface)' }}>
                    <div className="row-between" style={{ marginBottom: 6 }}>
                      <strong style={{ fontSize: 17 }}>{cl.title}</strong>
                      <span className="badge b-exam">{cl.level}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--gold)', marginBottom: 10 }}>{cl.tipPt}</p>
                    <div className="grid-even">
                      {cl.items.map((it) => (
                        <div key={it.word} className="card-soft" style={{ padding: '8px 10px' }}>
                          <div className="row-between">
                            <strong style={{ color: 'var(--brand-ink)' }}>{it.word} <small style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>({it.pos})</small></strong>
                            <button className="btn btn-ghost btn-sm" style={{ padding: '2px 5px' }} onClick={() => speakEnglish(it.word, state.settings.audioRate, state.settings.audioVoiceName)}>
                              <Volume2 size={12} />
                            </button>
                          </div>
                          <div style={{ fontSize: 13 }}>{it.pt}</div>
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontStyle: 'italic' }}>“{it.exampleEn}”</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 3. COLEÇÕES PROGRESSIVAS (DESBLOQUEIO CONTROLADO) ==================== */}
      {subView === 'packs' && (
        <div>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 14 }}>
            Desbloqueie coleções temáticas conforme avança — incluindo palavras com múltiplos sentidos e inglês técnico de Engenharia de Software.
          </p>

          <div className="grid-even">
            {EXPANDED_VOCAB_PACKS.map((pack) => {
              const existingIds = new Set(state.cards.map((c) => c.id));
              const deletedIds = new Set(state.deletedCardIds || []);
              const alreadyAdded = pack.cards.filter((c) => existingIds.has(c.id)).length;
              const userDeleted = pack.cards.filter((c) => !existingIds.has(c.id) && deletedIds.has(c.id)).length;
              const unlockableCount = pack.cards.length - alreadyAdded - userDeleted;
              const isFull = unlockableCount <= 0;
              return (
                <div key={pack.id} className="card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="row-between">
                    <span className="badge b-text">Nível {pack.level}</span>
                    <span className="badge b-neutral">
                      {alreadyAdded}/{pack.cards.length} no Anki{userDeleted > 0 ? ` · ${userDeleted} excluído(s)` : ''}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 19 }}>{pack.name}</h3>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', flex: 1 }}>{pack.description}</p>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    Exemplos: {pack.cards.slice(0, 4).map((c) => c.term).join(' · ')}
                  </div>
                  <button
                    className={`btn btn-sm ${isFull ? 'btn-soft' : 'btn-primary'}`}
                    disabled={isFull}
                    onClick={() => onAddCardsBatch(pack.cards)}
                  >
                    {isFull ? <><Check size={14} /> Pacote já desbloqueado</> : <><PackagePlus size={14} /> Desbloquear +{unlockableCount} cartões</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
