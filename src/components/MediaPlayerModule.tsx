import { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, Repeat, SkipBack, SkipForward, Bookmark, Plus, Volume2, X, Eye, EyeOff, Search } from 'lucide-react';
import type { AppState, DeckName, LexiconStatus, SRSCard } from '../types';
import {
  formatClock,
  lookupEnglishWord,
  normalizeWord,
  parseTimedSubtitles,
  speakEnglish,
  type TimedSubtitleCue,
  type WordLookupResult
} from '../lib/utils';

interface Props {
  state: AppState;
  onSaveMediaPosition: (mediaKey: string, data: { timeSec: number; delaySec: number; ptDelaySec?: number; bookmarks: { timeSec: number; label: string }[] }) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; source: SRSCard['source'] }) => void;
  onUpsertLexicon: (p: { word: string; status?: LexiconStatus; meaning?: string; example?: { en: string; pt?: string; source: string }; incrementExposure?: boolean; silent?: boolean }) => void;
  onNotify: (msg: string) => void;
}

export function MediaPlayerModule({ state, onSaveMediaPosition, onAddCard, onUpsertLexicon, onNotify }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const lookupSeqRef = useRef(0);

  const [videoUrl, setVideoUrl] = useState<string>('');
  const [mediaName, setMediaName] = useState<string>('');
  const [mediaKey, setMediaKey] = useState<string>('');
  const [enCues, setEnCues] = useState<TimedSubtitleCue[]>([]);
  const [ptCues, setPtCues] = useState<TimedSubtitleCue[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [delaySec, setDelaySec] = useState(0);
  const [ptDelaySec, setPtDelaySec] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loopCue, setLoopCue] = useState(false);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const [subSearch, setSubSearch] = useState('');
  const loopTargetRef = useRef<TimedSubtitleCue | null>(null);
  const [showPt, setShowPt] = useState<'visible' | 'blur' | 'hidden'>(() =>
    state.settings.translationSupport === 'full'
      ? 'visible'
      : state.settings.translationSupport === 'minimal'
        ? 'hidden'
        : 'blur'
  );
  const [bookmarks, setBookmarks] = useState<{ timeSec: number; label: string }[]>([]);

  const [clickedWord, setClickedWord] = useState('');
  const [wordLookup, setWordLookup] = useState<WordLookupResult | null>(null);
  const [loadingWord, setLoadingWord] = useState(false);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      lookupAbortRef.current?.abort();
    };
  }, [videoUrl]);

  const handleLoadVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const url = URL.createObjectURL(file);
    // Fingerprint confiável para não misturar arquivos diferentes com o mesmo nome (Seção 29)
    const fp = `${file.name}::${file.size}::${file.lastModified}`;
    setVideoUrl(url);
    setMediaName(file.name);
    setMediaKey(fp);
    setLoopA(null);
    setLoopB(null);
    const saved = state.mediaPositions?.[fp] || state.mediaPositions?.[file.name];
    if (saved) {
      setDelaySec(saved.delaySec || 0);
      setPtDelaySec(saved.ptDelaySec || 0);
      setBookmarks(saved.bookmarks || []);
      pendingSeekRef.current = saved.timeSec > 2 ? saved.timeSec : null;
    } else {
      setDelaySec(0);
      setPtDelaySec(0);
      setBookmarks([]);
      pendingSeekRef.current = null;
    }
    e.target.value = '';
    onNotify('Vídeo carregado localmente com fingerprint único (nenhum arquivo é enviado para a nuvem).');
  };

  const handleLoadSubtitle = async (e: React.ChangeEvent<HTMLInputElement>, lang: 'en' | 'pt') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const cues = parseTimedSubtitles(await file.text());
    if (lang === 'en') setEnCues(cues);
    else setPtCues(cues);
    e.target.value = '';
    onNotify(`${cues.length} legendas (${lang.toUpperCase()}) carregadas.`);
  };

  const adjustedTime = Math.max(0, currentTime + delaySec);
  const adjustedPtTime = Math.max(0, currentTime + ptDelaySec);

  const activeEnIndex = useMemo(
    () => enCues.findIndex((c) => adjustedTime >= c.startSec && adjustedTime <= c.endSec),
    [enCues, adjustedTime]
  );
  const activeEnCue = activeEnIndex >= 0 ? enCues[activeEnIndex] : null;
  const activePtCue = useMemo(
    () => ptCues.find((c) => adjustedPtTime >= c.startSec && adjustedPtTime <= c.endSec) || null,
    [ptCues, adjustedPtTime]
  );

  const searchMatches = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    if (!q || !enCues.length) return [];
    return enCues.filter((c) => c.text.toLowerCase().includes(q)).slice(0, 8);
  }, [subSearch, enCues]);

  // Loop de trecho travado na fala alvo (evita que ticks de ~250ms saltem endSec)
  const toggleLoopCue = () => {
    setLoopCue((prev) => {
      const next = !prev;
      loopTargetRef.current = next ? activeEnCue : null;
      return next;
    });
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    const t = el.currentTime;
    setCurrentTime(t);
    // Loop A-B dedicado (prioridade quando A e B estão definidos)
    if (loopA !== null && loopB !== null && loopB > loopA && t >= loopB - 0.08) {
      el.currentTime = loopA;
      return;
    }
    if (loopCue) {
      if (!loopTargetRef.current && activeEnCue) loopTargetRef.current = activeEnCue;
      const target = loopTargetRef.current;
      if (target && t + delaySec >= target.endSec - 0.08) {
        el.currentTime = Math.max(0, target.startSec - delaySec);
      }
    }
  };

  const adjustDelay = (delta: number) => {
    const next = Number((delaySec + delta).toFixed(1));
    setDelaySec(next);
    if (mediaKey && videoRef.current) {
      onSaveMediaPosition(mediaKey, {
        timeSec: Math.floor(videoRef.current.currentTime),
        delaySec: next,
        ptDelaySec,
        bookmarks
      });
    }
  };

  const adjustPtDelay = (delta: number) => {
    const next = Number((ptDelaySec + delta).toFixed(1));
    setPtDelaySec(next);
    if (mediaKey && videoRef.current) {
      onSaveMediaPosition(mediaKey, {
        timeSec: Math.floor(videoRef.current.currentTime),
        delaySec,
        ptDelaySec: next,
        bookmarks
      });
    }
  };

  const handlePauseOrSeekSave = () => {
    if (!mediaKey || !videoRef.current) return;
    onSaveMediaPosition(mediaKey, {
      timeSec: Math.floor(videoRef.current.currentTime),
      delaySec,
      ptDelaySec,
      bookmarks
    });
  };

  const jumpCue = (delta: -1 | 1) => {
    if (!videoRef.current || !enCues.length) return;
    let targetIdx = activeEnIndex;
    if (targetIdx === -1) {
      targetIdx = enCues.findIndex((c) => c.startSec >= adjustedTime);
      if (targetIdx === -1) targetIdx = enCues.length - 1;
    } else {
      targetIdx = Math.max(0, Math.min(enCues.length - 1, targetIdx + delta));
    }
    videoRef.current.currentTime = Math.max(0, enCues[targetIdx].startSec - delaySec + 0.02);
    if (loopCue) loopTargetRef.current = enCues[targetIdx];
  };

  // Atalhos de teclado do player: Espaço = Play/Pause · ←/→ = Fala anterior/próxima · L = Loop · T = Legenda PT
  useEffect(() => {
    if (!videoUrl) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      if (target instanceof HTMLElement && (
        target.isContentEditable ||
        target.closest('input, textarea, select, button, a[href], [role="button"], [role="tab"], [role="slider"], [contenteditable="true"]')
      )) return;
      if (document.querySelector('.modal-backdrop')) return;
      const el = videoRef.current;
      if (e.code === 'Space' && el) {
        e.preventDefault();
        if (el.paused) void el.play();
        else el.pause();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpCue(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        jumpCue(1);
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        toggleLoopCue();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setShowPt((m) => (m === 'visible' ? 'blur' : m === 'blur' ? 'hidden' : 'visible'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoUrl, enCues, activeEnIndex, adjustedTime, delaySec, loopCue]);

  const inspectWord = async (raw: string) => {
    const clean = normalizeWord(raw);
    if (!clean || clean.length < 2) return;
    videoRef.current?.pause();
    lookupAbortRef.current?.abort();
    const ctrl = new AbortController();
    lookupAbortRef.current = ctrl;
    const seq = ++lookupSeqRef.current;

    setClickedWord(clean);
    setWordLookup(null);
    setLoadingWord(true);
    try {
      const res = await lookupEnglishWord(clean, ctrl.signal);
      if (seq !== lookupSeqRef.current) return;
      setWordLookup(res);
      onUpsertLexicon({
        word: clean,
        meaning: res.translationPt || res.definitionEn,
        example: activeEnCue ? { en: activeEnCue.text, pt: activePtCue?.text, source: `Mídia · ${mediaName || 'Local'}` } : undefined,
        incrementExposure: true,
        silent: true
      });
    } finally {
      if (seq === lookupSeqRef.current) setLoadingWord(false);
    }
  };

  const addBookmark = () => {
    if (!videoRef.current) return;
    const sec = Math.floor(videoRef.current.currentTime);
    const label = activeEnCue?.text.slice(0, 48) || `Marcação em ${formatClock(sec)}`;
    const next = [{ timeSec: sec, label }, ...bookmarks].slice(0, 20);
    setBookmarks(next);
    if (mediaKey) onSaveMediaPosition(mediaKey, { timeSec: sec, delaySec, ptDelaySec, bookmarks: next });
    onNotify(`Trecho marcado em ${formatClock(sec)}.`);
  };

  const tokens = useMemo(() => {
    if (!activeEnCue) return [];
    const out: { text: string; isWord: boolean }[] = [];
    const re = /([A-Za-z]+(?:['\u2019][A-Za-z]+)?|[^A-Za-z]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(activeEnCue.text)) !== null) {
      out.push({ text: m[0], isWord: /^[A-Za-z]/.test(m[0]) });
    }
    return out;
  }, [activeEnCue]);

  return (
    <div className="card">
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 22 }}>Player de Mídia com Legendas Interativas</h2>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
            Reprodução 100% local no navegador — seus vídeos nunca são enviados para a nuvem.
          </p>
        </div>
        <div className="row-gap">
          <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Abrir vídeo local
            <input type="file" accept="video/*,audio/*" hidden onChange={handleLoadVideo} />
          </label>
          <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Legenda EN (.SRT/.VTT)
            <input type="file" accept=".srt,.vtt" hidden onChange={(e) => void handleLoadSubtitle(e, 'en')} />
          </label>
          <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Legenda PT (opcional)
            <input type="file" accept=".srt,.vtt" hidden onChange={(e) => void handleLoadSubtitle(e, 'pt')} />
          </label>
        </div>
      </div>

      {!videoUrl ? (
        <div className="card-soft" style={{ textAlign: 'center', padding: 36, color: 'var(--ink-soft)' }}>
          Selecione um vídeo local (`.mp4`, `.webm`, `.mkv` suportado pelo navegador) e carregue arquivos `.srt` ou `.vtt` para assistir com legendas clicáveis, ajuste de sincronia, loop de fala e envio direto ao Anki.
        </div>
      ) : (
        <div>
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            onLoadedMetadata={() => {
              if (!videoRef.current) return;
              videoRef.current.playbackRate = playbackRate;
              if (pendingSeekRef.current !== null) {
                videoRef.current.currentTime = Math.min(pendingSeekRef.current, videoRef.current.duration || pendingSeekRef.current);
                pendingSeekRef.current = null;
              }
            }}
            onTimeUpdate={handleTimeUpdate}
            onPause={handlePauseOrSeekSave}
            onSeeked={handlePauseOrSeekSave}
            style={{ width: '100%', maxHeight: 440, borderRadius: 'var(--radius-md)', background: '#000', display: 'block', marginBottom: 12 }}
          />

          {/* ÁREA DE LEGENDAS INTERATIVAS */}
          <div className="cinema-stage" style={{ minHeight: 150, padding: 18, marginBottom: 14 }}>
            <div className="cinema-sub-stack" style={{ minHeight: 96, padding: 14 }}>
              {activeEnCue ? (
                <>
                  <div className="cinema-en" style={{ fontSize: 21 }}>
                    {tokens.map((tk, i) =>
                      tk.isWord ? (
                        <span key={i} className="cinema-word" onClick={() => void inspectWord(tk.text)}>
                          {tk.text}
                        </span>
                      ) : (
                        <span key={i}>{tk.text}</span>
                      )
                    )}
                  </div>
                  {activePtCue && showPt !== 'hidden' && (
                    <div className={`cinema-pt ${showPt === 'blur' ? 'is-blurred' : ''}`}>{activePtCue.text}</div>
                  )}
                </>
              ) : (
                <div style={{ color: '#a6a095', fontSize: 13.5 }}>
                  {enCues.length ? 'Aguardando próxima fala…' : 'Carregue uma legenda EN (.SRT ou .VTT) acima.'}
                </div>
              )}

              {clickedWord && (
                <div className="cinema-popover">
                  <div className="row-between" style={{ marginBottom: 6 }}>
                    <strong style={{ color: '#faf6eb', fontFamily: 'var(--font-display)' }}>{clickedWord}</strong>
                    <button className="btn btn-sm" style={{ background: 'transparent', color: '#a6a095', padding: 2 }} onClick={() => setClickedWord('')} aria-label="Fechar tradução">
                      <X size={14} />
                    </button>
                  </div>
                  <div style={{ fontSize: 13.5, color: '#e6b86e', marginBottom: 8 }}>
                    {loadingWord ? 'Consultando…' : wordLookup?.translationPt || wordLookup?.definitionEn || 'Indisponível offline.'}
                  </div>
                  <div className="row-gap">
                    <button className="btn btn-sm" style={{ background: 'rgba(244,241,234,0.12)', color: '#faf6eb' }} onClick={() => speakEnglish(clickedWord, state.settings.audioRate, state.settings.audioVoiceName)}>
                      <Volume2 size={13} /> Ouvir
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        onAddCard({
                          deck: 'Filmes & Legendas EN',
                          term: clickedWord,
                          context: activeEnCue?.text || '',
                          meaning: wordLookup?.translationPt || wordLookup?.definitionEn || 'Revise o sentido',
                          source: 'Legenda'
                        });
                        setClickedWord('');
                      }}
                    >
                      <Plus size={13} /> Salvar no Anki
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* CONTROLES DE NAVEGAÇÃO, VELOCIDADE, ATRASO E MARCAÇÕES */}
          <div className="row-between" style={{ marginBottom: 12 }}>
            <div className="row-gap">
              <button className="btn btn-soft btn-sm" onClick={() => jumpCue(-1)} title="Legenda anterior">
                <SkipBack size={14} /> Fala anterior
              </button>
              <button className="btn btn-soft btn-sm" onClick={() => jumpCue(1)} title="Próxima legenda">
                Próxima <SkipForward size={14} />
              </button>
              <button className={`btn btn-sm ${loopCue ? 'btn-accent' : 'btn-soft'}`} onClick={toggleLoopCue}>
                <Repeat size={14} /> Loop fala: {loopCue ? 'Ativo' : 'Inativo'}
              </button>
              <button
                className="btn btn-soft btn-sm"
                onClick={() => setShowPt((m) => (m === 'visible' ? 'blur' : m === 'blur' ? 'hidden' : 'visible'))}
              >
                {showPt === 'hidden' ? <EyeOff size={14} /> : <Eye size={14} />}{' '}
                PT: {showPt === 'visible' ? 'Visível' : showPt === 'blur' ? 'Borrada' : 'Oculta'}
              </button>
              <button className="btn btn-soft btn-sm" onClick={addBookmark}>
                <Bookmark size={14} /> Marcar trecho
              </button>
              {activeEnCue && (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    onAddCard({
                      deck: 'Filmes & Legendas EN',
                      term: activeEnCue.text.slice(0, 46),
                      context: activeEnCue.text,
                      meaning: activePtCue?.text || 'Revise esta fala',
                      source: 'Legenda'
                    })
                  }
                >
                  <Plus size={14} /> Salvar fala no Anki
                </button>
              )}
            </div>

            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                EN: {delaySec >= 0 ? `+${delaySec.toFixed(1)}s` : `${delaySec.toFixed(1)}s`}
              </span>
              <button className="btn btn-soft btn-sm" onClick={() => adjustDelay(-0.2)}>-0.2s</button>
              <button className="btn btn-soft btn-sm" onClick={() => adjustDelay(0.2)}>+0.2s</button>
              {ptCues.length > 0 && (
                <>
                  <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                    PT: {ptDelaySec >= 0 ? `+${ptDelaySec.toFixed(1)}s` : `${ptDelaySec.toFixed(1)}s`}
                  </span>
                  <button className="btn btn-soft btn-sm" onClick={() => adjustPtDelay(-0.2)}>-0.2s</button>
                  <button className="btn btn-soft btn-sm" onClick={() => adjustPtDelay(0.2)}>+0.2s</button>
                </>
              )}
              <select
                className="select"
                style={{ width: 'auto', padding: '5px 8px', fontSize: 12 }}
                value={playbackRate}
                onChange={(e) => {
                  const r = Number(e.target.value);
                  setPlaybackRate(r);
                  if (videoRef.current) videoRef.current.playbackRate = r;
                }}
              >
                {[0.75, 0.9, 1, 1.15, 1.25].map((r) => (
                  <option key={r} value={r}>{r}x</option>
                ))}
              </select>
            </div>
          </div>

          {/* LOOP A–B & BUSCA NAS LEGENDAS (SEÇÃO 29) */}
          <div className="card-soft" style={{ marginBottom: 12 }}>
            <div className="row-between" style={{ gap: 10, flexWrap: 'wrap' }}>
              <div className="row-gap">
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-soft)' }}>Loop A–B:</span>
                <button
                  className={`btn btn-sm ${loopA !== null ? 'btn-primary' : 'btn-soft'}`}
                  onClick={() => setLoopA(videoRef.current?.currentTime ?? currentTime)}
                >
                  A: {loopA !== null ? formatClock(Math.floor(loopA)) : 'Marcar'}
                </button>
                <button
                  className={`btn btn-sm ${loopB !== null ? 'btn-primary' : 'btn-soft'}`}
                  onClick={() => {
                    const t = videoRef.current?.currentTime ?? currentTime;
                    if (loopA !== null && t < loopA) {
                      setLoopB(loopA);
                      setLoopA(t);
                    } else {
                      setLoopB(t);
                    }
                  }}
                >
                  B: {loopB !== null ? formatClock(Math.floor(loopB)) : 'Marcar'}
                </button>
                {(loopA !== null || loopB !== null) && (
                  <button className="btn btn-ghost btn-sm" onClick={() => { setLoopA(null); setLoopB(null); }}>
                    Limpar A–B
                  </button>
                )}
              </div>
              {enCues.length > 0 && (
                <div className="row-gap" style={{ flex: '1 1 220px', maxWidth: 340 }}>
                  <Search size={14} color="var(--ink-muted)" />
                  <input
                    type="search"
                    className="input"
                    style={{ padding: '5px 9px', fontSize: 12.5 }}
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder="Buscar fala nas legendas EN…"
                  />
                </div>
              )}
            </div>
            {searchMatches.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {searchMatches.map((m, i) => (
                  <button
                    key={i}
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      if (videoRef.current) videoRef.current.currentTime = Math.max(0, m.startSec - delaySec);
                    }}
                  >
                    {formatClock(Math.floor(m.startSec))} · {m.text.slice(0, 42)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {bookmarks.length > 0 && (
            <div className="card-soft">
              <div className="kpi-label" style={{ marginBottom: 6 }}>MARCAÇÕES DESTE VÍDEO</div>
              <div className="row-gap">
                {bookmarks.map((bm, i) => (
                  <button
                    key={i}
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      if (videoRef.current) videoRef.current.currentTime = bm.timeSec;
                    }}
                  >
                    {formatClock(bm.timeSec)} · {bm.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
