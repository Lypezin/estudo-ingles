import type { CefrLevel, DeckName, SRSCard } from '../../types';
import { EXTRA_VOCAB_PACKS } from './extraPacks';

export interface VocabPack {
  id: string;
  name: string;
  level: CefrLevel;
  description: string;
  cards: SRSCard[];
}

interface RawPackCard {
  id: string;
  deck: DeckName;
  term: string;
  context: string;
  meaning: string;
  altMeanings?: string[];
  partOfSpeech: string;
  notes?: string;
  tags: string[];
  level: CefrLevel;
  source: SRSCard['source'];
}

const RAW_TECH_CARDS: RawPackCard[] = [
  {
    id: 'pack-tech-1',
    deck: 'Tecnologia & Programação',
    term: 'deprecated',
    context: 'This API endpoint is deprecated and will be removed in v5.',
    meaning: 'Obsoleto / descontinuado (ainda funciona, mas deve ser evitado).',
    partOfSpeech: 'adjective',
    tags: ['tech', 'docs', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-2',
    deck: 'Tecnologia & Programação',
    term: 'bottleneck',
    context: 'Unindexed queries became the main performance bottleneck.',
    meaning: 'Gargalo (ponto mais lento que trava o desempenho do sistema).',
    partOfSpeech: 'noun',
    tags: ['tech', 'performance', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-3',
    deck: 'Tecnologia & Programação',
    term: 'idempotent',
    context: 'Payment webhooks should be idempotent to handle network retries safely.',
    meaning: 'Idempotente (repetir a mesma operação produz o mesmo resultado sem duplicar efeitos).',
    partOfSpeech: 'adjective',
    tags: ['tech', 'backend', 'c1'],
    level: 'C1',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-4',
    deck: 'Tecnologia & Programação',
    term: 'rollback',
    context: 'We triggered an immediate rollback after error rates spiked.',
    meaning: 'Reversão para a versão estável anterior.',
    partOfSpeech: 'noun',
    tags: ['tech', 'devops', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-5',
    deck: 'Tecnologia & Programação',
    term: 'workaround',
    context: 'Clearing local cache is a temporary workaround until the patch ships.',
    meaning: 'Solução de contorno temporária (enquanto a correção definitiva não sai).',
    partOfSpeech: 'noun',
    tags: ['tech', 'bugs', 'b1'],
    level: 'B1',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-6',
    deck: 'Tecnologia & Programação',
    term: 'race condition',
    context: 'Rapid clicks caused a race condition where stale translations overwrote new ones.',
    meaning: 'Condição de corrida (bug causado pela ordem imprevisível de eventos assíncronos).',
    partOfSpeech: 'noun',
    tags: ['tech', 'async', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-7',
    deck: 'Tecnologia & Programação',
    term: 'stale',
    context: 'Invalidate stale entries whenever the underlying schema changes.',
    meaning: 'Desatualizado / velho (dados em cache que já não refletem o estado atual).',
    partOfSpeech: 'adjective',
    tags: ['tech', 'cache', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-8',
    deck: 'Tecnologia & Programação',
    term: 'overhead',
    context: 'Adding extra middleware introduces negligible latency overhead.',
    meaning: 'Sobrecarga / custo computacional adicional de um mecanismo.',
    partOfSpeech: 'noun',
    tags: ['tech', 'architecture', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-9',
    deck: 'Tecnologia & Programação',
    term: 'breaking change',
    context: 'Major releases may introduce breaking changes that require code updates.',
    meaning: 'Alteração incompatível (quebra código ou configurações da versão anterior).',
    partOfSpeech: 'noun',
    tags: ['tech', 'semver', 'b1'],
    level: 'B1',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-10',
    deck: 'Tecnologia & Programação',
    term: 'graceful degradation',
    context: 'Offline translation caching ensures graceful degradation when APIs fail.',
    meaning: 'Degradação controlada (o app continua útil mesmo quando um recurso falha).',
    partOfSpeech: 'noun',
    tags: ['tech', 'resilience', 'c1'],
    level: 'C1',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-11',
    deck: 'Tecnologia & Programação',
    term: 'fallback',
    context: 'Use the embedded glossary as a fallback whenever the device is offline.',
    meaning: 'Alternativa de reserva / plano B automático.',
    partOfSpeech: 'noun',
    tags: ['tech', 'resilience', 'b1'],
    level: 'B1',
    source: 'Tecnologia'
  },
  {
    id: 'pack-tech-12',
    deck: 'Tecnologia & Programação',
    term: 'reproducible',
    context: 'Locking dependency versions keeps builds deterministic and reproducible.',
    meaning: 'Reproduzível (gera o mesmo resultado de forma consistente em qualquer máquina).',
    partOfSpeech: 'adjective',
    tags: ['tech', 'builds', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  }
];

/**
 * Cartões multi-sentidos: cada cartão ensina UM sentido distinto em seu contexto próprio,
 * evitando misturar significados incompatíveis no mesmo cartão (Seção 15).
 */
const RAW_MULTISENSE_CARDS: RawPackCard[] = [
  {
    id: 'pack-ms-run-1',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'run (executar código)',
    context: 'Run the test suite before pushing your commit to main.',
    meaning: 'Executar / rodar (um programa, script, comando ou teste).',
    altMeanings: ['executar', 'rodar'],
    partOfSpeech: 'verb',
    notes: 'Sentido técnico — distinto de correr ou administrar.',
    tags: ['multi-sentido', 'run', 'a2'],
    level: 'A2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-ms-run-2',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'run (administrar)',
    context: 'Two brothers run the weapon shop near the harbor.',
    meaning: 'Administrar / gerir (uma empresa, loja, servidor ou projeto).',
    partOfSpeech: 'verb',
    notes: 'Run + organização/negócio = gerenciar.',
    tags: ['multi-sentido', 'run', 'b1'],
    level: 'B1',
    source: 'Jogo'
  },
  {
    id: 'pack-ms-run-3',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'run (funcionar / durar)',
    context: 'The seasonal event runs until Sunday at midnight.',
    meaning: 'Ficar ativo / durar / ocorrer durante um período.',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'run', 'b1'],
    level: 'B1',
    source: 'Jogo'
  },
  {
    id: 'pack-ms-charge-1',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'charge (carregar ataque / energia)',
    context: 'Hold the button to charge a heavy plasma strike.',
    meaning: 'Carregar energia ou preparar um golpe forte.',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'charge', 'a2'],
    level: 'A2',
    source: 'Jogo'
  },
  {
    id: 'pack-ms-charge-2',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'charge (cobrar preço)',
    context: 'The merchant charges fifty gold coins to repair heavy armor.',
    meaning: 'Cobrar (um valor ou taxa por algo).',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'charge', 'b1'],
    level: 'B1',
    source: 'Jogo'
  },
  {
    id: 'pack-ms-charge-3',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'in charge of',
    context: 'Who is in charge of the night watch tonight?',
    meaning: 'Responsável por / no comando de.',
    partOfSpeech: 'phrase',
    tags: ['multi-sentido', 'charge', 'b1'],
    level: 'B1',
    source: 'Legenda'
  },
  {
    id: 'pack-ms-draw-1',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'draw (sacar arma / carta)',
    context: 'Draw two cards whenever an enemy triggers a trap.',
    meaning: 'Sacar (espada/arma) ou comprar/puxar carta do baralho.',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'draw', 'b1'],
    level: 'B1',
    source: 'Jogo'
  },
  {
    id: 'pack-ms-draw-2',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'draw (atrair atenção / inimigos)',
    context: 'Firing loud rifles will draw nearby patrols to your position.',
    meaning: 'Atrair (atenção, inimigos ou interesse).',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'draw', 'b2'],
    level: 'B2',
    source: 'Jogo'
  },
  {
    id: 'pack-ms-clear-1',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'clear (limpar área / fase)',
    context: 'Clear the northern outpost to unlock fast travel.',
    meaning: 'Limpar / derrotar todos os inimigos de uma área ou fase.',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'clear', 'a2'],
    level: 'A2',
    source: 'Jogo'
  },
  {
    id: 'pack-ms-clear-2',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'clear (inocentar / autorizar)',
    context: 'Flight logs cleared the accountant of all suspicion.',
    meaning: 'Inocentar alguém / liberar autorização.',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'clear', 'b2'],
    level: 'B2',
    source: 'Legenda'
  },
  {
    id: 'pack-ms-state-1',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'state (afirmar / declarar)',
    context: 'The changelog clearly states that legacy saves remain compatible.',
    meaning: 'Declarar / afirmar formalmente em texto ou documentação.',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'state', 'b2'],
    level: 'B2',
    source: 'Tecnologia'
  },
  {
    id: 'pack-ms-drop-1',
    deck: 'Multi-Sentidos & Phrasal Verbs',
    term: 'drop (soltar saque / lançar)',
    context: 'Elite bosses drop rare blueprints when defeated on hard mode.',
    meaning: 'Soltar item/recompensa (em jogos) ou lançar algo de surpresa (trailer/álbum).',
    partOfSpeech: 'verb',
    tags: ['multi-sentido', 'drop', 'a2'],
    level: 'A2',
    source: 'Jogo'
  }
];

const RAW_UK_MEDIA_CARDS: RawPackCard[] = [
  {
    id: 'pack-uk-1',
    deck: 'Filmes & Legendas EN',
    term: 'reckon',
    context: "I reckon we'll make it before the gates close.",
    meaning: 'Achar / estimar / acreditar (muito comum no inglês britânico e australiano).',
    partOfSpeech: 'verb',
    tags: ['uk', 'legendas', 'b2'],
    level: 'B2',
    source: 'Legenda'
  },
  {
    id: 'pack-uk-2',
    deck: 'Filmes & Legendas EN',
    term: 'knackered',
    context: "I'm completely knackered after that twelve-hour shift.",
    meaning: 'Absolutamente exausto / acabado (UK).',
    partOfSpeech: 'adjective',
    tags: ['uk', 'giria', 'c1'],
    level: 'C1',
    source: 'Legenda'
  },
  {
    id: 'pack-uk-3',
    deck: 'Filmes & Legendas EN',
    term: 'gutted',
    context: 'Fans were gutted when the sequel was canceled.',
    meaning: 'Arrasado / profundamente decepcionado (UK).',
    partOfSpeech: 'adjective',
    tags: ['uk', 'giria', 'c1'],
    level: 'C1',
    source: 'Legenda'
  },
  {
    id: 'pack-uk-4',
    deck: 'Filmes & Legendas EN',
    term: 'dodgy',
    context: 'That shortcut across the swamp looks a bit dodgy, mate.',
    meaning: 'Suspeito / duvidoso / pouco confiável (equivalente UK a sketchy).',
    partOfSpeech: 'adjective',
    tags: ['uk', 'giria', 'b2'],
    level: 'B2',
    source: 'Legenda'
  },
  {
    id: 'pack-uk-5',
    deck: 'Filmes & Legendas EN',
    term: 'rule out',
    context: "Detectives haven't ruled out an inside job yet.",
    meaning: 'Descartar (uma hipótese ou possibilidade).',
    partOfSpeech: 'phrasal verb',
    tags: ['phrasal-verb', 'investigacao', 'b2'],
    level: 'B2',
    source: 'Legenda'
  },
  {
    id: 'pack-uk-6',
    deck: 'Filmes & Legendas EN',
    term: 'gloss over',
    context: 'The report glossed over the battery overheating issue.',
    meaning: 'Passar por cima / minimizar / ignorar convenientemente um problema.',
    partOfSpeech: 'phrasal verb',
    tags: ['phrasal-verb', 'c1'],
    level: 'C1',
    source: 'Texto'
  },
  {
    id: 'pack-uk-7',
    deck: 'Filmes & Legendas EN',
    term: 'backfire',
    context: 'Cutting corners on testing backfired during launch week.',
    meaning: 'Sair pela culatra (produzir o efeito oposto ao desejado).',
    partOfSpeech: 'verb',
    tags: ['idiom', 'c1'],
    level: 'C1',
    source: 'Texto'
  },
  {
    id: 'pack-uk-8',
    deck: 'Filmes & Legendas EN',
    term: 'at stake',
    context: "There's too much at stake to rush the final deployment.",
    meaning: 'Em jogo / em risco.',
    partOfSpeech: 'phrase',
    tags: ['collocation', 'b2'],
    level: 'B2',
    source: 'Legenda'
  }
];

function hydratePackCards(raw: RawPackCard[]): SRSCard[] {
  const now = new Date().toISOString();
  return raw.map((r) => ({
    id: r.id,
    deck: r.deck,
    term: r.term,
    context: r.context,
    meaning: r.meaning,
    altMeanings: r.altMeanings,
    partOfSpeech: r.partOfSpeech,
    notes: r.notes || '',
    tags: r.tags,
    level: r.level,
    source: r.source,
    state: 0,
    due: now,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    lastReview: null,
    createdAt: now
  }));
}

export const EXPANDED_VOCAB_PACKS: VocabPack[] = [
  {
    id: 'pack-tech-swe',
    name: 'Engenharia de Software & Documentação',
    level: 'B2',
    description: '12 termos essenciais em documentação técnica, changelogs, RFCs, arquitetura e debugging.',
    cards: hydratePackCards(RAW_TECH_CARDS)
  },
  {
    id: 'pack-multi-sense',
    name: 'Palavras Multi-Sentidos em Contexto',
    level: 'B1',
    description: '12 cartões separados por sentido real (run, charge, draw, clear, state, drop) sem misturar significados.',
    cards: hydratePackCards(RAW_MULTISENSE_CARDS)
  },
  {
    id: 'pack-uk-c1',
    name: 'Inglês Britânico, Subtexto & Collocations C1',
    level: 'C1',
    description: '8 expressões recorrentes em séries UK, RPGs narrativos e ensaios avançados.',
    cards: hydratePackCards(RAW_UK_MEDIA_CARDS)
  },
  ...EXTRA_VOCAB_PACKS
];
