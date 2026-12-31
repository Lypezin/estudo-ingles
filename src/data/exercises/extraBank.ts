import type { ExerciseItem } from '../../types';

/**
 * Expansão v4 do banco de exercícios receptivos (172 questões inéditas A1 -> C1),
 * garantindo cobertura completa e mínima de 4+ questões para todas as 48 habilidades
 * da SKILL_TREE, com distribuição equilibrada de gabarito e contextos autênticos
 * (jogos/RPGs, séries/filmes, engenharia de software, artigos e cotidiano).
 */
export const EXTRA_EXERCISES: ExerciseItem[] = [
  // ===================== FUNDAMENTOS A1 (37) =====================

  // --- a1-pronouns (week 1) ---
  {
    id: 'ex-v4-001',
    level: 'A1',
    week: 1,
    skillId: 'a1-pronouns',
    topic: 'Pronomes objeto em diálogo de cooperação',
    type: 'dialogue',
    prompt: 'Chat de jogo cooperativo: "The sniper is aiming at us, not at them — revive me behind the wall!" Quem está na mira do atirador?',
    options: [
      'Apenas os inimigos atrás do muro',
      'Os outros jogadores ("them")',
      'O grupo de quem fala ("us")',
      'Ninguém está na mira'
    ],
    correctIndex: 2,
    explanation: '"Aiming at us, not at them" indica que o alvo somos nós (o grupo de quem fala), e não eles.',
    wrongReasons: [
      'Os inimigos não são citados como alvo do sniper.',
      '"Not at them" exclui explicitamente "eles".',
      'Correto!',
      'O verbo "is aiming" confirma que há mira ativa.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Jogos A1'
  },
  {
    id: 'ex-v4-002',
    level: 'A1',
    week: 1,
    skillId: 'a1-pronouns',
    topic: 'Sujeito obrigatório "it" em avisos técnicos',
    type: 'sentence_cloze',
    prompt: 'Documentação de instalação: "Download the ZIP file first. ___ takes two minutes to unpack on older laptops." Qual pronome completa corretamente?',
    options: [
      'It (referindo-se ao processo de descompactar)',
      'They (referindo-se a duas pessoas)',
      'Him (pronome objeto masculino)',
      'Us (pronome objeto plural)'
    ],
    correctIndex: 0,
    explanation: 'Em inglês, frases de tempo/duração exigem sujeito explícito: "It takes two minutes..." (Leva dois minutos).',
    wrongReasons: [
      'Correto!',
      '"Takes" está no singular e não se refere a pessoas.',
      '"Him" só atua como objeto de pessoa masculina.',
      '"Us" é pronome objeto, nunca sujeito.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-003',
    level: 'A1',
    week: 1,
    skillId: 'a1-pronouns',
    topic: 'Referência pronominal em legenda de série',
    type: 'detail',
    prompt: 'Legenda de série: "Clara gave Marcus her spare key so he could lock the office for her." De quem era a chave reserva?',
    options: [
      'De Marcus',
      'Do porteiro do prédio',
      'De ambos os colegas',
      'De Clara ("her spare key")'
    ],
    correctIndex: 3,
    explanation: '"Her spare key" refere-se a Clara (posse feminina singular), que entregou a chave para Marcus trancar o escritório.',
    wrongReasons: [
      'Se fosse de Marcus, o texto diria "his spare key".',
      'Nenhum porteiro aparece na fala.',
      'Posse conjunta seria "their spare key".',
      'Correto!'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Legendas A1'
  },

  // --- a1-to-be (week 1) ---
  {
    id: 'ex-v4-004',
    level: 'A1',
    week: 1,
    skillId: 'a1-to-be',
    topic: 'Contrações They\'re vs. Their em interface',
    type: 'context_interpretation',
    prompt: 'Tela de seleção de facção: "The Iron Clan is strong. They\'re slow in swamps, but their shields block fire." Qual afirmação está correta?',
    options: [
      'Os escudos deles são lentos no pântano',
      'Eles são lentos em pântanos, mas os escudos deles bloqueiam fogo',
      'Eles não possuem escudos contra fogo',
      'O clã de ferro é rápido em pântanos'
    ],
    correctIndex: 1,
    explanation: '"They\'re" = they are (eles são lentos); "their shields" = os escudos deles (posse).',
    wrongReasons: [
      'Quem é lento é o clã ("they\'re slow"), não os escudos.',
      'Correto!',
      'Os escudos bloqueiam fogo ("block fire").',
      '"Slow" significa lento, não rápido.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A1'
  },
  {
    id: 'ex-v4-005',
    level: 'A1',
    week: 1,
    skillId: 'a1-to-be',
    topic: 'Verbo To Be negativo em status de servidor',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: A mensagem "The login servers aren\'t down; the issue is on your local Wi-Fi" informa que os servidores de login estão fora do ar.',
    options: [
      'Falso — "aren\'t down" significa que os servidores NÃO estão fora do ar',
      'Verdadeiro — os servidores estão totalmente desligados'
    ],
    correctIndex: 0,
    explanation: '"Aren\'t down" = are not down (não estão fora do ar). O problema está no Wi-Fi local.',
    wrongReasons: [
      'Correto!',
      'Ignora a contração negativa "aren\'t".'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-006',
    level: 'A1',
    week: 1,
    skillId: 'a1-to-be',
    topic: 'Distinguir You\'re vs. Your em tutorial',
    type: 'sentence_cloze',
    prompt: 'Aviso no HUD: "___ stamina bar is almost empty, so ___ too tired to climb this cliff." Qual par preenche corretamente?',
    options: [
      "You're / your",
      'Your / your',
      "Your / you're",
      "You're / you're"
    ],
    correctIndex: 2,
    explanation: '"Your stamina bar" (sua barra — posse) + "you\'re too tired" (you are — você está cansado demais).',
    wrongReasons: [
      'Inverte posse com verbo to be.',
      'A segunda lacuna precisa de sujeito + verbo ("you are").',
      'Correto!',
      'A primeira lacuna precede um substantivo e exige possessivo "your".'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos A1'
  },
  {
    id: 'ex-v4-007',
    level: 'A1',
    week: 1,
    skillId: 'a1-to-be',
    topic: 'Contrações com \'s (is vs. posse)',
    type: 'meaning_match',
    prompt: 'Legenda de filme: "He\'s late again, and Sam\'s taxi is stuck in traffic." O que o "\'s" indica em cada palavra?',
    options: [
      'Posse em ambas as palavras',
      'Plural em "He\'s" e verbo em "Sam\'s"',
      'Passado em ambas as palavras',
      '"He is" (verbo to be) na primeira e posse ("o táxi de Sam") na segunda'
    ],
    correctIndex: 3,
    explanation: '"He\'s late" = He is late (estado); "Sam\'s taxi" = o táxi de Sam (caso possessivo antes de substantivo).',
    wrongReasons: [
      '"He\'s" nunca expressa posse (posse masculina é "his").',
      'Pronomes não recebem plural com \'s.',
      'Ambas as cláusulas estão no presente.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A1'
  },

  // --- a1-articles (week 1) ---
  {
    id: 'ex-v4-008',
    level: 'A1',
    week: 1,
    skillId: 'a1-articles',
    topic: 'Artigo definido "the" vs. indefinido "a/an"',
    type: 'context_interpretation',
    prompt: 'Nota de missão: "Find an empty bottle in the kitchen, then fill it at the silver fountain." O jogador precisa achar uma garrafa específica ou qualquer uma?',
    options: [
      'Qualquer garrafa vazia na cozinha específica, para encher na fonte prateada específica',
      'Uma garrafa prateada específica em qualquer cozinha',
      'Todas as garrafas da cidade',
      'Uma fonte qualquer fora da vila'
    ],
    correctIndex: 0,
    explanation: '"An empty bottle" = qualquer garrafa vazia (indefinido); "the kitchen" e "the silver fountain" = locais específicos.',
    wrongReasons: [
      'Correto!',
      'Inverte os artigos: a garrafa é indefinida ("an") e a cozinha é específica ("the").',
      '"An" refere-se a apenas uma unidade.',
      '"The silver fountain" aponta uma fonte específica.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A1'
  },
  {
    id: 'ex-v4-009',
    level: 'A1',
    week: 1,
    skillId: 'a1-articles',
    topic: 'Artigo zero para conceitos gerais no plural',
    type: 'paraphrase',
    prompt: 'Artigo de tecnologia: "Solid-state drives boot faster than old hard drives." Por que não há "the" antes de "Solid-state drives"?',
    options: [
      'Porque a frase fala apenas de um SSD quebrado',
      'Porque o texto fala de SSDs e HDs em geral, como categoria ampla',
      'Porque "drives" é um verbo no presente',
      'Porque o inglês proíbe usar "the" no início da frase'
    ],
    correctIndex: 1,
    explanation: 'Substantivos plurais sem artigo ("artigo zero") expressam generalizações sobre toda uma categoria.',
    wrongReasons: [
      'Um item específico no singular usaria "the".',
      'Correto!',
      'Aqui "drives" é substantivo plural (unidades de armazenamento).',
      'O inglês usa "the" no início normalmente quando o referente é específico.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-010',
    level: 'A1',
    week: 1,
    skillId: 'a1-articles',
    topic: 'Escolha de "an" pelo som vocálico (hour / USB)',
    type: 'sentence_cloze',
    prompt: 'Guia de viagem: "The museum opens in ___ hour, so let\'s grab ___ quick coffee across the street." Qual opção completa corretamente?',
    options: [
      'a / an',
      'the / an',
      'an / a',
      'an / an'
    ],
    correctIndex: 2,
    explanation: '"Hour" tem "h" mudo (som de vogal -> "an hour"); "quick" começa com som consonantal -> "a quick coffee".',
    wrongReasons: [
      'Ignora o "h" mudo de "hour" e usa "an" antes de som consonantal.',
      '"An quick" viola a regra de som vocálico.',
      'Correto!',
      '"Quick" não inicia com som de vogal.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano A1'
  },
  {
    id: 'ex-v4-011',
    level: 'A1',
    week: 1,
    skillId: 'a1-articles',
    topic: 'Mudança de "a" para "the" na segunda menção',
    type: 'detail',
    prompt: 'Resumo de episódio: "A detective finds a coded notebook in a locker. The notebook belongs to a missing pilot." O que "The notebook" retoma?',
    options: [
      'Um caderno novo diferente do primeiro',
      'O armário do aeroporto',
      'Qualquer livro de aviação',
      'O mesmo caderno codificado mencionado na primeira frase'
    ],
    correctIndex: 3,
    explanation: 'A primeira menção usa "a coded notebook"; quando o objeto já é conhecido pelo leitor, passa para "the notebook".',
    wrongReasons: [
      '"The" liga diretamente ao item já apresentado.',
      '"Locker" é o armário, não o caderno.',
      'O artigo "the" especifica o caderno achado no armário.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Séries A1'
  },

  // --- a1-plurals (week 1) ---
  {
    id: 'ex-v4-012',
    level: 'A1',
    week: 1,
    skillId: 'a1-plurals',
    topic: 'Plurais terminados em -ies e -es',
    type: 'word_match',
    prompt: 'Registro de combate: "Two spies disabled the security boxes and cleared all three batteries." Quais são as formas no singular das três palavras sublinhadas (spies, boxes, batteries)?',
    options: [
      'spy, box, battery',
      'spie, boxe, batter',
      'spi, boxs, batteri',
      'spye, box, batterye'
    ],
    correctIndex: 0,
    explanation: 'Consoante + y vira -ies (spy -> spies, battery -> batteries); palavras terminadas em -x recebem -es (box -> boxes).',
    wrongReasons: [
      'Correto!',
      'Formas inexistentes no inglês padrão.',
      'Ortografia incorreta para os três substantivos.',
      'Não existe -ye no singular dessas palavras.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos A1'
  },
  {
    id: 'ex-v4-013',
    level: 'A1',
    week: 1,
    skillId: 'a1-plurals',
    topic: 'Plurais irregulares (men, women, children, feet)',
    type: 'detail',
    prompt: 'Legenda de documentário: "The bridge stands thirty feet above the canyon and carries hundreds of people every morning." Qual unidade e público o texto descreve?',
    options: [
      'Trinta passos de uma única pessoa',
      'Trinta pés de altura e centenas de pessoas',
      'Três metros e dez pessoas',
      'Trinta pés de largura sem pedestres'
    ],
    correctIndex: 1,
    explanation: '"Feet" é o plural irregular de "foot" (medida de altura/comprimento); "people" é o plural de "person".',
    wrongReasons: [
      '"Hundreds of people" significa centenas de pessoas, não uma.',
      'Correto!',
      'Os números citados são thirty (30) e hundreds (centenas).',
      '"Above the canyon" indica altura, e há centenas de pessoas.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Artigos A1'
  },
  {
    id: 'ex-v4-014',
    level: 'A1',
    week: 1,
    skillId: 'a1-plurals',
    topic: 'Distinguir -s de plural vs. -s de verbo no presente',
    type: 'multiple_choice',
    prompt: 'Leia: "This app tracks daily habits and exports clean charts." Qual palavra termina com -s porque é um SUBSTANTIVO NO PLURAL?',
    options: [
      'tracks e exports',
      'Apenas tracks',
      'habits e charts',
      'Apenas exports'
    ],
    correctIndex: 2,
    explanation: '"Tracks" (monitora) e "exports" (exporta) são verbos concordando com "This app"; "habits" e "charts" são substantivos plurais.',
    wrongReasons: [
      'Ambos são verbos na 3ª pessoa do singular.',
      '"Tracks" é verbo (monitora).',
      'Correto!',
      '"Exports" é verbo (exporta).'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-015',
    level: 'A1',
    week: 1,
    skillId: 'a1-plurals',
    topic: 'Substantivos incontáveis comuns (information, software, equipment)',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: Em "The guide offers useful advice and free software for beginners", "advice" e "software" não levam -s porque são incontáveis em inglês.',
    options: [
      'Falso — faltou colocar -s em softwares e advices',
      'Verdadeiro — ambos funcionam como incontáveis sem plural em -s'
    ],
    correctIndex: 1,
    explanation: 'Em inglês padrão, "advice", "information", "equipment" e "software" são incontáveis e não recebem -s.',
    wrongReasons: [
      'Em inglês técnico, "softwares" e "advices" são formas incorretas.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },

  // --- a1-simple-present (week 1) ---
  {
    id: 'ex-v4-016',
    level: 'A1',
    week: 1,
    skillId: 'a1-simple-present',
    topic: 'Descrição de habilidade passiva em RPG',
    type: 'menu_description',
    prompt: 'Tooltip de item: "Silver Amulet: Grants +10 magic defense. Converts 5% of damage taken into mana." O que o amuleto faz quando você leva dano?',
    options: [
      'Converte 5% do dano sofrido em mana e dá +10 de defesa mágica',
      'Remove 10 pontos da sua mana',
      'Bloqueia 100% de qualquer dano físico',
      'Só funciona uma vez por semana'
    ],
    correctIndex: 0,
    explanation: '"Grants" = concede; "converts 5% of damage taken into mana" = transforma 5% do dano recebido em mana.',
    wrongReasons: [
      'Correto!',
      'Ele gera mana, não remove.',
      'Concede +10 de defesa mágica, não imunidade física total.',
      'Não há limite semanal mencionado.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos A1'
  },
  {
    id: 'ex-v4-017',
    level: 'A1',
    week: 1,
    skillId: 'a1-simple-present',
    topic: 'Comportamento fixo em README de software',
    type: 'instruction_analysis',
    prompt: 'README: "The script reads config.json on startup and saves a backup inside the logs folder." O que o script executa automaticamente ao iniciar?',
    options: [
      'Apaga o arquivo config.json',
      'Lê o arquivo config.json e salva um backup na pasta logs',
      'Envia a pasta logs por e-mail',
      'Pede para o usuário digitar uma senha'
    ],
    correctIndex: 1,
    explanation: 'Verbos no Simple Present ("reads", "saves") descrevem o comportamento fixo do programa toda vez que inicia.',
    wrongReasons: [
      '"Reads" significa lê, não apaga.',
      'Correto!',
      'Não menciona envio por e-mail.',
      'Não cita senha.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-018',
    level: 'A1',
    week: 1,
    skillId: 'a1-simple-present',
    topic: 'Rotina diária em diálogo cotidiano',
    type: 'detail',
    prompt: 'Diálogo: "My sister opens the bakery at six, bakes fresh bread, and closes at four." A que horas a padaria fecha?',
    options: [
      'Às seis da manhã',
      'Ao meio-dia',
      'Às quatro horas',
      'Às dez da noite'
    ],
    correctIndex: 2,
    explanation: '"Opens... at six" (abre às 6) e "closes at four" (fecha às 4).',
    wrongReasons: [
      'Seis é o horário de abertura.',
      'Não menciona meio-dia.',
      'Correto!',
      'Não cita dez da noite.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Cotidiano A1'
  },
  {
    id: 'ex-v4-019',
    level: 'A1',
    week: 1,
    skillId: 'a1-simple-present',
    topic: 'Verbos de estado fixo em artigos científicos',
    type: 'main_idea',
    prompt: 'Artigo de astronomia: "Mars orbits the Sun in 687 Earth days and holds two tiny moons, Phobos and Deimos." Qual é a ideia principal da frase?',
    options: [
      'Marte está perdendo suas luas hoje',
      'Astronautas construíram uma base em Phobos',
      'A Terra orbita Marte em 687 dias',
      'Descreve características permanentes de Marte: período orbital e suas duas luas'
    ],
    correctIndex: 3,
    explanation: 'O Simple Present ("orbits", "holds") apresenta fatos astronômicos permanentes sobre o planeta Marte.',
    wrongReasons: [
      'Não há menção de perda de luas.',
      'Não menciona astronautas nem base.',
      'Marte orbita o Sol, não o contrário.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Artigos A1'
  },

  // --- a1-negatives (week 2) ---
  {
    id: 'ex-v4-020',
    level: 'A1',
    week: 2,
    skillId: 'a1-negatives',
    topic: 'Aviso negativo em menu de jogo',
    type: 'exception',
    prompt: 'Tela de pausa: "Quick Save works in towns and roads, but it doesn\'t work during boss fights." Onde o Quick Save falha?',
    options: [
      'Durante batalhas contra chefes',
      'Dentro das cidades',
      'Nas estradas do mapa',
      'No menu principal'
    ],
    correctIndex: 0,
    explanation: '"Doesn\'t work during boss fights" marca a exceção exata em que o salvamento rápido fica bloqueado.',
    wrongReasons: [
      'Correto!',
      'Em cidades ("in towns") ele funciona.',
      'Nas estradas ("roads") ele funciona.',
      'O menu principal não é citado.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Jogos A1'
  },
  {
    id: 'ex-v4-021',
    level: 'A1',
    week: 2,
    skillId: 'a1-negatives',
    topic: 'Negação com "don\'t" em instruções de CLI',
    type: 'instruction_analysis',
    prompt: 'Guia de Git: "Do not share your .env file in public repositories. Beginners often forget this rule." O que o guia proíbe?',
    options: [
      'Criar um arquivo .env local',
      'Compartilhar o arquivo .env em repositórios públicos',
      'Usar Git para projetos iniciantes',
      'Ler arquivos de configuração'
    ],
    correctIndex: 1,
    explanation: '"Do not share..." é um imperativo negativo direto proibindo publicar o arquivo .env.',
    wrongReasons: [
      'O aviso proíbe compartilhar em público, não criar localmente.',
      'Correto!',
      'Não proíbe usar Git.',
      'Não proíbe leitura local.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-022',
    level: 'A1',
    week: 2,
    skillId: 'a1-negatives',
    topic: 'Diferenciar negação simples de obrigação',
    type: 'dialogue',
    prompt: 'Legenda de filme: "I don\'t hate winter — I just don\'t like driving in heavy snow." Como o personagem se sente sobre o inverno?',
    options: [
      'Ele odeia completamente o inverno',
      'Ele adora dirigir na neve pesada',
      'Ele não odeia o inverno; apenas não gosta de dirigir em neve pesada',
      'Ele nunca dirige em nenhuma estação'
    ],
    correctIndex: 2,
    explanation: 'As duas negações ("don\'t hate" e "just don\'t like driving...") restringem o incômodo apenas a dirigir na neve.',
    wrongReasons: [
      '"I don\'t hate winter" nega exatamente isso.',
      'Ele afirma que não gosta ("don\'t like").',
      'Correto!',
      'Ele especifica apenas neve pesada.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A1'
  },

  // --- a1-questions (week 2) ---
  {
    id: 'ex-v4-023',
    level: 'A1',
    week: 2,
    skillId: 'a1-questions',
    topic: 'Pergunta com Does + verbo principal no infinitivo',
    type: 'dialogue',
    prompt: 'Suporte técnico: "Does your monitor support 144Hz over HDMI?" — "Only over DisplayPort." O que o suporte perguntou?',
    options: [
      'Se o monitor tem tela quebrada',
      'Se o cabo HDMI é muito curto',
      'Qual é o preço do monitor',
      'Se o monitor suporta 144Hz usando cabo HDMI'
    ],
    correctIndex: 3,
    explanation: '"Does" apenas sinaliza pergunta na 3ª pessoa do singular; o verbo principal é "support" (suportar).',
    wrongReasons: [
      'Não menciona defeito na tela.',
      'Não fala do tamanho do cabo.',
      'Não pergunta sobre preço.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-024',
    level: 'A1',
    week: 2,
    skillId: 'a1-questions',
    topic: 'Pergunta com To Be invertido (Is / Are)',
    type: 'dialogue',
    prompt: 'Cena de RPG: "Are the bridge guards friendly?" — "Not at night. Wait until sunrise." O que o jogador perguntou?',
    options: [
      'Se os guardas da ponte são amigáveis',
      'Onde fica a ponte principal',
      'Quantos guardas dormem à noite',
      'Se a ponte está destruída'
    ],
    correctIndex: 0,
    explanation: 'A inversão "Are [sujeito] [adjetivo]?" forma pergunta direta de estado: os guardas da ponte são amigáveis?',
    wrongReasons: [
      'Correto!',
      'Pergunta de lugar começaria com "Where".',
      'Pergunta de quantidade começaria com "How many".',
      '"Friendly" significa amigáveis, não destruída.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · RPG A1'
  },
  {
    id: 'ex-v4-025',
    level: 'A1',
    week: 2,
    skillId: 'a1-questions',
    topic: 'Distinguir "Do you have" em atendimento',
    type: 'sentence_cloze',
    prompt: 'Diálogo de loja: "___ you accept contactless cards, or ___ this machine cash-only?" Qual dupla completa corretamente?',
    options: [
      'Are / does',
      'Do / is',
      'Does / are',
      'Is / do'
    ],
    correctIndex: 1,
    explanation: '"Accept" é verbo de ação com "you" -> "Do you accept"; "cash-only" é estado/adjetivo singular -> "is this machine".',
    wrongReasons: [
      '"Are you accept" mistura to be com verbo base sem -ing.',
      'Correto!',
      '"Does" não combina com "you", e "are" não combina com "this machine" (singular).',
      'Inverte os auxiliares das duas orações.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano A1'
  },
  {
    id: 'ex-v4-026',
    level: 'A1',
    week: 2,
    skillId: 'a1-questions',
    topic: 'Resposta curta com auxiliar (Yes, it does / No, they don\'t)',
    type: 'meaning_match',
    prompt: 'FAQ de aplicativo: "Do offline notes sync automatically?" — "Yes, they do as soon as Wi-Fi returns." O que "they do" substitui?',
    options: [
      'As notas são apagadas no Wi-Fi',
      'Os usuários fazem o backup manual',
      'As notas offline sincronizam automaticamente',
      'O Wi-Fi desliga automaticamente'
    ],
    correctIndex: 2,
    explanation: 'Em respostas curtas, "they do" retoma todo o verbo da pergunta ("sync automatically") sem repeti-lo.',
    wrongReasons: [
      'A resposta é positiva ("Yes"), não fala em apagar.',
      'O sujeito "they" refere-se a "offline notes".',
      'Correto!',
      '"Returns" significa voltar, não desligar.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },

  // --- a1-prepositions (week 2) ---
  {
    id: 'ex-v4-027',
    level: 'A1',
    week: 2,
    skillId: 'a1-prepositions',
    topic: 'Direção To vs. From em mapa de missão',
    type: 'detail',
    prompt: 'Diário de missão: "Carry the medicine from the harbor clinic to the mountain outpost." Qual é a origem e qual é o destino?',
    options: [
      'Origem: posto da montanha · Destino: clínica do porto',
      'Origem e destino são no porto',
      'Você deve jogar o remédio no mar',
      'Origem: clínica do porto · Destino: posto da montanha'
    ],
    correctIndex: 3,
    explanation: '"From" marca o ponto de partida (harbor clinic) e "to" indica o destino (mountain outpost).',
    wrongReasons: [
      'Inverte a direção de "from" e "to".',
      'São dois locais diferentes.',
      'Não há menção de descartar o item.',
      'Correto!'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · RPG A1'
  },
  {
    id: 'ex-v4-028',
    level: 'A1',
    week: 2,
    skillId: 'a1-prepositions',
    topic: 'In, On e At para tempo (meses, dias e horários)',
    type: 'sentence_cloze',
    prompt: 'Convite de torneio: "The finals happen ___ October, ___ Saturday, ___ 8 PM sharp." Qual sequência de preposições está correta?',
    options: [
      'in / on / at',
      'at / in / on',
      'on / at / in',
      'in / at / on'
    ],
    correctIndex: 0,
    explanation: 'Regra padrão: "in" para meses/anos (in October), "on" para dias da semana/datas (on Saturday) e "at" para horas exatas (at 8 PM).',
    wrongReasons: [
      'Correto!',
      '"At" é para horário, não para mês.',
      '"On" não se usa com mês isolado.',
      'Inverte dia da semana com hora exata.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano A1'
  },
  {
    id: 'ex-v4-029',
    level: 'A1',
    week: 2,
    skillId: 'a1-prepositions',
    topic: 'Posição espacial In vs. On vs. Under em cenário',
    type: 'menu_description',
    prompt: 'Pista de puzzle: "The silver key is not on the desk; look inside the drawer or under the carpet." Onde NÃO vale a pena procurar?',
    options: [
      'Dentro da gaveta',
      'Sobre a escrivaninha ("on the desk")',
      'Debaixo do tapete',
      'No quarto indicado'
    ],
    correctIndex: 1,
    explanation: '"Not on the desk" elimina a superfície da mesa; restam "inside the drawer" (dentro) e "under the carpet" (embaixo).',
    wrongReasons: [
      'A pista manda olhar dentro da gaveta.',
      'Correto!',
      'A pista sugere olhar embaixo do tapete.',
      'A pista restringe apenas a mesa.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Jogos A1'
  },
  {
    id: 'ex-v4-030',
    level: 'A1',
    week: 2,
    skillId: 'a1-prepositions',
    topic: 'Preposições em caminho de arquivos e menus',
    type: 'instruction_analysis',
    prompt: 'Documentação: "Click on Preferences at the top bar and save the theme file in the themes folder." Onde fica o botão Preferences e onde salvar o arquivo?',
    options: [
      'Botão na pasta themes; arquivo no topo',
      'Botão no rodapé; arquivo na área de trabalho',
      'Botão na barra superior ("at the top bar"); arquivo dentro da pasta themes ("in the themes folder")',
      'Ambos ficam fora do programa'
    ],
    correctIndex: 2,
    explanation: '"At the top bar" localiza o ponto na interface; "in the themes folder" indica o diretório de destino.',
    wrongReasons: [
      'Inverte os dois locais.',
      '"Top bar" é barra superior, não rodapé.',
      'Correto!',
      'Tudo ocorre dentro do aplicativo.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },

  // --- a1-frequency (week 2) ---
  {
    id: 'ex-v4-031',
    level: 'A1',
    week: 2,
    skillId: 'a1-frequency',
    topic: 'Diferenciar Usually (~80%) de Always (100%)',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: A frase "This boss usually drops rare gems" garante que o chefe soltará gemas raras em 100% das derrotas.',
    options: [
      'Falso — "usually" significa normalmente/na maioria das vezes, não 100%',
      'Verdadeiro — "usually" garante queda obrigatória toda vez'
    ],
    correctIndex: 0,
    explanation: '"Usually" indica frequência alta (~80%), mas sempre admite vezes em que a gema não cai.',
    wrongReasons: [
      'Correto!',
      'Garantia de 100% exigiria "always".'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Jogos A1'
  },
  {
    id: 'ex-v4-032',
    level: 'A1',
    week: 2,
    skillId: 'a1-frequency',
    topic: 'Escala de frequência: Hardly ever vs. Often',
    type: 'meaning_match',
    prompt: 'Entrevista com cineasta: "We hardly ever shoot scenes in chronological order, and we often rewrite endings on set." O que a equipe faz com frequência?',
    options: [
      'Grava sempre em ordem cronológica',
      'Reescreve finais no set de filmagem',
      'Nunca grava cenas externas',
      'Raramente altera o roteiro'
    ],
    correctIndex: 1,
    explanation: '"Hardly ever" = quase nunca (ordem cronológica); "often" = frequentemente (reescreve finais no set).',
    wrongReasons: [
      '"Hardly ever" significa quase nunca, oposto de sempre.',
      'Correto!',
      'Não cita cenas externas.',
      '"Often rewrite" mostra que alteram com frequência.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cinema A1'
  },
  {
    id: 'ex-v4-033',
    level: 'A1',
    week: 2,
    skillId: 'a1-frequency',
    topic: 'Interpretar "Never" em política de segurança',
    type: 'instruction_analysis',
    prompt: 'Aviso bancário: "Our staff will never ask for your password by email, though we occasionally send security tips." O que o banco faz de vez em quando?',
    options: [
      'Pede sua senha por e-mail',
      'Bloqueia sua conta toda semana',
      'Envia dicas de segurança ocasionalmente',
      'Nunca envia nenhum tipo de e-mail'
    ],
    correctIndex: 2,
    explanation: '"Never" = 0% (jamais pede senha); "occasionally" = ocasionalmente / de vez em quando (envia dicas).',
    wrongReasons: [
      'Inverte a palavra "never".',
      'Não fala em bloqueio semanal.',
      'Correto!',
      'Ele envia dicas ocasionalmente.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano A1'
  },
  {
    id: 'ex-v4-034',
    level: 'A1',
    week: 2,
    skillId: 'a1-frequency',
    topic: 'Ordem decrescente de frequência',
    type: 'word_match',
    prompt: 'Qual sequência organiza os advérbios de frequência do MAIOR (100%) para o MENOR (0%)?',
    options: [
      'always -> sometimes -> usually -> never',
      'usually -> always -> rarely -> never',
      'never -> rarely -> sometimes -> always',
      'always -> usually -> sometimes -> rarely -> never'
    ],
    correctIndex: 3,
    explanation: 'A escala exata do maior para o menor é: always (100%) > usually (~80%) > sometimes (~50%) > rarely (~15%) > never (0%).',
    wrongReasons: [
      '"Usually" é mais frequente que "sometimes".',
      '"Always" é mais frequente que "usually".',
      'Essa ordem vai do menor para o maior.',
      'Correto!'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Fundamentos A1'
  },

  // --- a1-quantities (week 11) ---
  {
    id: 'ex-v4-035',
    level: 'A1',
    week: 11,
    skillId: 'a1-quantities',
    topic: 'Few (escasso/insuficiente) vs. A few (alguns)',
    type: 'context_interpretation',
    prompt: 'Review de aplicativo: "Few users read the full manual, so a few short tooltips on the first screen help a lot." Qual é o contraste entre "Few" e "a few"?',
    options: [
      'Quase nenhum usuário lê o manual completo (tom escasso), mas algumas dicas curtas ajudam bastante (tom positivo)',
      'Todos os usuários leem o manual e nenhuma dica ajuda',
      'Muitos usuários leem o manual e poucas dicas funcionam',
      '"Few" e "a few" significam exatamente "nenhum"'
    ],
    correctIndex: 0,
    explanation: '"Few" sem artigo destaca escassez (quase ninguém); "a few" com artigo significa "alguns" em sentido positivo/suficiente.',
    wrongReasons: [
      'Correto!',
      'Inverte os dois quantificadores.',
      '"Few" significa poucos, nunca muitos.',
      'Nenhum dos dois equivale literalmente a zero.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A1'
  },
  {
    id: 'ex-v4-036',
    level: 'A1',
    week: 11,
    skillId: 'a1-quantities',
    topic: 'Enough (suficiente) vs. Too (excessivo)',
    type: 'menu_description',
    prompt: 'Mensagem de inventário: "Your backpack is too heavy to sprint, and you don\'t have enough gold to hire a horse." Quais são os dois problemas do jogador?',
    options: [
      'A mochila está leve demais e ele tem ouro sobrando',
      'A mochila está pesada demais para correr e falta ouro suficiente para alugar um cavalo',
      'Ele pode correr rápido mas não tem mochila',
      'O cavalo está cansado demais para carregar ouro'
    ],
    correctIndex: 1,
    explanation: '"Too heavy" = excessivamente pesada (problema); "don\'t have enough gold" = ouro insuficiente.',
    wrongReasons: [
      'Inverte ambos os sentidos.',
      'Correto!',
      '"Too heavy to sprint" impede de correr.',
      'O texto fala do peso da mochila e do ouro do jogador.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A1'
  },
  {
    id: 'ex-v4-037',
    level: 'A1',
    week: 11,
    skillId: 'a1-quantities',
    topic: 'Little vs. A little com incontáveis',
    type: 'dialogue',
    prompt: 'Legenda de filme: "We have very little fuel left, though there is a little water in the trunk." Qual recurso está em estado crítico?',
    options: [
      'A água no porta-malas acabou completamente',
      'Ambos os recursos estão cheios',
      'O combustível está quase acabando ("very little fuel"), enquanto ainda há um pouco de água',
      'O porta-malas está vazio'
    ],
    correctIndex: 2,
    explanation: '"Very little fuel" = pouquíssimo combustível (escassez crítica); "a little water" = um pouco de água disponível.',
    wrongReasons: [
      '"A little water" indica que ainda resta um pouco.',
      'O combustível está criticamente baixo.',
      'Correto!',
      'Há água no porta-malas.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A1'
  },

  // ===================== FUNDAMENTOS A2 (31) =====================

  // --- a2-simple-past (week 4) ---
  {
    id: 'ex-v4-038',
    level: 'A2',
    week: 4,
    skillId: 'a2-simple-past',
    topic: 'Negativa no Simple Past (didn\'t + verbo base)',
    type: 'detail',
    prompt: 'Relatório de bug: "The installer copied the assets, but it didn\'t register the desktop shortcut." O que o instalador falhou em fazer?',
    options: [
      'Não copiou nenhum arquivo de imagem',
      'Apagou a área de trabalho inteira',
      'Travou antes de abrir a janela',
      'Não registrou o atalho da área de trabalho'
    ],
    correctIndex: 3,
    explanation: '"Copied" confirma que os arquivos foram copiados; "didn\'t register" marca a ação que não ocorreu no passado.',
    wrongReasons: [
      'Ele copiou os assets ("copied the assets").',
      'Não menciona apagar arquivos.',
      'Ele executou a cópia normalmente.',
      'Correto!'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },
  {
    id: 'ex-v4-039',
    level: 'A2',
    week: 4,
    skillId: 'a2-simple-past',
    topic: 'Was / Were em narrativa de RPG',
    type: 'context_interpretation',
    prompt: 'Diário encontrado em ruína: "The gates were open at dusk, yet the courtyard was silent and empty." O que o texto descreve?',
    options: [
      'Os portões estavam abertos ao anoitecer, mas o pátio estava silencioso e vazio',
      'Os portões estão fechados agora e há uma festa no pátio',
      'Alguém abriu os portões amanhã cedo',
      'O pátio estava lotado de guardas barulhentos'
    ],
    correctIndex: 0,
    explanation: '"Were" (plural, gates) e "was" (singular, courtyard) situam toda a cena no passado concluído.',
    wrongReasons: [
      'Correto!',
      'Passado ("were/was"), e os portões estavam abertos, não fechados.',
      'Tempo verbal está no passado, não no futuro.',
      '"Silent and empty" significa silencioso e vazio.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A2'
  },
  {
    id: 'ex-v4-040',
    level: 'A2',
    week: 4,
    skillId: 'a2-simple-past',
    topic: 'Pergunta no passado com Did',
    type: 'dialogue',
    prompt: 'Legenda de série: "Did you lock the back entrance after the delivery?" — "I checked the latch twice." O que a primeira pessoa quis confirmar?',
    options: [
      'Se a entrega chega amanhã',
      'Se a segunda pessoa trancou a entrada dos fundos depois da entrega',
      'Quem fez a entrega da semana passada',
      'Se a porta da frente está pintada'
    ],
    correctIndex: 1,
    explanation: '"Did you lock...?" é uma pergunta direta no Simple Past sobre um evento concluído após a entrega.',
    wrongReasons: [
      'Pergunta sobre evento passado, não futuro.',
      'Correto!',
      'A pergunta não é "Who delivered...".',
      '"Back entrance" significa entrada dos fundos.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A2'
  },

  // --- a2-irregular-verbs (week 4) ---
  {
    id: 'ex-v4-041',
    level: 'A2',
    week: 4,
    skillId: 'a2-irregular-verbs',
    topic: 'Bought vs. Brought vs. Caught em cena de série',
    type: 'meaning_match',
    prompt: 'Cena de filme: "Nina bought two tickets online, brought snacks for everyone, and barely caught the 9 PM train." Qual trio de traduções corresponde aos verbos?',
    options: [
      'trouxe / comprou / perdeu',
      'vendeu / esqueceu / pegou',
      'comprou / trouxe / pegou (por pouco)',
      'achou / comeu / perdeu'
    ],
    correctIndex: 2,
    explanation: 'buy -> bought (comprou), bring -> brought (trouxe), catch -> caught (pegou o trem); "barely" = por pouco.',
    wrongReasons: [
      'Inverte bought (comprou) com brought (trouxe) e erra caught.',
      'Sell -> sold, forget -> forgot; nenhum dos dois aparece na frase.',
      'Correto!',
      'Find -> found, eat -> ate; não são os verbos da frase.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A2'
  },
  {
    id: 'ex-v4-042',
    level: 'A2',
    week: 4,
    skillId: 'a2-irregular-verbs',
    topic: 'Fell vs. Felt em diário de exploração',
    type: 'word_match',
    prompt: 'Diário de explorador: "When the ice cracked, my lantern fell into the pit and I felt a freezing draft." Qual é a diferença entre "fell" e "felt"?',
    options: [
      'Ambas vêm do verbo "feel" (sentir)',
      '"Fell" significa sentiu e "felt" significa caiu',
      'Ambas vêm do verbo "fall" (cair)',
      '"Fell" é passado de fall (caiu) e "felt" é passado de feel (sentiu)'
    ],
    correctIndex: 3,
    explanation: 'Armadilha clássica: fall -> fell (cair -> caiu); feel -> felt (sentir -> sentiu).',
    wrongReasons: [
      'Apenas "felt" vem de "feel".',
      'Inverte exatamente os dois verbos.',
      'Apenas "fell" vem de "fall".',
      'Correto!'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A2'
  },
  {
    id: 'ex-v4-043',
    level: 'A2',
    week: 4,
    skillId: 'a2-irregular-verbs',
    topic: 'Wrote, Sent, Kept em log de engenharia',
    type: 'detail',
    prompt: 'Postmortem curto: "Devon wrote a quick patch, sent it for review, and kept the old version on a backup branch." O que aconteceu com a versão antiga?',
    options: [
      'Foi mantida em uma branch de backup ("kept")',
      'Foi deletada definitivamente por Devon',
      'Foi enviada aos clientes por engano',
      'Nunca existiu no repositório'
    ],
    correctIndex: 0,
    explanation: 'Keep -> kept (manteve/guardou). A versão antiga foi preservada em uma branch de backup.',
    wrongReasons: [
      'Correto!',
      '"Kept" significa mantida, não deletada.',
      'O que foi enviado para revisão foi o patch novo.',
      'O texto afirma que a versão antiga foi guardada.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },
  {
    id: 'ex-v4-044',
    level: 'A2',
    week: 4,
    skillId: 'a2-irregular-verbs',
    topic: 'Found vs. Founded e Built em artigo histórico',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: Em "Archaeologists found bronze coins beneath a wall that Roman engineers built", "found" é o passado de "find" (encontraram).',
    options: [
      'Verdadeiro — "found" aqui é passado de find (encontraram) e "built" é passado de build (construíram)',
      'Falso — "found" significa fundaram uma cidade'
    ],
    correctIndex: 0,
    explanation: 'find -> found (encontraram moedas de bronze); build -> built (construíram o muro).',
    wrongReasons: [
      'Correto!',
      'O verbo "fundar" no passado seria "founded", não "found" seguido de moedas.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Artigos A2'
  },

  // --- a2-present-continuous (week 3) ---
  {
    id: 'ex-v4-045',
    level: 'A2',
    week: 3,
    skillId: 'a2-present-continuous',
    topic: 'Ação temporária em andamento no Present Continuous',
    type: 'context_interpretation',
    prompt: 'Mensagem de status: "Our main database is migrating right now, so checkout is running in read-only mode." O que está acontecendo neste momento?',
    options: [
      'A migração terminou ontem e o checkout está normal',
      'O banco principal está migrando agora e o checkout está operando em modo somente leitura',
      'O checkout foi desligado permanentemente para sempre',
      'Os usuários estão escrevendo no banco principal normalmente'
    ],
    correctIndex: 1,
    explanation: '"Is migrating right now" e "is running in read-only mode" descrevem processos ativos no momento da leitura.',
    wrongReasons: [
      '"Right now" coloca a ação no instante presente.',
      'Correto!',
      '"Read-only mode" é temporário durante a migração, não desligamento definitivo.',
      'Modo somente leitura impede escrita.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },
  {
    id: 'ex-v4-046',
    level: 'A2',
    week: 3,
    skillId: 'a2-present-continuous',
    topic: 'Diferenciar -ING adjetivo de verbo em progresso',
    type: 'non_literal',
    prompt: 'Review de filme: "The opening chase is thrilling, and the soundtrack keeps building tension." Qual é o papel de "opening" e "thrilling"?',
    options: [
      'Ambos indicam alguém abrindo uma porta agora',
      '"Opening" é passado e "thrilling" é futuro',
      'Funcionam como adjetivos ("de abertura" e "empolgante") descrevendo a perseguição',
      'Indicam que o filme foi cancelado'
    ],
    correctIndex: 2,
    explanation: 'Formas em -ing frequentemente funcionam como adjetivos: "opening chase" (perseguição de abertura), "thrilling" (empolgante).',
    wrongReasons: [
      'Tradução literal errada; não há porta sendo aberta.',
      'Formas em -ing aqui qualificam um substantivo, não marcam passado/futuro.',
      'Correto!',
      'O review elogia a cena.'
    ],
    defaultErrorCause: 'literal_translation',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cinema A2'
  },
  {
    id: 'ex-v4-047',
    level: 'A2',
    week: 3,
    skillId: 'a2-present-continuous',
    topic: 'Verbo -ING após preposição',
    type: 'instruction_analysis',
    prompt: 'Guia de RPG: "Always check enemy resistances before spending your last skill points." Quando você deve checar as resistências?',
    options: [
      'Depois de gastar todos os pontos',
      'Apenas no final da campanha',
      'Nunca, porque resistências não importam',
      'Antes de gastar seus últimos pontos de habilidade'
    ],
    correctIndex: 3,
    explanation: 'Após preposições como "before", "after" e "without", o inglês usa verbo + -ing traduzido no infinitivo ("antes de gastar").',
    wrongReasons: [
      '"Before" significa antes, não depois.',
      'O aviso pede para checar antes de distribuir os pontos.',
      'O guia recomenda checar sempre.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Jogos A2'
  },

  // --- a2-future (week 5) ---
  {
    id: 'ex-v4-048',
    level: 'A2',
    week: 5,
    skillId: 'a2-future',
    topic: 'Nunca confundir Won\'t com Want',
    type: 'dialogue',
    prompt: 'Legenda de filme: "I want to open this hatch, but the rusted wheel won\'t budge!" Qual é a diferença entre "want" e "won\'t"?',
    options: [
      '"Want" significa querer (eu quero abrir); "won\'t" é will not (a roda não vai se mexer / se recusa a girar)',
      'Ambas significam querer',
      '"Want" é futuro negativo e "won\'t" é desejo',
      'Ele não quer abrir a escotilha'
    ],
    correctIndex: 0,
    explanation: 'Armadilha frequente: "want" = querer; "won\'t" = will not (usado também para objetos que "não cedem / não funcionam").',
    wrongReasons: [
      'Correto!',
      '"Won\'t" tem apóstrofo e é contração de "will not".',
      'Inverte os dois verbos.',
      '"I want to open" afirma que ele quer abrir.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A2'
  },
  {
    id: 'ex-v4-049',
    level: 'A2',
    week: 5,
    skillId: 'a2-future',
    topic: 'Be about to (iminência imediata)',
    type: 'context_interpretation',
    prompt: 'Alerta de jogo: "Step back! The generator is about to overload." O que está prestes a acontecer?',
    options: [
      'O gerador sobrecarregou ontem à noite',
      'O gerador está prestes a sobrecarregar em instantes',
      'O gerador nunca vai sobrecarregar',
      'O gerador está desligado em segurança'
    ],
    correctIndex: 1,
    explanation: '"Be about to + verbo" indica que algo acontecerá nos próximos segundos ("prestes a").',
    wrongReasons: [
      '"Is about to" refere-se ao futuro imediato, não passado.',
      'Correto!',
      'O alerta manda se afastar justamente pelo risco imediato.',
      'Um gerador desligado não sobrecarrega.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Jogos A2'
  },
  {
    id: 'ex-v4-050',
    level: 'A2',
    week: 5,
    skillId: 'a2-future',
    topic: 'Gonna em legendas informais de séries',
    type: 'paraphrase',
    prompt: 'Legenda de série: "We\'re gonna need a bigger SSD if we keep recording 4K footage." Qual versão formal mantém o sentido exato?',
    options: [
      'We needed a bigger SSD last year.',
      'We never need a bigger SSD.',
      'We are going to need a bigger SSD if we keep recording 4K footage.',
      'We are going to sell our 4K camera.'
    ],
    correctIndex: 2,
    explanation: '"Gonna" é a transcrição falada de "going to", indicando futuro previsto a partir de uma evidência clara.',
    wrongReasons: [
      'Transforma futuro em passado.',
      'Nega a necessidade afirmada na frase.',
      'Correto!',
      'Não há menção de vender a câmera.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A2'
  },

  // --- a2-comparatives (week 12) ---
  {
    id: 'ex-v4-051',
    level: 'A2',
    week: 12,
    skillId: 'a2-comparatives',
    topic: 'Estrutura proporcional The more..., the more...',
    type: 'context_interpretation',
    prompt: 'Artigo de performance web: "The larger the uncompressed image, the slower the page loads on mobile networks." Qual relação a frase estabelece?',
    options: [
      'Imagens maiores carregam mais rápido no celular',
      'O tamanho da imagem não altera o carregamento',
      'Redes móveis comprimem todas as imagens automaticamente',
      'Quanto maior a imagem sem compressão, mais lento é o carregamento da página em redes móveis'
    ],
    correctIndex: 3,
    explanation: '"The + comparativo..., the + comparativo..." equivale a "Quanto mais..., mais/menos...".',
    wrongReasons: [
      '"Slower" significa mais lento, não mais rápido.',
      'A estrutura estabelece relação direta entre tamanho e lentidão.',
      'O texto não fala em compressão automática.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },
  {
    id: 'ex-v4-052',
    level: 'A2',
    week: 12,
    skillId: 'a2-comparatives',
    topic: 'Comparação de igualdade e desigualdade (Not as... as)',
    type: 'menu_description',
    prompt: 'Guia de armas: "The Cobalt Spear is not as heavy as the Iron Halberd, yet it reaches farther." Qual afirmação está correta?',
    options: [
      'A lança de cobalto é mais leve que a alabarda de ferro e tem alcance maior',
      'A lança de cobalto é mais pesada que a alabarda',
      'A alabarda tem alcance maior que a lança',
      'As duas armas têm exatamente o mesmo peso'
    ],
    correctIndex: 0,
    explanation: '"Not as heavy as" = menos pesada que (mais leve); "reaches farther" = alcança mais longe.',
    wrongReasons: [
      'Correto!',
      '"Not as heavy as" indica peso menor, não maior.',
      '"It" retoma Cobalt Spear, que alcança mais longe.',
      '"Not as... as" nega igualdade.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A2'
  },
  {
    id: 'ex-v4-053',
    level: 'A2',
    week: 12,
    skillId: 'a2-comparatives',
    topic: 'Comparativos irregulares (Better, Worse, Less)',
    type: 'detail',
    prompt: 'Review de hardware: "Battery life is slightly worse than last year\'s model, though thermal control is far better." Em que aspecto o modelo novo melhorou muito?',
    options: [
      'Na duração da bateria',
      'No controle térmico ("thermal control is far better")',
      'Em ambos igualmente',
      'Em nenhum aspecto'
    ],
    correctIndex: 1,
    explanation: '"Slightly worse" = um pouco pior (bateria); "far better" = muito melhor (controle térmico).',
    wrongReasons: [
      'A bateria ficou levemente pior ("slightly worse").',
      'Correto!',
      'A bateria piorou um pouco enquanto o controle térmico melhorou muito.',
      'O controle térmico melhorou bastante.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Artigos A2'
  },
  {
    id: 'ex-v4-054',
    level: 'A2',
    week: 12,
    skillId: 'a2-comparatives',
    topic: 'Multiplicadores em comparação (Half as / Three times as)',
    type: 'multiple_choice',
    prompt: 'Nota técnica: "Format B takes half as much disk space as Format A while keeping the same audio quality." Se Format A ocupa 400 MB, quanto ocupa Format B?',
    options: [
      '800 MB',
      '400 MB',
      '200 MB',
      '50 MB'
    ],
    correctIndex: 2,
    explanation: '"Half as much ... as" significa metade da quantidade: metade de 400 MB = 200 MB.',
    wrongReasons: [
      '800 MB seria "twice as much".',
      '400 MB seria "the same amount".',
      'Correto!',
      '50 MB seria um oitavo.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },

  // --- a2-superlatives (week 12) ---
  {
    id: 'ex-v4-055',
    level: 'A2',
    week: 12,
    skillId: 'a2-superlatives',
    topic: 'Superlativo de mínimo (The least + adjetivo)',
    type: 'context_interpretation',
    prompt: 'Artigo sobre viagens: "February is the least crowded month to visit Kyoto, whereas April is the busiest." Qual mês tem MENOS turistas?',
    options: [
      'Abril',
      'Todos os meses têm o mesmo movimento',
      'Dezembro',
      'Fevereiro ("the least crowded")'
    ],
    correctIndex: 3,
    explanation: '"The least crowded" = o menos lotado (menor movimento); "the busiest" = o mais movimentado.',
    wrongReasons: [
      'Abril é "the busiest" (o mais movimentado).',
      'O texto contrasta diretamente fevereiro e abril.',
      'Dezembro não é citado.',
      'Correto!'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Artigos A2'
  },
  {
    id: 'ex-v4-056',
    level: 'A2',
    week: 12,
    skillId: 'a2-superlatives',
    topic: 'Superlativo irregular (The worst / The best / The farthest)',
    type: 'dialogue',
    prompt: 'Legenda de série: "That was the worst storm in twenty years, yet the oldest lighthouse stood intact." O que resistiu sem danos?',
    options: [
      'O farol mais antigo ("the oldest lighthouse")',
      'A ponte mais nova',
      'O barco mais rápido',
      'Nada resistiu à tempestade'
    ],
    correctIndex: 0,
    explanation: '"The oldest lighthouse" (superlativo de old) "stood intact" (permaneceu intacto) mesmo na pior tempestade ("the worst storm").',
    wrongReasons: [
      'Correto!',
      'Nenhuma ponte é mencionada.',
      'Nenhum barco é mencionado.',
      'O farol permaneceu intacto.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Legendas A2'
  },
  {
    id: 'ex-v4-057',
    level: 'A2',
    week: 12,
    skillId: 'a2-superlatives',
    topic: 'Superlativo em documentação de segurança',
    type: 'main_idea',
    prompt: 'Guia de cibersegurança: "Using the same password across sites remains the most common mistake among everyday users." Qual é o erro mais frequente segundo o guia?',
    options: [
      'Trocar de senha toda semana',
      'Usar a mesma senha em vários sites diferentes',
      'Ativar autenticação em dois fatores',
      'Usar gerenciador de senhas'
    ],
    correctIndex: 1,
    explanation: '"The most common mistake" aponta o erro número um: repetir a mesma senha em sites distintos ("across sites").',
    wrongReasons: [
      'Não menciona troca semanal.',
      'Correto!',
      'Não cita autenticação em dois fatores.',
      'Não cita gerenciador de senhas.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },
  {
    id: 'ex-v4-058',
    level: 'A2',
    week: 12,
    skillId: 'a2-superlatives',
    topic: 'Superlativo + Present Perfect (The best ... ever)',
    type: 'meaning_match',
    prompt: 'Crítica de RPG: "The cathedral chapter is easily the most atmospheric level this studio has ever built." O que o crítico está afirmando?',
    options: [
      'O capítulo da catedral tem problemas de atmosfera',
      'O estúdio nunca construiu fases boas',
      'É tranquilamente a fase com melhor atmosfera que o estúdio já criou em toda a história',
      'A fase é a mais curta do jogo'
    ],
    correctIndex: 2,
    explanation: '"The most atmospheric ... has ever built" expressa o ponto máximo de toda a trajetória do estúdio.',
    wrongReasons: [
      'É um elogio máximo, não crítica negativa.',
      'Afirma que o estúdio construiu uma fase excelente.',
      'Correto!',
      'Fala de atmosfera, não de duração.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos A2'
  },

  // --- a2-basic-modals (week 13) ---
  {
    id: 'ex-v4-059',
    level: 'A2',
    week: 13,
    skillId: 'a2-basic-modals',
    topic: 'May para possibilidade em notas de versão',
    type: 'instruction_analysis',
    prompt: 'Changelog: "Enabling ray tracing may lower frame rates on mid-range GPUs." O que a palavra "may" comunica?',
    options: [
      'Vai quebrar a placa de vídeo com 100% de certeza',
      'Aumenta a taxa de quadros obrigatoriamente',
      'É proibido ativar ray tracing',
      'Pode reduzir a taxa de quadros (possibilidade real, não garantia absoluta)'
    ],
    correctIndex: 3,
    explanation: 'Em documentação técnica, "may" expressa possibilidade provável ("pode acontecer"), sem garantir que ocorra em 100% dos casos.',
    wrongReasons: [
      '"May" não significa certeza nem dano físico.',
      '"Lower" significa diminuir, não aumentar.',
      'Não há proibição.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },
  {
    id: 'ex-v4-060',
    level: 'A2',
    week: 13,
    skillId: 'a2-basic-modals',
    topic: 'Have to / Gotta em diálogos rápidos',
    type: 'dialogue',
    prompt: 'Legenda de série: "Sorry, I gotta run — I have to pick up my brother from the airport before seven." O que "gotta" equivale aqui?',
    options: [
      'Have got to / have to (preciso ir correndo)',
      'Gostaria de ficar mais tempo',
      'Não preciso buscar ninguém',
      'Já busquei meu irmão ontem'
    ],
    correctIndex: 0,
    explanation: '"Gotta" é a redução falada de "(have) got to" = ter que / precisar. "I gotta run" = preciso sair correndo.',
    wrongReasons: [
      'Correto!',
      '"Run" aqui significa sair apressado, não ficar.',
      '"Have to pick up" expressa obrigação prática.',
      'O prazo é "before seven", ainda vai acontecer.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas A2'
  },
  {
    id: 'ex-v4-061',
    level: 'A2',
    week: 13,
    skillId: 'a2-basic-modals',
    topic: 'Can vs. Could para habilidade no passado',
    type: 'context_interpretation',
    prompt: 'História de personagem: "Before the injury, Rowan could climb sheer cliffs without ropes, but now he can barely walk uphill." Qual é o contraste temporal?',
    options: [
      'Antes ele não conseguia escalar; agora escala sem cordas',
      'Antes da lesão ele conseguia escalar paredões sem cordas; agora mal consegue andar ladeira acima',
      'Ele sempre teve medo de altura',
      'Ele vai escalar amanhã sem equipamentos'
    ],
    correctIndex: 1,
    explanation: '"Could climb" = conseguia escalar (habilidade passada); "can barely walk" = mal consegue andar (presente).',
    wrongReasons: [
      'Inverte o passado e o presente.',
      'Correto!',
      'O texto não menciona medo.',
      'O texto diz que agora ele mal consegue subir uma ladeira.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A2'
  },

  // --- a2-connectors (week 7) ---
  {
    id: 'ex-v4-062',
    level: 'A2',
    week: 7,
    skillId: 'a2-connectors',
    topic: 'Diferenciar By (prazo limite) de Until (duração contínua)',
    type: 'condition',
    prompt: 'Regra de evento: "Keep your lantern lit until sunrise, and submit your guild report by noon." Qual interpretação está correta?',
    options: [
      'Apague a lanterna antes do nascer do sol e entregue o relatório só depois do meio-dia',
      'Acenda a lanterna ao meio-dia e entregue o relatório ao amanhecer',
      'Mantenha a lanterna acesa continuamente até o amanhecer e entregue o relatório no máximo até o meio-dia',
      'As duas tarefas têm exatamente o mesmo horário'
    ],
    correctIndex: 2,
    explanation: '"Until sunrise" indica continuidade até o amanhecer; "by noon" indica o limite máximo (qualquer momento até 12h).',
    wrongReasons: [
      'Inverte tanto "until" quanto "by".',
      'Troca as duas tarefas e horários.',
      'Correto!',
      'Sunrise (amanhecer) e noon (meio-dia) são marcos diferentes.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG A2'
  },
  {
    id: 'ex-v4-063',
    level: 'A2',
    week: 7,
    skillId: 'a2-connectors',
    topic: 'Since como causa ("já que") vs. tempo ("desde")',
    type: 'meaning_match',
    prompt: 'E-mail de equipe: "Since the staging server is under maintenance, please run your integration tests locally." Qual é o papel de "Since" nesta frase?',
    options: [
      'Indica o ano de criação do servidor',
      'Indica contraste ("embora")',
      'Indica uma pergunta temporal',
      'Indica causa/motivo ("já que / como o servidor está em manutenção")'
    ],
    correctIndex: 3,
    explanation: 'No início da frase seguido de uma situação atual que justifica uma ação, "since" equivale a "já que / visto que".',
    wrongReasons: [
      'Não há data ou marco temporal passado.',
      'Contraste seria "although".',
      'A frase é uma solicitação, não uma pergunta.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },
  {
    id: 'ex-v4-064',
    level: 'A2',
    week: 7,
    skillId: 'a2-connectors',
    topic: 'Prazo com Within (dentro de um intervalo)',
    type: 'instruction_analysis',
    prompt: 'Termos de reembolso: "Digital purchases can be refunded within 14 days as long as playtime stays under two hours." Quando o reembolso é aceito?',
    options: [
      'Dentro do prazo de 14 dias e com menos de duas horas jogadas',
      'Somente depois de 14 dias de compra',
      'Apenas se o jogador tiver mais de duas horas jogadas',
      'Em qualquer data, sem limite de horas'
    ],
    correctIndex: 0,
    explanation: '"Within 14 days" = dentro de 14 dias (não após); "under two hours" = abaixo de 2 horas.',
    wrongReasons: [
      'Correto!',
      '"Within" significa dentro do prazo, não depois.',
      '"Under two hours" exige menos de 2h, não mais.',
      'Há dois limites claros na regra.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos A2'
  },

  // --- a2-wh-questions (week 6) ---
  {
    id: 'ex-v4-065',
    level: 'A2',
    week: 6,
    skillId: 'a2-wh-questions',
    topic: 'How long vs. How far vs. How often',
    type: 'word_match',
    prompt: 'Em uma entrevista de viagem: "How long does the ferry take, how far is the island, and how often does it depart?" O que cada expressão pergunta, em ordem?',
    options: [
      'Distância / frequência / duração',
      'Duração (quanto tempo) / distância (quão longe) / frequência (com que frequência)',
      'Preço / peso / tamanho',
      'Idade / altura / velocidade'
    ],
    correctIndex: 1,
    explanation: '"How long" = quanto tempo dura; "how far" = qual a distância; "how often" = com que frequência.',
    wrongReasons: [
      'Ordem incorreta dos três itens.',
      'Correto!',
      'Preço seria "how much", peso seria "how heavy".',
      'Idade seria "how old", altura seria "how tall".'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano A2'
  },
  {
    id: 'ex-v4-066',
    level: 'A2',
    week: 6,
    skillId: 'a2-wh-questions',
    topic: 'Whose (de quem) vs. Who\'s (quem é)',
    type: 'dialogue',
    prompt: 'Cena de escritório: "Whose charger is plugged into the conference room TV?" O que a pessoa quer saber?',
    options: [
      'Quem está assistindo TV',
      'Quanto custou o carregador',
      'De quem é o carregador conectado à TV da sala de reuniões',
      'Onde fica a sala de reuniões'
    ],
    correctIndex: 2,
    explanation: '"Whose + substantivo" pergunta posse ("de quem é o carregador?"), diferente de "who\'s" (who is).',
    wrongReasons: [
      'Seria "Who\'s watching TV?".',
      'Seria "How much did the charger cost?".',
      'Correto!',
      'Seria "Where is the conference room?".'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Cotidiano A2'
  },
  {
    id: 'ex-v4-067',
    level: 'A2',
    week: 6,
    skillId: 'a2-wh-questions',
    topic: 'Which vs. What em escolhas delimitadas',
    type: 'dialogue',
    prompt: 'Menu de diálogo em RPG: "Which faction controls the northern mines — the Masons or the Wardens?" Por que o NPC usou "Which"?',
    options: [
      'Porque está perguntando sobre um horário',
      'Porque está perguntando "quem" sem opções',
      'Porque "which" significa "por que"',
      'Porque há um conjunto específico e limitado de opções ("the Masons or the Wardens")'
    ],
    correctIndex: 3,
    explanation: '"Which" é preferido quando a escolha está restrita a alternativas conhecidas ou listadas.',
    wrongReasons: [
      'Horário usa "When" ou "What time".',
      'Pessoa sem lista usa "Who".',
      '"Por que" é "Why" ou "How come".',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · RPG A2'
  },
  {
    id: 'ex-v4-068',
    level: 'A2',
    week: 6,
    skillId: 'a2-wh-questions',
    topic: 'Pergunta indireta com What / Where sem inversão',
    type: 'context_interpretation',
    prompt: 'Documentação de API: "Check the response header to see where the redirect points." O que o desenvolvedor deve descobrir no cabeçalho?',
    options: [
      'Para onde o redirecionamento aponta',
      'Por que o servidor foi desligado',
      'Quando o domínio expira',
      'Quem escreveu a biblioteca'
    ],
    correctIndex: 0,
    explanation: 'Em cláusulas indiretas ("see where the redirect points"), "where" introduz o destino sem precisar de auxiliar "does".',
    wrongReasons: [
      'Correto!',
      'Motivo usaria "why".',
      'Tempo usaria "when".',
      'Autor usaria "who".'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs A2'
  },

  // ===================== INTERMEDIÁRIO B1 (32) =====================

  // --- b1-present-perfect (week 16) ---
  {
    id: 'ex-v4-069',
    level: 'B1',
    week: 16,
    skillId: 'b1-present-perfect',
    topic: 'Present Perfect com Yet, Already e Still',
    type: 'detail',
    prompt: 'Nota de deploy: "We have already rolled out the search index to Europe, but the South America cluster hasn\'t finished syncing yet." Qual é o status de cada região?',
    options: [
      'Nenhuma região começou a atualização',
      'A Europa já recebeu o índice de busca; a América do Sul ainda não terminou de sincronizar',
      'A América do Sul terminou antes da Europa',
      'Ambas as regiões cancelaram a atualização'
    ],
    correctIndex: 1,
    explanation: '"Have already rolled out" = já foi entregue (Europa); "hasn\'t finished ... yet" = ainda não terminou (América do Sul).',
    wrongReasons: [
      '"Already rolled out" confirma conclusão na Europa.',
      'Correto!',
      'A América do Sul ainda está pendente.',
      'Não há cancelamento mencionado.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-070',
    level: 'B1',
    week: 16,
    skillId: 'b1-present-perfect',
    topic: 'For (duração) vs. Since (ponto inicial)',
    type: 'sentence_cloze',
    prompt: 'Perfil de jogador: "This guild has held the fortress ___ three seasons — ever ___ the winter expansion launched." Qual dupla preenche corretamente?',
    options: [
      'since / for',
      'by / until',
      'for / since',
      'during / from'
    ],
    correctIndex: 2,
    explanation: '"For" mede a duração total ("for three seasons"); "since" marca o evento de início ("since the winter expansion launched").',
    wrongReasons: [
      'Inverte duração com ponto inicial.',
      '"By/until" marcam prazo ou limite futuro, não duração até o presente.',
      'Correto!',
      '"Ever from" não forma a colocação padrão "ever since".'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG B1'
  },
  {
    id: 'ex-v4-071',
    level: 'B1',
    week: 16,
    skillId: 'b1-present-perfect',
    topic: 'Present Perfect vs. Simple Past (resultado vivo agora)',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: A fala "I\'ve lost my badge" enfatiza que o crachá continua perdido agora, diferente de "I lost my badge last Monday" (evento fechado no passado).',
    options: [
      'Falso — as duas frases têm exatamente a mesma relação com o presente',
      'Verdadeiro — o Present Perfect conecta o ocorrido ao resultado atual (ainda está sem o crachá)'
    ],
    correctIndex: 1,
    explanation: 'O Present Perfect sem marcador de passado fechado ("I\'ve lost") destaca a consequência ativa no presente.',
    wrongReasons: [
      'No Simple Past com data fechada ("last Monday"), ele já pode ter encontrado ou substituído o crachá.',
      'Correto!'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas B1'
  },

  // --- b1-past-continuous (week 15) ---
  {
    id: 'ex-v4-072',
    level: 'B1',
    week: 15,
    skillId: 'b1-past-continuous',
    topic: 'Duas ações simultâneas no passado com While',
    type: 'context_interpretation',
    prompt: 'Cena de série: "While Maya was decoding the radio signal, Leo was watching the hallway cameras." Como as duas ações ocorreram?',
    options: [
      'Maya terminou de decodificar antes de Leo olhar as câmeras',
      'Leo desligou o rádio de Maya',
      'Nenhuma das duas ações aconteceu de fato',
      'As duas ações ocorreram ao mesmo tempo, em paralelo'
    ],
    correctIndex: 3,
    explanation: '"While + was/were + -ing, ... was/were + -ing" descreve duas ações contínuas e simultâneas no passado.',
    wrongReasons: [
      'Não há sequência anterior/posterior; ambas eram simultâneas.',
      'Não há menção de desligar o rádio.',
      'Ambas estavam em curso.',
      'Correto!'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas B1'
  },
  {
    id: 'ex-v4-073',
    level: 'B1',
    week: 15,
    skillId: 'b1-past-continuous',
    topic: 'Ação de fundo interrompida em relato de incidente',
    type: 'chronological_order',
    prompt: 'Relatório de erro: "The game crashed while it was compiling shaders for the desert map." Em que momento o travamento ocorreu?',
    options: [
      'Durante o processo em andamento de compilação de shaders',
      'Antes de o jogo sequer iniciar',
      'Horas depois de a compilação terminar',
      'Apenas depois que o jogador fechou o jogo'
    ],
    correctIndex: 0,
    explanation: '"Crashed" (evento pontual) interrompeu "was compiling shaders" (processo contínuo em andamento).',
    wrongReasons: [
      'Correto!',
      'A compilação já estava acontecendo.',
      '"Was compiling" indica que não havia terminado.',
      'O crash interrompeu o processo automaticamente.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-074',
    level: 'B1',
    week: 15,
    skillId: 'b1-past-continuous',
    topic: 'Ambientação narrativa em RPG',
    type: 'detail',
    prompt: 'Introdução de capítulo: "Rain was hammering the tavern roof and merchants were packing their stalls when a hooded courier burst through the door." O que marcou o evento súbito da cena?',
    options: [
      'A chuva começando depois da saída do mensageiro',
      'Um mensageiro encapuzado invadindo bruscamente pela porta ("burst through the door")',
      'Os mercadores abrindo novas barracas',
      'O telhado da taverna sendo reformado'
    ],
    correctIndex: 1,
    explanation: '"Was hammering" e "were packing" criam o pano de fundo contínuo; "when ... burst through the door" é a irrupção súbita.',
    wrongReasons: [
      'A chuva já caía antes da entrada dele.',
      'Correto!',
      '"Packing their stalls" significa desmontando/guardando as barracas.',
      'Não há reforma citada.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · RPG B1'
  },
  {
    id: 'ex-v4-075',
    level: 'B1',
    week: 15,
    skillId: 'b1-past-continuous',
    topic: 'Intenção passada frustrada (Was going to / Were trying to)',
    type: 'dialogue',
    prompt: 'Diálogo: "I wasn\'t ignoring your call — I was trying to park in a narrow alley when my phone died." O que o falante esclarece?',
    options: [
      'Que ignorou a ligação de propósito',
      'Que já havia estacionado antes da ligação',
      'Que não estava ignorando: tentava estacionar quando o celular morreu',
      'Que vendeu o celular naquela tarde'
    ],
    correctIndex: 2,
    explanation: '"Wasn\'t ignoring" nega intenção; "was trying to park... when my phone died" explica o que ocorria no exato instante.',
    wrongReasons: [
      'Ele nega explicitamente ter ignorado.',
      '"Was trying to park" mostra que ainda tentava estacionar.',
      'Correto!',
      '"Phone died" significa ficou sem bateria.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano B1'
  },

  // --- b1-conditionals (week 18) ---
  {
    id: 'ex-v4-076',
    level: 'B1',
    week: 18,
    skillId: 'b1-conditionals',
    topic: 'Unless ("a menos que / se não") em regra de software',
    type: 'condition',
    prompt: 'Documentação CLI: "The script skips hidden folders unless you pass the --all flag." Como fazer o script incluir pastas ocultas?',
    options: [
      'Não passar nenhuma flag',
      'Deletar todas as pastas ocultas',
      'Executar o script duas vezes seguidas',
      'Passar a flag --all ("unless you pass the --all flag")'
    ],
    correctIndex: 3,
    explanation: '"Skips ... unless you pass --all" significa: pula as pastas ocultas, a menos que você passe --all (ou seja, só inclui com --all).',
    wrongReasons: [
      'Sem a flag, o script pula as pastas ocultas.',
      'Não menciona apagar pastas.',
      'Repetir sem --all continua pulando.',
      'Correto!'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-077',
    level: 'B1',
    week: 18,
    skillId: 'b1-conditionals',
    topic: 'In case (precaução antecipada) vs. If (reação depois)',
    type: 'context_interpretation',
    prompt: 'Aviso de expedição: "Pack two spare fuses in case the bunker relay blows." Quando você deve colocar os fusíveis extras na mochila?',
    options: [
      'Antes de sair, por precaução para o caso de o relé queimar',
      'Somente depois que o relé queimar',
      'Nunca, porque o relé nunca queima',
      'Apenas se outro jogador perder os dele'
    ],
    correctIndex: 0,
    explanation: '"In case" sempre orienta uma ação preventiva feita ANTES de o problema acontecer.',
    wrongReasons: [
      'Correto!',
      'Ação só depois do evento seria "if it blows, replace it".',
      'O texto prepara para a possibilidade real de falha.',
      'Não cita outros jogadores.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos B1'
  },
  {
    id: 'ex-v4-078',
    level: 'B1',
    week: 18,
    skillId: 'b1-conditionals',
    topic: 'Provided that / As long as em contrato e regras',
    type: 'exception',
    prompt: 'Regras da arena: "You keep your tournament rank as long as you play at least one ranked match every fourteen days." O que faz o jogador PERDER o rank?',
    options: [
      'Jogar duas partidas ranqueadas por semana',
      'Ficar mais de catorze dias sem jogar nenhuma partida ranqueada',
      'Vencer a primeira partida do mês',
      'Jogar partidas casuais com amigos'
    ],
    correctIndex: 1,
    explanation: '"As long as" significa "desde que / contanto que". Descumprir a condição (passar de 14 dias sem ranqueada) faz perder o rank.',
    wrongReasons: [
      'Isso cumpre a regra com folga.',
      'Correto!',
      'Vencer uma partida cumpre o requisito mínimo.',
      'Partidas casuais não são proibidas.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos B1'
  },

  // --- b1-relative-clauses (week 21) ---
  {
    id: 'ex-v4-079',
    level: 'B1',
    week: 21,
    skillId: 'b1-relative-clauses',
    topic: 'O "that" invisível em frases longas de documentação',
    type: 'context_interpretation',
    prompt: 'Documentação: "The token the auth service issues expires after fifteen minutes." Qual é o verbo principal ligado ao sujeito "The token"?',
    options: [
      'auth',
      'issues',
      'expires ("The token [that the auth service issues] expires...")',
      'minutes'
    ],
    correctIndex: 2,
    explanation: '"[That] the auth service issues" é uma oração relativa reduzida qualificando "The token"; o verbo principal do sujeito é "expires".',
    wrongReasons: [
      '"Auth" qualifica "service".',
      '"Issues" pertence ao sujeito interno "the auth service".',
      'Correto!',
      '"Minutes" é substantivo de tempo.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-080',
    level: 'B1',
    week: 21,
    skillId: 'b1-relative-clauses',
    topic: 'Relative clause com preposição no final',
    type: 'paraphrase',
    prompt: 'Legenda de filme: "The studio she used to work for went bankrupt last spring." Qual frase expressa o mesmo fato em português?',
    options: [
      'Ela faliu o estúdio na primavera',
      'Ela começou a trabalhar em um estúdio novo',
      'O estúdio pediu para ela voltar ontem',
      'O estúdio para o qual ela costumava trabalhar faliu na primavera passada'
    ],
    correctIndex: 3,
    explanation: 'Em inglês natural, omite-se "that/which" e deixa-se a preposição "for" no fim da relativa: "The studio [that] she used to work for".',
    wrongReasons: [
      'Não diz que ela causou a falência.',
      '"Used to work" indica hábito passado que acabou.',
      'Não menciona pedido de retorno.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas B1'
  },
  {
    id: 'ex-v4-081',
    level: 'B1',
    week: 21,
    skillId: 'b1-relative-clauses',
    topic: 'Whose em cláusula relativa descritiva',
    type: 'detail',
    prompt: 'Resumo de RPG: "Seek the alchemist whose workshop overlooks the flooded pier." Como você identifica o alquimista certo?',
    options: [
      'É o alquimista cuja oficina tem vista para o píer inundado',
      'É o alquimista que mora longe do porto',
      'É qualquer morador que tenha um barco',
      'É o alquimista que construiu a ponte seca'
    ],
    correctIndex: 0,
    explanation: '"Whose workshop" = "cuja oficina", conectando a oficina ao alquimista específico.',
    wrongReasons: [
      'Correto!',
      '"Overlooks the flooded pier" situa a oficina voltada para o píer.',
      'O texto pede especificamente o alquimista.',
      'O píer está inundado, não há ponte seca citada.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG B1'
  },
  {
    id: 'ex-v4-082',
    level: 'B1',
    week: 21,
    skillId: 'b1-relative-clauses',
    topic: 'Which retomando a oração inteira após vírgula',
    type: 'context_interpretation',
    prompt: 'Artigo de engenharia: "The build pipeline dropped from 18 minutes to 4, which cut daily wait times drastically." A que "which" se refere?',
    options: [
      'Apenas ao número 4',
      'Ao fato inteiro de o pipeline ter caído de 18 para 4 minutos',
      'Somente ao tempo de espera antigo',
      'A uma ferramenta não mencionada'
    ],
    correctIndex: 1,
    explanation: 'Vírgula + "which" retoma toda a oração anterior ("o que reduziu drasticamente o tempo de espera").',
    wrongReasons: [
      'Refere-se à redução como um todo, não ao dígito isolado.',
      'Correto!',
      'O tempo de espera é o efeito, não o antecedente de "which".',
      'O antecedente está explícito antes da vírgula.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },

  // --- b1-passive-voice (week 20) ---
  {
    id: 'ex-v4-083',
    level: 'B1',
    week: 20,
    skillId: 'b1-passive-voice',
    topic: 'Passiva contínua (is being / are being + particípio)',
    type: 'menu_description',
    prompt: 'Tela de download: "Your cloud save is currently being verified and cannot be overwritten until the check finishes." O que está acontecendo com o save?',
    options: [
      'O save já foi sobrescrito com sucesso',
      'O save foi apagado pelo servidor',
      'O save está sendo verificado neste instante e não pode ser sobrescrito ainda',
      'O usuário precisa verificar manualmente o servidor'
    ],
    correctIndex: 2,
    explanation: '"Is currently being verified" = passiva no presente contínuo (está sendo verificado); "cannot be overwritten" = não pode ser sobrescrito.',
    wrongReasons: [
      'Ainda está em verificação e não pode ser sobrescrito.',
      'Não há menção de exclusão.',
      'Correto!',
      'O sistema está executando a verificação.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos B1'
  },
  {
    id: 'ex-v4-084',
    level: 'B1',
    week: 20,
    skillId: 'b1-passive-voice',
    topic: 'Passiva com modal (must be / should be / cannot be)',
    type: 'instruction_analysis',
    prompt: 'Manual de API: "Deprecated endpoints will be removed in v5 and should not be called by new clients." Qual orientação o manual dá para novos clientes?',
    options: [
      'Continuar chamando endpoints obsoletos até a v6',
      'Renomear os endpoints antigos no servidor',
      'Aumentar o limite de chamadas nesses endpoints',
      'Não chamar endpoints obsoletos, pois eles serão removidos na v5'
    ],
    correctIndex: 3,
    explanation: '"Will be removed" (serão removidos) + "should not be called" (não devem ser chamados) combinam modais com voz passiva.',
    wrongReasons: [
      'A remoção já ocorre na v5.',
      'Clientes não renomeiam endpoints do servidor.',
      'A recomendação é evitar chamá-los.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-085',
    level: 'B1',
    week: 20,
    skillId: 'b1-passive-voice',
    topic: 'Passiva no Present Perfect (has been / have been)',
    type: 'detail',
    prompt: 'Notícia: "Three historic bridges along the coast have been reinforced following last autumn\'s floods." Qual é o estado atual das pontes?',
    options: [
      'Elas foram reforçadas após as enchentes do outono passado',
      'Elas serão demolidas no próximo mês',
      'Elas ainda não receberam nenhum reparo',
      'Elas desabaram durante o reforço'
    ],
    correctIndex: 0,
    explanation: '"Have been reinforced" (foram reforçadas — resultado presente) indica obra concluída em resposta às enchentes.',
    wrongReasons: [
      'Correto!',
      '"Reinforced" significa reforçadas, não demolidas.',
      'A ação já foi executada.',
      'Não há menção de desabamento.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Artigos B1'
  },
  {
    id: 'ex-v4-086',
    level: 'B1',
    week: 20,
    skillId: 'b1-passive-voice',
    topic: 'Identificar agente e paciente na voz passiva',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: Na frase "The rogue was spotted by the watchtower archer", foi o ladino (rogue) quem avistou o arqueiro.',
    options: [
      'Verdadeiro — o ladino avistou o arqueiro primeiro',
      'Falso — na voz passiva ("was spotted by"), o arqueiro avistou o ladino'
    ],
    correctIndex: 1,
    explanation: '"Was spotted by..." indica quem sofreu a ação (the rogue) e quem executou (by the watchtower archer).',
    wrongReasons: [
      'Inverte sujeito paciente com agente da passiva.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · RPG B1'
  },

  // --- b1-phrasal-verbs (week 23) ---
  {
    id: 'ex-v4-087',
    level: 'B1',
    week: 23,
    skillId: 'b1-phrasal-verbs',
    topic: 'Turn out (acabar se revelando) e End up (acabar fazendo/ficando)',
    type: 'idiom_recognition',
    prompt: 'Legenda de série: "The shortcut turned out to be flooded, so we ended up walking six miles." O que aconteceu com o atalho?',
    options: [
      'O atalho funcionou muito bem e economizou tempo',
      'O atalho acabou se revelando inundado, e eles terminaram caminhando seis milhas',
      'Eles deram meia-volta e pegaram um barco',
      'Eles nunca tentaram usar o atalho'
    ],
    correctIndex: 1,
    explanation: '"Turned out to be" = acabou se mostrando/revelando; "ended up + -ing" = acabou terminando em.',
    wrongReasons: [
      '"Flooded" significa alagado/inundado.',
      'Correto!',
      'Eles caminharam ("walking six miles"), não pegaram barco.',
      'Eles descobriram o alagamento ao tentar o atalho.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas B1'
  },
  {
    id: 'ex-v4-088',
    level: 'B1',
    week: 23,
    skillId: 'b1-phrasal-verbs',
    topic: 'Figure out (descobrir/decifrar) e Pull off (conseguir executar algo difícil)',
    type: 'meaning_match',
    prompt: 'Comentário de speedrun: "Nobody thought he could pull off that pixel-perfect jump until he figured out the camera angle." O que "pull off" e "figured out" significam?',
    options: [
      'Desistir do pulo / quebrar a câmera',
      'Puxar um objeto / desligar a câmera',
      'Conseguir realizar (algo difícil) / descobrir ou decifrar (a solução)',
      'Adiar a tentativa / aumentar o volume'
    ],
    correctIndex: 2,
    explanation: '"Pull off" = conseguir executar uma manobra difícil; "figure out" = desvendar/descobrir como funciona.',
    wrongReasons: [
      'Desistir seria "give up".',
      'Tradução literal de "pull" gera erro de sentido.',
      'Correto!',
      'Adiar seria "put off".'
    ],
    defaultErrorCause: 'literal_translation',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos B1'
  },
  {
    id: 'ex-v4-089',
    level: 'B1',
    week: 23,
    skillId: 'b1-phrasal-verbs',
    topic: 'Run out of (ficar sem) e Come across (encontrar por acaso)',
    type: 'dialogue',
    prompt: 'Diálogo de engenheiros: "While digging through old commits, I came across a bug that causes workers to run out of file handles." O que o engenheiro achou?',
    options: [
      'Ele criou um bug de propósito para testar o disco',
      'Ele correu para fora do escritório',
      'Ele procurou um arquivo e não achou nada',
      'Ele encontrou por acaso um bug que faz os workers ficarem sem file handles'
    ],
    correctIndex: 3,
    explanation: '"Come across" = topar/encontrar por acaso; "run out of" = esgotar / ficar sem um recurso.',
    wrongReasons: [
      'Ele encontrou em commits antigos, não criou agora.',
      'Tradução literal absurda de "run out".',
      '"Came across" confirma que ele achou o bug.',
      'Correto!'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },

  // --- b1-modals (week 14) ---
  {
    id: 'ex-v4-090',
    level: 'B1',
    week: 14,
    skillId: 'b1-modals',
    topic: 'Had better (\'d better) como alerta firme com risco',
    type: 'dialogue',
    prompt: 'Legenda de filme: "You\'d better back up that drive before the storm knocks out the power." Qual é o tom de "You\'d better"?',
    options: [
      'Um conselho urgente com alerta de consequência negativa caso não seja seguido',
      'Uma comparação entre dois HDs melhores',
      'Uma permissão opcional sem risco algum',
      'Um relato sobre algo que já foi feito ontem'
    ],
    correctIndex: 0,
    explanation: '"Had better" (\'d better) equivale a "é melhor você fazer isso logo (senão algo ruim acontece)".',
    wrongReasons: [
      'Correto!',
      '"Better" aqui não compara dois objetos.',
      'Há risco explícito (queda de energia durante a tempestade).',
      'Refere-se a uma ação preventiva imediata, não passada.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas B1'
  },
  {
    id: 'ex-v4-091',
    level: 'B1',
    week: 14,
    skillId: 'b1-modals',
    topic: 'Mustn\'t (proibição) vs. Don\'t have to (não obrigatório)',
    type: 'exception',
    prompt: 'Aviso de laboratório: "Visitors don\'t have to bring their own goggles, but they mustn\'t touch the calibrated sensors." Qual combinação resume as duas regras?',
    options: [
      'Trazer óculos é proibido; tocar nos sensores é opcional',
      'Trazer óculos próprios é opcional; tocar nos sensores é proibido',
      'Ambas as ações são estritamente proibidas',
      'Ambas as ações são obrigatórias'
    ],
    correctIndex: 1,
    explanation: '"Don\'t have to" = não precisa / opcional; "mustn\'t" = proibido / não deve de jeito nenhum.',
    wrongReasons: [
      'Inverte os dois modais.',
      'Correto!',
      'Apenas tocar nos sensores é proibido.',
      'Nenhuma das duas é obrigatória.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano B1'
  },
  {
    id: 'ex-v4-092',
    level: 'B1',
    week: 14,
    skillId: 'b1-modals',
    topic: 'Would rather (\'d rather) para preferência direta',
    type: 'dialogue',
    prompt: 'Review de RPG: "I\'d rather play a tight 12-hour campaign than grind empty side quests for 80 hours." O que o jogador prefere?',
    options: [
      'Fazer 80 horas de missões secundárias repetitivas',
      'Não jogar campanhas curtas',
      'Jogar uma campanha enxuta de 12 horas em vez de fazer grind em missões vazias por 80 horas',
      'Jogar os dois modos ao mesmo tempo'
    ],
    correctIndex: 2,
    explanation: '"Would rather X than Y" expressa preferência direta ("preferiria X em vez de Y").',
    wrongReasons: [
      'Isso é justamente o que ele prefere evitar ("than grind...").',
      '"Tight 12-hour campaign" é sua escolha preferida.',
      'Correto!',
      '"Than" estabelece escolha entre duas alternativas.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos B1'
  },

  // --- b1-contrast-connectors (week 9) ---
  {
    id: 'ex-v4-093',
    level: 'B1',
    week: 9,
    skillId: 'b1-contrast-connectors',
    topic: 'Despite / In spite of + substantivo ou -ing',
    type: 'context_interpretation',
    prompt: 'Artigo de tecnologia: "Despite launching with zero marketing budget, the open-source editor attracted two million downloads." Qual é o contraste expresso?',
    options: [
      'O editor gastou milhões em marketing e falhou',
      'O editor só foi baixado porque teve grande campanha publicitária',
      'Ninguém baixou o editor por falta de verba',
      'Mesmo lançando sem orçamento de marketing, o editor alcançou dois milhões de downloads'
    ],
    correctIndex: 3,
    explanation: '"Despite + -ing" introduz um obstáculo ("apesar de lançar com zero orçamento") superado pelo resultado.',
    wrongReasons: [
      '"Zero marketing budget" significa orçamento zero.',
      'Contradiz "zero marketing budget".',
      'Ele atingiu dois milhões de downloads.',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-094',
    level: 'B1',
    week: 9,
    skillId: 'b1-contrast-connectors',
    topic: 'Yet como conector de contraste ("porém / ainda assim")',
    type: 'meaning_match',
    prompt: 'Crítica de cinema: "The script relies on familiar tropes, yet the lead performances keep every scene gripping." Qual é o papel de "yet" nesta frase?',
    options: [
      'Introduz contraste ("porém / ainda assim"), opondo clichês do roteiro às ótimas atuações',
      'Significa "ainda" no sentido de "não terminou"',
      'Indica causa ("porque")',
      'Indica ordem cronológica ("depois")'
    ],
    correctIndex: 0,
    explanation: 'Entre duas orações completas após vírgula, "yet" funciona como conector de contraste forte (= "mas / ainda assim").',
    wrongReasons: [
      'Correto!',
      'Esse uso de "yet" aparece no final de frases negativas/interrogativas no Present Perfect.',
      'Não há relação de causa e efeito.',
      'Não marca sequência de tempo.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cinema B1'
  },
  {
    id: 'ex-v4-095',
    level: 'B1',
    week: 9,
    skillId: 'b1-contrast-connectors',
    topic: 'Although vs. However na pontuação e sentido',
    type: 'paraphrase',
    prompt: 'Manual de jogo: "Although heavy shields absorb explosions, they drain stamina rapidly on every block." Qual frase preserva exatamente o sentido?',
    options: [
      'Escudos pesados não absorvem explosões porque gastam estamina',
      'Escudos pesados absorvem explosões; no entanto, drenam estamina rapidamente a cada bloqueio',
      'Escudos pesados regeneram estamina ao bloquear explosões',
      'Somente escudos leves bloqueiam explosões'
    ],
    correctIndex: 1,
    explanation: '"Although X, Y" mantém o mesmo contraste de "X; however, Y" (vantagem seguida de limitação).',
    wrongReasons: [
      'Eles absorvem explosões sim.',
      'Correto!',
      '"Drain" significa drenar/esgotar, não regenerar.',
      'O texto fala especificamente de escudos pesados.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG B1'
  },

  // --- b1-cause-effect (week 15) ---
  {
    id: 'ex-v4-096',
    level: 'B1',
    week: 15,
    skillId: 'b1-cause-effect',
    topic: 'Once ("assim que / uma vez que") em fluxo de processo',
    type: 'chronological_order',
    prompt: 'Guia de deploy: "Once all unit tests pass, the pipeline builds the container and notifies the release channel." Qual etapa precisa acontecer PRIMEIRO?',
    options: [
      'Notificar o canal de release',
      'Construir o container antes dos testes',
      'Todos os testes unitários passarem ("Once all unit tests pass")',
      'Reiniciar o canal de release'
    ],
    correctIndex: 2,
    explanation: '"Once" no início de uma cláusula significa "uma vez que / assim que", definindo a condição prévia que dispara o resto.',
    wrongReasons: [
      'A notificação é a última etapa.',
      'O build do container só começa depois que os testes passam.',
      'Correto!',
      'Não menciona reiniciar o canal.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-097',
    level: 'B1',
    week: 15,
    skillId: 'b1-cause-effect',
    topic: 'Otherwise ("caso contrário") como consequência negativa',
    type: 'condition',
    prompt: 'Instrução de missão: "Extinguish the signal fire before dawn; otherwise, patrols from the eastern fort will spot your camp." O que provoca a descoberta do acampamento?',
    options: [
      'Apagar o fogo antes do amanhecer',
      'Acampar longe do forte leste',
      'Esperar os patrulheiros irem embora',
      'Deixar a fogueira de sinalização acesa até o amanhecer'
    ],
    correctIndex: 3,
    explanation: '"Otherwise" introduz o que acontece se você NÃO cumprir a ordem anterior ("apagar o fogo antes do amanhecer").',
    wrongReasons: [
      'Apagar o fogo evita justamente a descoberta.',
      'Não menciona distância do acampamento.',
      'Não fala de esperar patrulhas saírem.',
      'Correto!'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · RPG B1'
  },
  {
    id: 'ex-v4-098',
    level: 'B1',
    week: 15,
    skillId: 'b1-cause-effect',
    topic: 'Prior to ("antes de") e Subsequent ("seguinte") em ordem temporal',
    type: 'chronological_order',
    prompt: 'Nota de segurança: "Revoke the temporary API keys prior to rotating the master certificate." Qual ação deve ocorrer antes?',
    options: [
      'Revogar as chaves temporárias de API',
      'Rotacionar o certificado mestre',
      'Apagar os logs de auditoria',
      'Executar as duas ações sem nenhuma ordem específica'
    ],
    correctIndex: 0,
    explanation: '"Prior to" equivale formalmente a "before": revogar as chaves temporárias vem ANTES de rotacionar o certificado mestre.',
    wrongReasons: [
      'Correto!',
      'Rotacionar o certificado vem depois ("prior to rotating").',
      'Não menciona logs de auditoria.',
      'A frase impõe uma ordem clara com "prior to".'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B1'
  },
  {
    id: 'ex-v4-099',
    level: 'B1',
    week: 15,
    skillId: 'b1-cause-effect',
    topic: 'Due to / Owing to (causa) vs. Therefore / Consequently (efeito)',
    type: 'context_interpretation',
    prompt: 'Comunicado de transporte: "Due to signal failures on Line 4, express trains are diverted; therefore, commuters should allow 20 extra minutes." Qual é a CAUSA e qual é o EFEITO?',
    options: [
      'Causa: passageiros saindo 20 minutos antes · Efeito: falha de sinal',
      'Causa: falhas de sinal na Linha 4 · Efeito: trens desviados e necessidade de 20 minutos extras',
      'Causa: excesso de trens expressos · Efeito: redução de 20 minutos na viagem',
      'Não há relação causal entre as partes da frase'
    ],
    correctIndex: 1,
    explanation: '"Due to" introduz a causa ("devido a falhas de sinal"); "therefore" introduz a consequência prática ("portanto...").',
    wrongReasons: [
      'Inverte causa e consequência.',
      'Correto!',
      'A viagem fica mais longa (+20 min), não mais curta.',
      '"Due to" e "therefore" marcam explicitamente causa e efeito.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Cotidiano B1'
  },
  {
    id: 'ex-v4-100',
    level: 'B1',
    week: 15,
    skillId: 'b1-cause-effect',
    topic: 'As soon as e No sooner... em sequência imediata',
    type: 'detail',
    prompt: 'Cena de série: "As soon as the backup generator kicked in, the vault cameras resumed recording and flagged the intruder." O que disparou a volta das câmeras?',
    options: [
      'O intruso desligando o gerador',
      'A saída dos seguranças da sala',
      'O acionamento imediato do gerador reserva ("kicked in")',
      'Uma queda total de energia no bairro'
    ],
    correctIndex: 2,
    explanation: '"As soon as ... kicked in" indica que assim que o gerador reserva entrou em operação, as câmeras retomaram a gravação.',
    wrongReasons: [
      '"Kicked in" significa entrou em funcionamento, não foi desligado.',
      'Não menciona seguranças saindo.',
      'Correto!',
      'O gerador restaurou a energia das câmeras.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas B1'
  },

  // ===================== INTERMEDIÁRIO AVANÇADO B2 (37) =====================

  // --- b2-past-perfect (week 15) ---
  {
    id: 'ex-v4-101',
    level: 'B2',
    week: 15,
    skillId: 'b2-past-perfect',
    topic: 'Linha do tempo dupla em investigação de incidente',
    type: 'chronological_order',
    prompt: 'Postmortem: "The monitoring alert fired at 03:15, yet the memory leak had started growing silently three hours earlier." O que começou primeiro?',
    options: [
      'O alerta disparou às 03:15 antes do vazamento',
      'A equipe reiniciou o servidor às 03:15',
      'O vazamento só começou depois do alerta',
      'O vazamento de memória começou silenciosamente por volta das 00:15, três horas antes do alerta'
    ],
    correctIndex: 3,
    explanation: '"Had started growing" (Past Perfect) posiciona o início do vazamento três horas antes de "fired at 03:15" (Simple Past).',
    wrongReasons: [
      'O alerta foi posterior ao início do vazamento.',
      'Nenhum reinício é mencionado na frase.',
      '"Three hours earlier" marca anterioridade.',
      'Correto!'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-102',
    level: 'B2',
    week: 15,
    skillId: 'b2-past-perfect',
    topic: 'Distinguir \'d (had vs. would) em legendas rápidas',
    type: 'context_interpretation',
    prompt: 'Legenda de filme: "She\'d already cleared the border before the warrant arrived — I\'d do the same in her shoes." O que cada "\'d" contrai?',
    options: [
      'Primeiro: "had" ("She had already cleared"); segundo: "would" ("I would do")',
      'Primeiro: "would"; segundo: "had"',
      'Ambos contraem "had"',
      'Ambos contraem "did"'
    ],
    correctIndex: 0,
    explanation: "'d + particípio ('cleared') = had; 'd + verbo base ('do') = would.",
    wrongReasons: [
      'Correto!',
      'Ordem invertida entre particípio e infinitivo.',
      '"Do" não é particípio passado ("done").',
      '"Did" nunca é contraído para "\'d".'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas B2'
  },
  {
    id: 'ex-v4-103',
    level: 'B2',
    week: 15,
    skillId: 'b2-past-perfect',
    topic: 'Past Perfect Continuous (had been + -ing) para duração prévia',
    type: 'detail',
    prompt: 'História de RPG: "The defenders had been rationing arrows for two weeks when the supply ship finally appeared." Qual situação existia quando o navio surgiu?',
    options: [
      'Os defensores só começaram a racionar flechas após a chegada do navio',
      'Os defensores já vinham racionando flechas havia duas semanas até a chegada do navio',
      'O navio de suprimentos levou duas semanas para afundar',
      'Os defensores tinham flechas sobrando há semanas'
    ],
    correctIndex: 1,
    explanation: '"Had been rationing ... for two weeks" mostra uma ação contínua acumulada antes de outro ponto passado ("appeared").',
    wrongReasons: [
      'O racionamento ocorria antes do navio surgir.',
      'Correto!',
      'As duas semanas medem o racionamento, não um naufrágio.',
      '"Rationing" indica escassez, não abundância.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · RPG B2'
  },
  {
    id: 'ex-v4-104',
    level: 'B2',
    week: 15,
    skillId: 'b2-past-perfect',
    topic: 'Mudança de fato anterior com Hardly / Barely + Past Perfect',
    type: 'paraphrase',
    prompt: 'Narrativa: "We had barely reached the ridge when fog swallowed the entire trail." Qual frase traduz com precisão?',
    options: [
      'Nunca conseguimos alcançar a crista por causa da neblina',
      'A neblina já havia desaparecido quando subimos a crista',
      'Mal tínhamos alcançado a crista quando a neblina engoliu toda a trilha',
      'Esperamos horas na crista sob céu limpo'
    ],
    correctIndex: 2,
    explanation: '"Had barely + particípio + when" indica que um evento aconteceu logo após a conclusão imediata de outro ("mal tínhamos...").',
    wrongReasons: [
      'Eles alcançaram a crista, só que por um triz antes da neblina.',
      '"Swallowed" significa engoliu/encobriu, não desapareceu.',
      'Correto!',
      'O evento foi imediato, sem espera de horas.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Artigos B2'
  },

  // --- b2-advanced-conditionals (week 37) ---
  {
    id: 'ex-v4-105',
    level: 'B2',
    week: 37,
    skillId: 'b2-advanced-conditionals',
    topic: 'Shouldn\'t have vs. Needn\'t have no passado',
    type: 'dialogue',
    prompt: 'Cena de série: "You shouldn\'t have deleted the cache manually — now the indexes have to rebuild from scratch." Qual é o sentido de "shouldn\'t have deleted"?',
    options: [
      'Você não conseguiu deletar o cache',
      'Você ainda vai deletar o cache amanhã',
      'Foi ótimo você ter deletado o cache',
      'Você deletou o cache, e isso foi um erro / não deveria ter feito'
    ],
    correctIndex: 3,
    explanation: '"Shouldn\'t have + particípio" critica ou lamenta uma ação que DE FATO foi realizada no passado.',
    wrongReasons: [
      'A ação aconteceu (tanto que os índices precisam reconstruir).',
      'Refere-se ao passado concluído.',
      'O tom é de crítica por um erro.',
      'Correto!'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-106',
    level: 'B2',
    week: 37,
    skillId: 'b2-advanced-conditionals',
    topic: '3ª Condicional (hipótese irreal no passado)',
    type: 'context_interpretation',
    prompt: 'Análise de partida: "If the healer had cleansed the bleed earlier, the tank would have survived the final slam." O que realmente aconteceu na luta?',
    options: [
      'O curandeiro não limpou o sangramento a tempo e o tanque morreu no golpe final',
      'O curandeiro limpou o sangramento cedo e o tanque sobreviveu',
      'O tanque não sofreu nenhum golpe final',
      'A luta ainda vai acontecer amanhã'
    ],
    correctIndex: 0,
    explanation: 'A 3ª condicional ("If + had + particípio, would have + particípio") descreve sempre o oposto do que aconteceu no passado.',
    wrongReasons: [
      'Correto!',
      'Isso é justamente a hipótese contrafactual que NÃO ocorreu.',
      'O golpe final ocorreu e derrubou o tanque.',
      'A estrutura refere-se estritamente ao passado.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · RPG B2'
  },
  {
    id: 'ex-v4-107',
    level: 'B2',
    week: 37,
    skillId: 'b2-advanced-conditionals',
    topic: 'Graus de certeza no passado: Can\'t have vs. Might\'ve',
    type: 'inference',
    prompt: 'Diálogo policial: "The lock wasn\'t forced, so an amateur can\'t have broken in; someone inside might\'ve duplicated the key." Qual é o grau de certeza de cada frase?',
    options: [
      'É certo que foi um amador; é impossível ser alguém de dentro',
      'É impossível ter sido um amador ("can\'t have"); existe a possibilidade de alguém de dentro ter copiado a chave ("might\'ve")',
      'Ambas afirmam certeza absoluta de 100%',
      'Nenhuma das duas se refere ao passado'
    ],
    correctIndex: 1,
    explanation: '"Can\'t have + particípio" expressa impossibilidade lógica no passado; "might\'ve" (might have) expressa hipótese possível.',
    wrongReasons: [
      'Inverte os dois graus de certeza.',
      'Correto!',
      '"Might\'ve" indica possibilidade, não certeza.',
      'Modal + have + particípio sempre especula sobre o passado.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas B2'
  },
  {
    id: 'ex-v4-108',
    level: 'B2',
    week: 37,
    skillId: 'b2-advanced-conditionals',
    topic: 'Condicional mista (passado afetando o presente)',
    type: 'paraphrase',
    prompt: 'Ensaio sobre carreira: "If we had documented those legacy APIs in 2023, onboarding new engineers wouldn\'t be such a headache today." Qual frase resume a relação temporal?',
    options: [
      'Documentamos as APIs em 2023 e hoje tudo é fácil',
      'Vamos documentar em 2023 para evitar problemas ontem',
      'Como não documentamos as APIs em 2023 (passado), integrar novos engenheiros é uma dor de cabeça hoje (presente)',
      'Novos engenheiros não usam APIs legadas hoje'
    ],
    correctIndex: 2,
    explanation: 'Condicional mista combina condição irreal no passado ("had documented") com consequência irreal no presente ("wouldn\'t be ... today").',
    wrongReasons: [
      'A frase é contrafactual: NÃO documentaram e hoje É difícil.',
      'Mistura incoerente de tempos verbais.',
      'Correto!',
      'Eles sofrem exatamente com a falta de documentação dessas APIs.'
    ],
    defaultErrorCause: 'condition_exception',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },

  // --- b2-reported-speech (week 39) ---
  {
    id: 'ex-v4-109',
    level: 'B2',
    week: 39,
    skillId: 'b2-reported-speech',
    topic: 'Verbos de atribuição jornalística (Reportedly, Denied, Insisted)',
    type: 'context_interpretation',
    prompt: 'Reportagem: "Regulators reportedly flagged three billing flaws, though the vendor denied any data breach and insisted customer funds remained safe." O que o fornecedor negou?',
    options: [
      'Que existe um órgão regulador',
      'Que os fundos dos clientes estejam seguros',
      'Que presta serviços de cobrança',
      'Qualquer vazamento de dados ("denied any data breach")'
    ],
    correctIndex: 3,
    explanation: '"Reportedly" = segundo relatos; "denied any data breach" = negou vazamento de dados; "insisted ... remained safe" = sustentou que fundos continuaram seguros.',
    wrongReasons: [
      'O texto cita reguladores, mas o fornecedor não negou sua existência.',
      'Pelo contrário, insistiu que os fundos estavam seguros.',
      'Não negou prestar o serviço.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Artigos B2'
  },
  {
    id: 'ex-v4-110',
    level: 'B2',
    week: 39,
    skillId: 'b2-reported-speech',
    topic: 'Recuo verbal no discurso indireto (Told me she had...)',
    type: 'dialogue',
    prompt: 'Legenda de filme: "Owen told me he would send the contract once the legal team had reviewed it." O que Owen disse originalmente?',
    options: [
      '"I will send the contract once the legal team has reviewed it."',
      '"I never send contracts to legal teams."',
      '"The contract was canceled last year."',
      '"You must write the contract for me."'
    ],
    correctIndex: 0,
    explanation: 'No discurso indireto no passado, "will" recua para "would" e "has reviewed" recua para "had reviewed".',
    wrongReasons: [
      'Correto!',
      'Contradiz a promessa de enviar o contrato.',
      'Não há cancelamento.',
      'Quem enviaria é o próprio Owen ("he would send").'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas B2'
  },
  {
    id: 'ex-v4-111',
    level: 'B2',
    week: 39,
    skillId: 'b2-reported-speech',
    topic: 'Distinguir fato verificado de rumor atribuído (Purportedly / Rumored to)',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: A manchete "Next-gen console rumored to drop optical drive next fall" confirma oficialmente que o console não terá leitor de disco.',
    options: [
      'Falso — "rumored to" sinaliza boato não confirmado oficialmente',
      'Verdadeiro — "rumored to" equivale a anúncio oficial do fabricante'
    ],
    correctIndex: 0,
    explanation: '"Rumored to" (há rumores de que) sempre marca informação não confirmada oficialmente.',
    wrongReasons: [
      'Correto!',
      'Confunde rumor de bastidor com confirmação oficial.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 3,
    recommendedSec: 20,
    sourceNote: 'Expansão v4 · Artigos B2'
  },

  // --- b2-inference (week 33) ---
  {
    id: 'ex-v4-112',
    level: 'B2',
    week: 33,
    skillId: 'b2-inference',
    topic: 'Inferir palavra inédita por pista de contraste',
    type: 'inference',
    prompt: 'Artigo de UX: "Unlike the cluttered dashboard of v1, the redesigned workspace feels remarkably austere, showing only three essential metrics." Pelo contraste, o que "austere" significa aqui?',
    options: [
      'Excessivamente colorido e lotado',
      'Quebrado e fora do ar',
      'Enxuto, sóbrio e minimalista, sem excessos',
      'Lento para abrir em computadores antigos'
    ],
    correctIndex: 2,
    explanation: '"Unlike the cluttered dashboard" (ao contrário do painel entulhado) + "showing only three essential metrics" entrega o sentido de "austere": sóbrio/minimalista.',
    wrongReasons: [
      'Esse é o oposto ("cluttered").',
      'Não há indício de defeito.',
      'Correto!',
      'Não fala sobre velocidade de abertura.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-113',
    level: 'B2',
    week: 33,
    skillId: 'b2-inference',
    topic: 'Inferência lexical por causa e exemplo vizinho',
    type: 'inference',
    prompt: 'Crítica de RPG: "The mountain fortress looks impregnable: sheer basalt walls, a single drawbridge, and boiling oil vats guarding the archway." O que "impregnable" indica?',
    options: [
      'Abandonada e fácil de invadir',
      'Construída com madeira frágil',
      'Invisível no mapa do jogo',
      'Praticamente impossível de conquistar ou invadir (inexpugnável)'
    ],
    correctIndex: 3,
    explanation: 'Os dois-pontos listam defesas formidáveis (paredões de basalto, ponte levadiça única, óleo fervente), revelando que "impregnable" = inexpugnável.',
    wrongReasons: [
      'As defesas descritas apontam o extremo oposto.',
      'As muralhas são de basalto ("basalt walls").',
      'Não menciona invisibilidade.',
      'Correto!'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · RPG B2'
  },
  {
    id: 'ex-v4-114',
    level: 'B2',
    week: 33,
    skillId: 'b2-inference',
    topic: 'Morfologia: prefixos counter-, over-, under- e sufixo -proof',
    type: 'word_match',
    prompt: 'Nota de engenharia: "Adding more alerts proved counterproductive: engineers became numb to noisy pings, leaving the system far from foolproof." O que "counterproductive" e "foolproof" significam?',
    options: [
      'Contraproducente (gera efeito contrário ao desejado) / à prova de erro humano',
      'Superprodutivo / impossível de usar',
      'Gratuito / resistente à água',
      'Temporário / automático'
    ],
    correctIndex: 0,
    explanation: 'counter- (contra) + productive = contraproducente; fool (tolo/erro bobo) + -proof (à prova de) = à prova de falhas humanas.',
    wrongReasons: [
      'Correto!',
      'Inverte o sentido do prefixo "counter-".',
      'À prova d\'água seria "waterproof".',
      'Não corresponde aos morfemas das palavras.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-115',
    level: 'B2',
    week: 33,
    skillId: 'b2-inference',
    topic: 'Deduzir verbo desconhecido pelo efeito na frase',
    type: 'context_interpretation',
    prompt: 'Ensaio econômico: "Supply shortages exacerbated inflation across coastal cities, pushing food prices to a decade high." O que "exacerbated" fez com a inflação?',
    options: [
      'Eliminou completamente a inflação',
      'Agravou / intensificou ainda mais a inflação',
      'Manteve os preços congelados',
      'Reduziu o custo dos alimentos'
    ],
    correctIndex: 1,
    explanation: 'A consequência "pushing food prices to a decade high" deixa claro que "exacerbated" = agravou/piorou.',
    wrongReasons: [
      'Os preços subiram ao máximo em uma década.',
      'Correto!',
      'Os preços dispararam, não congelaram.',
      'Efeito exatamente oposto ao descrito.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Artigos B2'
  },

  // --- b2-idioms (week 38) ---
  {
    id: 'ex-v4-116',
    level: 'B2',
    week: 38,
    skillId: 'b2-idioms',
    topic: 'Cut someone some slack e Wing it em série',
    type: 'idiom_recognition',
    prompt: 'Legenda de série: "Cut him some slack — it\'s his first live demo, and half the slides crashed so he had to wing it." O que "cut him some slack" e "wing it" querem dizer?',
    options: [
      'Demiti-lo imediatamente / ler um roteiro decorado',
      'Cortar o microfone dele / voar para outro estado',
      'Pegar mais leve com ele / improvisar na hora sem preparação completa',
      'Aumentar a cobrança / cancelar a apresentação'
    ],
    correctIndex: 2,
    explanation: '"Cut someone some slack" = dar um desconto / pegar mais leve; "wing it" = improvisar no momento.',
    wrongReasons: [
      'O pedido é de empatia, não demissão; e "wing it" é o oposto de roteiro decorado.',
      'Tradução literal enganosa de "cut" e "wing".',
      'Correto!',
      'Sentido oposto para ambas as expressões.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas B2'
  },
  {
    id: 'ex-v4-117',
    level: 'B2',
    week: 38,
    skillId: 'b2-idioms',
    topic: 'Bite the bullet (encarar algo difícil inevitável)',
    type: 'non_literal',
    prompt: 'Blog de engenharia: "After delaying the database upgrade for two years, we finally bit the bullet and scheduled a weekend migration." O que a equipe decidiu fazer?',
    options: [
      'Abandonar o banco de dados para sempre',
      'Comprar um novo servidor de jogos',
      'Adiar a migração por mais dois anos',
      'Engolir o desconforto e encarar de vez uma tarefa difícil que vinha sendo adiada'
    ],
    correctIndex: 3,
    explanation: '"Bite the bullet" significa criar coragem para enfrentar uma decisão difícil ou desconfortável que não dá mais para adiar.',
    wrongReasons: [
      'Eles migraram o banco, não abandonaram.',
      'Não tem relação literal com munição ou jogos.',
      'Pelo contrário, encerraram o adiamento ("finally").',
      'Correto!'
    ],
    defaultErrorCause: 'literal_translation',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-118',
    level: 'B2',
    week: 38,
    skillId: 'b2-idioms',
    topic: 'Take something for granted (dar por garantido / não valorizar)',
    type: 'idiom_recognition',
    prompt: 'Artigo: "We take instant search autocomplete for granted until we use a site that forces a full page reload per keystroke." O que a frase afirma?',
    options: [
      'Costumamos nem valorizar/notar o autocompletar instantâneo por achar natural, até enfrentarmos um site sem ele',
      'Pagamos caro demais pelo autocompletar',
      'Nenhum site moderno possui busca instantânea',
      'Recarregar a página inteira a cada tecla é mais rápido'
    ],
    correctIndex: 0,
    explanation: '"Take X for granted" = dar algo como garantido sem dar o devido valor até sentir falta.',
    wrongReasons: [
      'Correto!',
      'Não envolve cobrança financeira.',
      'A frase implica que é tão comum que nem notamos.',
      'O exemplo mostra desconforto quando o recurso falta.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Artigos B2'
  },
  {
    id: 'ex-v4-119',
    level: 'B2',
    week: 38,
    skillId: 'b2-idioms',
    topic: 'Get out of hand / Call it a day em diálogo cotidiano',
    type: 'dialogue',
    prompt: 'Cena de filme: "The scope of this side project is getting out of hand — let\'s push this fix and call it a day." O que a pessoa propõe?',
    options: [
      'Trabalhar a madrugada inteira em novas telas',
      'Subir essa correção e encerrar o expediente por hoje porque o escopo está saindo do controle',
      'Ligar para o cliente durante o dia',
      'Apagar o projeto inteiro do disco'
    ],
    correctIndex: 1,
    explanation: '"Getting out of hand" = saindo do controle; "call it a day" = dar por encerrado por hoje.',
    wrongReasons: [
      '"Call it a day" propõe parar por hoje, não virar a noite.',
      'Correto!',
      'Tradução literal de "call" gera erro.',
      'Propõe enviar a correção ("push this fix"), não apagar o projeto.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano B2'
  },

  // --- b2-abstract-vocab (week 31) ---
  {
    id: 'ex-v4-120',
    level: 'B2',
    week: 31,
    skillId: 'b2-abstract-vocab',
    topic: 'Address (tratar/resolver) e Overhaul (reformulação completa)',
    type: 'meaning_match',
    prompt: 'Patch notes: "This update addresses audio desync on ultrawide monitors and introduces a complete overhaul of the crafting UI." O que "addresses" e "overhaul" significam?',
    options: [
      'Endereça uma carta / pequena correção de cor',
      'Ignora o problema / remoção definitiva do crafting',
      'Trata ou resolve o problema / reformulação geral profunda',
      'Adia a correção / cópia de segurança'
    ],
    correctIndex: 2,
    explanation: 'Em engenharia e patch notes, "address an issue" = lidar com/resolver um problema; "overhaul" = reestruturação completa.',
    wrongReasons: [
      'Armadilha literal de "address" (endereço) e minimização de "overhaul".',
      'Sentido oposto para ambos os termos.',
      'Correto!',
      'Não significa adiar nem backup.'
    ],
    defaultErrorCause: 'false_cognate',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Jogos B2'
  },
  {
    id: 'ex-v4-121',
    level: 'B2',
    week: 31,
    skillId: 'b2-abstract-vocab',
    topic: 'Mitigate, Threshold e Depleted em sistemas de jogo',
    type: 'menu_description',
    prompt: 'Descrição de talento: "Frost Ward mitigates 30% of burn damage, but automatically shatters once your shield integrity falls below the 15% threshold." Quando o escudo estilhaça?',
    options: [
      'Sempre que você recebe qualquer dano de fogo',
      'Assim que você ativa a habilidade com 100% de escudo',
      'Apenas quando o inimigo está congelado',
      'Assim que a integridade do escudo cai abaixo do limiar de 15%'
    ],
    correctIndex: 3,
    explanation: '"Mitigates" = atenua/reduz o impacto; "falls below the 15% threshold" = cai abaixo do limite/limiar de 15%.',
    wrongReasons: [
      'Ele reduz 30% do dano de queimadura, não quebra no primeiro acerto.',
      'Quebra apenas abaixo de 15%.',
      'Não menciona inimigo congelado.',
      'Correto!'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · RPG B2'
  },
  {
    id: 'ex-v4-122',
    level: 'B2',
    week: 31,
    skillId: 'b2-abstract-vocab',
    topic: 'Yield (produzir/render vs. ceder) em documentação técnica',
    type: 'context_interpretation',
    prompt: 'Relatório de benchmark: "Enabling aggressive compression yielded a 42% bandwidth reduction with minimal CPU overhead." O que "yielded" significa aqui?',
    options: [
      'Resultou em / gerou / proporcionou (uma redução de 42% na banda)',
      'Bloqueou a compressão de dados',
      'Cediu prioridade para outra CPU',
      'Aumentou o consumo de banda em 42%'
    ],
    correctIndex: 0,
    explanation: 'Com resultados mensuráveis ("a 42% reduction"), "yield" equivale a produzir/render/gerar resultados.',
    wrongReasons: [
      'Correto!',
      'A compressão funcionou e produziu ganho.',
      'Nesse contexto é verbo transitivo com resultado ("yielded a reduction").',
      '"Reduction" significa redução, não aumento.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-123',
    level: 'B2',
    week: 31,
    skillId: 'b2-abstract-vocab',
    topic: 'Bottleneck, Trade-off e Feasibility em arquitetura',
    type: 'word_match',
    prompt: 'Documento de arquitetura: "Evaluating the feasibility of local caching exposed a clear trade-off: faster reads, but stale data when the sync worker hits a bottleneck." Qual tradução corresponde ao trio (feasibility / trade-off / bottleneck)?',
    options: [
      'Facilidade / lucro garantido / fundo de garrafa',
      'Viabilidade / escolha de compromisso (ganha de um lado, perde do outro) / gargalo',
      'Velocidade / erro fatal / memória cheia',
      'Segurança / atualização / servidor reserva'
    ],
    correctIndex: 1,
    explanation: 'feasibility = viabilidade; trade-off = compromisso entre vantagens e desvantagens; bottleneck = gargalo de desempenho.',
    wrongReasons: [
      'Confunde feasibility com facilidade e traduz bottleneck literalmente.',
      'Correto!',
      'Não corresponde aos significados técnicos dos termos.',
      'Nenhum dos três termos tem esses significados.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },

  // --- b2-ambiguity (week 29) ---
  {
    id: 'ex-v4-124',
    level: 'B2',
    week: 29,
    skillId: 'b2-ambiguity',
    topic: 'Multi-sentidos de CHARGE (cobrar / carregar / acusar / avançar)',
    type: 'non_literal',
    prompt: 'Em qual frase "charge" significa "acusar formalmente (de um crime)"?',
    options: [
      'The tavern keeper charged ten silver coins for a room.',
      'Hold [R2] to charge a heavy lightning strike.',
      'Prosecutors charged the former director with insider trading.',
      'Cavalry units charge straight through light shields.'
    ],
    correctIndex: 2,
    explanation: '"Charge [someone] with [crime]" é o sentido jurídico de acusar/indiciar formalmente.',
    wrongReasons: [
      'Aqui significa "cobrou" (preço).',
      'Aqui significa "carregar" energia de golpe.',
      'Correto!',
      'Aqui significa "avançar em investida" (militar/RPG).'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Multi-Sentidos B2'
  },
  {
    id: 'ex-v4-125',
    level: 'B2',
    week: 29,
    skillId: 'b2-ambiguity',
    topic: 'Multi-sentidos de DRAW (empatar / atrair / sacar / tirar conclusão)',
    type: 'meaning_match',
    prompt: 'Leia: "The sudden blackout drew attention to the backup flaw, yet engineers hesitated to draw hasty conclusions." Qual par traduz os dois usos de "draw"?',
    options: [
      'Desenhou um mapa / desenhou gráficos',
      'Sacou uma arma / empatou o jogo',
      'Empatou a partida / retirou dinheiro',
      'Atraiu (atenção) / tirar (conclusões precipitadas)'
    ],
    correctIndex: 3,
    explanation: '"Draw attention" = atrair/chamar atenção; "draw conclusions" = tirar conclusões.',
    wrongReasons: [
      'Tradução literal restrita a "desenhar".',
      'Nenhum sentido de arma ou empate aparece aqui.',
      'Não há partida nem saque bancário.',
      'Correto!'
    ],
    defaultErrorCause: 'literal_translation',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Multi-Sentidos B2'
  },
  {
    id: 'ex-v4-126',
    level: 'B2',
    week: 29,
    skillId: 'b2-ambiguity',
    topic: 'Multi-sentidos de RATHER (bastante / em vez de / preferir)',
    type: 'context_interpretation',
    prompt: 'Review: "The dialogue feels rather stiff in Act 1, so the studio focused on combat rather than long cutscenes." Qual função "rather" exerce em cada ocorrência?',
    options: [
      '1ª: intensificador moderado ("bastante/meio engessado"); 2ª: contraste de substituição ("em vez de longas cutscenes")',
      'Ambas significam "muito rápido"',
      '1ª: preferência verbal; 2ª: negação total',
      'Ambas significam "raramente"'
    ],
    correctIndex: 0,
    explanation: '"Rather + adjetivo" = bastante / um tanto; "rather than" = em vez de.',
    wrongReasons: [
      'Correto!',
      '"Rather" nunca significa rápido.',
      'Preferência exige "would rather".',
      'Raramente é "rarely", não "rather".'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Multi-Sentidos B2'
  },

  // --- b2-semantic-nuances (week 28) ---
  {
    id: 'ex-v4-127',
    level: 'B2',
    week: 28,
    skillId: 'b2-semantic-nuances',
    topic: 'Falsos cognatos B2: Comprehensive, Sensible e Sympathetic',
    type: 'word_match',
    prompt: 'Artigo de análise: "A comprehensive audit led to a sensible pricing tier, winning over even less sympathetic critics." Qual trio traduz corretamente as três palavras?',
    options: [
      'Compreensiva / sensível / simpáticos',
      'Abrangente (completa) / sensato (razoável) / favoráveis ou solidários',
      'Difícil / caro / educados',
      'Curta / emocionante / engraçados'
    ],
    correctIndex: 1,
    explanation: 'Falsos cognatos clássicos: comprehensive = abrangente; sensible = sensato/racional (sensível é "sensitive"); sympathetic = compreensivo/solidário/favorável.',
    wrongReasons: [
      'Cai exatamente nas três armadilhas de falsos cognatos.',
      'Correto!',
      'Não corresponde aos significados reais.',
      'Não corresponde aos termos.'
    ],
    defaultErrorCause: 'false_cognate',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Falsos Cognatos B2'
  },
  {
    id: 'ex-v4-128',
    level: 'B2',
    week: 28,
    skillId: 'b2-semantic-nuances',
    topic: 'The former (o primeiro) vs. The latter (o segundo/último)',
    type: 'detail',
    prompt: 'Comparação técnica: "Both WebSockets and Server-Sent Events stream live updates; the former supports bidirectional traffic, while the latter stays simpler over plain HTTP." Qual tecnologia é bidirecional?',
    options: [
      'Server-Sent Events ("the latter")',
      'Nenhuma das duas transmite atualizações ao vivo',
      'WebSockets ("the former", o primeiro item citado)',
      'Apenas plain HTTP sem streaming'
    ],
    correctIndex: 2,
    explanation: '"The former" sempre retoma o primeiro termo listado (WebSockets); "the latter" retoma o segundo (Server-Sent Events).',
    wrongReasons: [
      '"The latter" refere-se a Server-Sent Events, descrito como mais simples.',
      'Ambas fazem streaming ("stream live updates").',
      'Correto!',
      'Plain HTTP é citado como meio do segundo.'
    ],
    defaultErrorCause: 'detail_attention',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-129',
    level: 'B2',
    week: 28,
    skillId: 'b2-semantic-nuances',
    topic: 'Falsos cognatos de tempo e ênfase: Actually, Eventually, Currently',
    type: 'context_interpretation',
    prompt: 'Nota de produto: "The legacy plugin is currently deprecated; we will eventually remove it, though it actually still compiles in safe mode." O que é verdadeiro HOJE?',
    options: [
      'O plugin já foi removido hoje',
      'O plugin só funciona eventualmente às sextas',
      'O plugin nunca compilou em modo seguro',
      'Hoje ("currently") está obsoleto, na verdade ("actually") ainda compila em modo seguro e será removido mais tarde ("eventually")'
    ],
    correctIndex: 3,
    explanation: 'currently = atualmente; eventually = com o tempo / eventualmente no futuro (por fim); actually = na verdade / de fato.',
    wrongReasons: [
      'Será removido no futuro ("will eventually remove").',
      '"Eventually" não significa "às vezes", e sim "por fim / mais adiante".',
      '"Actually still compiles" afirma que ainda compila.',
      'Correto!'
    ],
    defaultErrorCause: 'false_cognate',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },

  // --- b2-complex-structures (week 34) ---
  {
    id: 'ex-v4-130',
    level: 'B2',
    week: 34,
    skillId: 'b2-complex-structures',
    topic: 'Oração participial com presente contínuo (Facing / Running / Relying)',
    type: 'paraphrase',
    prompt: 'Artigo de negócios: "Facing tighter privacy rules, smaller ad networks pivoted to contextual targeting, thereby cutting tracker overhead." Qual paráfrase está correta?',
    options: [
      'Diante de regras de privacidade mais rígidas, redes menores migraram para segmentação contextual e, com isso, reduziram a sobrecarga de rastreadores',
      'Redes menores criaram regras de privacidade para aumentar rastreadores',
      'Por ignorarem a privacidade, redes menores fecharam',
      'A segmentação contextual aumentou o peso dos rastreadores'
    ],
    correctIndex: 0,
    explanation: '"Facing..." condensa "Because they were facing..." e "thereby cutting..." expressa a consequência direta ("com isso, reduzindo...").',
    wrongReasons: [
      'Correto!',
      'Elas enfrentaram ("facing") as regras e reduziram ("cutting") rastreadores.',
      'Elas se adaptaram ("pivoted"), não fecharam.',
      '"Cutting overhead" significa reduzir sobrecarga.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 4,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Artigos B2'
  },
  {
    id: 'ex-v4-131',
    level: 'B2',
    week: 34,
    skillId: 'b2-complex-structures',
    topic: 'Conectores condensados B2: Albeit, Whereas, Given that',
    type: 'context_interpretation',
    prompt: 'Documentação: "Given that local models run offline, privacy stays intact, albeit at the cost of higher RAM consumption." Qual é a ressalva introduzida por "albeit"?',
    options: [
      'Modelos locais exigem internet constante',
      'A privacidade se mantém intacta, embora ao custo de maior consumo de memória RAM',
      'Modelos locais consomem menos RAM que a nuvem',
      'A privacidade é perdida em modo offline'
    ],
    correctIndex: 1,
    explanation: '"Given that" = dado que / considerando que; "albeit" = embora / ainda que (seguido de frase curta sem verbo).',
    wrongReasons: [
      '"Run offline" afirma o oposto.',
      'Correto!',
      '"Higher RAM consumption" indica maior consumo.',
      '"Privacy stays intact" confirma preservação da privacidade.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-132',
    level: 'B2',
    week: 34,
    skillId: 'b2-complex-structures',
    topic: 'Particípio passado pós-nominal reduzido (The patch released yesterday...)',
    type: 'multiple_choice',
    prompt: 'Leia: "The hotfix deployed overnight resolved the crash reported by Linux users." Quantas orações reduzidas descrevem substantivos nesta frase e qual é o verbo PRINCIPAL?',
    options: [
      'O verbo principal é "deployed"',
      'O verbo principal é "reported"',
      'Duas reduzidas ("deployed overnight" e "reported by Linux users"); o verbo principal é "resolved"',
      'Não há verbo principal na frase'
    ],
    correctIndex: 2,
    explanation: '"[That was] deployed overnight" qualifica "The hotfix"; "[that was] reported by Linux users" qualifica "the crash". O verbo principal da frase inteira é "resolved".',
    wrongReasons: [
      '"Deployed" é particípio reduzido qualificando "hotfix".',
      '"Reported" é particípio reduzido qualificando "crash".',
      'Correto!',
      '"Resolved" conecta sujeito ("The hotfix...") e objeto ("the crash...").'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },

  // --- b2-critical-reading (week 39) ---
  {
    id: 'ex-v4-133',
    level: 'B2',
    week: 39,
    skillId: 'b2-critical-reading',
    topic: 'Correlação vs. Causalidade em artigo científico',
    type: 'main_idea',
    prompt: 'Resumo de pesquisa: "While teams using tool X shipped features 20% faster, the authors caution that those teams already had senior architects, so the tool alone cannot explain the gap." Qual é a ressalva central dos autores?',
    options: [
      'A ferramenta X garante 20% mais velocidade para qualquer equipe',
      'Equipes sem arquitetos seniores são sempre mais rápidas',
      'O estudo provou que a ferramenta X atrasa projetos',
      'Há correlação, mas a ferramenta sozinha não explica o ganho porque essas equipes já contavam com arquitetos seniores'
    ],
    correctIndex: 3,
    explanation: '"Caution that..." + "cannot explain the gap" alerta contra confundir correlação observada com causalidade isolada da ferramenta.',
    wrongReasons: [
      'Os próprios autores rejeitam essa conclusão simplista.',
      'O texto sugere que a senioridade pode explicar parte do ganho.',
      'Os times entregaram mais rápido, não mais devagar.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Leitura Crítica B2'
  },
  {
    id: 'ex-v4-134',
    level: 'B2',
    week: 39,
    skillId: 'b2-critical-reading',
    topic: 'Identificar viés e linguagem carregada (Loaded language)',
    type: 'context_interpretation',
    prompt: 'Coluna de opinião: "Predictably, the bloated publisher rushed out another half-baked sequel while touting cosmetic upgrades as revolutionary." Qual é a postura do autor?',
    options: [
      'Fortemente crítica e cética, usando adjetivos negativos ("bloated", "half-baked") para questionar o marketing da editora',
      'Neutra e puramente descritiva, sem emitir juízo de valor',
      'Entusiasmada com as inovações revolucionárias do jogo',
      'Focada apenas em elogiar a velocidade de entrega da editora'
    ],
    correctIndex: 0,
    explanation: 'Termos valorativos como "predictably", "bloated", "rushed out", "half-baked" e "touting" sinalizam crítica ácida e viés claro.',
    wrongReasons: [
      'Correto!',
      'A escolha lexical está repleta de julgamento negativo.',
      '"Touting ... as revolutionary" ironiza a propaganda, não concorda com ela.',
      '"Rushed out" critica lançamento apressado.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Artigos B2'
  },
  {
    id: 'ex-v4-135',
    level: 'B2',
    week: 39,
    skillId: 'b2-critical-reading',
    topic: 'Distinguir concessão da tese principal do autor',
    type: 'main_idea',
    prompt: 'Ensaio: "Admittedly, rewriting a monolith in microservices can clarify team boundaries; nonetheless, for a five-person startup, the operational tax almost always outweighs the payoff." Qual é a TESE do autor?',
    options: [
      'Toda startup de cinco pessoas deve migrar para microsserviços imediatamente',
      'Embora reconheça um benefício, o autor defende que para uma startup pequena o custo operacional quase sempre supera o ganho',
      'Microsserviços não trazem absolutamente nenhuma clareza de fronteiras',
      'O autor não expressa nenhuma opinião prática'
    ],
    correctIndex: 1,
    explanation: '"Admittedly..." marca a concessão inicial; "nonetheless..." introduz a tese real do autor ("operational tax outweighs the payoff").',
    wrongReasons: [
      'Defende exatamente o contrário para startups pequenas.',
      'Correto!',
      'Ele admite ("Admittedly") que pode clarificar fronteiras entre equipes.',
      'A posição prática é muito clara após "nonetheless".'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },
  {
    id: 'ex-v4-136',
    level: 'B2',
    week: 39,
    skillId: 'b2-critical-reading',
    topic: 'Detectar limitação de amostra / escopo em estudo',
    type: 'exception',
    prompt: 'Relatório de mercado: "Surveyed gamers favored subscription bundles by 68%, though respondents were recruited exclusively from PC discount forums." Qual fragilidade metodológica o texto expõe?',
    options: [
      'Ninguém respondeu à pesquisa',
      'Os resultados são válidos igualmente para jogadores de console que pagam preço cheio',
      'A amostra sofre viés de seleção por ter sido recrutada exclusivamente em fóruns de desconto para PC',
      '68% dos entrevistados rejeitaram assinaturas'
    ],
    correctIndex: 2,
    explanation: '"Recruited exclusively from PC discount forums" limita a generalização: quem frequenta fóruns de desconto já tende a preferir pacotes baratos.',
    wrongReasons: [
      'Houve respondentes suficientes para medir 68%.',
      'A amostra excluiu outros perfis, impedindo essa generalização.',
      'Correto!',
      '"Favored" indica apoio de 68%, não rejeição.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Leitura Crítica B2'
  },
  {
    id: 'ex-v4-137',
    level: 'B2',
    week: 39,
    skillId: 'b2-critical-reading',
    topic: 'Reconhecer linguagem cautelosa (Hedging) em artigos técnicos',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: A frase "Preliminary benchmarks appear to suggest modest gains under synthetic workloads" faz uma afirmação cautelosa e provisória, e não uma prova definitiva em produção real.',
    options: [
      'Falso — o texto comprova ganho garantido em qualquer ambiente real',
      'Verdadeiro — "preliminary", "appear to suggest", "modest" e "synthetic workloads" limitam deliberadamente a força da conclusão'
    ],
    correctIndex: 1,
    explanation: 'O acúmulo de atenuadores ("hedging") sinaliza que o autor está sendo rigoroso e não afirma validade definitiva em produção.',
    wrongReasons: [
      'Ignora quatro marcadores explícitos de cautela e escopo limitado.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs B2'
  },

  // ===================== AVANÇADO C1 (35) =====================

  // --- c1-inversions (week 40) ---
  {
    id: 'ex-v4-138',
    level: 'C1',
    week: 40,
    skillId: 'c1-inversions',
    topic: 'Inversão negativa inicial (Little did he know / Never had...)',
    type: 'context_interpretation',
    prompt: 'Narrativa de suspense: "Little did the courier realize that the wax seal concealed a tracker." O que a abertura "Little did the courier realize" comunica?',
    options: [
      'O mensageiro percebeu um pouco e removeu o rastreador',
      'O mensageiro fazia uma pergunta sobre o tamanho do selo',
      'O mensageiro não fazia a menor ideia de que o selo escondia um rastreador',
      'O selo de cera era pequeno demais para carregar'
    ],
    correctIndex: 2,
    explanation: '"Little did [sujeito] know/realize" é uma inversão enfática literária que significa "mal sabia ele / não fazia a menor ideia".',
    wrongReasons: [
      '"Little" com inversão tem força quase totalmente negativa (nada sabia).',
      'Inversão enfática não é interrogação.',
      'Correto!',
      '"Little" modifica "realize", não o tamanho físico do selo.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Narrativa C1'
  },
  {
    id: 'ex-v4-139',
    level: 'C1',
    week: 40,
    skillId: 'c1-inversions',
    topic: 'Condicional formal invertida com Had (Had + sujeito + particípio)',
    type: 'paraphrase',
    prompt: 'Postmortem corporativo: "Had the rate limiter engaged thirty seconds sooner, the downstream queue would never have saturated." Qual frase mantém o sentido exato?',
    options: [
      'O limitador ativou trinta segundos antes e salvou a fila',
      'A fila nunca se saturou porque o limitador não existia',
      'Alguém perguntou se o limitador tinha sido ativado',
      'Se o limitador de taxa tivesse entrado em ação trinta segundos antes, a fila downstream nunca teria saturado'
    ],
    correctIndex: 3,
    explanation: '"Had [sujeito] [particípio]..." é a 3ª condicional formal sem "if" (= If the rate limiter had engaged...).',
    wrongReasons: [
      'É contrafactual: na realidade o limitador atrasou e a fila saturou.',
      'A fila saturou sim ("would never have saturated").',
      'Não é uma pergunta; termina com consequência "would never have".',
      'Correto!'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Tech Docs C1'
  },
  {
    id: 'ex-v4-140',
    level: 'C1',
    week: 40,
    skillId: 'c1-inversions',
    topic: 'Only after / Not until + inversão na oração principal',
    type: 'chronological_order',
    prompt: 'Crônica de RPG: "Only after the treaty collapsed did the frontier lords reveal their hidden fleet." Quando os senhores da fronteira revelaram a frota?',
    options: [
      'Somente depois que o tratado desmoronou',
      'Antes de assinarem o tratado',
      'Durante a negociação pacífica inicial',
      'Eles nunca revelaram a frota'
    ],
    correctIndex: 0,
    explanation: '"Only after X did [sujeito] [verbo]" inverte a oração principal para enfatizar que o ato só ocorreu DEPOIS do colapso do tratado.',
    wrongReasons: [
      'Correto!',
      '"Only after" exclui qualquer momento anterior ao colapso.',
      'A revelação só ocorreu após o rompimento.',
      '"Did ... reveal" afirma que revelaram.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · RPG C1'
  },

  // --- c1-emphatic (week 35) ---
  {
    id: 'ex-v4-141',
    level: 'C1',
    week: 35,
    skillId: 'c1-emphatic',
    topic: 'Frase clivada (It was X who/that...) para contraste de foco',
    type: 'context_interpretation',
    prompt: 'Cena de série: "It wasn\'t the budget cuts that sank the sequel — it was changing directors twice mid-production." O que a estrutura "It wasn\'t X — it was Y" enfatiza?',
    options: [
      'Que apenas os cortes de orçamento afundaram a sequência',
      'Que o verdadeiro culpado não foram os cortes de verba, e sim trocar de diretor duas vezes no meio da produção',
      'Que a sequência foi um sucesso de bilheteria',
      'Que os diretores pediram cortes de orçamento'
    ],
    correctIndex: 1,
    explanation: 'Cleft sentences ("It wasn\'t A that..., it was B") isolam e contrastam enfaticamente a causa real.',
    wrongReasons: [
      'A primeira parte rejeita explicitamente essa hipótese.',
      'Correto!',
      '"Sank the sequel" indica fracasso.',
      'Não diz que os diretores pediram cortes.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Cinema C1'
  },
  {
    id: 'ex-v4-142',
    level: 'C1',
    week: 35,
    skillId: 'c1-emphatic',
    topic: 'Elipse conversacional rápida (Might as well / Fair enough / Beats me)',
    type: 'dialogue',
    prompt: 'Legenda 180 WPM: "Server\'s still down?" — "Beats me. Might as well grab lunch while DevOps sorts it out." O que a segunda pessoa quis dizer?',
    options: [
      'Ela tem certeza absoluta do motivo e vai consertar o servidor agora',
      'Ela quer brigar com a equipe de DevOps',
      'Não faz ideia ("Beats me") e acha que já vale aproveitar para almoçar enquanto o DevOps resolve ("Might as well")',
      'O servidor já voltou e ela recusou o almoço'
    ],
    correctIndex: 2,
    explanation: '"Beats me" = sei lá / não faço ideia; "[We] might as well" = já que é assim, melhor aproveitar e fazer X.',
    wrongReasons: [
      '"Beats me" expressa total desconhecimento.',
      'Tradução literal incorreta de "beats".',
      'Correto!',
      '"While DevOps sorts it out" mostra que ainda está sendo resolvido.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas C1'
  },
  {
    id: 'ex-v4-143',
    level: 'C1',
    week: 35,
    skillId: 'c1-emphatic',
    topic: 'What-cleft (What bothers me is...) em ensaio crítico',
    type: 'main_idea',
    prompt: 'Artigo: "What makes this compiler error maddening is not its wording, but the fact that it points three files away from the actual typo." Qual é o foco principal da reclamação?',
    options: [
      'A gramática ruim do texto da mensagem de erro',
      'O compilador ser pago',
      'Não existir nenhum erro de digitação no código',
      'O fato de o erro apontar para três arquivos de distância do erro real de digitação'
    ],
    correctIndex: 3,
    explanation: '"What makes X maddening is not A, but B" usa a clivada com "What" para destacar o ponto central no final da frase.',
    wrongReasons: [
      '"Not its wording" descarta o texto da mensagem como problema principal.',
      'Não fala de preço.',
      'Há um erro real ("the actual typo").',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs C1'
  },
  {
    id: 'ex-v4-144',
    level: 'C1',
    week: 35,
    skillId: 'c1-emphatic',
    topic: 'Elipse de auxiliar + inversão curta (So do I / Nor did they)',
    type: 'meaning_match',
    prompt: 'Diálogo de filme: "The witnesses didn\'t mention the warehouse — and neither did the night watchman." O que "neither did the night watchman" informa?',
    options: [
      'O vigia noturno também NÃO mencionou o armazém',
      'O vigia noturno mencionou o armazém em detalhes',
      'Apenas o vigia noturno sabia do armazém',
      'As testemunhas acusaram o vigia noturno'
    ],
    correctIndex: 0,
    explanation: '"Neither/Nor + auxiliar + sujeito" concorda com uma oração negativa anterior ("e o vigia noturno tampouco mencionou").',
    wrongReasons: [
      'Correto!',
      'Inverte a concordância negativa de "neither did".',
      'Ele omitiu a mesma informação que as testemunhas.',
      'Não há acusação ao vigia.'
    ],
    defaultErrorCause: 'grammar',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas C1'
  },

  // --- c1-subtext (week 45) ---
  {
    id: 'ex-v4-145',
    level: 'C1',
    week: 45,
    skillId: 'c1-subtext',
    topic: 'Elogio esvaziado (Damning with faint praise) em drama',
    type: 'inference',
    prompt: 'Cena corporativa: "How was Julian\'s architecture pitch?" — "Well, his slide transitions were certainly very smooth." Qual é o subtexto da resposta?',
    options: [
      'A proposta arquitetônica foi genial e aprovada na hora',
      'O conteúdo técnico da proposta provavelmente foi fraco, já que ela só conseguiu elogiar as transições de slides',
      'Julian não usou slides na apresentação',
      'Ela adorou as decisões técnicas mas odiou os slides'
    ],
    correctIndex: 1,
    explanation: 'Elogiar exclusivamente um detalhe trivial ("slide transitions") diante de uma pergunta técnica é o recurso clássico de crítica implícita.',
    wrongReasons: [
      'Se a arquitetura fosse forte, ela teria elogiado a proposta.',
      'Correto!',
      'Ela cita explicitamente "his slide transitions".',
      'A fala elogia apenas os slides, evitando comentar o conteúdo.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas C1'
  },
  {
    id: 'ex-v4-146',
    level: 'C1',
    week: 45,
    skillId: 'c1-subtext',
    topic: 'Ameaça velada em RPG político',
    type: 'dialogue',
    prompt: 'Diálogo de facção: "I\'m sure a merchant as seasoned as you knows how fragile harbor warehouses can be during dry summers." Qual é a intenção oculta do personagem?',
    options: [
      'Dar uma aula de meteorologia sobre verões secos',
      'Oferecer um seguro gratuito contra incêndio',
      'Fazer uma ameaça velada de incendiar os armazéns caso o mercador não coopere',
      'Elogiar a construção resistente dos armazéns'
    ],
    correctIndex: 2,
    explanation: 'Lembrar o quão "frágeis" armazéns são em verões secos sob tom cortês ("as seasoned as you") funciona como intimidação implícita.',
    wrongReasons: [
      'Ignora completamente a carga intimidatória do subtexto.',
      'Não há oferta de ajuda ou seguro.',
      'Correto!',
      '"Fragile" significa frágeis, não resistentes.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · RPG C1'
  },
  {
    id: 'ex-v4-147',
    level: 'C1',
    week: 45,
    skillId: 'c1-subtext',
    topic: 'Marcações [CC] alterando o sentido real da fala',
    type: 'context_interpretation',
    prompt: 'Legenda [CC]: "[long pause, avoids eye contact] Sure. I\'ll definitely forward your resume to the board first thing Monday." O que a rubrica [CC] sinaliza ao espectador?',
    options: [
      'Que ele está empolgado e vai enviar o currículo no domingo',
      'Que o microfone falhou durante a cena',
      'Que o conselho já contratou a pessoa',
      'Que a promessa provavelmente é insincera ou relutante, apesar das palavras "Sure" e "definitely"'
    ],
    correctIndex: 3,
    explanation: 'Pausa longa + evitar contato visual contradizem a certeza verbal de "Sure / definitely", revelando hesitação ou promessa vazia.',
    wrongReasons: [
      'A linguagem corporal nega entusiasmo.',
      '[long pause] descreve atuação, não falha técnica.',
      'Não há confirmação de contratação.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas C1'
  },

  // --- c1-irony-sarcasm (week 36) ---
  {
    id: 'ex-v4-148',
    level: 'C1',
    week: 36,
    skillId: 'c1-irony-sarcasm',
    topic: 'Understatement britânico em situações graves',
    type: 'non_literal',
    prompt: 'Diário de bordo após tempestade: "Losing the rudder and both sails fifty miles off shore made for a mildly inconvenient afternoon." Qual é o efeito de "mildly inconvenient"?',
    options: [
      'Atenuação irônica (understatement): minimiza propositalmente uma emergência gravíssima com humor seco',
      'Relato literal indicando que quase nada aconteceu',
      'Confirmação de que o barco tinha velas extras intactas',
      'Elogio ao clima agradável da tarde'
    ],
    correctIndex: 0,
    explanation: 'Chamar perder leme e velas em alto-mar de "levemente inconveniente" é o exemplo clássico de understatement irônico.',
    wrongReasons: [
      'Correto!',
      'Perder leme e ambas as velas a 50 milhas da costa é grave.',
      'Não menciona velas reservas.',
      'A ironia inverte completamente o tom de leveza.'
    ],
    defaultErrorCause: 'literal_translation',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Humor & Ironia C1'
  },
  {
    id: 'ex-v4-149',
    level: 'C1',
    week: 36,
    skillId: 'c1-irony-sarcasm',
    topic: 'Sarcasmo seco (Deadpan) em séries',
    type: 'dialogue',
    prompt: 'Série de investigação (após o servidor apagar o backup inteiro): "Oh, brilliant — nothing improves a Friday evening quite like rebuilding a production database from memory." O falante está feliz?',
    options: [
      'Sim, ele adora reconstruir bancos na sexta à noite',
      'Não — "Oh, brilliant" e "nothing improves..." são puro sarcasmo expressando frustração extrema',
      'Ele acha que o banco já foi restaurado sozinho',
      'Ele está elogiando o backup automático'
    ],
    correctIndex: 1,
    explanation: 'A estrutura hiperbólica positiva aplicada a um desastre de sexta à noite inverte totalmente a polaridade para sarcasmo.',
    wrongReasons: [
      'Leitura literal falha completamente diante do contexto do desastre.',
      'Correto!',
      'O backup foi apagado.',
      'O comentário ironiza justamente a perda do backup.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Legendas C1'
  },
  {
    id: 'ex-v4-150',
    level: 'C1',
    week: 36,
    skillId: 'c1-irony-sarcasm',
    topic: 'Cortesia indireta com Would you mind -> Not at all',
    type: 'dialogue',
    prompt: 'Cena de filme: "Would you mind lowering the blinds?" — "Not at all, go right ahead." A segunda pessoa se incomodou com o pedido?',
    options: [
      'Sim, ela proibiu abaixar as persianas',
      'Ela disse que as persianas estão quebradas',
      'Não — "Not at all" significa "de jeito nenhum (não me importo)", autorizando prontamente',
      'Ela pediu para abrir as persianas ainda mais'
    ],
    correctIndex: 2,
    explanation: 'Como a pergunta é "Você se importaria...?", responder negativamente ("Not at all") significa "Não me importo nada -> pode fazer!".',
    wrongReasons: [
      'Armadilha clássica: traduzir "Not at all" como recusa.',
      'Não há menção de defeito.',
      'Correto!',
      '"Go right ahead" autoriza fazer o que foi pedido.'
    ],
    defaultErrorCause: 'literal_translation',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Cotidiano C1'
  },
  {
    id: 'ex-v4-151',
    level: 'C1',
    week: 36,
    skillId: 'c1-irony-sarcasm',
    topic: 'Ironia estrutural com "Not exactly" e "Hardly"',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: Quando um crítico escreve "A 140-gigabyte day-one patch is hardly a reassuring sign of polish", ele está dizendo de forma irônica que o patch NÃO transmite confiança nenhuma.',
    options: [
      'Falso — "hardly" indica que o jogo está altamente polido',
      'Verdadeiro — "hardly a reassuring sign" atenua ironicamente uma crítica severa ("está longe de ser um bom sinal")'
    ],
    correctIndex: 1,
    explanation: '"Hardly + substantivo positivo" funciona como negação irônica polida ("longe de ser um sinal tranquilizador").',
    wrongReasons: [
      '"Hardly" tem valor negativo (= quase nada / longe de ser).',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Jogos C1'
  },

  // --- c1-figurative (week 43) ---
  {
    id: 'ex-v4-152',
    level: 'C1',
    week: 43,
    skillId: 'c1-figurative',
    topic: 'Verbos metafóricos editoriais: Backfire, Compound e Gloss over',
    type: 'meaning_match',
    prompt: 'Editorial: "Attempting to gloss over the latency bug backfired quickly, compounding customer churn across enterprise accounts." O que os três verbos descrevem?',
    options: [
      'Minimizar/encobrir o bug saiu pela culatra e agravou cumulativamente a perda de clientes',
      'Polir a tela melhorou o servidor e reduziu cancelamentos',
      'Corrigir o bug causou um incêndio físico no prédio',
      'Os clientes elogiaram a transparência da empresa'
    ],
    correctIndex: 0,
    explanation: 'gloss over = passar por cima/disfarçar; backfire = sair pela culatra; compound = agravar somando um problema a outro.',
    wrongReasons: [
      'Correto!',
      'Sentido oposto para todos os verbos.',
      'Tradução literal de "backfire".',
      'Houve aumento de "customer churn" (perda de clientes).'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Ensaios C1'
  },
  {
    id: 'ex-v4-153',
    level: 'C1',
    week: 43,
    skillId: 'c1-figurative',
    topic: 'Metáforas estruturais: Weather the storm / Double-edged sword',
    type: 'non_literal',
    prompt: 'Análise de indústria: "Procedural level generation is a double-edged sword: it extends replayability, yet strips away handcrafted pacing." Por que o autor chama o recurso de "double-edged sword"?',
    options: [
      'Porque só funciona em jogos medievais de espada',
      'Porque traz um benefício claro (rejogabilidade) e ao mesmo tempo um prejuízo relevante (perda de ritmo artesanal)',
      'Porque dobra a velocidade de carregamento das fases',
      'Porque torna o jogo duas vezes mais caro'
    ],
    correctIndex: 1,
    explanation: '"Double-edged sword" (faca de dois gumes) expressa uma solução que corta a favor e contra simultaneamente.',
    wrongReasons: [
      'Leitura literal de "sword".',
      'Correto!',
      'Não fala sobre tempo de carregamento.',
      'Não menciona preço.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Jogos C1'
  },
  {
    id: 'ex-v4-154',
    level: 'C1',
    week: 43,
    skillId: 'c1-figurative',
    topic: 'Verbos de precisão literária: Convey, Erode, Galvanize',
    type: 'word_match',
    prompt: 'Crítica de cinema: "Sparse dialogue conveys quiet grief while years of secrecy slowly erode trust — until one leaked tape galvanizes the town." Qual trio traduz (conveys / erode / galvanizes)?',
    options: [
      'Esconde / constrói / acalma',
      'Destrói / pinta / silencia',
      'Transmite (expressa) / corroem (desgastam aos poucos) / mobiliza subitamente (sacode para a ação)',
      'Traduz / consertam / congela'
    ],
    correctIndex: 2,
    explanation: 'convey = transmitir/expressar emoção ou ideia; erode = corroer/desgastar gradualmente; galvanize = eletrizar/mobilizar para ação.',
    wrongReasons: [
      'Inverte os sentidos dos três verbos.',
      'Não corresponde ao vocabulário editorial.',
      'Correto!',
      '"Galvanize" significa impulsionar à ação, o oposto de congelar.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Cinema C1'
  },

  // --- c1-implicit-meaning (week 45) ---
  {
    id: 'ex-v4-155',
    level: 'C1',
    week: 45,
    skillId: 'c1-implicit-meaning',
    topic: 'Conectar pistas dispersas em relatório investigativo',
    type: 'inference',
    prompt: 'Relatório: "All badge swipes after midnight were logged under a retired contractor\'s ID — the same ID whose deactivation ticket sat unassigned on the security chief\'s desk for four months." O que o texto implica fortemente?',
    options: [
      'O ex-terceirizado voltou oficialmente ao cargo',
      'O sistema de crachás não registra horários após meia-noite',
      'Os crachás são desativados automaticamente no primeiro dia',
      'Negligência ou possível conivência do chefe de segurança permitiu acesso noturno indevido por uma credencial que já deveria estar inativa'
    ],
    correctIndex: 3,
    explanation: 'A conexão entre acessos após meia-noite + ID aposentado + chamado parado há 4 meses na mesa do chefe aponta negligência grave ou cumplicidade.',
    wrongReasons: [
      '"Retired contractor" indica que ele já estava desligado.',
      'O texto afirma que os acessos foram registrados ("were logged").',
      'O ticket de desativação ficou parado por quatro meses.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Inferência C1'
  },
  {
    id: 'ex-v4-156',
    level: 'C1',
    week: 45,
    skillId: 'c1-implicit-meaning',
    topic: 'Inferir consequência não declarada em diálogo cortado',
    type: 'dialogue',
    prompt: 'Série médica: "Did the lab confirm the biopsy?" — "Dr. Patel cleared her entire afternoon and asked the family to come in together." O que está implícito?',
    options: [
      'O resultado provavelmente é grave e exigirá uma conversa delicada com toda a família reunida',
      'O exame deu totalmente normal e será enviado por SMS',
      'A Dra. Patel tirou folga para viajar à tarde',
      'O laboratório perdeu a amostra'
    ],
    correctIndex: 0,
    explanation: 'Desmarcar toda a tarde e pedir à família que venha junta evita dizer "má notícia" em voz alta, mas comunica gravidade imediata.',
    wrongReasons: [
      'Correto!',
      'Resultados rotineiros não exigem esvaziar a agenda e chamar a família toda.',
      'Ela liberou a agenda para atender a família.',
      'Não há pista de perda de amostra.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Legendas C1'
  },
  {
    id: 'ex-v4-157',
    level: 'C1',
    week: 45,
    skillId: 'c1-implicit-meaning',
    topic: 'Ler pressuposição oculta em comunicado corporativo',
    type: 'context_interpretation',
    prompt: 'Comunicado: "To align our roadmap with evolving market realities, we will be transitioning select regional hubs to a leaner operational footprint." O que o jargão corporativo realmente anuncia?',
    options: [
      'Expansão acelerada com contratação em massa',
      'Cortes de custos, enxugamento de equipe ou fechamento parcial de escritórios regionais',
      'Aumento salarial em todos os escritórios',
      'Lançamento de um novo produto gratuito'
    ],
    correctIndex: 1,
    explanation: 'Eufemismos como "align with market realities" e "leaner operational footprint" (estrutura mais enxuta) encobrem demissões ou fechamento de sedes.',
    wrongReasons: [
      '"Leaner" significa mais enxuto/menor, não expansão.',
      'Correto!',
      'Não há menção de aumento salarial.',
      'Não trata de produto gratuito.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Artigos C1'
  },
  {
    id: 'ex-v4-158',
    level: 'C1',
    week: 45,
    skillId: 'c1-implicit-meaning',
    topic: 'Inferência por omissão significativa em crítica',
    type: 'inference',
    prompt: 'Review de RPG: "Across forty hours, the soundtrack swells beautifully and the coastal vistas stun in 4K. Those hoping for meaningful choices or responsive combat, however, may find themselves watching the clock." Qual é o veredito implícito do crítico?',
    options: [
      'O jogo é excelente em narrativa interativa e combate',
      'O relógio dentro do jogo é a melhor mecânica do título',
      'O jogo brilha no audiovisual, mas entedia quem espera boas escolhas ou combate responsivo',
      'A trilha sonora e os gráficos em 4K são fracos'
    ],
    correctIndex: 2,
    explanation: '"Watching the clock" (ficar olhando o relógio) sinaliza tédio: o crítico elogia som/gráficos e implica que gameplay e escolhas decepcionam.',
    wrongReasons: [
      'Esses são exatamente os pontos em que o leitor ficará entediado.',
      'Leitura literal de "watching the clock".',
      'Correto!',
      'Trilha e paisagens foram elogiadas ("swells beautifully", "stun").'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Jogos C1'
  },
  {
    id: 'ex-v4-159',
    level: 'C1',
    week: 45,
    skillId: 'c1-implicit-meaning',
    topic: 'Pressuposição em verbos factivos (Regret, Manage to, Still)',
    type: 'detail',
    prompt: 'Artigo técnico: "Even after migrating to Rust, the team still failed to eliminate tail-latency spikes during peak checkout." O que a palavra "still" pressupõe sobre o período ANTES da migração?',
    options: [
      'Não existiam picos de latência antes do Rust',
      'A migração para Rust criou os picos pela primeira vez',
      'O checkout foi desligado nos horários de pico',
      'Os picos de latência de cauda já existiam antes da migração para Rust e persistiram depois dela'
    ],
    correctIndex: 3,
    explanation: '"Even after X, ... still failed to eliminate Y" pressupõe que Y já era um problema anterior que motivou a tentativa de solução.',
    wrongReasons: [
      '"Still" implica continuidade de um problema pré-existente.',
      'Se fosse novo, não usaria "still failed to eliminate".',
      'O checkout seguiu recebendo pico de tráfego.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Tech Docs C1'
  },

  // --- c1-register (week 48) ---
  {
    id: 'ex-v4-160',
    level: 'C1',
    week: 48,
    skillId: 'c1-register',
    topic: 'Inglês britânico coloquial: Reckon, Gutted e Chuffed',
    type: 'word_match',
    prompt: 'Série britânica: "I reckon we\'ll lose the lease — Sam\'s gutted, whereas the landlord looks rather chuffed." Qual trio traduz (reckon / gutted / chuffed)?',
    options: [
      'Acho (calculo) / arrasado (muito decepcionado) / super satisfeito (contente)',
      'Prometo / com fome / furioso',
      'Duvido / aliviado / entediado',
      'Lembro / confuso / cansado'
    ],
    correctIndex: 0,
    explanation: 'Vocabulário UK essencial em séries: reckon = achar/supor; gutted = arrasado/devastado; chuffed = muito feliz/satisfeito.',
    wrongReasons: [
      'Correto!',
      'Nenhum dos três sentidos corresponde ao uso britânico.',
      'Inverte os sentimentos de Sam e do proprietário.',
      'Cansado no UK coloquial seria "knackered".'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Registro UK C1'
  },
  {
    id: 'ex-v4-161',
    level: 'C1',
    week: 48,
    skillId: 'c1-register',
    topic: 'Gírias contemporâneas (No-brainer, Lowkey, Sketchy)',
    type: 'dialogue',
    prompt: 'Podcast de games: "Buying the bundle at 80% off is a no-brainer, though that third-party key site looks sketchy — I\'m lowkey nervous about using my card there." O que o apresentador disse?',
    options: [
      'O pacote é caro demais e o site terceiro é o mais confiável',
      'Comprar o pacote com 80% off é decisão óbvia, mas o site parece suspeito e ele fica meio/discretamente apreensivo em pôr o cartão lá',
      'Ele não tem cérebro para escolher jogos e perdeu o cartão',
      'Ele recomendou fortemente colocar o cartão no site terceiro'
    ],
    correctIndex: 1,
    explanation: 'no-brainer = escolha óbvia sem pensar duas vezes; sketchy = suspeito/duvidoso; lowkey = discretamente / meio (sem fazer alarde).',
    wrongReasons: [
      'Inverte tanto "no-brainer" quanto "sketchy".',
      'Correto!',
      'Tradução literal incorreta de "no-brainer".',
      'Ele expressa receio ("nervous"), não recomendação.'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 4,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Registro Atual C1'
  },
  {
    id: 'ex-v4-162',
    level: 'C1',
    week: 48,
    skillId: 'c1-register',
    topic: 'Contraste de registro: Formal jurídico/técnico vs. Informal falado',
    type: 'paraphrase',
    prompt: 'Contrato de licença: "Notwithstanding prior agreements, any unauthorized redistribution shall constitute grounds for immediate termination." Qual versão em registro direto expressa o mesmo?',
    options: [
      'Acordos antigos permitem redistribuir o software livremente',
      'Redistribuir sem autorização só gera um aviso amigável após 30 dias',
      'Apesar de acordos anteriores, redistribuir sem permissão dá motivo para encerrar o contrato na hora',
      'O contrato nunca pode ser encerrado por redistribuição'
    ],
    correctIndex: 2,
    explanation: '"Notwithstanding" = apesar de / não obstante; "shall constitute grounds for" = constituirá justificativa/base para encerramento imediato.',
    wrongReasons: [
      '"Notwithstanding" sobrepõe esta cláusula aos acordos antigos.',
      '"Immediate termination" significa rescisão imediata, não aviso de 30 dias.',
      'Correto!',
      'Afirma justamente o contrário.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Registro Formal C1'
  },

  // --- c1-collocations (week 41) ---
  {
    id: 'ex-v4-163',
    level: 'C1',
    week: 41,
    skillId: 'c1-collocations',
    topic: 'At stake / On the verge of / In the long run',
    type: 'context_interpretation',
    prompt: 'Artigo estratégico: "With two million users at stake and the startup on the verge of running dry, cutting technical debt felt risky — yet paid off in the long run." Qual é o sentido das três colocações?',
    options: [
      'Com dois milhões de usuários cancelados / perto de lucrar / em uma corrida longa',
      'Com dois milhões em estoque / à beira de expandir / no curto prazo',
      'Com dois milhões garantidos / sem risco / apenas na primeira semana',
      'Com dois milhões de usuários em jogo / à beira de ficar sem caixa / no longo prazo'
    ],
    correctIndex: 3,
    explanation: 'at stake = em jogo/em risco; on the verge of = à beira de; in the long run = no longo prazo.',
    wrongReasons: [
      'Confunde "at stake" com cancelado e traduz "long run" literalmente.',
      '"Running dry" significa ficar sem recursos, não expandir.',
      'Inverte a ideia de risco ("at stake") e prazo ("long run").',
      'Correto!'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Colocações C1'
  },
  {
    id: 'ex-v4-164',
    level: 'C1',
    week: 41,
    skillId: 'c1-collocations',
    topic: 'Nothing short of (nada menos que) e By no means (de forma alguma)',
    type: 'meaning_match',
    prompt: 'Review de filme: "The cinematography is nothing short of breathtaking, though the third act is by no means flawless." Qual combinação traduz as duas colocações?',
    options: [
      '"Nada menos que" (absolutamente de tirar o fôlego) e "de modo algum / longe de ser" (impecável)',
      '"Muito curta" e "sem recursos financeiros"',
      '"Quase ruim" e "totalmente perfeita"',
      '"Sem importância" e "por todos os meios"'
    ],
    correctIndex: 0,
    explanation: '"Nothing short of" intensifica ao extremo ("nada menos que"); "by no means" nega com ênfase ("de maneira alguma").',
    wrongReasons: [
      'Correto!',
      'Tradução literal enganosa de "short" e "means".',
      'Inverte o valor das duas expressões.',
      '"By no means" é negação, o oposto de "por todos os meios".'
    ],
    defaultErrorCause: 'literal_translation',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Cinema C1'
  },
  {
    id: 'ex-v4-165',
    level: 'C1',
    week: 41,
    skillId: 'c1-collocations',
    topic: 'Bear in mind / Take into account / Shed light on',
    type: 'sentence_cloze',
    prompt: 'Nota de pesquisa: "These newly uncovered logs ___ light on the outage, though reviewers must ___ in mind that sampling was throttled." Qual par completa as colocações naturais?',
    options: [
      'throw / hold',
      'shed / bear',
      'drop / carry',
      'push / put'
    ],
    correctIndex: 1,
    explanation: 'As colocações fixas em inglês formal são "shed light on" (lançar luz sobre / esclarecer) e "bear in mind" (ter em mente).',
    wrongReasons: [
      'Não formam as colocações idiomáticas padrão desse par.',
      'Correto!',
      '"Drop light" e "carry in mind" não são colocações naturais.',
      'Combinações artificiais inexistentes no inglês idiomático.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Expansão v4 · Tech Docs C1'
  },
  {
    id: 'ex-v4-166',
    level: 'C1',
    week: 41,
    skillId: 'c1-collocations',
    topic: 'Point of no return / Far cry from / Come to terms with',
    type: 'idiom_recognition',
    prompt: 'Crônica de RPG: "The final patch is a far cry from the buggy launch build, yet long-time fans still struggle to come to terms with the altered ending." O que o texto afirma?',
    options: [
      'O patch final é idêntico ao lançamento cheio de bugs',
      'Os fãs choraram de alegria com o novo final',
      'O patch final está muito distante (muito melhor) da versão de lançamento, mas fãs antigos ainda custam a aceitar/lidar com o final alterado',
      'O jogo nunca recebeu nenhum patch após o lançamento'
    ],
    correctIndex: 2,
    explanation: '"A far cry from" = muito diferente/distante de; "come to terms with" = aceitar/conformar-se com algo difícil.',
    wrongReasons: [
      '"Far cry from" expressa enorme diferença, não igualdade.',
      'Tradução literal errada de "cry".',
      'Correto!',
      'O texto fala explicitamente do "final patch".'
    ],
    defaultErrorCause: 'idiom',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Jogos C1'
  },

  // --- c1-technical-academic (week 51) ---
  {
    id: 'ex-v4-167',
    level: 'C1',
    week: 51,
    skillId: 'c1-technical-academic',
    topic: 'RFC de sistemas distribuídos: Eventual consistency e Quorums',
    type: 'instruction_analysis',
    prompt: 'Especificação RFC: "Under network partitions, the cluster sacrifices strict linearizability in favor of write availability, reconciling conflicting replicas asynchronously once connectivity heals." O que o sistema prioriza durante uma partição de rede?',
    options: [
      'Bloquear todas as escritas até a rede voltar completamente',
      'Descartar permanentemente todas as réplicas conflitantes',
      'Exigir linearizabilidade estrita mesmo sem rede',
      'Prioriza disponibilidade de escrita (write availability), conciliando réplicas conflitantes de forma assíncrona após o retorno da rede'
    ],
    correctIndex: 3,
    explanation: '"Sacrifices X in favor of Y" indica claramente que o cluster abre mão de linearizabilidade estrita para manter escrita disponível e reconciliar depois.',
    wrongReasons: [
      'Pelo contrário, mantém escritas disponíveis ("write availability").',
      '"Reconciling" significa conciliar/mesclar, não descartar.',
      'Ele sacrifica exatamente a linearizabilidade estrita.',
      'Correto!'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Engenharia C1'
  },
  {
    id: 'ex-v4-168',
    level: 'C1',
    week: 51,
    skillId: 'c1-technical-academic',
    topic: 'Documentação de segurança: Backpressure e Graceful degradation',
    type: 'main_idea',
    prompt: 'Design doc: "Rather than letting unbounded queues exhaust heap memory, the ingestion gateway applies backpressure and sheds non-essential telemetry so core checkout traffic degrades gracefully." Qual é o objetivo arquitetural descrito?',
    options: [
      'Evitar esgotamento de memória aplicando contrapressão e descartando telemetria secundária para proteger o fluxo essencial de checkout',
      'Armazenar filas ilimitadas na memória RAM indefinidamente',
      'Interromper o checkout para priorizar logs de telemetria',
      'Reiniciar o gateway toda vez que chega uma compra'
    ],
    correctIndex: 0,
    explanation: '"Sheds non-essential telemetry" (descarta carga não essencial) + "backpressure" protegem o checkout principal evitando queda catastrófica por falta de memória.',
    wrongReasons: [
      'Correto!',
      '"Rather than letting unbounded queues exhaust heap memory" rejeita exatamente filas sem limite.',
      'Inverte a prioridade: telemetria é descartada para proteger o checkout.',
      'Não há menção de reiniciar o gateway.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Engenharia C1'
  },
  {
    id: 'ex-v4-169',
    level: 'C1',
    week: 51,
    skillId: 'c1-technical-academic',
    topic: 'Artigo acadêmico: Conflating, Operationalize e Confounding variables',
    type: 'context_interpretation',
    prompt: 'Paper de ciência cognitiva: "Prior reviews often conflated passive exposure with active recall, failing to control for confounding variables such as prior vocabulary size." Qual falha metodológica o artigo critica nos estudos anteriores?',
    options: [
      'Os estudos anteriores usaram amostras grandes demais',
      'Eles misturaram exposição passiva com recordação ativa sem controlar variáveis de confusão como vocabulário prévio',
      'Os estudos anteriores provaram que vocabulário prévio não interfere em nada',
      'Os revisores recusaram publicar dados sobre exposição passiva'
    ],
    correctIndex: 1,
    explanation: '"Conflated A with B" = misturaram/confundiram conceitos distintos; "confounding variables" = variáveis de confusão que distorcem o resultado.',
    wrongReasons: [
      'Não critica o tamanho da amostra.',
      'Correto!',
      'O artigo cita vocabulário prévio justamente como fator que precisa ser controlado.',
      'O texto fala de falha analítica, não de censura editorial.'
    ],
    defaultErrorCause: 'vocabulary',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Acadêmico C1'
  },

  // --- c1-complex-narratives (week 49) ---
  {
    id: 'ex-v4-170',
    level: 'C1',
    week: 49,
    skillId: 'c1-complex-narratives',
    topic: 'Narrador não confiável: Racionalização e autoengano',
    type: 'inference',
    prompt: 'Monólogo de RPG literário: "I burned the ledger strictly to spare the apprentices from panic — certainly not because my own signature sat beneath the forged weights on page twelve." O que o leitor conclui sobre a real motivação do narrador?',
    options: [
      'Ele agiu por pura generosidade altruísta com os aprendizes',
      'O livro-razão foi destruído por acidente durante um incêndio na cozinha',
      'Ele provavelmente queimou o livro-razão para destruir a prova da própria fraude, disfarçando o ato como cuidado com os aprendizes',
      'Não havia nenhuma assinatura dele na página doze'
    ],
    correctIndex: 2,
    explanation: 'A negação excessivamente específica ("certainly not because my own signature sat beneath the forged weights on page twelve") denuncia a real motivação culpada.',
    wrongReasons: [
      'Aceita a justificativa de fachada sem notar a confissão involuntária.',
      'Ele afirma explicitamente "I burned the ledger".',
      'Correto!',
      'A própria frase confirma que a assinatura dele estava na página doze.'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · Narrativa C1'
  },
  {
    id: 'ex-v4-171',
    level: 'C1',
    week: 49,
    skillId: 'c1-complex-narratives',
    topic: 'Intriga política e dupla lealdade em RPG denso',
    type: 'context_interpretation',
    prompt: 'Códice da corte: "Chancellor Mireille funded both the dockworkers\' strike and the private mercenaries hired to break it, ensuring that whichever faction knelt first would owe its survival to her treasury." Qual era a estratégia da Chanceler?',
    options: [
      'Apoiar exclusivamente os estivadores por convicção ideológica',
      'Falir o próprio tesouro financiando batalhas aleatórias',
      'Permanecer neutra sem investir moedas em nenhum lado',
      'Financiar os dois lados opostos para garantir que o vencedor ou sobrevivente ficasse em dívida com ela de qualquer jeito'
    ],
    correctIndex: 3,
    explanation: '"Funded both X and Y, ensuring that whichever faction knelt first would owe its survival to her" descreve manipulação política clássica nos dois lados.',
    wrongReasons: [
      'Ela financiou também os mercenários contratados para quebrar a greve.',
      'O objetivo era controle político/financeiro, não falência.',
      'Ela financiou ativamente ambos os lados.',
      'Correto!'
    ],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Expansão v4 · RPG C1'
  },
  {
    id: 'ex-v4-172',
    level: 'C1',
    week: 49,
    skillId: 'c1-complex-narratives',
    topic: 'Flashback implícito e troca de perspectiva em roteiro de cinema',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: Em um drama que corta para um quarto sem energia enquanto a voz em off diz "Looking back now, we mistook silence for peace — the treaty had already been breached two weeks prior", a narração ocorre no futuro relembrando um evento anterior à cena.',
    options: [
      'Verdadeiro — "Looking back now" posiciona a voz no futuro retrospectivo, e "had already been breached two weeks prior" recua ainda mais no tempo',
      'Falso — tudo acontece simultaneamente no tempo presente sem perspectiva retrospectiva'
    ],
    correctIndex: 0,
    explanation: '"Looking back now" cria a distância retrospectiva do narrador; "mistook" (Simple Past) e "had already been breached" (Past Perfect passivo) constroem três camadas temporais.',
    wrongReasons: [
      'Correto!',
      'Os marcadores "Looking back now" e "had already been breached two weeks prior" provam múltiplas camadas temporais.'
    ],
    defaultErrorCause: 'verb_tense',
    difficulty: 5,
    recommendedSec: 30,
    sourceNote: 'Expansão v4 · Cinema C1'
  }
];
