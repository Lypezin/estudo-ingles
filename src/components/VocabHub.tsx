import { useMemo, useState } from 'react';
import { Layers, BookA, PackagePlus, Volume2, Plus, Check, Undo2, PauseCircle, PlayCircle, CopyCheck, Trash2 } from 'lucide-react';
import type { AppState, DeckName, LexiconStatus, Rating, SRSCard } from '../types';
import { EXPANDED_VOCAB_PACKS } from '../data/vocab/expandedPacks';
import { ALL_DECKS } from '../data/starterDecks';
import { AnkiModule } from './AnkiModule';
import { normalizeWord, plural, speakEnglish } from '../lib/utils';

export type VocabSubView = 'anki' | 'dictionary' | 'packs';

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
  onDeleteLexicon,
  onNotify
}: Props) {
  const [subView, setSubView] = useState<VocabSubView>(initialSubView);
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
      {/* SUB-NAVEGAÇÃO + BARRA RÁPIDA DE DESFAZER / GESTÃO ANKI PRO */}
      <div className="row-between" style={{ marginBottom: 16 }}>
        <div className="row-gap">
          <button className={`btn btn-sm ${subView === 'anki' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('anki')}>
            <Layers size={14} /> Anki FSRS ({state.cards.length})
          </button>
          <button className={`btn btn-sm ${subView === 'dictionary' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('dictionary')}>
            <BookA size={14} /> Dicionário Pessoal ({Object.keys(state.lexicon || {}).length})
          </button>
          <button className={`btn btn-sm ${subView === 'packs' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('packs')}>
            <PackagePlus size={14} /> Coleções Progressivas ({EXPANDED_VOCAB_PACKS.length})
          </button>
        </div>

        {subView === 'anki' && (
          <div className="row-gap">
            {canUndoReview && (
              <button className="btn btn-accent btn-sm" onClick={onUndoReview}>
                <Undo2 size={14} /> Desfazer última revisão
              </button>
            )}
            <button
              className={`btn btn-sm ${showManageTools ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => setShowManageTools((v) => !v)}
            >
              <CopyCheck size={14} /> Gestão em lote ({suspendedCount} susp. · {duplicateGroups.length} dupl.)
            </button>
          </div>
        )}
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
          <div className="page-intro">
            <div>
              <span className="page-kicker">DICIONÁRIO PESSOAL · 7 ESTÁGIOS DE DOMÍNIO</span>
              <h1 className="page-title">Seu Léxico Unificado</h1>
              <p className="page-desc">
                Todas as palavras e expressões consultadas em textos, legendas e jogos ficam registradas aqui com exemplos, frequência de exposição e controle de status.
              </p>
            </div>
          </div>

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

      {/* ==================== 3. COLEÇÕES PROGRESSIVAS (DESBLOQUEIO CONTROLADO) ==================== */}
      {subView === 'packs' && (
        <div>
          <div className="page-intro">
            <div>
              <span className="page-kicker">EXPANSÃO CONTROLADA · SEM SOBRECARREGAR SUA FILA</span>
              <h1 className="page-title">Coleções Progressivas de Vocabulário</h1>
              <p className="page-desc">
                Desbloqueie pacotes temáticos conforme seu nível avança — incluindo palavras multi-sentidos e inglês técnico de Engenharia de Software.
              </p>
            </div>
          </div>

          <div className="grid-even">
            {EXPANDED_VOCAB_PACKS.map((pack) => {
              const existingIds = new Set(state.cards.map((c) => c.id));
              const alreadyAdded = pack.cards.filter((c) => existingIds.has(c.id)).length;
              const isFull = alreadyAdded === pack.cards.length;
              return (
                <div key={pack.id} className="card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="row-between">
                    <span className="badge b-text">Nível {pack.level}</span>
                    <span className="badge b-neutral">{alreadyAdded}/{pack.cards.length} no Anki</span>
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
                    {isFull ? <><Check size={14} /> Pacote já desbloqueado</> : <><PackagePlus size={14} /> Desbloquear +{pack.cards.length - alreadyAdded} cartões</>}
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
