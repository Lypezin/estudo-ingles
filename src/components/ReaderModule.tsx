import { useEffect, useMemo, useRef, useState } from 'react';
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
  Eye,
  Maximize2,
  Minimize2,
  Gauge,
  X
} from 'lucide-react';
import type { AppState, DeckName, SRSCard } from '../types';
import { SAMPLE_READINGS } from '../data/readerLibrary';
import { ALL_DECKS } from '../data/starterDecks';
import { isCardMastered } from '../lib/fsrs';
import {
  formatClock,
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
  onRecordReadingWpm: (wpm: number) => void;
  onToggleKnownWord: (word: string) => void;
  onMarkWordsKnown: (words: string[]) => void;
  onSaveText: (title: string, level: string, content: string) => void;
  onNotify: (msg: string) => void;
}

const AUDIO_SPEEDS = [0.75, 0.9, 1.0, 1.15];

function computeTextCoveragePct(
  content: string,
  statusResolver: (w: string) => 'known' | 'learning' | 'unknown'
): number {
  const words = content.match(/[A-Za-z]+(?:['\u2019][A-Za-z]+)?/g) || [];
  const uniq = new Set<string>();
  for (const w of words) {
    const n = normalizeWord(w);
    if (n.length >= 2) uniq.add(n);
  }
  if (!uniq.size) return 0;
  let known = 0;
  uniq.forEach((w) => {
    if (statusResolver(w) === 'known') known++;
  });
  return Math.round((known / uniq.size) * 100);
}

export function ReaderModule({
  state,
  onAddCard,
  onAddWordsRead,
  onRecordReadingWpm,
  onToggleKnownWord,
  onMarkWordsKnown,
  onSaveText,
  onNotify
}: Props) {
  const [title, setTitle] = useState(SAMPLE_READINGS[0].title);
  const [level, setLevel] = useState<string>(SAMPLE_READINGS[0].level);
  const [text, setText] = useState(SAMPLE_READINGS[0].content);
  const [editMode, setEditMode] = useState(false);

  // Controles de leitura estilo LingQ / Readlang
  const [readingAloud, setReadingAloud] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<number>(0.9);
  const [highlightUnknown, setHighlightUnknown] = useState(true);
  const [fontSize, setFontSize] = useState<number>(18);
  const [focusMode, setFocusMode] = useState(false);

  // Cronômetro Readlang de velocidade real de leitura (WPM)
  const [readingTimerOn, setReadingTimerOn] = useState(false);
  const [readingElapsedSec, setReadingElapsedSec] = useState(0);
  const readingStartedAtRef = useRef<number | null>(null);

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

  useEffect(() => {
    if (!readingTimerOn) return;
    const id = window.setInterval(() => {
      setReadingElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [readingTimerOn]);

  const resetReadingSession = () => {
    window.speechSynthesis?.cancel();
    setReadingAloud(false);
    setReadingTimerOn(false);
    setReadingElapsedSec(0);
    readingStartedAtRef.current = null;
    setSelectedWord('');
  };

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
    utter.rate = audioSpeed;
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

  // LingQ: % conhecido calculado para cada texto da biblioteca antes mesmo de abrir
  const libraryCoverageMap = useMemo(() => {
    const out: Record<string, number> = {};
    for (const s of SAMPLE_READINGS) {
      out[s.id] = computeTextCoveragePct(s.content, getStatusForToken);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vocabStatusMap]);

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
    resetReadingSession();
    setTitle(file.name.replace(/\.(srt|txt)$/i, ''));
    setLevel(isSrt ? 'Legenda .SRT' : 'Texto');
    setText(parsed);
    setEditMode(false);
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
    let measuredWpm: number | null = null;
    if (readingElapsedSec >= 10 && wordCount >= 40) {
      measuredWpm = Math.round((wordCount / readingElapsedSec) * 60);
      onRecordReadingWpm(measuredWpm);
    }
    setReadingTimerOn(false);
    onAddWordsRead(wordCount);
    if (coverage.unknownList.length > 0) {
      onMarkWordsKnown(coverage.unknownList);
    }
    if (measuredWpm) {
      onNotify(`Leitura concluída a ${measuredWpm} WPM (+${wordCount} palavras).`);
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
            Clique em uma palavra ou arraste sobre uma expressão para traduzir no contexto, marcar como conhecida e acompanhar seu ritmo real de leitura.
          </p>
        </div>
        <div className="row-gap">
          {(state.bestReadingWpm || 0) > 0 && (
            <span className="badge b-ok" style={{ padding: '6px 11px' }}>
              <Gauge size={13} /> Melhor leitura: {state.bestReadingWpm} WPM
            </span>
          )}
          <label className="btn btn-accent btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Importar .SRT / .TXT
            <input type="file" accept=".srt,.txt" hidden onChange={handleFileUpload} />
          </label>
          <button className="btn btn-soft btn-sm" onClick={() => setEditMode((m) => !m)}>
            {editMode ? <><BookOpen size={14} /> Modo Leitura</> : <><PenLine size={14} /> Colar texto</>}
          </button>
        </div>
      </div>

      {/* BIBLIOTECA COM SELO % CONHECIDO EM CADA TEXTO (ESTILO LINGQ) */}
      <div className="card" style={{ padding: 14 }}>
        <div className="row-gap">
          {SAMPLE_READINGS.map((s) => {
            const pct = libraryCoverageMap[s.id] ?? 0;
            return (
              <button
                key={s.id}
                className={`chip ${title === s.title ? 'active' : ''}`}
                onClick={() => {
                  resetReadingSession();
                  setTitle(s.title);
                  setLevel(s.level);
                  setText(s.content);
                  setEditMode(false);
                }}
              >
                {s.level} · {s.category}
                {pct > 0 && <span style={{ marginLeft: 5, opacity: 0.85, fontFamily: 'var(--font-mono)', fontSize: 11 }}>{pct}%</span>}
              </button>
            );
          })}
          {state.savedTexts.map((st) => (
            <button
              key={st.id}
              className={`chip ${title === st.title ? 'active' : ''}`}
              onClick={() => {
                resetReadingSession();
                setTitle(st.title);
                setLevel(st.level);
                setText(st.content);
                setEditMode(false);
              }}
            >
              <Bookmark size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              {st.title.slice(0, 22)}
            </button>
          ))}
        </div>
      </div>

      <div className={focusMode ? '' : 'reader-layout'}>
        <article className="card" style={focusMode ? { maxWidth: 820, marginInline: 'auto' } : undefined}>
          {/* BARRA SUPERIOR DO TEXTO: VELOCIDADE, FONTE, MODO FOCO, CRONÔMETRO WPM */}
          <div className="row-between" style={{ marginBottom: 12, gap: 10 }}>
            <div className="row-gap">
              <span className="badge b-text">{level}</span>
              <span className="badge b-neutral">{wordCount} palavras</span>
              {!editMode && (
                <button
                  className={`btn btn-sm ${readingTimerOn ? 'btn-accent' : 'btn-soft'}`}
                  onClick={() => {
                    if (!readingTimerOn && !readingStartedAtRef.current) {
                      readingStartedAtRef.current = Date.now();
                    }
                    setReadingTimerOn((v) => !v);
                  }}
                  title="Meça sua velocidade real de leitura em palavras por minuto (WPM)"
                >
                  <Gauge size={13} />{' '}
                  {readingTimerOn
                    ? `Lendo · ${formatClock(readingElapsedSec)}`
                    : readingElapsedSec > 0
                      ? `Pausado · ${formatClock(readingElapsedSec)}`
                      : 'Medir WPM'}
                </button>
              )}
            </div>

            <div className="row-gap" style={{ gap: 6 }}>
              {!editMode && (
                <>
                  <button
                    className={`btn btn-sm ${highlightUnknown ? 'btn-soft' : 'btn-ghost'}`}
                    onClick={() => setHighlightUnknown((v) => !v)}
                    title="Destaca em azul suave as palavras ainda não marcadas como conhecidas"
                  >
                    <Eye size={14} /> Novas: {highlightUnknown ? 'ON' : 'OFF'}
                  </button>

                  {/* CONTROLE DE FONTE E MODO FOCO (LINGQ / KINDLE) */}
                  <div className="pace-switch" aria-label="Tamanho da fonte">
                    <button
                      className="pace-btn"
                      onClick={() => setFontSize((f) => Math.max(15, f - 2))}
                      title="Diminuir fonte"
                    >
                      A-
                    </button>
                    <button
                      className="pace-btn"
                      onClick={() => setFontSize((f) => Math.min(24, f + 2))}
                      title="Aumentar fonte"
                    >
                      A+
                    </button>
                  </div>

                  <button
                    className={`btn btn-sm ${focusMode ? 'btn-primary' : 'btn-soft'}`}
                    onClick={() => setFocusMode((v) => !v)}
                    title="Ocultar barra lateral para leitura sem distração"
                  >
                    {focusMode ? <><Minimize2 size={14} /> Sair Foco</> : <><Maximize2 size={14} /> Foco</>}
                  </button>

                  {/* ÁUDIO COM CONTROLE DE VELOCIDADE */}
                  <button className="btn btn-soft btn-sm" onClick={toggleReadAloud}>
                    {readingAloud ? <><VolumeX size={14} /> Parar</> : <><Volume2 size={14} /> Ouvir</>}
                  </button>
                  <select
                    className="select"
                    style={{ width: 'auto', padding: '5px 8px', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                    value={audioSpeed}
                    onChange={(e) => setAudioSpeed(Number(e.target.value))}
                    aria-label="Velocidade da narração"
                  >
                    {AUDIO_SPEEDS.map((sp) => (
                      <option key={sp} value={sp}>{sp.toFixed(2).replace(/0$/, '')}x</option>
                    ))}
                  </select>

                  <button
                    className="btn btn-ok btn-sm"
                    onClick={handleCompleteLesson}
                    title="Soma as palavras lidas, calcula WPM se cronometrado e marca palavras restantes como conhecidas"
                  >
                    <CheckCircle2 size={14} /> Concluir (+{wordCount})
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

          {/* BARRA FLUTUANTE INLINE QUANDO EM MODO FOCO (READLANG GLOSS) */}
          {focusMode && selectedWord && !editMode && (
            <div className="card-soft" style={{ marginBottom: 14, borderColor: 'var(--brand)' }}>
              <div className="row-between" style={{ marginBottom: 4 }}>
                <div className="row-gap">
                  <strong style={{ fontSize: 16, color: 'var(--brand-ink)' }}>{selectedWord}</strong>
                  {lookup?.phonetic && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-muted)' }}>{lookup.phonetic}</span>
                  )}
                  <span style={{ fontSize: 14, color: 'var(--ink)' }}>
                    — {loadingLookup ? 'Consultando…' : cardMeaning || 'Indisponível offline'}
                  </span>
                </div>
                <div className="row-gap">
                  <button className="btn btn-soft btn-sm" onClick={() => speakEnglish(selectedWord)}>
                    <Volume2 size={13} />
                  </button>
                  {!isPhraseSelection && (
                    <button
                      className={`btn btn-sm ${isSelectedKnown ? 'btn-ok' : 'btn-soft'}`}
                      onClick={() => onToggleKnownWord(selectedWord)}
                    >
                      <Check size={13} /> {isSelectedKnown ? 'Conhecida' : 'Já conheço'}
                    </button>
                  )}
                  <button className="btn btn-primary btn-sm" disabled={loadingLookup} onClick={sendToAnki}>
                    <Plus size={13} /> Anki
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelectedWord('')} aria-label="Fechar">
                    <X size={14} />
                  </button>
                </div>
              </div>
              {sentencePt && (
                <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                  <b>Frase no contexto:</b> {sentencePt}
                </div>
              )}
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
              <div className="reader-prose" style={{ fontSize: `${fontSize}px` }} onMouseUp={handleProseMouseUp}>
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

        {!focusMode && (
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
        )}
      </div>
    </div>
  );
}
