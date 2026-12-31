import type { CefrLevel, ErrorCause } from '../types';

export type NoTranslationKind =
  | 'sentence_action'       // Frase EN -> escolher a ação concreta correta (em EN)
  | 'sentence_consequence'  // Frase EN -> identificar consequência real (em EN)
  | 'en_definition'         // Expressão EN em contexto -> escolher definição simples em EN (sem traduzir para PT)
  | 'dialogue_intention'    // Mini-diálogo EN -> identificar a intenção/tom real (em EN)
  | 'en_summary';           // Curto trecho EN -> escolher melhor síntese/paráfrase em EN

export interface NoTranslationDrill {
  id: string;
  kind: NoTranslationKind;
  level: CefrLevel;
  skillId: string;
  topic: string;
  contextEn: string;          // Frase, diálogo ou mini-parágrafo em inglês
  promptEn: string;           // Pergunta curta e clara em inglês
  promptPtOptional: string;   // Tradução opcional do enunciado (só exibida se o usuário clicar em "Apoio PT")
  optionsEn: [string, string, string, string]; // 4 opções em inglês natural e acessível
  correctIndex: 0 | 1 | 2 | 3;
  explanationEn: string;      // Explicação concisa em inglês simples
  explanationPt: string;      // Explicação complementar em português (revelada após responder ou sob demanda)
  errorCause: ErrorCause;
}

export const NO_TRANSLATION_DRILLS: NoTranslationDrill[] = [
  // ===================== A1 (4) =====================
  {
    id: 'nt-01',
    kind: 'sentence_action',
    level: 'A1',
    skillId: 'a1-negatives',
    topic: 'Avisos negativos em interfaces de jogos',
    contextEn: 'Do not close the game while the amber icon is spinning on the bottom right.',
    promptEn: 'What should you do when you see the spinning amber icon?',
    promptPtOptional: 'O que você deve fazer ao ver o ícone âmbar girando?',
    optionsEn: [
      'Press Exit immediately to restart the level.',
      'Keep the game open until the icon stops spinning.',
      'Click the amber icon to delete old save files.',
      'Turn off the monitor so the game saves faster.'
    ],
    correctIndex: 1,
    explanationEn: '"Do not close" is a direct warning to keep the game running while the save icon is active.',
    explanationPt: '"Do not close" é uma proibição direta enquanto a ação ("is spinning") está em andamento; você deve aguardar o ícone parar.',
    errorCause: 'negation'
  },
  {
    id: 'nt-02',
    kind: 'sentence_consequence',
    level: 'A1',
    skillId: 'a1-simple-present',
    topic: 'Efeitos permanentes de itens no Simple Present',
    contextEn: 'Frost Ring: Slows nearby enemies by 20%, but lowers your fire defense.',
    promptEn: 'What happens to your character if you equip the Frost Ring?',
    promptPtOptional: 'O que acontece com seu personagem se você equipar o Frost Ring?',
    optionsEn: [
      'Your character becomes immune to both ice and fire attacks.',
      'Nearby enemies move 20% faster than before.',
      'Enemies close to you move slower, and you take more damage from fire.',
      'Fire attacks heal your character during combat.'
    ],
    correctIndex: 2,
    explanationEn: '"Slows" reduces enemy speed, while "lowers your fire defense" leaves you weaker against fire damage.',
    explanationPt: 'Verbos no presente simples com "-s" ("slows", "lowers") descrevem efeitos fixos do item: inimigos próximos ficam mais lentos, mas sua defesa contra fogo cai.',
    errorCause: 'detail_attention'
  },
  {
    id: 'nt-03',
    kind: 'en_definition',
    level: 'A1',
    skillId: 'a1-quantities',
    topic: 'Quantidades básicas em avisos de sistema',
    contextEn: 'Your cloud drive is almost full. Only a few gigabytes remain for new backups.',
    promptEn: 'In this system notice, what does "a few" mean?',
    promptPtOptional: 'Neste aviso do sistema, o que significa "a few"?',
    optionsEn: [
      'A small number, but still more than zero.',
      'Zero storage space left right now.',
      'More than half of the total drive capacity.',
      'Unlimited space reserved for backup files.'
    ],
    correctIndex: 0,
    explanationEn: '"A few" means a small, limited number—not completely empty yet, but close to the limit.',
    explanationPt: '"A few" indica uma pequena quantidade positiva ("alguns"), confirmando que ainda resta pouco espaço disponível antes de lotar.',
    errorCause: 'quantity'
  },
  {
    id: 'nt-04',
    kind: 'dialogue_intention',
    level: 'A1',
    skillId: 'a1-frequency',
    topic: 'Advérbios de frequência em conversa casual',
    contextEn: 'Sam: "Do you usually play ranked matches on weekdays?"\nMaya: "Hardly ever. I only play on Saturday mornings."',
    promptEn: 'What is Maya telling Sam about her gaming routine?',
    promptPtOptional: 'O que Maya está dizendo a Sam sobre sua rotina de jogos?',
    optionsEn: [
      'She plays ranked matches every evening after work.',
      'She plays on weekdays because weekends are too busy.',
      'She stopped playing video games completely.',
      'She almost never plays ranked matches from Monday to Friday.'
    ],
    correctIndex: 3,
    explanationEn: '"Hardly ever" means almost never, and she confirms she only plays on Saturday mornings.',
    explanationPt: '"Hardly ever" significa "quase nunca" — não tem relação com "difícil" (hard). A segunda frase confirma que ela só joga aos sábados de manhã.',
    errorCause: 'vocabulary'
  },

  // ===================== A2 (6) =====================
  {
    id: 'nt-05',
    kind: 'sentence_action',
    level: 'A2',
    skillId: 'a2-basic-modals',
    topic: 'Obrigação prática com "have to" e limite de tempo',
    contextEn: 'To enable two-factor login, you have to scan the QR code before the timer reaches zero.',
    promptEn: 'Which action completes the two-factor login setup?',
    promptPtOptional: 'Qual ação conclui a configuração do login em duas etapas?',
    optionsEn: [
      'Wait until the countdown finishes, then refresh the screen.',
      'Skip the QR code and sign in with your old password.',
      'Scan the QR code while time is still left on the counter.',
      'Take a screenshot of the timer and email it to support.'
    ],
    correctIndex: 2,
    explanationEn: '"Have to" marks a required step, and "before the timer reaches zero" sets the deadline.',
    explanationPt: '"Have to" expressa necessidade obrigatória e "before ... reaches zero" determina o prazo para escanear o código.',
    errorCause: 'interpretation'
  },
  {
    id: 'nt-06',
    kind: 'sentence_consequence',
    level: 'A2',
    skillId: 'a2-future',
    topic: 'Futuro negativo com "won\'t" em alertas técnicos',
    contextEn: 'The laptop won\'t install the system update while the battery is below 30%.',
    promptEn: 'What happens if you try to update the laptop at 20% battery?',
    promptPtOptional: 'O que acontece se você tentar atualizar o notebook com 20% de bateria?',
    optionsEn: [
      'The update will not start until the battery level is higher.',
      'The laptop wants to install a smaller version of the update.',
      'The update installs normally and then restarts the system.',
      'The battery charges to 30% automatically without a cable.'
    ],
    correctIndex: 0,
    explanationEn: '"Won\'t" means "will not". Because 20% is under 30%, the update refuses to begin.',
    explanationPt: '"Won\'t" é a contração de "will not" (não vai), nunca do verbo "want" (querer). Abaixo de 30%, o sistema bloqueia a instalação.',
    errorCause: 'negation'
  },
  {
    id: 'nt-07',
    kind: 'en_definition',
    level: 'A2',
    skillId: 'a2-irregular-verbs',
    topic: 'Falso cognato "eventually" em cena investigativa',
    contextEn: 'We searched three warehouses and checked every camera, and we eventually found the missing keys behind the front desk.',
    promptEn: 'What does "eventually" mean in this line?',
    promptPtOptional: 'O que significa "eventually" nesta fala?',
    optionsEn: [
      'Only once in a while, from time to time.',
      'Finally, after a long time or several steps.',
      'By pure luck without looking anywhere.',
      'Immediately, before checking the warehouses.'
    ],
    correctIndex: 1,
    explanationEn: '"Eventually" means "in the end" after time and effort, not "occasionally".',
    explanationPt: '"Eventually" é falso cognato: significa "por fim / finalmente / com o tempo", e não "eventualmente" (que em inglês seria "occasionally").',
    errorCause: 'false_cognate'
  },
  {
    id: 'nt-08',
    kind: 'dialogue_intention',
    level: 'A2',
    skillId: 'a2-comparatives',
    topic: 'Comparação prática de custo-benefício em diálogo',
    contextEn: 'Leo: "Should I buy the pro headset or the standard model?"\nNina: "The pro one is heavier, and the sound is barely better for twice the price."',
    promptEn: 'What is Nina suggesting to Leo?',
    promptPtOptional: 'O que Nina está sugerindo a Leo?',
    optionsEn: [
      'The pro headset is clearly worth paying double.',
      'Both headsets cost the exact same amount.',
      'The standard model is probably the smarter choice.',
      'The standard model is too heavy for long sessions.'
    ],
    correctIndex: 2,
    explanationEn: 'Nina highlights three drawbacks of the pro version: heavier weight, minimal sound improvement, and double the price.',
    explanationPt: '"Barely better for twice the price" (mal é melhor pelo dobro do preço) somado a "heavier" mostra que Nina desaconselha gastar mais no modelo pro.',
    errorCause: 'interpretation'
  },
  {
    id: 'nt-09',
    kind: 'en_summary',
    level: 'A2',
    skillId: 'a2-connectors',
    topic: 'Causa, alternativa e prazo em missão de RPG',
    contextEn: 'The northern bridge collapsed during last night\'s storm, so supply wagons cannot cross the river. Take the forest trail to reach the outpost before nightfall.',
    promptEn: 'Which sentence best summarizes this quest update?',
    promptPtOptional: 'Qual frase resume melhor esta atualização de missão?',
    optionsEn: [
      'Because the bridge is broken, you need to use the forest trail to arrive before dark.',
      'You must repair the northern bridge before the storm begins tonight.',
      'Supply wagons already crossed the river using the forest trail last night.',
      'The outpost is closed until morning, so you should wait by the river.'
    ],
    correctIndex: 0,
    explanationEn: 'The update links the cause (a collapsed bridge) to the alternative route (the forest trail) and the deadline (before nightfall).',
    explanationPt: 'O trecho conecta a causa ("bridge collapsed") à rota alternativa ("forest trail") e ao prazo ("before nightfall").',
    errorCause: 'detail_attention'
  },
  {
    id: 'nt-10',
    kind: 'en_summary',
    level: 'A2',
    skillId: 'a2-superlatives',
    topic: 'Superlativos e extremos em relatório de dados',
    contextEn: 'Tuesday had the highest support ticket volume this week, while Friday had the fewest calls. Most Tuesday issues came from a single broken login button.',
    promptEn: 'Which statement accurately captures this weekly support report?',
    promptPtOptional: 'Qual afirmação resume corretamente este relatório semanal de suporte?',
    optionsEn: [
      'Every day this week had the same number of login complaints.',
      'Friday received the most support tickets because of a login bug.',
      'No users had trouble logging in on Tuesday.',
      'Ticket volume peaked on Tuesday mostly due to one login bug, and dropped to its lowest on Friday.'
    ],
    correctIndex: 3,
    explanationEn: '"Highest" marks Tuesday as the peak, "most" ties it to the broken button, and "fewest" identifies Friday as the lowest day.',
    explanationPt: '"Highest" (maior), "fewest" (menor número) e "most" (a maioria, não todos) resumem com precisão os extremos e a causa principal do pico.',
    errorCause: 'detail_attention'
  },

  // ===================== B1 (8) =====================
  {
    id: 'nt-11',
    kind: 'sentence_action',
    level: 'B1',
    skillId: 'b1-conditionals',
    topic: 'Exceção condicional com "unless" em mecânica de combate',
    contextEn: 'Do not attack the crystal golem while its shield glows purple, unless you are using a lightning weapon.',
    promptEn: 'When is it safe to attack the glowing crystal golem?',
    promptPtOptional: 'Quando é seguro atacar o golem de cristal brilhando?',
    optionsEn: [
      'When you have a lightning weapon equipped.',
      'Whenever its shield turns purple, regardless of your weapon.',
      'Never—even lightning weapons fail against the purple shield.',
      'Only after you unequip your lightning weapon.'
    ],
    correctIndex: 0,
    explanationEn: '"Unless" introduces the single exception to the warning: lightning weapons bypass the "do not attack" rule.',
    explanationPt: '"Unless" equivale a "a menos que / exceto se". A proibição de atacar só deixa de valer quando você usa uma arma elétrica.',
    errorCause: 'condition_exception'
  },
  {
    id: 'nt-12',
    kind: 'sentence_consequence',
    level: 'B1',
    skillId: 'b1-modals',
    topic: 'Diferença entre "don\'t have to" e "mustn\'t" em deploy',
    contextEn: 'You don\'t have to restart the database after updating the CSS bundle, but you mustn\'t skip the staging preview.',
    promptEn: 'What is true about the deployment steps described here?',
    promptPtOptional: 'O que é verdadeiro sobre as etapas de deploy descritas aqui?',
    optionsEn: [
      'Restarting the database is strictly forbidden during CSS updates.',
      'The staging preview is optional as long as you restart the database.',
      'Both restarting the database and checking staging are mandatory.',
      'Restarting the database is optional, while checking the staging preview is strictly required.'
    ],
    correctIndex: 3,
    explanationEn: '"Don\'t have to" means not required (optional), while "mustn\'t skip" forbids skipping—making the preview mandatory.',
    explanationPt: '"Don\'t have to" indica ausência de obrigação (opcional), enquanto "mustn\'t skip" proíbe pular a etapa — tornando o preview em staging obrigatório.',
    errorCause: 'condition_exception'
  },
  {
    id: 'nt-13',
    kind: 'sentence_action',
    level: 'B1',
    skillId: 'b1-conditionals',
    topic: 'Precaução antecipada com "in case"',
    contextEn: 'Export your workspace config to a USB drive in case the OS upgrade wipes your local settings.',
    promptEn: 'What should you do right now based on this backup instruction?',
    promptPtOptional: 'O que você deve fazer agora com base nesta instrução de backup?',
    optionsEn: [
      'Wait to see if the upgrade erases your settings, then export the file.',
      'Save a copy of your config to a USB drive beforehand as a precaution.',
      'Cancel the OS upgrade because it always formats every USB drive.',
      'Delete your local settings manually before starting the upgrade.'
    ],
    correctIndex: 1,
    explanationEn: '"In case" signals a preventive step taken in advance to stay protected if something goes wrong.',
    explanationPt: '"In case" indica prevenção prévia ("para o caso de"): você salva a cópia antes da atualização para não perder dados se houver falha.',
    errorCause: 'condition_exception'
  },
  {
    id: 'nt-14',
    kind: 'sentence_consequence',
    level: 'B1',
    skillId: 'b1-passive-voice',
    topic: 'Voz passiva futura em notas de atualização',
    contextEn: 'Seasonal reward tokens that remain unclaimed after Sunday midnight will be converted into standard crafting shards.',
    promptEn: 'What happens to seasonal tokens you forget to claim before Monday?',
    promptPtOptional: 'O que acontece com os tokens sazonais que você esquecer de resgatar antes de segunda?',
    optionsEn: [
      'They disappear completely and leave you with nothing.',
      'They double in value for the next competitive season.',
      'The system automatically turns them into regular crafting shards.',
      'You can still claim the original seasonal rewards next week.'
    ],
    correctIndex: 2,
    explanationEn: '"Will be converted into" is passive voice describing what automatically happens to unclaimed tokens after the cutoff.',
    explanationPt: 'Na voz passiva futura ("will be converted into"), os tokens não resgatados sofrem a ação e são transformados automaticamente em fragmentos comuns.',
    errorCause: 'verb_tense'
  },
  {
    id: 'nt-15',
    kind: 'en_definition',
    level: 'B1',
    skillId: 'b1-phrasal-verbs',
    topic: 'Phrasal verb "figure out" em depuração de software',
    contextEn: 'We ran into a strange caching bug on Safari, and it took two hours to figure out why the cart total stayed at zero.',
    promptEn: 'What does "figure out" mean in this engineering note?',
    promptPtOptional: 'O que significa "figure out" nesta anotação de engenharia?',
    optionsEn: [
      'Remove a broken feature from the product roadmap.',
      'Draw a visual diagram of the shopping cart layout.',
      'Postpone a task until the next release cycle.',
      'Understand or discover the reason behind a problem.'
    ],
    correctIndex: 3,
    explanationEn: 'To "figure out" something means to solve it or finally uncover why it is happening.',
    explanationPt: '"Figure out" é um phrasal verb essencial que significa descobrir, desvendar ou entender a causa de algo — sem ligação com "figura".',
    errorCause: 'phrasal_verb'
  },
  {
    id: 'nt-16',
    kind: 'dialogue_intention',
    level: 'B1',
    skillId: 'b1-contrast-connectors',
    topic: 'Contraste com "though" no final da frase',
    contextEn: 'Devon: "Did you enjoy the new sci-fi finale?"\nClara: "The soundtrack and visual design were incredible. The ending felt rushed, though."',
    promptEn: 'How does Clara feel overall about the finale?',
    promptPtOptional: 'Qual é a impressão geral de Clara sobre o final da série?',
    optionsEn: [
      'She liked the look and music, but was disappointed by the hasty ending.',
      'She hated everything about the episode, including the soundtrack.',
      'She thinks the ending dragged on for too long.',
      'She has not watched the finale yet.'
    ],
    correctIndex: 0,
    explanationEn: 'At the end of a sentence, "though" acts like "however", introducing a clear reservation after her praise.',
    explanationPt: '"Though" no fim da frase equivale a "porém / só que", introduzindo uma ressalva após o elogio inicial aos visuais e à trilha.',
    errorCause: 'interpretation'
  },
  {
    id: 'nt-17',
    kind: 'en_summary',
    level: 'B1',
    skillId: 'b1-cause-effect',
    topic: 'Cronologia exata com "prior to" e "by the time"',
    contextEn: 'Prior to Tuesday\'s checkout redesign, mobile conversion hovered around 3.2%. By the time the team noticed a broken promo-code field on Thursday morning, conversion had dropped by nearly a third.',
    promptEn: 'Which summary matches the exact timeline of this analytics incident?',
    promptPtOptional: 'Qual resumo corresponde exatamente à linha do tempo deste incidente de analytics?',
    optionsEn: [
      'The team fixed the promo-code field on Tuesday before launching the redesign.',
      'Conversion fell sharply after Tuesday\'s redesign, and the drop had already happened before the bug was spotted on Thursday.',
      'Mobile conversion rose by one-third after Thursday morning\'s fix.',
      'Conversion was already broken long before Tuesday\'s checkout redesign.'
    ],
    correctIndex: 1,
    explanationEn: '"Prior to" sets the pre-Tuesday baseline, and "by the time ... noticed, conversion had dropped" places the drop before Thursday\'s discovery.',
    explanationPt: '"Prior to" indica antes da mudança de terça; "by the time ... had dropped" deixa claro que a queda já havia acontecido quando o bug foi descoberto na quinta.',
    errorCause: 'verb_tense'
  },
  {
    id: 'nt-18',
    kind: 'en_summary',
    level: 'B1',
    skillId: 'b1-relative-clauses',
    topic: 'Oração relativa sem "that" em informe de RPG',
    contextEn: 'The courier the guild hired to deliver the sealed ledger never reached Ironport, leaving the council with no proof that the harbor master was skimming taxes.',
    promptEn: 'What is the main takeaway from this guild briefing?',
    promptPtOptional: 'Qual é a conclusão principal deste informe da guilda?',
    optionsEn: [
      'The harbor master hired a courier to pay back the missing taxes.',
      'The guild lost several council members on the road to Ironport.',
      'Because the hired courier did not arrive, the council lacks evidence against the harbor master.',
      'The sealed ledger proved the courier was stealing from the guild.'
    ],
    correctIndex: 2,
    explanationEn: '"The courier (that) the guild hired" is the subject of "never reached", which directly explains why the council has no evidence.',
    explanationPt: 'Com o "that" omitido, "the courier [that] the guild hired" é o sujeito de "never reached"; sem o livro-razão, o conselho ficou sem provas contra o chefe do porto.',
    errorCause: 'pronoun_ref'
  },

  // ===================== B2 (7) =====================
  {
    id: 'nt-19',
    kind: 'sentence_action',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    topic: 'Precisão numérica entre "to" e "by" em experimento',
    contextEn: 'Pause the rollout immediately if error rates rise to 2% or increase by more than 0.8 percentage points above the control group.',
    promptEn: 'If the control group has a 1.0% error rate, when must you pause the rollout?',
    promptPtOptional: 'Se o grupo de controle tem taxa de erro de 1,0%, quando você deve pausar o rollout?',
    optionsEn: [
      'Only after the error rate climbs past 2.8%.',
      'Only if the error rate drops down to 0.8%.',
      'Never, as long as the control group stays at 1.0%.',
      'As soon as the error rate exceeds 1.8%, even before hitting 2.0%.'
    ],
    correctIndex: 3,
    explanationEn: 'Either condition triggers a pause: reaching 2.0% ("to 2%") OR rising more than 0.8 points above 1.0% (over 1.8%).',
    explanationPt: '"Rise to 2%" define um teto absoluto (2%), enquanto "increase by more than 0.8" define variação relativa acima de 1,0% (> 1,8%). Como há "or", passar de 1,8% já aciona a pausa.',
    errorCause: 'detail_attention'
  },
  {
    id: 'nt-20',
    kind: 'sentence_consequence',
    level: 'B2',
    skillId: 'b2-advanced-conditionals',
    topic: 'Terceira condicional em postmortem de incidente',
    contextEn: 'If the monitoring script hadn\'t flagged the spike in failed payments at 2 a.m., we would have lost an entire morning of orders.',
    promptEn: 'What actually happened at 2 a.m. during the incident?',
    promptPtOptional: 'O que de fato aconteceu às 2 da manhã durante o incidente?',
    optionsEn: [
      'The monitoring script failed and the company lost a whole morning of orders.',
      'The script caught the payment problem early, preventing a whole morning of lost orders.',
      'The team shut down the monitoring script to avoid false alarms.',
      'There was no spike in failed payments until later that afternoon.'
    ],
    correctIndex: 1,
    explanationEn: 'A third conditional ("hadn\'t flagged ... would have lost") describes an unreal past; in reality, the script did flag the spike and prevented the loss.',
    explanationPt: 'Na 3ª condicional, a hipótese inverte o fato real: o script detectou o pico às 2h ("flagged"), e justamente por isso a equipe evitou perder toda a manhã de pedidos.',
    errorCause: 'verb_tense'
  },
  {
    id: 'nt-21',
    kind: 'en_definition',
    level: 'B2',
    skillId: 'b2-idioms',
    topic: 'Expressão idiomática "cut someone some slack"',
    contextEn: 'Maya joined the sprint three days ago and inherited a messy codebase—cut her some slack if her first pull request needs a few edits.',
    promptEn: 'What does "cut her some slack" mean in this comment?',
    promptPtOptional: 'O que significa "cut her some slack" neste comentário?',
    optionsEn: [
      'Remove her from the team before the sprint finishes.',
      'Assign her twice as many tickets to test her speed.',
      'Be less strict and more patient with her right now.',
      'Approve her pull requests without reading the code.'
    ],
    correctIndex: 2,
    explanationEn: 'To "cut someone some slack" means to judge them less harshly and allow room for mistakes given the circumstances.',
    explanationPt: '"Cut someone some slack" é uma expressão idiomática para "dar um desconto / pegar mais leve / ter paciência", sem sentido literal de cortar.',
    errorCause: 'idiom'
  },
  {
    id: 'nt-22',
    kind: 'en_definition',
    level: 'B2',
    skillId: 'b2-abstract-vocab',
    topic: 'Vocabulário técnico preciso ("mitigate")',
    contextEn: 'To mitigate latency spikes during peak traffic, the team added regional edge caches ahead of the API gateway.',
    promptEn: 'What does "mitigate" mean in this architecture note?',
    promptPtOptional: 'O que significa "mitigate" nesta nota de arquitetura?',
    optionsEn: [
      'Reduce the severity or impact of a problem.',
      'Measure a metric without changing the system.',
      'Move user accounts to a different database.',
      'Trigger high traffic on purpose to stress-test servers.'
    ],
    correctIndex: 0,
    explanationEn: '"Mitigate" means to make a negative effect less severe or less damaging, even if it is not erased completely.',
    explanationPt: '"Mitigate" significa amenizar, reduzir o impacto ou a gravidade de um problema — distinto de "migrate" (migrar) ou eliminar totalmente.',
    errorCause: 'vocabulary'
  },
  {
    id: 'nt-23',
    kind: 'dialogue_intention',
    level: 'B2',
    skillId: 'b2-reported-speech',
    topic: 'Atribuição e cautela editorial em diálogo investigativo',
    contextEn: 'Reporter: "So the contractor definitely falsified the safety inspection?"\nEditor: "Careful—the whistleblower claims the records were altered, and the lab hasn\'t confirmed the timestamps yet."',
    promptEn: 'Why does the editor push back on the reporter?',
    promptPtOptional: 'Por que o editor corrige a afirmação do repórter?',
    optionsEn: [
      'To say the whistleblower withdrew the complaint completely.',
      'To warn that the accusation is still an unverified claim, not a confirmed fact.',
      'To confirm that the lab already proved the contractor\'s guilt.',
      'To ask the reporter to bury the story to protect the contractor.'
    ],
    correctIndex: 1,
    explanationEn: 'Using "claims" and noting that the lab "hasn\'t confirmed" shows the editor is separating an allegation from verified proof.',
    explanationPt: 'O verbo "claims" (alega) somado à falta de confirmação do laboratório mostra que o editor exige distinguir relato atribuído de fato comprovado.',
    errorCause: 'interpretation'
  },
  {
    id: 'nt-24',
    kind: 'dialogue_intention',
    level: 'B2',
    skillId: 'b2-idioms',
    topic: 'Expressão "wing it" e cautela em reunião',
    contextEn: 'Toby: "I didn\'t build slides for the client demo—I\'ll just wing it."\nPriya: "Wait, their CTO is joining this call. Let\'s at least sketch out three talking points."',
    promptEn: 'What is Toby planning to do, and how does Priya react?',
    promptPtOptional: 'O que Toby planeja fazer e como Priya reage?',
    optionsEn: [
      'Toby plans to cancel the demo, and Priya agrees to reschedule.',
      'Toby plans to fly to the client\'s office, and Priya offers to book the flight.',
      'Toby rehearsed a rigid script, and Priya wants him to sound more casual.',
      'Toby plans to improvise without preparation, and Priya pushes for minimal structure.'
    ],
    correctIndex: 3,
    explanationEn: '"Wing it" means to improvise on the spot; Priya sees the risk with the CTO attending and insists on basic preparation.',
    explanationPt: '"Wing it" significa improvisar na hora sem preparo. Priya lembra que o CTO estará na chamada e propõe estruturar ao menos três pontos.',
    errorCause: 'literal_translation'
  },
  {
    id: 'nt-25',
    kind: 'en_summary',
    level: 'B2',
    skillId: 'b2-critical-reading',
    topic: 'Correlação vs causalidade em análise de produto',
    contextEn: 'Users who enable dark mode spend 40% more time in the app than light-mode users. However, dark mode is buried inside advanced settings, which mostly power users ever open—so forcing dark mode on new sign-ups is unlikely to boost engagement.',
    promptEn: 'Which paraphrase best captures the analyst\'s argument?',
    promptPtOptional: 'Qual paráfrase expressa melhor o argumento do analista?',
    optionsEn: [
      'Enabling dark mode automatically makes every new user spend 40% more time in the app.',
      'Light-mode users dislike advanced settings and should be switched to dark mode immediately.',
      'Dark-mode users are already more engaged power users, so turning it on by default probably won\'t increase usage.',
      'The app should remove dark mode because only power users know where to find it.'
    ],
    correctIndex: 2,
    explanationEn: 'The analyst argues the higher usage reflects who discovers the setting (selection bias), not a causal boost from dark mode itself.',
    explanationPt: 'O texto separa correlação de causalidade: quem ativa o modo escuro já tende a ser usuário avançado, então forçá-lo em novos usuários provavelmente não elevará o engajamento.',
    errorCause: 'inference'
  },

  // ===================== C1 (5) =====================
  {
    id: 'nt-26',
    kind: 'sentence_action',
    level: 'C1',
    skillId: 'c1-inversions',
    topic: 'Condicional formal invertida em documentação de API',
    contextEn: 'Should the webhook signature fail verification, discard the payload immediately and log the source IP rather than retrying the parser.',
    promptEn: 'What must the service do when a webhook signature is invalid?',
    promptPtOptional: 'O que o serviço deve fazer quando a assinatura de um webhook for inválida?',
    optionsEn: [
      'Drop the payload right away and record the sender\'s IP without re-parsing.',
      'Ask the sender whether the payload should be verified a second time.',
      'Re-run the parser twice before deciding whether to log the IP.',
      'Process the payload normally and inspect the IP address afterward.'
    ],
    correctIndex: 0,
    explanationEn: '"Should ... fail" is a formal conditional meaning "If ... fails", not a question. The service must discard, log, and avoid retrying.',
    explanationPt: '"Should the webhook signature fail..." equivale a "If the webhook signature fails..." (inversão condicional formal, não pergunta). A ordem é descartar o payload e registrar o IP sem tentar reprocessar.',
    errorCause: 'grammar'
  },
  {
    id: 'nt-27',
    kind: 'sentence_consequence',
    level: 'C1',
    skillId: 'c1-figurative',
    topic: 'Linguagem figurada ("backfire" e "undermine") em editorial',
    contextEn: 'Aggressive pop-ups designed to squeeze out short-term newsletter sign-ups often backfire, undermining reader trust before the article even loads.',
    promptEn: 'What is the likely outcome of aggressive pop-ups according to this note?',
    promptPtOptional: 'Qual é o resultado provável de pop-ups agressivos segundo esta nota?',
    optionsEn: [
      'They reliably build long-term loyalty by loading articles faster.',
      'They only bother readers who have already finished reading the article.',
      'They trigger backup confirmation emails whenever a user closes the tab.',
      'They end up hurting the publication by weakening readers\' trust early on.'
    ],
    correctIndex: 3,
    explanationEn: '"Backfire" means to produce the opposite of the intended effect, and "undermining" means gradually weakening.',
    explanationPt: '"Backfire" (sair pela culatra) e "undermine" (minar/enfraquecer) mostram que a tática gera efeito oposto, desgastando a confiança do leitor antes mesmo da leitura.',
    errorCause: 'literal_translation'
  },
  {
    id: 'nt-28',
    kind: 'en_definition',
    level: 'C1',
    skillId: 'c1-collocations',
    topic: 'Colocação avançada "on the verge of" em narrativa política',
    contextEn: 'With the harbor blockade tightening and winter supplies running low, the peace treaty is on the verge of collapse.',
    promptEn: 'What does "on the verge of" express in this passage?',
    promptPtOptional: 'O que expressa "on the verge of" neste trecho?',
    optionsEn: [
      'Already resolved and safely restored months ago.',
      'Completely protected against any external pressure.',
      'Very close to happening at any moment.',
      'Slowly recovering after a minor setback.'
    ],
    correctIndex: 2,
    explanationEn: '"On the verge of" means right at the edge of something—about to happen very soon.',
    explanationPt: '"On the verge of" é uma colocação de alto nível que significa "à beira de / prestes a", indicando iminência crítica.',
    errorCause: 'vocabulary'
  },
  {
    id: 'nt-29',
    kind: 'dialogue_intention',
    level: 'C1',
    skillId: 'c1-irony-sarcasm',
    topic: 'Ironia e understatement em diálogo corporativo de série',
    contextEn: 'Hannah: "So how did the board take the news that the launch slipped by four months?"\nOwen: "Let\'s just say they weren\'t exactly thrilled—the CFO called our timeline \'somewhat optimistic.\'"',
    promptEn: 'How did the board and CFO actually react to the delay?',
    promptPtOptional: 'Como o conselho e o CFO realmente reagiram ao atraso?',
    optionsEn: [
      'They were genuinely pleased and praised the team\'s ambition.',
      'They were seriously unhappy, and the CFO viewed the schedule as unrealistic.',
      'They barely noticed the delay and happily approved four extra months.',
      'They canceled the entire product before Owen finished speaking.'
    ],
    correctIndex: 1,
    explanationEn: '"Weren\'t exactly thrilled" and "somewhat optimistic" are sharp understatements masking strong dissatisfaction and skepticism.',
    explanationPt: '"Weren\'t exactly thrilled" (nada satisfeitos) e "somewhat optimistic" (irônico para "irrealista") são exemplos clássicos de understatement que suavizam uma crítica severa.',
    errorCause: 'sarcasm'
  },
  {
    id: 'nt-30',
    kind: 'en_summary',
    level: 'C1',
    skillId: 'c1-technical-academic',
    topic: 'Síntese de trade-offs em RFC de arquitetura de software',
    contextEn: 'Microservices rarely eliminate complexity; they relocate it from in-process function calls to network boundaries, where retries, partial failures, and schema drift become everyday operational costs. Unless independent deployment across multiple teams is already a bottleneck, a modular monolith usually yields faster iteration with far less overhead.',
    promptEn: 'Which statement best synthesizes the author\'s architectural stance?',
    promptPtOptional: 'Qual afirmação sintetiza melhor a posição arquitetural do autor?',
    optionsEn: [
      'Microservices trade code complexity for operational network overhead, so a modular monolith is usually better until team-level deployment bottlenecks appear.',
      'Microservices eliminate network failures and should be adopted from day one by every startup.',
      'Modular monoliths make it impossible for engineering teams to split services in the future.',
      'Schema drift and partial failures only happen when engineers rely on in-process function calls.'
    ],
    correctIndex: 0,
    explanationEn: 'The author argues microservices move complexity onto the network and only pay off once independent multi-team deployment becomes a real bottleneck.',
    explanationPt: 'O autor sustenta que microsserviços apenas transferem a complexidade para a rede; sem gargalo real de deploy independente entre múltiplos times, o monolito modular entrega iteração mais rápida com menos custo operacional.',
    errorCause: 'inference'
  }
];
