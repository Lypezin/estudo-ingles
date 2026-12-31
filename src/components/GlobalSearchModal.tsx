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
import type { AppState, LexiconStatus } from '../types';

const LEX_STATUS_PT: Record<LexiconStatus, string> = {
  unknown: 'Desconhecida',
  encountered: 'Encontrada',
  learning: 'Em aprendizado',
  familiar: 'Familiar',
  consolidated: 'Consolidada',
  needs_review: 'Precisa revisar',
  ignored: 'Ignorada'
};
import { WEEKS } from '../data/curriculum';
import { SKILL_TREE } from '../data/skills';
import { GRADED_READINGS } from '../data/readings';
import { SUBTITLE_SCENES } from '../data/readerLibrary';
import { EXERCISE_BANK } from '../data/exercises/bank';
import { GRAMMAR_COMPARISONS } from '../data/grammarComparisons';
import { STORY_CAMPAIGN } from '../data/storyCampaign';
import { TECH_DATA_TRACK } from '../data/techDataTrack';
import { CURATED_DECODED_SENTENCES } from '../data/sentenceDecoder';
import { GAME_LAB_SCENARIOS } from '../data/gameLab';
import { LISTENING_ACTIVITIES } from '../data/listeningLab';
import { NO_TRANSLATION_DRILLS } from '../data/noTranslationDrills';
import { CONFUSABLE_CLUSTERS, POLYSEMY_ENTRIES, WORD_FAMILIES } from '../data/lexicalExplorer';

export type SearchJumpTarget =
  | { kind: 'lesson'; week: number }
  | { kind: 'skill'; skillId: string }
  | { kind: 'grammar' }
  | { kind: 'decoder'; sentence: string }
  | { kind: 'tech' }
  | { kind: 'gamelab' }
  | { kind: 'notranslation' }
  | { kind: 'listening' }
  | { kind: 'story'; chapterId: string }
  | { kind: 'reading'; textId: string }
  | { kind: 'subtitle'; sceneId: string }
  | { kind: 'vocab_anki'; query: string }
  | { kind: 'vocab_dict'; query: string }
  | { kind: 'vocab_explorer'; query: string }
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

    // 2. Habilidades da árvore (máx 4 por grupo para não sufocar Anki/Dicionário/Imersão)
    let skCount = 0;
    for (const sk of SKILL_TREE) {
      if (`${sk.name} ${sk.category} ${sk.explanation} ${sk.level}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `sk-${sk.id}`,
          group: 'Habilidade',
          title: `${sk.level} · ${sk.name}`,
          sub: sk.explanation,
          target: { kind: 'skill', skillId: sk.id }
        });
        skCount++;
        if (skCount >= 4) break;
      }
    }

    // 3. Comparações gramaticais
    let cmpCount = 0;
    for (const c of GRAMMAR_COMPARISONS) {
      if (`${c.title} ${c.keyRule} ${c.brazilianTrap}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `cmp-${c.id}`,
          group: 'Gramática',
          title: `${c.level} · ${c.title}`,
          sub: c.keyRule,
          target: { kind: 'grammar' }
        });
        cmpCount++;
        if (cmpCount >= 4) break;
      }
    }

    // 4. Textos do Leitor
    let rdCount = 0;
    for (const r of GRADED_READINGS) {
      if (`${r.title} ${r.theme} ${r.category} ${r.keywords.join(' ')}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `rd-${r.id}`,
          group: 'Texto',
          title: `${r.level} · ${r.title}`,
          sub: `${r.category} — ${r.theme}`,
          target: { kind: 'reading', textId: r.id }
        });
        rdCount++;
        if (rdCount >= 4) break;
      }
    }

    // 5. Cenas de legenda
    let subCount = 0;
    for (const sc of SUBTITLE_SCENES) {
      if (`${sc.title} ${sc.genre} ${sc.level}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `sub-${sc.id}`,
          group: 'Legenda',
          title: `${sc.level} · ${sc.title}`,
          sub: `${sc.genre} · ${sc.lines.length} falas`,
          target: { kind: 'subtitle', sceneId: sc.id }
        });
        subCount++;
        if (subCount >= 4) break;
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
        if (cardCount >= 5) break;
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
          sub: entry.meaning || `Status: ${LEX_STATUS_PT[entry.status] || entry.status}`,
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
    let immCount = 0;
    for (const im of state.immersionLog || []) {
      if (`${im.title} ${im.notes || ''}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `imm-${im.id}`,
          group: 'Imersão',
          title: im.title,
          sub: `${im.category} · ${im.level} · ${im.minutesLogged} min`,
          target: { kind: 'immersion_lib' }
        });
        immCount++;
        if (immCount >= 4) break;
      }
    }

    // 10. História Contínua (12 capítulos)
    let storyCount = 0;
    for (const ch of STORY_CAMPAIGN) {
      if (`${ch.title} ${ch.summaryPt} ${ch.level} capitulo ${ch.chapterNum}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `st-${ch.id}`,
          group: 'História',
          title: `Cap. ${ch.chapterNum} (${ch.level}) · ${ch.title}`,
          sub: ch.summaryPt,
          target: { kind: 'story', chapterId: ch.id }
        });
        storyCount++;
        if (storyCount >= 3) break;
      }
    }

    // 11. Trilha Tech & Dados
    let techCount = 0;
    for (const mod of TECH_DATA_TRACK) {
      if (`${mod.title} ${mod.area} ${mod.goalPt} ${mod.excerptEn}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `tech-${mod.id}`,
          group: 'Tech & Dados',
          title: `${mod.level} · ${mod.title}`,
          sub: `${mod.area} — ${mod.goalPt}`,
          target: { kind: 'tech' }
        });
        techCount++;
        if (techCount >= 3) break;
      }
    }

    // 12. Decodificador de Frases
    let decCount = 0;
    for (const dec of CURATED_DECODED_SENTENCES) {
      if (`${dec.sentence} ${dec.naturalPt} ${dec.grammarPattern}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `dec-${dec.id}`,
          group: 'Decodificador',
          title: `${dec.level} · ${dec.grammarPattern}`,
          sub: dec.sentence.slice(0, 95),
          target: { kind: 'decoder', sentence: dec.sentence }
        });
        decCount++;
        if (decCount >= 3) break;
      }
    }

    // 13. Laboratório de Jogos & RPG
    let gameCount = 0;
    for (const g of GAME_LAB_SCENARIOS) {
      if (`${g.title} ${g.kind} ${g.gameText} ${g.question}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `gl-${g.id}`,
          group: 'Jogos RPG',
          title: `${g.level} · ${g.title}`,
          sub: `${g.kind} — ${g.question.slice(0, 80)}`,
          target: { kind: 'gamelab' }
        });
        gameCount++;
        if (gameCount >= 3) break;
      }
    }

    // 13b. Laboratório Auditivo (Escuta) e Treino Sem Tradução
    let lstCount = 0;
    for (const act of LISTENING_ACTIVITIES) {
      if (`${act.title} ${act.category} ${act.speakerNotePt} ${act.transcriptEn}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `lst-${act.id}`,
          group: 'Escuta',
          title: `${act.level} · ${act.title}`,
          sub: `${act.category} — ${act.speakerNotePt}`,
          target: { kind: 'listening' }
        });
        lstCount++;
        if (lstCount >= 3) break;
      }
    }
    let ntCount = 0;
    for (const d of NO_TRANSLATION_DRILLS) {
      if (`${d.topic} ${d.contextEn} ${d.promptEn}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `nt-${d.id}`,
          group: 'Sem Tradução',
          title: `${d.level} · ${d.topic}`,
          sub: d.contextEn.slice(0, 88),
          target: { kind: 'notranslation' }
        });
        ntCount++;
        if (ntCount >= 3) break;
      }
    }

    // 14. Explorador Lexical (Sentidos, Famílias e Confundíveis)
    let expCount = 0;
    for (const p of POLYSEMY_ENTRIES) {
      if (`${p.word} ${p.senses.map((s) => s.meaningPt).join(' ')}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `exp-p-${p.word}`,
          group: 'Explorador',
          title: `${p.word} (${p.senses.length} sentidos)`,
          sub: p.senses.map((s) => s.meaningPt).slice(0, 3).join(' · '),
          target: { kind: 'vocab_explorer', query: p.word }
        });
        expCount++;
        if (expCount >= 3) break;
      }
    }
    for (const fam of WORD_FAMILIES) {
      if (expCount >= 5) break;
      if (`${fam.baseWord} ${fam.coreMeaningPt} ${fam.members.map((m) => m.word).join(' ')}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `exp-f-${fam.id}`,
          group: 'Explorador',
          title: `Família: ${fam.baseWord}`,
          sub: `${fam.coreMeaningPt} (${fam.members.map((m) => m.word).slice(0, 4).join(', ')})`,
          target: { kind: 'vocab_explorer', query: fam.baseWord }
        });
        expCount++;
      }
    }
    for (const cl of CONFUSABLE_CLUSTERS) {
      if (expCount >= 7) break;
      if (`${cl.title} ${cl.tipPt} ${cl.items.map((i) => i.word).join(' ')}`.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `exp-c-${cl.id}`,
          group: 'Explorador',
          title: cl.title,
          sub: cl.tipPt.slice(0, 95),
          target: { kind: 'vocab_explorer', query: cl.items[0]?.word || '' }
        });
        expCount++;
      }
    }

    // 15. Anotações de sessões
    let noteCount = 0;
    for (const [sid, note] of Object.entries(state.notes || {})) {
      if (note && note.toLocaleLowerCase('pt-BR').includes(q)) {
        out.push({
          id: `note-${sid}`,
          group: 'Anotação',
          title: `Sessão ${sid}`,
          sub: note.slice(0, 95),
          target: { kind: 'session', sessionId: sid }
        });
        noteCount++;
        if (noteCount >= 4) break;
      }
    }

    return out.slice(0, 42);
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
