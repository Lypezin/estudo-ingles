import type { CefrLevel, QuizQuestion } from '../../types';
import { SAMPLE_READINGS } from '../readerLibrary';
import { EXTRA_READINGS } from './extraReadings';

export interface GradedReading {
  id: string;
  title: string;
  level: CefrLevel;
  category: 'Artigo' | 'Jogo / Lore' | 'Legenda de Filme' | 'Documentação Técnica' | 'Conto / Mistério' | 'Ficção Científica';
  theme: string;
  objective: string;
  keywords: string[];
  content: string;
  questions: QuizQuestion[];
}

const QUESTIONS_FOR_EXISTING: Record<string, { theme: string; objective: string; keywords: string[]; questions: QuizQuestion[] }> = {
  'sample-a1': {
    theme: 'Rotina e jogos no PC',
    objective: 'Reconhecer presente simples, frequência (usually) e objetivo (to study).',
    keywords: ['usually', 'turn on', 'subtitles', 'pause', 'menus'],
    questions: [
      { p: 'Qual é o objetivo principal de Lucas com o inglês?', o: ['Fazer aulas de conversação', 'Ler artigos, jogar e ver filmes com legendas em inglês', 'Escrever redações acadêmicas'], a: 1, e: '"I do not want to speak in class. I want to read articles, play video games, and watch movies with English subtitles."' },
      { p: 'O que ele faz quando a história de um RPG está rápida aos sábados?', o: ['Muda para português', 'Pausa e lê a missão novamente', 'Desliga o computador'], a: 1, e: '"so I pause and read the quest again."' }
    ]
  },
  'sample-a1-game': {
    theme: 'Primeira missão em RPG',
    objective: 'Aplicar o Radar dos 5 Detalhes em uma quest A1 (ação, alvo, quantidade, prazo, exceção).',
    keywords: ['quest', 'fountain', 'before sunset', 'collect', 'earn'],
    questions: [
      { p: 'Quantas maçãs o padeiro pediu e qual o prazo?', o: ['Duas maçãs após o pôr do sol', 'Cinco maçãs antes do pôr do sol', 'Cinquenta maçãs à noite'], a: 1, e: '"He needs five apples from the south garden before sunset."' },
      { p: 'Por que você NÃO deve entrar na caverna escura hoje?', o: ['Está trancada', 'Os monstros lá dentro são fortes demais', 'Não há itens lá'], a: 1, e: '"Do not enter the dark cave today because the monsters inside are too strong."' }
    ]
  },
  'sample-a2': {
    theme: 'Imersão com jogos em inglês',
    objective: 'Identificar passado simples, contraste (however / though) e estratégia de leitura sem travar.',
    keywords: ['unfamiliar', 'used to', 'however', 'deadline', 'reward'],
    questions: [
      { p: 'Como o autor lidou com o dicionário na primeira semana?', o: ['Pausava em 100% das palavras', 'Mantinha perto, mas evitava pausar em cada palavra', 'Nunca consultou nada'], a: 1, e: '"though I tried not to pause on every single word."' },
      { p: 'O que o mercador pediu no exemplo citado?', o: ['Coletar cinco ervas antes do pôr do sol', 'Vender cinco poções', 'Derrotar um dragão'], a: 0, e: '"collect five herbs before sunset".' }
    ]
  },
  'sample-a2-game': {
    theme: 'Guia de sobrevivência',
    objective: 'Distinguir until, before, don\'t have to e frequência (most / often).',
    keywords: ['gather', 'shelter', 'wander', 'stamina', 'smartest'],
    questions: [
      { p: 'Quando você pode se afastar do acampamento com mais segurança?', o: ['Antes de construir uma tocha', 'Somente depois de criar uma tocha', 'Nunca pode sair'], a: 1, e: '"Do not wander far from the camp until you craft a torch."' },
      { p: 'Você é obrigado a lutar contra toda criatura que encontrar?', o: ['Sim, obrigatório', 'Não — voltar correndo para a fogueira costuma ser a escolha mais esperta', 'Apenas javalis à noite'], a: 1, e: '"You do not have to fight every creature you meet — running back to the campfire is often the smartest choice."' }
    ]
  },
  'sample-game-b1': {
    theme: 'Patch notes e compatibilidade',
    objective: 'Ler voz passiva, variações numéricas, unless, no longer e prior to.',
    keywords: ['addresses', 'stamina', 'trigger', 'unless', 'prior to'],
    questions: [
      { p: 'Quem pode acessar o santuário do norte agora?', o: ['Todos no nível 1', 'Jogadores que completaram o Capítulo 3, a menos que tenham destruído a ponte antiga', 'Apenas quem destruiu a ponte'], a: 1, e: '"unless they chose to destroy the ancient bridge earlier".' },
      { p: 'O que pode acontecer se você atualizar sem fazer backup?', o: ['Os atalhos personalizados podem resetar (e saves v1.8 não são mais compatíveis)', 'O dano do arco cai 15%', 'Armadilhas congelam aliados'], a: 0, e: '"otherwise your custom keybinds might reset."' }
    ]
  },
  'sample-lore-b1': {
    theme: 'Mistério no farol',
    objective: 'Acompanhar narrativa no passado, as long as e inferência de suspense.',
    keywords: ['lantern', 'as long as', 'dawn', 'logbook', 'unfinished'],
    questions: [
      { p: 'O que os pescadores encontraram ao subir no farol ao amanhecer?', o: ['Jonas dormindo na cadeira', 'A sala vazia, uma xícara de chá na mesa e uma frase inacabada no diário', 'A lanterna quebrada no mar'], a: 1, e: '"found the watch room empty. A cup of tea still sat on the desk, and the logbook lay open..."' },
      { p: 'Qual função tinha o feixe âmbar do farol?', o: ['Guiar marinheiros para evitar facilmente as rochas sob a neblina', 'Sinalizar tempestades', 'Afastar pescadores'], a: 0, e: '"as long as the amber beam swept across the water, the rocks beneath were easy to avoid."' }
    ]
  },
  'sample-movie-b2': {
    theme: 'Diálogo tenso na chuva',
    objective: 'Reconhecer sarcasmo, contrações (dunno, could\'ve, should\'ve) e idioms (cut me some slack, wing it).',
    keywords: ['cut me some slack', 'ended up', "should've", 'might as well', 'wing it'],
    questions: [
      { p: 'Por que eles perderam o último trem?', o: ['Dormiram demais', 'A ponte estava bloqueada e acabaram pegando o caminho longo', 'O trem foi cancelado'], a: 1, e: '"The bridge was blocked, so we ended up taking the long road."' },
      { p: 'O que Mara diz que terão de fazer se não chegarem à audiência até as 9h?', o: ['Cancelar a reunião', 'Improvisar na hora ("wing it")', 'Voltar de trem'], a: 1, e: '"we\'re gonna have to wing it".' }
    ]
  },
  'sample-tech-b2': {
    theme: 'Frame pacing e desempenho de jogos',
    objective: 'Interpretar comparações técnicas, yet, even if e conclusões (therefore / in the long run).',
    keywords: ['steady', 'erratically', 'frame pacing', 'stutter', 'ceiling'],
    questions: [
      { p: 'Por que um jogo travado em 60 FPS estáveis pode parecer mais fluido que um variando entre 70 e 110 FPS?', o: ['Porque 60 é maior que 110', 'Por causa do frame pacing regular: quadros irregulares causam engasgos perceptíveis', 'Porque o contador de FPS mente'], a: 1, e: '"how evenly each image arrives on screen. When one frame takes twice as long... your eyes notice an abrupt stutter."' },
      { p: 'Qual solução o artigo recomenda?', o: ['Desligar o monitor', 'Travar a taxa de quadros um pouco abaixo do teto do hardware', 'Deixar oscilar ao máximo'], a: 1, e: '"Locking the frame rate slightly below your hardware\'s ceiling therefore yields a much more consistent experience".' }
    ]
  },
  'sample-c1': {
    theme: 'A arte invisível das legendas',
    objective: 'Captar nuances editoriais C1 (take for granted, undermine, convey, rather than).',
    keywords: ['take for granted', 'compelling', 'undermining', 'convey', 'seasoned'],
    questions: [
      { p: 'Por que tradutores de legendas condensam falas rápidas em vez de escrever cada sílaba?', o: ['Por preguiça', 'Porque o olho humano processa ~150–180 WPM enquanto acompanha a cena visual', 'Porque filmes não têm áudio'], a: 1, e: '"human eyes comfortably process roughly 150 to 180 words per minute while still following visual cues".' },
      { p: 'O que um editor experiente prioriza em vez de tradução literal palavra por palavra?', o: ['Ritmo e impacto emocional/subtexto original', 'Mais palavras na tela', 'Remover piadas'], a: 0, e: '"aims for rhythm rather than perfection — trimming filler words so the audience retains the emotional punch".' }
    ]
  },
  'sample-c1-rpg': {
    theme: 'Narradores não confiáveis em jogos',
    objective: 'Interpretar inversões C1 (Rarely do..., Had the script...), whereas e leitura nas entrelinhas.',
    keywords: ['rarely do', 'discrepancy', 'between the lines', 'had the script', 'linger'],
    questions: [
      { p: 'Como um narrador não confiável muda o papel do jogador?', o: ['Deixa a história mais simples e direta', 'Força o jogador a ler nas entrelinhas comparando o que o NPC diz com o que o cenário mostra', 'Remove todas as cutscenes'], a: 1, e: '"A discrepancy between what an NPC insists happened and what the ruins visibly show forces the player to read between the lines."' },
      { p: 'O que a inversão "Had the script delivered straightforward exposition" significa?', o: ['O roteiro entregou exposição direta', 'Se o roteiro tivesse entregado exposição direta (condicional hipotética)', 'Uma pergunta sobre roteiros'], a: 1, e: '"Had the script delivered..." equivale a "If the script had delivered...".' }
    ]
  }
};

const NEW_GRADED_READINGS: GradedReading[] = [
  {
    id: 'read-tech-a2',
    title: 'Getting Started: Your First Git Commit',
    level: 'A2',
    category: 'Documentação Técnica',
    theme: 'Programação e versionamento',
    objective: 'Ler passos técnicos sequenciais com before, after e imperativos claros.',
    keywords: ['repository', 'changes', 'before', 'message', 'push'],
    content: `Git tracks changes in your project files so you never lose working code. Before you make a commit, run "git status" to check which files are modified.

Next, stage the files you want to save and write a short, clear message describing what changed. After you commit locally, push your branch to the remote repository to keep a safe copy online. Never commit secret keys or passwords inside your source folder.`,
    questions: [
      { p: 'O que você deve fazer ANTES de criar um commit?', o: ['Apagar a pasta local', 'Rodar "git status" para verificar quais arquivos foram modificados', 'Publicar sua senha no código'], a: 1, e: '"Before you make a commit, run git status to check which files are modified."' },
      { p: 'Por que o texto recomenda dar push após o commit local?', o: ['Para manter uma cópia segura online no repositório remoto', 'Para apagar o histórico', 'Para deixar o código mais lento'], a: 0, e: '"to keep a safe copy online."' }
    ]
  },
  {
    id: 'read-scifi-b1',
    title: 'Signal from Europa Station',
    level: 'B1',
    category: 'Ficção Científica',
    theme: 'Mistério espacial e tecnologia',
    objective: 'Praticar Present Perfect, modais de dedução e condicionais em ficção científica.',
    keywords: ['beacon', 'orbit', 'unless', 'oxygen', 'override'],
    content: `For six months, Europa Station has been completely silent. Engineers on Earth assumed the relay dish had broken during an ice storm, so nobody expected the encrypted packet that arrived on Tuesday night.

The message contained only three lines: "Backup solar panels are still online. Do not send a rescue pod unless it carries a manual docking clamp. Something damaged our outer airlock from the outside." Mission control spent the entire night replaying the telemetry logs — the station's sensors showed no meteor impacts anywhere in orbit.`,
    questions: [
      { p: 'Qual condição a mensagem impõe para enviar a cápsula de resgate?', o: ['Enviar imediatamente sem equipamento', 'Só enviar se levar uma trava manual de acoplagem ("manual docking clamp")', 'Esperar seis meses'], a: 1, e: '"Do not send a rescue pod unless it carries a manual docking clamp."' },
      { p: 'Por que o controle da missão ficou intrigado ao revisar a telemetria?', o: ['Porque os painéis solares tinham sumido', 'Porque os sensores não registraram nenhum impacto de meteoro na órbita, apesar do dano externo', 'Porque o pacote estava vazio'], a: 1, e: '"showed no meteor impacts anywhere in orbit."' }
    ]
  },
  {
    id: 'read-tech-b2',
    title: 'Why Offline-First Apps Feel Instant',
    level: 'B2',
    category: 'Documentação Técnica',
    theme: 'Arquitetura web e PWA',
    objective: 'Ler documentação de arquitetura de software (trade-offs, whereas, thereby, stale).',
    keywords: ['round-trip', 'whereas', 'reconcile', 'thereby', 'resilient'],
    content: `Traditional web apps wait for a network round-trip before updating the interface, whereas offline-first applications write changes locally first and reconcile with the cloud in the background. Even a fast connection occasionally drops in elevators or commutes, and a loading spinner after every click quickly undermines user trust.

By storing state locally and queuing mutations while disconnected, the interface responds within milliseconds — thereby feeling as responsive as native desktop software. The real engineering challenge is conflict resolution: when two devices edit the same workspace offline, naive last-write-wins sync can silently overwrite hours of work unless records are merged field by field.`,
    questions: [
      { p: 'Qual é o risco de uma sincronização ingênua "última gravação vence" (last-write-wins)?', o: ['Deixar o app offline para sempre', 'Sobrescrever silenciosamente horas de trabalho quando dois dispositivos editam offline', 'Aumentar o tamanho da tela'], a: 1, e: '"naive last-write-wins sync can silently overwrite hours of work unless records are merged field by field."' },
      { p: 'Como aplicativos offline-first alcançam resposta em milissegundos?', o: ['Gravando alterações localmente primeiro e reconciliando com a nuvem em segundo plano', 'Desligando a nuvem definitivamente', 'Exigindo internet fibra'], a: 0, e: '"write changes locally first and reconcile with the cloud in the background."' }
    ]
  },
  {
    id: 'read-mystery-b2',
    title: 'The Second Key in Room 404',
    level: 'B2',
    category: 'Conto / Mistério',
    theme: 'Investigação e dedução',
    objective: 'Praticar especulação no passado (must\'ve, couldn\'t have) e pistas sutis.',
    keywords: ['alibi', "couldn't have", 'overlooked', 'receipt', 'subtle'],
    content: `Detective Alvarez stared at the hotel registry. The stolen prototype had vanished from Room 404 between nine and eleven, yet the electronic lock showed only a single entry — made with the inventor's own card at 8:55.

"He couldn't have left through the balcony," muttered Officer Cruz. "We're four floors up." Alvarez flipped the receipt found beside the desk lamp. "Look at the timestamp," she said quietly. "Room service delivered coffee at 9:10, which means the door was already propped open from the inside. Whoever took the drive didn't need a keycard at all — they simply waited in the hallway until the waiter walked away."`,
    questions: [
      { p: 'Por que o ladrão não precisou de cartão-chave segundo Alvarez?', o: ['Porque escalou a sacada do 4º andar', 'Porque a porta foi mantida entreaberta após o serviço de quarto das 9h10', 'Porque a fechadura estava quebrada'], a: 1, e: '"the door was already propped open from the inside... waited in the hallway until the waiter walked away."' },
      { p: 'Por que Cruz descartou a fuga pela sacada?', o: ['Porque ficava no quarto andar', 'Porque a janela estava pintada', 'Porque estava chovendo'], a: 0, e: '"He couldn\'t have left through the balcony... We\'re four floors up."' }
    ]
  },
  {
    id: 'read-tech-c1',
    title: 'Designing Idempotent Distributed Pipelines',
    level: 'C1',
    category: 'Documentação Técnica',
    theme: 'Sistemas distribuídos (Engenharia de Software)',
    objective: 'Ler documentação C1 real com inversões, collocations técnicas e precisão causal.',
    keywords: ['idempotency', 'at-least-once', 'mitigate', 'backfire', 'invariant'],
    content: `In distributed systems, networks fail in ambiguous ways: a client rarely knows whether a timed-out request never reached the server or succeeded right before the response dropped. Consequently, message brokers typically favor at-least-once delivery rather than risking silent data loss.

Yet retrying non-idempotent operations can backfire spectacularly, duplicating charges or corrupting counters. To mitigate this invariant violation, engineers attach deterministic idempotency keys to every mutation and persist processed keys alongside the state transition in a single atomic transaction. Not only does this pattern make retries safe, but it also simplifies crash recovery — turning unpredictable network glitches into routine, recoverable events.`,
    questions: [
      { p: 'Por que um cliente que recebe timeout em sistemas distribuídos fica em situação ambígua?', o: ['Porque o servidor sempre apaga os dados', 'Porque raramente sabe se a requisição não chegou ou se teve sucesso mas a resposta se perdeu', 'Porque a internet parou de usar JSON'], a: 1, e: '"rarely knows whether a timed-out request never reached the server or succeeded right before the response dropped."' },
      { p: 'Como chaves determinísticas de idempotência resolvem o problema de retentativas?', o: ['Bloqueando todas as retentativas de rede', 'Persistindo a chave processada na mesma transação atômica da mudança de estado, tornando retentativas seguras', 'Aumentando o timeout para 10 minutos'], a: 1, e: '"persist processed keys alongside the state transition in a single atomic transaction."' }
    ]
  },
  {
    id: 'read-story-c1',
    title: 'The Cartographer of Sunken Cities',
    level: 'C1',
    category: 'Conto / Mistério',
    theme: 'Fantasia literária C1',
    objective: 'Acompanhar prosa literária rica, metáforas, inversões e vocabulário avançado.',
    keywords: ['daunting', 'submerged', 'heed', 'flimsy', 'compelling'],
    content: `For thirty winters, Mara charted harbors that no longer appeared on imperial maps. Officials in the capital dismissed her ledgers as flimsy folklore; nonetheless, captains who failed to heed her coastal warnings seldom returned with intact hulls.

Little did the council suspect that the shifting reefs were not natural stone at all. Beneath forty fathoms of silt lay granite avenues built long before the empire's first ship set sail — and every decade, as the tide receded a fraction lower, another spire pierced the surface like a quiet reminder that no dynasty endures forever.`,
    questions: [
      { p: 'Qual era a atitude dos oficiais da capital em relação aos mapas de Mara, e o que acontecia com quem os ignorava?', o: ['Financiavam Mara generosamente; todos chegavam seguros', 'Desdenhavam como folclore frágil, mas capitães que ignoravam seus avisos quase nunca voltavam com o casco intacto', 'Proibiram navios no porto'], a: 1, e: '"dismissed her ledgers as flimsy folklore; nonetheless, captains who failed to heed her coastal warnings seldom returned with intact hulls."' },
      { p: 'O que havia de fato sob o oceano que o conselho mal suspeitava?', o: ['Apenas pedras vulcânicas comuns', 'Avenidas e torres de granito de cidades submersas muito mais antigas que o império', 'Navios recém-afundados'], a: 1, e: '"granite avenues built long before the empire\'s first ship set sail".' }
    ]
  },
  {
    id: 'read-daily-a1',
    title: 'A Quiet Sunday Before the Week Starts',
    level: 'A1',
    category: 'Artigo',
    theme: 'Descanso e preparação semanal',
    objective: 'Consolidar Present Simple, dias da semana e vocabulário cotidiano A1.',
    keywords: ['rest', 'morning', 'notebook', 'prepare', 'episode'],
    content: `Sunday is my rest day. I do not follow a strict schedule on Sunday morning. I drink coffee, walk outside, and play one hour of a calm strategy game in English.

In the evening, I open my notebook for five minutes and check the topic for Monday. Sometimes I watch one short episode with English subtitles just for fun. A relaxed brain remembers new words much better on Monday.`,
    questions: [
      { p: 'O que o narrador faz na manhã de domingo?', o: ['Estuda gramática por quatro horas', 'Toma café, caminha lá fora e joga uma hora de estratégia em inglês', 'Faz uma prova trimestral'], a: 1, e: '"I drink coffee, walk outside, and play one hour of a calm strategy game in English."' },
      { p: 'Por que ele descansa no domingo?', o: ['Porque um cérebro descansado lembra palavras novas muito melhor na segunda', 'Porque o aplicativo fecha aos domingos', 'Porque não gosta de estudar'], a: 0, e: '"A relaxed brain remembers new words much better on Monday."' }
    ]
  },
  {
    id: 'read-news-b1',
    title: 'Indie Developers Turn Small Budgets into Cult Classics',
    level: 'B1',
    category: 'Artigo',
    theme: 'Indústria de jogos e tecnologia',
    objective: 'Reconhecer voz passiva, contraste (instead of / whereas) e vocabulário de mídia B1.',
    keywords: ['focus', 'mechanics', 'community', 'instead of', 'polish'],
    content: `Over the past decade, several tiny teams of two or three programmers have released games that rivaled giant studio productions in player reviews. Instead of spending millions on realistic graphics, these developers invest their time in sharp mechanics, readable interfaces, and memorable writing.

Early feedback from online communities also plays a major role. When bugs are reported clearly on forums, small studios can ship fixes within hours — whereas larger companies often wait weeks for approval. As a result, players frequently reward transparent teams with years of loyal word-of-mouth recommendations.`,
    questions: [
      { p: 'Em que esses pequenos estúdios indie investem seu tempo em vez de gráficos milionários?', o: ['Em anúncios de televisão', 'Em mecânicas afiadas, interfaces legíveis e escrita memorável', 'Em adiar correções de bugs por meses'], a: 1, e: '"invest their time in sharp mechanics, readable interfaces, and memorable writing."' },
      { p: 'Qual vantagem pequenas equipes têm ao lidar com relatos de bugs em fóruns?', o: ['Podem lançar correções em poucas horas, enquanto empresas maiores costumam esperar semanas por aprovação', 'Não precisam testar o jogo', 'Nunca têm bugs'], a: 0, e: '"small studios can ship fixes within hours — whereas larger companies often wait weeks for approval."' }
    ]
  }
];

export const GRADED_READINGS: GradedReading[] = [
  ...SAMPLE_READINGS.map((s) => {
    const meta = QUESTIONS_FOR_EXISTING[s.id];
    return {
      id: s.id,
      title: s.title,
      level: s.level,
      category: s.category,
      theme: meta?.theme || s.category,
      objective: meta?.objective || 'Praticar compreensão ativa e vocabulário em contexto.',
      keywords: meta?.keywords || [],
      content: s.content,
      questions: meta?.questions || []
    };
  }),
  ...NEW_GRADED_READINGS,
  ...EXTRA_READINGS
];
