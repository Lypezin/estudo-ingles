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
  Star,
  Check,
  Sparkles,
  Eye,
  Maximize2,
  Minimize2,
  Gauge,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Trash2,
  BookMarked
} from 'lucide-react';
import type {
  ActiveTimeSegment,
  AppState,
  CefrLevel,
  DeckName,
  LexiconStatus,
  ReadingHistoryEntry,
  SRSCard
} from '../types';
import { GRADED_READINGS, type GradedReading } from '../data/readings';
import { ALL_DECKS } from '../data/starterDecks';
import { isCardMastered } from '../lib/fsrs';
import { parseEpubFile, type ParsedEpubBook } from '../lib/epubParser';
import { deleteEpubBook, listSavedEpubBooks, saveEpubBook } from '../lib/localDb';
import {
  formatClock,
  getWordCandidates,
  lookupEnglishWord,
  normalizeWord,
  parseSrtContent,
  shuffleOptionsWithAnswer,
  speakEnglish,
  translateEnglishText,
  type WordLookupResult
} from '../lib/utils';

interface Props {
  state: AppState;
  initialTextId?: string;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
  onRecordReading: (p: Omit<ReadingHistoryEntry, 'id' | 'at' | 'verifiedWpm'>) => void;
  onSaveReadingPosition?: (textId: string, paragraphIndex: number, scrollPct: number) => void;
  onToggleReadingFavorite: (textId: string) => void;
  onUpsertLexicon: (p: {
    word: string;
    status?: LexiconStatus;
    meaning?: string;
    phonetic?: string;
    partOfSpeech?: string;
    example?: { en: string; pt?: string; source: string };
    incrementExposure?: boolean;
    silent?: boolean;
  }) => void;
  onToggleKnownWord: (word: string) => void;
  onMarkWordsBatchStatus: (words: string[], status: LexiconStatus) => void;
  onSaveText: (title: string, level: string, content: string) => string;
  onNotify: (msg: string) => void;
}

type ReadingMode = 'intensive' | 'extensive' | 'no_translation' | 'focus';
const AUDIO_SPEEDS = [0.75, 0.9, 1.0, 1.15];

interface CoverageStats {
  uniqueTotal: number;
  uniqueKnown: number;
  uniqueLearning: number;
  uniqueUnknown: number;
  uniqueKnownPct: number;
  uniqueLearningPct: number;
  occurrenceTotal: number;
  occurrenceKnownPct: number;
  occurrenceLearningPct: number;
  difficultyLabel: 'Acessível' | 'Ideal (+1)' | 'Desafiador';
  unknownList: string[];
}

function computeFullCoverage(
  content: string,
  statusResolver: (w: string) => 'known' | 'learning' | 'unknown'
): CoverageStats {
  const words = content.match(/[A-Za-z]+(?:['\u2019][A-Za-z]+)?/g) || [];
  const uniq = new Map<string, 'known' | 'learning' | 'unknown'>();
  let occTotal = 0;
  let occKnown = 0;
  let occLearning = 0;

  for (const raw of words) {
    const n = normalizeWord(raw);
    if (n.length < 2) continue;
    occTotal++;
    let st = uniq.get(n);
    if (!st) {
      st = statusResolver(n);
      uniq.set(n, st);
    }
    if (st === 'known') occKnown++;
    else if (st === 'learning') occLearning++;
  }

  let uKnown = 0;
  let uLearning = 0;
  let uUnknown = 0;
  const unknownList: string[] = [];
  uniq.forEach((st, w) => {
    if (st === 'known') uKnown++;
    else if (st === 'learning') uLearning++;
    else {
      uUnknown++;
      unknownList.push(w);
    }
  });

  const uniqueTotal = uniq.size;
  const uniqueKnownPct = uniqueTotal ? Math.round((uKnown / uniqueTotal) * 100) : 0;
  const uniqueLearningPct = uniqueTotal ? Math.round((uLearning / uniqueTotal) * 100) : 0;
  const occurrenceKnownPct = occTotal ? Math.round((occKnown / occTotal) * 100) : 0;
  const occurrenceLearningPct = occTotal ? Math.round((occLearning / occTotal) * 100) : 0;

  const difficultyLabel: CoverageStats['difficultyLabel'] =
    occurrenceKnownPct >= 88 ? 'Acessível' : occurrenceKnownPct >= 70 ? 'Ideal (+1)' : 'Desafiador';

  return {
    uniqueTotal,
    uniqueKnown: uKnown,
    uniqueLearning: uLearning,
    uniqueUnknown: uUnknown,
    uniqueKnownPct,
    uniqueLearningPct,
    occurrenceTotal: occTotal,
    occurrenceKnownPct,
    occurrenceLearningPct,
    difficultyLabel,
    unknownList
  };
}

export function ReaderModule({
  state,
  initialTextId,
  onAddCard,
  onRecordReading,
  onSaveReadingPosition,
  onToggleReadingFavorite,
  onUpsertLexicon,
  onToggleKnownWord,
  onMarkWordsBatchStatus,
  onSaveText,
  onNotify
}: Props) {
  const initialGraded = initialTextId ? GRADED_READINGS.find((r) => r.id === initialTextId) : undefined;
  const initialSaved = !initialGraded && initialTextId ? state.savedTexts.find((t) => t.id === initialTextId) : undefined;
  const initialReading = initialGraded || GRADED_READINGS[0];

  const [activeId, setActiveId] = useState<string>(initialSaved ? initialSaved.id : initialReading.id);
  const [title, setTitle] = useState(initialSaved ? initialSaved.title : initialReading.title);
  const [level, setLevel] = useState<string>(initialSaved ? initialSaved.level : initialReading.level);
  const [text, setText] = useState(initialSaved ? initialSaved.content : initialReading.content);
  const [editMode, setEditMode] = useState(false);

  // Biblioteca offline de livros .EPUB (IndexedDB) + capítulo ativo
  const [savedEpubs, setSavedEpubs] = useState<ParsedEpubBook[]>([]);
  const [activeEpubBook, setActiveEpubBook] = useState<ParsedEpubBook | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);
  const [importingEpub, setImportingEpub] = useState(false);

  // Filtros da biblioteca
  const [libLevel, setLibLevel] = useState<'ALL' | CefrLevel | 'FAV'>('ALL');
  const [libSearch, setLibSearch] = useState('');

  // Modos e controles de leitura (respeita preferências globais)
  const [readingMode, setReadingMode] = useState<ReadingMode>(
    state.settings?.translationSupport === 'minimal' ? 'no_translation' : 'intensive'
  );
  const [readingAloud, setReadingAloud] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<number>(state.settings?.audioRate || 0.9);
  const [highlightUnknown, setHighlightUnknown] = useState(true);
  const [fontSize, setFontSize] = useState<number>(state.settings?.fontScale || 18);

  useEffect(() => {
    if (state.settings?.fontScale) setFontSize(state.settings.fontScale);
  }, [state.settings?.fontScale]);

  useEffect(() => {
    if (state.settings?.audioRate) setAudioSpeed(state.settings.audioRate);
  }, [state.settings?.audioRate]);

  useEffect(() => {
    if (state.settings?.translationSupport === 'minimal') {
      setReadingMode((m) => (m === 'focus' ? m : 'no_translation'));
    } else if (state.settings?.translationSupport === 'full') {
      setReadingMode((m) => (m === 'no_translation' ? 'intensive' : m));
    }
  }, [state.settings?.translationSupport]);

  useEffect(() => {
    if (editMode) setReadingTimerOn(false);
  }, [editMode]);

  // Cronômetro real de leitura (WPM só é validado com compreensão >= 75%)
  const [readingTimerOn, setReadingTimerOn] = useState(false);
  const [readingElapsedSec, setReadingElapsedSec] = useState(0);
  const [lookupsCount, setLookupsCount] = useState(0);
  const [sessionRecorded, setSessionRecorded] = useState(false);

  // Quiz de compreensão da leitura atual
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // Revisão explícita pós-leitura (substitui marcação automática indevida!)
  const [showPostWordReview, setShowPostWordReview] = useState(false);
  const [selectedReviewWords, setSelectedReviewWords] = useState<Record<string, boolean>>({});

  // Inspetor de palavra/expressão com proteção contra race conditions (AbortController + seq)
  const [selectedWord, setSelectedWord] = useState<string>('');
  const [isPhraseSelection, setIsPhraseSelection] = useState(false);
  const [selectedSentence, setSelectedSentence] = useState<string>('');
  const [sentencePt, setSentencePt] = useState<string>('');
  const [loadingSentencePt, setLoadingSentencePt] = useState(false);
  const [lookup, setLookup] = useState<WordLookupResult | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);

  const lookupSeqRef = useRef(0);
  const lookupAbortRef = useRef<AbortController | null>(null);

  const [cardTerm, setCardTerm] = useState('');
  const [cardMeaning, setCardMeaning] = useState('');
  const [cardDeck, setCardDeck] = useState<DeckName>('Minhas Minerações');

  const focusMode = readingMode === 'focus';
  const hideTranslations = readingMode === 'no_translation';

  const currentReadingMeta: GradedReading | null = useMemo(
    () => GRADED_READINGS.find((r) => r.id === activeId) || null,
    [activeId]
  );

  // Carrega texto quando deep-link mudar (sem sequestrar texto próprio recém-salvo pelo usuário!)
  const appliedInitialTextRef = useRef<string | undefined>(initialTextId);
  useEffect(() => {
    if (!initialTextId || appliedInitialTextRef.current === initialTextId) return;
    const matchGraded = GRADED_READINGS.find((r) => r.id === initialTextId);
    if (matchGraded) {
      appliedInitialTextRef.current = initialTextId;
      if (matchGraded.id !== activeId) openGradedReading(matchGraded);
      return;
    }
    const matchSaved = state.savedTexts.find((t) => t.id === initialTextId);
    if (matchSaved) {
      appliedInitialTextRef.current = initialTextId;
      if (matchSaved.id !== activeId) {
        resetReadingSession();
        setActiveEpubBook(null);
        setActiveId(matchSaved.id);
        setTitle(matchSaved.title);
        setLevel(matchSaved.level);
        setText(matchSaved.content);
        setEditMode(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTextId, state.savedTexts]);

  useEffect(() => {
    let cancelled = false;
    void listSavedEpubBooks().then((books) => {
      if (!cancelled) setSavedEpubs(books);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      lookupAbortRef.current?.abort();
    };
  }, []);

  const readingSegmentsRef = useRef<ActiveTimeSegment[]>([]);
  const openReadSegmentStartRef = useRef<string | null>(null);
  const everUsedTranslationRef = useRef<boolean>(false);
  const readingRecordedOnceRef = useRef<boolean>(false);

  const closeReadingSegment = () => {
    if (!openReadSegmentStartRef.current) return;
    const endedAt = new Date().toISOString();
    const startMs = new Date(openReadSegmentStartRef.current).getTime();
    const endMs = new Date(endedAt).getTime();
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs) {
      readingSegmentsRef.current = [
        ...readingSegmentsRef.current,
        { startedAt: openReadSegmentStartRef.current, endedAt }
      ];
    }
    openReadSegmentStartRef.current = null;
  };

  useEffect(() => {
    if (!readingTimerOn) {
      closeReadingSegment();
      return;
    }
    if (typeof document === 'undefined' || document.visibilityState === 'visible') {
      if (!openReadSegmentStartRef.current) openReadSegmentStartRef.current = new Date().toISOString();
    }
    const onVis = () => {
      if (document.visibilityState === 'hidden') closeReadingSegment();
      else if (!openReadSegmentStartRef.current) openReadSegmentStartRef.current = new Date().toISOString();
    };
    document.addEventListener('visibilitychange', onVis);
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      if (!openReadSegmentStartRef.current) openReadSegmentStartRef.current = new Date().toISOString();
      setReadingElapsedSec((s) => s + 1);
    }, 1000);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      closeReadingSegment();
    };
  }, [readingTimerOn]);

  const resetReadingSession = () => {
    window.speechSynthesis?.cancel();
    lookupAbortRef.current?.abort();
    openReadSegmentStartRef.current = null;
    readingSegmentsRef.current = [];
    everUsedTranslationRef.current = false;
    readingRecordedOnceRef.current = false;
    setReadingAloud(false);
    setReadingTimerOn(false);
    setReadingElapsedSec(0);
    setLookupsCount(0);
    setSessionRecorded(false);
    setQuizAnswers({});
    setShowPostWordReview(false);
    setSelectedReviewWords({});
    setSelectedWord('');
    setLookup(null);
    setSentencePt('');
  };

  const openGradedReading = (r: GradedReading) => {
    resetReadingSession();
    setActiveEpubBook(null);
    setActiveId(r.id);
    setTitle(r.title);
    setLevel(r.level);
    setText(r.content);
    setEditMode(false);
  };

  const openEpubChapter = (book: ParsedEpubBook, chapterIndex: number) => {
    if (!book.chapters.length) return;
    const safeIdx = Math.max(0, Math.min(chapterIndex, book.chapters.length - 1));
    const chapter = book.chapters[safeIdx];
    resetReadingSession();
    setActiveEpubBook(book);
    setActiveChapterIdx(safeIdx);
    setActiveId(`${book.id}::ch-${safeIdx}`);
    setTitle(`${book.title} — ${chapter.title}`);
    setLevel('B1');
    setText(chapter.content);
    setEditMode(false);
  };

  const handleDeleteEpubBook = async (book: ParsedEpubBook) => {
    await deleteEpubBook(book.id);
    setSavedEpubs((prev) => prev.filter((b) => b.id !== book.id));
    if (activeEpubBook?.id === book.id) {
      openGradedReading(GRADED_READINGS[0]);
    }
    onNotify(`Livro "${book.title}" removido da biblioteca offline.`);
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
    if (state.settings?.audioVoiceName) {
      const voice = window.speechSynthesis.getVoices().find((v) => v.name === state.settings.audioVoiceName);
      if (voice) utter.voice = voice;
    }
    utter.onend = () => setReadingAloud(false);
    utter.onerror = () => setReadingAloud(false);
    setReadingAloud(true);
    window.speechSynthesis.speak(utter);
  };

  // Mapa unificado de status: Dicionário Pessoal + knownWords + Anki FSRS
  const vocabStatusMap = useMemo(() => {
    const map = new Map<string, 'known' | 'learning'>();
    for (const [w, entry] of Object.entries(state.lexicon || {})) {
      if (entry.status === 'familiar' || entry.status === 'consolidated' || entry.status === 'ignored') {
        map.set(w, 'known');
      } else if (entry.status === 'learning' || entry.status === 'needs_review') {
        map.set(w, 'learning');
      }
    }
    for (const w of state.knownWords || []) {
      const norm = normalizeWord(w);
      if (norm.length >= 2 && !map.has(norm)) map.set(norm, 'known');
    }
    for (const c of state.cards) {
      if (c.suspended) continue;
      const status = isCardMastered(c) ? 'known' : 'learning';
      const tokens = normalizeWord(c.term).match(/[a-z']+/g) || [];
      if (tokens.length === 1 && tokens[0].length >= 2) {
        if (map.get(tokens[0]) !== 'known') map.set(tokens[0], status);
      }
    }
    return map;
  }, [state.cards, state.knownWords, state.lexicon]);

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

  // Cobertura por ocorrências + únicas calculada para toda a biblioteca antes de abrir
  const libraryCoverageMap = useMemo(() => {
    const out: Record<string, CoverageStats> = {};
    for (const s of GRADED_READINGS) {
      out[s.id] = computeFullCoverage(s.content, getStatusForToken);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vocabStatusMap]);

  const visibleReadings = useMemo(() => {
    const q = libSearch.trim().toLocaleLowerCase('pt-BR');
    return GRADED_READINGS.filter((r) => {
      if (libLevel === 'FAV' && !state.readingBookmarks?.[r.id]?.favorite) return false;
      if (libLevel !== 'ALL' && libLevel !== 'FAV' && r.level !== libLevel) return false;
      if (!q) return true;
      return `${r.title} ${r.category} ${r.theme} ${r.keywords.join(' ')}`.toLocaleLowerCase('pt-BR').includes(q);
    });
  }, [libLevel, libSearch, state.readingBookmarks]);

  const tokens = useMemo(() => {
    const out: { text: string; isWord: boolean; idx: number }[] = [];
    const re = /([A-Za-z]+(?:['\u2019][A-Za-z]+)?|[^A-Za-z]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      out.push({ text: m[0], isWord: /^[A-Za-z]/.test(m[0]), idx: m.index });
    }
    return out;
  }, [text]);

  // Pré-computa âncoras de parágrafo em O(N) para Retomar §N sem custo O(N²) em capítulos longos
  const paraBreakByTokenIndex = useMemo(() => {
    const map = new Map<number, number>();
    let paraNum = 1;
    for (let i = 0; i < tokens.length; i++) {
      if (!tokens[i].isWord && /\n\s*\n/.test(tokens[i].text)) {
        map.set(i, paraNum++);
      }
    }
    return map;
  }, [tokens]);

  const wordCount = useMemo(() => tokens.filter((t) => t.isWord).length, [tokens]);
  const coverage = useMemo(
    () => computeFullCoverage(text, getStatusForToken),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [text, vocabStatusMap]
  );

  // Questões embaralhadas deterministicamente para o texto atual
  const shuffledQuestions = useMemo(() => {
    if (!currentReadingMeta?.questions.length) return [];
    return currentReadingMeta.questions.map((q, qi) => {
      const sh = shuffleOptionsWithAnswer(q.o, q.a, `${currentReadingMeta.id}-q${qi}`);
      return { ...q, shuffledOptions: sh.options, shuffledAnswer: sh.correctIndex };
    });
  }, [currentReadingMeta]);

  const quizScore = useMemo(() => {
    if (!shuffledQuestions.length) return null;
    if (Object.keys(quizAnswers).length < shuffledQuestions.length) return null;
    const correct = shuffledQuestions.filter((q, i) => quizAnswers[i] === q.shuffledAnswer).length;
    return {
      correct,
      total: shuffledQuestions.length,
      pct: Math.round((correct / shuffledQuestions.length) * 100)
    };
  }, [quizAnswers, shuffledQuestions]);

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
    // Cancela requisição anterior imediatamente para nunca exibir tradução de seleção anterior!
    lookupAbortRef.current?.abort();
    const controller = new AbortController();
    lookupAbortRef.current = controller;
    const reqId = ++lookupSeqRef.current;

    setLookupsCount((n) => n + 1);
    if (!hideTranslations) {
      everUsedTranslationRef.current = true;
    }
    setSelectedWord(phraseOrWord);
    setIsPhraseSelection(isPhrase);
    setSelectedSentence(sentence);
    setCardTerm(phraseOrWord.toLowerCase());
    setCardMeaning('');
    setSentencePt('');
    setLoadingLookup(true);
    setLoadingSentencePt(!hideTranslations);
    setLookup(null);

    const sentencePromise =
      !hideTranslations && sentence
        ? translateEnglishText(sentence, controller.signal)
        : Promise.resolve(null);

    try {
      if (isPhrase) {
        const pt = hideTranslations ? null : await translateEnglishText(phraseOrWord, controller.signal);
        if (reqId !== lookupSeqRef.current) return;
        setLookup({ word: phraseOrWord, translationPt: pt || undefined });
        setCardMeaning(pt || '');
      } else {
        const res = await lookupEnglishWord(phraseOrWord, controller.signal);
        if (reqId !== lookupSeqRef.current) return;
        setLookup(res);
        setCardMeaning(res.translationPt || res.definitionEn || '');
        // Alimenta automaticamente o Dicionário Pessoal Unificado
        onUpsertLexicon({
          word: phraseOrWord,
          meaning: res.translationPt || res.definitionEn || undefined,
          phonetic: res.phonetic,
          partOfSpeech: res.partOfSpeech,
          example: sentence ? { en: sentence, source: `Leitor · ${title}` } : undefined,
          incrementExposure: true,
          silent: true
        });
      }
    } finally {
      if (reqId === lookupSeqRef.current) setLoadingLookup(false);
    }

    if (!hideTranslations) {
      try {
        const sPt = await sentencePromise;
        if (reqId === lookupSeqRef.current) setSentencePt(sPt || '');
      } finally {
        if (reqId === lookupSeqRef.current) setLoadingSentencePt(false);
      }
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

    if (file.name.toLowerCase().endsWith('.epub') || file.type === 'application/epub+zip') {
      setImportingEpub(true);
      try {
        const buffer = await file.arrayBuffer();
        const book = await parseEpubFile(buffer, file.name);
        await saveEpubBook(book);
        setSavedEpubs((prev) => [book, ...prev.filter((b) => b.id !== book.id)]);
        openEpubChapter(book, 0);
        onNotify(
          `EPUB "${book.title}" importado (${book.chapters.length} ${book.chapters.length === 1 ? 'capítulo' : 'capítulos'}).`
        );
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Não foi possível importar o arquivo EPUB.');
      } finally {
        setImportingEpub(false);
        e.target.value = '';
      }
      return;
    }

    const raw = await file.text();
    const isSrt = file.name.toLowerCase().endsWith('.srt') || /\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(raw);
    const parsed = isSrt ? parseSrtContent(raw).join('\n') : raw;
    resetReadingSession();
    setActiveEpubBook(null);
    setActiveId(`imported-${Date.now()}`);
    setTitle(file.name.replace(/\.(srt|txt)$/i, ''));
    setLevel('B1');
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
      source: 'Mineração'
    });
    if (!isPhraseSelection && selectedWord) {
      onUpsertLexicon({
        word: selectedWord,
        status: 'learning',
        meaning: cardMeaning,
        example: selectedSentence ? { en: selectedSentence, pt: sentencePt || undefined, source: `Leitor · ${title}` } : undefined,
        silent: true
      });
    }
  };

  const handleFinishReading = () => {
    closeReadingSegment();
    setReadingTimerOn(false);
    const segs = [...readingSegmentsRef.current];
    // Nunca fabrica duração artificial se o cronômetro de leitura não foi iniciado!
    const elapsed = readingElapsedSec;
    const presentationWpm = readingElapsedSec >= 10 && wordCount >= 30
      ? Math.round((wordCount / readingElapsedSec) * 60)
      : 0;
    const validLevel: CefrLevel =
      level === 'A1' || level === 'A2' || level === 'B1' || level === 'B2' || level === 'C1'
        ? level
        : 'B1';

    // Evita dupla contagem de minutos/palavras se o usuário clicar "Refazer" no quiz e registrar de novo
    const isRetryRecord = readingRecordedOnceRef.current;
    readingRecordedOnceRef.current = true;
    readingSegmentsRef.current = [];
    setReadingElapsedSec(0);

    onRecordReading({
      textId: activeId,
      title,
      level: validLevel,
      wordCount: isRetryRecord ? 0 : wordCount,
      elapsedSec: isRetryRecord ? 0 : elapsed,
      activeSegments: !isRetryRecord && segs.length ? segs : undefined,
      presentationWpm,
      comprehensionPct: quizScore ? quizScore.pct : null,
      lookupsCount,
      mode: readingMode,
      usedTranslationSupport: everUsedTranslationRef.current || lookupsCount > 0 || !!sentencePt
    });
    setSessionRecorded(true);

    // NUNCA marca palavras desconhecidas como conhecidas automaticamente!
    // Oferece revisão explícita opcional para o usuário escolher apenas o que realmente entendeu.
    if (coverage.unknownList.length > 0) {
      setShowPostWordReview(true);
    }
  };

  const applyExplicitWordReview = (status: LexiconStatus) => {
    const picked = Object.keys(selectedReviewWords).filter((w) => selectedReviewWords[w]);
    if (!picked.length) {
      onNotify('Selecione ao menos uma palavra na lista abaixo.');
      return;
    }
    onMarkWordsBatchStatus(picked, status);
    setSelectedReviewWords({});
  };

  const isSelectedKnown = !isPhraseSelection && selectedWord ? getStatusForToken(selectedWord) === 'known' : false;
  const isFav = !!state.readingBookmarks?.[activeId]?.favorite;
  const isCompleted = !!state.readingBookmarks?.[activeId]?.completed;

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 22 }}>Leitor Interativo ({GRADED_READINGS.length} textos A1→C1)</h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
            Clique em palavras ou selecione trechos para consultar, acompanhar cobertura real de vocabulário e validar seu WPM.
          </p>
        </div>
        <div className="row-gap">
          {(state.bestReadingWpm || 0) > 0 && (
            <span className="badge b-ok" style={{ padding: '5px 10px' }}>
              <Gauge size={13} /> {state.bestReadingWpm} WPM
            </span>
          )}
          <label className="btn btn-primary btn-sm" style={{ cursor: importingEpub ? 'wait' : 'pointer' }}>
            <Upload size={14} /> {importingEpub ? 'Importando…' : 'Importar .EPUB / .SRT / .TXT'}
            <input type="file" accept=".epub,.srt,.txt" hidden disabled={importingEpub} onChange={handleFileUpload} />
          </label>
          <button className="btn btn-soft btn-sm" onClick={() => setEditMode((m) => !m)}>
            {editMode ? <><BookOpen size={14} /> Modo Leitura</> : <><PenLine size={14} /> Colar texto</>}
          </button>
        </div>
      </div>

      {/* BIBLIOTECA GRADUADA COM FILTROS E COBERTURA REAL */}
      <div className="card" style={{ padding: 14 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div className="row-gap" style={{ gap: 6 }}>
            {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'FAV'] as const).map((lv) => (
              <button
                key={lv}
                className={`chip ${libLevel === lv ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => setLibLevel(lv)}
              >
                {lv === 'ALL' ? `Todos (${GRADED_READINGS.length})` : lv === 'FAV' ? 'Favoritos' : lv}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="input"
            style={{ width: 220, padding: '6px 10px', fontSize: 13 }}
            value={libSearch}
            onChange={(e) => setLibSearch(e.target.value)}
            placeholder="Buscar texto ou tema..."
          />
        </div>

        <div className="row-gap" style={{ gap: 7 }}>
          {visibleReadings.map((s) => {
            const cov = libraryCoverageMap[s.id];
            const done = !!state.readingBookmarks?.[s.id]?.completed;
            const fav = !!state.readingBookmarks?.[s.id]?.favorite;
            return (
              <button
                key={s.id}
                className={`chip ${activeId === s.id ? 'active' : ''}`}
                onClick={() => openGradedReading(s)}
                title={`${s.theme} · Ocorrências conhecidas: ${cov?.occurrenceKnownPct ?? 0}% · Únicas: ${cov?.uniqueKnownPct ?? 0}% (${cov?.difficultyLabel})`}
              >
                {done && <Check size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />}
                {fav && <Star size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />}
                {s.level} · {s.title.length > 26 ? `${s.title.slice(0, 25)}…` : s.title}
                {cov && cov.occurrenceKnownPct > 0 && (
                  <span style={{ marginLeft: 5, opacity: 0.85, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                    {cov.occurrenceKnownPct}%
                  </span>
                )}
              </button>
            );
          })}
          {state.savedTexts.map((st) => (
            <button
              key={st.id}
              className={`chip ${activeId === st.id ? 'active' : ''}`}
              onClick={() => {
                resetReadingSession();
                setActiveEpubBook(null);
                setActiveId(st.id);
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

        {savedEpubs.length > 0 && (
          <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <div className="row-between" style={{ marginBottom: 7 }}>
              <span className="kpi-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--brand)' }}>
                <BookMarked size={12} /> ESTANTE EPUB OFFLINE ({savedEpubs.length})
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                Salvos localmente no dispositivo (IndexedDB)
              </span>
            </div>
            <div className="row-gap" style={{ gap: 7 }}>
              {savedEpubs.map((book) => {
                const isOpen = activeEpubBook?.id === book.id;
                return (
                  <div
                    key={book.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      background: isOpen ? 'var(--brand-soft)' : 'var(--surface-2)',
                      border: `1px solid ${isOpen ? 'var(--brand)' : 'var(--border)'}`,
                      borderRadius: 999,
                      padding: '3px 6px 3px 10px'
                    }}
                  >
                    <button
                      type="button"
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: isOpen ? 'var(--brand-ink)' : 'var(--ink)',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '2px 2px'
                      }}
                      onClick={() => openEpubChapter(book, isOpen ? activeChapterIdx : 0)}
                      title={`${book.title}${book.author ? ` — ${book.author}` : ''} (${book.chapters.length} cap.)`}
                    >
                      {book.title.length > 28 ? `${book.title.slice(0, 27)}…` : book.title}{' '}
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, opacity: 0.78 }}>
                        ({book.chapters.length} cap.)
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '3px 5px', borderRadius: 999 }}
                      onClick={() => void handleDeleteEpubBook(book)}
                      title={`Remover "${book.title}" da estante offline`}
                      aria-label={`Remover livro ${book.title}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className={focusMode ? '' : 'reader-layout'}>
        <article className="card" style={focusMode ? { maxWidth: 820, marginInline: 'auto' } : undefined}>
          {/* BARRA SUPERIOR: MODOS DE LEITURA + CRONÔMETRO + ÁUDIO */}
          <div className="row-between" style={{ marginBottom: 12, gap: 8 }}>
            <div className="row-gap" style={{ gap: 6 }}>
              <span className="badge b-text">{level}</span>
              <span className="badge b-neutral">{wordCount} palavras</span>
              <span
                className={`badge ${
                  coverage.difficultyLabel === 'Acessível'
                    ? 'b-ok'
                    : coverage.difficultyLabel === 'Ideal (+1)'
                      ? 'b-game'
                      : 'b-exam'
                }`}
              >
                {coverage.difficultyLabel}
              </span>
              {isCompleted && (
                <span className="badge b-ok">
                  <Check size={11} /> Lido
                </span>
              )}
              <button
                className={`btn btn-sm ${isFav ? 'btn-accent' : 'btn-ghost'}`}
                onClick={() => onToggleReadingFavorite(activeId)}
                title="Favoritar texto"
                aria-label={isFav ? 'Remover dos favoritos' : 'Favoritar texto'}
              >
                <Star size={13} />
              </button>
              {!editMode && (
                <button
                  className={`btn btn-sm ${readingTimerOn ? 'btn-accent' : 'btn-soft'}`}
                  onClick={() => setReadingTimerOn((v) => !v)}
                  title="Meça seu tempo real de leitura (validado somente após >=75% no quiz)"
                >
                  <Gauge size={13} />{' '}
                  {readingTimerOn
                    ? `Lendo · ${formatClock(readingElapsedSec)}`
                    : readingElapsedSec > 0
                      ? `Pausado · ${formatClock(readingElapsedSec)}`
                      : 'Cronometrar'}
                </button>
              )}
            </div>

            {!editMode && (
              <div className="row-gap" style={{ gap: 6 }}>
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 8px', fontSize: 12.5 }}
                  value={readingMode}
                  onChange={(e) => {
                    const m = e.target.value as ReadingMode;
                    setReadingMode(m);
                    if (m === 'extensive') setHighlightUnknown(false);
                    if (m === 'intensive') setHighlightUnknown(true);
                  }}
                  aria-label="Modo de leitura"
                >
                  <option value="intensive">Intensiva (destaque + PT)</option>
                  <option value="extensive">Extensiva (fluida)</option>
                  <option value="no_translation">Sem tradução PT</option>
                  <option value="focus">Modo Foco</option>
                </select>

                <button
                  className={`btn btn-sm ${highlightUnknown ? 'btn-soft' : 'btn-ghost'}`}
                  onClick={() => setHighlightUnknown((v) => !v)}
                  title="Destacar palavras ainda desconhecidas"
                >
                  <Eye size={13} /> {highlightUnknown ? 'Destaque' : 'Limpo'}
                </button>

                <div className="pace-switch" aria-label="Tamanho da fonte">
                  <button className="pace-btn" onClick={() => setFontSize((f) => Math.max(15, f - 2))}>A-</button>
                  <button className="pace-btn" onClick={() => setFontSize((f) => Math.min(24, f + 2))}>A+</button>
                </div>

                <button
                  className="btn btn-soft btn-sm"
                  onClick={() => setReadingMode((m) => (m === 'focus' ? 'intensive' : 'focus'))}
                  title="Alternar Modo Foco"
                  aria-label={focusMode ? 'Sair do Modo Foco' : 'Entrar no Modo Foco'}
                >
                  {focusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>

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
              </div>
            )}

            {editMode && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  const safeTitle = title.trim() || 'Texto personalizado';
                  const safeLevel = level || 'B1';
                  const newId = onSaveText(safeTitle, safeLevel, text);
                  resetReadingSession();
                  setActiveEpubBook(null);
                  setActiveId(newId);
                  setTitle(safeTitle);
                  setLevel(safeLevel);
                  setEditMode(false);
                }}
              >
                <Save size={14} /> Salvar e ler
              </button>
            )}
          </div>

          {/* COBERTURA DUPLA: OCORRÊNCIAS vs PALAVRAS ÚNICAS */}
          {!editMode && (
            <div className="lingq-meter">
              <div className="row-between" style={{ fontSize: 12.5, marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: 'var(--ink-soft)' }}>
                  Ocorrências conhecidas: <b style={{ color: 'var(--ok)' }}>{coverage.occurrenceKnownPct}%</b> · Palavras únicas: <b>{coverage.uniqueKnownPct}%</b>
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  {coverage.uniqueKnown} conhecidas · {coverage.uniqueLearning} aprendendo · {coverage.uniqueUnknown} novas · {lookupsCount} consultas
                </span>
              </div>
              <div className="lingq-bar">
                <div className="lingq-seg-known" style={{ width: `${coverage.occurrenceKnownPct}%` }} />
                <div className="lingq-seg-learning" style={{ width: `${coverage.occurrenceLearningPct}%` }} />
              </div>
              {currentReadingMeta && (
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6 }}>
                  <b>Objetivo pedagógico:</b> {currentReadingMeta.objective}
                </div>
              )}
            </div>
          )}

          {/* SELETOR DE CAPÍTULO (QUANDO UM LIVRO .EPUB ESTÁ ABERTO) */}
          {!editMode && activeEpubBook && (
            <div className="card-soft" style={{ marginBottom: 14, padding: '10px 12px', borderColor: 'var(--brand)' }}>
              <div className="row-between" style={{ gap: 8, marginBottom: 8 }}>
                <div>
                  <span className="kpi-label" style={{ color: 'var(--brand)' }}>
                    SELETOR DE CAPÍTULO · EPUB OFFLINE
                  </span>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>
                    {activeEpubBook.title}
                    {activeEpubBook.author ? (
                      <span style={{ fontWeight: 500, color: 'var(--ink-soft)' }}> · {activeEpubBook.author}</span>
                    ) : null}
                  </div>
                </div>
                <span className="badge b-neutral">
                  Capítulo {activeChapterIdx + 1} de {activeEpubBook.chapters.length}
                </span>
              </div>
              <div className="row-gap" style={{ gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  disabled={activeChapterIdx <= 0}
                  onClick={() => openEpubChapter(activeEpubBook, activeChapterIdx - 1)}
                >
                  <ChevronLeft size={14} /> Capítulo anterior
                </button>
                <select
                  className="select"
                  style={{ flex: 1, minWidth: 180, padding: '6px 10px', fontSize: 13 }}
                  value={activeChapterIdx}
                  onChange={(e) => openEpubChapter(activeEpubBook, Number(e.target.value))}
                  aria-label="Selecionar capítulo do livro EPUB"
                >
                  {activeEpubBook.chapters.map((ch, idx) => (
                    <option key={ch.id} value={idx}>
                      Cap {idx + 1} · {ch.title} ({ch.wordCount} pal.)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  disabled={activeChapterIdx >= activeEpubBook.chapters.length - 1}
                  onClick={() => openEpubChapter(activeEpubBook, activeChapterIdx + 1)}
                >
                  Próximo capítulo <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* BARRA INLINE NO MODO FOCO */}
          {focusMode && selectedWord && !editMode && (
            <div className="card-soft" style={{ marginBottom: 14, borderColor: 'var(--brand)' }}>
              <div className="row-between" style={{ marginBottom: 4 }}>
                <div className="row-gap">
                  <strong style={{ fontSize: 16, color: 'var(--brand-ink)' }}>{selectedWord}</strong>
                  {lookup?.phonetic && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-muted)' }}>{lookup.phonetic}</span>
                  )}
                  <span style={{ fontSize: 14, color: 'var(--ink)' }}>
                    — {loadingLookup ? 'Consultando…' : cardMeaning || lookup?.definitionEn || 'Indisponível offline'}
                  </span>
                </div>
                <div className="row-gap">
                  <button className="btn btn-soft btn-sm" onClick={() => speakEnglish(selectedWord, audioSpeed, state.settings?.audioVoiceName)} aria-label={`Ouvir ${selectedWord}`}>
                    <Volume2 size={13} />
                  </button>
                  {!isPhraseSelection && (
                    <button
                      className={`btn btn-sm ${isSelectedKnown ? 'btn-ok' : 'btn-soft'}`}
                      onClick={() => onToggleKnownWord(selectedWord)}
                    >
                      <Check size={13} /> {isSelectedKnown ? 'Familiar' : 'Marcar familiar'}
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
              {!loadingLookup && !cardMeaning && (
                <div className="row-gap" style={{ marginTop: 6 }}>
                  <input
                    className="input"
                    style={{ flex: 1, padding: '5px 8px', fontSize: 12.5 }}
                    value={cardMeaning}
                    onChange={(e) => setCardMeaning(e.target.value)}
                    placeholder="Tradução offline indisponível — digite o significado para salvar no Anki…"
                  />
                </div>
              )}
              {!hideTranslations && sentencePt && (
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
                  placeholder="Cole aqui qualquer artigo, diálogo de jogo, documentação ou legenda em inglês..."
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="row-between" style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: 23, margin: 0 }}>{title}</h3>
                {onSaveReadingPosition && (
                  <div className="row-gap" style={{ gap: 6 }}>
                    {state.readingBookmarks?.[activeId]?.paragraphIndex !== undefined && (
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => {
                          const pIdx = state.readingBookmarks?.[activeId]?.paragraphIndex || 0;
                          document.getElementById(`reader-p-${pIdx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                      >
                        <Bookmark size={12} /> Retomar §{(state.readingBookmarks?.[activeId]?.paragraphIndex || 0) + 1}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        const paras = text.split(/\n{2,}/).filter((p) => p.trim().length > 0);
                        const curSaved = state.readingBookmarks?.[activeId]?.paragraphIndex ?? -1;
                        const nextIdx = paras.length > 0 ? (curSaved + 1) % paras.length : 0;
                        const pct = paras.length > 0 ? Math.round(((nextIdx + 1) / paras.length) * 100) : 0;
                        onSaveReadingPosition(activeId, nextIdx, pct);
                        onNotify(`Posição salva no parágrafo ${nextIdx + 1}/${Math.max(1, paras.length)}.`);
                      }}
                      title="Salva o parágrafo atual para retomar exatamente deste ponto"
                    >
                      <Bookmark size={12} /> Salvar posição
                    </button>
                  </div>
                )}
              </div>
              <div className="reader-prose" style={{ fontSize: `${fontSize}px` }} onMouseUp={handleProseMouseUp}>
                <span id="reader-p-0" />
                {tokens.map((tk, i) => {
                  if (!tk.isWord) {
                    const paraAnchor = paraBreakByTokenIndex.get(i);
                    return paraAnchor !== undefined ? (
                      <span key={i} id={`reader-p-${paraAnchor}`}>
                        {tk.text}
                      </span>
                    ) : (
                      <span key={i}>{tk.text}</span>
                    );
                  }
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
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 14 }}>
                Dica: arraste sobre 2 a 6 palavras (ex: <i>run out of</i>) para consultar e minerar a expressão inteira.
              </p>

              {/* QUIZ DE COMPREENSÃO INTEGRADO (VALIDA WPM SOMENTE COM >= 75%) */}
              {shuffledQuestions.length > 0 && (
                <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
                  <div className="row-between" style={{ marginBottom: 6 }}>
                    <h4 style={{ fontSize: 17 }}>Checagem de Compreensão do Texto</h4>
                    <div className="row-gap">
                      {quizScore && (
                        <span className={`badge ${quizScore.pct >= 75 ? 'b-ok' : 'b-exam'}`}>
                          {quizScore.correct}/{quizScore.total} ({quizScore.pct}%) {quizScore.pct >= 75 ? '· Compreensão validada' : '· Abaixo de 75%'}
                        </span>
                      )}
                      {Object.keys(quizAnswers).length > 0 && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setQuizAnswers({});
                            setSessionRecorded(false);
                          }}
                        >
                          <RotateCcw size={13} /> Refazer
                        </button>
                      )}
                    </div>
                  </div>
                  {shuffledQuestions.map((q, qi) => {
                    const picked = quizAnswers[qi];
                    const answered = picked !== undefined;
                    return (
                      <div key={qi} className="quiz-q">
                        <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 6 }}>
                          {qi + 1}. {q.p}
                        </div>
                        {q.shuffledOptions.map((opt, oi) => {
                          let cls = '';
                          if (answered) {
                            if (oi === q.shuffledAnswer) cls = 'correct';
                            else if (oi === picked) cls = 'wrong';
                          }
                          return (
                            <button
                              key={oi}
                              className={`quiz-opt ${cls}`}
                              disabled={answered}
                              onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))}
                            >
                              {opt}
                            </button>
                          );
                        })}
                        {answered && (
                          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink-soft)' }}>
                            <b>{picked === q.shuffledAnswer ? 'Correto:' : 'Referência no texto:'}</b> {q.e}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* CONCLUSÃO HONESTA + REVISÃO EXPLÍCITA DE PALAVRAS NOVAS (ZERO AUTO-MARK!) */}
              <div className="row-between" style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                  {shuffledQuestions.length > 0 && !quizScore
                    ? 'Responda às perguntas acima antes de registrar para validar seu WPM real.'
                    : 'Nenhuma palavra desconhecida é marcada automaticamente como conhecida.'}
                </span>
                <button className="btn btn-ok" onClick={handleFinishReading} disabled={sessionRecorded}>
                  <CheckCircle2 size={15} /> {sessionRecorded ? 'Leitura registrada' : `Registrar leitura (+${wordCount} palavras)`}
                </button>
              </div>

              {showPostWordReview && coverage.unknownList.length > 0 && (
                <div className="card-soft" style={{ marginTop: 14, borderColor: 'var(--brand)' }}>
                  <div className="row-between" style={{ marginBottom: 8 }}>
                    <div>
                      <strong style={{ fontSize: 14.5 }}>Revisão opcional de palavras novas ({coverage.unknownList.length})</strong>
                      <p style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                        Marque apenas as palavras que você realmente reconheceu e deseja promover manualmente no Dicionário Pessoal.
                      </p>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => setShowPostWordReview(false)}>
                      Fechar
                    </button>
                  </div>
                  <div className="row-gap" style={{ gap: 6, marginBottom: 10 }}>
                    {coverage.unknownList.slice(0, 40).map((w) => {
                      const on = !!selectedReviewWords[w];
                      return (
                        <button
                          key={w}
                          className={`chip ${on ? 'active' : ''}`}
                          style={{ padding: '4px 9px', fontSize: 12 }}
                          onClick={() => setSelectedReviewWords((prev) => ({ ...prev, [w]: !prev[w] }))}
                        >
                          {w}
                        </button>
                      );
                    })}
                  </div>
                  <div className="row-gap">
                    <button className="btn btn-ok btn-sm" onClick={() => applyExplicitWordReview('familiar')}>
                      <Check size={13} /> Marcar selecionadas como Familiares
                    </button>
                    <button className="btn btn-soft btn-sm" onClick={() => applyExplicitWordReview('learning')}>
                      Marcar como Em aprendizado
                    </button>
                  </div>
                </div>
              )}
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
                Clique em qualquer palavra — ou arraste sobre uma expressão — para ver definição em inglês, tradução no contexto, registrar no Dicionário Pessoal ou salvar no Anki.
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
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => speakEnglish(selectedWord, audioSpeed, state.settings?.audioVoiceName)}
                    >
                      <Volume2 size={14} /> {isPhraseSelection ? 'Trecho' : 'Palavra'}
                    </button>
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => speakEnglish(selectedSentence, audioSpeed, state.settings?.audioVoiceName)}
                    >
                      <Volume2 size={14} /> Frase
                    </button>
                  </div>
                </div>

                {!isPhraseSelection && (
                  <button
                    className={`btn btn-sm ${isSelectedKnown ? 'btn-ok' : 'btn-soft'}`}
                    style={{ width: '100%', marginBottom: 12 }}
                    onClick={() => {
                      const nextStatus: LexiconStatus = isSelectedKnown ? 'learning' : 'familiar';
                      onUpsertLexicon({ word: selectedWord, status: nextStatus });
                    }}
                  >
                    <Check size={14} /> {isSelectedKnown ? 'Palavra familiar (clique para voltar a aprendendo)' : 'Marcar como familiar'}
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
                  {!hideTranslations ? (
                    <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--border-strong)', fontSize: 13, color: 'var(--brand-ink)' }}>
                      {loadingSentencePt ? 'Traduzindo frase no contexto…' : sentencePt || 'Tradução indisponível offline (use a definição ou glossário).'}
                    </div>
                  ) : (
                    <div style={{ marginTop: 6, fontSize: 12, color: 'var(--ink-muted)' }}>
                      Modo Sem Tradução ativo — interprete pelo contexto e pela definição em inglês.
                    </div>
                  )}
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
                    <Plus size={15} /> {loadingLookup ? 'Consultando…' : 'Enviar ao Anki'}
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
