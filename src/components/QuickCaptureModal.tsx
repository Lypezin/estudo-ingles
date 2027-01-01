import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Inbox,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
  BookOpen,
  BookA
} from 'lucide-react';
import type { AppState, DeckName, LexiconStatus, QuickInboxItem, SRSCard } from '../types';
import { analyzeCustomSentence } from '../data/sentenceDecoder';
import { isCardMastered } from '../lib/fsrs';
import { getWordCandidates, lookupEnglishWord, normalizeWord } from '../lib/utils';

interface Props {
  open: boolean;
  state: AppState;
  onClose: () => void;
  onAddInbox: (p: Omit<QuickInboxItem, 'id' | 'createdAt' | 'processed'>) => void;
  onToggleInboxProcessed: (id: string) => void;
  onDeleteInbox: (id: string) => void;
  onAddCard: (p: {
    deck: DeckName;
    term: string;
    context: string;
    meaning: string;
    notes?: string;
    source: SRSCard['source'];
  }) => void;
  onUpsertLexicon: (p: {
    word: string;
    status?: LexiconStatus;
    meaning?: string;
    example?: { en: string; pt?: string; source: string };
  }) => void;
  onOpenInDecoder: (sentence: string) => void;
  onTurnIntoReading: (title: string, content: string) => void;
  onNotify: (msg: string) => void;
}

type BrowserTextDetector = {
  detect: (source: ImageBitmapSource) => Promise<{ rawValue?: string }[]>;
};

export function QuickCaptureModal({
  open,
  state,
  onClose,
  onAddInbox,
  onToggleInboxProcessed,
  onDeleteInbox,
  onAddCard,
  onUpsertLexicon,
  onOpenInDecoder,
  onTurnIntoReading,
  onNotify
}: Props) {
  const [tab, setTab] = useState<'capture' | 'ocr' | 'inbox'>('capture');
  const [text, setText] = useState('');
  const [context, setContext] = useState('');
  const [meaning, setMeaning] = useState('');
  const [source, setSource] = useState('Jogo');
  const [category, setCategory] = useState<NonNullable<QuickInboxItem['category']>>('Expressão');
  const [lookupHint, setLookupHint] = useState('');

  // OCR local sob demanda (Seção 26)
  const [ocrImageUrl, setOcrImageUrl] = useState<string>('');
  const [ocrStatus, setOcrStatus] = useState<string>('');
  const [ocrBusy, setOcrBusy] = useState(false);
  const [cropTopPct, setCropTopPct] = useState(0);
  const [cropBottomPct, setCropBottomPct] = useState(100);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const lookupSeqRef = useRef(0);
  const lookupAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
      if (ocrImageUrl) URL.revokeObjectURL(ocrImageUrl);
    };
  }, [ocrImageUrl]);

  // Análise lexical + estrutural instantânea do texto capturado (Seção 26 — 100% local)
  // Mantido acima do retorno condicional para respeitar rigorosamente as Rules of Hooks!
  const smartAnalysis = useMemo(() => {
    if (!open) return null;
    const raw = text.trim();
    if (raw.length < 4) return null;
    const tokens = (raw.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []).map((w) => w.toLowerCase());
    if (!tokens.length) return null;

    const knownSet = new Set<string>();
    for (const w of state.knownWords || []) knownSet.add(w.toLowerCase());
    for (const [k, entry] of Object.entries(state.lexicon || {})) {
      if (entry.status === 'familiar' || entry.status === 'consolidated' || entry.status === 'ignored') {
        knownSet.add(k.toLowerCase());
      }
    }
    for (const c of state.cards || []) {
      if (isCardMastered(c)) {
        const w = normalizeWord(c.term);
        if (w && !w.includes(' ')) knownSet.add(w);
      }
    }

    const STOP = new Set([
      'the', 'a', 'an', 'and', 'or', 'to', 'of', 'in', 'on', 'at', 'is', 'are', 'was', 'were',
      'be', 'for', 'it', 'this', 'that', 'with', 'as', 'by', 'from', 'you', 'i', 'we', 'they', 'he', 'she'
    ]);
    let knownHits = 0;
    const unknownUnique: string[] = [];
    const seenUnknown = new Set<string>();
    for (const tk of tokens) {
      const cands = getWordCandidates(tk);
      const isKnown = STOP.has(tk) || cands.some((c) => knownSet.has(c));
      if (isKnown) {
        knownHits++;
      } else if (tk.length >= 3 && !seenUnknown.has(tk)) {
        seenUnknown.add(tk);
        unknownUnique.push(tk);
      }
    }
    const coveragePct = Math.round((knownHits / tokens.length) * 100);
    const decoded = raw.split(/\s+/).length >= 4 ? analyzeCustomSentence(raw) : null;
    return {
      wordCount: tokens.length,
      coveragePct,
      unknownWords: unknownUnique.slice(0, 8),
      signals: decoded?.signals.slice(0, 4) || []
    };
  }, [open, text, state.knownWords, state.lexicon, state.cards]);

  if (!open) return null;

  const inboxItems = state.quickInbox || [];
  const pendingCount = inboxItems.filter((i) => !i.processed).length;

  const handleQuickLookup = async () => {
    const clean = normalizeWord(text);
    if (!clean) return;
    lookupAbortRef.current?.abort();
    const ctrl = new AbortController();
    lookupAbortRef.current = ctrl;
    const reqId = ++lookupSeqRef.current;
    setLookupHint('Consultando...');
    try {
      const res = await lookupEnglishWord(clean, ctrl.signal);
      if (reqId !== lookupSeqRef.current) return;
      const found = res.translationPt || res.definitionEn;
      setLookupHint(found || 'Nenhuma tradução rápida encontrada — preencha manualmente pelo contexto.');
      if (!meaning && found) setMeaning(found);
    } catch {
      if (reqId === lookupSeqRef.current) {
        setLookupHint('Consulta cancelada ou indisponível offline.');
      }
    }
  };

  const handleSaveInbox = () => {
    if (!text.trim()) return;
    onAddInbox({
      text: text.trim(),
      context: context.trim() || undefined,
      source: source.trim() || 'Jogo',
      meaning: meaning.trim() || undefined,
      category
    });
    setText('');
    setContext('');
    setMeaning('');
    setLookupHint('');
  };

  const handleDirectAnki = () => {
    if (!text.trim()) return;
    onAddCard({
      deck: source === 'Jogo' ? 'Jogos, RPG & Interfaces' : source === 'Filme/Série' ? 'Filmes & Legendas EN' : 'Minhas Minerações',
      term: text.trim().slice(0, 60),
      context: context.trim() || text.trim(),
      meaning: meaning.trim() || 'Traduzir/revisar no contexto',
      source: source === 'Jogo' ? 'Jogo' : source === 'Filme/Série' ? 'Legenda' : 'Mineração'
    });
    setText('');
    setContext('');
    setMeaning('');
  };

  const handleLoadImageBlob = (blob: Blob) => {
    if (ocrImageUrl) URL.revokeObjectURL(ocrImageUrl);
    const url = URL.createObjectURL(blob);
    setOcrImageUrl(url);
    setCropTopPct(0);
    setCropBottomPct(100);
    setOcrStatus('Imagem carregada localmente. Ajuste o recorte vertical (opcional) e clique em Extrair texto.');
  };

  const handlePasteImage = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const blob = items[i].getAsFile();
        if (blob) {
          e.preventDefault();
          handleLoadImageBlob(blob);
          setTab('ocr');
          return;
        }
      }
    }
  };

  const handleRunLocalOcr = async () => {
    const img = imgRef.current;
    if (!img || !ocrImageUrl) return;
    setOcrBusy(true);
    setOcrStatus('Preparando recorte local da imagem...');
    try {
      const canvas = document.createElement('canvas');
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const y0 = Math.floor((Math.min(cropTopPct, cropBottomPct) / 100) * h);
      const y1 = Math.max(y0 + 16, Math.floor((Math.max(cropTopPct, cropBottomPct) / 100) * h));
      const cropH = Math.max(16, y1 - y0);
      canvas.width = w;
      canvas.height = cropH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, y0, w, cropH, 0, 0, w, cropH);
      }

      const Ctor = (window as unknown as { TextDetector?: new () => BrowserTextDetector }).TextDetector;
      if (Ctor) {
        const detector = new Ctor();
        const blocks = await detector.detect(canvas);
        const extracted = blocks
          .map((b) => (b.rawValue || '').trim())
          .filter(Boolean)
          .join('\n');
        if (extracted) {
          setText(extracted);
          setContext(extracted);
          setOcrStatus('Texto extraído localmente via TextDetector do navegador. Revise abaixo antes de salvar.');
          setTab('capture');
          onNotify('Texto extraído da captura! Revise e escolha o destino.');
        } else {
          setOcrStatus('Nenhum texto legível detectado no recorte. Tente ampliar o recorte ou digite manualmente na aba Capturar.');
        }
      } else {
        setOcrStatus(
          'OCR nativo do navegador (TextDetector) não está habilitado neste dispositivo. Mantenha sua captura visível ao lado para transcrever ou colar o texto manualmente sem serviços pagos.'
        );
      }
    } catch {
      setOcrStatus('Não foi possível extrair texto automaticamente desta imagem. Use o campo manual abaixo para revisar e salvar.');
    } finally {
      setOcrBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} onPaste={handlePasteImage}>
      <div
        className="modal-card modal-wide settings-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Captura Rápida e OCR Local"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row-between" style={{ marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--rule)' }}>
          <div>
            <h2 style={{ fontSize: 21 }}>Capturar vocabulário ou trecho</h2>
            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              Guarde expressões de jogos, filmes ou documentação, ou cole uma captura de tela (Ctrl+V).
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar captura rápida">
            <X size={16} />
          </button>
        </div>

        <div className="subnav-bar" style={{ marginBottom: 14 }}>
          <button className={`subnav-tab ${tab === 'capture' ? 'active' : ''}`} onClick={() => setTab('capture')}>
            <Plus size={14} /> Capturar
          </button>
          <button className={`subnav-tab ${tab === 'ocr' ? 'active' : ''}`} onClick={() => setTab('ocr')}>
            <Camera size={14} /> Imagem / OCR
          </button>
          <button className={`subnav-tab ${tab === 'inbox' ? 'active' : ''}`} onClick={() => setTab('inbox')}>
            <Inbox size={14} /> Caixa de Entrada <span className="subnav-count">{pendingCount}</span>
          </button>
        </div>

        <div className="settings-scroll">
          {/* ABA 1: CAPTURA RÁPIDA */}
          {tab === 'capture' && (
            <div className="card-soft">
              <div className="grid-even" style={{ marginBottom: 10 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Tipo do trecho</label>
                  <select className="select" value={category} onChange={(e) => setCategory(e.target.value as NonNullable<QuickInboxItem['category']>)}>
                    <option value="Palavra">Palavra</option>
                    <option value="Expressão">Expressão / Phrasal Verb</option>
                    <option value="Jogo">Descrição de Jogo / Missão</option>
                    <option value="Fala">Fala de Filme / Série</option>
                    <option value="Documentação">Documentação / Artigo Técnico</option>
                    <option value="Parágrafo">Parágrafo</option>
                  </select>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Origem (onde encontrou)</label>
                  <input className="input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Ex: Baldur's Gate 3, Série, MDN" />
                </div>
              </div>

              <div className="field">
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <label style={{ marginBottom: 0 }}>Palavra, expressão ou frase em inglês</label>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => void handleQuickLookup()} disabled={!text.trim()}>
                    Consultar significado
                  </button>
                </div>
                <textarea
                  className="textarea"
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Cole aqui (ou use Ctrl+V com uma captura de tela para abrir o OCR local)"
                />
                {lookupHint && <div style={{ fontSize: 12.5, color: 'var(--brand-ink)', marginTop: 4 }}>{lookupHint}</div>}

                {smartAnalysis && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      fontSize: 12.5
                    }}
                  >
                    <div className="row-between" style={{ marginBottom: smartAnalysis.unknownWords.length || smartAnalysis.signals.length ? 6 : 0 }}>
                      <span>
                        <b>Análise local:</b> {smartAnalysis.wordCount} palavra(s) · cobertura conhecida estimada:{' '}
                        <b style={{ color: smartAnalysis.coveragePct >= 80 ? 'var(--ok)' : 'var(--gold)' }}>
                          {smartAnalysis.coveragePct}%
                        </b>
                      </span>
                      <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                        {smartAnalysis.unknownWords.length} desconhecida(s)
                      </span>
                    </div>
                    {smartAnalysis.unknownWords.length > 0 && (
                      <div className="row-gap" style={{ gap: 5, marginBottom: smartAnalysis.signals.length ? 6 : 0, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Candidatas ao Anki:</span>
                        {smartAnalysis.unknownWords.map((w) => (
                          <button
                            key={w}
                            type="button"
                            className="chip"
                            style={{ padding: '2px 7px', fontSize: 11.5 }}
                            onClick={() => {
                              setText(w);
                              if (!context.trim()) setContext(text.trim());
                            }}
                            title="Usar esta palavra como termo principal mantendo a frase como contexto"
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    )}
                    {smartAnalysis.signals.length > 0 && (
                      <div style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>
                        <b>Marcadores estruturais:</b>{' '}
                        {smartAnalysis.signals.map((sig) => `${sig.token} (${sig.category})`).join(' · ')}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid-even" style={{ marginBottom: 12 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Significado / nota em português (opcional)</label>
                  <input className="input" value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="Ex: dar um desconto / pegar leve" />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Frase completa de contexto (opcional)</label>
                  <input className="input" value={context} onChange={(e) => setContext(e.target.value)} placeholder="Frase original onde apareceu" />
                </div>
              </div>

              <div className="row-between" style={{ gap: 8, paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
                <div className="row-gap" style={{ gap: 6 }}>
                  <button className="btn btn-primary btn-sm" disabled={!text.trim()} onClick={handleSaveInbox}>
                    <Inbox size={14} /> Salvar na caixa
                  </button>
                  <button className="btn btn-ok btn-sm" disabled={!text.trim()} onClick={handleDirectAnki}>
                    <Layers size={14} /> Enviar ao Anki
                  </button>
                </div>
                <div className="row-gap" style={{ gap: 6 }}>
                  <button
                    className="btn btn-soft btn-sm"
                    disabled={!text.trim()}
                    onClick={() => {
                      onUpsertLexicon({
                        word: text.trim().split(/\s+/).slice(0, 3).join(' '),
                        meaning: meaning.trim(),
                        status: 'learning',
                        example: context.trim() ? { en: context.trim(), source } : undefined
                      });
                    }}
                  >
                    <BookA size={13} /> Dicionário
                  </button>
                  <button
                    className="btn btn-soft btn-sm"
                    disabled={!text.trim()}
                    onClick={() => {
                      onOpenInDecoder(context.trim() || text.trim());
                      onClose();
                    }}
                  >
                    <Sparkles size={13} /> Decodificador
                  </button>
                  <button
                    className="btn btn-soft btn-sm"
                    disabled={text.trim().length < 20}
                    onClick={() => {
                      onTurnIntoReading(`Captura · ${source}`, text.trim());
                      onClose();
                    }}
                  >
                    <BookOpen size={13} /> Abrir no Leitor
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ABA 2: OCR LOCAL SOB DEMANDA (SEM UPLOAD / SEM API PAGA) */}
          {tab === 'ocr' && (
            <div className="card-soft">
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 10 }}>
                Cole uma captura de tela (<b>Ctrl+V</b>) ou selecione uma imagem local de jogo/documentação. Todo processamento acontece localmente apenas quando você acionar.
              </p>
              <div className="row-gap" style={{ marginBottom: 12 }}>
                <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Escolher imagem local
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleLoadImageBlob(f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {ocrImageUrl && (
                  <button className="btn btn-ok btn-sm" disabled={ocrBusy} onClick={() => void handleRunLocalOcr()}>
                    <Camera size={14} /> {ocrBusy ? 'Extraindo...' : 'Extrair texto (OCR local)'}
                  </button>
                )}
              </div>

              {ocrImageUrl && (
                <div style={{ marginBottom: 12 }}>
                  <div className="grid-even" style={{ marginBottom: 8 }}>
                    <label style={{ fontSize: 12 }}>
                      Recorte superior ({cropTopPct}%)
                      <input type="range" min={0} max={85} value={cropTopPct} onChange={(e) => setCropTopPct(Number(e.target.value))} style={{ width: '100%' }} />
                    </label>
                    <label style={{ fontSize: 12 }}>
                      Recorte inferior ({cropBottomPct}%)
                      <input type="range" min={15} max={100} value={cropBottomPct} onChange={(e) => setCropBottomPct(Number(e.target.value))} style={{ width: '100%' }} />
                    </label>
                  </div>
                  <div style={{ position: 'relative', maxHeight: 260, overflow: 'hidden', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <img ref={imgRef} src={ocrImageUrl} alt="Captura local para OCR" style={{ width: '100%', height: 'auto', display: 'block' }} />
                  </div>
                </div>
              )}

              {ocrStatus && <div style={{ fontSize: 13, color: 'var(--brand-ink)', marginBottom: 10 }}>{ocrStatus}</div>}

              <div className="field" style={{ marginBottom: 0 }}>
                <label>Revisão / transcrição manual do texto da imagem</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Revise o texto extraído (ou digite vendo a captura acima) e clique em Ir para destino."
                />
                <div className="row-gap" style={{ marginTop: 8 }}>
                  <button className="btn btn-soft btn-sm" disabled={!text.trim()} onClick={() => setTab('capture')}>
                    Continuar com este texto →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ABA 3: CAIXA DE ENTRADA PENDENTE */}
          {tab === 'inbox' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {inboxItems.length === 0 ? (
                <div className="card-soft" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                  Sua caixa de entrada está vazia. Capture expressões durante jogos e filmes sem quebrar o ritmo e processe depois!
                </div>
              ) : (
                inboxItems.map((item) => (
                  <div key={item.id} className="card-soft" style={{ opacity: item.processed ? 0.6 : 1 }}>
                    <div className="row-between" style={{ marginBottom: 6 }}>
                      <div className="row-gap">
                        <span className={`badge ${item.processed ? 'b-ok' : 'b-game'}`}>
                          {item.processed ? 'Processado' : 'Pendente'}
                        </span>
                        <span className="badge b-neutral">{item.source}</span>
                      </div>
                      <div className="row-gap">
                        <button
                          className="btn btn-soft btn-sm"
                          onClick={() => {
                            onAddCard({
                              deck: 'Minhas Minerações',
                              term: item.text.slice(0, 60),
                              context: item.context || item.text,
                              meaning: item.meaning || 'Revisar significado',
                              source: 'Mineração'
                            });
                            if (!item.processed) onToggleInboxProcessed(item.id);
                          }}
                        >
                          <Plus size={12} /> Anki
                        </button>
                        <button
                          className="btn btn-soft btn-sm"
                          onClick={() => {
                            onOpenInDecoder(item.context || item.text);
                            onClose();
                          }}
                        >
                          Decodificar
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => onToggleInboxProcessed(item.id)}>
                          <Check size={13} />
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => onDeleteInbox(item.id)} aria-label="Remover captura">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{item.text}</div>
                    {item.meaning && <div style={{ fontSize: 13, color: 'var(--brand-ink)' }}>{item.meaning}</div>}
                    {item.context && item.context !== item.text && (
                      <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 3 }}>{item.context}</div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
