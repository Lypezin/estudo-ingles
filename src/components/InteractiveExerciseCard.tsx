import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle
} from 'lucide-react';
import type { CefrLevel, ErrorCause } from '../types';
import type { InteractiveExercise } from '../data/exercises/interactiveLab';
import { SKILL_BY_ID } from '../data/skills';

const KIND_LABELS: Record<InteractiveExercise['kind'], string> = {
  true_false: 'Verdadeiro ou Falso',
  multi_select: 'Seleção Múltipla',
  pair_match: 'Associação de Pares',
  order_sequence: 'Ordenação',
  cloze_bank: 'Preenchimento por Banco',
  evidence_highlight: 'Seleção de Evidência'
};

interface Props {
  exercise: InteractiveExercise;
  indexLabel: string;
  onAttemptComplete: (payload: {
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
  onNext: () => void;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    const j = Math.abs(h) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function InteractiveExerciseCard({ exercise, indexLabel, onAttemptComplete, onNext }: Props) {
  const [usedHint, setUsedHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  // Estados específicos por formato
  const [tfPick, setTfPick] = useState<boolean | null>(null);
  const [multiPicks, setMultiPicks] = useState<number[]>([]);
  const [matchLeftSel, setMatchLeftSel] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [orderList, setOrderList] = useState<string[]>([]);
  const [clozeFilled, setClozeFilled] = useState<(string | null)[]>([]);
  const [evidencePick, setEvidencePick] = useState<number | null>(null);

  const shuffledRightPairs = useMemo(() => {
    if (exercise.kind !== 'pair_match') return [];
    return deterministicShuffle(exercise.pairs, `${exercise.id}-right`);
  }, [exercise]);

  const clozeWordBank = useMemo(() => {
    if (exercise.kind !== 'cloze_bank') return [];
    return deterministicShuffle([...exercise.answers, ...exercise.distractors], `${exercise.id}-bank`);
  }, [exercise]);

  useEffect(() => {
    setUsedHint(false);
    setSubmitted(false);
    setWasCorrect(false);
    setStartedAt(Date.now());
    setTfPick(null);
    setMultiPicks([]);
    setMatchLeftSel(null);
    setMatchedMap({});
    setMatchMistakes(0);
    setEvidencePick(null);

    if (exercise.kind === 'order_sequence') {
      let sh = deterministicShuffle(exercise.correctOrder, `${exercise.id}-ord`);
      // Garante que não começa já na ordem exata
      if (sh.every((x, i) => x === exercise.correctOrder[i]) && sh.length > 1) {
        sh = [sh[sh.length - 1], ...sh.slice(0, -1)];
      }
      setOrderList(sh);
    } else {
      setOrderList([]);
    }

    if (exercise.kind === 'cloze_bank') {
      setClozeFilled(exercise.answers.map(() => null));
    } else {
      setClozeFilled([]);
    }
  }, [exercise]);

  const finish = (ok: boolean, pickedText: string, correctText: string, pickedIndex = 0) => {
    setSubmitted(true);
    setWasCorrect(ok);
    const responseSec = Math.max(2, Math.round((Date.now() - startedAt) / 1000));
    onAttemptComplete({
      questionId: exercise.id,
      skillId: exercise.skillId,
      topic: `${KIND_LABELS[exercise.kind]} · ${exercise.topic}`,
      level: exercise.level,
      prompt: exercise.prompt,
      pickedIndex,
      pickedText,
      correctText,
      correct: ok,
      usedHint,
      usedTranslation: false,
      responseSec,
      probableCause: exercise.errorCause,
      explanation: exercise.explanation
    });
  };

  const handleSubmitTrueFalse = (val: boolean) => {
    if (submitted || exercise.kind !== 'true_false') return;
    setTfPick(val);
    const ok = val === exercise.correctBool;
    finish(ok, val ? 'Verdadeiro' : 'Falso', exercise.correctBool ? 'Verdadeiro' : 'Falso', val ? 1 : 0);
  };

  const handleSubmitMulti = () => {
    if (submitted || exercise.kind !== 'multi_select') return;
    const pickedSorted = [...multiPicks].sort((a, b) => a - b);
    const targetSorted = [...exercise.correctIndices].sort((a, b) => a - b);
    const ok =
      pickedSorted.length === targetSorted.length &&
      pickedSorted.every((v, i) => v === targetSorted[i]);
    finish(
      ok,
      pickedSorted.map((i) => exercise.options[i]).join(' | ') || '(nenhuma)',
      targetSorted.map((i) => exercise.options[i]).join(' | ')
    );
  };

  const handlePickPairRight = (rightPairId: string) => {
    if (submitted || exercise.kind !== 'pair_match' || !matchLeftSel) return;
    if (matchLeftSel === rightPairId) {
      const nextMap = { ...matchedMap, [matchLeftSel]: rightPairId };
      setMatchedMap(nextMap);
      setMatchLeftSel(null);
      if (Object.keys(nextMap).length === exercise.pairs.length) {
        const ok = matchMistakes === 0;
        finish(
          ok,
          ok ? 'Todos os pares corretos de primeira' : `Concluído com ${matchMistakes} erro(s) de associação`,
          exercise.pairs.map((p) => `${p.left} = ${p.right}`).join(' · ')
        );
      }
    } else {
      setMatchMistakes((m) => m + 1);
      setMatchLeftSel(null);
    }
  };

  const moveOrderItem = (idx: number, delta: -1 | 1) => {
    if (submitted) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= orderList.length) return;
    const copy = [...orderList];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setOrderList(copy);
  };

  const handleSubmitOrder = () => {
    if (submitted || exercise.kind !== 'order_sequence') return;
    const ok = orderList.every((item, i) => item === exercise.correctOrder[i]);
    finish(ok, orderList.join(' → '), exercise.correctOrder.join(' → '));
  };

  const handleClickBankWord = (word: string) => {
    if (submitted || exercise.kind !== 'cloze_bank') return;
    const emptySlot = clozeFilled.findIndex((x) => x === null);
    if (emptySlot === -1) return;
    const next = [...clozeFilled];
    next[emptySlot] = word;
    setClozeFilled(next);
  };

  const handleClearClozeSlot = (slotIdx: number) => {
    if (submitted) return;
    const next = [...clozeFilled];
    next[slotIdx] = null;
    setClozeFilled(next);
  };

  const handleSubmitCloze = () => {
    if (submitted || exercise.kind !== 'cloze_bank') return;
    const ok = exercise.answers.every((ans, i) => (clozeFilled[i] || '').toLowerCase() === ans.toLowerCase());
    finish(ok, clozeFilled.map((x) => x || '—').join(' / '), exercise.answers.join(' / '));
  };

  const handlePickEvidence = (idx: number) => {
    if (submitted || exercise.kind !== 'evidence_highlight') return;
    setEvidencePick(idx);
    const ok = idx === exercise.correctSentenceIndex;
    finish(ok, exercise.sentences[idx], exercise.sentences[exercise.correctSentenceIndex], idx);
  };

  const skillName = SKILL_BY_ID[exercise.skillId]?.name || exercise.skillId;

  return (
    <div className="card-soft" style={{ background: 'var(--surface)', padding: 20 }}>
      <div className="row-between" style={{ marginBottom: 10 }}>
        <div className="row-gap">
          <span className="badge b-game">
            <Sparkles size={11} /> {KIND_LABELS[exercise.kind]}
          </span>
          <span className="badge b-text">{exercise.level}</span>
          <span className="badge b-neutral">{skillName}</span>
          <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
            {indexLabel}
          </span>
        </div>
        {!submitted && !usedHint && (
          <button className="btn btn-ghost btn-sm" onClick={() => setUsedHint(true)}>
            <HelpCircle size={13} /> Dica
          </button>
        )}
      </div>

      {exercise.passage && (
        <div
          className="card-soft"
          style={{ fontFamily: 'var(--font-mono)', fontSize: 13.5, whiteSpace: 'pre-wrap', marginBottom: 12 }}
        >
          {exercise.passage}
        </div>
      )}

      <div style={{ fontSize: 16.5, fontWeight: 700, marginBottom: 12 }}>{exercise.prompt}</div>

      {usedHint && !submitted && (
        <div className="callout-trap" style={{ margin: '0 0 12px', fontSize: 13.5 }}>
          <b>Dica pedagógica:</b> {exercise.hint}
        </div>
      )}

      {/* 1. VERDADEIRO OU FALSO */}
      {exercise.kind === 'true_false' && (
        <div>
          <div
            className="card-soft"
            style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, borderLeft: '3px solid var(--brand)' }}
          >
            “{exercise.statement}”
          </div>
          <div className="grid-even">
            {[
              { label: 'Verdadeiro', val: true },
              { label: 'Falso', val: false }
            ].map((btn) => {
              let cls = '';
              if (submitted) {
                if (btn.val === exercise.correctBool) cls = 'correct';
                else if (btn.val === tfPick) cls = 'wrong';
              }
              return (
                <button
                  key={btn.label}
                  className={`quiz-opt ${cls}`}
                  style={{ marginTop: 0, textAlign: 'center', fontWeight: 700 }}
                  disabled={submitted}
                  onClick={() => handleSubmitTrueFalse(btn.val)}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. SELEÇÃO MÚLTIPLA */}
      {exercise.kind === 'multi_select' && (
        <div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 8 }}>
            Marque todas as alternativas corretas e clique em Verificar resposta.
          </div>
          <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
            {exercise.options.map((opt, oi) => {
              const checked = multiPicks.includes(oi);
              const isTarget = exercise.correctIndices.includes(oi);
              let cls = '';
              if (submitted) {
                if (isTarget) cls = 'correct';
                else if (checked && !isTarget) cls = 'wrong';
              }
              return (
                <button
                  key={oi}
                  type="button"
                  className={`quiz-opt ${cls}`}
                  style={{
                    marginTop: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    borderColor: !submitted && checked ? 'var(--brand)' : undefined,
                    background: !submitted && checked ? 'var(--brand-soft)' : undefined
                  }}
                  disabled={submitted}
                  onClick={() =>
                    setMultiPicks((prev) =>
                      prev.includes(oi) ? prev.filter((x) => x !== oi) : [...prev, oi]
                    )
                  }
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {checked ? '[✓]' : '[ ]'}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {!submitted && (
            <button
              className="btn btn-primary btn-sm"
              disabled={multiPicks.length === 0}
              onClick={handleSubmitMulti}
            >
              Verificar seleção ({multiPicks.length})
            </button>
          )}
        </div>
      )}

      {/* 3. ASSOCIAÇÃO DE PARES */}
      {exercise.kind === 'pair_match' && (
        <div>
          <div className="row-between" style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 10 }}>
            <span>1) Clique em um termo à esquerda → 2) Clique no significado correspondente à direita.</span>
            <span>
              Pares: <b>{Object.keys(matchedMap).length}/{exercise.pairs.length}</b>
              {matchMistakes > 0 ? ` · Tentativas erradas: ${matchMistakes}` : ''}
            </span>
          </div>
          <div className="grid-even">
            <div style={{ display: 'grid', gap: 8 }}>
              {exercise.pairs.map((p) => {
                const done = !!matchedMap[p.id];
                const active = matchLeftSel === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`quiz-opt ${done ? 'correct' : ''}`}
                    style={{
                      marginTop: 0,
                      fontWeight: 700,
                      borderColor: active ? 'var(--brand)' : undefined,
                      background: active ? 'var(--brand-soft)' : undefined,
                      opacity: done ? 0.65 : 1
                    }}
                    disabled={done || submitted}
                    onClick={() => setMatchLeftSel(p.id)}
                  >
                    {p.left}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {shuffledRightPairs.map((p) => {
                const done = !!matchedMap[p.id];
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`quiz-opt ${done ? 'correct' : ''}`}
                    style={{ marginTop: 0, opacity: done ? 0.65 : 1 }}
                    disabled={done || submitted || !matchLeftSel}
                    onClick={() => handlePickPairRight(p.id)}
                  >
                    {p.right}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. ORDENAÇÃO CRONOLÓGICA / BLOCOS */}
      {exercise.kind === 'order_sequence' && (
        <div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 8 }}>
            Use os botões ↑ e ↓ (acessíveis via teclado) para colocar os itens na ordem correta.
          </div>
          <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
            {orderList.map((item, idx) => {
              const okPos = submitted && item === exercise.correctOrder[idx];
              return (
                <div
                  key={`${item}-${idx}`}
                  className="card-soft row-between"
                  style={{
                    padding: '9px 12px',
                    borderColor: submitted ? (okPos ? 'var(--ok)' : 'var(--err)') : 'var(--border)'
                  }}
                >
                  <div className="row-gap">
                    <span className="badge b-neutral">{idx + 1}º</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{item}</span>
                  </div>
                  {!submitted && (
                    <div className="row-gap" style={{ gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        disabled={idx === 0}
                        onClick={() => moveOrderItem(idx, -1)}
                        aria-label={`Subir item ${idx + 1}`}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        disabled={idx === orderList.length - 1}
                        onClick={() => moveOrderItem(idx, 1)}
                        aria-label={`Descer item ${idx + 1}`}
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {!submitted && (
            <button className="btn btn-primary btn-sm" onClick={handleSubmitOrder}>
              Verificar ordem
            </button>
          )}
        </div>
      )}

      {/* 5. PREENCHIMENTO POR BANCO DE PALAVRAS */}
      {exercise.kind === 'cloze_bank' && (
        <div>
          <div
            className="card-soft"
            style={{ fontSize: 15.5, lineHeight: 1.9, marginBottom: 12, background: 'var(--bg-elevated)' }}
          >
            {exercise.template.split(/(\{\{\d+\}\})/g).map((part, i) => {
              const m = part.match(/^\{\{(\d+)\}\}$/);
              if (!m) return <span key={i}>{part}</span>;
              const slotIdx = Number(m[1]);
              const filled = clozeFilled[slotIdx];
              const isSlotOk =
                submitted && (filled || '').toLowerCase() === (exercise.answers[slotIdx] || '').toLowerCase();
              return (
                <button
                  key={i}
                  type="button"
                  disabled={submitted || !filled}
                  onClick={() => handleClearClozeSlot(slotIdx)}
                  className="chip"
                  style={{
                    margin: '0 4px',
                    padding: '2px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    borderColor: submitted ? (isSlotOk ? 'var(--ok)' : 'var(--err)') : 'var(--brand)',
                    background: filled ? 'var(--surface)' : 'var(--brand-soft)'
                  }}
                  title={filled ? 'Clique para remover da lacuna' : 'Selecione uma palavra do banco abaixo'}
                >
                  {filled || `___ ${slotIdx + 1} ___`}
                </button>
              );
            })}
          </div>

          <div className="row-gap" style={{ marginBottom: 12 }}>
            {clozeWordBank.map((w, wi) => {
              const usedCount = clozeFilled.filter((x) => x === w).length;
              const totalInBank = clozeWordBank.filter((x) => x === w).length;
              const exhausted = usedCount >= totalInBank;
              return (
                <button
                  key={`${w}-${wi}`}
                  type="button"
                  className="btn btn-soft btn-sm"
                  disabled={submitted || exhausted}
                  style={{ opacity: exhausted ? 0.4 : 1 }}
                  onClick={() => handleClickBankWord(w)}
                >
                  {w}
                </button>
              );
            })}
          </div>

          {!submitted && (
            <div className="row-gap">
              <button
                className="btn btn-primary btn-sm"
                disabled={clozeFilled.some((x) => x === null)}
                onClick={handleSubmitCloze}
              >
                Verificar lacunas
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setClozeFilled(exercise.answers.map(() => null))}
              >
                <RotateCcw size={13} /> Limpar
              </button>
            </div>
          )}
        </div>
      )}

      {/* 6. SELEÇÃO DE EVIDÊNCIA NO PARÁGRAFO */}
      {exercise.kind === 'evidence_highlight' && (
        <div style={{ display: 'grid', gap: 8 }}>
          {exercise.sentences.map((sent, si) => {
            let cls = '';
            if (submitted) {
              if (si === exercise.correctSentenceIndex) cls = 'correct';
              else if (si === evidencePick) cls = 'wrong';
            }
            return (
              <button
                key={si}
                type="button"
                className={`quiz-opt ${cls}`}
                style={{ marginTop: 0, lineHeight: 1.55 }}
                disabled={submitted}
                onClick={() => handlePickEvidence(si)}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, marginRight: 8, opacity: 0.7 }}>
                  [{si + 1}]
                </span>
                {sent}
              </button>
            );
          })}
        </div>
      )}

      {/* FEEDBACK FINAL */}
      {submitted && (
        <div className="card-soft" style={{ marginTop: 14, borderColor: wasCorrect ? 'var(--ok)' : 'var(--err)' }}>
          <div className="row-between" style={{ marginBottom: 6 }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: wasCorrect ? 'var(--ok)' : 'var(--err)' }}>
              {wasCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
              {wasCorrect ? 'Excelente! Resposta comprovada.' : 'Registrado no Caderno de Erros para recuperação.'}
            </strong>
            <button className="btn btn-primary btn-sm" onClick={onNext}>
              Próxima atividade <ArrowRight size={14} />
            </button>
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>{exercise.explanation}</p>
        </div>
      )}
    </div>
  );
}
