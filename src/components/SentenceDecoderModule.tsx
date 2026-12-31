import { useEffect, useMemo, useState } from 'react';
import {
  Crosshair,
  Layers,
  Plus,
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import type { CefrLevel, DeckName, ErrorCause, SRSCard } from '../types';
import {
  analyzeCustomSentence,
  CURATED_DECODED_SENTENCES,
  GAME_RADAR_DRILLS,
  type SemanticChunk
} from '../data/sentenceDecoder';
import { shuffleOptionsWithAnswer, speakEnglish } from '../lib/utils';

interface Props {
  audioRate: number;
  audioVoiceName: string;
  initialCustomSentence?: string;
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
    notes?: string;
    source: SRSCard['source'];
  }) => void;
}

const CHUNK_COLORS: Record<SemanticChunk['category'], { bg: string; border: string }> = {
  subject: { bg: 'var(--blue-soft)', border: 'var(--blue)' },
  action: { bg: 'var(--brand-soft)', border: 'var(--brand)' },
  object: { bg: 'var(--bg-elevated)', border: 'var(--border-strong)' },
  time_limit: { bg: 'var(--gold-soft)', border: 'var(--gold)' },
  condition: { bg: 'var(--gold-soft)', border: 'var(--gold)' },
  exception: { bg: 'var(--err-soft)', border: 'var(--err)' },
  contrast: { bg: 'var(--err-soft)', border: 'var(--err)' },
  purpose: { bg: 'var(--ok-soft)', border: 'var(--ok)' },
  modifier: { bg: 'var(--bg-elevated)', border: 'var(--border)' }
};

export function SentenceDecoderModule({
  audioRate,
  audioVoiceName,
  initialCustomSentence = '',
  onRecordAttempt,
  onAddCard
}: Props) {
  const [mode, setMode] = useState<'curated' | 'radar' | 'custom'>(
    initialCustomSentence ? 'custom' : 'curated'
  );
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [selectedId, setSelectedId] = useState<string>(CURATED_DECODED_SENTENCES[1].id);
  const [showNaturalPt, setShowNaturalPt] = useState(false);

  // Radar drills
  const [radarAnswers, setRadarAnswers] = useState<Record<string, number>>({});

  // Custom sentence analyzer
  const [customText, setCustomText] = useState<string>(
    initialCustomSentence || 'You must deliver the supplies before sunset unless the bridge is closed.'
  );

  useEffect(() => {
    if (initialCustomSentence) {
      setMode('custom');
      setCustomText(initialCustomSentence);
    }
  }, [initialCustomSentence]);

  const visibleCurated = useMemo(
    () =>
      levelFilter === 'ALL'
        ? CURATED_DECODED_SENTENCES
        : CURATED_DECODED_SENTENCES.filter((s) => s.level === levelFilter),
    [levelFilter]
  );

  const activeCurated =
    visibleCurated.find((s) => s.id === selectedId) || visibleCurated[0] || CURATED_DECODED_SENTENCES[0];

  const customAnalysis = useMemo(() => analyzeCustomSentence(customText), [customText]);

  return (
    <div>
      <div className="card" style={{ padding: 16 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>
              DECODIFICAÇÃO POR BLOCOS SEMÂNTICOS · SEÇÕES 12 &amp; 25
            </span>
            <h2 style={{ fontSize: 22, marginTop: 2 }}>Decodificador de Frases &amp; Radar de Jogos</h2>
          </div>
          <div className="row-gap">
            <button
              className={`btn btn-sm ${mode === 'curated' ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => setMode('curated')}
            >
              <Layers size={14} /> Frases Curadas ({CURATED_DECODED_SENTENCES.length})
            </button>
            <button
              className={`btn btn-sm ${mode === 'radar' ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => setMode('radar')}
            >
              <Crosshair size={14} /> Radar de Jogos ({GAME_RADAR_DRILLS.length})
            </button>
            <button
              className={`btn btn-sm ${mode === 'custom' ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => setMode('custom')}
            >
              <Sparkles size={14} /> Analisar Minha Frase
            </button>
          </div>
        </div>
        <p style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
          Aprenda a localizar quem age, qual é a ação, prazo, condição e exceção em blocos inteiros — sem traduzir palavra por palavra.
        </p>
      </div>

      {/* ==================== 1. FRASES CURADAS EM BLOCOS ==================== */}
      {mode === 'curated' && (
        <div className="card">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <div className="row-gap">
              {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lv) => (
                <button
                  key={lv}
                  className={`chip ${levelFilter === lv ? 'active' : ''}`}
                  onClick={() => setLevelFilter(lv)}
                >
                  {lv === 'ALL' ? 'Todos' : lv}
                </button>
              ))}
            </div>
            <button
              className="btn btn-soft btn-sm"
              onClick={() => speakEnglish(activeCurated.sentence, audioRate, audioVoiceName)}
            >
              <Volume2 size={14} /> Ouvir frase
            </button>
          </div>

          <div className="row-gap" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
            {visibleCurated.map((item, idx) => (
              <button
                key={item.id}
                className={`chip ${activeCurated.id === item.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedId(item.id);
                  setShowNaturalPt(false);
                }}
              >
                {item.level} · #{idx + 1} ({item.sourceKind})
              </button>
            ))}
          </div>

          <div
            className="card-soft"
            style={{ background: 'var(--surface)', padding: 18, marginBottom: 14 }}
          >
            <div className="row-between" style={{ marginBottom: 10 }}>
              <div className="row-gap">
                <span className="badge b-text">{activeCurated.level}</span>
                <span className="badge b-game">{activeCurated.sourceKind}</span>
                <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{activeCurated.grammarPattern}</span>
              </div>
              <button
                className="btn btn-soft btn-sm"
                onClick={() =>
                  onAddCard({
                    deck: activeCurated.sourceKind === 'Jogo' ? 'Jogos, RPG & Interfaces' : 'Alta Frequência B1→C1',
                    term: activeCurated.chunks[1]?.text || activeCurated.sentence.slice(0, 36),
                    context: activeCurated.sentence,
                    meaning: activeCurated.naturalPt,
                    notes: activeCurated.grammarPattern,
                    source: activeCurated.sourceKind === 'Jogo' ? 'Jogo' : 'Texto'
                  })
                }
              >
                <Plus size={13} /> Salvar no Anki
              </button>
            </div>

            <div style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.5, marginBottom: 14 }}>
              “{activeCurated.sentence}”
            </div>

            {/* BLOCOS SEMÂNTICOS COLORIDOS COM TRADUÇÃO POR BLOCO */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              {activeCurated.chunks.map((ch, i) => {
                const pal = CHUNK_COLORS[ch.category];
                return (
                  <div
                    key={i}
                    style={{
                      background: pal.bg,
                      border: `1px solid ${pal.border}`,
                      borderRadius: 'var(--radius-sm)',
                      padding: '8px 11px',
                      minWidth: 140,
                      flex: '1 1 160px'
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13.5 }}>
                      {ch.text}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-muted)', marginTop: 3 }}>
                      {ch.role}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {ch.ptGloss}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="callout-trap" style={{ margin: '0 0 12px', fontSize: 13.5 }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <AlertTriangle size={13} /> Armadilha de leitura:
              </strong>{' '}
              {activeCurated.trapNote}
            </div>

            {activeCurated.radar && (
              <div className="card-soft" style={{ marginBottom: 12 }}>
                <div className="kpi-label" style={{ marginBottom: 6 }}>MAPA DO RADAR (DETALHES ESSENCIAIS)</div>
                <div className="grid-even" style={{ fontSize: 13 }}>
                  <div><b>Ação:</b> {activeCurated.radar.action}</div>
                  <div><b>Alvo:</b> {activeCurated.radar.target}</div>
                  {activeCurated.radar.quantity && <div><b>Quantidade:</b> {activeCurated.radar.quantity}</div>}
                  {activeCurated.radar.conditionOrDeadline && <div><b>Prazo/Condição:</b> {activeCurated.radar.conditionOrDeadline}</div>}
                  {activeCurated.radar.exception && <div style={{ color: 'var(--err)' }}><b>Exceção:</b> {activeCurated.radar.exception}</div>}
                  {activeCurated.radar.consequence && <div><b>Consequência:</b> {activeCurated.radar.consequence}</div>}
                </div>
              </div>
            )}

            <div className="row-between">
              <button className="btn btn-soft btn-sm" onClick={() => setShowNaturalPt((v) => !v)}>
                {showNaturalPt ? 'Ocultar tradução natural' : 'Revelar tradução natural completa'}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setCustomText(activeCurated.sentence);
                  setMode('custom');
                }}
              >
                Abrir no Analisador Livre
              </button>
            </div>

            {showNaturalPt && (
              <div className="card-soft" style={{ marginTop: 10, fontSize: 14, color: 'var(--ink-soft)' }}>
                <b>Tradução natural:</b> {activeCurated.naturalPt}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 2. RADAR DE INTERPRETAÇÃO DE JOGOS ==================== */}
      {mode === 'radar' && (
        <div style={{ display: 'grid', gap: 14 }}>
          {GAME_RADAR_DRILLS.map((drill) => {
            const sh = shuffleOptionsWithAnswer(drill.options, drill.correctIndex, drill.id);
            const picked = radarAnswers[drill.id];
            const answered = picked !== undefined;
            return (
              <article key={drill.id} className="card" style={{ marginBottom: 0 }}>
                <div className="row-between" style={{ marginBottom: 8 }}>
                  <div className="row-gap">
                    <span className="badge b-game">Alvo do Radar: {drill.askField}</span>
                    <span className="badge b-neutral">{drill.level}</span>
                    <strong style={{ fontSize: 16 }}>{drill.title}</strong>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setCustomText(drill.gameText);
                      setMode('custom');
                    }}
                  >
                    Decodificar frase
                  </button>
                </div>

                <div
                  className="card-soft"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 13.5, background: 'var(--surface)', marginBottom: 10 }}
                >
                  {drill.gameText}
                </div>

                <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 8 }}>{drill.prompt}</div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {sh.options.map((opt, oi) => {
                    let cls = '';
                    if (answered) {
                      if (oi === sh.correctIndex) cls = 'correct';
                      else if (oi === picked) cls = 'wrong';
                    }
                    return (
                      <button
                        key={oi}
                        className={`quiz-opt ${cls}`}
                        style={{ marginTop: 0 }}
                        disabled={answered}
                        onClick={() => {
                          setRadarAnswers((prev) => ({ ...prev, [drill.id]: oi }));
                          onRecordAttempt({
                            questionId: `radar-${drill.id}`,
                            skillId: drill.skillId,
                            topic: `Radar · ${drill.askField}`,
                            level: drill.level,
                            prompt: drill.prompt,
                            pickedIndex: sh.originalOrder[oi],
                            pickedText: opt,
                            correctText: sh.options[sh.correctIndex],
                            correct: oi === sh.correctIndex,
                            usedHint: false,
                            usedTranslation: false,
                            responseSec: 18,
                            probableCause: drill.errorCause,
                            explanation: drill.explanation
                          });
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    className="card-soft"
                    style={{
                      marginTop: 10,
                      fontSize: 13.5,
                      borderColor: picked === sh.correctIndex ? 'var(--ok)' : 'var(--err)'
                    }}
                  >
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: picked === sh.correctIndex ? 'var(--ok)' : 'var(--err)' }}>
                      {picked === sh.correctIndex ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                      {picked === sh.correctIndex ? 'Detalhe identificado!' : 'Salvo no Caderno de Erros:'}
                    </strong>{' '}
                    {drill.explanation}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ==================== 3. ANALISADOR LIVRE TRANSPARENTE ==================== */}
      {mode === 'custom' && (
        <div className="card">
          <div className="field">
            <label>Cole qualquer frase em inglês (de jogo, filme, documentação ou livro)</label>
            <textarea
              className="textarea"
              rows={3}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Ex: You don't have to clear the dungeon, unless the portal closes before midnight."
            />
          </div>

          <div className="row-gap" style={{ marginBottom: 14 }}>
            <button
              className="btn btn-soft btn-sm"
              onClick={() => speakEnglish(customText, audioRate, audioVoiceName)}
              disabled={!customText.trim()}
            >
              <Volume2 size={14} /> Ouvir frase
            </button>
            <button
              className="btn btn-soft btn-sm"
              disabled={!customText.trim()}
              onClick={() =>
                onAddCard({
                  deck: 'Minhas Minerações',
                  term: customAnalysis.signals[0]?.token || customText.trim().slice(0, 42),
                  context: customText.trim(),
                  meaning: customAnalysis.signals[0]?.explanation || 'Frase salva pelo Decodificador',
                  source: 'Mineração'
                })
              }
            >
              <Plus size={14} /> Enviar para Anki
            </button>
          </div>

          {customAnalysis.clauses.length > 0 && (
            <div className="card-soft" style={{ marginBottom: 12 }}>
              <div className="kpi-label" style={{ marginBottom: 8 }}>SEGMENTAÇÃO EM BLOCOS DE LEITURA</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {customAnalysis.clauses.map((cl, i) => (
                  <span
                    key={i}
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '6px 10px',
                      fontSize: 14,
                      fontWeight: 600
                    }}
                  >
                    <small style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', marginRight: 6 }}>
                      [{i + 1}]
                    </small>
                    {cl}
                  </span>
                ))}
              </div>
            </div>
          )}

          {customAnalysis.signals.length > 0 && (
            <div className="card-soft" style={{ marginBottom: 12 }}>
              <div className="kpi-label" style={{ marginBottom: 8 }}>MARCADORES DE CONTROLE DETECTADOS</div>
              <div style={{ display: 'grid', gap: 8 }}>
                {customAnalysis.signals.map((sig, i) => (
                  <div key={i} className="row-between" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 11px' }}>
                    <div>
                      <span className="badge b-exam" style={{ marginRight: 8 }}>{sig.category}</span>
                      <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 14 }}>{sig.token}</strong>
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{sig.explanation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{customAnalysis.honestNote}</div>
        </div>
      )}
    </div>
  );
}
