import type { CefrLevel, ErrorCause } from '../../types';

export type InteractiveExerciseKind =
  | 'true_false'
  | 'multi_select'
  | 'pair_match'
  | 'order_sequence'
  | 'cloze_bank'
  | 'evidence_highlight';

interface InteractiveBase {
  id: string;
  kind: InteractiveExerciseKind;
  level: CefrLevel;
  skillId: string;
  topic: string;
  prompt: string;
  passage?: string;
  explanation: string;
  hint: string;
  errorCause: ErrorCause;
}

export interface TrueFalseExercise extends InteractiveBase {
  kind: 'true_false';
  statement: string;
  correctBool: boolean;
}

export interface MultiSelectExercise extends InteractiveBase {
  kind: 'multi_select';
  options: string[];
  correctIndices: number[];
}

export interface PairMatchExercise extends InteractiveBase {
  kind: 'pair_match';
  pairs: { id: string; left: string; right: string }[];
}

export interface OrderSequenceExercise extends InteractiveBase {
  kind: 'order_sequence';
  /** Itens já na ordem correta (o componente embaralha deterministicamente ao exibir) */
  correctOrder: string[];
}

export interface ClozeBankExercise extends InteractiveBase {
  kind: 'cloze_bank';
  /** Texto usando marcadores {{0}}, {{1}}, etc. */
  template: string;
  answers: string[];
  distractors: string[];
}

export interface EvidenceHighlightExercise extends InteractiveBase {
  kind: 'evidence_highlight';
  sentences: string[];
  correctSentenceIndex: number;
}

export type InteractiveExercise =
  | TrueFalseExercise
  | MultiSelectExercise
  | PairMatchExercise
  | OrderSequenceExercise
  | ClozeBankExercise
  | EvidenceHighlightExercise;

// =============================================================================
// LABORATÓRIO DE EXERCÍCIOS INTERATIVOS MULTI-FORMATO (24 ATIVIDADES A1 → C1)
// 100% RECEPTIVO, ORIGINAL E ACESSÍVEL POR TECLADO (SEÇÃO 14)
// =============================================================================
export const INTERACTIVE_EXERCISES: InteractiveExercise[] = [
  // ---------- 1. VERDADEIRO OU FALSO (4) ----------
  {
    id: 'ix-tf-1',
    kind: 'true_false',
    level: 'A1',
    skillId: 'a1-negatives',
    topic: 'Negativas em menus de jogo',
    passage: 'Settings Notice: "Enabling Performance Mode lowers shadow quality, but it does not disable Steam achievements or cloud saves."',
    prompt: 'Analise o aviso de configuração acima e classifique a afirmação:',
    statement: 'Ativar o Performance Mode desativa as conquistas e o salvamento em nuvem.',
    correctBool: false,
    hint: 'Observe o trecho "does not disable" antes de "achievements or cloud saves".',
    explanation: 'Falso: "does not disable" afirma explicitamente que conquistas e saves em nuvem continuam funcionando normalmente.',
    errorCause: 'grammar'
  },
  {
    id: 'ix-tf-2',
    kind: 'true_false',
    level: 'A2',
    skillId: 'a1-quantities',
    topic: 'Quantidades (few vs. a few / most)',
    passage: 'Survey Report: "Most beta testers finished Chapter 1, yet few discovered the hidden harbor before consulting the map."',
    prompt: 'Com base no relatório acima, julgue a afirmação:',
    statement: 'Quase nenhum testador encontrou o porto escondido sem consultar o mapa.',
    correctBool: true,
    hint: 'Lembre-se da diferença entre "few" (sem "a") e "a few".',
    explanation: 'Verdadeiro: "few" (sem "a") indica escassez severa ("pouquíssimos / quase nenhum").',
    errorCause: 'detail_attention'
  },
  {
    id: 'ix-tf-3',
    kind: 'true_false',
    level: 'B1',
    skillId: 'b1-modals',
    topic: "Mustn't vs. Don't have to",
    passage: 'Stealth Mission: "You don\'t have to silence the rooftop snipers, but you must not trigger the courtyard alarm."',
    prompt: 'Avalie a interpretação da regra da missão:',
    statement: 'A missão proíbe eliminar os atiradores no telhado.',
    correctBool: false,
    hint: 'Separe "don\'t have to" (opcional) de "must not" (proibido).',
    explanation: 'Falso: "don\'t have to" significa que silenciar os atiradores é OPCIONAL (você pode se quiser). Apenas disparar o alarme é proibido.',
    errorCause: 'condition_exception'
  },
  {
    id: 'ix-tf-4',
    kind: 'true_false',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    topic: 'Variações numéricas (by vs. to)',
    passage: 'Patch 3.1: "Shield recharge delay was reduced from 8 seconds by 2 seconds, while base armor increased to 120."',
    prompt: 'Verifique os números finais após o Patch 3.1:',
    statement: 'O novo atraso de recarga do escudo passou a ser de 6 segundos.',
    correctBool: true,
    hint: '"Reduced BY 2 seconds" indica quanto foi subtraído do valor original (8).',
    explanation: 'Verdadeiro: 8 segundos menos 2 segundos ("reduced by 2") = 6 segundos finais. Já a armadura foi "increased to 120" (valor final 120).',
    errorCause: 'detail_attention'
  },

  // ---------- 2. SELEÇÃO MÚLTIPLA ("MARQUE TODAS AS CORRETAS") (4) ----------
  {
    id: 'ix-ms-1',
    kind: 'multi_select',
    level: 'A2',
    skillId: 'a2-connectors',
    topic: 'Motivo, finalidade e prazo',
    passage: 'Dev Note: "We delayed the patch until Friday because of a memory leak, to guarantee 60 FPS on older laptops."',
    prompt: 'Marque TODAS as informações verdadeiras segundo a nota acima:',
    options: [
      'O motivo do adiamento foi um vazamento de memória.',
      'O objetivo do adiamento é garantir 60 FPS em notebooks mais antigos.',
      'O patch já foi lançado na segunda-feira.',
      'O lançamento foi adiado até sexta-feira.'
    ],
    correctIndices: [0, 1, 3],
    hint: 'Separe "until Friday" (prazo), "because of..." (motivo) e "to guarantee..." (objetivo).',
    explanation: 'As três afirmações corretas separam exatamente prazo (until Friday), causa (because of a memory leak) e finalidade (to guarantee 60 FPS).',
    errorCause: 'interpretation'
  },
  {
    id: 'ix-ms-2',
    kind: 'multi_select',
    level: 'B1',
    skillId: 'b1-conditionals',
    topic: 'Condições e exceções de equipamento',
    passage: 'Armor Passive: "Restores 15 HP per second while standing in water, unless you are inflicted with Frostbite. Even if your shield breaks, fire resistance remains active."',
    prompt: 'Marque TODAS as afirmações corretas sobre a armadura:',
    options: [
      'Ela cura 15 de vida por segundo na água quando NÃO há Frostbite.',
      'Se o personagem estiver com Frostbite na água, a cura NÃO funciona.',
      'Se o escudo quebrar, a resistência a fogo desaparece imediatamente.',
      'Mesmo com o escudo quebrado, a resistência a fogo continua ativa.'
    ],
    correctIndices: [0, 1, 3],
    hint: 'Troque "unless" por "a menos que / se não" e observe "Even if" ("mesmo que").',
    explanation: '"Unless you are inflicted with Frostbite" bloqueia a cura durante Frostbite; "Even if your shield breaks" mantém a resistência a fogo intacta.',
    errorCause: 'condition_exception'
  },
  {
    id: 'ix-ms-3',
    kind: 'multi_select',
    level: 'B2',
    skillId: 'b2-critical-reading',
    topic: 'Leitura crítica de relatório técnico',
    passage: 'Postmortem: "Although error rates spiked shortly after the UI deploy, logs confirmed the outage was actually caused by an expired TLS certificate rather than frontend code."',
    prompt: 'Marque TODAS as conclusões válidas pelo texto:',
    options: [
      'Os erros dispararam logo após o deploy de frontend, criando coincidência temporal.',
      'A causa real confirmada pelos logs foi um certificado TLS expirado.',
      'O código de frontend causou diretamente a queda.',
      'A correlação temporal inicial não significava causalidade do frontend.'
    ],
    correctIndices: [0, 1, 3],
    hint: 'Observe o contraste "Although..." e a correção "actually ... rather than frontend code".',
    explanation: '"Rather than frontend code" isenta o frontend e atribui a queda ao certificado TLS expirado, apesar da coincidência de horário.',
    errorCause: 'interpretation'
  },
  {
    id: 'ix-ms-4',
    kind: 'multi_select',
    level: 'C1',
    skillId: 'c1-inversions',
    topic: 'Inversões e nuances em resenha C1',
    passage: 'Review: "Not only did the expansion overhaul combat pacing, but it also avoided padding its map with repetitive fetch quests — albeit at the cost of a shorter campaign."',
    prompt: 'Marque TODAS as afirmações fiéis à resenha:',
    options: [
      'A expansão reformulou o ritmo de combate.',
      'Ela evitou encher o mapa com missões repetitivas de buscar itens.',
      'Como contrapartida, a campanha ficou mais curta.',
      'O crítico achou a expansão longa demais e cheia de missões repetitivas.'
    ],
    correctIndices: [0, 1, 2],
    hint: '"Not only did... but also..." soma dois elogios; "albeit at the cost of..." adiciona uma ressalva.',
    explanation: 'A frase elogia o combate e a ausência de preenchimento artificial, ponderando apenas ("albeit") que a campanha é mais curta.',
    errorCause: 'grammar'
  },

  // ---------- 3. ASSOCIAÇÃO DE PARES (4) ----------
  {
    id: 'ix-pm-1',
    kind: 'pair_match',
    level: 'A1',
    skillId: 'a1-frequency',
    topic: 'Régua real de frequência',
    prompt: 'Associe cada expressão de frequência em inglês ao seu significado exato:',
    pairs: [
      { id: 'p1', left: 'hardly ever', right: 'quase nunca (~5%)' },
      { id: 'p2', left: 'usually', right: 'geralmente (~80%)' },
      { id: 'p3', left: 'always', right: 'sempre (100%)' },
      { id: 'p4', left: 'never', right: 'nunca (0%)' }
    ],
    hint: '"Hardly ever" carrega sentido negativo mesmo sem "not".',
    explanation: 'Dominar essa escala impede o erro clássico de confundir "usually" com "sempre" e "hardly ever" com "com dificuldade".',
    errorCause: 'vocabulary'
  },
  {
    id: 'ix-pm-2',
    kind: 'pair_match',
    level: 'B1',
    skillId: 'b1-phrasal-verbs',
    topic: 'Phrasal verbs campeões de séries',
    prompt: 'Associe cada phrasal verb ao significado real usado em diálogos e filmes:',
    pairs: [
      { id: 'p1', left: 'figure out', right: 'decifrar / entender como resolver' },
      { id: 'p2', left: 'turn out', right: 'acabar se revelando' },
      { id: 'p3', left: 'pull off', right: 'conseguir realizar algo difícil' },
      { id: 'p4', left: 'bring up', right: 'trazer um assunto à tona' }
    ],
    hint: 'Trate verbo + partícula como um bloco único de sentido.',
    explanation: 'Esses quatro phrasal verbs aparecem em quase todo episódio de série e cutscene de RPG moderno.',
    errorCause: 'idiom'
  },
  {
    id: 'ix-pm-3',
    kind: 'pair_match',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    topic: 'Falsos cognatos perigosos',
    prompt: 'Associe cada falso cognato em inglês ao seu significado verdadeiro:',
    pairs: [
      { id: 'p1', left: 'actually', right: 'na verdade / de fato' },
      { id: 'p2', left: 'pretend', right: 'fingir' },
      { id: 'p3', left: 'comprehensive', right: 'abrangente / completo' },
      { id: 'p4', left: 'resume', right: 'retomar / continuar' }
    ],
    hint: 'Nenhum desses quatro significa o que a aparência em português sugere!',
    explanation: 'Confundir "pretend" (fingir) ou "comprehensive" (abrangente) inverte completamente a leitura de textos técnicos e roteiros.',
    errorCause: 'false_cognate'
  },
  {
    id: 'ix-pm-4',
    kind: 'pair_match',
    level: 'C1',
    skillId: 'c1-register',
    topic: 'Gírias modernas e inglês britânico',
    prompt: 'Associe cada expressão coloquial/UK ao seu sentido natural:',
    pairs: [
      { id: 'p1', left: 'no-brainer', right: 'escolha óbvia sem precisar pensar' },
      { id: 'p2', left: 'sketchy / dodgy', right: 'suspeito / pouco confiável' },
      { id: 'p3', left: 'reckon (UK)', right: 'achar / acreditar' },
      { id: 'p4', left: 'gutted (UK)', right: 'arrasado / muito decepcionado' }
    ],
    hint: 'Reckon e gutted são muito comuns em séries britânicas e RPGs medievais.',
    explanation: 'Reconhecer variações de registro (US informal + UK) evita travamentos em podcasts, fóruns e cinema britânico.',
    errorCause: 'vocabulary'
  },

  // ---------- 4. ORDENAÇÃO CRONOLÓGICA / BLOCOS (4) ----------
  {
    id: 'ix-ord-1',
    kind: 'order_sequence',
    level: 'A2',
    skillId: 'b1-cause-effect',
    topic: 'Ordem cronológica em instruções técnicas',
    passage: 'Upgrade Guide: "Before running the migration script, make sure you back up the database. Once the script finishes, restart the worker and verify the health check."',
    prompt: 'Ordene as etapas na ORDEM EXATA em que devem ser executadas (1º ao 4º):',
    correctOrder: [
      'Fazer backup do banco de dados',
      'Executar o script de migração',
      'Reiniciar o worker',
      'Verificar o health check'
    ],
    hint: '"Before running X, back up Y" coloca Y ANTES de X; "Once X finishes..." coloca o restante depois.',
    explanation: 'A ordem das palavras na frase não é a ordem cronológica: "Before running" joga o backup para o 1º lugar.',
    errorCause: 'detail_attention'
  },
  {
    id: 'ix-ord-2',
    kind: 'order_sequence',
    level: 'B1',
    skillId: 'b2-past-perfect',
    topic: 'Linha do tempo com Past Perfect',
    passage: 'Detective Report: "By the time the patrol reached the docks, the smuggler had already loaded the crates onto a speedboat. Ten minutes later, the coast guard spotted the flare."',
    prompt: 'Coloque os fatos na ordem cronológica REAL em que aconteceram:',
    correctOrder: [
      'O contrabandista carregou as caixas na lancha',
      'A patrulha chegou às docas',
      'A guarda costeira avistou o sinalizador'
    ],
    hint: 'O verbo em "had already loaded" (Past Perfect) ocorreu ANTES de "reached".',
    explanation: '"By the time A happened, B had already happened" sempre coloca B como o evento mais antigo na linha do tempo.',
    errorCause: 'verb_tense'
  },
  {
    id: 'ix-ord-3',
    kind: 'order_sequence',
    level: 'B2',
    skillId: 'b1-cause-effect',
    topic: 'Sequência de combate em RPG',
    passage: 'Boss Guide: "While the crystal shield holds, stay behind cover. As soon as the boss overheats, shatter the core before the shield regenerates."',
    prompt: 'Ordene a sequência correta de ação durante a luta:',
    correctOrder: [
      'Permanecer atrás de cobertura enquanto o escudo está ativo',
      'Aguardar o chefe superaquecer',
      'Destruir o núcleo imediatamente',
      'Evitar que o escudo se regenere antes do golpe'
    ],
    hint: '"While" = ação paralela inicial; "As soon as" = gatilho imediato; "before" = limite final.',
    explanation: 'Guias de chefe em inglês encadeiam "while", "as soon as" e "before" para descrever janelas de dano exatas.',
    errorCause: 'condition_exception'
  },
  {
    id: 'ix-ord-4',
    kind: 'order_sequence',
    level: 'B2',
    skillId: 'b2-complex-structures',
    topic: 'Decodificação de blocos semânticos',
    passage: 'Target sentence: "Unless the bridge is closed, deliver the crates before sunset."',
    prompt: 'Ordene os blocos semânticos para reconstruir a estrutura natural da frase acima:',
    correctOrder: [
      'Unless the bridge is closed, (exceção)',
      'deliver (ação imperativa)',
      'the crates (alvo/objeto)',
      'before sunset. (prazo limite)'
    ],
    hint: 'A frase abre com a exceção ("Unless..."), seguida de verbo imperativo, objeto e prazo.',
    explanation: 'Enxergar frases em 4 blocos (exceção → ação → alvo → prazo) elimina a leitura travada palavra por palavra.',
    errorCause: 'grammar'
  },

  // ---------- 5. PREENCHIMENTO POR BANCO DE PALAVRAS (CLOZE TAP) (4) ----------
  {
    id: 'ix-clz-1',
    kind: 'cloze_bank',
    level: 'A2',
    skillId: 'a2-connectors',
    topic: 'By vs. Until e Because vs. To',
    prompt: 'Complete as lacunas clicando nas palavras corretas do banco para manter o sentido exato:',
    template: 'Hold the gate {{0}} dawn, and send the scout {{1}} noon {{2}} warn the capital.',
    answers: ['until', 'by', 'to'],
    distractors: ['because', 'for'],
    hint: 'Duração contínua = until · Prazo máximo = by · Finalidade antes de verbo = to.',
    explanation: '"Until dawn" (continuamente até amanhecer), "by noon" (no máximo até 12h) e "to warn" (finalidade: para avisar).',
    errorCause: 'grammar'
  },
  {
    id: 'ix-clz-2',
    kind: 'cloze_bank',
    level: 'B1',
    skillId: 'b1-conditionals',
    topic: 'Unless, In Case e Even If',
    prompt: 'Escolha os conectores que expressam prevenção, exceção e concessão:',
    template: 'Pack spare batteries {{0}} the flashlight dies. The door will stay sealed {{1}} you insert the keycard, {{2}} you reset the panel.',
    answers: ['in case', 'unless', 'even if'],
    distractors: ['because of', 'until'],
    hint: 'Precaução = in case · "Se não" = unless · "Mesmo que não adiante" = even if.',
    explanation: 'Separar "in case" (prevenção), "unless" (exceção necessária) e "even if" (não altera o bloqueio) evita erros graves em regras.',
    errorCause: 'condition_exception'
  },
  {
    id: 'ix-clz-3',
    kind: 'cloze_bank',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    topic: 'Despite, Whereas e The Latter',
    prompt: 'Complete o trecho técnico com os conectores de nível B2 adequados:',
    template: '{{0}} the tight deadline, we tested Redis and Postgres; {{1}} offered stronger durability, {{2}} the former was faster for ephemeral sessions.',
    answers: ['Despite', 'the latter', 'whereas'],
    distractors: ['Although', 'unless'],
    hint: '"The tight deadline" é substantivo (sem verbo) → Despite. Postgres foi o último citado → the latter.',
    explanation: '"Despite" + substantivo, "the latter" retoma o segundo item (Postgres) e "whereas" contrasta com o primeiro.',
    errorCause: 'grammar'
  },
  {
    id: 'ix-clz-4',
    kind: 'cloze_bank',
    level: 'C1',
    skillId: 'c1-collocations',
    topic: 'Collocations avançadas C1',
    prompt: 'Selecione os blocos corretos para completar a análise editorial:',
    template: 'Cutting corners on security can {{0}} immediately, whereas writing clean tests tends to {{1}} in the {{2}}.',
    answers: ['backfire', 'pay off', 'long run'],
    distractors: ['gloss over', 'short cut'],
    hint: 'Sair pela culatra = backfire · Dar retorno = pay off · No longo prazo = in the long run.',
    explanation: 'Reconhecer essas três collocations de imediato acelera artigos técnicos, ensaios e cinema C1.',
    errorCause: 'idiom'
  },

  // ---------- 6. SELEÇÃO DE EVIDÊNCIA EM PARÁGRAFO (4) ----------
  {
    id: 'ix-ev-1',
    kind: 'evidence_highlight',
    level: 'A2',
    skillId: 'a2-simple-past',
    topic: 'Localizar evidência em narrativa',
    prompt: 'Clique na FRASE EXATA do parágrafo que explica por que o farol apagou:',
    sentences: [
      'The coastal village relied on the old lighthouse for decades.',
      'Last winter, a fierce storm tore off the iron roof and flooded the generator room.',
      'Local fishermen repaired the stairs the following week.',
      'Today, tourists still climb the tower to watch whales offshore.'
    ],
    correctSentenceIndex: 1,
    hint: 'Procure o trecho no passado que descreve o dano ao gerador.',
    explanation: 'A frase 2 ("a fierce storm tore off the iron roof and flooded the generator room") traz a causa direta do apagão.',
    errorCause: 'detail_attention'
  },
  {
    id: 'ix-ev-2',
    kind: 'evidence_highlight',
    level: 'B1',
    skillId: 'b1-passive-voice',
    topic: 'Localizar restrição em documentação de API',
    prompt: 'Clique na FRASE EXATA que informa quando o cache é invalidado automaticamente:',
    sentences: [
      'Client applications may cache public catalog endpoints for up to fifteen minutes.',
      'Authenticated profile payloads include user-specific preferences and active permissions.',
      'Whenever a write mutation succeeds, related edge caches are purged automatically within two seconds.',
      'Developers can inspect cache hits by reading the X-Cache response header.'
    ],
    correctSentenceIndex: 2,
    hint: 'Procure voz passiva com "purged automatically" ligada a uma condição temporal ("Whenever").',
    explanation: 'A frase 3 indica exatamente o gatilho ("Whenever a write mutation succeeds") e a ação automática ("are purged automatically").',
    errorCause: 'interpretation'
  },
  {
    id: 'ix-ev-3',
    kind: 'evidence_highlight',
    level: 'B2',
    skillId: 'b2-reported-speech',
    topic: 'Distinguir rumor não confirmado de fato',
    prompt: 'Clique na FRASE EXATA em que o texto marca uma alegação NÃO confirmada (atribuída a terceiros):',
    sentences: [
      'The studio confirmed that server maintenance will conclude at 14:00 UTC.',
      'Three regional data centers received hardware upgrades over the past quarter.',
      'Unverified forum posts allegedly claim that a secret expansion will drop next Tuesday.',
      'Official patch notes are always published directly on the developer portal.'
    ],
    correctSentenceIndex: 2,
    hint: 'Procure marcadores de distanciamento editorial como "Unverified", "allegedly" e "claim".',
    explanation: 'A frase 3 usa três sinais claros de não confirmação: "Unverified", "allegedly" e "claim".',
    errorCause: 'interpretation'
  },
  {
    id: 'ix-ev-4',
    kind: 'evidence_highlight',
    level: 'C1',
    skillId: 'c1-subtext',
    topic: 'Detectar ironia / subtexto em diálogo C1',
    prompt: 'Clique na FRASE EXATA do trecho que contém sarcasmo ou crítica indireta:',
    sentences: [
      'The committee spent six months debating the color palette of the internal dashboard.',
      'Meanwhile, customer ticket queues doubled because the search bar remained broken.',
      'When the redesign finally shipped, the lead engineer remarked, "Truly visionary — now users can admire prettier buttons while waiting for broken queries."',
      'The following morning, management reprioritized search indexing.'
    ],
    correctSentenceIndex: 2,
    hint: 'Observe o contraste entre um elogio grandioso ("Truly visionary") e o problema real citado logo em seguida.',
    explanation: 'A frase 3 usa sarcasmo direto ("Truly visionary" contrastado com "waiting for broken queries") para criticar a má priorização.',
    errorCause: 'interpretation'
  }
];
