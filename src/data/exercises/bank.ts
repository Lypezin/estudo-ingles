import type { CefrLevel, ExerciseItem } from '../../types';
import { WEEKS } from '../curriculum';
import { GRAMMAR_COMPARISONS } from '../grammarComparisons';
import { GAME_LAB_SCENARIOS } from '../gameLab';
import { getSkillsForWeek } from '../skills';

/**
 * Exercícios inéditos originais cobrindo os 18 formatos da Seção 12,
 * com densidade extra no Mês 1 (Semanas 0–4 / primeiras 14+ sessões de janeiro)
 * e cobertura progressiva A1 → C1 + justificativas das alternativas incorretas.
 */
const ORIGINAL_EXERCISES: ExerciseItem[] = [
  // ===================== MÊS 1 · SEMANAS 0–4 (ALTA DENSIDADE A1/A2) =====================
  {
    id: 'ex-m1-01',
    level: 'A1',
    week: 0,
    skillId: 'a1-frequency',
    topic: 'Radar de frequência e totalidade',
    type: 'true_false',
    prompt: 'Verdadeiro ou Falso: A frase "Most players skip the optional tutorial" significa que 100% dos jogadores pulam o tutorial.',
    options: ['Falso — "most" significa maioria, não totalidade', 'Verdadeiro — "most" equivale a todos sem exceção'],
    correctIndex: 0,
    explanation: '"Most" indica a maior parte, mas sempre permite exceções.',
    wrongReasons: ['Correto!', '"Most" nunca equivale a "all" (100%).'],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Original · Preparação 01/01'
  },
  {
    id: 'ex-m1-02',
    level: 'A1',
    week: 0,
    skillId: 'a2-connectors',
    topic: 'Motivo vs. Finalidade',
    type: 'context_interpretation',
    prompt: 'Leia: "I switched my browser to English because I wanted daily exposure, to learn menus naturally." Qual é o MOTIVO?',
    options: [
      'Aprender menus naturalmente',
      'Porque queria exposição diária',
      'Usar menos memória RAM',
      'Traduzir todas as páginas'
    ],
    correctIndex: 1,
    explanation: '"Because I wanted daily exposure" explica o motivo; "to learn menus naturally" é a finalidade.',
    wrongReasons: ['Essa é a finalidade (to + verbo).', 'Correto!', 'Não é citado na frase.', 'Não é citado na frase.'],
    defaultErrorCause: 'interpretation',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Preparação 01/01'
  },
  {
    id: 'ex-m1-03',
    level: 'A1',
    week: 1,
    skillId: 'a1-simple-present',
    topic: 'Verbos de efeito em itens',
    type: 'menu_description',
    prompt: 'Tooltip de RPG: "Iron Boots: Increases armor by 12. Slows sprint speed by 5%." Qual efeito negativo o item possui?',
    options: [
      'Diminui a armadura em 12',
      'Reduz a velocidade de corrida em 5%',
      'Impede completamente de correr',
      'Não possui nenhum efeito negativo'
    ],
    correctIndex: 1,
    explanation: '"Slows sprint speed by 5%" significa que desacelera a corrida em 5%.',
    wrongReasons: ['"Increases" aumenta, não diminui.', 'Correto!', 'Apenas reduz 5%, não bloqueia.', 'Há redução de 5% na corrida.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 1'
  },
  {
    id: 'ex-m1-04',
    level: 'A1',
    week: 1,
    skillId: 'a1-to-be',
    topic: "It's vs. Its / They're vs. Their",
    type: 'sentence_cloze',
    prompt: 'Escolha o sentido correto da frase: "The sword is sharp, and ___ blade glows blue at night."',
    options: ['its (posse: a lâmina dela)', "it's (ela é)", "they're (eles são)", 'their (deles)'],
    correctIndex: 0,
    explanation: '"Its" sem apóstrofo indica posse no singular para coisa/objeto ("a lâmina da espada").',
    wrongReasons: ['Correto!', '"It\'s" significa "it is", o que ficaria "it is blade".', 'Refere-se a plural "eles são".', '"Their" é posse plural; "sword" é singular.'],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 20,
    sourceNote: 'Original · Semana 1'
  },
  {
    id: 'ex-m1-05',
    level: 'A1',
    week: 1,
    skillId: 'a1-articles',
    topic: 'Artigos definidos e indefinidos',
    type: 'detail',
    prompt: 'Diálogo: "Bring me a torch from the storage room — not the broken lantern on the table." O que o NPC quer?',
    options: [
      'A lanterna quebrada sobre a mesa',
      'Qualquer tocha que esteja na sala de estoque',
      'A mesa da sala de estoque',
      'Duas lanternas novas'
    ],
    correctIndex: 1,
    explanation: '"A torch" = qualquer tocha (indefinido); "the storage room" = sala específica; "not the broken lantern" = exceção.',
    wrongReasons: ['"Not the broken lantern" exclui explicitamente a lanterna.', 'Correto!', 'Ele quer a tocha, não a mesa.', 'Não cita duas lanternas.'],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 1'
  },
  {
    id: 'ex-m1-06',
    level: 'A1',
    week: 1,
    skillId: 'a1-plurals',
    topic: 'Plurais irregulares em jogos',
    type: 'word_match',
    prompt: 'Na frase "Three wolves guard the ancient knives inside the chest", quais palavras estão no plural?',
    options: [
      'wolves (lobos) e knives (facas)',
      'guard (guarda) e chest (baú)',
      'ancient (antigas) e inside (dentro)',
      'Apenas wolves'
    ],
    correctIndex: 0,
    explanation: 'Palavras terminadas em -f/-fe frequentemente viram -ves no plural: wolf→wolves, knife→knives, thief→thieves.',
    wrongReasons: ['Correto!', '"Guard" aqui é verbo no plural e "chest" é singular.', 'Adjetivos em inglês não variam em plural.', '"Knives" também está no plural.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 1'
  },
  {
    id: 'ex-m1-07',
    level: 'A1',
    week: 2,
    skillId: 'a1-negatives',
    topic: 'Negação em documentação de software',
    type: 'instruction_analysis',
    prompt: 'Documentação: "Running npm run build does not upload your files automatically." O que o comando faz?',
    options: [
      'Envia os arquivos para a nuvem na hora',
      'Apenas gera o build local — não envia os arquivos automaticamente',
      'Apaga a pasta dist',
      'Exige login no servidor'
    ],
    correctIndex: 1,
    explanation: '"Does not upload automatically" nega o envio automático.',
    wrongReasons: ['Inverte a negação "does not".', 'Correto!', 'Não menciona apagar nada.', 'Não menciona login.'],
    defaultErrorCause: 'grammar',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 2'
  },
  {
    id: 'ex-m1-08',
    level: 'A1',
    week: 2,
    skillId: 'a1-frequency',
    topic: 'Hardly ever / Seldom',
    type: 'paraphrase',
    prompt: 'Qual frase expressa o MESMO sentido de "We seldom encounter rain in this desert biome"?',
    options: [
      'Chove todos os dias neste deserto',
      'Quase nunca encontramos chuva neste bioma de deserto',
      'Sempre chove à noite neste deserto',
      'É proibido caminhar na chuva'
    ],
    correctIndex: 1,
    explanation: '"Seldom" e "hardly ever" significam "quase nunca / raramente".',
    wrongReasons: ['Inverte totalmente o sentido de "seldom".', 'Correto!', 'Inverte o sentido.', 'Não fala de proibição.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 2'
  },
  {
    id: 'ex-m1-09',
    level: 'A1',
    week: 2,
    skillId: 'a1-questions',
    topic: 'Perguntas com Do / Does',
    type: 'dialogue',
    prompt: 'Legenda: "Does this train stop at Central Station?" — "No, it skips Central and stops at North Gate." Onde o trem para?',
    options: [
      'Na Central Station',
      'Em North Gate (ele pula Central Station)',
      'Não para em nenhuma estação',
      'Nas duas estações'
    ],
    correctIndex: 1,
    explanation: '"Skips Central" = pula Central; "stops at North Gate" = para em North Gate.',
    wrongReasons: ['A resposta começa com "No, it skips Central".', 'Correto!', 'Ele para em North Gate.', 'Ele pula Central.'],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 2'
  },
  {
    id: 'ex-m1-10',
    level: 'A1',
    week: 2,
    skillId: 'a1-prepositions',
    topic: 'Preposições de tempo e lugar',
    type: 'detail',
    prompt: 'Aviso: "Maintenance starts on Friday at 3 AM and finishes in two hours." Quando a manutenção termina?',
    options: [
      'Na sexta às 5h da manhã',
      'Na sexta às 2h da manhã',
      'No sábado às 3h da manhã',
      'Após dois dias'
    ],
    correctIndex: 0,
    explanation: 'Começa às 3h e termina "in two hours" (em duas horas → 5h).',
    wrongReasons: ['Correto!', '2h seria antes do início.', 'Não dura um dia inteiro.', 'São duas horas, não dois dias.'],
    defaultErrorCause: 'detail_attention',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 2'
  },
  {
    id: 'ex-m1-11',
    level: 'A1',
    week: 3,
    skillId: 'a2-present-continuous',
    topic: 'Verbo -ING como sujeito',
    type: 'non_literal',
    prompt: 'Qual tradução natural capta melhor "Reading error logs carefully saves hours of debugging"?',
    options: [
      'Lendo logs de erro cuidadosamente salvando horas',
      'Ler logs de erro com cuidado economiza horas de depuração',
      'Ele leu o log de erro ontem',
      'O erro salvou os logs automaticamente'
    ],
    correctIndex: 1,
    explanation: 'Quando verbo-ing abre a frase como sujeito, traduz-se no infinitivo ("Ler... economiza...").',
    wrongReasons: ['Tradução literal travada sem verbo principal.', 'Correto!', 'A frase é uma verdade geral no presente.', 'Inverte sujeito e objeto.'],
    defaultErrorCause: 'literal_translation',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 3'
  },
  {
    id: 'ex-m1-12',
    level: 'A1',
    week: 3,
    skillId: 'a2-present-continuous',
    topic: 'Present Continuous como plano futuro',
    type: 'dialogue',
    prompt: 'Legenda: "Pack your gear — we\'re flying to Tokyo tomorrow morning." Quando eles vão viajar?',
    options: [
      'Já estão dentro do avião agora',
      'Amanhã de manhã (plano agendado)',
      'Viajaram ontem de manhã',
      'Nunca vão viajar'
    ],
    correctIndex: 1,
    explanation: 'Present Continuous + marcador futuro ("tomorrow morning") indica plano já marcado.',
    wrongReasons: ['"Tomorrow morning" desloca a ação para amanhã.', 'Correto!', 'Não é passado.', 'Afirma que vão voar amanhã.'],
    defaultErrorCause: 'verb_tense',
    difficulty: 1,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 3'
  },
  {
    id: 'ex-m1-13',
    level: 'A2',
    week: 4,
    skillId: 'a2-simple-past',
    topic: 'Ordem cronológica no passado',
    type: 'chronological_order',
    prompt: 'Leia: "Before the server crashed, Elena backed up the database and sent an alert." Qual foi a ÚLTIMA coisa que aconteceu?',
    options: [
      'Elena fez backup do banco',
      'Elena enviou um alerta',
      'O servidor caiu (crashed)',
      'Tudo aconteceu ao mesmo tempo'
    ],
    correctIndex: 2,
    explanation: '"Before the server crashed" coloca backup + alerta ANTES da queda do servidor.',
    wrongReasons: ['Ocorreu antes da queda.', 'Ocorreu antes da queda.', 'Correto!', '"Before" estabelece ordem clara.'],
    defaultErrorCause: 'detail_attention',
    difficulty: 2,
    recommendedSec: 30,
    sourceNote: 'Original · Semana 4'
  },
  {
    id: 'ex-m1-14',
    level: 'A2',
    week: 4,
    skillId: 'a2-irregular-verbs',
    topic: 'Irregulares em diálogo de filme',
    type: 'meaning_match',
    prompt: 'Legenda: "I thought she brought the spare battery, but she left it at home." O que realmente aconteceu com a bateria?',
    options: [
      'Ela trouxe a bateria reserva',
      'Ela comprou uma bateria nova',
      'Ela esqueceu/deixou a bateria em casa',
      'Ele quebrou a bateria'
    ],
    correctIndex: 2,
    explanation: 'thought (achou), brought (trouxe), left (deixou). O "but" revela o fato real: ficou em casa.',
    wrongReasons: ['Isso foi apenas o que ele achou ("I thought").', 'Bought = comprou; aqui está "brought" = trouxe.', 'Correto!', 'Não cita quebrar.'],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 30,
    sourceNote: 'Original · Semana 4'
  },

  // ===================== A2 · SEMANAS 5–11 =====================
  {
    id: 'ex-a2-01',
    level: 'A2',
    week: 5,
    skillId: 'a2-future',
    topic: 'Ênfase com DID na afirmativa',
    type: 'dialogue',
    prompt: 'Diálogo: "You didn\'t test the checkout flow!" — "I DID test it, right before lunch!" O que o desenvolvedor respondeu?',
    options: [
      'Que ele ainda vai testar depois do almoço',
      'Que ele testou SIM, logo antes do almoço',
      'Que não sabe como testar',
      'Que outra pessoa testou'
    ],
    correctIndex: 1,
    explanation: '"DID + verbo base" na frase afirmativa serve para enfatizar contra uma acusação ou dúvida.',
    wrongReasons: ['Está no passado ("before lunch").', 'Correto!', 'Ele afirma enfaticamente que testou.', 'O sujeito é "I".'],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 5'
  },
  {
    id: 'ex-a2-02',
    level: 'A2',
    week: 6,
    skillId: 'a2-wh-questions',
    topic: 'How come / About to',
    type: 'dialogue',
    prompt: 'Cena: "How come the elevator stopped? The doors are about to lock!" O que o personagem perguntou e alertou?',
    options: [
      'Perguntou como chegar ao elevador; as portas já abriram',
      'Perguntou por que/como assim o elevador parou; as portas estão prestes a travar',
      'Perguntou quanto custa o elevador; as portas travaram ontem',
      'Pediu para subir de escada'
    ],
    correctIndex: 1,
    explanation: '"How come" = por que / como assim; "about to" = prestes a acontecer em segundos.',
    wrongReasons: ['"How come" não tem relação com "vir/chegar".', 'Correto!', 'Não envolve preço nem passado.', 'Não cita escadas.'],
    defaultErrorCause: 'idiom',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 6'
  },
  {
    id: 'ex-a2-03',
    level: 'A2',
    week: 9,
    skillId: 'b1-contrast-connectors',
    topic: 'Though no final da frase',
    type: 'context_interpretation',
    prompt: 'Review de jogo: "The map feels tiny. Great boss fights, though." Qual é a opinião sobre os chefes?',
    options: [
      'Os chefes são péssimos como o mapa',
      'Os chefes são ótimos, apesar de o mapa ser pequeno',
      'O jogo não tem chefes',
      'O mapa é gigante'
    ],
    correctIndex: 1,
    explanation: '"Though" ao final da frase cria contraste positivo ("porém / apesar disso").',
    wrongReasons: ['"Great" é elogio, contrastando com "tiny".', 'Correto!', 'Cita expressamente "boss fights".', '"Tiny" significa minúsculo.'],
    defaultErrorCause: 'interpretation',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 9'
  },
  {
    id: 'ex-a2-04',
    level: 'A2',
    week: 12,
    skillId: 'a2-superlatives',
    topic: 'Superlativos e extremos',
    type: 'main_idea',
    prompt: 'Texto: "Among all four classes, the engineer deals the least melee damage, yet builds the most durable turrets." Qual é o ponto forte do engenheiro?',
    options: [
      'Dano corpo a corpo (melee)',
      'Construir as torres mais resistentes',
      'Correr mais rápido que todas as classes',
      'Curar aliados à distância'
    ],
    correctIndex: 1,
    explanation: '"The least melee damage" = menor dano corpo a corpo; "the most durable turrets" = torres mais resistentes.',
    wrongReasons: ['"Least" indica o menor dano melee.', 'Correto!', 'Não cita velocidade.', 'Não cita cura.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 12'
  },

  // ===================== B1 · SEMANAS 13–26 =====================
  {
    id: 'ex-b1-01',
    level: 'B1',
    week: 13,
    skillId: 'a2-basic-modals',
    topic: 'Must como dedução lógica',
    type: 'inference',
    prompt: 'Diálogo: "All the lights are off and his car is gone — he must be out already." Qual o papel de "must" aqui?',
    options: [
      'Obrigação imposta por lei',
      'Dedução lógica forte baseada em pistas ("ele já deve ter saído")',
      'Permissão formal',
      'Proibição'
    ],
    correctIndex: 1,
    explanation: '"Must be + estado" após evidências visuais expressa conclusão lógica provável.',
    wrongReasons: ['Não há regra ou obrigação sendo imposta.', 'Correto!', 'Permissão seria "may/can".', 'Proibição seria "mustn\'t".'],
    defaultErrorCause: 'grammar',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 13'
  },
  {
    id: 'ex-b1-02',
    level: 'B1',
    week: 15,
    skillId: 'b1-past-continuous',
    topic: 'Past Continuous + evento interruptor',
    type: 'chronological_order',
    prompt: 'Cena: "While the team was deploying the hotfix, the power grid went down." O que estava em andamento quando a luz caiu?',
    options: [
      'O deploy do hotfix já tinha terminado havia uma hora',
      'O deploy do hotfix estava acontecendo naquele momento',
      'Eles ainda não tinham começado o deploy',
      'A energia voltou antes do deploy'
    ],
    correctIndex: 1,
    explanation: '"While + was/were + -ing" descreve ação em curso interrompida por um evento no Simple Past ("went down").',
    wrongReasons: ['"Was deploying" indica ação inacabada em andamento.', 'Correto!', 'Já estava em execução.', '"Went down" = caiu.'],
    defaultErrorCause: 'verb_tense',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 15'
  },
  {
    id: 'ex-b1-03',
    level: 'B1',
    week: 15,
    skillId: 'b2-past-perfect',
    topic: 'By the time + Past Perfect',
    type: 'chronological_order',
    prompt: 'Narrativa: "By the time we reached the harbor, the ferry had already departed." Eles conseguiram pegar a balsa?',
    options: [
      'Sim, chegaram com folga',
      'Não — a balsa já tinha partido antes de eles chegarem',
      'A balsa partiu depois que embarcaram',
      'A balsa não operava naquele dia'
    ],
    correctIndex: 1,
    explanation: '"By the time + passado, ... had already + particípio" sempre marca algo concluído antes da chegada.',
    wrongReasons: ['O texto mostra atraso.', 'Correto!', 'O Past Perfect ("had departed") antecede "reached".', 'A balsa operou e partiu.'],
    defaultErrorCause: 'verb_tense',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Original · Semana 15'
  },
  {
    id: 'ex-b1-04',
    level: 'B1',
    week: 18,
    skillId: 'b1-conditionals',
    topic: 'In case vs. If / Even if',
    type: 'exception',
    prompt: 'Regra de combate: "Carry a flare in case the tunnels collapse. Even if you wear heavy armor, poison gas still drains health." O que acontece se você usar armadura pesada no gás?',
    options: [
      'Você fica totalmente imune ao gás venenoso',
      'O gás ainda drena sua vida (a armadura não evita)',
      'Você não precisa levar sinalizador',
      'O túnel não desaba'
    ],
    correctIndex: 1,
    explanation: '"Even if" ("mesmo que") mostra que a condição NÃO altera o resultado ("still drains health").',
    wrongReasons: ['Contradiz "still drains health".', 'Correto!', '"In case" recomenda prevenção.', 'Não há relação entre armadura e desabamento.'],
    defaultErrorCause: 'condition_exception',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Original · Semana 18'
  },
  {
    id: 'ex-b1-05',
    level: 'B1',
    week: 22,
    skillId: 'b2-past-perfect',
    topic: "Distinguir 'd (would vs. had)",
    type: 'grammar' === 'grammar' ? 'context_interpretation' : 'multiple_choice',
    prompt: 'Compare: (1) "I\'d check the logs first." vs. (2) "I\'d checked the logs before calling." Qual é qual?',
    options: [
      '(1) would (eu checaria) · (2) had (eu já tinha checado)',
      '(1) had · (2) would',
      'Ambas significam "would"',
      'Ambas significam "did"'
    ],
    correctIndex: 0,
    explanation: "'d + verbo base (check) = would; 'd + particípio (checked) = had.",
    wrongReasons: ['Correto!', 'Ordem invertida.', 'Na (2), "checked" está no particípio.', "'d nunca contrai 'did'."],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 22'
  },
  {
    id: 'ex-b1-06',
    level: 'B1',
    week: 23,
    skillId: 'b1-phrasal-verbs',
    topic: 'Phrasal verbs separáveis',
    type: 'idiom_recognition',
    prompt: 'Tutorial: "Never put critical security patches off — break old habits down and automate updates." O que "put ... off" significa?',
    options: [
      'Instalar imediatamente',
      'Adiar / deixar para depois',
      'Apagar do computador',
      'Desligar o monitor'
    ],
    correctIndex: 1,
    explanation: '"Put off" (mesmo separado pelo objeto "critical security patches") significa adiar.',
    wrongReasons: ['Sentido oposto.', 'Correto!', 'Não significa deletar.', 'Desligar seria "turn off".'],
    defaultErrorCause: 'idiom',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 23'
  },
  {
    id: 'ex-b1-07',
    level: 'B1',
    week: 25,
    skillId: 'b1-relative-clauses',
    topic: 'Neither e retomada com Ones',
    type: 'negatives' === 'negatives' ? 'detail' : 'detail',
    prompt: 'Texto: "We tested two wireless headsets; neither handled footsteps accurately, so I kept the wired one." Quantos headsets sem fio se saíram bem nos passos?',
    options: [
      'Os dois',
      'Apenas um',
      'Nenhum dos dois (0 de 2)',
      'Três headsets'
    ],
    correctIndex: 2,
    explanation: '"Neither" nega ambos os itens (0 de 2), e "the wired one" retoma "headset com fio".',
    wrongReasons: ['"Neither" exclui os dois.', 'Isso seria "only one".', 'Correto!', 'O texto compara dois sem fio.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 2,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 25'
  },

  // ===================== B2 · SEMANAS 27–42 =====================
  {
    id: 'ex-b2-01',
    level: 'B2',
    week: 29,
    skillId: 'b2-ambiguity',
    topic: 'Os 4 sentidos de AS em leitura',
    type: 'context_interpretation',
    prompt: 'Frase técnica: "As the cluster ran out of memory, incoming jobs were queued automatically." Qual é o sentido de "As" aqui?',
    options: [
      'Tão... quanto (comparação)',
      'Já que / visto que (causa)',
      'Embora (contraste)',
      'Apesar de'
    ],
    correctIndex: 1,
    explanation: 'No início de uma oração explicando o porquê da consequência, "as" equivale a "como / já que / visto que".',
    wrongReasons: ['Comparação exige "as + adjetivo + as".', 'Correto!', 'Contraste seria "although/though".', 'Seria "despite".'],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Original · Semana 29'
  },
  {
    id: 'ex-b2-02',
    level: 'B2',
    week: 32,
    skillId: 'b2-inference',
    topic: 'Morfologia multiplicadora (out-, mis-, -less)',
    type: 'word_match',
    prompt: 'Review: "An underrated indie title that outshines overhyped blockbusters — truly priceless fun." O que "outshines" e "priceless" indicam?',
    options: [
      'Fica atrás dos blockbusters e não vale nada',
      'Ofusca/supera os blockbusters superestimados e é diversão inestimável',
      'É gratuito mas mal feito',
      'Tem brilho excessivo na tela'
    ],
    correctIndex: 1,
    explanation: 'out- = superar (outshine = brilhar mais que); priceless = inestimável (valioso demais para ter preço).',
    wrongReasons: ['Inverte tanto "out-" quanto "priceless".', 'Correto!', 'Não confunda priceless com worthless (sem valor).', 'Sentido metafórico, não literal de tela.'],
    defaultErrorCause: 'literal_translation',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Original · Semana 32'
  },
  {
    id: 'ex-b2-03',
    level: 'B2',
    week: 34,
    skillId: 'b2-complex-structures',
    topic: 'Orações participiais em narrativas',
    type: 'paraphrase',
    prompt: 'Narrativa: "Exhausted from the siege, the garrison surrendered at dawn." Qual frase preserva exatamente o sentido?',
    options: [
      'A guarnição venceu o cerco ao amanhecer',
      'Por estar exausta do cerco, a guarnição se rendeu ao amanhecer',
      'O amanhecer exauriu os atacantes',
      'A guarnição começou um novo cerco'
    ],
    correctIndex: 1,
    explanation: 'Particípio inicial ("Exhausted from...") condensa causa/estado do sujeito principal ("the garrison").',
    wrongReasons: ['"Surrendered" significa rendeu-se.', 'Correto!', 'O sujeito de "Exhausted" é "the garrison".', 'Sentido oposto.'],
    defaultErrorCause: 'grammar',
    difficulty: 3,
    recommendedSec: 30,
    sourceNote: 'Original · Semana 34'
  },
  {
    id: 'ex-b2-04',
    level: 'B2',
    week: 35,
    skillId: 'c1-emphatic',
    topic: 'Elipses rápidas em legendas',
    type: 'dialogue',
    prompt: 'Série: "Ever tried debugging without logs?" — "Been there, done that. Never again." O que a segunda pessoa disse?',
    options: [
      'Nunca passou por isso e quer tentar',
      'Já passou exatamente por essa experiência e não quer repetir nunca mais',
      'Não entendeu a pergunta',
      'Recomenda depurar sem logs'
    ],
    correctIndex: 1,
    explanation: '"[I have] Been there, done that" = já passei por isso (elipse de sujeito e auxiliar muito comum em séries).',
    wrongReasons: ['"Been there" indica experiência vivida.', 'Correto!', 'Respondeu diretamente.', '"Never again" rejeita repetir.'],
    defaultErrorCause: 'idiom',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 35'
  },
  {
    id: 'ex-b2-05',
    level: 'B2',
    week: 39,
    skillId: 'b2-reported-speech',
    topic: 'Leitura crítica: alegação vs. fato',
    type: 'critical' === 'critical' ? 'context_interpretation' : 'context_interpretation',
    prompt: 'Notícia: "The studio allegedly laid off its QA division prior to launch, though executives claim schedules remain unaffected." O que está confirmado como fato?',
    options: [
      'Está 100% comprovado que a equipe de QA foi demitida',
      'Há uma alegação ainda não confirmada sobre demissões; os executivos afirmam que o cronograma não foi afetado',
      'Os executivos confirmaram atraso no lançamento',
      'O estúdio contratou uma nova equipe de QA'
    ],
    correctIndex: 1,
    explanation: '"Allegedly" (supostamente) e "claim" (alegam/afirmam) marcam declarações atribuídas sem confirmação independente.',
    wrongReasons: ['"Allegedly" sinaliza justamente ausência de confirmação oficial.', 'Correto!', 'Executivos afirmam o oposto ("remain unaffected").', '"Laid off" significa demitiu.'],
    defaultErrorCause: 'interpretation',
    difficulty: 4,
    recommendedSec: 35,
    sourceNote: 'Original · Semana 39'
  },
  {
    id: 'ex-b2-06',
    level: 'B2',
    week: 31,
    skillId: 'b2-ambiguity',
    topic: 'Multi-sentidos do verbo RUN',
    type: 'non_literal',
    prompt: 'Em qual frase "run" significa "administrar / gerir" em vez de "correr" ou "executar programa"?',
    options: [
      'The server runs on Linux.',
      'She runs a small indie game studio.',
      'We ran out of healing herbs.',
      'Run toward the extraction gate!'
    ],
    correctIndex: 1,
    explanation: '"Run a company/studio/shop" = gerir/administrar um negócio.',
    wrongReasons: ['Aqui significa "roda/funciona em".', 'Correto!', '"Run out of" = ficar sem.', 'Aqui é o sentido físico "correr".'],
    defaultErrorCause: 'vocabulary',
    difficulty: 3,
    recommendedSec: 25,
    sourceNote: 'Original · Multi-Sentidos'
  },

  // ===================== C1 · SEMANAS 40–52 =====================
  {
    id: 'ex-c1-01',
    level: 'C1',
    week: 40,
    skillId: 'c1-inversions',
    topic: 'Inversão condicional com Should / Were',
    type: 'paraphrase',
    prompt: 'Manual técnico: "Were the primary node to fail, traffic would fail over within milliseconds." Qual frase tem o mesmo sentido?',
    options: [
      'O nó primário já falhou ontem',
      'Se o nó primário falhasse, o tráfego migraria em milissegundos',
      'O tráfego nunca migra em caso de falha',
      'É uma pergunta sobre o nó primário'
    ],
    correctIndex: 1,
    explanation: '"Were [sujeito] to [verbo]" é inversão formal de 2ª condicional ("If the primary node were to fail...").',
    wrongReasons: ['Não descreve evento passado real.', 'Correto!', '"Would fail over" confirma a migração.', 'Inversão condicional não é pergunta.'],
    defaultErrorCause: 'grammar',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Original · Semana 40'
  },
  {
    id: 'ex-c1-02',
    level: 'C1',
    week: 43,
    skillId: 'c1-figurative',
    topic: 'Linguagem editorial e metáforas',
    type: 'main_idea',
    prompt: 'Ensaio: "Padding a 15-hour story with repetitive fetch quests dilutes tension and undermines every emotional payoff." Qual é a crítica central?',
    options: [
      'A história deveria ser ainda mais longa',
      'Encher uma história de 15h com missões repetitivas dilui a tensão e sabota o impacto emocional',
      'Missões de coleta melhoram o ritmo dramático',
      'O jogo é curto demais para ter emoção'
    ],
    correctIndex: 1,
    explanation: '"Pad" = esticar artificialmente/encher linguiça; "dilute" = diluir; "undermine" = minar/sabotar.',
    wrongReasons: ['O ensaio critica justamente o prolongamento artificial.', 'Correto!', 'Afirma exatamente o oposto.', 'Não reclama de ser curto.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 35,
    sourceNote: 'Original · Semana 43'
  },
  {
    id: 'ex-c1-03',
    level: 'C1',
    week: 45,
    skillId: 'c1-subtext',
    topic: 'Subtexto e desvio de assunto',
    type: 'inference',
    prompt: 'Interrogatório: "Did you authorize the overnight transfer?" — "Let\'s just say several people had strong incentives to keep the merger alive." O que a resposta sugere?',
    options: [
      'Ele negou categoricamente qualquer envolvimento',
      'Ele evitou responder sim ou não diretamente, insinuando envolvimento coletivo ou cúmplices',
      'Ele não sabe o que é uma fusão',
      'A transferência nunca ocorreu'
    ],
    correctIndex: 1,
    explanation: '"Let\'s just say..." desvia de uma resposta direta e insinua culpa compartilhada (subtexto clássico C1).',
    wrongReasons: ['Não há negação clara.', 'Correto!', 'Ele menciona "merger" com propriedade.', 'Não nega a transferência.'],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Original · Semana 45'
  },
  {
    id: 'ex-c1-04',
    level: 'C1',
    week: 48,
    skillId: 'c1-register',
    topic: 'Registro técnico vs. gíria britânica',
    type: 'word_match',
    prompt: 'Em uma série britânica, qual par traduz corretamente "dodgy" e "rubbish"?',
    options: [
      'Confiável / valioso',
      'Suspeito ou duvidoso / bobagem ou porcaria',
      'Rápido / atrasado',
      'Caro / gratuito'
    ],
    correctIndex: 1,
    explanation: '"Dodgy" equivale ao americano "sketchy" (duvidoso/suspeito); "rubbish" = lixo/bobagem.',
    wrongReasons: ['Sentido oposto.', 'Correto!', 'Não se refere a velocidade.', 'Não se refere a preço.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 4,
    recommendedSec: 25,
    sourceNote: 'Original · Semana 48'
  },
  {
    id: 'ex-c1-05',
    level: 'C1',
    week: 51,
    skillId: 'c1-technical-academic',
    topic: 'Documentação de arquitetura de software',
    type: 'instruction_analysis',
    prompt: 'RFC: "Idempotency keys must be scoped per tenant; failing to enforce uniqueness risks silent double-billing under network retries." Qual é o risco de não garantir unicidade?',
    options: [
      'A rede para de tentar reenviar requisições',
      'Cobrança duplicada silenciosa quando a rede faz retentativas',
      'Os dados do cliente ficam criptografados demais',
      'Apenas lentidão visual na tela'
    ],
    correctIndex: 1,
    explanation: '"Silent double-billing under network retries" = cobrança dupla silenciosa durante retentativas de rede.',
    wrongReasons: ['Retentativas continuam ocorrendo.', 'Correto!', 'Não envolve criptografia.', 'Trata de integridade financeira, não UI.'],
    defaultErrorCause: 'vocabulary',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Original · Engenharia de Software C1'
  },
  {
    id: 'ex-c1-06',
    level: 'C1',
    week: 49,
    skillId: 'c1-complex-narratives',
    topic: 'Narrador não confiável',
    type: 'inference',
    prompt: 'Diário de RPG: "I never touched the treasury seal — though admittedly my gloves still smelled of warm red wax when the bells rang." O que o leitor percebe nas entrelinhas?',
    options: [
      'O narrador é totalmente inocente',
      'O narrador provavelmente mentiu e mexeu no selo de cera do tesouro',
      'Os sinos derreteram as luvas dele',
      'O tesouro não tinha selo'
    ],
    correctIndex: 1,
    explanation: 'A pista física ("gloves still smelled of warm red wax") contradiz a negativa inicial ("never touched the seal").',
    wrongReasons: ['A evidência contradiz a inocência.', 'Correto!', 'Não faz sentido literal.', 'O selo existia e foi manipulado recentemente.'],
    defaultErrorCause: 'interpretation',
    difficulty: 5,
    recommendedSec: 35,
    sourceNote: 'Original · Semana 49'
  }
];

function buildWeeklyExercises(): ExerciseItem[] {
  const out: ExerciseItem[] = [];
  for (const w of Object.values(WEEKS)) {
    const skills = getSkillsForWeek(w.w);
    const mainSkill = skills[0]?.id || 'a1-simple-present';
    w.q.forEach((q, qi) => {
      out.push({
        id: `wk-${w.w}-q${qi + 1}`,
        level: w.tier,
        week: w.w,
        skillId: mainSkill,
        topic: w.title,
        type: qi === 0 ? 'context_interpretation' : 'multiple_choice',
        prompt: q.p,
        options: q.o,
        correctIndex: q.a,
        explanation: q.e,
        defaultErrorCause: w.tier === 'A1' || w.tier === 'A2' ? 'grammar' : 'interpretation',
        difficulty: w.tier === 'A1' ? 1 : w.tier === 'A2' ? 2 : w.tier === 'B1' ? 3 : w.tier === 'B2' ? 4 : 5,
        recommendedSec: 30,
        sourceNote: `Trilha · Semana ${w.w}`
      });
    });
  }
  return out;
}

function buildComparisonExercises(): ExerciseItem[] {
  return GRAMMAR_COMPARISONS.map((c) => ({
    id: `cmp-q-${c.id}`,
    level: c.level,
    skillId: c.skillId,
    topic: c.title,
    type: 'context_interpretation' as const,
    prompt: c.checkQuestion.prompt,
    options: c.checkQuestion.options,
    correctIndex: c.checkQuestion.correctIndex,
    explanation: c.checkQuestion.explanation,
    defaultErrorCause: c.id.includes('eventually') || c.id.includes('actually') ? 'false_cognate' : 'condition_exception',
    difficulty: c.level === 'A2' ? 2 : c.level === 'B1' ? 3 : 4,
    recommendedSec: 30,
    sourceNote: `Comparação · ${c.title}`
  }));
}

function buildGameLabExercises(): ExerciseItem[] {
  return GAME_LAB_SCENARIOS.map((g) => ({
    id: `gl-q-${g.id}`,
    level: g.level,
    skillId: g.skillId,
    topic: `Jogos · ${g.title}`,
    type: 'menu_description' as const,
    passage: g.gameText,
    prompt: g.question,
    options: g.options,
    correctIndex: g.correctIndex,
    explanation: g.explanation,
    defaultErrorCause: g.errorCause,
    difficulty: g.level === 'A1' ? 1 : g.level === 'A2' ? 2 : g.level === 'B1' ? 3 : g.level === 'B2' ? 4 : 5,
    recommendedSec: 40,
    sourceNote: `Laboratório de Jogos · ${g.kind}`
  }));
}

export const EXERCISE_BANK: ExerciseItem[] = [
  ...ORIGINAL_EXERCISES,
  ...buildWeeklyExercises(),
  ...buildComparisonExercises(),
  ...buildGameLabExercises()
];

export const EXERCISE_BY_ID: Record<string, ExerciseItem> = Object.fromEntries(
  EXERCISE_BANK.map((q) => [q.id, q])
);

/**
 * Monta uma avaliação mensal ou trimestral estruturada com 4 áreas:
 * 1) Gramática receptiva, 2) Vocabulário, 3) Leitura e interpretação, 4) Jogos e diálogos.
 */
export function buildStructuredAssessment(
  kind: 'monthly' | 'quarterly',
  periodNumber: number // mês 1..12 ou trimestre 1..4
): { title: string; targetLevel: CefrLevel; items: (ExerciseItem & { area: string })[] } {
  const monthLevels: CefrLevel[] = ['A1', 'A2', 'A2', 'B1', 'B1', 'B1', 'B2', 'B2', 'B2', 'B2', 'C1', 'C1'];
  const qLevels: CefrLevel[] = ['A2', 'B1', 'B2', 'C1'];
  const targetLevel = kind === 'monthly' ? monthLevels[(periodNumber - 1) % 12] : qLevels[(periodNumber - 1) % 4];
  const weekStart = kind === 'monthly' ? Math.max(0, (periodNumber - 1) * 4) : (periodNumber - 1) * 13;
  const weekEnd = kind === 'monthly' ? weekStart + 5 : weekStart + 13;

  const perArea = kind === 'quarterly' ? 3 : 2;
  const used = new Set<string>();
  const pickFrom = (filterFn: (q: ExerciseItem) => boolean, area: string, limit: number) => {
    const primary = EXERCISE_BANK.filter(
      (q) => !used.has(q.id) && filterFn(q) && ((q.week !== undefined && q.week >= weekStart && q.week <= weekEnd) || q.level === targetLevel)
    );
    const fallback = EXERCISE_BANK.filter((q) => !used.has(q.id) && filterFn(q));
    const pool = [...primary, ...fallback];
    const out: (ExerciseItem & { area: string })[] = [];
    for (const q of pool) {
      if (out.length >= limit) break;
      if (used.has(q.id)) continue;
      used.add(q.id);
      out.push({ ...q, area });
    }
    return out;
  };

  const items = [
    ...pickFrom((q) => q.defaultErrorCause === 'grammar' || q.defaultErrorCause === 'verb_tense' || q.defaultErrorCause === 'condition_exception', 'Gramática receptiva', perArea),
    ...pickFrom((q) => q.defaultErrorCause === 'vocabulary' || q.defaultErrorCause === 'false_cognate' || q.defaultErrorCause === 'idiom', 'Vocabulário', perArea),
    ...pickFrom((q) => q.type === 'context_interpretation' || q.type === 'inference' || q.type === 'main_idea' || q.type === 'paraphrase', 'Leitura e interpretação', perArea),
    ...pickFrom((q) => q.type === 'menu_description' || q.type === 'dialogue' || q.id.startsWith('gl-'), 'Jogos e diálogos', perArea)
  ];

  const title =
    kind === 'monthly'
      ? `Avaliação Mensal · Mês ${periodNumber} (Alvo ${targetLevel})`
      : `Avaliação Trimestral · ${periodNumber}º Trimestre (Alvo ${targetLevel})`;

  return { title, targetLevel, items };
}
