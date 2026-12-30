import { useEffect, useMemo, useState } from 'react';
import {
  Upload,
  Volume2,
  VolumeX,
  Plus,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  Save,
  PenLine,
  Bookmark,
  Check,
  Sparkles,
  Eye
} from 'lucide-react';
import type { AppState, DeckName, SRSCard } from '../types';
import { SAMPLE_READINGS } from '../data/readerLibrary';
import { ALL_DECKS } from '../data/starterDecks';
import { isCardMastered } from '../lib/fsrs';
import {
  getWordCandidates,
  lookupEnglishWord,
  normalizeWord,
  parseSrtContent,
  speakEnglish,
  translateEnglishText,
  type WordLookupResult
} from '../lib/utils';

interface Props {
  state: AppState;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
  onAddWordsRead: (count: number) => void;
  onToggleKnownWord: (word: string) => void;
  onMarkWordsKnown: (words: string[]) => void;
  onSaveText: (title: string, level: string, content: string) => void;
  onNotify: (msg: string) => void;
}

export function ReaderModule({
  state,
  onAddCard,
  onAddWordsRead,
  onToggleKnownWord,
  onMarkWordsKnown,
  onSaveText,
  onNotify
}: Props) {
  const [title, setTitle] = useState(SAMPLE_READINGS[0].title);
  const [level, setLevel] = useState<string>(SAMPLE_READINGS[0].level);
  const [text, setText] = useState(SAMPLE_READINGS[0].content);
  const [editMode, setEditMode] = useState(false);
  const [readingAloud, setReadingAloud] = useState(false);
  const [highlightUnknown, setHighlightUnknown] = useState(true);

  const [selectedWord, setSelectedWord] = useState<string>('');
  const [isPhraseSelection, setIsPhraseSelection] = useState(false);
  const [selectedSentence, setSelectedSentence] = useState<string>('');
  const [sentencePt, setSentencePt] = useState<string>('');
  const [loadingSentencePt, setLoadingSentencePt] = useState(false);
  const [lookup, setLookup] = useState<WordLookupResult | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);

  const [cardTerm, setCardTerm] = useState('');
  const [cardMeaning, setCardMeaning] = useState('');
  const [cardDeck, setCardDeck] = useState<DeckName>('Minhas Minerações');

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const toggleReadAloud = () => {
    if (readingAloud) {
      window.speechSynthesis?.cancel();
      setReadingAloud(false);
      return;
    }
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.92;
    utter.onend = () => setReadingAloud(false);
    utter.onerror = () => setReadingAloud(false);
    setReadingAloud(true);
    window.speechSynthesis.speak(utter);
  };

  // Mapa de status estilo LingQ: Known (knownWords ou dominadas no Anki) vs Learning (no Anki)
  const vocabStatusMap = useMemo(() => {
    const map = new Map<string, 'known' | 'learning'>();
    for (const w of state.knownWords || []) {
      const norm = normalizeWord(w);
      if (norm.length >= 2) map.set(norm, 'known');
    }
    for (const c of state.cards) {
      const status = isCardMastered(c) ? 'known' : 'learning';
      const tokens = normalizeWord(c.term).match(/[a-z']+/g) || [];
      if (tokens.length === 1 && tokens[0].length >= 2) {
        if (map.get(tokens[0]) !== 'known') map.set(tokens[0], status);
      }
    }
    return map;
  }, [state.cards, state.knownWords]);

  const getStatusForToken = (raw: string): 'known' | 'learning' | 'unknown' => {
    const cands = getWordCandidates(raw);
    for (const c of cands) {
      if (vocabStatusMap.get(c) === 'known') return 'known';
    }
    for (const c of cands) {
      if (vocabStatusMap.get(c) === 'learning') return 'learning';
    }
    return 'unknown';
  };

  // Tokenização compatível com apóstrofo reto (') e curvo (’)
  const tokens = useMemo(() => {
    const out: { text: string; isWord: boolean; idx: number }[] = [];
    const re = /([A-Za-z]+(?:['\u2019][A-Za-z]+)?|[^A-Za-z]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      out.push({ text: m[0], isWord: /^[A-Za-z]/.test(m[0]), idx: m.index });
    }
    return out;
  }, [text]);

  const wordCount = useMemo(() => tokens.filter((t) => t.isWord).length, [tokens]);

  // Métrica de cobertura LingQ em tempo real para o texto atual
  const coverage = useMemo(() => {
    const uniqueWords = new Map<string, 'known' | 'learning' | 'unknown'>();
    for (const tk of tokens) {
      if (!tk.isWord) continue;
      const norm = normalizeWord(tk.text);
      if (norm.length < 2) continue;
      if (!uniqueWords.has(norm)) {
        uniqueWords.set(norm, getStatusForToken(norm));
      }
    }
    let known = 0;
    let learning = 0;
    let unknown = 0;
    const unknownList: string[] = [];
    uniqueWords.forEach((st, w) => {
      if (st === 'known') known++;
      else if (st === 'learning') learning++;
      else {
        unknown++;
        unknownList.push(w);
      }
    });
    const total = uniqueWords.size || 1;
    const knownPct = Math.round((known / total) * 100);
    const learningPct = Math.round((learning / total) * 100);
    return { known, learning, unknown, total: uniqueWords.size, knownPct, learningPct, unknownList };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokens, vocabStatusMap]);

  const extractSentenceAt = (fullText: string, charIndex: number): string => {
    const before = fullText.slice(0, charIndex);
    const after = fullText.slice(charIndex);
    const startMatch = Math.max(
      before.lastIndexOf('\n'),
      before.lastIndexOf('. '),
      before.lastIndexOf('! '),
      before.lastIndexOf('? ')
    );
    const start = startMatch === -1 ? 0 : startMatch + 1;
    const endRel = after.search(/[.!?\n]/);
    const end = endRel === -1 ? fullText.length : charIndex + endRel + 1;
    return fullText.slice(start, end).trim().replace(/\s+/g, ' ');
  };

  const inspectSelection = async (phraseOrWord: string, sentence: string, isPhrase: boolean) => {
    setSelectedWord(phraseOrWord);
    setIsPhraseSelection(isPhrase);
    setSelectedSentence(sentence);
    setCardTerm(phraseOrWord.toLowerCase());
    setCardMeaning('');
    setSentencePt('');
    setLoadingLookup(true);
    setLoadingSentencePt(true);
    setLookup(null);

    const sentencePromise = sentence ? translateEnglishText(sentence) : Promise.resolve(null);

    try {
      if (isPhrase) {
        const pt = await translateEnglishText(phraseOrWord);
        setLookup({ word: phraseOrWord, translationPt: pt || undefined });
        setCardMeaning(pt || '');
      } else {
        const res = await lookupEnglishWord(phraseOrWord);
        setLookup(res);
        setCardMeaning(res.translationPt || res.definitionEn || '');
      }
    } finally {
      setLoadingLookup(false);
    }

    try {
      const sPt = await sentencePromise;
      setSentencePt(sPt || '');
    } finally {
      setLoadingSentencePt(false);
    }
  };

  const handleWordClick = (raw: string, charIndex: number) => {
    const selText = window.getSelection()?.toString().trim() || '';
    if (selText.includes(' ') && selText.split(/\s+/).length >= 2) return;
    const clean = normalizeWord(raw);
    if (!clean) return;
    const sentence = extractSentenceAt(text, charIndex);
    void inspectSelection(clean, sentence, false);
  };

  // Seleção de expressão completa (estilo Readlang / Migaku) ao arrastar o mouse
  const handleProseMouseUp = () => {
    const sel = window.getSelection()?.toString().replace(/\s+/g, ' ').trim() || '';
    const words = sel.split(' ').filter(Boolean);
    if (words.length < 2 || words.length > 7) return;
    const cleanPhrase = sel.replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '').trim();
    if (!cleanPhrase) return;
    const idx = text.toLowerCase().indexOf(cleanPhrase.toLowerCase());
    const sentence = idx >= 0 ? extractSentenceAt(text, idx) : cleanPhrase;
    void inspectSelection(cleanPhrase, sentence, true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const isSrt = file.name.toLowerCase().endsWith('.srt') || /\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(raw);
    const parsed = isSrt ? parseSrtContent(raw).join('\n') : raw;
    setTitle(file.name.replace(/\.(srt|txt)$/i, ''));
    setLevel(isSrt ? 'Legenda .SRT' : 'Texto');
    setText(parsed);
    setEditMode(false);
    setSelectedWord('');
    e.target.value = '';
    onNotify(isSrt ? 'Legenda .srt carregada.' : 'Texto carregado no Leitor.');
  };

  const sendToAnki = () => {
    if (!cardTerm.trim() || !cardMeaning.trim()) {
      onNotify('Preencha o significado antes de enviar ao Anki.');
      return;
    }
    onAddCard({
      deck: cardDeck,
      term: cardTerm,
      context: selectedSentence,
      meaning: cardMeaning,
      source: level.includes('SRT') ? 'Legenda' : 'Mineração'
    });
  };

  const handleCompleteLesson = () => {
    onAddWordsRead(wordCount);
    if (coverage.unknownList.length > 0) {
      onMarkWordsKnown(coverage.unknownList);
    }
  };

  const isSelectedKnown = !isPhraseSelection && selectedWord ? getStatusForToken(selectedWord) === 'known' : false;

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">LEITURA ATIVA · {SAMPLE_READINGS.length} TEXTOS GRADUADOS (A1→C1)</span>
          <h1 className="page-title">Leitor Interativo</h1>
          <p className="page-desc">
            Clique em uma palavra ou selecione uma expressão inteira para ver tradução em contexto, marcar como conhecida ou enviar ao Anki.
          </p>
        </div>
        <div className="row-gap">
          <label className="btn btn-accent btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Importar .SRT / .TXT
            <input type="file" accept=".srt,.txt" hidden onChange={handleFileUpload} />
          </label>
          <button className="btn btn-soft btn-sm" onClick={() => setEditMode((m) => !m)}>
            {editMode ? <><BookOpen size={14} /> Modo Leitura</> : <><PenLine size={14} /> Colar texto</>}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 14 }}>
        <div className="row-gap">
          {SAMPLE_READINGS.map((s) => (
            <button
              key={s.id}
              className={`chip ${title === s.title ? 'active' : ''}`}
              onClick={() => {
                window.speechSynthesis?.cancel();
                setReadingAloud(false);
                setTitle(s.title);
                setLevel(s.level);
                setText(s.content);
                setEditMode(false);
                setSelectedWord('');
              }}
            >
              {s.level} · {s.category}
            </button>
          ))}
          {state.savedTexts.map((st) => (
            <button
              key={st.id}
              className={`chip ${title === st.title ? 'active' : ''}`}
              onClick={() => {
                window.speechSynthesis?.cancel();
                setReadingAloud(false);
                setTitle(st.title);
                setLevel(st.level);
                setText(st.content);
                setEditMode(false);
                setSelectedWord('');
              }}
            >
              <Bookmark size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              {st.title.slice(0, 22)}
            </button>
          ))}
        </div>
      </div>

      <div className="reader-layout">
        <article className="card">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <div className="row-gap">
              <span className="badge b-text">{level}</span>
              <span className="badge b-neutral">{wordCount} palavras</span>
            </div>
            <div className="row-gap">
              {!editMode && (
                <>
                  <button
                    className={`btn btn-sm ${highlightUnknown ? 'btn-soft' : 'btn-ghost'}`}
                    onClick={() => setHighlightUnknown((v) => !v)}
                    title="Destaca em azul suave as palavras ainda não marcadas como conhecidas"
                  >
                    <Eye size={14} /> Novas: {highlightUnknown ? 'ON' : 'OFF'}
                  </button>
                  <button className="btn btn-soft btn-sm" onClick={toggleReadAloud}>
                    {readingAloud ? <><VolumeX size={14} /> Parar áudio</> : <><Volume2 size={14} /> Ouvir texto</>}
                  </button>
                  <button
                    className="btn btn-ok btn-sm"
                    onClick={handleCompleteLesson}
                    title="Soma as palavras lidas e marca as palavras restantes deste texto como conhecidas"
                  >
                    <CheckCircle2 size={14} /> Concluir (+{wordCount} pal.)
                  </button>
                </>
              )}
              {editMode && (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    onSaveText(title || 'Texto personalizado', level || 'B1', text);
                    setEditMode(false);
                  }}
                >
                  <Save size={14} /> Salvar e ler
                </button>
              )}
            </div>
          </div>

          {/* MEDIDOR DE COMPREENSÃO ESTILO LINGQ */}
          {!editMode && (
            <div className="lingq-meter">
              <div className="row-between" style={{ fontSize: 12.5, marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: 'var(--ink-soft)' }}>
                  Cobertura deste texto: <b style={{ color: 'var(--ok)' }}>{coverage.knownPct}% conhecido</b>
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  {coverage.known} {coverage.known === 1 ? 'conhecida' : 'conhecidas'} · {coverage.learning} no Anki · {coverage.unknown} {coverage.unknown === 1 ? 'nova' : 'novas'}
                </span>
              </div>
              <div className="lingq-bar">
                <div className="lingq-seg-known" style={{ width: `${coverage.knownPct}%` }} />
                <div className="lingq-seg-learning" style={{ width: `${coverage.learningPct}%` }} />
              </div>
            </div>
          )}

          {editMode ? (
            <div>
              <div className="field">
                <label>Título</label>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="field">
                <label>Texto em inglês</label>
                <textarea
                  className="textarea"
                  rows={12}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Cole aqui qualquer artigo, diálogo de jogo ou legenda em inglês..."
                />
              </div>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: 23, marginBottom: 12 }}>{title}</h3>
              <div className="reader-prose" onMouseUp={handleProseMouseUp}>
                {tokens.map((tk, i) => {
                  if (!tk.isWord) return <span key={i}>{tk.text}</span>;
                  const norm = normalizeWord(tk.text);
                  const status = norm.length >= 2 ? getStatusForToken(norm) : 'known';
                  const isSel = !isPhraseSelection && normalizeWord(selectedWord) === norm;
                  const statusCls =
                    status === 'known'
                      ? 'known'
                      : status === 'learning'
                        ? 'learning'
                        : highlightUnknown
                          ? 'unknown-tint'
                          : '';
                  return (
                    <span
                      key={i}
                      className={`r-word ${isSel ? 'selected' : statusCls}`}
                      onClick={() => handleWordClick(tk.text, tk.idx)}
                    >
                      {tk.text}
                    </span>
                  );
                })}
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 18 }}>
                Dica: arraste o mouse sobre 2 a 6 palavras (ex: <i>run out of</i>) para traduzir e salvar a expressão inteira.
              </p>
            </div>
          )}
        </article>

        <aside className="card" style={{ position: 'sticky', top: 76 }}>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <h3 style={{ fontSize: 18 }}>
              {isPhraseSelection ? 'Inspetor de Expressão' : 'Inspetor de Palavra'}
            </h3>
            <Sparkles size={16} color="var(--brand)" />
          </div>

          {!selectedWord ? (
            <div className="card-soft" style={{ color: 'var(--ink-soft)', fontSize: 14 }}>
              Clique em qualquer palavra — ou selecione uma expressão com o mouse — para consultar significado, ver a tradução da frase inteira, marcar como conhecida ou enviar ao Anki.
            </div>
          ) : (
            <div>
              <div className="row-between" style={{ marginBottom: 8 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: isPhraseSelection ? 21 : 25, color: 'var(--brand-ink)' }}>
                    {selectedWord}
                  </div>
                  {lookup?.phonetic && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--ink-muted)' }}>
                      {lookup.phonetic} {lookup.partOfSpeech ? `· ${lookup.partOfSpeech}` : ''}
                    </span>
                  )}
                </div>
                <div className="row-gap">
                  <button className="btn btn-soft btn-sm" onClick={() => speakEnglish(selectedWord)}>
                    <Volume2 size={14} /> {isPhraseSelection ? 'Trecho' : 'Palavra'}
                  </button>
                  <button className="btn btn-soft btn-sm" onClick={() => speakEnglish(selectedSentence)}>
                    <Volume2 size={14} /> Frase
                  </button>
                </div>
              </div>

              {!isPhraseSelection && (
                <button
                  className={`btn btn-sm ${isSelectedKnown ? 'btn-ok' : 'btn-soft'}`}
                  style={{ width: '100%', marginBottom: 12 }}
                  onClick={() => onToggleKnownWord(selectedWord)}
                >
                  <Check size={14} /> {isSelectedKnown ? 'Palavra conhecida (clique para desmarcar)' : 'Já conheço esta palavra'}
                </button>
              )}

              {loadingLookup ? (
                <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginBottom: 10 }}>Consultando dicionário…</p>
              ) : (
                lookup?.definitionEn && (
                  <div className="card-soft" style={{ fontSize: 13.5, marginBottom: 10 }}>
                    <b>Definição EN:</b> {lookup.definitionEn}
                  </div>
                )
              )}

              <div className="card-soft" style={{ fontSize: 13.5, marginBottom: 12 }}>
                <div style={{ fontStyle: 'italic' }}>“{selectedSentence}”</div>
                <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--border-strong)', fontSize: 13, color: 'var(--brand-ink)' }}>
                  {loadingSentencePt ? 'Traduzindo frase no contexto…' : sentencePt || 'Tradução da frase indisponível offline.'}
                </div>
              </div>

              <div className="field">
                <label>Expressão para o cartão</label>
                <input className="input" value={cardTerm} onChange={(e) => setCardTerm(e.target.value)} />
              </div>
              <div className="field">
                <label>Significado em português</label>
                <input
                  className="input"
                  value={cardMeaning}
                  onChange={(e) => setCardMeaning(e.target.value)}
                  placeholder="Digite ou ajuste o significado..."
                />
              </div>
              <div className="field">
                <label>Baralho</label>
                <select className="select" value={cardDeck} onChange={(e) => setCardDeck(e.target.value as DeckName)}>
                  {ALL_DECKS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="row-gap">
                <button className="btn btn-primary" style={{ flex: 1 }} disabled={loadingLookup} onClick={sendToAnki}>
                  <Plus size={15} /> {loadingLookup ? 'Buscando tradução…' : 'Enviar ao Anki'}
                </button>
                <a
                  href={`https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(selectedWord.split(' ')[0].toLowerCase())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-soft btn-sm"
                >
                  <ExternalLink size={14} /> Cambridge
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
