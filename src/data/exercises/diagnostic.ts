import type { CefrLevel, ErrorCause } from '../../types';

export interface DiagnosticQuestion {
  id: string;
  level: CefrLevel;
  category:
    | 'Gramática receptiva'
    | 'Vocabulário'
    | 'Interpretação de frases'
    | 'Compreensão de textos'
    | 'Diálogos'
    | 'Instruções'
    | 'Expressões'
    | 'Conectores'
    | 'Quantidades'
    | 'Condições'
    | 'Negativas'
    | 'Inferência';
  skillId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  errorCause: ErrorCause;
}

/**
 * Diagnóstico Inicial Receptivo Completo: 30 questões graduadas (6 por nível A1→C1)
 * cobrindo as 12 categorias da Seção 22, com gabaritos distribuídos entre 0, 1, 2 e 3
 * (além de embaralhamento determinístico na interface).
 */
export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  // ===================== A1 (6 questões) =====================
  {
    id: 'diag-a1-1',
    level: 'A1',
    category: 'Gramática receptiva',
    skillId: 'a1-simple-present',
    prompt: 'Descrição de item: "This ring restores health and boosts crouch speed." O que o anel faz?',
    options: [
      'Restaura vida e aumenta a velocidade agachado',
      'Funciona apenas uma vez no passado',
      'Causa dano no jogador quando ele anda',
      'Remove a armadura do personagem'
    ],
    correctIndex: 0,
    explanation: 'Verbos no Simple Present com -s (restores / boosts) descrevem propriedades fixas do item.',
    errorCause: 'grammar'
  },
  {
    id: 'diag-a1-2',
    level: 'A1',
    category: 'Negativas',
    skillId: 'a1-negatives',
    prompt: 'Aviso no menu: "Enabling dark mode does not delete your saved settings." O que acontece ao ativar o modo escuro?',
    options: [
      'Todas as configurações salvas são apagadas',
      'O aplicativo fecha sem salvar',
      'Suas configurações salvas NÃO são apagadas',
      'Só funciona sem internet'
    ],
    correctIndex: 2,
    explanation: '"Does not delete" é negação clara no presente ("não apaga").',
    errorCause: 'grammar'
  },
  {
    id: 'diag-a1-3',
    level: 'A1',
    category: 'Quantidades',
    skillId: 'a1-frequency',
    prompt: 'Frase: "We usually play on Saturdays, and we never play before work." O que é correto afirmar?',
    options: [
      'Jogamos todos os dias sem exceção',
      'Geralmente jogamos aos sábados, mas nunca antes do trabalho',
      'Jogamos somente antes do trabalho',
      'Nunca jogamos aos sábados'
    ],
    correctIndex: 1,
    explanation: '"Usually" = geralmente (não sempre); "never" = nunca.',
    errorCause: 'vocabulary'
  },
  {
    id: 'diag-a1-4',
    level: 'A1',
    category: 'Instruções',
    skillId: 'a1-prepositions',
    prompt: 'Tutorial: "Walk to the fountain, talk to the baker, and bring him three apples." Qual é o objetivo?',
    options: [
      'Comprar pão e fugir da vila',
      'Plantar três árvores atrás da fonte',
      'Enfrentar três inimigos na padaria',
      'Ir à fonte, falar com o padeiro e levar três maçãs para ele'
    ],
    correctIndex: 3,
    explanation: 'Sequência direta de instruções no imperativo: walk → talk → bring three apples.',
    errorCause: 'detail_attention'
  },
  {
    id: 'diag-a1-5',
    level: 'A1',
    category: 'Vocabulário',
    skillId: 'a1-to-be',
    prompt: 'Legenda: "The gate is rusted, and its lock is broken." A que se refere "its"?',
    options: [
      'Ele é (it is)',
      'Eles estão (they are)',
      'Dele (a fechadura do portão)',
      'Este lugar'
    ],
    correctIndex: 2,
    explanation: '"Its" sem apóstrofo indica posse de objeto/coisa (a fechadura do portão).',
    errorCause: 'grammar'
  },
  {
    id: 'diag-a1-6',
    level: 'A1',
    category: 'Diálogos',
    skillId: 'a2-present-continuous',
    prompt: 'Combate: "Watch out! The boss is charging a fire wave right now!" O que está acontecendo?',
    options: [
      'O chefe já morreu',
      'O chefe nunca usa fogo',
      'O jogador ganhou proteção contra fogo',
      'O chefe está carregando uma onda de fogo neste exato momento'
    ],
    correctIndex: 3,
    explanation: '"Is charging right now" indica ação em andamento no instante atual.',
    errorCause: 'verb_tense'
  },

  // ===================== A2 (6 questões) =====================
  {
    id: 'diag-a2-1',
    level: 'A2',
    category: 'Conectores',
    skillId: 'a2-connectors',
    prompt: 'Frase: "I bought a larger monitor because my old one flickered, to read documentation comfortably." Qual foi a FINALIDADE?',
    options: [
      'Ler documentação com conforto',
      'Porque o monitor antigo piscava',
      'Reduzir o brilho da tela',
      'Jogar sem teclado'
    ],
    correctIndex: 0,
    explanation: '"To read..." indica finalidade/objetivo; "because..." indica o motivo.',
    errorCause: 'interpretation'
  },
  {
    id: 'diag-a2-2',
    level: 'A2',
    category: 'Instruções',
    skillId: 'a2-connectors',
    prompt: 'Regra: "Deliver the package by 5 PM. The courier desk remains open until 8 PM." Até que horas o pacote precisa ser entregue?',
    options: [
      'Até as 20h',
      'Apenas depois das 20h',
      'No máximo até as 17h',
      'A qualquer dia da semana'
    ],
    correctIndex: 2,
    explanation: '"By 5 PM" marca o prazo limite máximo; "until 8 PM" é o horário contínuo de funcionamento do balcão.',
    errorCause: 'condition_exception'
  },
  {
    id: 'diag-a2-3',
    level: 'A2',
    category: 'Negativas',
    skillId: 'a2-future',
    prompt: 'Legenda: "Trust me, he won\'t open that door tonight." Qual o sentido correto?',
    options: [
      'Ele quer abrir aquela porta hoje',
      'Ele abriu a porta ontem',
      'Ele não vai / se recusa a abrir aquela porta hoje à noite',
      'Ele sempre abre a porta à noite'
    ],
    correctIndex: 2,
    explanation: '"Won\'t" = will not (não vai). Jamais confunda com "want" (querer).',
    errorCause: 'vocabulary'
  },
  {
    id: 'diag-a2-4',
    level: 'A2',
    category: 'Quantidades',
    skillId: 'a1-quantities',
    prompt: 'Texto: "Most reviewers praised the soundtrack, though few enjoyed the final maze." O que podemos concluir?',
    options: [
      'Todos elogiaram a trilha e muitos adoraram o labirinto',
      'A maioria elogiou a trilha, mas quase ninguém gostou do labirinto final',
      'Ninguém ouviu a trilha sonora',
      'Apenas alguns críticos elogiaram a trilha'
    ],
    correctIndex: 1,
    explanation: '"Most" = maioria (não todos); "few" (sem "a") = pouquíssimos / quase nenhum.',
    errorCause: 'vocabulary'
  },
  {
    id: 'diag-a2-5',
    level: 'A2',
    category: 'Interpretação de frases',
    skillId: 'a2-irregular-verbs',
    prompt: 'Lore: "A stranger left this journal and took the bronze key before the guards woke up." Qual afirmação é verdadeira?',
    options: [
      'O estranho virou à esquerda com os guardas',
      'Os guardas deram a chave ao estranho',
      'O estranho deixou o diário e levou a chave antes de os guardas acordarem',
      'O diário foi queimado pelos guardas'
    ],
    correctIndex: 2,
    explanation: 'left = passado de leave (deixou); took = passado de take (levou); woke up = acordaram.',
    errorCause: 'verb_tense'
  },
  {
    id: 'diag-a2-6',
    level: 'A2',
    category: 'Compreensão de textos',
    skillId: 'a2-comparatives',
    prompt: 'Guia: "The heavier your armor, the slower your dodge roll becomes. Light cloth offers less protection, yet lets you cross traps twice as fast." Como esquivar mais rápido?',
    options: [
      'Usando armadura mais leve',
      'Equipando armadura mais pesada',
      'O peso não afeta a esquiva',
      'Ignorando todas as armadilhas'
    ],
    correctIndex: 0,
    explanation: '"The heavier..., the slower..." mostra proporção direta: menos peso = esquiva mais rápida.',
    errorCause: 'interpretation'
  },

  // ===================== B1 (6 questões) =====================
  {
    id: 'diag-b1-1',
    level: 'B1',
    category: 'Condições',
    skillId: 'b1-modals',
    prompt: 'Missão: "You don\'t have to fight the patrol, but you mustn\'t step into the searchlight." O que é obrigatório evitar?',
    options: [
      'Entrar no feixe do holofote (proibido); lutar com a patrulha é opcional',
      'É proibido enfrentar a patrulha e obrigatório entrar na luz',
      'É obrigatório derrotar toda a patrulha',
      'Não existe nenhuma restrição na cena'
    ],
    correctIndex: 0,
    explanation: '"Mustn\'t" = proibição; "don\'t have to" = opcional.',
    errorCause: 'condition_exception'
  },
  {
    id: 'diag-b1-2',
    level: 'B1',
    category: 'Condições',
    skillId: 'b1-conditionals',
    prompt: 'Regra técnica: "Session cookies expire in 30 minutes unless silent renewal is enabled." Quando os cookies NÃO expiram em 30 minutos?',
    options: [
      'Quando silent renewal estiver desativado',
      'Sempre expiram em 5 minutos',
      'Quando silent renewal estiver ativado',
      'Apenas em modo anônimo'
    ],
    correctIndex: 2,
    explanation: '"Unless X is enabled" = se X NÃO estiver ativado.',
    errorCause: 'condition_exception'
  },
  {
    id: 'diag-b1-3',
    level: 'B1',
    category: 'Gramática receptiva',
    skillId: 'b1-present-perfect',
    prompt: 'Frase: "I used to need Portuguese subtitles, but now I\'m used to reading English captions at normal speed." Qual é a situação ATUAL?',
    options: [
      'Ainda precisa de legendas em português',
      'Está acostumado a ler legendas em inglês na velocidade normal',
      'Parou de assistir a filmes e séries',
      'Só lê em português atualmente'
    ],
    correctIndex: 1,
    explanation: '"Used to" = hábito encerrado no passado; "be used to + -ing" = estar acostumado hoje.',
    errorCause: 'verb_tense'
  },
  {
    id: 'diag-b1-4',
    level: 'B1',
    category: 'Expressões',
    skillId: 'b1-phrasal-verbs',
    prompt: 'Diálogo: "He never showed up, so we ended up watching a thriller — turns out it was brilliant!" O que aconteceu?',
    options: [
      'Ele chegou cedo e desligou a TV',
      'Eles desistiram de assistir a qualquer filme',
      'O filme foi cancelado no meio',
      'Ele não apareceu, acabamos vendo um suspense e no fim se revelou excelente'
    ],
    correctIndex: 3,
    explanation: 'show up = aparecer; end up = acabar fazendo; turn out = acabar se revelando.',
    errorCause: 'idiom'
  },
  {
    id: 'diag-b1-5',
    level: 'B1',
    category: 'Interpretação de frases',
    skillId: 'b1-relative-clauses',
    prompt: 'Frase longa: "The patch the engineers shipped before midnight resolved a memory leak that had plagued consoles for months." O que resolveu o vazamento de memória?',
    options: [
      'Os consoles antigos',
      'A meia-noite',
      'O patch enviado pelos engenheiros antes da meia-noite',
      'Um novo vazamento de memória'
    ],
    correctIndex: 2,
    explanation: '"[that] the engineers shipped before midnight" especifica "The patch"; o verbo principal é "resolved".',
    errorCause: 'grammar'
  },
  {
    id: 'diag-b1-6',
    level: 'B1',
    category: 'Compreensão de textos',
    skillId: 'b1-passive-voice',
    prompt: 'Status do servidor: "Database nodes are currently being migrated; matchmaking cannot be started until replication completes." A migração já terminou?',
    options: [
      'Sim, terminou há horas',
      'Não — os nós estão sendo migrados neste instante e o matchmaking aguarda a conclusão',
      'A migração foi cancelada definitivamente',
      'O matchmaking já está liberado'
    ],
    correctIndex: 1,
    explanation: '"Are currently being migrated" = voz passiva contínua em andamento.',
    errorCause: 'verb_tense'
  },

  // ===================== B2 (6 questões) =====================
  {
    id: 'diag-b2-1',
    level: 'B2',
    category: 'Vocabulário',
    skillId: 'b2-semantic-nuances',
    prompt: 'Patch de balanceamento: "Hammer damage (160) was reduced by 35, whereas bow range increased to 48m." Qual é o novo dano do martelo?',
    options: ['35', '195', '48', '125'],
    correctIndex: 3,
    explanation: '"Reduced by 35" subtrai 35 de 160 (= 125). "By" = variação; "to" = valor final.',
    errorCause: 'detail_attention'
  },
  {
    id: 'diag-b2-2',
    level: 'B2',
    category: 'Diálogos',
    skillId: 'c1-irony-sarcasm',
    prompt: 'Cena de série: "Would you mind lowering the music while I read?" — "Not at all, go ahead." Qual foi a resposta?',
    options: [
      'Recusou educadamente',
      'Disse que não ouviu a pergunta',
      'Concordou — disse que não se importa nem um pouco',
      'Pediu para aumentar o volume'
    ],
    correctIndex: 2,
    explanation: '"Not at all" responde negativamente a "você se importaria?", concedendo o pedido.',
    errorCause: 'literal_translation'
  },
  {
    id: 'diag-b2-3',
    level: 'B2',
    category: 'Inferência',
    skillId: 'b2-inference',
    prompt: 'Narrativa: "Unlike his frugal sister, who reused every jar, Daniel squandered his entire bonus within a single weekend." Pelo contexto, o que "squandered" significa?',
    options: [
      'Economizou cuidadosamente',
      'Investiu a longo prazo',
      'Escondeu no cofre',
      'Desperdiçou / torrou rapidamente'
    ],
    correctIndex: 3,
    explanation: '"Unlike his frugal sister" cria oposição direta entre economizar tudo e torrar o bônus inteiro em um fim de semana.',
    errorCause: 'vocabulary'
  },
  {
    id: 'diag-b2-4',
    level: 'B2',
    category: 'Conectores',
    skillId: 'b2-complex-structures',
    prompt: 'Artigo técnico: "We benchmarked an SSD against a legacy HDD; the latter bottlenecked level streaming, albeit remaining cheaper per gigabyte." Qual dispositivo causou o gargalo?',
    options: [
      'O SSD',
      'O HDD legado (o segundo citado)',
      'Ambos tiveram desempenho idêntico',
      'Nenhum dos dois'
    ],
    correctIndex: 1,
    explanation: '"The latter" retoma o segundo elemento mencionado (legacy HDD); "albeit" = embora.',
    errorCause: 'grammar'
  },
  {
    id: 'diag-b2-5',
    level: 'B2',
    category: 'Gramática receptiva',
    skillId: 'b2-advanced-conditionals',
    prompt: 'Investigação: "He can\'t have erased the logs from the lab — his keycard wasn\'t active after 6 PM." Qual é a conclusão?',
    options: [
      'É impossível que ele tenha apagado os registros no laboratório',
      'Talvez ele tenha apagado sem querer',
      'Ele certamente apagou após as 18h',
      'Ele tinha permissão para apagar os registros'
    ],
    correctIndex: 0,
    explanation: '"Can\'t have + particípio" expressa impossibilidade lógica sobre um evento passado.',
    errorCause: 'verb_tense'
  },
  {
    id: 'diag-b2-6',
    level: 'B2',
    category: 'Vocabulário',
    skillId: 'b2-semantic-nuances',
    prompt: 'Review: "A comprehensive guide with sensible defaults, though the author is surprisingly sympathetic toward legacy hardware." Qual tradução evita falsos cognatos?',
    options: [
      'Um guia abrangente com padrões sensatos e um autor compreensivo/solidário com hardware antigo',
      'Um guia compreensivo com padrões sensíveis e um autor simpático',
      'Um guia curto e sensível sem recomendações práticas',
      'Um resumo rápido voltado apenas para PCs novos'
    ],
    correctIndex: 0,
    explanation: 'comprehensive = abrangente; sensible = sensato; sympathetic = empático/solidário.',
    errorCause: 'false_cognate'
  },

  // ===================== C1 (6 questões) =====================
  {
    id: 'diag-c1-1',
    level: 'C1',
    category: 'Gramática receptiva',
    skillId: 'c1-inversions',
    prompt: 'Texto literário: "Not only did the remake preserve the bleak atmosphere, but it also avoided glossing over the original\'s clumsy pacing." O que a frase afirma?',
    options: [
      'Faz uma pergunta sobre o remake',
      'O remake ignorou os defeitos de ritmo e mudou a atmosfera',
      'O remake preservou a atmosfera sombria e também enfrentou as falhas de ritmo sem passar por cima delas',
      'O remake copiou todos os erros do original'
    ],
    correctIndex: 2,
    explanation: '"Not only did..." é inversão enfática (não pergunta); "gloss over" = passar por cima / minimizar.',
    errorCause: 'grammar'
  },
  {
    id: 'diag-c1-2',
    level: 'C1',
    category: 'Condições',
    skillId: 'c1-inversions',
    prompt: 'Suspense: "Had I known the distress beacon was forged, I would hardly have steered into that fog." O narrador sabia que o sinal era falso?',
    options: [
      'Não sabia — se tivesse sabido, dificilmente teria entrado na névoa',
      'Sim, sabia antes de entrar na névoa',
      'Ele construiu o sinal falso',
      'A névoa impediu qualquer movimento'
    ],
    correctIndex: 0,
    explanation: '"Had I known" = inversão formal de "If I had known"; "hardly" = dificilmente.',
    errorCause: 'condition_exception'
  },
  {
    id: 'diag-c1-3',
    level: 'C1',
    category: 'Diálogos',
    skillId: 'c1-subtext',
    prompt: 'Drama [CC]: "[deadpan] Yes, because hiding audit failures from the board has worked out so wonderfully for you before." Qual é o tom da fala?',
    options: [
      'Elogio sincero à estratégia',
      'Sarcasmo seco — lembra que esconder falhas já deu muito errado antes',
      'Dúvida genuína sobre contabilidade',
      'Aprovação entusiasmada'
    ],
    correctIndex: 1,
    explanation: '[deadpan] + exagero irônico ("worked out so wonderfully") sinalizam sarcasmo direto.',
    errorCause: 'literal_translation'
  },
  {
    id: 'diag-c1-4',
    level: 'C1',
    category: 'Expressões',
    skillId: 'c1-collocations',
    prompt: 'Editorial: "Cutting corners on security tests backfired spectacularly, leaving the entire migration at stake." O que aconteceu?',
    options: [
      'Acelerar os testes reduziu custos sem impacto',
      'A equipe cortou o orçamento com sucesso',
      'Economizar atalhos nos testes saiu pela culatra e colocou toda a migração em risco',
      'A migração já foi encerrada sem falhas'
    ],
    correctIndex: 2,
    explanation: 'cut corners = fazer atalho descuidado; backfire = sair pela culatra; at stake = em risco/em jogo.',
    errorCause: 'idiom'
  },
  {
    id: 'diag-c1-5',
    level: 'C1',
    category: 'Vocabulário',
    skillId: 'c1-register',
    prompt: 'Série britânica: "I\'m absolutely knackered after that queue, and honestly I reckon the finale was a bit of a letdown — gutted!" Como o personagem se sente?',
    options: [
      'Energizado e empolgado com o final brilhante',
      'Atrasado para o trabalho, mas satisfeito',
      'Confuso porque não assistiu ao episódio',
      'Exausto depois da fila, acha que o final foi decepcionante e está arrasado'
    ],
    correctIndex: 3,
    explanation: 'knackered = exausto; queue = fila; reckon = achar; letdown = decepção; gutted = arrasado (UK).',
    errorCause: 'vocabulary'
  },
  {
    id: 'diag-c1-6',
    level: 'C1',
    category: 'Inferência',
    skillId: 'c1-implicit-meaning',
    prompt: 'Crítica: "While the engine boasts razor-sharp visuals, its hollow dialogue undermines every dramatic turn — leaving a showcase that is nothing short of frustrating." Qual é o veredito do crítico?',
    options: [
      'O visual compensa completamente e o jogo é perfeito',
      'O visual é fraco, mas a história é memorável',
      'O crítico elogia a concisão dos diálogos',
      'Os diálogos vazios enfraquecem as viradas dramáticas, resultando em uma vitrine técnica verdadeiramente frustrante'
    ],
    correctIndex: 3,
    explanation: '"Undermine" = minar/enfraquecer; "nothing short of frustrating" = nada menos que frustrante.',
    errorCause: 'interpretation'
  }
];

export function evaluateDiagnostic(
  questions: DiagnosticQuestion[],
  answers: Record<string, number>
): {
  score: number;
  total: number;
  pct: number;
  level: CefrLevel;
  demonstratedLevel: CefrLevel;
  consolidatingLevel: CefrLevel;
  recommendedNextLevel: CefrLevel;
  byLevel: Record<CefrLevel, { correct: number; total: number }>;
  byCategory: Record<string, { correct: number; total: number }>;
  weakAreas: string[];
  strongAreas: string[];
  suggestedWeek: number;
  summary: string;
} {
  let score = 0;
  const byCategory: Record<string, { correct: number; total: number }> = {};
  const byLevel: Record<CefrLevel, { correct: number; total: number }> = {
    A1: { correct: 0, total: 0 },
    A2: { correct: 0, total: 0 },
    B1: { correct: 0, total: 0 },
    B2: { correct: 0, total: 0 },
    C1: { correct: 0, total: 0 }
  };

  for (const q of questions) {
    const ok = answers[q.id] === q.correctIndex;
    if (ok) score++;
    if (!byCategory[q.category]) byCategory[q.category] = { correct: 0, total: 0 };
    byCategory[q.category].total++;
    if (ok) byCategory[q.category].correct++;
    byLevel[q.level].total++;
    if (ok) byLevel[q.level].correct++;
  }

  const total = questions.length || 1;
  const pct = Math.round((score / total) * 100);

  // Classificação rigorosa (Seção 6.6): nunca promove para o nível N sem evidência real (>=65%) no próprio nível N!
  const rate = (lv: CefrLevel) => (byLevel[lv].total ? byLevel[lv].correct / byLevel[lv].total : 0);
  const passedA1 = byLevel.A1.total > 0 && rate('A1') >= 0.65;
  const passedA2 = passedA1 && byLevel.A2.total > 0 && rate('A2') >= 0.65;
  const passedB1 = passedA2 && byLevel.B1.total > 0 && rate('B1') >= 0.65;
  const passedB2 = passedB1 && byLevel.B2.total > 0 && rate('B2') >= 0.65;
  const passedC1 = passedB2 && byLevel.C1.total > 0 && rate('C1') >= 0.65;

  let demonstratedLevel: CefrLevel = 'A1';
  let consolidatingLevel: CefrLevel = 'A1';
  let recommendedNextLevel: CefrLevel = 'A1';

  if (passedC1) {
    demonstratedLevel = 'C1';
    consolidatingLevel = 'C1';
    recommendedNextLevel = 'C1';
  } else if (passedB2) {
    demonstratedLevel = 'B2';
    consolidatingLevel = 'B2';
    recommendedNextLevel = 'C1';
  } else if (passedB1) {
    demonstratedLevel = 'B1';
    consolidatingLevel = 'B1';
    recommendedNextLevel = 'B2';
  } else if (passedA2) {
    demonstratedLevel = 'A2';
    consolidatingLevel = 'A2';
    recommendedNextLevel = 'B1';
  } else if (passedA1) {
    demonstratedLevel = 'A1';
    consolidatingLevel = 'A2';
    recommendedNextLevel = 'A2';
  } else {
    demonstratedLevel = 'A1';
    consolidatingLevel = 'A1';
    recommendedNextLevel = 'A1';
  }

  const level = demonstratedLevel;

  const weakAreas = Object.entries(byCategory)
    .filter(([, v]) => v.total > 0 && v.correct / v.total < 0.65)
    .map(([k]) => k);
  const strongAreas = Object.entries(byCategory)
    .filter(([, v]) => v.total > 0 && v.correct / v.total >= 0.85)
    .map(([k]) => k);

  const suggestedWeek =
    !passedA1 ? 0 : demonstratedLevel === 'A1' ? 4 : demonstratedLevel === 'A2' ? 12 : demonstratedLevel === 'B1' ? 27 : demonstratedLevel === 'B2' ? 43 : 48;

  const summary =
    !passedA1
      ? 'Ponto de partida ideal: comece tranquilo em 01/01 na Semana 0 e 1, consolidando sujeitos, negações e descrições de itens (A1).'
      : demonstratedLevel === 'A1'
        ? 'Você demonstrou domínio A1 e está pronto para consolidar A2. Siga desde janeiro em ritmo normal (ou revisão rápida das Semanas 1–3) para blindar passado, prazos e contrastes.'
        : demonstratedLevel === 'A2'
          ? 'Você demonstrou base sólida em A2! Próximo degrau recomendado: B1 (modais, Present Perfect, condicionais e phrasal verbs a partir da Semana 12).'
          : demonstratedLevel === 'B1'
            ? 'Você demonstrou compreensão receptiva B1! Próximo degrau recomendado: B2 (inferência, idioms, leitura crítica e legendas rápidas a partir da Semana 27).'
            : demonstratedLevel === 'B2'
              ? 'Você demonstrou compreensão B2 consistente! Próximo degrau recomendado: C1 (inversões, subtexto, ironia, inglês britânico e textos longos a partir da Semana 43).'
              : 'Você demonstrou compreensão avançada C1 em todas as faixas avaliadas! Foque em velocidade de legendas (175–190 WPM), nuances estilísticas e leitura extensiva.';

  return {
    score,
    total,
    pct,
    level,
    demonstratedLevel,
    consolidatingLevel,
    recommendedNextLevel,
    byLevel,
    byCategory,
    weakAreas,
    strongAreas,
    suggestedWeek,
    summary
  };
}
