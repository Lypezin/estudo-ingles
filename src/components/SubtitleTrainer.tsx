import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Upload, Trophy } from 'lucide-react';
import { SUBTITLE_SCENES, type SubtitleScene } from '../data/readerLibrary';
import { parseSrtContent, speakEnglish } from '../lib/utils';

interface Props {
  bestWpm: number;
  onRecordWpm: (wpm: number) => void;
  onNotify: (msg: string) => void;
}

const SPEED_PRESETS = [
  { wpm: 95, label: '95 WPM · A1 Calmo' },
  { wpm: 115, label: '115 WPM · A2' },
  { wpm: 140, label: '140 WPM · B1' },
  { wpm: 165, label: '165 WPM · B2 Cinema' },
  { wpm: 185, label: '185 WPM · C1 Rápido' }
];

export function SubtitleTrainer({ bestWpm, onRecordWpm, onNotify }: Props) {
  const [scene, setScene] = useState<SubtitleScene>(SUBTITLE_SCENES[0]);
  const [wpm, setWpm] = useState<number>(SUBTITLE_SCENES[0].recommendedWpm);
  const [playing, setPlaying] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [withVoice, setWithVoice] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const timerRef = useRef<number | null>(null);

  const currentLine = scene.lines[lineIdx] || '';

  const durationMsForLine = (line: string, speedWpm: number) => {
    const words = Math.max(3, (line.match(/[A-Za-z']+/g) || []).length);
    return Math.max(1300, Math.round((words / speedWpm) * 60000));
  };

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
      const rate = Math.min(1.45, Math.max(0.85, wpm / 145));
      speakEnglish(line, rate);
    }

    const ms = durationMsForLine(line, wpm);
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
    setLineIdx(0);
    setAnswers({});
    setScene(sc);
    setWpm(sc.recommendedWpm);
  };

  const handleUploadSrt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lines = parseSrtContent(await file.text()).slice(0, 60);
    if (!lines.length) return;
    setScene({
      id: `custom-${Date.now()}`,
      title: file.name.replace(/\.(srt|txt)$/i, ''),
      genre: 'Legenda Importada (.SRT)',
      level: 'B2',
      recommendedWpm: wpm,
      lines,
      questions: []
    });
    setLineIdx(0);
    setFinished(false);
    setPlaying(false);
    e.target.value = '';
    onNotify(`${lines.length} falas carregadas no cinema de treino!`);
  };

  const score = useMemo(() => {
    if (!scene.questions.length) return null;
    const answered = Object.keys(answers).length;
    if (answered < scene.questions.length) return null;
    const correct = scene.questions.filter((q, i) => answers[i] === q.a).length;
    return { correct, total: scene.questions.length, pct: Math.round((correct / scene.questions.length) * 100) };
  }, [answers, scene.questions]);

  useEffect(() => {
    if (score && score.pct >= 80) {
      onRecordWpm(wpm);
    } else if (finished && scene.questions.length === 0) {
      onRecordWpm(wpm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, finished]);

  return (
    <div>
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div>
            <h2>Treinador de Velocidade de Legendas (WPM)</h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 3 }}>
              Legendas de cinema passam entre <b>145 e 185 palavras/min</b>. Treine seu olho a captar blocos inteiros antes da linha sumir!
            </p>
          </div>
          <div className="row-gap">
            <span className="badge b-ok">
              <Trophy size={13} /> Recorde validado: {bestWpm ? `${bestWpm} WPM` : 'Ainda não medido'}
            </span>
            <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Treinar meu .SRT
              <input type="file" accept=".srt,.txt" hidden onChange={handleUploadSrt} />
            </label>
          </div>
        </div>

        {/* SELETOR DE CENAS */}
        <div className="row-gap" style={{ marginBottom: 14 }}>
          {SUBTITLE_SCENES.map((sc) => (
            <button key={sc.id} className={`chip ${scene.id === sc.id ? 'active' : ''}`} onClick={() => selectBuiltIn(sc)}>
              {sc.level} · {sc.title} ({sc.recommendedWpm} WPM)
            </button>
          ))}
        </div>

        {/* CONTROLE DE VELOCIDADE */}
        <div className="row-between" style={{ marginBottom: 16 }}>
          <div className="row-gap">
            {SPEED_PRESETS.map((p) => (
              <button key={p.wpm} className={`btn btn-sm ${wpm === p.wpm ? 'btn-accent' : 'btn-soft'}`} onClick={() => setWpm(p.wpm)}>
                {p.label}
              </button>
            ))}
          </div>
          <button className="btn btn-soft btn-sm" onClick={() => setWithVoice((v) => !v)}>
            {withVoice ? <><Volume2 size={14} /> Voz EN ligada</> : <><VolumeX size={14} /> Só leitura (mudo)</>}
          </button>
        </div>

        {/* TELA DE CINEMA */}
        <div className="cinema-screen">
          <div className="row-between" style={{ fontSize: 12.5, opacity: 0.85, fontFamily: 'var(--font-mono)' }}>
            <span>
              🎬 {scene.title} · {scene.genre}
            </span>
            <span>
              Fala {Math.min(lineIdx + 1, scene.lines.length)} / {scene.lines.length} · {wpm} WPM
            </span>
          </div>

          <div style={{ textAlign: 'center', margin: '18px 0', opacity: 0.55, fontSize: 13 }}>
            {playing
              ? 'Mantenha o foco no centro da legenda — não traduza palavra por palavra!'
              : finished
                ? 'Cena encerrada! Responda às checagens abaixo sem voltar.'
                : 'Pressione Iniciar para rodar as legendas na velocidade escolhida.'}
          </div>

          <div className="cinema-sub-box">
            {playing || lineIdx > 0 ? currentLine : `[ ${scene.title} · ${wpm} WPM · Clique em Iniciar ]`}
          </div>

          <div className="row-between" style={{ marginTop: 16 }}>
            <div className="mini-progress" style={{ flex: 1, marginTop: 0 }}>
              <div
                className="mini-progress-fill"
                style={{ width: `${Math.round(((finished ? scene.lines.length : lineIdx) / scene.lines.length) * 100)}%` }}
              />
            </div>
            <div className="row-gap">
              {!playing ? (
                <button className="btn btn-primary btn-sm" onClick={startScene}>
                  <Play size={14} /> {finished ? 'Assistir de novo' : 'Iniciar cena'}
                </button>
              ) : (
                <button className="btn btn-accent btn-sm" onClick={() => setPlaying(false)}>
                  <Pause size={14} /> Pausar
                </button>
              )}
              <button className="btn btn-soft btn-sm" onClick={resetScene}>
                <RotateCcw size={14} /> Reiniciar
              </button>
            </div>
          </div>
        </div>

        {/* PERGUNTAS PÓS-CENA */}
        {finished && scene.questions.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div className="row-between">
              <h3>Teste de Compreensão (sem voltar o texto!)</h3>
              {score && (
                <span className={`badge ${score.pct >= 80 ? 'b-ok' : 'b-gram'}`}>
                  Resultado: {score.correct}/{score.total} ({score.pct}%) {score.pct >= 80 ? '— Recorde WPM validado!' : ''}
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
      </div>
    </div>
  );
}
