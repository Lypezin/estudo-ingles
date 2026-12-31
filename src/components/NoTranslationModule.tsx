import { useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Languages, RotateCcw, Volume2 } from 'lucide-react';
import type { CefrLevel, ErrorCause } from '../types';
import {
  NO_TRANSLATION_DRILLS,
  type NoTranslationDrill,
  type NoTranslationKind
} from '../data/noTranslationDrills';
import { shuffleOptionsWithAnswer, speakEnglish } from '../lib/utils';

interface Props {
  currentLevel?: CefrLevel;
  currentSessionId: string;
  audioRate?: number;
  audioVoiceName?: string;
  onRecordAttempt: (p: {
    questionId: string;
    skillId: string;
    topic: string;
    level: CefrLevel;
    sessionId?: string;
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
}

const KIND_LABELS: Record<'ALL' | NoTranslationKind, string> = {
  ALL: 'Todos os 5 modos',
  sentence_action: 'Frase → Ação',
  sentence_consequence: 'Frase → Consequência',
  en_definition: 'Definição em EN',
  dialogue_intention: 'Diálogo → Intenção',
  en_summary: 'Paráfrase / Síntese EN'
};

export function NoTranslationModule({
  currentSessionId,
  audioRate = 0.94,
  audioVoiceName = '',
  onRecordAttempt
}: Props) {
  const [kindFilter, setKindFilter] = useState<'ALL' | NoTranslationKind>('ALL');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  // Seção 6: separa estado visual (showPtSupport) do histórico permanente da tentativa (everUsedPtSupport)
  const [showPtSupport, setShowPtSupport] = useState(false);
  const [everUsedPtSupport, setEverUsedPtSupport] = useState(false);
  const [stats, setStats] = useState({
    withoutPtOk: 0,
    withoutPtTotal: 0,
    withPtOk: 0,
    withPtTotal: 0
  });
  const startRef = useRef<number>(Date.now());

  const pool = useMemo(
    () =>
      NO_TRANSLATION_DRILLS.filter((d) => {
        if (kindFilter !== 'ALL' && d.kind !== kindFilter) return false;
        if (levelFilter !== 'ALL' && d.level !== levelFilter) return false;
        return true;
      }),
    [kindFilter, levelFilter]
  );

  const active: NoTranslationDrill | null = pool[idx % Math.max(1, pool.length)] || null;

  const shuffled = useMemo(() => {
    if (!active) return null;
    return shuffleOptionsWithAnswer(active.optionsEn, active.correctIndex, `${active.id}-${idx}`);
  }, [active, idx]);

  const handlePick = (optIdx: number) => {
    if (!active || !shuffled || picked !== null) return;
    setPicked(optIdx);
    const correct = optIdx === shuffled.correctIndex;
    const elapsedSec = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));

    const usedPtInAttempt = everUsedPtSupport || showPtSupport;
    setStats((prev) =>
      usedPtInAttempt
        ? { ...prev, withPtOk: prev.withPtOk + (correct ? 1 : 0), withPtTotal: prev.withPtTotal + 1 }
        : { ...prev, withoutPtOk: prev.withoutPtOk + (correct ? 1 : 0), withoutPtTotal: prev.withoutPtTotal + 1 }
    );

    onRecordAttempt({
      questionId: `nt-q-${active.id}`,
      skillId: active.skillId,
      topic: `Sem Tradução · ${active.topic}`,
      level: active.level,
      sessionId: currentSessionId,
      prompt: `${active.contextEn}\n${active.promptEn}`,
      pickedIndex: shuffled.originalOrder[optIdx],
      pickedText: shuffled.options[optIdx],
      correctText: shuffled.options[shuffled.correctIndex],
      correct,
      usedHint: false,
      usedTranslation: usedPtInAttempt,
      responseSec: elapsedSec,
      probableCause: active.errorCause,
      explanation: `${active.explanationEn} (${active.explanationPt})`
    });
  };

  const goNext = () => {
    setPicked(null);
    setShowPtSupport(false);
    setEverUsedPtSupport(false);
    startRef.current = Date.now();
    setIdx((i) => (i + 1) % Math.max(1, pool.length));
  };

  const noPtPct = stats.withoutPtTotal ? Math.round((stats.withoutPtOk / stats.withoutPtTotal) * 100) : null;
  const withPtPct = stats.withPtTotal ? Math.round((stats.withPtOk / stats.withPtTotal) * 100) : null;

  return (
    <div className="card">
      <div className="row-between" style={{ marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--rule)' }}>
        <div>
          <h2 style={{ fontSize: 21 }}>Treino de Compreensão sem Tradução ({NO_TRANSLATION_DRILLS.length} exercícios)</h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
            Interprete a frase, ação ou intenção diretamente em inglês. O apoio em português só aparece se você pedir — e a precisão sem PT é medida separadamente.
          </p>
        </div>
        <div className="row-gap">
          <span className="badge b-ok" title="Acertos sem abrir apoio em português">
            <Languages size={13} /> Sem PT: {stats.withoutPtOk}/{stats.withoutPtTotal}
            {noPtPct !== null ? ` (${noPtPct}%)` : ''}
          </span>
          <span className="badge b-neutral">
            Com PT: {stats.withPtOk}/{stats.withPtTotal}
            {withPtPct !== null ? ` (${withPtPct}%)` : ''}
          </span>
        </div>
      </div>

      {/* FILTROS */}
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div className="row-gap">
          {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lv) => (
            <button
              key={lv}
              className={`chip ${levelFilter === lv ? 'active' : ''}`}
              onClick={() => {
                setLevelFilter(lv);
                setIdx(0);
                setPicked(null);
                setShowPtSupport(false);
                setEverUsedPtSupport(false);
                startRef.current = Date.now();
              }}
            >
              {lv === 'ALL' ? 'Todos' : lv}
            </button>
          ))}
        </div>

        <select
          className="select"
          style={{ width: 'auto', padding: '5px 10px', fontSize: 13 }}
          value={kindFilter}
          onChange={(e) => {
            setKindFilter(e.target.value as 'ALL' | NoTranslationKind);
            setIdx(0);
            setPicked(null);
            setShowPtSupport(false);
            setEverUsedPtSupport(false);
            startRef.current = Date.now();
          }}
          aria-label="Filtrar tipo de exercício sem tradução"
        >
          {(Object.keys(KIND_LABELS) as ('ALL' | NoTranslationKind)[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      {active && shuffled ? (
        <div className="card-soft" style={{ background: 'var(--surface)', padding: 20 }}>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div className="row-gap">
              <span className="badge b-text">{active.level}</span>
              <span className="badge b-neutral">{KIND_LABELS[active.kind]}</span>
              <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                {(idx % pool.length) + 1} / {pool.length}
              </span>
            </div>
            <div className="row-gap">
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => speakEnglish(active.contextEn, audioRate, audioVoiceName)}
                title="Ouvir contexto em inglês"
              >
                <Volume2 size={13} /> Ouvir EN
              </button>
              <button
                className={`btn btn-sm ${showPtSupport ? 'btn-accent' : 'btn-soft'}`}
                onClick={() => {
                  setShowPtSupport((v) => {
                    const next = !v;
                    if (next) setEverUsedPtSupport(true);
                    return next;
                  });
                }}
              >
                {showPtSupport ? <><EyeOff size={13} /> Ocultar apoio PT</> : <><Eye size={13} /> Apoio PT (opcional)</>}
              </button>
            </div>
          </div>

          <div
            className="card-soft"
            style={{ fontSize: 16, lineHeight: 1.6, whiteSpace: 'pre-wrap', marginBottom: 12, fontWeight: 500 }}
          >
            {active.contextEn}
          </div>

          <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 6 }}>{active.promptEn}</div>
          {showPtSupport ? (
            <div style={{ fontSize: 13, color: 'var(--gold)', marginBottom: 10 }}>
              Apoio PT: {active.promptPtOptional}
            </div>
          ) : everUsedPtSupport ? (
            <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginBottom: 8 }}>
              Apoio PT consultado nesta questão (será contabilizada como tentativa com apoio).
            </div>
          ) : null}

          <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
            {shuffled.options.map((opt, oi) => {
              let cls = '';
              if (picked !== null) {
                if (oi === shuffled.correctIndex) cls = 'correct';
                else if (oi === picked) cls = 'wrong';
              }
              return (
                <button
                  key={oi}
                  className={`quiz-opt ${cls}`}
                  style={{ marginTop: 0 }}
                  disabled={picked !== null}
                  onClick={() => handlePick(oi)}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="card-soft" style={{ marginTop: 14 }}>
              <div className="row-between" style={{ marginBottom: 6 }}>
                <strong
                  style={{
                    color: picked === shuffled.correctIndex ? 'var(--ok)' : 'var(--err)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <CheckCircle2 size={15} />
                  {picked === shuffled.correctIndex
                    ? everUsedPtSupport
                      ? 'Correto (com apoio PT)'
                      : 'Correto — compreensão direta sem tradução!'
                    : 'Registrado no Caderno de Erros'}
                </strong>
                <button className="btn btn-primary btn-sm" onClick={goNext}>
                  Próximo <ArrowRight size={14} />
                </button>
              </div>
              <p style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{active.explanationEn}</p>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{active.explanationPt}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="card-soft" style={{ textAlign: 'center', padding: 24, color: 'var(--ink-muted)' }}>
          Nenhum exercício encontrado nesse filtro.
          <div style={{ marginTop: 10 }}>
            <button
              className="btn btn-soft btn-sm"
              onClick={() => {
                setKindFilter('ALL');
                setLevelFilter('ALL');
                setIdx(0);
              }}
            >
              <RotateCcw size={13} /> Limpar filtros
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
