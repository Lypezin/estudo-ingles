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
  FileText
} from 'lucide-react';
import type { DeckName, SRSCard } from '../types';
import { SUBTITLE_SCENES, type SubtitleLine, type SubtitleScene } from '../data/readerLibrary';
import { parseSrtContent, speakEnglish } from '../lib/utils';

interface Props {
  bestWpm: number;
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

type LevelFilter = 'ALL' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export function SubtitleTrainer({ bestWpm, onRecordWpm, onAddCard, onNotify }: Props) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [scene, setScene] = useState<SubtitleScene>(SUBTITLE_SCENES[0]);
  const [wpm, setWpm] = useState<number>(SUBTITLE_SCENES[0].recommendedWpm);
  const [playing, setPlaying] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [withVoice, setWithVoice] = useState(true);

  // Tradução simultânea (ON / OFF) + espiar apenas a fala atual + tradutor on-the-fly para .SRT importado
  const [showTranslation, setShowTranslation] = useState(true);
  const [peekCurrent, setPeekCurrent] = useState(false);
  const [autoPtCache, setAutoPtCache] = useState<Record<string, string>>({});
  const [showFullScript, setShowFullScript] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const timerRef = useRef<number | null>(null);

  const currentLine: SubtitleLine | undefined = scene.lines[lineIdx];
  const visibleScenes = useMemo(
    () => (levelFilter === 'ALL' ? SUBTITLE_SCENES : SUBTITLE_SCENES.filter((s) => s.level === levelFilter)),
    [levelFilter]
  );

  // Tradução automática sob demanda quando o usuário importa um .SRT sem tradução PT
  useEffect(() => {
    if (!currentLine || currentLine.pt || (!showTranslation && !peekCurrent)) return;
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
  }, [currentLine, showTranslation, peekCurrent, autoPtCache]);

  const resolvedPt = currentLine ? currentLine.pt || autoPtCache[currentLine.en] || 'Traduzindo fala…' : '';

  const durationMsForLine = (line: string, speedWpm: number) => {
    const words = Math.max(4, (line.match(/[A-Za-z']+/g) || []).length);
    return Math.max(1500, Math.round((words / speedWpm) * 60000));
  };

  useEffect(() => {
    setPeekCurrent(false);
  }, [lineIdx, scene.id]);

  // Atalhos de teclado: Espaço = Play/Pause · T = Tradução simultânea · Setas = Fala anterior/próxima
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setShowTranslation((v) => !v);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setPlaying((p) => {
          if (!p && lineIdx >= scene.lines.length - 1) setLineIdx(0);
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
  }, [lineIdx, scene.lines.length]);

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
      if (lineIdx + 1 >= scene.lines.length) {
        setPlaying(false);
        setFinished(true);
      } else {
        setLineIdx((i) => i + 1);
      }
    }, ms);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [playing, lineIdx, scene, wpm, withVoice]);

  const startScene = () => {
    setFinished(false);
    setAnswers({});
    if (lineIdx >= scene.lines.length - 1) setLineIdx(0);
    setPlaying(true);
  };

  const resetScene = () => {
    setPlaying(false);
    setFinished(false);
    setLineIdx(0);
    setAnswers({});
    window.speechSynthesis?.cancel();
  };

  const selectBuiltIn = (sc: SubtitleScene) => {
    setPlaying(false);
    setFinished(false);
    setShowFullScript(false);
    setLineIdx(0);
    setAnswers({});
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
    setFinished(false);
    setPlaying(false);
    e.target.value = '';
    onNotify(`${rawLines.length} falas carregadas! Ative Tradução PT para traduzir automaticamente.`);
  };

  const saveCurrentLineToAnki = () => {
    if (!currentLine) return;
    onAddCard({
      deck: 'Filmes & Legendas EN',
      term: currentLine.note ? currentLine.note.split('=')[0].trim() : currentLine.en.slice(0, 48),
      context: currentLine.en,
      meaning: resolvedPt || 'Revise o significado desta fala',
      source: 'Legenda'
    });
  };

  const score = useMemo(() => {
    if (!scene.questions.length) return null;
    if (Object.keys(answers).length < scene.questions.length) return null;
    const correct = scene.questions.filter((q, i) => answers[i] === q.a).length;
    return { correct, total: scene.questions.length, pct: Math.round((correct / scene.questions.length) * 100) };
  }, [answers, scene.questions]);

  useEffect(() => {
    if (score && score.pct >= 80) onRecordWpm(wpm);
    else if (finished && scene.questions.length === 0) onRecordWpm(wpm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, finished]);

  return (
    <div>
      <div className="page-intro">
        <div>
          <span className="page-kicker">CINEMA BILÍNGUE · {SUBTITLE_SCENES.length} CENAS (A1→C1)</span>
          <h1 className="page-title">Treinador de Legendas</h1>
          <p className="page-desc">
            Escolha uma cena à direita, ligue ou oculte a <b>tradução simultânea em português</b> (tecla <code>T</code>) e treine seus olhos no ritmo real de filmes e jogos.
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

      <div className="cinema-layout">
        {/* COLUNA ESQUERDA: PLAYER CINEMA BILÍNGUE */}
        <div>
          <div className="card" style={{ padding: 16 }}>
            {/* CONTROLES DE TRADUÇÃO SIMULTÂNEA, VOZ E VELOCIDADE */}
            <div className="row-between" style={{ marginBottom: 14 }}>
              <div className="row-gap">
                <button
                  className={`btn btn-sm ${showTranslation ? 'btn-primary' : 'btn-soft'}`}
                  onClick={() => setShowTranslation((v) => !v)}
                  title="Atalho: tecla T"
                >
                  {showTranslation ? <><Eye size={14} /> Tradução PT: SIMULTÂNEA</> : <><EyeOff size={14} /> Tradução PT: OCULTA</>}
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
                <span>
                  🎬 {scene.level} · {scene.title} ({scene.genre})
                </span>
                <span>
                  Fala {Math.min(lineIdx + 1, scene.lines.length)} / {scene.lines.length} · {wpm} WPM
                </span>
              </div>

              <div style={{ textAlign: 'center', margin: '14px 0', opacity: 0.65, fontSize: 13 }}>
                {playing
                  ? 'Olhe para o centro da frase — aperte T a qualquer momento para ligar/ocultar a tradução.'
                  : finished
                    ? 'Cena finalizada! Responda às 2 perguntas abaixo ou revise o roteiro bilíngue completo.'
                    : 'Aperte Iniciar (ou Espaço) para rodar a cena no ritmo escolhido.'}
              </div>

              <div className="cinema-sub-stack">
                {currentLine && (playing || lineIdx > 0 || finished) ? (
                  <>
                    <div className="cinema-en">{currentLine.en}</div>
                    {(showTranslation || peekCurrent) && <div className="cinema-pt">{resolvedPt}</div>}
                    {currentLine.note && (showTranslation || peekCurrent) && (
                      <span className="cinema-note">💡 {currentLine.note}</span>
                    )}
                    {!showTranslation && !peekCurrent && (
                      <button
                        className="btn btn-sm"
                        style={{ background: 'rgba(255,255,255,0.1)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.16)' }}
                        onClick={() => setPeekCurrent(true)}
                      >
                        <Eye size={13} /> Espiar tradução desta fala
                      </button>
                    )}
                  </>
                ) : (
                  <div style={{ color: '#cbd5e1' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#fffde7', marginBottom: 6 }}>{scene.title}</div>
                    <div style={{ fontSize: 14 }}>
                      {scene.lines.length} falas · Nível {scene.level} · Velocidade {wpm} WPM · Tradução{' '}
                      {showTranslation ? 'Simultânea ligada' : 'Oculta (modo desafio)'}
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
                        <Play size={14} /> {finished ? 'Assistir de novo' : lineIdx > 0 ? 'Continuar' : 'Iniciar cena'}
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
                    {currentLine && (
                      <button
                        className="btn btn-sm"
                        style={{ background: 'rgba(45, 212, 191, 0.2)', color: '#7af0e0', border: '1px solid rgba(45, 212, 191, 0.35)' }}
                        onClick={saveCurrentLineToAnki}
                        title="Salvar fala atual + tradução direto no Anki"
                      >
                        <Plus size={14} /> Salvar fala no Anki
                      </button>
                    )}
                    <button
                      className="btn btn-sm"
                      style={{ background: 'rgba(255,255,255,0.08)', color: '#cbd5e1' }}
                      onClick={() => setShowFullScript((s) => !s)}
                    >
                      <FileText size={14} /> {showFullScript ? 'Ocultar roteiro' : 'Roteiro completo'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PERGUNTAS PÓS-CENA */}
          {finished && scene.questions.length > 0 && (
            <div className="card">
              <div className="row-between">
                <h3>Checagem de Compreensão (sem voltar o texto!)</h3>
                {score && (
                  <span className={`badge ${score.pct >= 80 ? 'b-ok' : 'b-gram'}`}>
                    {score.correct}/{score.total} ({score.pct}%) {score.pct >= 80 ? '— Recorde WPM validado!' : ''}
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
                        <b>{picked === q.a ? '✓ Correto:' : '✗ Explicação:'}</b> {q.e}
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
                    {showTranslation && (ln.pt || autoPtCache[ln.en]) && (
                      <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 3 }}>
                        {ln.pt || autoPtCache[ln.en]}
                      </div>
                    )}
                    {ln.note && <div style={{ fontSize: 12, color: 'var(--gold)', marginTop: 4 }}>💡 {ln.note}</div>}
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
    </div>
  );
}
