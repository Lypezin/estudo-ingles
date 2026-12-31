import type { QuizQuestion } from '../types';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type MediaKind = 'Filme' | 'Série' | 'Jogo' | 'YouTube & Leitura';

export interface MediaRecommendation {
  id: string;
  title: string;
  level: CefrLevel;
  kind: MediaKind;
  genre: string;
  accent: 'US' | 'UK' | 'AU' | 'Texto';
  wpm: string;
  whyItWorks: string;
  subtitleTip: string;
}

export const LEVEL_SUMMARIES: Record<CefrLevel, { label: string; subtitleMode: string; targetWpm: string; focus: string }> = {
  A1: {
    label: 'Base Inicial · A1',
    subtitleMode: 'Legenda dupla (EN + PT) ou cena curta repetida',
    targetWpm: '90–110 WPM',
    focus: 'Diálogos curtos, contexto visual evidente e jogos com texto pausável.'
  },
  A2: {
    label: 'Consolidação · A2',
    subtitleMode: 'Legenda dupla passando para só EN em cenas já vistas',
    targetWpm: '110–130 WPM',
    focus: 'Sitcoms cotidianas, animações de fala clara e jogos de aventura/exploração.'
  },
  B1: {
    label: 'Independência · B1',
    subtitleMode: 'Legenda apenas em inglês (pausa só se perder a cena)',
    targetWpm: '135–155 WPM',
    focus: 'Séries populares, filmes mainstream modernos e RPGs com história forte.'
  },
  B2: {
    label: 'Autonomia · B2',
    subtitleMode: 'Legenda EN sem pausa + captura de 3 a 5 expressões no final',
    targetWpm: '155–175 WPM',
    focus: 'Thrillers, ficção científica, diálogos rápidos, sarcasmo e RPGs densos.'
  },
  C1: {
    label: 'Compreensão Fluente · C1',
    subtitleMode: 'Legenda EN [CC] sem pausa em ritmo nativo',
    targetWpm: '175–195 WPM',
    focus: 'Subtexto, ironia seca, inglês britânico rápido, roteiros densos e jornalismo.'
  }
};

export const MEDIA_CATALOG: MediaRecommendation[] = [
  // ===================== A1 (6 itens) =====================
  {
    id: 'med-a1-1',
    title: 'Finding Nemo (Procurando Nemo)',
    level: 'A1',
    kind: 'Filme',
    genre: 'Animação / Aventura',
    accent: 'US',
    wpm: '~100 WPM',
    whyItWorks: 'Vozes bem articuladas, frases curtas e ações visuais que ilustram exatamente o que está sendo dito.',
    subtitleTip: 'Use legenda dupla (EN + PT) na primeira vez e reveja 5 minutos marcantes só com legenda EN.'
  },
  {
    id: 'med-a1-2',
    title: 'Paddington (1 e 2)',
    level: 'A1',
    kind: 'Filme',
    genre: 'Comédia / Família',
    accent: 'UK',
    wpm: '~105 WPM',
    whyItWorks: 'Inglês britânico cristalino, dicção pausada e vocabulário concreto de casa, cidade e rotina.',
    subtitleTip: 'Excelente porta de entrada para acostumar os olhos ao vocabulário britânico sem correria.'
  },
  {
    id: 'med-a1-3',
    title: 'Extra English',
    level: 'A1',
    kind: 'Série',
    genre: 'Sitcom Didática (YouTube)',
    accent: 'UK',
    wpm: '~95 WPM',
    whyItWorks: 'Série criada especialmente para estudantes no formato de sitcom (estilo Friends), com ritmo devagar e humor leve.',
    subtitleTip: 'Tente assistir já com legenda apenas em inglês — você vai entender mais de 80% logo no início.'
  },
  {
    id: 'med-a1-4',
    title: 'Bluey',
    level: 'A1',
    kind: 'Série',
    genre: 'Animação Curta (7 min)',
    accent: 'AU',
    wpm: '~105 WPM',
    whyItWorks: 'Episódios de 7 minutos, roteiro inteligente que adultos curtem e vocabulário cotidiano muito repetido.',
    subtitleTip: 'Ideal para fazer o Loop de Cena: 7 min com legenda dupla, depois 7 min só com legenda EN.'
  },
  {
    id: 'med-a1-5',
    title: 'Stardew Valley',
    level: 'A1',
    kind: 'Jogo',
    genre: 'Simulação / RPG Leve',
    accent: 'Texto',
    wpm: 'Pausável',
    whyItWorks: 'Diálogos curtos que só avançam quando você clica, vocabulário prático de tarefas, itens, estações e clima.',
    subtitleTip: 'Leia cada caixa de diálogo com calma e mande para o Anki só verbos e itens que aparecem toda hora.'
  },
  {
    id: 'med-a1-6',
    title: 'A Short Hike',
    level: 'A1',
    kind: 'Jogo',
    genre: 'Exploração / Indie',
    accent: 'Texto',
    wpm: 'Pausável',
    whyItWorks: 'Conversas curtas, amigáveis e naturais sobre exploração; zera em poucas horas e dá sensação rápida de vitória.',
    subtitleTip: 'Jogue 100% em inglês sem tradutor automático e consulte apenas palavras que travem o objetivo.'
  },
  {
    id: 'med-a1-7',
    title: 'BBC Learning English · English at the Movies & Graded Stories',
    level: 'A1',
    kind: 'YouTube & Leitura',
    genre: 'Vídeos Curtos + Leitura Graduada',
    accent: 'UK',
    wpm: '~100 WPM',
    whyItWorks: 'Vídeos de 1 a 3 minutos explicando expressões reais de filmes com legendas limpas e textos graduados acessíveis.',
    subtitleTip: 'Assista com legenda em inglês ligada e anote 1 expressão nova por episódio no Anki.'
  },

  // ===================== A2 (6 itens) =====================
  {
    id: 'med-a2-1',
    title: 'Forrest Gump',
    level: 'A2',
    kind: 'Filme',
    genre: 'Drama / Clássico',
    accent: 'US',
    wpm: '~115 WPM',
    whyItWorks: 'A narração pausada de Forrest usa frases diretas no passado simples, sendo um dos filmes reais mais fáceis de acompanhar.',
    subtitleTip: 'Ótimo para treinar verbos no passado (-ed e irregulares) com legenda EN.'
  },
  {
    id: 'med-a2-2',
    title: 'The Terminal (O Terminal)',
    level: 'A2',
    kind: 'Filme',
    genre: 'Comédia Dramática',
    accent: 'US',
    wpm: '~120 WPM',
    whyItWorks: 'O próprio protagonista está aprendendo inglês no aeroporto, então os outros personagens falam de forma clara e repetem instruções.',
    subtitleTip: 'Preste atenção em pedidos, regras e placas do aeroporto — vocabulário útil de vida real.'
  },
  {
    id: 'med-a2-3',
    title: 'Friends',
    level: 'A2',
    kind: 'Série',
    genre: 'Sitcom / Cotidiano',
    accent: 'US',
    wpm: '~125 WPM',
    whyItWorks: 'Cenários repetidos, conversas sobre trabalho, encontros e amizade, cheias de phrasal verbs básicos e contrações reais.',
    subtitleTip: 'Escolha episódios que você já conhece em português e reveja com legenda apenas em inglês.'
  },
  {
    id: 'med-a2-4',
    title: 'Avatar: The Last Airbender',
    level: 'A2',
    kind: 'Série',
    genre: 'Animação / Fantasia',
    accent: 'US',
    wpm: '~125 WPM',
    whyItWorks: 'História envolvente com dublagem extremamente clara, sem gírias obscuras, excelente ponte entre A2 e B1.',
    subtitleTip: 'A partir da 2ª temporada, tente manter legenda só em inglês sem pausar.'
  },
  {
    id: 'med-a2-5',
    title: 'Portal 1 e Portal 2',
    level: 'A2',
    kind: 'Jogo',
    genre: 'Puzzle / Ficção Científica',
    accent: 'US',
    wpm: '~125 WPM',
    whyItWorks: 'Poucos personagens, instruções claras de laboratório e humor irônico fácil de capturar com legendas ligadas.',
    subtitleTip: 'Ative "Full Captions" nas configurações de áudio para ler tudo que a GLaDOS fala.'
  },
  {
    id: 'med-a2-6',
    title: 'BBC Learning English / British Council',
    level: 'A2',
    kind: 'YouTube & Leitura',
    genre: 'Vídeos Curtos e Artigos',
    accent: 'UK',
    wpm: '~120 WPM',
    whyItWorks: 'Textos e vídeos de 6 minutos (6 Minute English) com transcrição fiel e vocabulário explicado em contexto.',
    subtitleTip: 'Cole a transcrição no Leitor Interativo para medir seu % de palavras conhecidas.'
  },

  // ===================== B1 (6 itens) =====================
  {
    id: 'med-b1-1',
    title: 'The Martian (Perdido em Marte)',
    level: 'B1',
    kind: 'Filme',
    genre: 'Ficção Científica / Sobrevivência',
    accent: 'US',
    wpm: '~145 WPM',
    whyItWorks: 'Diários em vídeo claros onde o protagonista explica passo a passo como resolve problemas — ótimo para condicionais, causa e efeito.',
    subtitleTip: 'Assista apenas com legenda EN e anote 5 expressões de causa/solução ao final.'
  },
  {
    id: 'med-b1-2',
    title: 'The Truman Show',
    level: 'B1',
    kind: 'Filme',
    genre: 'Drama / Sátira',
    accent: 'US',
    wpm: '~140 WPM',
    whyItWorks: 'Diálogos limpos, vocabulário cotidiano misturado com suspense crescente e excelente ritmo para B1.',
    subtitleTip: 'Observe contrastes (however, though) e perguntas indiretas nas cenas de desconfiança.'
  },
  {
    id: 'med-b1-3',
    title: 'The Good Place',
    level: 'B1',
    kind: 'Série',
    genre: 'Comédia / Fantasia',
    accent: 'US',
    wpm: '~150 WPM',
    whyItWorks: 'Episódios curtos (22 min), excelente clareza vocal, humor inteligente e ótimas expressões idiomáticas modernas.',
    subtitleTip: 'Use a Regra dos 80/20: não pause em piadas filosóficas rápidas; acompanhe o fio da cena.'
  },
  {
    id: 'med-b1-4',
    title: 'Stranger Things',
    level: 'B1',
    kind: 'Série',
    genre: 'Mistério / Ficção Científica',
    accent: 'US',
    wpm: '~145 WPM',
    whyItWorks: 'Inglês americano contemporâneo cheio de phrasal verbs de cinema (figure out, find out, run out of, end up).',
    subtitleTip: 'Ideal para minerar falas naturais de diálogo com Language Reactor.'
  },
  {
    id: 'med-b1-5',
    title: 'Hades',
    level: 'B1',
    kind: 'Jogo',
    genre: 'Roguelike / Ação',
    accent: 'US',
    wpm: 'Pausável',
    whyItWorks: 'Combina descrições curtas de bênçãos (boons/mecânicas) com diálogos dublados curtos e super expressivos entre partidas.',
    subtitleTip: 'Leia cada descrição de melhoria com o Radar dos 5 Detalhes (efeito, condição, exceção).'
  },
  {
    id: 'med-b1-6',
    title: 'Kurzgesagt & Game Maker\'s Toolkit (YouTube)',
    level: 'B1',
    kind: 'YouTube & Leitura',
    genre: 'Ciência e Design de Jogos',
    accent: 'UK',
    wpm: '~150 WPM',
    whyItWorks: 'Roteiros muito bem escritos, legendas humanas perfeitas e apoio visual constante que ajuda a deduzir termos novos.',
    subtitleTip: 'Mantenha a legenda EN ligada (nunca tradução automática) e salve 3 palavras por vídeo.'
  },

  // ===================== B2 (6 itens) =====================
  {
    id: 'med-b2-1',
    title: 'Knives Out (Entre Facas e Segredos)',
    level: 'B2',
    kind: 'Filme',
    genre: 'Mistério / Investigação',
    accent: 'US',
    wpm: '~165 WPM',
    whyItWorks: 'Cheio de especulações no passado (must\'ve, couldn\'t have), pistas verbais, ironia e revelações em ritmo ágil.',
    subtitleTip: 'Excelente teste real para os módulos de especulação e subtexto do Semestre 2.'
  },
  {
    id: 'med-b2-2',
    title: 'The Social Network (A Rede Social)',
    level: 'B2',
    kind: 'Filme',
    genre: 'Drama / Tecnologia',
    accent: 'US',
    wpm: '~175 WPM',
    whyItWorks: 'Roteiro de Aaron Sorkin com diálogos velozes e precisos — o melhor treino de velocidade de leitura de legendas.',
    subtitleTip: 'Deixe o filme rodar sem pausar; aceite perder 5% e foque em ler blocos inteiros.'
  },
  {
    id: 'med-b2-3',
    title: 'Severance (Ruptura)',
    level: 'B2',
    kind: 'Série',
    genre: 'Thriller / Sci-Fi',
    accent: 'US',
    wpm: '~155 WPM',
    whyItWorks: 'Diálogos precisos com dupla camada (linguagem corporativa educada escondendo tensão e mistério).',
    subtitleTip: 'Ligue legendas [CC] para captar tons e silêncios que carregam o subtexto das cenas.'
  },
  {
    id: 'med-b2-4',
    title: 'Breaking Bad',
    level: 'B2',
    kind: 'Série',
    genre: 'Drama / Crime',
    accent: 'US',
    wpm: '~160 WPM',
    whyItWorks: 'Alterna momentos silenciosos com explosões de gírias, negociações tensas e expressões idiomáticas muito autênticas.',
    subtitleTip: 'Anote expressões recorrentes como "cut me some slack", "at stake", "pull off" e "no-brainer".'
  },
  {
    id: 'med-b2-5',
    title: 'The Witcher 3 / Baldur\'s Gate 3',
    level: 'B2',
    kind: 'Jogo',
    genre: 'RPG Narrativo',
    accent: 'UK',
    wpm: 'Pausável',
    whyItWorks: 'Centenas de milhares de palavras de diálogos dublados, política, ironia e entradas de bestiário/codex.',
    subtitleTip: 'Não traduza termos inventados de fantasia; minere apenas verbos e conectores úteis no mundo real.'
  },
  {
    id: 'med-b2-6',
    title: 'Ars Technica / Digital Foundry',
    level: 'B2',
    kind: 'YouTube & Leitura',
    genre: 'Tecnologia e Hardware de Jogos',
    accent: 'US',
    wpm: '~165 WPM',
    whyItWorks: 'Artigos técnicos aprofundados com comparativos, conectores B2 (whereas, albeit, nonetheless) e dados precisos.',
    subtitleTip: 'Copie um artigo longo e cole no Leitor Interativo para praticar fôlego acima de 1.200 palavras.'
  },

  // ===================== C1 (6 itens) =====================
  {
    id: 'med-c1-1',
    title: 'Oppenheimer',
    level: 'C1',
    kind: 'Filme',
    genre: 'Drama Histórico / Tribunal',
    accent: 'US',
    wpm: '~180 WPM',
    whyItWorks: 'Falas rápidas, cortes temporais, jargão político/científico e interrogatórios carregados de insinuação.',
    subtitleTip: 'Assista inteiro com legenda EN sem pausar e avalie no final se compreendeu todas as motivações.'
  },
  {
    id: 'med-c1-2',
    title: 'Sherlock (BBC)',
    level: 'C1',
    kind: 'Série',
    genre: 'Mistério / Inglês Britânico',
    accent: 'UK',
    wpm: '~190 WPM',
    whyItWorks: 'Deduções em altíssima velocidade, vocabulário britânico rico e sarcasmo refinado.',
    subtitleTip: 'Teste final de leitura periférica de legendas — olhe para o centro da frase sem voltar o olho.'
  },
  {
    id: 'med-c1-3',
    title: 'Succession',
    level: 'C1',
    kind: 'Série',
    genre: 'Drama / Sátira Corporativa',
    accent: 'US',
    wpm: '~185 WPM',
    whyItWorks: 'Falas interrompidas, sobrepostas, elipses constantes e subtexto mordaz: representa o topo da dificuldade de séries.',
    subtitleTip: 'Use legendas EN [CC] e foque no subtexto — quase ninguém diz literalmente o que quer.'
  },
  {
    id: 'med-c1-4',
    title: 'The Bear',
    level: 'C1',
    kind: 'Série',
    genre: 'Drama / Ritmo Intenso',
    accent: 'US',
    wpm: '~190 WPM',
    whyItWorks: 'Fala caótica de cozinha, gírias urbanas, frases cortadas pela metade e ritmo extremo de legendas.',
    subtitleTip: 'Se você entende um episódio inteiro de The Bear com legenda EN, já venceu a barreira da velocidade.'
  },
  {
    id: 'med-c1-5',
    title: 'Disco Elysium / Pentiment',
    level: 'C1',
    kind: 'Jogo',
    genre: 'RPG Literário',
    accent: 'UK',
    wpm: 'Pausável',
    whyItWorks: 'Escrita de nível literário comparável a romances complexos: ironia, filosofia, política e vocabulário raro.',
    subtitleTip: 'O chefe final dos jogos em inglês — leia em blocos de 30 minutos aproveitando a narrativa.'
  },
  {
    id: 'med-c1-6',
    title: 'The Atlantic / NoClip Documentaries',
    level: 'C1',
    kind: 'YouTube & Leitura',
    genre: 'Ensaios Longos e Documentários de Games',
    accent: 'US',
    wpm: '~180 WPM',
    whyItWorks: 'Ensaios de 2.000+ palavras e entrevistas reais sem roteiro com desenvolvedores, com fala espontânea autêntica.',
    subtitleTip: 'Mire em leitura contínua sem tradutor, aceitando 95% de compreensão fluida.'
  }
];

export const MOVIE_STUDY_PHASES = [
  {
    phase: 'Fase 1 · Níveis A1 e A2',
    title: 'Loop de Cena + Legenda Dupla (15 min)',
    steps: [
      'Escolha um filme ou episódio do seu nível (ex: Finding Nemo, Bluey, Friends ou Forrest Gump).',
      'Separe apenas 3 a 5 minutos para estudo ativo: assista com legenda dupla (EN + PT no Language Reactor) para entender a cena.',
      'Reassista exatamente esses mesmos 3 a 5 minutos só com legenda em inglês, observando como cada frase se monta.',
      'Salve no máximo 3 expressões úteis no Anki e assista ao resto do episódio apenas por diversão.'
    ]
  },
  {
    phase: 'Fase 2 · Nível B1',
    title: 'Só Legenda em Inglês + Regra dos 80/20',
    steps: [
      'Desligue a legenda em português como padrão (deixe um atalho no teclado apenas para espiar quando travar a história).',
      'Regra dos 80/20: se entendeu o sentido geral da fala, não pause — a cena seguinte costuma esclarecer o resto.',
      'Ao terminar o episódio, volte em 1 cena marcante (2 min) para capturar 3 a 5 phrasal verbs ou expressões reais.',
      'Sempre use o Treinador de Legendas por 5 minutos antes se quiser aquecer sua velocidade de leitura.'
    ]
  },
  {
    phase: 'Fase 3 · Níveis B2 e C1',
    title: 'Fluxo de Cinema (155–190 WPM) + Closed Captions [CC]',
    steps: [
      'Assista a episódios e filmes inteiros sem pausar, mirando leitura periférica (absorva blocos de 3 a 4 palavras por vez).',
      'Ative legendas [CC] quando disponíveis: marcações como [scoffs], [deadpan] e [sighs] treinam sua percepção de ironia e subtexto.',
      'Anote expressões novas apenas no fim da sessão (ou usando atalho rápido) para não quebrar a imersão.',
      'Registre o tempo na Etapa 05 (Fechamento / Imersão extra): 45 minutos de série com legenda EN valem muito na sua meta anual.'
    ]
  }
];

export const MOVIE_GOLDEN_RULES = [
  {
    title: 'Nunca pause a cada 15 segundos',
    desc: 'Pausar demais transforma prazer em tortura e impede o cérebro de ganhar velocidade. Só pause se perder quem fez o quê na história.'
  },
  {
    title: 'Separe 10 min de estudo do resto do lazer',
    desc: 'Estude ativamente só uma cena curta por episódio. Nos outros 30 a 90 minutos, apenas curta o filme com legenda em inglês.'
  },
  {
    title: 'Minere frases, nunca palavras soltas',
    desc: 'Em filmes, "pull off", "cut me some slack" e "fair enough" só fazem sentido na fala completa. Sempre guarde a linha no contexto.'
  },
  {
    title: 'Rever um favorito vale ouro no A1/A2',
    desc: 'Como você já conhece a trama de um filme que ama, 100% da sua atenção vai para conectar as palavras em inglês ao que já sabe.'
  }
];

// =============================================================================
// TESTE RÁPIDO DE NIVELAMENTO RECEPTIVO (10 QUESTÕES GRADUADAS A1 → C1)
// =============================================================================
export interface PlacementQuestion extends QuizQuestion {
  level: CefrLevel;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    level: 'A1',
    p: '[A1] Menu de jogo: "This shield restores health and reduces fire damage." O que o escudo faz?',
    o: ['Restaura vida e reduz dano de fogo', 'Causa dano de fogo no jogador', 'Só funciona depois que o escudo quebra'],
    a: 0,
    e: 'Presente simples com -s (restores / reduces) descreve efeitos fixos do item.'
  },
  {
    level: 'A1',
    p: '[A1] Aviso: "We usually open at nine, and we never open on Sundays." A loja abre todos os dias às 9h?',
    o: ['Sim, abre todos os dias sem exceção', 'Só abre aos domingos', 'Não — geralmente abre às 9h, mas nunca aos domingos'],
    a: 2,
    e: '"Usually" = geralmente (não sempre); "never" = nunca.'
  },
  {
    level: 'A2',
    p: '[A2] Frase: "I bought a bigger screen because my eyes got tired, to read articles comfortably." Qual foi a finalidade?',
    o: ['Porque os olhos ficavam cansados', 'Ler artigos com conforto', 'Jogar sem som'],
    a: 1,
    e: '"Because" introduz o motivo; "to + verbo" (to read) indica a finalidade.'
  },
  {
    level: 'A2',
    p: '[A2] Prazo: "Submit your form by Friday. Support stays open until Sunday." Até quando você pode enviar o formulário?',
    o: ['Até sexta-feira (prazo limite)', 'Até domingo', 'Somente na segunda-feira'],
    a: 0,
    e: '"By Friday" = prazo máximo para entregar; "until Sunday" = funcionamento contínuo do suporte.'
  },
  {
    level: 'B1',
    p: '[B1] Regra de missão: "You don\'t have to defeat the guards, though you mustn\'t trigger the alarm." É proibido lutar com os guardas?',
    o: ['Sim, é estritamente proibido lutar', 'É obrigatório derrotar todos os guardas', 'Não — enfrentar os guardas é opcional; o que é proibido é disparar o alarme'],
    a: 2,
    e: '"Don\'t have to" = opcional; "mustn\'t" = proibido.'
  },
  {
    level: 'B1',
    p: '[B1] Patch: "The vault stays locked unless all three torches are lit." Como abrir o cofre?',
    o: ['Apagando todas as tochas', 'Acendendo todas as três tochas', 'Acendendo apenas uma tocha'],
    a: 1,
    e: '"Unless" = se não / a menos que.'
  },
  {
    level: 'B2',
    p: '[B2] Patch de balanceamento: "Axe damage was reduced from 120 by 30, whereas bow range rose to 45m." Qual é o novo dano do machado?',
    o: ['90', '30', '150'],
    a: 0,
    e: '"Reduced by 30" indica a variação (120 − 30 = 90), diferente de "reduced to 30".'
  },
  {
    level: 'B2',
    p: '[B2] Diálogo de série: "Would you mind lowering the brightness?" — "Not at all, go ahead." Qual foi a resposta?',
    o: ['Recusou o pedido', 'Pediu para esperar', 'Concordou — disse que não se importa e pode abaixar o brilho'],
    a: 2,
    e: '"Not at all" responde negativamente a "você se importaria?", concedendo permissão.'
  },
  {
    level: 'C1',
    p: '[C1] Crítica: "Not only did the remake preserve the bleak tone, but it also avoided glossing over the original\'s flaws." O que o remake fez?',
    o: ['Ignorou os defeitos do original e mudou o tom', 'Preservou o tom sombrio e também enfrentou as falhas do original sem passar por cima delas', 'Apenas copiou os defeitos antigos'],
    a: 1,
    e: '"Not only did..." cria inversão enfática; "gloss over" = passar por cima / minimizar problemas.'
  },
  {
    level: 'C1',
    p: '[C1] Suspense: "Had I known the signal was forged, I would hardly have walked into that harbor." O personagem sabia que o sinal era falso?',
    o: ['Não sabia — se tivesse sabido, dificilmente teria entrado no porto', 'Sim, sabia antes de ir', 'Ele nunca foi ao porto'],
    a: 0,
    e: '"Had I known" = inversão formal de "If I had known" (3ª condicional hipotética no passado).'
  }
];

export function evaluatePlacement(score: number): { level: CefrLevel; summary: string; suggestedWeek: number } {
  if (score <= 2) {
    return {
      level: 'A1',
      summary: 'Comece tranquilo na Semana 0 e 1, usando os textos A1 do Leitor e cenas a 95 WPM com tradução simultânea.',
      suggestedWeek: 0
    };
  }
  if (score <= 4) {
    return {
      level: 'A2',
      summary: 'Você já reconhece a base A1. Siga desde janeiro para consolidar passado, prazos e contrastes sem lacunas.',
      suggestedWeek: 4
    };
  }
  if (score <= 6) {
    return {
      level: 'B1',
      summary: 'Boa base de leitura! Você pode revisar rapidamente as semanas iniciais no modo Express ou focar de abril em diante.',
      suggestedWeek: 12
    };
  }
  if (score <= 8) {
    return {
      level: 'B2',
      summary: 'Excelente compreensão! Você já está pronto para o Acelerador B2→C1 (julho em diante), artigos reais e séries só com legenda EN.',
      suggestedWeek: 27
    };
  }
  return {
    level: 'C1',
    summary: 'Nível avançado em leitura e subtexto! Foque em velocidade (175–190 WPM), RPGs densos, inglês britânico e leitura longa.',
    suggestedWeek: 43
  };
}
