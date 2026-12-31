import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  Play,
  Square,
  RotateCcw,
  Upload,
  Plus,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Volume2,
  ArrowRight
} from 'lucide-react';
import type {
  AppState,
  CefrLevel,
  DeckName,
  ErrorCause,
  ListeningHistoryEntry,
  SRSCard
} from '../types';
import { LISTENING_ACTIVITIES, type ListeningActivity } from '../data/listeningLab';
import { shuffleOptionsWithAnswer, speakEnglish } from '../lib/utils';

interface Props {
  state: AppState;
  currentLevel?: CefrLevel;
  onRecordListening: (p: Omit<ListeningHistoryEntry, 'id' | 'at'>) => void;
  onRecordAttempt: (p: {
    questionId: string;
    skillId: string;
    topic: string;
    level: CefrLevel;
    prompt: string;
    pickedIndex: number;
    pickedText: string;
    correctText: string;
    correct: boolean;
    usedHint: boolean;
    usedTranslation: boolean;
    responseSec: number;
    probableCause: ErrorCause;
    explanation: string;
  }) => void;
  onAddCard: (p: {
    deck: DeckName;
    term: string;
    context: string;
    meaning: string;
    source: SRSCard['source'];
  }) => void;
  onNotify: (msg: string) => void;
}

type LevelFilter = 'ALL' | CefrLevel;
type ListeningPass = 1 | 2 | 3;

const RATES = [0.75, 0.85, 0.95, 1.0, 1.15];

export function ListeningLabModule({
  state,
  currentLevel = 'A1',
  onRecordListening,
  onRecordAttempt,
  onAddCard,
  onNotify
}: Props) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [activityIdx, setActivityIdx] = useState(0);
  const [passMode, setPassMode] = useState<ListeningPass>(1);
  const [rate, setRate] = useState<number>(state.settings.audioRate || 0.92);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [usedTranscript, setUsedTranscript] = useState(false);
  const [usedTranslation, setUsedTranslation] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [localAudioUrl, setLocalAudioUrl] = useState<string>('');
  const [localAudioName, setLocalAudioName] = useState<string>('');

  const recordedRef = useRef(false);
  const qStartRef = useRef<number>(Date.now());
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const visibleActivities = useMemo(
    () =>
      levelFilter === 'ALL'
        ? LISTENING_ACTIVITIES
        : LISTENING_ACTIVITIES.filter((a) => a.level === levelFilter),
    [levelFilter]
  );

  const active: ListeningActivity =
    visibleActivities[activityIdx % Math.max(1, visibleActivities.length)] || LISTENING_ACTIVITIES[0];

  const shuffledQuestions = useMemo(
    () =>
      active.questions.map((q) => {
        const sh = shuffleOptionsWithAnswer(q.options, q.correctIndex, `${active.id}-${q.id}`);
        return { ...q, shuffledOptions: sh.options, shuffledAnswer: sh.correctIndex, originalOrder: sh.originalOrder };
      }),
    [active]
  );

  const listeningStats = useMemo(() => {
    const list = state.listeningHistory || [];
    const independent = list.filter((x) => x.independentListening);
    const withSupport = list.filter((x) => !x.independentListening);
    const avgIndep = independent.length
      ? Math.round(
          independent.reduce((s, x) => s + (x.comprehensionPct || 0), 0) / independent.length
        )
      : null;
    return {
      total: list.length,
      independentCount: independent.length,
      withSupportCount: withSupport.length,
      avgIndep
    };
  }, [state.listeningHistory]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
    };
  }, [localAudioUrl]);

  // Cronômetro real (pausa se aba ficar oculta)
  useEffect(() => {
    if (!timerActive || recordedRef.current) return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      setElapsedSec((s) => Math.min(3600, s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  const resetActivityState = (nextRate?: number) => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setPassMode(1);
    setUsedTranscript(false);
    setUsedTranslation(false);
    setAnswers({});
    setElapsedSec(0);
    setTimerActive(false);
    recordedRef.current = false;
    qStartRef.current = Date.now();
    if (nextRate) setRate(nextRate);
  };

  const selectActivity = (idx: number) => {
    setActivityIdx(idx);
    const target = visibleActivities[idx % Math.max(1, visibleActivities.length)];
    resetActivityState(target?.recommendedRate);
  };

  const switchPass = (next: ListeningPass) => {
    setPassMode(next);
    if (next >= 2) setUsedTranscript(true);
    if (next >= 3) setUsedTranslation(true);
  };

  const playSynthetic = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onNotify('Síntese de voz indisponível neste navegador. Você pode carregar um arquivo de áudio local.');
      return;
    }
    setTimerActive(true);
    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    speakEnglish(active.transcriptEn, rate, state.settings.audioVoiceName);
    const uttCheck = window.setInterval(() => {
      if (!window.speechSynthesis.speaking) {
        setIsSpeaking(false);
        window.clearInterval(uttCheck);
      }
    }, 400);
  };

  const stopSynthetic = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const handleUploadLocalAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
    const url = URL.createObjectURL(file);
    setLocalAudioUrl(url);
    setLocalAudioName(file.name);
    setTimerActive(true);
    e.target.value = '';
    onNotify(`Áudio local "${file.name}" carregado (processado 100% no dispositivo).`);
  };

  const handleAnswerQuestion = (qId: string, pickedIdx: number) => {
    if (answers[qId] !== undefined) return;
    setTimerActive(true);
    const q = shuffledQuestions.find((item) => item.id === qId);
    if (!q) return;

    const nextAnswers = { ...answers, [qId]: pickedIdx };
    setAnswers(nextAnswers);

    const correct = pickedIdx === q.shuffledAnswer;
    const responseSec = Math.max(1, Math.round((Date.now() - qStartRef.current) / 1000));
    qStartRef.current = Date.now();

    onRecordAttempt({
      questionId: `lst-q-${q.id}`,
      skillId: active.skillId,
      topic: `Escuta · ${active.title}`,
      level: active.level,
      prompt: q.prompt,
      pickedIndex: q.originalOrder[pickedIdx],
      pickedText: q.shuffledOptions[pickedIdx],
      correctText: q.shuffledOptions[q.shuffledAnswer],
      correct,
      usedHint: usedTranscript,
      usedTranslation,
      responseSec,
      probableCause: q.errorCause,
      explanation: q.explanation
    });

    // Quando todas as questões da atividade forem respondidas, registra sessão de escuta com evidência real
    if (Object.keys(nextAnswers).length === shuffledQuestions.length && !recordedRef.current) {
      recordedRef.current = true;
      setTimerActive(false);
      const total = shuffledQuestions.length;
      const hits = shuffledQuestions.filter((item) => nextAnswers[item.id] === item.shuffledAnswer).length;
      const pct = Math.round((hits / total) * 100);
      const independentListening = !usedTranscript && !usedTranslation;

      onRecordListening({
        activityId: active.id,
        title: active.title,
        level: active.level,
        passNumber: passMode,
        elapsedSec: Math.max(5, elapsedSec),
        comprehensionPct: pct,
        independentListening,
        usedTranscript,
        usedTranslation,
        lookupsCount: 0,
        audioSource: localAudioUrl ? 'local_file' : 'synthetic'
      });

      onNotify(
        independentListening
          ? `Escuta independente concluída (${pct}% sem transcrição).`
          : `Atividade de escuta concluída (${pct}% com apoio de texto).`
      );
    }
  };

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === shuffledQuestions.length;
  const scoreHits = shuffledQuestions.filter((q) => answers[q.id] === q.shuffledAnswer).length;
  const scorePct = shuffledQuestions.length ? Math.round((scoreHits / shuffledQuestions.length) * 100) : 0;

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 22 }}>Laboratório de Compreensão Auditiva ({LISTENING_ACTIVITIES.length} atividades A1→C1)</h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
            Ouça primeiro sem texto (Passada 1) para registrar <b>escuta independente</b>. Só revele transcrição EN ou tradução PT quando precisar conferir.
          </p>
        </div>
        <div className="row-gap">
          <span className="badge b-ok" title="Atividades respondidas sem abrir transcrição nem tradução">
            <Headphones size={13} /> Independentes: {listeningStats.independentCount}
            {listeningStats.avgIndep !== null ? ` (${listeningStats.avgIndep}%)` : ''}
          </span>
          <span className="badge b-neutral">Com apoio: {listeningStats.withSupportCount}</span>
        </div>
      </div>

      {/* AVISO TRANSPARENTE DE VOZ SINTÉTICA + OPÇÃO DE ÁUDIO LOCAL */}
      <div className="card-soft" style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 320px' }}>
          <AlertCircle size={15} color="var(--brand)" style={{ flexShrink: 0 }} />
          <span>
            <b>Transparência de áudio:</b> as atividades integradas usam <b>voz sintética do navegador</b> (Web Speech API, 100% offline/gratuita). Para exposição a vozes humanas reais, use filmes no Player Local ou carregue um arquivo de áudio seu ao lado.
          </span>
        </div>
        <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer', flexShrink: 0 }}>
          <Upload size={13} /> {localAudioName ? 'Trocar áudio local' : 'Carregar áudio (.mp3/.wav)'}
          <input type="file" accept="audio/*" hidden onChange={handleUploadLocalAudio} />
        </label>
      </div>

      {/* FILTROS E SELETOR */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--rule)' }}>
          <div className="row-gap">
            {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as LevelFilter[]).map((lv) => (
              <button
                key={lv}
                className={`chip ${levelFilter === lv ? 'active' : ''}`}
                onClick={() => {
                  setLevelFilter(lv);
                  setActivityIdx(0);
                  resetActivityState();
                }}
              >
                {lv === 'ALL' ? `Todos (${LISTENING_ACTIVITIES.length})` : lv}
              </button>
            ))}
          </div>

          <div className="row-gap">
            <select
              className="select"
              style={{ width: 'auto', maxWidth: 290, padding: '5px 10px', fontSize: 13 }}
              value={activityIdx % Math.max(1, visibleActivities.length)}
              onChange={(e) => selectActivity(Number(e.target.value))}
              aria-label="Selecionar atividade auditiva"
            >
              {visibleActivities.map((act, idx) => (
                <option key={act.id} value={idx}>
                  #{idx + 1} ({act.level}) · {act.title}
                </option>
              ))}
            </select>
            <button
              className="btn btn-soft btn-sm"
              onClick={() => selectActivity((activityIdx + 1) % visibleActivities.length)}
            >
              Próxima <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* CONTROLES DE PASSADA (1: ÁUDIO PURO / 2: TRANSCRIÇÃO EN / 3: TRADUÇÃO PT) */}
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="row-gap">
            <button className={`chip ${passMode === 1 ? 'active' : ''}`} onClick={() => switchPass(1)}>
              1ª Passada · Só Áudio
            </button>
            <button className={`chip ${passMode === 2 ? 'active' : ''}`} onClick={() => switchPass(2)}>
              2ª Passada · Transcrição EN
            </button>
            <button className={`chip ${passMode === 3 ? 'active' : ''}`} onClick={() => switchPass(3)}>
              3ª Passada · Revisão + PT
            </button>
          </div>
          <div className="row-gap" style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            <span>
              Tempo real: <b style={{ fontFamily: 'var(--font-mono)' }}>{Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}</b>
            </span>
            <span className={`badge ${!usedTranscript && !usedTranslation ? 'b-ok' : 'b-neutral'}`}>
              {!usedTranscript && !usedTranslation ? 'Escuta independente' : 'Com apoio textual'}
            </span>
          </div>
        </div>

        {/* CONSOLE DE ÁUDIO */}
        <div className="card-soft" style={{ background: 'var(--surface)', marginBottom: 16 }}>
          <div className="row-between" style={{ marginBottom: 8 }}>
            <div>
              <span className="badge b-text" style={{ marginRight: 6 }}>{active.level}</span>
              <span className="badge b-neutral">{active.category}</span>
              <h3 style={{ fontSize: 20, marginTop: 6 }}>{active.title}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>{active.speakerNotePt}</p>
            </div>
            <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
              Sugerido ({currentLevel}): {active.recommendedRate.toFixed(2)}x
            </span>
          </div>

          <div className="row-between" style={{ gap: 10, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <div className="row-gap">
              {!isSpeaking ? (
                <button className="btn btn-primary btn-sm" onClick={playSynthetic}>
                  <Play size={14} /> Ouvir trecho ({rate.toFixed(2)}x)
                </button>
              ) : (
                <button className="btn btn-accent btn-sm" onClick={stopSynthetic}>
                  <Square size={13} /> Parar áudio
                </button>
              )}
              <button className="btn btn-soft btn-sm" onClick={() => resetActivityState(active.recommendedRate)}>
                <RotateCcw size={13} /> Reiniciar
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => switchPass(passMode === 1 ? 2 : 1)}
              >
                {passMode === 1 ? <><Eye size={13} /> Revelar transcrição EN</> : <><EyeOff size={13} /> Ocultar texto</>}
              </button>
            </div>

            <div className="row-gap" style={{ gap: 4 }}>
              <Volume2 size={13} color="var(--ink-muted)" />
              {RATES.map((r) => (
                <button
                  key={r}
                  className={`btn btn-sm ${Math.abs(rate - r) < 0.01 ? 'btn-accent' : 'btn-soft'}`}
                  onClick={() => setRate(r)}
                >
                  {r}x
                </button>
              ))}
            </div>
          </div>

          {localAudioUrl && (
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--border)' }}>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginBottom: 4 }}>
                Áudio local carregado: <b>{localAudioName}</b>
              </div>
              <audio ref={audioElRef} controls src={localAudioUrl} style={{ width: '100%' }} />
            </div>
          )}

          {/* TRANSCRIÇÃO EN (PASSADA 2+) */}
          {passMode >= 2 && (
            <div
              style={{
                marginTop: 14,
                padding: 14,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)'
              }}
            >
              <div className="kpi-label" style={{ marginBottom: 6 }}>TRANSCRIÇÃO EM INGLÊS</div>
              <p style={{ fontSize: 15.5, lineHeight: 1.65 }}>{active.transcriptEn}</p>

              {passMode >= 3 && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
                  <div className="kpi-label" style={{ marginBottom: 4 }}>TRADUÇÃO DE APOIO (PT-BR)</div>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>{active.translationPt}</p>
                </div>
              )}

              {active.keyPhrases.length > 0 && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
                  <div className="kpi-label" style={{ marginBottom: 6 }}>EXPRESSÕES-CHAVE PARA MINERAÇÃO</div>
                  <div className="row-gap" style={{ gap: 6 }}>
                    {active.keyPhrases.map((kp, i) => (
                      <button
                        key={i}
                        className="btn btn-ghost btn-sm"
                        style={{ border: '1px solid var(--border)' }}
                        onClick={() =>
                          onAddCard({
                            deck: 'Filmes & Legendas EN',
                            term: kp.expr,
                            context: active.transcriptEn.slice(0, 140),
                            meaning: kp.pt,
                            source: 'Legenda'
                          })
                        }
                        title="Salvar no Anki"
                      >
                        <Plus size={12} /> <b>{kp.expr}</b>: {kp.pt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* VERIFICAÇÃO DE COMPREENSÃO AUDITIVA */}
        <div>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <strong style={{ fontSize: 15 }}>Checagem de Compreensão Auditiva</strong>
            {allAnswered && (
              <span className={`badge ${scorePct >= 75 ? 'b-ok' : 'b-exam'}`}>
                <CheckCircle2 size={13} /> {scoreHits}/{shuffledQuestions.length} ({scorePct}%) ·{' '}
                {!usedTranscript && !usedTranslation ? 'Validado sem texto' : 'Com apoio textual'}
              </span>
            )}
          </div>

          <div className="flat-list">
            {shuffledQuestions.map((q, qi) => {
              const picked = answers[q.id];
              const answered = picked !== undefined;
              return (
                <div key={q.id} className="flat-list-row" style={{ padding: '12px 0' }}>
                  <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 8 }}>
                    {qi + 1}. {q.prompt}
                  </div>
                  <div style={{ display: 'grid', gap: 6 }}>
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
                          style={{ marginTop: 0 }}
                          disabled={answered}
                          onClick={() => handleAnswerQuestion(q.id, oi)}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink-soft)' }}>
                      <b>{picked === q.shuffledAnswer ? 'Correto:' : 'Explicação:'}</b> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
