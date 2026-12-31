import type { SkillNode } from '../types';

export const SKILL_TREE: SkillNode[] = [
  // ===================== FUNDAMENTOS A1 (10) =====================
  {
    id: 'a1-pronouns',
    name: 'Pronomes e Sujeito Obrigatório',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 1,
    prerequisites: [],
    explanation: 'Identificar quem realiza e quem recebe a ação (I/me, he/him, they/them, it/its) em frases e diálogos.',
    relatedContent: ['Semana 1', 'Leitor A1']
  },
  {
    id: 'a1-to-be',
    name: 'Verbo To Be e Contrações',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 1,
    prerequisites: ['a1-pronouns'],
    explanation: 'Distinguir estado e identidade (am/is/are) e diferenciar contrações como it\'s vs its e they\'re vs their.',
    relatedContent: ['Semana 1', 'Cena A1 · First Day at the Shop']
  },
  {
    id: 'a1-articles',
    name: 'Artigos (A, An, The e Zero)',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 1,
    prerequisites: ['a1-pronouns'],
    explanation: 'Reconhecer quando o texto fala de algo específico (the key) ou genérico/qualquer um (a key / keys).',
    relatedContent: ['Semana 1', 'Quest Log A1']
  },
  {
    id: 'a1-plurals',
    name: 'Plurais Regulares e Irregulares',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 1,
    prerequisites: ['a1-articles'],
    explanation: 'Distinguir substantivos plurais (-s, -es, -ies, men, knives, enemies) do -s de verbos no presente.',
    relatedContent: ['Semana 1', 'Inventários de Jogos']
  },
  {
    id: 'a1-simple-present',
    name: 'Simple Present e Descrições Fixas',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 1,
    prerequisites: ['a1-to-be'],
    explanation: 'Interpretar rotinas, fatos gerais e efeitos permanentes de itens e habilidades em jogos (grants, restores, deals).',
    relatedContent: ['Semana 1', 'Laboratório de Jogos A1']
  },
  {
    id: 'a1-negatives',
    name: 'Negativas (Don\'t, Doesn\'t, Not)',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 2,
    prerequisites: ['a1-simple-present'],
    explanation: 'Detectar negações diretas e avisos críticos em menus, regras e legendas sem inverter o sentido.',
    relatedContent: ['Semana 2', 'Armadilhas de Leitura']
  },
  {
    id: 'a1-questions',
    name: 'Perguntas com Do / Does e To Be',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 2,
    prerequisites: ['a1-negatives'],
    explanation: 'Reconhecer a inversão auxiliar-sujeito em perguntas para ir direto ao verbo principal.',
    relatedContent: ['Semana 2', 'Cena A1 · Setting Up the New PC']
  },
  {
    id: 'a1-prepositions',
    name: 'Preposições Básicas (In, On, At, To, From)',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 2,
    prerequisites: ['a1-articles'],
    explanation: 'Interpretar lugar, direção e horários básicos em instruções, mapas e rotinas.',
    relatedContent: ['Semana 2', 'Quest Log A1']
  },
  {
    id: 'a1-frequency',
    name: 'Advérbios de Frequência',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 2,
    prerequisites: ['a1-simple-present'],
    explanation: 'Diferenciar always (100%), usually (~80%), sometimes, rarely/hardly ever (quase nunca) e never (0%).',
    relatedContent: ['Semana 2', 'Baralho Diagnóstico']
  },
  {
    id: 'a1-quantities',
    name: 'Quantidades (Most, Few, A Few, Enough, Too)',
    category: 'Fundamentos A1',
    level: 'A1',
    week: 11,
    prerequisites: ['a1-plurals'],
    explanation: 'Evitar exageros de interpretação: distinguir most (maioria) de all (todos), e few (escasso) de a few (alguns).',
    relatedContent: ['Semana 11', 'Comparação Few vs A Few']
  },

  // ===================== FUNDAMENTOS A2 (9) =====================
  {
    id: 'a2-simple-past',
    name: 'Simple Past (-ed e Was/Were)',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 4,
    prerequisites: ['a1-simple-present', 'a1-negatives'],
    explanation: 'Acompanhar narrativas, lore de RPGs e eventos concluídos com did/didn\'t e terminação -ed.',
    relatedContent: ['Semana 4', 'Semana 5']
  },
  {
    id: 'a2-irregular-verbs',
    name: 'Verbos Irregulares de Alta Frequência',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 4,
    prerequisites: ['a2-simple-past'],
    explanation: 'Reconhecer de imediato formas passadas essenciais (bought, left, found, took, saw, knew, brought, thought).',
    relatedContent: ['Semana 4', 'Cena A2 · The Tavern Quest']
  },
  {
    id: 'a2-present-continuous',
    name: 'Present Continuous e Usos do -ING',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 3,
    prerequisites: ['a1-to-be'],
    explanation: 'Distinguir ação em andamento agora, plano próximo e verbo-ing funcionando como substantivo/sujeito.',
    relatedContent: ['Semana 3']
  },
  {
    id: 'a2-future',
    name: 'Futuro (Will, Won\'t, Going to, Gonna, About to)',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 5,
    prerequisites: ['a2-present-continuous'],
    explanation: 'Interpretar previsões, consequências, iminência (about to) e nunca confundir won\'t com want.',
    relatedContent: ['Semana 5', 'Semana 6']
  },
  {
    id: 'a2-comparatives',
    name: 'Comparativos e Proporções (-er, More, As...As)',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 12,
    prerequisites: ['a1-quantities'],
    explanation: 'Comparar atributos de equipamentos, benchmarks e estruturas proporcionais (the more..., the more...).',
    relatedContent: ['Semana 12', 'Laboratório de Jogos A2']
  },
  {
    id: 'a2-superlatives',
    name: 'Superlativos e Extremos (The Best, Least, Most)',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 12,
    prerequisites: ['a2-comparatives'],
    explanation: 'Reconhecer limites máximos e mínimos em avaliações, guias de build e descrições técnicas.',
    relatedContent: ['Semana 12']
  },
  {
    id: 'a2-basic-modals',
    name: 'Modais Básicos (Can, Could, May, Have to)',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 13,
    prerequisites: ['a1-simple-present'],
    explanation: 'Diferenciar habilidade, permissão, possibilidade (may) e obrigação prática (have to / gotta).',
    relatedContent: ['Semana 13']
  },
  {
    id: 'a2-connectors',
    name: 'Conectores de Motivo, Finalidade e Tempo',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 7,
    prerequisites: ['a2-simple-past'],
    explanation: 'Separar causa (because/since), objetivo (to + verbo), consequência (so) e prazos (by/until/within).',
    relatedContent: ['Semana 7', 'Semana 10']
  },
  {
    id: 'a2-wh-questions',
    name: 'Palavras Interrogativas (Wh- e How + Adjetivo)',
    category: 'Fundamentos A2',
    level: 'A2',
    week: 6,
    prerequisites: ['a1-questions'],
    explanation: 'Captar rapidamente how long, how far, how often, whose e how come em legendas e entrevistas.',
    relatedContent: ['Semana 6']
  },

  // ===================== INTERMEDIÁRIO B1 (9) =====================
  {
    id: 'b1-present-perfect',
    name: 'Present Perfect (Have/Has + Particípio)',
    category: 'Intermediário B1',
    level: 'B1',
    week: 16,
    prerequisites: ['a2-irregular-verbs'],
    explanation: 'Interpretar novidades, conquistas, duração até o presente (since/for) e status (already/yet/still/just).',
    relatedContent: ['Semana 16', 'Semana 17', 'Patch 2.4 Notes']
  },
  {
    id: 'b1-past-continuous',
    name: 'Past Continuous e Ações Simultâneas',
    category: 'Intermediário B1',
    level: 'B1',
    week: 15,
    prerequisites: ['a2-simple-past', 'a2-present-continuous'],
    explanation: 'Entender cenários de fundo interrompidos por outro evento (was running when the gate locked).',
    relatedContent: ['Semana 15']
  },
  {
    id: 'b1-conditionals',
    name: 'Condicionais e Exceções (If, Unless, In Case, Even If)',
    category: 'Intermediário B1',
    level: 'B1',
    week: 18,
    prerequisites: ['a2-future', 'a2-connectors'],
    explanation: 'Decifrar regras de jogos, documentação e alertas sem inverter condições negativas (unless) nem prevenção (in case).',
    relatedContent: ['Semana 18', 'Semana 19', 'Cena B1 · Power Outage']
  },
  {
    id: 'b1-relative-clauses',
    name: 'Relative Clauses e o "That" Invisível',
    category: 'Intermediário B1',
    level: 'B1',
    week: 21,
    prerequisites: ['a1-pronouns', 'a2-connectors'],
    explanation: 'Acompanhar frases longas ligando o sujeito ao verbo principal mesmo quando who/which/that é omitido.',
    relatedContent: ['Semana 21']
  },
  {
    id: 'b1-passive-voice',
    name: 'Voz Passiva em Patch Notes e Notícias',
    category: 'Intermediário B1',
    level: 'B1',
    week: 20,
    prerequisites: ['b1-present-perfect'],
    explanation: 'Identificar quem sofre a ação em is fixed, was patched, is being upgraded e cannot be sold.',
    relatedContent: ['Semana 20', 'Patch 2.4 Notes']
  },
  {
    id: 'b1-phrasal-verbs',
    name: 'Phrasal Verbs Essenciais de Jogos e Séries',
    category: 'Intermediário B1',
    level: 'B1',
    week: 23,
    prerequisites: ['a1-prepositions', 'a2-simple-past'],
    explanation: 'Interpretar verbos compostos separáveis e idiomáticos (figure out, turn out, end up, run out of, pull off).',
    relatedContent: ['Semana 23', 'Semana 24']
  },
  {
    id: 'b1-modals',
    name: 'Modais Intermediários (Mustn\'t vs Don\'t Have To, Should, \'d Better)',
    category: 'Intermediário B1',
    level: 'B1',
    week: 14,
    prerequisites: ['a2-basic-modals'],
    explanation: 'Separar proibição de opção, dedução lógica (must be) e alertas firmes (had better / would rather).',
    relatedContent: ['Semana 14', 'Comparação Mustn\'t vs Don\'t Have To']
  },
  {
    id: 'b1-contrast-connectors',
    name: 'Conectores de Contraste (However, Although, Though, Yet)',
    category: 'Intermediário B1',
    level: 'B1',
    week: 9,
    prerequisites: ['a2-connectors'],
    explanation: 'Detectar viradas de sentido no meio ou no fim da frase (though final) em reviews e diálogos.',
    relatedContent: ['Semana 9']
  },
  {
    id: 'b1-cause-effect',
    name: 'Causa, Consequência e Sequência Temporal',
    category: 'Intermediário B1',
    level: 'B1',
    week: 15,
    prerequisites: ['a2-connectors'],
    explanation: 'Estabelecer a ordem cronológica real dos fatos (once, as soon as, prior to, by the time, otherwise).',
    relatedContent: ['Semana 15', 'Semana 27']
  },

  // ===================== INTERMEDIÁRIO AVANÇADO B2 (10) =====================
  {
    id: 'b2-past-perfect',
    name: 'Past Perfect e Linha do Tempo Dupla (Had + Particípio)',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 15,
    prerequisites: ['b1-present-perfect', 'a2-simple-past'],
    explanation: 'Identificar o passado anterior ao passado e distinguir \'d + base (would) de \'d + particípio (had).',
    relatedContent: ['Semana 15', 'Semana 22']
  },
  {
    id: 'b2-advanced-conditionals',
    name: 'Condicionais Avançadas e Especulação no Passado',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 37,
    prerequisites: ['b1-conditionals', 'b2-past-perfect'],
    explanation: 'Interpretar hipóteses passadas e graus de certeza (must\'ve, might\'ve, can\'t have, shouldn\'t have, would have).',
    relatedContent: ['Semana 19', 'Semana 37', 'Cena B2 · The Missing Watch']
  },
  {
    id: 'b2-reported-speech',
    name: 'Discurso Indireto e Atribuição (Claim, Allegedly, Told Me)',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 39,
    prerequisites: ['b2-past-perfect'],
    explanation: 'Distinguir fato confirmado de relato atribuído a terceiros em notícias, investigações e diálogos.',
    relatedContent: ['Semana 39']
  },
  {
    id: 'b2-inference',
    name: 'Inferência de Vocabulário pelo Contexto',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 33,
    prerequisites: ['b1-contrast-connectors'],
    explanation: 'Deduzir sentido de palavras inéditas usando pistas de oposição, causa, morfologia e exemplos vizinhos.',
    relatedContent: ['Semana 32', 'Semana 33']
  },
  {
    id: 'b2-idioms',
    name: 'Expressões Idiomáticas de Séries e Filmes',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 38,
    prerequisites: ['b1-phrasal-verbs'],
    explanation: 'Reconhecer expressões não literais recorrentes (cut me some slack, wing it, bite the bullet, take for granted).',
    relatedContent: ['Semana 38', 'Semana 41']
  },
  {
    id: 'b2-abstract-vocab',
    name: 'Vocabulário Abstrato, Técnico e de Mecânicas',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 31,
    prerequisites: ['b2-inference'],
    explanation: 'Dominar verbos de precisão em documentação e RPGs (mitigate, yield, threshold, depleted, overhaul, address).',
    relatedContent: ['Semana 27', 'Semana 28', 'Semana 31']
  },
  {
    id: 'b2-ambiguity',
    name: 'Ambiguidade Contextual e Multi-Sentidos',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 29,
    prerequisites: ['b1-phrasal-verbs'],
    explanation: 'Resolver palavras com múltiplos papéis conforme a frase (as, run, yield, charge, draw, since, rather).',
    relatedContent: ['Semana 29', 'Baralho Multi-Sentidos']
  },
  {
    id: 'b2-semantic-nuances',
    name: 'Nuances Semânticas e Variações (By vs To, Former/Latter)',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 28,
    prerequisites: ['a2-comparatives', 'b1-contrast-connectors'],
    explanation: 'Ler dados técnicos, patches e falsos cognatos avançados com exatidão (comprehensive, sensible, sympathetic).',
    relatedContent: ['Semana 28', 'Semana 30', 'Semana 42']
  },
  {
    id: 'b2-complex-structures',
    name: 'Estruturas Complexas e Particípios Descritivos',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 34,
    prerequisites: ['b1-relative-clauses', 'b1-passive-voice'],
    explanation: 'Ler períodos condensados com orações participiais (Driven by..., Equipped with...) e conectores B2 (albeit, whereas, thereby).',
    relatedContent: ['Semana 29', 'Semana 34']
  },
  {
    id: 'b2-critical-reading',
    name: 'Leitura Crítica e Detecção de Viés',
    category: 'Intermediário Avançado B2',
    level: 'B2',
    week: 39,
    prerequisites: ['b2-reported-speech', 'b2-complex-structures'],
    explanation: 'Avaliar tese, evidência, correlação vs causalidade e ressalvas em artigos longos e ensaios.',
    relatedContent: ['Semana 39', 'Leitor B2']
  },

  // ===================== AVANÇADO C1 (10) =====================
  {
    id: 'c1-inversions',
    name: 'Inversões Literárias e Condicionais Formais',
    category: 'Avançado C1',
    level: 'C1',
    week: 40,
    prerequisites: ['b2-advanced-conditionals', 'b2-complex-structures'],
    explanation: 'Reconhecer Not only did..., Never had she..., Little did he know, Had I known e Should you need sem confundir com pergunta.',
    relatedContent: ['Semana 40', 'Cena C1 · The Interrogation Room']
  },
  {
    id: 'c1-emphatic',
    name: 'Estruturas Enfáticas e Elipses Rápidas',
    category: 'Avançado C1',
    level: 'C1',
    week: 35,
    prerequisites: ['b2-complex-structures'],
    explanation: 'Acompanhar auxiliares omitidos (Been there, Got it?, Might as well) e construções de ênfase em 175+ WPM.',
    relatedContent: ['Semana 35', 'Semana 47']
  },
  {
    id: 'c1-subtext',
    name: 'Subtexto e Diálogo nas Entrelinhas',
    category: 'Avançado C1',
    level: 'C1',
    week: 45,
    prerequisites: ['b2-critical-reading'],
    explanation: 'Captar o que personagens escondem ou insinuam em dramas densos, desvios de assunto e marcações [CC].',
    relatedContent: ['Semana 45', 'Cena C1 · The Interrogation Room']
  },
  {
    id: 'c1-irony-sarcasm',
    name: 'Ironia, Sarcasmo e Suavização (Understatement)',
    category: 'Avançado C1',
    level: 'C1',
    week: 36,
    prerequisites: ['b2-idioms'],
    explanation: 'Perceber inversão de tom (deadpan, "Oh, fantastic", "somewhat disappointing") e cortesia indireta (Would you mind → Not at all).',
    relatedContent: ['Semana 36', 'Cena B2 · Midnight Train Delay']
  },
  {
    id: 'c1-figurative',
    name: 'Linguagem Figurada e Metáforas Editoriais',
    category: 'Avançado C1',
    level: 'C1',
    week: 43,
    prerequisites: ['b2-abstract-vocab', 'b2-idioms'],
    explanation: 'Interpretar verbos metafóricos em críticas, ensaios e literatura (undermine, gloss over, backfire, compound, convey).',
    relatedContent: ['Semana 43', 'Leitor C1']
  },
  {
    id: 'c1-implicit-meaning',
    name: 'Sentidos Implícitos e Inferência Avançada',
    category: 'Avançado C1',
    level: 'C1',
    week: 45,
    prerequisites: ['c1-subtext', 'b2-inference'],
    explanation: 'Conectar pistas espalhadas em parágrafos longos ou diálogos interrompidos para concluir o que não foi dito.',
    relatedContent: ['Semana 45', 'Semana 46']
  },
  {
    id: 'c1-register',
    name: 'Diferenças de Registro, Gírias e Inglês Britânico',
    category: 'Avançado C1',
    level: 'C1',
    week: 48,
    prerequisites: ['c1-irony-sarcasm'],
    explanation: 'Transitar sem atrito entre documentação formal, gírias atuais (sketchy, no-brainer, lowkey) e inglês UK (reckon, knackered, gutted).',
    relatedContent: ['Semana 44', 'Semana 48', 'Cena C1 · London Pub Debate']
  },
  {
    id: 'c1-collocations',
    name: 'Colocações Lexicais Avançadas',
    category: 'Avançado C1',
    level: 'C1',
    week: 41,
    prerequisites: ['b2-idioms'],
    explanation: 'Reconhecer blocos naturais de alto nível (at stake, on the verge of, in the long run, nothing short of, point of no return).',
    relatedContent: ['Semana 41', 'Semana 52']
  },
  {
    id: 'c1-technical-academic',
    name: 'Textos Técnicos, Documentação e Ensaios Longos',
    category: 'Avançado C1',
    level: 'C1',
    week: 51,
    prerequisites: ['b2-critical-reading', 'c1-figurative'],
    explanation: 'Sustentar leitura de 1.500+ palavras em documentação de engenharia de software, RFCs e ensaios sem tradução mental.',
    relatedContent: ['Semana 46', 'Semana 51', 'Leitor C1']
  },
  {
    id: 'c1-complex-narratives',
    name: 'Narrativas Complexas, RPGs Literários e Cinema Integral',
    category: 'Avançado C1',
    level: 'C1',
    week: 49,
    prerequisites: ['c1-inversions', 'c1-subtext', 'c1-register'],
    explanation: 'Acompanhar narradores não confiáveis, intriga política em RPGs densos e filmes inteiros em 180+ WPM só com legenda EN.',
    relatedContent: ['Semana 49', 'Semana 50', 'Leitor C1 · Unreliable Narrators']
  }
];

export const SKILL_BY_ID: Record<string, SkillNode> = Object.fromEntries(SKILL_TREE.map((s) => [s.id, s]));

export function getSkillsForWeek(weekNum: number): SkillNode[] {
  const direct = SKILL_TREE.filter((s) => s.week === weekNum);
  if (direct.length) return direct;
  if (weekNum === 0) return [SKILL_BY_ID['a1-pronouns'], SKILL_BY_ID['a1-frequency']].filter(Boolean);
  if (weekNum <= 3) return [SKILL_BY_ID['a1-simple-present']];
  if (weekNum <= 11) return [SKILL_BY_ID['a2-connectors']];
  if (weekNum <= 26) return [SKILL_BY_ID['b1-phrasal-verbs']];
  if (weekNum <= 42) return [SKILL_BY_ID['b2-complex-structures']];
  return [SKILL_BY_ID['c1-complex-narratives']];
}
