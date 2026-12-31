import { useMemo, useState } from 'react';
import { Film, Tv, Gamepad2, BookOpen, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import {
  LEVEL_SUMMARIES,
  MEDIA_CATALOG,
  MOVIE_GOLDEN_RULES,
  MOVIE_STUDY_PHASES,
  type CefrLevel,
  type MediaKind
} from '../data/immersionGuide';

interface Props {
  initialLevel?: CefrLevel;
  onStartSubtitleTrainer?: (level: CefrLevel) => void;
}

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const KINDS: ('Tudo' | MediaKind)[] = ['Tudo', 'Filme', 'Série', 'Jogo', 'YouTube & Leitura'];

function kindIcon(kind: MediaKind) {
  if (kind === 'Filme') return Film;
  if (kind === 'Série') return Tv;
  if (kind === 'Jogo') return Gamepad2;
  return BookOpen;
}

export function ImmersionGuide({ initialLevel = 'A1', onStartSubtitleTrainer }: Props) {
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel>(initialLevel);
  const [selectedKind, setSelectedKind] = useState<'Tudo' | MediaKind>('Tudo');

  const items = useMemo(
    () =>
      MEDIA_CATALOG.filter(
        (m) => m.level === selectedLevel && (selectedKind === 'Tudo' || m.kind === selectedKind)
      ),
    [selectedLevel, selectedKind]
  );

  const meta = LEVEL_SUMMARIES[selectedLevel];

  return (
    <div>
      {/* SELETOR DE NÍVEL + RESUMO DO ESTÁGIO */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>FILTRAR POR SEU NÍVEL ATUAL</span>
            <h2 style={{ fontSize: 22, marginTop: 2 }}>{meta.label}</h2>
          </div>
          {onStartSubtitleTrainer && (
            <button className="btn btn-primary btn-sm" onClick={() => onStartSubtitleTrainer(selectedLevel)}>
              <Film size={14} /> Treinar cenas {selectedLevel} no Simulador
            </button>
          )}
        </div>

        <div className="row-gap" style={{ marginBottom: 14 }}>
          {LEVELS.map((lv) => (
            <button
              key={lv}
              className={`chip ${selectedLevel === lv ? 'active' : ''}`}
              onClick={() => setSelectedLevel(lv)}
            >
              Nível {lv}
            </button>
          ))}
        </div>

        <div className="grid-3-resp" style={{ marginBottom: 14 }}>
          <div className="card-soft">
            <div className="kpi-label">Estratégia de legenda</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{meta.subtitleMode}</div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Ritmo esperado</div>
            <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--brand)', marginTop: 4 }}>
              {meta.targetWpm}
            </div>
          </div>
          <div className="card-soft">
            <div className="kpi-label">Foco principal</div>
            <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 4 }}>{meta.focus}</div>
          </div>
        </div>

        <div className="row-gap" style={{ marginBottom: 16 }}>
          {KINDS.map((k) => (
            <button
              key={k}
              className={`btn btn-sm ${selectedKind === k ? 'btn-accent' : 'btn-soft'}`}
              onClick={() => setSelectedKind(k)}
            >
              {k}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="card-soft" style={{ textAlign: 'center', padding: 28 }}>
            <p style={{ color: 'var(--ink-soft)', marginBottom: 10 }}>
              Nenhuma recomendação cadastrada em “{selectedKind}” para o nível {selectedLevel}.
            </p>
            <button className="btn btn-soft btn-sm" onClick={() => setSelectedKind('Tudo')}>
              Ver todos os formatos de {selectedLevel}
            </button>
          </div>
        ) : (
          <div className="grid-even">
            {items.map((item) => {
              const Icon = kindIcon(item.kind);
              return (
                <article key={item.id} className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--surface)' }}>
                  <div className="row-between">
                    <span className={`badge ${item.kind === 'Jogo' ? 'b-game' : item.kind === 'Filme' || item.kind === 'Série' ? 'b-movie' : 'b-text'}`}>
                      <Icon size={12} /> {item.kind}
                    </span>
                    <div className="row-gap" style={{ gap: 5 }}>
                      <span className="badge b-neutral">{item.accent}</span>
                      <span className="badge b-neutral">{item.wpm}</span>
                    </div>
                  </div>

                  <div>
                    <h3 style={{ fontSize: 17.5 }}>{item.title}</h3>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{item.genre}</div>
                  </div>

                  <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', flex: 1 }}>{item.whyItWorks}</p>

                  <div style={{ paddingTop: 10, borderTop: '1px dashed var(--border-strong)', fontSize: 13, color: 'var(--brand-ink)' }}>
                    <b>Como assistir / usar:</b> {item.subtitleTip}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* MÉTODO: COMO ESTUDAR INGLÊS COM FILMES E SÉRIES */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>MÉTODO PRÁTICO DE IMERSÃO</span>
            <h2 style={{ fontSize: 22, marginTop: 2 }}>Como estudar inglês assistindo a filmes e séries</h2>
          </div>
          <Compass size={20} color="var(--brand)" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14, marginBottom: 18 }} className="method-grid">
          {MOVIE_STUDY_PHASES.map((ph, idx) => (
            <div key={idx} className="card-soft" style={{ background: 'var(--surface)' }}>
              <span className="badge b-text" style={{ marginBottom: 8 }}>{ph.phase}</span>
              <h3 style={{ fontSize: 16.5, marginBottom: 10 }}>{ph.title}</h3>
              <ol style={{ paddingLeft: 18, margin: 0, display: 'grid', gap: 7, fontSize: 13.5, color: 'var(--ink-soft)' }}>
                {ph.steps.map((st, si) => (
                  <li key={si}>{st}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <div className="card-soft">
          <div className="row-gap" style={{ marginBottom: 10 }}>
            <Sparkles size={15} color="var(--brand)" />
            <strong style={{ fontSize: 14.5 }}>4 regras de ouro para não transformar lazer em obrigação</strong>
          </div>
          <div className="grid-even">
            {MOVIE_GOLDEN_RULES.map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <CheckCircle2 size={15} color="var(--ok)" style={{ flexShrink: 0, marginTop: 3 }} />
                <div>
                  <strong style={{ fontSize: 13.5 }}>{r.title}</strong>
                  <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
