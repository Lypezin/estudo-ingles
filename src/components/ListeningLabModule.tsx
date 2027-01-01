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
  ActiveTimeSegment,
  AppState,
  AudioPlaybackState,
  CefrLevel,
  DeckName,
  ErrorCause,
  ListeningEvidenceClassification,
  ListeningHistoryEntry,
  SRSCard
} from '../types';
import { LISTENING_ACTIVITIES, type ListeningActivity } from '../data/listeningLab';
import { shuffleOptionsWithAnswer } from '../lib/utils';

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

const AUDIO_STATE_LABELS: Record<AudioPlaybackState, { label: string; cls: string }> = {
  not_started: { label: 'Áudio não iniciado', cls: 'b-neutral' },
  started: { label: 'Reprodução iniciada', cls: 'b-game' },
  partial: { label: 'Reprodução parcial', cls: 'b-game' },
  completed: { label: 'Áudio concluído', cls: 'b-ok' },
  failed: { label: 'Falha de áudio', cls: 'b-exam' }
};

export function classifyListeningEvidence(params: {
  audioState: AudioPlaybackState;
  everUsedTranscript: boolean;
  everUsedTranslation: boolean;
  isRepeat: boolean;
}): { classification: ListeningEvidenceClassification; independentListening: boolean } {
  const { audioState, everUsedTranscript, everUsedTranslation, isRepeat } = params;
  if (audioState === 'failed') {
    return { classification: 'audio_failed', independentListening: false };
  }
  if (audioState === 'not_started') {
    return { classification: 'no_audio', independentListening: false };
  }
  if (audioState === 'started' || audioState === 'partial') {
    return { classification: 'partial_audio', independentListening: false };
  }
  if (everUsedTranscript || everUsedTranslation) {
    return { classification: 'assisted', independentListening: false };
  }
  if (isRepeat) {
    return { classification: 'repeat', independentListening: false };
  }
  return { classification: 'independent', independentListening: true };
}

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

  // Estado real de reprodução auditiva (Seção 4)
  const [audioState, setAudioState] = useState<AudioPlaybackState>('not_started');
  const [audioProgressPct, setAudioProgressPct] = useState<number>(0);
  const [audioPlayedSec, setAudioPlayedSec] = useState<number>(0);

  // Flags sticky permanentes durante a tentativa (voltar à Passada 1 NÃO limpa apoio já aberto!)
  const [everUsedTranscript, setEverUsedTranscript] = useState(false);
  const [everUsedTranslation, setEverUsedTranslation] = useState(false);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [completedClassification, setCompletedClassification] = useState<ListeningEvidenceClassification | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [localAudioUrl, setLocalAudioUrl] = useState<string>('');
  const [localAudioName, setLocalAudioName] = useState<string>('');

  const recordedRef = useRef(false);
  const stoppedManuallyRef = useRef(false);
  const utteranceSeqRef = useRef(0);
  const qStartRef = useRef<number>(Date.now());
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const activeSegmentsRef = useRef<ActiveTimeSegment[]>([]);
  const openSegStartRef = useRef<string | null>(null);
  const synthStartMsRef = useRef<number>(0);
  const synthTickRef = useRef<number | null>(null);

  const visibleActivities = useMemo(
    () =>
      levelFilter === 'ALL'
        ? LISTENING_ACTIVITIES
        : LISTENING_ACTIVITIES.filter((a) => a.level === levelFilter),
    [levelFilter]
  );

  const active: ListeningActivity =
    visibleActivities[activityIdx % Math.max(1, visibleActivities.length)] || LISTENING_ACTIVITIES[0];

  const isRepeatActivity = useMemo(
    () => (state.listeningHistory || []).some((h) => h.activityId === active.id),
    [state.listeningHistory, active.id]
  );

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
    const assisted = list.filter((x) => !x.independentListening && x.evidenceClassification !== 'no_audio');
    const noAudio = list.filter((x) => x.evidenceClassification === 'no_audio');
    const avgIndep = independent.length
      ? Math.round(independent.reduce((s, x) => s + (x.comprehensionPct || 0), 0) / independent.length)
      : null;
    return {
      total: list.length,
      independentCount: independent.length,
      assistedCount: assisted.length,
      noAudioCount: noAudio.length,
      avgIndep
    };
  }, [state.listeningHistory]);

  const closeActiveSegment = () => {
    if (!openSegStartRef.current) return;
    const endedAt = new Date().toISOString();
    const sMs = new Date(openSegStartRef.current).getTime();
    const eMs = new Date(endedAt).getTime();
    if (Number.isFinite(sMs) && Number.isFinite(eMs) && eMs > sMs) {
      activeSegmentsRef.current = [...activeSegmentsRef.current, { startedAt: openSegStartRef.current, endedAt }];
    }
    openSegStartRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (synthTickRef.current) window.clearInterval(synthTickRef.current);
      window.speechSynthesis?.cancel();
      if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
    };
  }, [localAudioUrl]);

  // Cronômetro real por segmentos ativos (pausa em aba oculta; nunca grava mínimo artificial!)
  useEffect(() => {
    if (!timerActive || recordedRef.current) {
      closeActiveSegment();
      return;
    }
    if (typeof document === 'undefined' || document.visibilityState === 'visible') {
      if (!openSegStartRef.current) openSegStartRef.current = new Date().toISOString();
    }
    const onVis = () => {
      if (document.visibilityState === 'hidden') closeActiveSegment();
      else if (!openSegStartRef.current) openSegStartRef.current = new Date().toISOString();
    };
    document.addEventListener('visibilitychange', onVis);
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      if (!openSegStartRef.current) openSegStartRef.current = new Date().toISOString();
      setElapsedSec((s) => Math.min(3600, s + 1));
    }, 1000);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      closeActiveSegment();
    };
  }, [timerActive]);

  const resetActivityState = (nextRate?: number) => {
    utteranceSeqRef.current++;
    if (synthTickRef.current) window.clearInterval(synthTickRef.current);
    stoppedManuallyRef.current = true;
    window.speechSynthesis?.cancel();
    if (audioElRef.current) {
      audioElRef.current.pause();
      try {
        audioElRef.current.currentTime = 0;
      } catch {
        // ignore if media not yet loaded
      }
    }
    if (localAudioUrl) {
      URL.revokeObjectURL(localAudioUrl);
      setLocalAudioUrl('');
      setLocalAudioName('');
    }
    openSegStartRef.current = null;
    activeSegmentsRef.current = [];
    setIsSpeaking(false);
    setPassMode(1);
    setAudioState('not_started');
    setAudioProgressPct(0);
    setAudioPlayedSec(0);
    setEverUsedTranscript(false);
    setEverUsedTranslation(false);
    setAnswers({});
    setCompletedClassification(null);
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
    // Sticky: uma vez exibido o texto ou tradução nesta tentativa, nunca volta a ser "sem apoio"!
    if (next >= 2) setEverUsedTranscript(true);
    if (next >= 3) setEverUsedTranslation(true);
  };

  const playSynthetic = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setAudioState('failed');
      onNotify('Síntese de voz indisponível neste navegador. Carregue um arquivo de áudio local para validar escuta.');
      return;
    }

    if (synthTickRef.current) window.clearInterval(synthTickRef.current);
    const seq = ++utteranceSeqRef.current;
    stoppedManuallyRef.current = false;
    window.speechSynthesis.cancel();

    const utt = new SpeechSynthesisUtterance(active.transcriptEn);
    utt.lang = 'en-US';
    utt.rate = rate;
    if (state.settings.audioVoiceName) {
      const voice = window.speechSynthesis.getVoices().find((v) => v.name === state.settings.audioVoiceName);
      if (voice) utt.voice = voice;
    }

    const wordsCount = Math.max(1, active.transcriptEn.trim().split(/\s+/).length);
    const estTotalMs = Math.max(1500, Math.round((wordsCount / (2.5 * rate)) * 1000));

    utt.onstart = () => {
      if (seq !== utteranceSeqRef.current) return;
      synthStartMsRef.current = Date.now();
      setIsSpeaking(true);
      setTimerActive(true);
      setAudioState((prev) => (prev === 'completed' ? 'completed' : 'started'));
    };

    utt.onboundary = (ev) => {
      if (seq !== utteranceSeqRef.current) return;
      if (typeof ev.charIndex === 'number' && active.transcriptEn.length > 0) {
        const pct = Math.min(99, Math.round((ev.charIndex / active.transcriptEn.length) * 100));
        setAudioProgressPct((prev) => Math.max(prev, pct));
        setAudioState((prev) => (prev === 'completed' ? 'completed' : pct > 5 ? 'partial' : 'started'));
      }
    };

    utt.onend = () => {
      if (seq !== utteranceSeqRef.current) return;
      if (synthTickRef.current) window.clearInterval(synthTickRef.current);
      setIsSpeaking(false);
      const playedSec = Math.max(1, Math.round((Date.now() - (synthStartMsRef.current || Date.now())) / 1000));
      setAudioPlayedSec((prev) => prev + playedSec);
      if (!stoppedManuallyRef.current) {
        setAudioState('completed');
        setAudioProgressPct(100);
      } else {
        setAudioState((prev) => (prev === 'completed' ? 'completed' : 'partial'));
      }
    };

    utt.onerror = () => {
      if (seq !== utteranceSeqRef.current) return;
      if (synthTickRef.current) window.clearInterval(synthTickRef.current);
      setIsSpeaking(false);
      if (!stoppedManuallyRef.current) {
        setAudioState((prev) => (prev === 'completed' ? 'completed' : 'failed'));
      }
    };

    setIsSpeaking(true);
    setTimerActive(true);
    synthStartMsRef.current = Date.now();
    setAudioState((prev) => (prev === 'completed' ? 'completed' : 'started'));
    window.speechSynthesis.speak(utt);

    // Fallback para navegadores que não disparam onboundary durante fala sintética
    synthTickRef.current = window.setInterval(() => {
      if (!window.speechSynthesis.speaking) {
        if (synthTickRef.current) window.clearInterval(synthTickRef.current);
        return;
      }
      const elapsedMs = Date.now() - synthStartMsRef.current;
      const estPct = Math.min(95, Math.round((elapsedMs / estTotalMs) * 100));
      setAudioProgressPct((prev) => Math.max(prev, estPct));
      if (estPct >= 10) {
        setAudioState((prev) => (prev === 'completed' ? 'completed' : 'partial'));
      }
    }, 350);
  };

  const stopSynthetic = () => {
    utteranceSeqRef.current++;
    stoppedManuallyRef.current = true;
    if (synthTickRef.current) window.clearInterval(synthTickRef.current);
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    const playedSec = synthStartMsRef.current ? Math.round((Date.now() - synthStartMsRef.current) / 1000) : 0;
    if (playedSec > 0) setAudioPlayedSec((prev) => prev + playedSec);
    setAudioState((prev) => (prev === 'completed' ? 'completed' : prev === 'not_started' ? 'not_started' : 'partial'));
  };

  const handleUploadLocalAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
    const url = URL.createObjectURL(file);
    setLocalAudioUrl(url);
    setLocalAudioName(file.name);
    setAudioState('not_started');
    setAudioProgressPct(0);
    e.target.value = '';
    onNotify(`Áudio local "${file.name}" carregado (processado 100% no dispositivo).`);
  };

  const handleLocalAudioPlay = () => {
    setTimerActive(true);
    setAudioState((prev) => (prev === 'completed' ? 'completed' : 'started'));
  };

  const handleLocalAudioTimeUpdate = () => {
    const el = audioElRef.current;
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
    const pct = Math.min(100, Math.round((el.currentTime / el.duration) * 100));
    setAudioProgressPct((prev) => Math.max(prev, pct));
    setAudioPlayedSec((prev) => Math.max(prev, Math.round(el.currentTime)));
    if (pct >= 90) {
      setAudioState('completed');
    } else if (pct > 5) {
      setAudioState((prev) => (prev === 'completed' ? 'completed' : 'partial'));
    }
  };

  const handleLocalAudioEnded = () => {
    setAudioProgressPct(100);
    setAudioState('completed');
  };

  const handleLocalAudioError = () => {
    setAudioState('failed');
  };

  const liveEvidence = classifyListeningEvidence({
    audioState,
    everUsedTranscript,
    everUsedTranslation,
    isRepeat: isRepeatActivity
  });

  const handleAnswerQuestion = (qId: string, pickedIdx: number) => {
    if (answers[qId] !== undefined) return;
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
      usedHint: everUsedTranscript || audioState !== 'completed',
      usedTranslation: everUsedTranslation,
      responseSec,
      probableCause: q.errorCause,
      explanation: q.explanation
    });

    // Quando todas as questões forem respondidas, registra sessão com estado real do áudio e segmentos exatos (sem mínimo artificial!)
    if (Object.keys(nextAnswers).length === shuffledQuestions.length && !recordedRef.current) {
      recordedRef.current = true;
      closeActiveSegment();
      setTimerActive(false);
      const segs = [...activeSegmentsRef.current];
      const total = shuffledQuestions.length;
      const hits = shuffledQuestions.filter((item) => nextAnswers[item.id] === item.shuffledAnswer).length;
      const pct = Math.round((hits / total) * 100);
      const { classification, independentListening } = classifyListeningEvidence({
        audioState,
        everUsedTranscript,
        everUsedTranslation,
        isRepeat: isRepeatActivity
      });
      setCompletedClassification(classification);

      onRecordListening({
        activityId: active.id,
        title: active.title,
        level: active.level,
        passNumber: passMode,
        elapsedSec,
        activeSegments: segs.length ? segs : undefined,
        comprehensionPct: pct,
        independentListening,
        usedTranscript: everUsedTranscript,
        usedTranslation: everUsedTranslation,
        audioState,
        audioProgressPct,
        audioPlayedSec,
        isRepeat: isRepeatActivity,
        evidenceClassification: classification,
        lookupsCount: 0,
        audioSource: localAudioUrl ? 'local_file' : 'synthetic'
      });
    }
  };

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === shuffledQuestions.length;
  const scoreHits = shuffledQuestions.filter((q) => answers[q.id] === q.shuffledAnswer).length;
  const scorePct = shuffledQuestions.length ? Math.round((scoreHits / shuffledQuestions.length) * 100) : 0;

  const displayedClassification = completedClassification ?? liveEvidence.classification;
  const evidenceBadgeText =
    displayedClassification === 'independent'
      ? 'Escuta independente validada'
      : displayedClassification === 'no_audio'
        ? 'Sem áudio reproduzido'
        : displayedClassification === 'partial_audio'
          ? `Áudio parcial (${audioProgressPct}%)`
          : displayedClassification === 'audio_failed'
            ? 'Falha de áudio'
            : displayedClassification === 'repeat'
              ? 'Repetição conhecida'
              : 'Com apoio textual';

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 22 }}>Laboratório de Compreensão Auditiva ({LISTENING_ACTIVITIES.length} atividades A1→C1)</h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
            Reproduza o áudio até o fim sem abrir transcrição ou tradução para registrar <b>escuta independente</b>. Questões respondidas sem áudio nunca contam como evidência auditiva independente.
          </p>
        </div>
        <div className="row-gap">
          <span className="badge b-ok" title="Atividades concluídas após áudio completo, sem transcrição, sem tradução e inéditas">
            <Headphones size={13} /> Independentes: {listeningStats.independentCount}
            {listeningStats.avgIndep !== null ? ` (${listeningStats.avgIndep}%)` : ''}
          </span>
          <span className="badge b-neutral">Com apoio/parcial: {listeningStats.assistedCount}</span>
          {listeningStats.noAudioCount > 0 && (
            <span className="badge b-exam">Sem áudio: {listeningStats.noAudioCount}</span>
          )}
        </div>
      </div>

      {/* AVISO TRANSPARENTE DE VOZ SINTÉTICA + OPÇÃO DE ÁUDIO LOCAL */}
      <div className="card-soft" style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 320px' }}>
          <AlertCircle size={15} color="var(--brand)" style={{ flexShrink: 0 }} />
          <span>
            <b>Transparência de áudio:</b> as atividades integradas usam <b>voz sintética do navegador</b> (Web Speech API, 100% offline/gratuita). Para exposição a vozes humanas reais, carregue um arquivo de áudio seu ao lado.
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

        {/* CONTROLES DE PASSADA + ESTADO REAL DO ÁUDIO */}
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
              Tempo ativo: <b style={{ fontFamily: 'var(--font-mono)' }}>{Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}</b>
            </span>
            <span className={`badge ${AUDIO_STATE_LABELS[audioState].cls}`}>
              {AUDIO_STATE_LABELS[audioState].label}
              {audioProgressPct > 0 && audioState !== 'completed' ? ` (${audioProgressPct}%)` : ''}
            </span>
            {isRepeatActivity && <span className="badge b-game">Repetição</span>}
            {(everUsedTranscript || everUsedTranslation) && (
              <span className="badge b-neutral">
                {everUsedTranslation ? 'Com apoio PT' : 'Com transcrição EN'}
              </span>
            )}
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
                Áudio local carregado: <b>{localAudioName}</b> ({audioProgressPct}%)
              </div>
              <audio
                ref={audioElRef}
                controls
                src={localAudioUrl}
                onPlay={handleLocalAudioPlay}
                onTimeUpdate={handleLocalAudioTimeUpdate}
                onEnded={handleLocalAudioEnded}
                onError={handleLocalAudioError}
                style={{ width: '100%' }}
              />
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
              <span className={`badge ${displayedClassification === 'independent' && scorePct >= 75 ? 'b-ok' : 'b-exam'}`}>
                <CheckCircle2 size={13} /> {scoreHits}/{shuffledQuestions.length} ({scorePct}%) · {evidenceBadgeText}
              </span>
            )}
          </div>

          {audioState === 'not_started' && !allAnswered && (
            <div style={{ fontSize: 12.5, color: 'var(--gold)', marginBottom: 10 }}>
              Clique em <b>Ouvir trecho</b> (ou reproduza um áudio local) antes de responder para que a sessão conte como evidência auditiva independente.
            </div>
          )}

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
