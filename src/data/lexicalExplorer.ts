import type { CefrLevel } from '../types';

export interface WordFamilyGroup {
  id: string;
  baseWord: string;
  level: CefrLevel;
  coreMeaningPt: string;
  members: { word: string; pos: string; pt: string; exampleEn: string }[];
  collocations: string[];
}

export interface ConfusableCluster {
  id: string;
  title: string;
  level: CefrLevel;
  tipPt: string;
  items: { word: string; pos: string; pt: string; exampleEn: string }[];
}

export interface PolysemyEntry {
  word: string;
  level: CefrLevel;
  senses: {
    id: string;
    pos: string;
    meaningPt: string;
    contextTag: string;
    exampleEn: string;
    examplePt: string;
  }[];
}

// =============================================================================
// 1. FAMÍLIAS DE PALAVRAS (SEÇÃO 19 — MULTIPLICADOR LEXICAL)
// =============================================================================
export const WORD_FAMILIES: WordFamilyGroup[] = [
  {
    id: 'fam-develop',
    baseWord: 'develop',
    level: 'A2',
    coreMeaningPt: 'desenvolver / evoluir / criar gradualmente',
    members: [
      { word: 'develop', pos: 'verbo', pt: 'desenvolver', exampleEn: 'Small teams can develop remarkable indie games.' },
      { word: 'developer', pos: 'substantivo', pt: 'desenvolvedor', exampleEn: 'The developer patched the audio bug overnight.' },
      { word: 'development', pos: 'substantivo', pt: 'desenvolvimento', exampleEn: 'The sequel has been in development for three years.' },
      { word: 'developed', pos: 'adjetivo/part.', pt: 'desenvolvido', exampleEn: 'A well-developed plot keeps readers hooked.' },
      { word: 'developing', pos: 'adjetivo/ger.', pt: 'em desenvolvimento', exampleEn: 'Developing clean habits takes consistency.' },
      { word: 'underdeveloped', pos: 'adjetivo', pt: 'subdesenvolvido / pouco explorado', exampleEn: 'Critics felt the crafting system was underdeveloped.' }
    ],
    collocations: ['in development', 'software developer', 'develop a habit', 'underdeveloped mechanic']
  },
  {
    id: 'fam-rely',
    baseWord: 'rely',
    level: 'B1',
    coreMeaningPt: 'depender de / confiar em (sempre com ON)',
    members: [
      { word: 'rely (on)', pos: 'verbo', pt: 'depender de / contar com', exampleEn: 'Do not rely solely on literal translation.' },
      { word: 'reliable', pos: 'adjetivo', pt: 'confiável', exampleEn: 'Offline storage provides a reliable fallback.' },
      { word: 'reliability', pos: 'substantivo', pt: 'confiabilidade', exampleEn: 'Server reliability improved after the upgrade.' },
      { word: 'unreliable', pos: 'adjetivo', pt: 'não confiável', exampleEn: 'C1 thrillers often feature an unreliable narrator.' },
      { word: 'reliably', pos: 'advérbio', pt: 'de forma confiável', exampleEn: 'The sync engine reliably merges events.' }
    ],
    collocations: ['rely on', 'unreliable narrator', 'reliable source', 'high reliability']
  },
  {
    id: 'fam-perform',
    baseWord: 'perform',
    level: 'B1',
    coreMeaningPt: 'executar / desempenhar / ter rendimento',
    members: [
      { word: 'perform', pos: 'verbo', pt: 'executar / render', exampleEn: 'The engine performs smoothly at 60 FPS.' },
      { word: 'performance', pos: 'substantivo', pt: 'desempenho / atuação', exampleEn: 'Enabling shadows lowers GPU performance.' },
      { word: 'outperform', pos: 'verbo', pt: 'superar em desempenho', exampleEn: 'Daily consistency outperforms weekend cramming.' },
      { word: 'underperform', pos: 'verbo', pt: 'render abaixo do esperado', exampleEn: 'The sequel underperformed at launch.' }
    ],
    collocations: ['performance mode', 'outperform expectations', 'perform a check']
  },
  {
    id: 'fam-scale',
    baseWord: 'scale',
    level: 'B2',
    coreMeaningPt: 'escalar / dimensionar / proporção',
    members: [
      { word: 'scale', pos: 'verbo/subst.', pt: 'escalar / escala', exampleEn: 'Enemy health scales with your character level.' },
      { word: 'scalable', pos: 'adjetivo', pt: 'escalável', exampleEn: 'Event-based logs are more scalable across devices.' },
      { word: 'scalability', pos: 'substantivo', pt: 'escalabilidade', exampleEn: 'Database scalability became critical during launch.' },
      { word: 'outscale', pos: 'verbo', pt: 'crescer mais rápido que', exampleEn: 'Late-game mages outscale early melee builds.' }
    ],
    collocations: ['scale up / down', 'at scale', 'scales with level', 'large-scale']
  },
  {
    id: 'fam-interpret',
    baseWord: 'interpret',
    level: 'B2',
    coreMeaningPt: 'interpretar / atribuir sentido',
    members: [
      { word: 'interpret', pos: 'verbo', pt: 'interpretar', exampleEn: 'Learn to interpret whole clauses without translating word by word.' },
      { word: 'interpretation', pos: 'substantivo', pt: 'interpretação', exampleEn: 'The ending leaves room for multiple interpretations.' },
      { word: 'misinterpret', pos: 'verbo', pt: 'interpretar errado', exampleEn: 'Players often misinterpret "don\'t have to" as forbidden.' },
      { word: 'interpretable', pos: 'adjetivo', pt: 'interpretável', exampleEn: 'Simpler models are far more interpretable.' }
    ],
    collocations: ['misinterpret a rule', 'open to interpretation', 'interpret metrics']
  },
  {
    id: 'fam-resolve',
    baseWord: 'resolve',
    level: 'B1',
    coreMeaningPt: 'resolver / solucionar / determinação firme',
    members: [
      { word: 'resolve', pos: 'verbo/subst.', pt: 'resolver / firmeza', exampleEn: 'Hotfix 1.4 resolves the crash on startup.' },
      { word: 'resolution', pos: 'substantivo', pt: 'resolução / desfecho', exampleEn: 'Lower the render resolution to stabilize frames.' },
      { word: 'unresolved', pos: 'adjetivo', pt: 'não resolvido / em aberto', exampleEn: 'Several plot threads remain unresolved until season two.' }
    ],
    collocations: ['resolve a conflict', 'unresolved error', 'screen resolution']
  },
  {
    id: 'fam-predict',
    baseWord: 'predict',
    level: 'B1',
    coreMeaningPt: 'prever / antecipar',
    members: [
      { word: 'predict', pos: 'verbo', pt: 'prever', exampleEn: 'Watch the boss animation to predict its next strike.' },
      { word: 'prediction', pos: 'substantivo', pt: 'previsão / predição', exampleEn: 'The model prediction drifted after the policy change.' },
      { word: 'predictable', pos: 'adjetivo', pt: 'previsível', exampleEn: 'Early levels follow a predictable pattern.' },
      { word: 'unpredictable', pos: 'adjetivo', pt: 'imprevisível', exampleEn: 'Weather shifts make the mountain pass unpredictable.' }
    ],
    collocations: ['predictable pattern', 'unpredictable outcome', 'make a prediction']
  },
  {
    id: 'fam-consume',
    baseWord: 'consume',
    level: 'B1',
    coreMeaningPt: 'consumir / gastar recurso',
    members: [
      { word: 'consume', pos: 'verbo', pt: 'consumir / gastar', exampleEn: 'Heavy attacks consume twice as much stamina.' },
      { word: 'consumable', pos: 'subst./adj.', pt: 'item consumível', exampleEn: 'Save your rare consumables for the final boss.' },
      { word: 'consumption', pos: 'substantivo', pt: 'consumo', exampleEn: 'Background workers lowered memory consumption.' },
      { word: 'consumer', pos: 'substantivo', pt: 'consumidor', exampleEn: 'Queue consumers process events asynchronously.' }
    ],
    collocations: ['consume stamina', 'consumable item', 'memory consumption']
  }
];

// =============================================================================
// 2. PALAVRAS FREQUENTEMENTE CONFUNDIDAS (SEÇÃO 19)
// =============================================================================
export const CONFUSABLE_CLUSTERS: ConfusableCluster[] = [
  {
    id: 'conf-though-family',
    title: 'Though · Thought · Through · Tough · Throughout · Thorough',
    level: 'B1',
    tipPt: 'O famoso grupo "-ough" assusta pelo visual quase idêntico, mas cada palavra tem função totalmente distinta na frase!',
    items: [
      { word: 'though', pos: 'conector', pt: 'embora / mas (muito usado no fim da frase!)', exampleEn: 'Hard fight. Fun, though!' },
      { word: 'thought', pos: 'verbo/subst.', pt: 'passado de think (pensou/achou) ou "pensamento"', exampleEn: 'I thought the door was locked.' },
      { word: 'through', pos: 'preposição', pt: 'através de / por meio de / até concluir', exampleEn: 'Walk through the tunnel to reach the port.' },
      { word: 'tough', pos: 'adjetivo', pt: 'difícil / duro / resistente', exampleEn: 'That was a tough boss fight.' },
      { word: 'throughout', pos: 'preposição', pt: 'ao longo de todo (tempo ou lugar)', exampleEn: 'Clues are hidden throughout the mansion.' },
      { word: 'thorough', pos: 'adjetivo', pt: 'minucioso / completo / detalhado', exampleEn: 'Run a thorough audit before release.' }
    ]
  },
  {
    id: 'conf-lose-loose',
    title: 'Lose vs. Loose vs. Loss',
    level: 'A2',
    tipPt: 'Um "o" = verbo perder (lose). Dois "oo" = adjetivo solto/frouxo (loose).',
    items: [
      { word: 'lose', pos: 'verbo', pt: 'perder', exampleEn: 'Do not lose your save key.' },
      { word: 'loose', pos: 'adjetivo', pt: 'solto / frouxo / à solta', exampleEn: 'A loose cable caused the flicker.' },
      { word: 'loss', pos: 'substantivo', pt: 'perda / derrota', exampleEn: 'Packet loss causes rubber-banding.' }
    ]
  },
  {
    id: 'conf-quiet-quite-quit',
    title: 'Quiet vs. Quite vs. Quit',
    level: 'A2',
    tipPt: 'Preste atenção à posição do "e": quiET (quieto), quiTE (bastante), quit (desistir/sair).',
    items: [
      { word: 'quiet', pos: 'adjetivo', pt: 'quieto / silencioso', exampleEn: 'Stay quiet near the sleeping guards.' },
      { word: 'quite', pos: 'advérbio', pt: 'bastante / bem / completamente', exampleEn: 'The puzzle is quite clever.' },
      { word: 'quit', pos: 'verbo', pt: 'sair / desistir / encerrar', exampleEn: 'Save before you quit to desktop.' }
    ]
  },
  {
    id: 'conf-ensure-assure-insure',
    title: 'Ensure vs. Assure vs. Insure',
    level: 'B2',
    tipPt: 'Ensure = garantir um resultado técnico; Assure = tranquilizar uma pessoa; Insure = fazer seguro financeiro.',
    items: [
      { word: 'ensure', pos: 'verbo', pt: 'garantir / assegurar (que algo ocorra)', exampleEn: 'Tests ensure migrations stay safe.' },
      { word: 'assure', pos: 'verbo', pt: 'garantir a alguém / tranquilizar', exampleEn: 'I assure you, the vault is secure.' },
      { word: 'insure', pos: 'verbo', pt: 'segurar (apólice de seguro)', exampleEn: 'They insured the cargo before shipping.' }
    ]
  },
  {
    id: 'conf-adapt-adopt',
    title: 'Adapt vs. Adopt',
    level: 'B1',
    tipPt: 'AdApt = Ajustar/moldar; AdOpt = Optar/adotar algo pronto.',
    items: [
      { word: 'adapt', pos: 'verbo', pt: 'adaptar / ajustar-se', exampleEn: 'Adapt your build for frost enemies.' },
      { word: 'adopt', pos: 'verbo', pt: 'adotar (uma prática, ferramenta ou criança)', exampleEn: 'The studio adopted a new rendering pipeline.' }
    ]
  },
  {
    id: 'conf-affect-effect-raise-rise',
    title: 'Affect / Effect & Raise / Rise',
    level: 'B2',
    tipPt: 'Affect (verbo influenciar) vs. Effect (substantivo resultado) · Raise (elevar algo) vs. Rise (subir sozinho).',
    items: [
      { word: 'affect', pos: 'verbo', pt: 'afetar / influenciar', exampleEn: 'Latency affects parry timing.' },
      { word: 'effect', pos: 'substantivo', pt: 'efeito / entrar em vigor (take effect)', exampleEn: 'The buff takes effect immediately.' },
      { word: 'raise', pos: 'verbo (trans.)', pt: 'elevar / levantar algo', exampleEn: 'They raised the level cap to 80.' },
      { word: 'rise', pos: 'verbo (intrans.)', pt: 'subir por conta própria (passado: rose)', exampleEn: 'Active players rose by 20%.' }
    ]
  }
];

// =============================================================================
// 3. DICIONÁRIO BASEADO EM SENTIDOS INDEPENDENTES (SEÇÃO 20)
// =============================================================================
export const POLYSEMY_ENTRIES: PolysemyEntry[] = [
  {
    word: 'run',
    level: 'A2',
    senses: [
      { id: 'run-sprint', pos: 'verbo', meaningPt: 'Correr fisicamente', contextTag: 'Cotidiano / Jogos', exampleEn: 'Hold Shift to run across the courtyard.', examplePt: 'Segure Shift para correr pelo pátio.' },
      { id: 'run-execute', pos: 'verbo', meaningPt: 'Executar um programa / script / teste', contextTag: 'Tecnologia', exampleEn: 'Run npm test before pushing changes.', examplePt: 'Execute npm test antes de subir alterações.' },
      { id: 'run-operate', pos: 'verbo', meaningPt: 'Funcionar / rodar (software ou máquina)', contextTag: 'Tecnologia / Jogos', exampleEn: 'The game runs smoothly on older GPUs.', examplePt: 'O jogo roda suavemente em GPUs antigas.' },
      { id: 'run-manage', pos: 'verbo', meaningPt: 'Administrar / gerir um negócio ou operação', contextTag: 'Filmes / Negócios', exampleEn: 'She runs the biggest tavern in the port.', examplePt: 'Ela administra a maior taverna do porto.' },
      { id: 'run-campaign', pos: 'verbo', meaningPt: 'Concorrer / disputar eleição ou cargo', contextTag: 'Notícias / Séries', exampleEn: 'He decided to run for mayor next year.', examplePt: 'Ele decidiu concorrer a prefeito no ano que vem.' }
    ]
  },
  {
    word: 'charge',
    level: 'B1',
    senses: [
      { id: 'charge-attack', pos: 'verbo', meaningPt: 'Avançar / carregar ataque em combate', contextTag: 'Jogos / RPG', exampleEn: 'The boss is charging a lightning strike!', examplePt: 'O chefe está carregando um ataque elétrico!' },
      { id: 'charge-price', pos: 'verbo', meaningPt: 'Cobrar um preço / taxa', contextTag: 'Cotidiano / Tech', exampleEn: 'This tool does not charge a monthly fee.', examplePt: 'Esta ferramenta não cobra mensalidade.' },
      { id: 'charge-accuse', pos: 'verbo/subst.', meaningPt: 'Acusar formalmente (polícia / tribunal)', contextTag: 'Filmes / Séries', exampleEn: 'Police charged the suspect with fraud.', examplePt: 'A polícia acusou o suspeito de fraude.' },
      { id: 'charge-command', pos: 'locução', meaningPt: 'Estar no comando (in charge of)', contextTag: 'Trabalho / Séries', exampleEn: 'Who is in charge of the database migration?', examplePt: 'Quem está no comando da migração do banco?' }
    ]
  },
  {
    word: 'yield',
    level: 'B2',
    senses: [
      { id: 'yield-produce', pos: 'verbo', meaningPt: 'Produzir / gerar / render resultado', contextTag: 'Dados / Crafting', exampleEn: 'This recipe yields two healing elixirs.', examplePt: 'Esta receita rende dois elixires de cura.' },
      { id: 'yield-surrender', pos: 'verbo', meaningPt: 'Ceder / render-se / dar preferência', contextTag: 'RPG / Literatura', exampleEn: 'The fortress refused to yield to the siege.', examplePt: 'A fortaleza recusou-se a ceder ao cerco.' },
      { id: 'yield-return', pos: 'substantivo', meaningPt: 'Rendimento / retorno', contextTag: 'Finanças / Dados', exampleEn: 'Higher sample size improved insight yield.', examplePt: 'Amostra maior melhorou o retorno de insights.' }
    ]
  },
  {
    word: 'draw',
    level: 'B1',
    senses: [
      { id: 'draw-weapon', pos: 'verbo', meaningPt: 'Sacar (arma ou carta)', contextTag: 'Jogos / RPG', exampleEn: 'Draw two cards whenever you play a spell.', examplePt: 'Compre/saque duas cartas sempre que jogar uma magia.' },
      { id: 'draw-attract', pos: 'verbo', meaningPt: 'Atrair atenção / puxar inimigos (aggro)', contextTag: 'Jogos / Filmes', exampleEn: 'Fire a flare to draw the guards away.', examplePt: 'Dispare um sinalizador para atrair os guardas para longe.' },
      { id: 'draw-conclude', pos: 'verbo', meaningPt: 'Tirar (uma conclusão)', contextTag: 'Artigos / Dados', exampleEn: 'It is too early to draw firm conclusions.', examplePt: 'É cedo demais para tirar conclusões firmes.' },
      { id: 'draw-tie', pos: 'substantivo', meaningPt: 'Empate', contextTag: 'Esportes / Jogos', exampleEn: 'The final match ended in a draw.', examplePt: 'A partida final terminou empatada.' }
    ]
  },
  {
    word: 'bound',
    level: 'B2',
    senses: [
      { id: 'bound-certain', pos: 'adjetivo', meaningPt: 'Certamente vai acontecer (be bound to)', contextTag: 'Filmes / Artigos', exampleEn: 'With daily practice, you are bound to improve.', examplePt: 'Com prática diária, você certamente vai melhorar.' },
      { id: 'bound-locked', pos: 'adjetivo', meaningPt: 'Vinculado / preso (soulbound item)', contextTag: 'Jogos / RPG', exampleEn: 'Quest-bound relics cannot be traded.', examplePt: 'Relíquias vinculadas à missão não podem ser trocadas.' },
      { id: 'bound-limit', pos: 'substantivo', meaningPt: 'Limite / fronteira (out of bounds)', contextTag: 'Jogos / Tech', exampleEn: 'Index out of bounds exception.', examplePt: 'Exceção de índice fora dos limites.' },
      { id: 'bound-destination', pos: 'adjetivo', meaningPt: 'Com destino a (northbound)', contextTag: 'Viagens / Narrativas', exampleEn: 'The ship is bound for the northern isles.', examplePt: 'O navio segue com destino às ilhas do norte.' }
    ]
  },
  {
    word: 'handle',
    level: 'B1',
    senses: [
      { id: 'handle-deal', pos: 'verbo', meaningPt: 'Lidar com / dar conta / tratar (erros/carga)', contextTag: 'Tech / Cotidiano', exampleEn: 'This worker can handle 5,000 events per second.', examplePt: 'Este worker aguenta 5.000 eventos por segundo.' },
      { id: 'handle-knob', pos: 'substantivo', meaningPt: 'Cabo / maçaneta / alça', contextTag: 'Cotidiano / Jogos', exampleEn: 'Turn the iron handle to open the hatch.', examplePt: 'Gire a maçaneta de ferro para abrir a escotilha.' },
      { id: 'handle-username', pos: 'substantivo', meaningPt: 'Nome de usuário (@handle)', contextTag: 'Internet / Tech', exampleEn: 'Share your GitHub handle in the form.', examplePt: 'Informe seu usuário do GitHub no formulário.' }
    ]
  }
];
