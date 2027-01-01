import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Upload,
  Trophy,
  Eye,
  EyeOff,
  SkipBack,
  SkipForward,
  Plus,
  FileText,
  Film,
  Info,
  X,
  Repeat,
  Sparkles,
  BookMarked
} from 'lucide-react';
import type {
  ActiveTimeSegment,
  CefrLevel,
  DeckName,
  LexiconStatus,
  SRSCard,
  SubtitleHistoryEntry
} from '../types';
import { SUBTITLE_SCENES, type SubtitleLine, type SubtitleScene } from '../data/readerLibrary';
import { isCardMastered } from '../lib/fsrs';
import {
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
  bestWpm: number;
  cards: SRSCard[];
  currentLevel?: CefrLevel;
  initialSceneId?: string;
  initialLevelFilter?: CefrLevel;
  audioRate?: number;
  audioVoiceName?: string;
  translationSupport?: 'full' | 'blur' | 'minimal';
  onRecordSubtitle: (p: Omit<SubtitleHistoryEntry, 'id' | 'at' | 'verifiedWpm'>) => void;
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
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
  onNotify: (msg: string) => void;
}

const SPEED_PRESETS = [
  { wpm: 95, label: '95 WPM · A1' },
  { wpm: 115, label: '115 WPM · A2' },
  { wpm: 140, label: '140 WPM · B1' },
  { wpm: 165, label: '165 WPM · B2' },
  { wpm: 185, label: '185 WPM · C1' }
];

type LevelFilter = 'ALL' | CefrLevel;
type PtDisplayMode = 'visible' | 'blur' | 'hidden';
type PassMode = 1 | 2 | 3;

export function SubtitleTrainer({
  bestWpm,
  cards,
  currentLevel = 'A1',
  initialSceneId,
  initialLevelFilter,
  audioRate = 0.94,
  audioVoiceName = '',
  translationSupport = 'full',
  onRecordSubtitle,
  onUpsertLexicon,
  onAddCard,
  onNotify
}: Props) {
  const initialScene =
    (initialSceneId && SUBTITLE_SCENES.find((s) => s.id === initialSceneId)) ||
    (initialLevelFilter && SUBTITLE_SCENES.find((s) => s.level === initialLevelFilter)) ||
    SUBTITLE_SCENES[0];
  const [levelFilter, setLevelFilter] = useState<LevelFilter>(initialLevelFilter || 'ALL');
  const [scene, setScene] = useState<SubtitleScene>(initialScene);
  const [wpm, setWpm] = useState<number>(initialScene.recommendedWpm);
  const [passMode, setPassMode] = useState<PassMode>(1);
  const [playing, setPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [withVoice, setWithVoice] = useState(true);
  const [lookupsCount, setLookupsCount] = useState(0);
  const [activeElapsedSec, setActiveElapsedSec] = useState(0);
  const sceneStartedAtRef = useRef<string | null>(null);
  const completedSegmentsRef = useRef<ActiveTimeSegment[]>([]);
  const openSegmentStartRef = useRef<string | null>(null);
  const everUsedPtRef = useRef<boolean>(false);

  // 3 modos de legenda PT: Visível -> Borrada -> Oculta + Loop da fala (L)
  const [ptMode, setPtMode] = useState<PtDisplayMode>(() => {
    if (translationSupport === 'minimal') return 'hidden';
    if (translationSupport === 'blur') return 'blur';
    return currentLevel === 'A1' || currentLevel === 'A2' ? 'visible' : 'blur';
  });
  const [loopLine, setLoopLine] = useState(false);
  const [loopTick, setLoopTick] = useState(0);
  const [peekCurrent, setPeekCurrent] = useState(false);
  const [autoPtCache, setAutoPtCache] = useState<Record<string, string>>({});
  const [autoPtFailed, setAutoPtFailed] = useState<Record<string, boolean>>({});
  const [showFullScript, setShowFullScript] = useState(false);
  const [showSceneVocab, setShowSceneVocab] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!initialSceneId) return;
    const match = SUBTITLE_SCENES.find((s) => s.id === initialSceneId);
    if (match && match.id !== scene.id) {
      selectBuiltIn(match);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSceneId]);

  useEffect(() => {
    if (!initialLevelFilter) return;
    setLevelFilter(initialLevelFilter);
    // Não sobrescreve cena específica aberta via initialSceneId
    if (initialSceneId && scene.id === initialSceneId) return;
    const match = SUBTITLE_SCENES.find((s) => s.level === initialLevelFilter);
    if (match && match.id !== scene.id) {
      setScene(match);
      setWpm(match.recommendedWpm);
      setPlaying(false);
      setHasStarted(false);
      setFinished(false);
      setLineIdx(0);
      setAnswers({});
      resetActiveSegments();
      recordedRunRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevelFilter]);

  // Popover interativo com proteção contra race conditions
  const [clickedWord, setClickedWord] = useState<string>('');
  const [wordLookup, setWordLookup] = useState<WordLookupResult | null>(null);
  const [loadingWord, setLoadingWord] = useState(false);

  const timerRef = useRef<number | null>(null);
  const recordedRunRef = useRef(false);
  const wordSeqRef = useRef(0);
  const wordAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      wordAbortRef.current?.abort();
    };
  }, []);

  const closeActiveSegment = () => {
    if (!openSegmentStartRef.current) return;
    const endedAt = new Date().toISOString();
    const startMs = new Date(openSegmentStartRef.current).getTime();
    const endMs = new Date(endedAt).getTime();
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs) {
      completedSegmentsRef.current = [
        ...completedSegmentsRef.current,
        { startedAt: openSegmentStartRef.current, endedAt }
      ];
    }
    openSegmentStartRef.current = null;
  };

  const resetActiveSegments = () => {
    openSegmentStartRef.current = null;
    completedSegmentsRef.current = [];
    sceneStartedAtRef.current = null;
    everUsedPtRef.current = false;
    setActiveElapsedSec(0);
  };

  const applyPassMode = (mode: PassMode) => {
    setPassMode(mode);
    setPlaying(false);
    setFinished(false);
    setLineIdx(0);
    setAnswers({});
    resetActiveSegments();
    recordedRunRef.current = false;
    window.speechSynthesis?.cancel();
    if (mode === 1) {
      setPtMode(scene.level === 'A1' || scene.level === 'A2' ? 'visible' : 'blur');
      setShowSceneVocab(false);
    } else if (mode === 2) {
      setPtMode('visible');
      setShowSceneVocab(true);
    } else {
      setPtMode('hidden');
      setShowSceneVocab(false);
    }
  };

  // Palavras em estudo no Anki ganham destaque suave dentro da legenda
  const ankiLearningWords = useMemo(() => {
    const set = new Set<string>();
    for (const c of cards) {
      if (c.suspended || isCardMastered(c)) continue;
      const toks = normalizeWord(c.term).match(/[a-z']+/g) || [];
      if (toks.length === 1 && toks[0].length >= 3) set.add(toks[0]);
    }
    return set;
  }, [cards]);

  const isInAnkiLearning = (raw: string) => {
    for (const cand of getWordCandidates(raw)) {
      if (ankiLearningWords.has(cand)) return true;
    }
    return false;
  };

  const sceneVocabItems = useMemo(() => {
    return scene.lines
      .filter((ln) => !!ln.note)
      .map((ln) => {
        const note = ln.note || '';
        const parts = note.split('=');
        return {
          expr: parts[0].trim(),
          hint: parts.length > 1 ? parts.slice(1).join('=').trim() : note,
          en: ln.en,
          pt: ln.pt
        };
      });
  }, [scene]);

  const extraWordExamples = useMemo(() => {
    if (!clickedWord || clickedWord.length < 3) return [];
    const escaped = clickedWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}[a-z']*\\b`, 'i');
    const out: { en: string; pt: string; origin: string }[] = [];
    const curEn = scene.lines[lineIdx]?.en || '';

    for (const sc of SUBTITLE_SCENES) {
      for (const ln of sc.lines) {
        if (ln.en === curEn) continue;
        if (re.test(ln.en)) {
          out.push({ en: ln.en, pt: ln.pt, origin: `${sc.level} · ${sc.title}` });
          if (out.length >= 2) return out;
          break;
        }
      }
    }
    for (const c of cards) {
      if (!c.context || c.context === curEn) continue;
      if (re.test(c.context)) {
        out.push({ en: c.context, pt: c.meaning, origin: `Anki · ${c.deck}` });
        if (out.length >= 2) return out;
      }
    }
    return out;
  }, [clickedWord, scene, lineIdx, cards]);

  // Perguntas embaralhadas deterministicamente
  const shuffledQuestions = useMemo(() => {
    return scene.questions.map((q, qi) => {
      const sh = shuffleOptionsWithAnswer(q.o, q.a, `${scene.id}-q${qi}`);
      return { ...q, shuffledOptions: sh.options, shuffledAnswer: sh.correctIndex };
    });
  }, [scene]);

  const currentLine: SubtitleLine | undefined = scene.lines[lineIdx];
  const visibleScenes = useMemo(
    () => (levelFilter === 'ALL' ? SUBTITLE_SCENES : SUBTITLE_SCENES.filter((s) => s.level === levelFilter)),
    [levelFilter]
  );

  const cyclePtMode = () => {
    setPtMode((m) => (m === 'visible' ? 'blur' : m === 'blur' ? 'hidden' : 'visible'));
  };

  useEffect(() => {
    if (!currentLine || currentLine.pt || (ptMode === 'hidden' && !peekCurrent)) return;
    if (autoPtCache[currentLine.en] || autoPtFailed[currentLine.en]) return;
    const ctrl = new AbortController();
    let cancelled = false;
    void translateEnglishText(currentLine.en, ctrl.signal)
      .then((pt) => {
        if (cancelled) return;
        if (pt) {
          setAutoPtCache((prev) => ({ ...prev, [currentLine.en]: pt }));
        } else {
          setAutoPtFailed((prev) => ({ ...prev, [currentLine.en]: true }));
        }
      })
      .catch(() => {
        if (!cancelled) setAutoPtFailed((prev) => ({ ...prev, [currentLine.en]: true }));
      });
    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [currentLine, ptMode, peekCurrent, autoPtCache, autoPtFailed]);

  const resolvedPt = currentLine
    ? currentLine.pt ||
      autoPtCache[currentLine.en] ||
      (autoPtFailed[currentLine.en] ? 'Tradução automática indisponível offline.' : 'Traduzindo fala…')
    : '';

  const durationMsForLine = (line: string, speedWpm: number) => {
    const words = Math.max(4, (line.match(/[A-Za-z'\u2019]+/g) || []).length);
    return Math.max(1500, Math.round((words / speedWpm) * 60000));
  };

  useEffect(() => {
    setPeekCurrent(false);
    setClickedWord('');
    setWordLookup(null);
  }, [lineIdx, scene.id]);

  // Atalhos: Espaço = Play/Pause · T = Alterna PT · L = Loop · Setas = Navegar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      if (target instanceof HTMLElement && (
        target.isContentEditable ||
        target.closest('input, textarea, select, button, a[href], [role="button"], [role="tab"], [role="slider"], [contenteditable="true"]')
      )) return;
      if (document.querySelector('.modal-backdrop')) return;
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        cyclePtMode();
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setLoopLine((v) => !v);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setClickedWord('');
        if (playing) {
          setPlaying(false);
          window.speechSynthesis?.cancel();
        } else {
          startScene();
        }
      } else if (e.key === 'ArrowRight') {
        setLineIdx((i) => Math.min(scene.lines.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setLineIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, lineIdx, scene.lines.length]);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }

    const line = scene.lines[lineIdx];
    if (!line) {
      setPlaying(false);
      setFinished(true);
      return;
    }

    if (withVoice) {
      const rate = Math.min(1.42, Math.max(0.84, (wpm / 145) * (audioRate / 0.94)));
      speakEnglish(line.en, rate, audioVoiceName);
    }

    const ms = durationMsForLine(line.en, wpm);
    timerRef.current = window.setTimeout(() => {
      if (loopLine) {
        setLoopTick((t) => t + 1);
      } else if (lineIdx + 1 >= scene.lines.length) {
        setPlaying(false);
        setFinished(true);
      } else {
        setLineIdx((i) => i + 1);
      }
    }, ms);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [playing, lineIdx, scene, wpm, withVoice, loopLine, loopTick]);

  // Marca permanentemente (sticky) se tradução PT, glossário ou roteiro bilíngue foi aberto nesta rodada
  useEffect(() => {
    if (showSceneVocab || (showFullScript && ptMode !== 'hidden')) {
      everUsedPtRef.current = true;
    } else if ((playing || hasStarted) && (ptMode === 'visible' || peekCurrent)) {
      everUsedPtRef.current = true;
    }
  }, [playing, hasStarted, ptMode, peekCurrent, showFullScript, showSceneVocab]);

  // Cronômetro real por segmentos ativos (Seção 3): abre/fecha segmentos em play, pausa e visibilidade de aba!
  useEffect(() => {
    const shouldTick = playing || (finished && shuffledQuestions.length > 0 && !recordedRunRef.current);
    if (!shouldTick) {
      closeActiveSegment();
      return;
    }
    const nowIso = new Date().toISOString();
    if (!sceneStartedAtRef.current) sceneStartedAtRef.current = nowIso;
    if (typeof document === 'undefined' || document.visibilityState === 'visible') {
      if (!openSegmentStartRef.current) openSegmentStartRef.current = nowIso;
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        closeActiveSegment();
      } else if (!openSegmentStartRef.current) {
        openSegmentStartRef.current = new Date().toISOString();
      }
    };
    const onBlur = () => closeActiveSegment();
    const onFocus = () => {
      if (document.visibilityState === 'visible' && !openSegmentStartRef.current) {
        openSegmentStartRef.current = new Date().toISOString();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);

    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      if (!openSegmentStartRef.current) openSegmentStartRef.current = new Date().toISOString();
      setActiveElapsedSec((sec) => Math.min(3600, sec + 1));
    }, 1000);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      closeActiveSegment();
    };
  }, [playing, finished, shuffledQuestions.length]);

  const startScene = () => {
    setFinished(false);
    setAnswers({});
    setClickedWord('');
    setHasStarted(true);
    if (!sceneStartedAtRef.current) {
      sceneStartedAtRef.current = new Date().toISOString();
    }
    if (lineIdx >= scene.lines.length - 1) {
      setLineIdx(0);
      resetActiveSegments();
      sceneStartedAtRef.current = new Date().toISOString();
      recordedRunRef.current = false;
    }
    setPlaying(true);
  };

  const resetScene = () => {
    setPlaying(false);
    setHasStarted(false);
    setFinished(false);
    setLoopLine(false);
    setLineIdx(0);
    setLookupsCount(0);
    resetActiveSegments();
    setAnswers({});
    setClickedWord('');
    recordedRunRef.current = false;
    window.speechSynthesis?.cancel();
  };

  const selectBuiltIn = (sc: SubtitleScene) => {
    setPlaying(false);
    setHasStarted(false);
    setFinished(false);
    setLoopLine(false);
    setShowFullScript(false);
    setLineIdx(0);
    setLookupsCount(0);
    resetActiveSegments();
    setAnswers({});
    setClickedWord('');
    recordedRunRef.current = false;
    setScene(sc);
    setWpm(sc.recommendedWpm);
    window.speechSynthesis?.cancel();
  };

  const handleUploadSrt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const rawLines = parseSrtContent(await file.text()).slice(0, 120);
    if (!rawLines.length) return;
    setScene({
      id: `custom-${Date.now()}`,
      title: file.name.replace(/\.(srt|txt)$/i, ''),
      genre: 'Legenda Importada (.SRT)',
      level: 'B2',
      recommendedWpm: wpm,
      lines: rawLines.map((en) => ({ en, pt: '' })),
      questions: []
    });
    setLineIdx(0);
    setLookupsCount(0);
    resetActiveSegments();
    setHasStarted(false);
    setFinished(false);
    setPlaying(false);
    recordedRunRef.current = false;
    e.target.value = '';
    onNotify(`${rawLines.length} falas carregadas. Importações sem quiz não alteram seu recorde WPM.`);
  };

  const saveCurrentLineToAnki = () => {
    if (!currentLine) return;
    onAddCard({
      deck: 'Filmes & Legendas EN',
      term: currentLine.note ? currentLine.note.split('=')[0].trim() : currentLine.en.slice(0, 48),
      context: currentLine.en,
      meaning: currentLine.pt || autoPtCache[currentLine.en] || 'Revise o significado desta fala',
      source: 'Legenda'
    });
  };

  const handleInspectSubtitleWord = async (rawToken: string) => {
    const clean = normalizeWord(rawToken);
    if (!clean || clean.length < 2) return;
    wordAbortRef.current?.abort();
    const ctrl = new AbortController();
    wordAbortRef.current = ctrl;
    const reqId = ++wordSeqRef.current;

    setPlaying(false);
    window.speechSynthesis?.cancel();
    everUsedPtRef.current = true;
    setLookupsCount((c) => c + 1);
    setClickedWord(clean);
    setWordLookup(null);
    setLoadingWord(true);
    try {
      const res = await lookupEnglishWord(clean, ctrl.signal);
      if (reqId !== wordSeqRef.current) return;
      setWordLookup(res);
      onUpsertLexicon({
        word: clean,
        meaning: res.translationPt || res.definitionEn || undefined,
        phonetic: res.phonetic,
        partOfSpeech: res.partOfSpeech,
        example: currentLine
          ? { en: currentLine.en, pt: currentLine.pt || undefined, source: `Legenda · ${scene.title}` }
          : undefined,
        incrementExposure: true,
        silent: true
      });
    } finally {
      if (reqId === wordSeqRef.current) setLoadingWord(false);
    }
  };

  const subtitleTokens = useMemo(() => {
    if (!currentLine) return [];
    const out: { text: string; isWord: boolean }[] = [];
    const re = /([A-Za-z]+(?:['\u2019][A-Za-z]+)?|[^A-Za-z]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(currentLine.en)) !== null) {
      out.push({ text: m[0], isWord: /^[A-Za-z]/.test(m[0]) });
    }
    return out;
  }, [currentLine]);

  const score = useMemo(() => {
    if (!shuffledQuestions.length) return null;
    if (Object.keys(answers).length < shuffledQuestions.length) return null;
    const correct = shuffledQuestions.filter((q, i) => answers[i] === q.shuffledAnswer).length;
    return {
      correct,
      total: shuffledQuestions.length,
      pct: Math.round((correct / shuffledQuestions.length) * 100)
    };
  }, [answers, shuffledQuestions]);

  // Registra velocidade de apresentação, compreensão e consultas separadamente.
  // NUNCA valida recorde WPM sem comprovação de compreensão >= 75%!
  useEffect(() => {
    if (recordedRunRef.current) return;
    if (score) {
      recordedRunRef.current = true;
      closeActiveSegment();
      const segs = [...completedSegmentsRef.current];
      onRecordSubtitle({
        sceneId: scene.id,
        title: scene.title,
        level: scene.level,
        passNumber: passMode,
        presentationWpm: wpm,
        comprehensionPct: score.pct,
        lookupsCount,
        elapsedSec: activeElapsedSec,
        startedAt: segs[0]?.startedAt || sceneStartedAtRef.current || undefined,
        activeSegments: segs.length ? segs : undefined,
        usedTranslationSupport: everUsedPtRef.current
      });
      if (score.pct >= 75) {
        onNotify(`Cena concluída com ${score.pct}% de compreensão · ${wpm} WPM validado.`);
      } else {
        onNotify(`Compreensão em ${score.pct}% (abaixo de 75%) — revise na Passada 2 antes de subir a velocidade.`);
      }
    } else if (finished && shuffledQuestions.length === 0) {
      recordedRunRef.current = true;
      closeActiveSegment();
      const segs = [...completedSegmentsRef.current];
      onRecordSubtitle({
        sceneId: scene.id,
        title: scene.title,
        level: scene.level,
        passNumber: passMode,
        presentationWpm: wpm,
        comprehensionPct: null,
        lookupsCount,
        elapsedSec: activeElapsedSec,
        startedAt: segs[0]?.startedAt || sceneStartedAtRef.current || undefined,
        activeSegments: segs.length ? segs : undefined,
        usedTranslationSupport: everUsedPtRef.current
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, finished]);

  const ptModeLabel =
    ptMode === 'visible' ? 'PT: VISÍVEL' : ptMode === 'blur' ? 'PT: BORRADA' : 'PT: OCULTA';

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 22 }}>Treinador de Legendas ({SUBTITLE_SCENES.length} cenas A1→C1)</h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
            Método de 3 passadas (Geral → Consulta → PT Oculta + Teste). Atalhos: <code>Espaço</code> Play/Pause · <code>T</code> Tradução · <code>L</code> Loop · <code>←/→</code> Falas.
          </p>
        </div>
        <div className="row-gap">
          <span className={`badge ${bestWpm ? 'b-ok' : 'b-neutral'}`} style={{ padding: '5px 10px' }}>
            <Trophy size={13} /> {bestWpm ? `${bestWpm} WPM validado` : 'WPM aguardando teste'}
          </span>
          <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Importar .SRT
            <input type="file" accept=".srt,.txt" hidden onChange={handleUploadSrt} />
          </label>
        </div>
      </div>

      {/* SELETOR COMPACTO DO MÉTODO DE 3 PASSADAS */}
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div className="row-gap">
          <button
            className={`chip ${passMode === 1 ? 'active' : ''}`}
            onClick={() => applyPassMode(1)}
          >
            1ª Passada · Geral
          </button>
          <button
            className={`chip ${passMode === 2 ? 'active' : ''}`}
            onClick={() => applyPassMode(2)}
          >
            2ª Passada · Consulta
          </button>
          <button
            className={`chip ${passMode === 3 ? 'active' : ''}`}
            onClick={() => applyPassMode(3)}
          >
            3ª Passada · Sem PT + Teste
          </button>
        </div>
        <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Tempo real: <b style={{ fontFamily: 'var(--font-mono)' }}>{Math.floor(activeElapsedSec / 60)}:{String(activeElapsedSec % 60).padStart(2, '0')}</b> · Consultas nesta cena: <b>{lookupsCount}</b>
        </span>
      </div>

      <div className="cinema-layout">
        {/* COLUNA ESQUERDA: PLAYER CINEMA BILÍNGUE */}
        <div>
          <div className="card" style={{ padding: 16 }}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <div className="row-gap">
                <button
                  className={`btn btn-sm ${ptMode === 'visible' ? 'btn-primary' : ptMode === 'blur' ? 'btn-accent' : 'btn-soft'}`}
                  onClick={cyclePtMode}
                  title="Atalho: tecla T (Visível → Borrada ao passar o mouse → Oculta)"
                >
                  {ptMode === 'hidden' ? <EyeOff size={14} /> : <Eye size={14} />} {ptModeLabel}
                </button>
                <button
                  className={`btn btn-sm ${loopLine ? 'btn-accent' : 'btn-soft'}`}
                  onClick={() => setLoopLine((v) => !v)}
                  title="Atalho: tecla L (repete a fala atual em loop)"
                >
                  <Repeat size={14} /> Loop: {loopLine ? 'Ativo' : 'Inativo'}
                </button>
                <button className={`btn btn-sm ${withVoice ? 'btn-soft' : 'btn-ghost'}`} onClick={() => setWithVoice((v) => !v)}>
                  {withVoice ? <><Volume2 size={14} /> Voz EN</> : <><VolumeX size={14} /> Mudo</>}
                </button>
              </div>

              <div className="row-gap" style={{ gap: 5 }}>
                {SPEED_PRESETS.map((p) => (
                  <button
                    key={p.wpm}
                    className={`btn btn-sm ${wpm === p.wpm ? 'btn-accent' : 'btn-soft'}`}
                    onClick={() => setWpm(p.wpm)}
                  >
                    {p.wpm}
                  </button>
                ))}
                <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>WPM</span>
              </div>
            </div>

            {/* TELA WIDESCREEN */}
            <div className="cinema-stage">
              <div className="row-between" style={{ fontSize: 12.5, opacity: 0.85, fontFamily: 'var(--font-mono)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Film size={13} /> {scene.level} · {scene.title} ({scene.genre}) · Passada {passMode}
                </span>
                <span>
                  Fala {Math.min(lineIdx + 1, scene.lines.length)} / {scene.lines.length} · {wpm} WPM
                  {loopLine ? ' · LOOP' : ''}
                </span>
              </div>

              <div className="cinema-sub-stack">
                {currentLine && (hasStarted || playing || lineIdx > 0 || finished || !!clickedWord) ? (
                  <>
                    <div className="cinema-en" title="Clique em qualquer palavra para pausar e consultar">
                      {subtitleTokens.map((tk, ti) =>
                        tk.isWord ? (
                          <span
                            key={ti}
                            className={`cinema-word ${clickedWord === normalizeWord(tk.text) ? 'active' : ''} ${isInAnkiLearning(tk.text) ? 'in-anki' : ''}`}
                            onClick={() => void handleInspectSubtitleWord(tk.text)}
                          >
                            {tk.text}
                          </span>
                        ) : (
                          <span key={ti}>{tk.text}</span>
                        )
                      )}
                    </div>

                    {(ptMode === 'visible' || ptMode === 'blur' || peekCurrent) && (
                      <div
                        className={`cinema-pt ${ptMode === 'blur' && !peekCurrent ? 'is-blurred' : ''}`}
                        onMouseEnter={() => {
                          if (ptMode === 'blur') everUsedPtRef.current = true;
                        }}
                        onClick={() => {
                          if (ptMode === 'blur') {
                            everUsedPtRef.current = true;
                            setPeekCurrent((v) => !v);
                          }
                        }}
                        title={ptMode === 'blur' ? 'Passe o mouse ou clique para revelar a tradução' : undefined}
                      >
                        {resolvedPt}
                      </div>
                    )}

                    {currentLine.note && (ptMode === 'visible' || peekCurrent) && (
                      <span className="cinema-note" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Info size={12} /> {currentLine.note}
                      </span>
                    )}

                    {ptMode === 'hidden' && !peekCurrent && (
                      <button
                        className="btn btn-sm"
                        style={{ background: 'rgba(244,241,234,0.1)', color: '#c7c1b4', border: '1px solid rgba(244,241,234,0.18)' }}
                        onClick={() => setPeekCurrent(true)}
                      >
                        <Eye size={13} /> Espiar tradução desta fala
                      </button>
                    )}

                    {clickedWord && (
                      <div className="cinema-popover">
                        <div className="row-between" style={{ marginBottom: 6 }}>
                          <div className="row-gap">
                            <strong style={{ fontSize: 16, color: '#faf6eb', fontFamily: 'var(--font-display)' }}>{clickedWord}</strong>
                            {wordLookup?.phonetic && (
                              <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: '#a6a095' }}>
                                {wordLookup.phonetic}
                              </span>
                            )}
                          </div>
                          <button
                            className="btn btn-sm"
                            style={{ background: 'transparent', color: '#a6a095', padding: '2px 6px' }}
                            onClick={() => setClickedWord('')}
                            aria-label="Fechar tradução"
                          >
                            <X size={14} />
                          </button>
                        </div>

                        <div style={{ fontSize: 13.5, color: '#e6b86e', marginBottom: 8, textAlign: 'left' }}>
                          {loadingWord
                            ? 'Consultando palavra…'
                            : wordLookup?.translationPt || wordLookup?.definitionEn || 'Significado indisponível offline.'}
                        </div>

                        {extraWordExamples.length > 0 && (
                          <div style={{ textAlign: 'left', marginBottom: 10, paddingTop: 8, borderTop: '1px dashed rgba(244,241,234,0.16)' }}>
                            <div style={{ fontSize: 10.5, fontFamily: 'var(--font-mono)', color: '#a6a095', marginBottom: 5 }}>
                              OUTRAS CENAS / CARTÕES COM ESTA PALAVRA
                            </div>
                            {extraWordExamples.map((ex, ei) => (
                              <div key={ei} style={{ fontSize: 12.5, color: '#ebe6dc', marginBottom: 4 }}>
                                “{ex.en}” <span style={{ color: '#a6a095' }}>({ex.origin})</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="row-gap" style={{ justifyContent: 'space-between' }}>
                          <div className="row-gap">
                            <button
                              className="btn btn-sm"
                              style={{ background: 'rgba(244,241,234,0.12)', color: '#faf6eb' }}
                              onClick={() => speakEnglish(clickedWord, audioRate, audioVoiceName)}
                            >
                              <Volume2 size={13} /> Ouvir
                            </button>
                            <button
                              className="btn btn-primary btn-sm"
                              disabled={loadingWord}
                              onClick={() => {
                                onAddCard({
                                  deck: 'Filmes & Legendas EN',
                                  term: clickedWord,
                                  context: currentLine.en,
                                  meaning: wordLookup?.translationPt || wordLookup?.definitionEn || 'Revise o sentido desta palavra',
                                  source: 'Legenda'
                                });
                                setClickedWord('');
                              }}
                            >
                              <Plus size={13} /> Salvar no Anki
                            </button>
                          </div>
                          <button
                            className="btn btn-sm"
                            style={{ background: 'rgba(244,241,234,0.08)', color: '#ebe6dc' }}
                            onClick={() => {
                              setClickedWord('');
                              setPlaying(true);
                            }}
                          >
                            <Play size={13} /> Continuar
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ color: '#c7c1b4' }}>
                    <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 500, color: '#faf6eb', marginBottom: 6 }}>{scene.title}</div>
                    <div style={{ fontSize: 14 }}>
                      Passada {passMode} · {scene.lines.length} falas · Nível {scene.level} · {wpm} WPM · {ptModeLabel}
                    </div>
                    <div style={{ fontSize: 12.5, color: '#a6a095', marginTop: 8 }}>
                      Clique em qualquer palavra para pausar e consultar (salva automaticamente no seu Dicionário Pessoal).
                    </div>
                  </div>
                )}
              </div>

              {/* BARRA DO PLAYER */}
              <div style={{ marginTop: 16 }}>
                <div className="mini-progress" style={{ background: 'rgba(255,255,255,0.14)', marginBottom: 12 }}>
                  <div
                    className="mini-progress-fill"
                    style={{ width: `${Math.round(((finished ? scene.lines.length : lineIdx + (playing ? 1 : 0)) / scene.lines.length) * 100)}%` }}
                  />
                </div>

                <div className="row-between">
                  <div className="row-gap">
                    <button
                      className="btn btn-sm"
                      style={{ background: 'rgba(255,255,255,0.1)', color: '#fff' }}
                      onClick={() => setLineIdx((i) => Math.max(0, i - 1))}
                      title="Fala anterior (←)"
                    >
                      <SkipBack size={14} />
                    </button>
                    {!playing ? (
                      <button className="btn btn-primary btn-sm" onClick={startScene}>
                        <Play size={14} /> {finished ? 'Assistir de novo' : hasStarted ? 'Continuar' : 'Iniciar cena'}
                      </button>
                    ) : (
                      <button
                        className="btn btn-accent btn-sm"
                        onClick={() => {
                          setPlaying(false);
                          window.speechSynthesis?.cancel();
                        }}
                      >
                        <Pause size={14} /> Pausar
                      </button>
                    )}
                    <button
                      className="btn btn-sm"
                      style={{ background: 'rgba(255,255,255,0.1)', color: '#fff' }}
                      onClick={() => setLineIdx((i) => Math.min(scene.lines.length - 1, i + 1))}
                      title="Próxima fala (→)"
                    >
                      <SkipForward size={14} />
                    </button>
                    <button
                      className="btn btn-sm"
                      style={{ background: 'rgba(255,255,255,0.08)', color: '#cbd5e1' }}
                      onClick={resetScene}
                    >
                      <RotateCcw size={14} />
                    </button>
                  </div>

                  <div className="row-gap">
                    {sceneVocabItems.length > 0 && (
                      <button
                        className="btn btn-sm"
                        style={{ background: 'rgba(252, 211, 77, 0.14)', color: '#fcd34d', border: '1px solid rgba(252, 211, 77, 0.28)' }}
                        onClick={() => setShowSceneVocab((v) => !v)}
                      >
                        <BookMarked size={14} /> Glossário ({sceneVocabItems.length})
                      </button>
                    )}
                    {currentLine && (
                      <button
                        className="btn btn-sm"
                        style={{ background: 'rgba(239, 100, 73, 0.16)', color: '#ff9c87', border: '1px solid rgba(239, 100, 73, 0.36)' }}
                        onClick={saveCurrentLineToAnki}
                        title="Salvar fala atual + tradução direto no Anki"
                      >
                        <Plus size={14} /> Salvar fala
                      </button>
                    )}
                    <button
                      className="btn btn-sm"
                      style={{ background: 'rgba(255,255,255,0.08)', color: '#cbd5e1' }}
                      onClick={() => setShowFullScript((s) => !s)}
                    >
                      <FileText size={14} /> {showFullScript ? 'Ocultar roteiro' : 'Roteiro'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* GLOSSÁRIO / PRÉVIA DE VOCABULÁRIO DA CENA */}
          {showSceneVocab && sceneVocabItems.length > 0 && (
            <div className="card">
              <div className="row-between" style={{ marginBottom: 10 }}>
                <div className="row-gap">
                  <Sparkles size={16} color="var(--brand)" />
                  <h3 style={{ fontSize: 18 }}>Glossário da Cena</h3>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowSceneVocab(false)}>
                  Ocultar
                </button>
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {sceneVocabItems.map((it, idx) => (
                  <div key={idx} className="card-soft">
                    <div className="row-between">
                      <div>
                        <strong style={{ color: 'var(--brand-ink)', fontSize: 15 }}>{it.expr}</strong>
                        <span style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginLeft: 8 }}>— {it.hint}</span>
                      </div>
                      <div className="row-gap">
                        <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(it.en, audioRate, audioVoiceName)} title="Ouvir na frase" aria-label="Ouvir na frase">
                          <Volume2 size={14} />
                        </button>
                        <button
                          className="btn btn-soft btn-sm"
                          onClick={() =>
                            onAddCard({
                              deck: 'Filmes & Legendas EN',
                              term: it.expr,
                              context: it.en,
                              meaning: it.hint || it.pt,
                              source: 'Legenda'
                            })
                          }
                        >
                          <Plus size={13} /> Anki
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ink-muted)', marginTop: 4 }}>“{it.en}”</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PERGUNTAS PÓS-CENA */}
          {finished && shuffledQuestions.length > 0 && (
            <div className="card">
              <div className="row-between">
                <h3>Checagem de Compreensão</h3>
                {score && (
                  <span className={`badge ${score.pct >= 75 ? 'b-ok' : 'b-exam'}`}>
                    {score.correct}/{score.total} ({score.pct}%) {score.pct >= 75 ? '· WPM validado' : '· Repita na Passada 2'}
                  </span>
                )}
              </div>
              {shuffledQuestions.map((q, qi) => {
                const picked = answers[qi];
                const answered = picked !== undefined;
                return (
                  <div key={qi} className="quiz-q">
                    <div style={{ fontWeight: 600, marginBottom: 6 }}>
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
                          onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                        >
                          {opt}
                        </button>
                      );
                    })}
                    {answered && (
                      <div style={{ marginTop: 8, fontSize: 13.5, color: 'var(--ink-soft)' }}>
                        <b>{picked === q.shuffledAnswer ? 'Correto:' : 'Explicação:'}</b> {q.e}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ROTEIRO BILÍNGUE COMPLETO */}
          {showFullScript && (
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Roteiro Completo · {scene.title}</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                {scene.lines.map((ln, i) => (
                  <div key={i} className="card-soft">
                    <div className="row-between" style={{ marginBottom: 4 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--brand)' }}>Fala #{i + 1}</span>
                      <div className="row-gap">
                        <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(ln.en, audioRate, audioVoiceName)} aria-label={`Ouvir fala ${i + 1}`}>
                          <Volume2 size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            onAddCard({
                              deck: 'Filmes & Legendas EN',
                              term: ln.note ? ln.note.split('=')[0].trim() : ln.en.slice(0, 48),
                              context: ln.en,
                              meaning: ln.pt || autoPtCache[ln.en] || ln.note || 'Revise o sentido desta fala',
                              source: 'Legenda'
                            })
                          }
                        >
                          <Plus size={14} /> Anki
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 600 }}>{ln.en}</div>
                    {ptMode !== 'hidden' && (ln.pt || autoPtCache[ln.en]) && (
                      <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 3 }}>
                        {ln.pt || autoPtCache[ln.en]}
                      </div>
                    )}
                    {ln.note && (
                      <div style={{ fontSize: 12, color: 'var(--gold)', marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Info size={12} /> {ln.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* COLUNA DIREITA: CATÁLOGO DE CENAS POR NÍVEL */}
        <aside className="card" style={{ padding: 16 }}>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <h3 style={{ fontSize: 18 }}>Catálogo de Cenas</h3>
            <span className="badge b-neutral">{visibleScenes.length} cenas</span>
          </div>

          <div className="row-gap" style={{ gap: 5, marginBottom: 12 }}>
            {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as LevelFilter[]).map((lv) => (
              <button
                key={lv}
                className={`chip ${levelFilter === lv ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => setLevelFilter(lv)}
              >
                {lv === 'ALL' ? 'Todos' : lv}
              </button>
            ))}
          </div>

          <div className="scene-list-scroll">
            {visibleScenes.map((sc) => (
              <button
                key={sc.id}
                className={`scene-item-btn ${scene.id === sc.id ? 'active' : ''}`}
                onClick={() => selectBuiltIn(sc)}
              >
                <div className="row-between" style={{ marginBottom: 3 }}>
                  <span className={`badge ${sc.level === 'A1' || sc.level === 'A2' ? 'b-text' : sc.level === 'B1' ? 'b-game' : sc.level === 'B2' ? 'b-movie' : 'b-exam'}`}>
                    {sc.level}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    {sc.recommendedWpm} WPM · {sc.lines.length} falas
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>{sc.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>{sc.genre}</div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
