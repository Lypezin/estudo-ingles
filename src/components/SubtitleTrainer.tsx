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
  Compass,
  X,
  Repeat,
  Sparkles,
  BookMarked
} from 'lucide-react';
import type { DeckName, SRSCard } from '../types';
import { SUBTITLE_SCENES, type SubtitleLine, type SubtitleScene } from '../data/readerLibrary';
import type { CefrLevel } from '../data/immersionGuide';
import { isCardMastered } from '../lib/fsrs';
import {
  getWordCandidates,
  lookupEnglishWord,
  normalizeWord,
  parseSrtContent,
  speakEnglish,
  type WordLookupResult
} from '../lib/utils';
import { ImmersionGuide } from './ImmersionGuide';

interface Props {
  bestWpm: number;
  cards: SRSCard[];
  currentLevel?: CefrLevel;
  initialSubMode?: 'trainer' | 'guide';
  initialGuideLevel?: CefrLevel;
  onConsumeDeepLink?: () => void;
  onRecordWpm: (wpm: number) => void;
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

export function SubtitleTrainer({
  bestWpm,
  cards,
  currentLevel = 'A1',
  initialSubMode = 'trainer',
  initialGuideLevel,
  onConsumeDeepLink,
  onRecordWpm,
  onAddCard,
  onNotify
}: Props) {
  const [subMode, setSubMode] = useState<'trainer' | 'guide'>(initialSubMode);
  const [guideLevel, setGuideLevel] = useState<CefrLevel>(initialGuideLevel || currentLevel);

  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [scene, setScene] = useState<SubtitleScene>(SUBTITLE_SCENES[0]);
  const [wpm, setWpm] = useState<number>(SUBTITLE_SCENES[0].recommendedWpm);
  const [playing, setPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [withVoice, setWithVoice] = useState(true);

  // Language Reactor Pro: 3 modos de legenda PT (Visível -> Borrada c/ hover -> Oculta) + Loop da fala (L)
  const [ptMode, setPtMode] = useState<PtDisplayMode>('visible');
  const [loopLine, setLoopLine] = useState(false);
  const [loopTick, setLoopTick] = useState(0);
  const [peekCurrent, setPeekCurrent] = useState(false);
  const [autoPtCache, setAutoPtCache] = useState<Record<string, string>>({});
  const [showFullScript, setShowFullScript] = useState(false);
  const [showSceneVocab, setShowSceneVocab] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  // Popover interativo FluentU / Language Reactor
  const [clickedWord, setClickedWord] = useState<string>('');
  const [wordLookup, setWordLookup] = useState<WordLookupResult | null>(null);
  const [loadingWord, setLoadingWord] = useState(false);

  const timerRef = useRef<number | null>(null);
  const recordedRunRef = useRef(false);

  useEffect(() => {
    if (initialSubMode === 'guide') {
      setSubMode('guide');
      if (initialGuideLevel) setGuideLevel(initialGuideLevel);
      onConsumeDeepLink?.();
    }
  }, [initialSubMode, initialGuideLevel, onConsumeDeepLink]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Migaku: palavras atualmente em estudo no Anki ganham destaque suave dentro da legenda
  const ankiLearningWords = useMemo(() => {
    const set = new Set<string>();
    for (const c of cards) {
      if (isCardMastered(c)) continue;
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

  // FluentU: extrai expressões-chave anotadas da cena para prévia antes de assistir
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

  // FluentU: encontra até 2 outros exemplos reais usando a mesma palavra nas cenas ou cartões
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
    if (autoPtCache[currentLine.en]) return;
    let cancelled = false;
    fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(currentLine.en)}&langpair=en|pt-BR`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const pt = json?.responseData?.translatedText;
        if (!cancelled && pt) {
          setAutoPtCache((prev) => ({ ...prev, [currentLine.en]: String(pt) }));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentLine, ptMode, peekCurrent, autoPtCache]);

  const resolvedPt = currentLine ? currentLine.pt || autoPtCache[currentLine.en] || 'Traduzindo fala…' : '';

  const durationMsForLine = (line: string, speedWpm: number) => {
    const words = Math.max(4, (line.match(/[A-Za-z'\u2019]+/g) || []).length);
    return Math.max(1500, Math.round((words / speedWpm) * 60000));
  };

  useEffect(() => {
    setPeekCurrent(false);
    setClickedWord('');
    setWordLookup(null);
  }, [lineIdx, scene.id]);

  // Atalhos: Espaço = Play/Pause · T = Alterna Visível/Borrada/Oculta · L = Loop da fala · Setas = Navegar
  useEffect(() => {
    if (subMode !== 'trainer') return;
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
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
        setPlaying((p) => {
          if (!p) {
            setHasStarted(true);
            if (lineIdx >= scene.lines.length - 1) {
              setLineIdx(0);
              recordedRunRef.current = false;
            }
          }
          setFinished(false);
          return !p;
        });
      } else if (e.key === 'ArrowRight') {
        setLineIdx((i) => Math.min(scene.lines.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setLineIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subMode, lineIdx, scene.lines.length]);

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
      const rate = Math.min(1.42, Math.max(0.84, wpm / 145));
      speakEnglish(line.en, rate);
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

  const startScene = () => {
    setFinished(false);
    setAnswers({});
    setClickedWord('');
    setHasStarted(true);
    if (lineIdx >= scene.lines.length - 1) {
      setLineIdx(0);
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
    const rawLines = parseSrtContent(await file.text()).slice(0, 80);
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
    setHasStarted(false);
    setFinished(false);
    setPlaying(false);
    setSubMode('trainer');
    recordedRunRef.current = false;
    e.target.value = '';
    onNotify(`${rawLines.length} falas carregadas. Use o modo Visível ou Borrada para traduzir sob demanda.`);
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
    setPlaying(false);
    window.speechSynthesis?.cancel();
    setClickedWord(clean);
    setWordLookup(null);
    setLoadingWord(true);
    try {
      const res = await lookupEnglishWord(clean);
      setWordLookup(res);
    } finally {
      setLoadingWord(false);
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
    if (!scene.questions.length) return null;
    if (Object.keys(answers).length < scene.questions.length) return null;
    const correct = scene.questions.filter((q, i) => answers[i] === q.a).length;
    return { correct, total: scene.questions.length, pct: Math.round((correct / scene.questions.length) * 100) };
  }, [answers, scene.questions]);

  useEffect(() => {
    if (recordedRunRef.current) return;
    if (score && score.pct >= 80) {
      recordedRunRef.current = true;
      onRecordWpm(wpm);
    } else if (finished && scene.questions.length === 0) {
      recordedRunRef.current = true;
      onRecordWpm(wpm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, finished]);

  const jumpToLevelInTrainer = (lv: CefrLevel) => {
    setLevelFilter(lv);
    const match = SUBTITLE_SCENES.find((s) => s.level === lv);
    if (match) selectBuiltIn(match);
    setSubMode('trainer');
  };

  const ptModeLabel =
    ptMode === 'visible' ? 'PT: VISÍVEL' : ptMode === 'blur' ? 'PT: BORRADA' : 'PT: OCULTA';

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">CINEMA BILÍNGUE · {SUBTITLE_SCENES.length} CENAS + GUIA DE FILMES E JOGOS</span>
          <h1 className="page-title">Legendas e Imersão</h1>
          <p className="page-desc">
            Alterne tradução Visível, Borrada (hover) ou Oculta (tecla <code>T</code>), repita uma fala com <code>L</code>, clique em qualquer palavra ou explore filmes e jogos para o seu nível.
          </p>
        </div>
        <div className="row-gap">
          <span className="badge b-ok" style={{ padding: '6px 12px' }}>
            <Trophy size={14} /> Recorde: {bestWpm ? `${bestWpm} WPM` : 'Meça agora'}
          </span>
          <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Importar .SRT
            <input type="file" accept=".srt,.txt" hidden onChange={handleUploadSrt} />
          </label>
        </div>
      </div>

      {/* SELETOR DE MODO: SIMULADOR vs CATÁLOGO E MÉTODO DE FILMES */}
      <div className="row-gap" style={{ marginBottom: 18 }}>
        <button
          className={`btn btn-sm ${subMode === 'trainer' ? 'btn-primary' : 'btn-soft'}`}
          onClick={() => setSubMode('trainer')}
        >
          <Film size={14} /> Simulador de Legendas ({SUBTITLE_SCENES.length} cenas)
        </button>
        <button
          className={`btn btn-sm ${subMode === 'guide' ? 'btn-primary' : 'btn-soft'}`}
          onClick={() => {
            setPlaying(false);
            window.speechSynthesis?.cancel();
            setSubMode('guide');
          }}
        >
          <Compass size={14} /> Filmes, Séries e Jogos por Nível
        </button>
      </div>

      {subMode === 'guide' ? (
        <ImmersionGuide initialLevel={guideLevel} onStartSubtitleTrainer={jumpToLevelInTrainer} />
      ) : (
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
                    <Repeat size={14} /> Loop: {loopLine ? 'ON' : 'OFF'}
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
                    <Film size={13} /> {scene.level} · {scene.title} ({scene.genre})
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

                      {/* TRADUÇÃO EM 3 MODOS: VISÍVEL, BORRADA (LANGUAGE REACTOR PRO) OU OCULTA */}
                      {(ptMode === 'visible' || ptMode === 'blur' || peekCurrent) && (
                        <div
                          className={`cinema-pt ${ptMode === 'blur' && !peekCurrent ? 'is-blurred' : ''}`}
                          onClick={() => {
                            if (ptMode === 'blur') setPeekCurrent((v) => !v);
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
                          style={{ background: 'rgba(255,255,255,0.1)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.16)' }}
                          onClick={() => setPeekCurrent(true)}
                        >
                          <Eye size={13} /> Espiar tradução desta fala
                        </button>
                      )}

                      {/* POPOVER INLINE COM TRADUÇÃO + OUTROS EXEMPLOS REAIS (FLUENTU) */}
                      {clickedWord && (
                        <div className="cinema-popover">
                          <div className="row-between" style={{ marginBottom: 6 }}>
                            <div className="row-gap">
                              <strong style={{ fontSize: 16, color: '#fffde7' }}>{clickedWord}</strong>
                              {wordLookup?.phonetic && (
                                <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                                  {wordLookup.phonetic}
                                </span>
                              )}
                            </div>
                            <button
                              className="btn btn-sm"
                              style={{ background: 'transparent', color: '#94a3b8', padding: '2px 6px' }}
                              onClick={() => setClickedWord('')}
                              aria-label="Fechar tradução"
                            >
                              <X size={14} />
                            </button>
                          </div>

                          <div style={{ fontSize: 13.5, color: '#7ee8d8', marginBottom: 8, textAlign: 'left' }}>
                            {loadingWord
                              ? 'Consultando palavra…'
                              : wordLookup?.translationPt || wordLookup?.definitionEn || 'Significado indisponível offline.'}
                          </div>

                          {extraWordExamples.length > 0 && (
                            <div style={{ textAlign: 'left', marginBottom: 10, paddingTop: 8, borderTop: '1px dashed rgba(255,255,255,0.15)' }}>
                              <div style={{ fontSize: 10.5, fontFamily: 'var(--font-mono)', color: '#94a3b8', marginBottom: 5 }}>
                                OUTRAS CENAS / CARTÕES COM ESTA PALAVRA
                              </div>
                              {extraWordExamples.map((ex, ei) => (
                                <div key={ei} style={{ fontSize: 12.5, color: '#e2e8f0', marginBottom: 4 }}>
                                  “{ex.en}” <span style={{ color: '#94a3b8' }}>({ex.origin})</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="row-gap" style={{ justifyContent: 'space-between' }}>
                            <div className="row-gap">
                              <button
                                className="btn btn-sm"
                                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }}
                                onClick={() => speakEnglish(clickedWord)}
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
                              style={{ background: 'rgba(255,255,255,0.08)', color: '#e2e8f0' }}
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
                    <div style={{ color: '#cbd5e1' }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: '#fffde7', marginBottom: 6 }}>{scene.title}</div>
                      <div style={{ fontSize: 14 }}>
                        {scene.lines.length} falas · Nível {scene.level} · {wpm} WPM · {ptModeLabel}
                      </div>
                      <div style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 8 }}>
                        Clique em qualquer palavra para pausar e consultar. Palavras do seu Anki aparecem sublinhadas em dourado.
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
                        <button className="btn btn-accent btn-sm" onClick={() => setPlaying(false)}>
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
                          <BookMarked size={14} /> Vocabulário ({sceneVocabItems.length})
                        </button>
                      )}
                      {currentLine && (
                        <button
                          className="btn btn-sm"
                          style={{ background: 'rgba(45, 212, 191, 0.2)', color: '#7af0e0', border: '1px solid rgba(45, 212, 191, 0.35)' }}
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

            {/* FLUENTU: PRÉVIA DE VOCABULÁRIO-CHAVE ANTES DE ASSISTIR */}
            {showSceneVocab && sceneVocabItems.length > 0 && (
              <div className="card">
                <div className="row-between" style={{ marginBottom: 10 }}>
                  <div className="row-gap">
                    <Sparkles size={16} color="var(--brand)" />
                    <h3 style={{ fontSize: 18 }}>Vocabulário-Chave da Cena (prévia antes de assistir)</h3>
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
                          <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(it.en)} title="Ouvir na frase">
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
            {finished && scene.questions.length > 0 && (
              <div className="card">
                <div className="row-between">
                  <h3>Checagem de Compreensão</h3>
                  {score && (
                    <span className={`badge ${score.pct >= 80 ? 'b-ok' : 'b-gram'}`}>
                      {score.correct}/{score.total} ({score.pct}%) {score.pct >= 80 ? '· WPM validado' : ''}
                    </span>
                  )}
                </div>
                {scene.questions.map((q, qi) => {
                  const picked = answers[qi];
                  const answered = picked !== undefined;
                  return (
                    <div key={qi} className="quiz-q">
                      <div style={{ fontWeight: 600, marginBottom: 6 }}>
                        {qi + 1}. {q.p}
                      </div>
                      {q.o.map((opt, oi) => {
                        let cls = '';
                        if (answered) {
                          if (oi === q.a) cls = 'correct';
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
                          <b>{picked === q.a ? 'Correto:' : 'Explicação:'}</b> {q.e}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ROTEIRO BILÍNGUE COMPLETO (EXPANSÍVEL) */}
            {showFullScript && (
              <div className="card">
                <h3 style={{ marginBottom: 12 }}>Roteiro Bilíngue Completo · {scene.title}</h3>
                <div style={{ display: 'grid', gap: 10 }}>
                  {scene.lines.map((ln, i) => (
                    <div key={i} className="card-soft">
                      <div className="row-between" style={{ marginBottom: 4 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--brand)' }}>Fala #{i + 1}</span>
                        <div className="row-gap">
                          <button className="btn btn-ghost btn-sm" onClick={() => speakEnglish(ln.en)}>
                            <Volume2 size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() =>
                              onAddCard({
                                deck: 'Filmes & Legendas EN',
                                term: ln.note ? ln.note.split('=')[0].trim() : ln.en.slice(0, 48),
                                context: ln.en,
                                meaning: ln.pt || autoPtCache[ln.en] || '',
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

          {/* COLUNA DIREITA: CATÁLOGO DE 18 CENAS POR NÍVEL */}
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
      )}
    </div>
  );
}
