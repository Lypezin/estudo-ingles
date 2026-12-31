import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  BookOpen,
  GitBranch,
  Layers,
  BookA,
  Dumbbell,
  Film,
  Compass,
  FileText,
  ArrowRight
} from 'lucide-react';
import type { AppState } from '../types';
import { WEEKS } from '../data/curriculum';
import { SKILL_TREE } from '../data/skills';
import { GRADED_READINGS } from '../data/readings';
import { SUBTITLE_SCENES } from '../data/readerLibrary';
import { EXERCISE_BANK } from '../data/exercises/bank';
import { GRAMMAR_COMPARISONS } from '../data/grammarComparisons';

export type SearchJumpTarget =
  | { kind: 'lesson'; week: number }
  | { kind: 'skill'; skillId: string }
  | { kind: 'grammar' }
  | { kind: 'reading'; textId: string }
  | { kind: 'subtitle'; sceneId: string }
  | { kind: 'vocab_anki'; query: string }
  | { kind: 'vocab_dict'; query: string }
  | { kind: 'exercise_skill'; skillId: string }
  | { kind: 'immersion_lib' }
  | { kind: 'session'; sessionId: string };

interface SearchHit {
  id: string;
  group: string;
  title: string;
  sub: string;
  target: SearchJumpTarget;
}

interface Props {
  open: boolean;
  state: AppState;
  onClose: () => void;
  onJump: (target: SearchJumpTarget) => void;
}

export function GlobalSearchModal({ open, state, onClose, onJump }: Props) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLocaleLowerCase('pt-BR');
    if (q.length < 2) return [];
    const out: SearchHit[] = [];

    // 1. Aulas semanais
    for (const w of Object.values(WEEKS)) {
      if (`${w.title} ${w.focus} ${w.guide} semana ${w.w}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `wk-${w.w}`,
          group: 'Aula',
          title: `Semana ${w.w} (${w.tier}) · ${w.title}`,
          sub: w.focus,
          target: { kind: 'lesson', week: w.w }
        });
      }
      if (out.length >= 6) break;
    }

    // 2. Habilidades da árvore
    for (const sk of SKILL_TREE) {
      if (`${sk.name} ${sk.category} ${sk.explanation} ${sk.level}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `sk-${sk.id}`,
          group: 'Habilidade',
          title: `${sk.level} · ${sk.name}`,
          sub: sk.explanation,
          target: { kind: 'skill', skillId: sk.id }
        });
      }
    }

    // 3. Comparações gramaticais
    for (const c of GRAMMAR_COMPARISONS) {
      if (`${c.title} ${c.keyRule} ${c.brazilianTrap}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `cmp-${c.id}`,
          group: 'Gramática',
          title: `${c.level} · ${c.title}`,
          sub: c.keyRule,
          target: { kind: 'grammar' }
        });
      }
    }

    // 4. Textos do Leitor
    for (const r of GRADED_READINGS) {
      if (`${r.title} ${r.theme} ${r.category} ${r.keywords.join(' ')}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `rd-${r.id}`,
          group: 'Texto',
          title: `${r.level} · ${r.title}`,
          sub: `${r.category} — ${r.theme}`,
          target: { kind: 'reading', textId: r.id }
        });
      }
    }

    // 5. Cenas de legenda
    for (const sc of SUBTITLE_SCENES) {
      if (`${sc.title} ${sc.genre} ${sc.level}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `sub-${sc.id}`,
          group: 'Legenda',
          title: `${sc.level} · ${sc.title}`,
          sub: `${sc.genre} · ${sc.lines.length} falas`,
          target: { kind: 'subtitle', sceneId: sc.id }
        });
      }
    }

    // 6. Cartões Anki
    let cardCount = 0;
    for (const c of state.cards) {
      if (`${c.term} ${c.meaning} ${c.context} ${c.deck}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `card-${c.id}`,
          group: 'Anki',
          title: c.term,
          sub: `${c.meaning} · ${c.deck}`,
          target: { kind: 'vocab_anki', query: c.term }
        });
        cardCount++;
        if (cardCount >= 6) break;
      }
    }

    // 7. Dicionário Pessoal
    let lexCount = 0;
    for (const entry of Object.values(state.lexicon || {})) {
      if (`${entry.word} ${entry.meaning}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `lex-${entry.word}`,
          group: 'Dicionário',
          title: entry.display,
          sub: entry.meaning || `Status: ${entry.status}`,
          target: { kind: 'vocab_dict', query: entry.display }
        });
        lexCount++;
        if (lexCount >= 5) break;
      }
    }

    // 8. Exercícios
    let exCount = 0;
    for (const ex of EXERCISE_BANK) {
      if (`${ex.topic} ${ex.prompt}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `ex-${ex.id}`,
          group: 'Exercício',
          title: `${ex.level} · ${ex.topic}`,
          sub: ex.prompt.slice(0, 95),
          target: { kind: 'exercise_skill', skillId: ex.skillId }
        });
        exCount++;
        if (exCount >= 4) break;
      }
    }

    // 9. Registros de Minha Imersão
    for (const im of state.immersionLog || []) {
      if (`${im.title} ${im.notes || ''}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `imm-${im.id}`,
          group: 'Imersão',
          title: im.title,
          sub: `${im.category} · ${im.level} · ${im.minutesLogged} min`,
          target: { kind: 'immersion_lib' }
        });
      }
    }

    // 10. Anotações de sessões
    for (const [sid, note] of Object.entries(state.notes || {})) {
      if (note && note.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `note-${sid}`,
          group: 'Anotação',
          title: `Sessão ${sid}`,
          sub: note.slice(0, 95),
          target: { kind: 'session', sessionId: sid }
        });
      }
    }

    return out.slice(0, 32);
  }, [query, state]);

  if (!open) return null;

  const iconFor = (group: string) => {
    switch (group) {
      case 'Aula': return BookOpen;
      case 'Habilidade': return GitBranch;
      case 'Anki': return Layers;
      case 'Dicionário': return BookA;
      case 'Exercício': return Dumbbell;
      case 'Legenda': return Film;
      case 'Imersão': return Compass;
      default: return FileText;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" role="dialog" aria-modal="true" aria-label="Busca Global" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <Search size={17} color="var(--brand)" />
            <h2 style={{ fontSize: 20 }}>Busca Global</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar busca">
            <X size={16} />
          </button>
        </div>

        <input
          ref={inputRef}
          type="search"
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busque aulas, gramática (ex: unless), textos, palavras, cartões, cenas, jogos ou notas..."
          style={{ marginBottom: 12 }}
        />

        {query.trim().length < 2 ? (
          <div className="card-soft" style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
            Digite ao menos 2 letras para pesquisar em todos os módulos simultaneamente. Atalho de teclado: <code>Ctrl+K</code>.
          </div>
        ) : hits.length === 0 ? (
          <div className="card-soft" style={{ fontSize: 13.5, color: 'var(--ink-muted)', textAlign: 'center', padding: 20 }}>
            Nenhum resultado encontrado para “{query}”.
          </div>
        ) : (
          <div className="search-results-scroll">
            {hits.map((h) => {
              const Icon = iconFor(h.group);
              return (
                <button
                  key={h.id}
                  className="search-hit-btn"
                  onClick={() => {
                    onJump(h.target);
                    onClose();
                  }}
                >
                  <div className="row-gap" style={{ minWidth: 0, flex: 1 }}>
                    <span className="badge b-neutral" style={{ flexShrink: 0 }}>
                      <Icon size={11} /> {h.group}
                    </span>
                    <div style={{ minWidth: 0, textAlign: 'left' }}>
                      <div style={{ fontWeight: 700, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.title}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.sub}
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={14} color="var(--ink-muted)" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
