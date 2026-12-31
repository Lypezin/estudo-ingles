import { hydrateAssessmentItems, type ReservedAssessmentItem } from './assessmentMonthlyPart1';

// =============================================================================
// FORMULÁRIO B (RETESTE) · MESES 1 A 6 — 48 QUESTÕES INÉDITAS (8 POR MÊS, 2 POR ÁREA)
// =============================================================================
export const ASSESSMENT_FORM_B_MONTHS_1_TO_6: ReservedAssessmentItem[] = hydrateAssessmentItems([
  // -------------------- MÊS 1 · FORM B (A1) --------------------
  [
    'asmt-m1b-1', 'month-1-b', 'Gramática receptiva', 'A1', 'a1-articles', 'Artigos definidos e indefinidos',
    'Instrução de terminal: "Open a new tab, then copy the token from the main window." Qual é a diferença entre "a new tab" e "the token"?',
    [
      '"A new tab" é uma aba antiga específica; "the token" é qualquer código aleatório',
      'Ambas se referem a itens no plural dentro do navegador',
      '"A new tab" é qualquer nova aba; "the token" é um token específico já conhecido',
      '"The token" indica que o código ainda precisa ser inventado pelo usuário'
    ],
    2,
    'O artigo indefinido "a" introduz qualquer unidade não específica ("uma nova aba"), enquanto "the" aponta para um elemento definido no contexto ("o token").',
    'grammar'
  ],
  [
    'asmt-m1b-2', 'month-1-b', 'Gramática receptiva', 'A1', 'a1-plurals', 'Plurais irregulares',
    'Descrição de cenário em RPG: "Three wolves guard the ruins, and two thieves wait near the gate." Quantos inimigos aparecem na cena?',
    [
      'Cinco no total: três lobos e dois ladrões',
      'Dois no total: um lobo e um ladrão',
      'Cinco lobos guardando dois portões',
      'Três ladrões disfarçados de guardas'
    ],
    0,
    '"Wolves" é o plural irregular de "wolf" (lobo) e "thieves" é o plural irregular de "thief" (ladrão); ambos trocam -f por -ves.',
    'grammar'
  ],
  [
    'asmt-m1b-3', 'month-1-b', 'Vocabulário', 'A1', 'a1-to-be', 'Contrações it\'s vs. its',
    'Review de placa de vídeo: "It\'s quiet under heavy load, and its fan stops during idle mode." Qual leitura preserva o sentido exato de "It\'s" e "its"?',
    [
      'Ambas significam "dela" e se referem à ventoinha',
      '"It\'s" indica posse da placa; "its" significa "ela está"',
      'Ambas são contrações de "it has" falando de falhas técnicas',
      '"It\'s" significa "ela é" (silenciosa); "its" indica posse ("a ventoinha dela")'
    ],
    3,
    '"It\'s" com apóstrofo é a contração de "it is" (ou "it has"); "its" sem apóstrofo é o possessivo neutro ("sua ventoinha").',
    'grammar'
  ],
  [
    'asmt-m1b-4', 'month-1-b', 'Vocabulário', 'A1', 'a1-quantities', 'Too vs. Enough',
    'Aviso de instalação: "Your drive does not have enough free space, and the log folder is too large." O que impede a instalação?',
    [
      'O disco tem espaço de sobra e a pasta de logs está vazia',
      'Falta espaço livre suficiente no disco e a pasta de logs está grande demais',
      'A pasta de logs precisa ficar ainda maior para caber no disco',
      'O instalador exige apagar o sistema inteiro antes de abrir'
    ],
    1,
    '"Not enough" = não suficiente; "too + adjetivo" ("too large") = grande demais, acima do limite aceitável.',
    'quantity'
  ],
  [
    'asmt-m1b-5', 'month-1-b', 'Leitura e interpretação', 'A1', 'a1-pronouns', 'Referência pronominal',
    'Mensagem de equipe: "Rafael builds the monthly charts, and Sofia checks them before sending the deck to the client." A que se refere "them"?',
    [
      'Aos gráficos mensais produzidos por Rafael',
      'Aos clientes que recebem a apresentação',
      'A Rafael e Sofia trabalhando juntos',
      'Aos meses anteriores do calendário'
    ],
    0,
    '"Them" é pronome objeto plural que retoma o objeto imediatamente anterior: "the monthly charts" (os gráficos mensais).',
    'pronoun_ref'
  ],
  [
    'asmt-m1b-6', 'month-1-b', 'Leitura e interpretação', 'A1', 'a1-frequency', 'Rotina e frequência',
    'Perfil de jogador: "Bruno usually plays co-op campaigns on weeknights, occasionally tries racing sims, and hardly ever touches battle royales." Qual gênero Bruno quase nunca joga?',
    [
      'Campanhas cooperativas',
      'Simuladores de corrida',
      'Jogos de battle royale',
      'Todos os gêneros durante a semana'
    ],
    2,
    '"Hardly ever" significa quase nunca; "usually" indica hábito frequente e "occasionally" indica de vez em quando.',
    'detail_attention'
  ],
  [
    'asmt-m1b-7', 'month-1-b', 'Jogos e diálogos', 'A1', 'a1-negatives', 'Aviso de mercador em RPG',
    'Placa na loja: "This vendor buys ore and gems, but he doesn\'t accept cursed rings." O que você NÃO consegue vender nesse mercador?',
    [
      'Minérios brutos encontrados em cavernas',
      'Anéis amaldiçoados',
      'Gemas lapidadas do inventário',
      'Qualquer item mágico ou comum'
    ],
    1,
    '"Doesn\'t accept cursed rings" é negação direta no presente: ele recusa anéis amaldiçoados, mas compra minérios ("ore") e gemas ("gems").',
    'negation'
  ],
  [
    'asmt-m1b-8', 'month-1-b', 'Jogos e diálogos', 'A1', 'a1-prepositions', 'Direções em mapa',
    'Diálogo de RPG: "Walk across the stone courtyard and turn left at the fountain. The smithy is right next to the tavern." Onde fica a ferraria (smithy)?',
    [
      'Antes do pátio de pedra, do lado direito',
      'Dentro da fonte no centro da praça',
      'No andar de cima da taverna, à direita',
      'Logo ao lado da taverna, depois de virar à esquerda na fonte'
    ],
    3,
    '"Walk across" = atravessar; "turn left at the fountain" = virar à esquerda na fonte; "right next to" = logo ao lado de.',
    'detail_attention'
  ],

  // -------------------- MÊS 2 · FORM B (A2) --------------------
  [
    'asmt-m2b-1', 'month-2-b', 'Gramática receptiva', 'A2', 'a2-future', 'Won\'t vs. Want',
    'Chamado de suporte: "The desktop client won\'t start after the driver rollback, and I want to export my workspace first." O que a primeira parte relata?',
    [
      'O cliente desktop quer iniciar sozinho após o rollback',
      'O cliente desktop não inicia (recusa-se a abrir) após reverter o driver',
      'O usuário não quer exportar a área de trabalho',
      'O driver impediu o rollback antes de começar'
    ],
    1,
    '"Won\'t" é a contração negativa de "will not" (não vai / recusa-se a), totalmente diferente do verbo "want" (querer).',
    'negation'
  ],
  [
    'asmt-m2b-2', 'month-2-b', 'Gramática receptiva', 'A2', 'a2-irregular-verbs', 'Passado irregular',
    'Log de investigação: "The witness heard footsteps on the roof, hid behind the boiler, and took a blurry photo." Qual sequência de ações realmente ocorreu?',
    [
      'A testemunha subiu ao telhado, ligou a caldeira e apagou a foto',
      'A testemunha correu para fora, encontrou o suspeito e devolveu a câmera',
      'A testemunha vai ouvir passos e planeja tirar uma foto depois',
      'A testemunha ouviu passos no telhado, escondeu-se atrás da caldeira e tirou uma foto borrada'
    ],
    3,
    '"Heard" (hear), "hid" (hide) e "took" (take) são passados irregulares que descrevem ações concluídas em sequência.',
    'verb_tense'
  ],
  [
    'asmt-m2b-3', 'month-2-b', 'Vocabulário', 'A2', 'a2-simple-past', 'Falso cognato: push vs. pull',
    'Diário de código: "Before the demo, Lucas pulled the latest branch from origin and pushed his local fix." O que Lucas fez em sequência?',
    [
      'Baixou/puxou a branch mais recente do remoto e enviou sua correção local',
      'Pulou a branch mais recente e apagou sua correção local',
      'Enviou sua correção primeiro e só depois baixou o código',
      'Puxou o servidor inteiro para o computador e cancelou o envio'
    ],
    0,
    '"Pull" significa puxar/trazer (baixar do remoto) e "push" significa empurrar/enviar — nunca "puxar" por parecença sonora.',
    'false_cognate'
  ],
  [
    'asmt-m2b-4', 'month-2-b', 'Vocabulário', 'A2', 'a2-connectors', 'Falso cognato: realize',
    'Cena de série: "Halfway through the flight, Tessa realized she left her passport scanner at the office." O que "realized" significa aqui?',
    [
      'Realizou / executou uma tarefa burocrática no avião',
      'Organizou o scanner dentro da bagagem de mão',
      'Percebeu / deu-se conta de que tinha deixado o aparelho no escritório',
      'Prometeu comprar um scanner novo ao pousar'
    ],
    2,
    '"Realize" em inglês significa perceber, notar ou dar-se conta de algo — não "realizar uma tarefa" ("carry out / perform").',
    'false_cognate'
  ],
  [
    'asmt-m2b-5', 'month-2-b', 'Leitura e interpretação', 'A2', 'a2-present-continuous', 'Uso do -ING como sujeito',
    'Artigo de engenharia: "Caching heavy SQL reports saves server memory, though clearing stale keys takes careful timing." O que economiza memória do servidor?',
    [
      'Limpar todas as chaves do banco a cada segundo',
      'Desativar os relatórios SQL durante o expediente',
      'Apenas usuários que estão abrindo relatórios neste instante',
      'Fazer cache (armazenamento temporário) de relatórios SQL pesados'
    ],
    3,
    '"Caching heavy SQL reports" usa o verbo com -ing (gerúndio) como substantivo/sujeito da frase ("fazer cache... economiza").',
    'grammar'
  ],
  [
    'asmt-m2b-6', 'month-2-b', 'Leitura e interpretação', 'A2', 'a2-future', 'Iminência com about to',
    'Aviso em transmissão ao vivo: "The studio is about to reveal the expansion trailer, so mute spoilers in chat now." Quando o trailer será mostrado?',
    [
      'Foi exibido na semana passada e já saiu do ar',
      'Está prestes a ser revelado a qualquer segundo',
      'Só será lançado no final do ano que vem',
      'Foi cancelado por causa dos spoilers no chat'
    ],
    1,
    '"Be about to + verbo" indica ação iminente ("estar prestes a"), sem relação com o sentido de "sobre" de "about".',
    'verb_tense'
  ],
  [
    'asmt-m2b-7', 'month-2-b', 'Jogos e diálogos', 'A2', 'a2-wh-questions', 'Perguntas com How come',
    'Diálogo de filme: "How come the backup ferry isn\'t running tonight?" — "A storm damaged the north pier." O que o primeiro personagem perguntou?',
    [
      'Como chegar até o píer norte de carro',
      'Quanto tempo leva a travessia da balsa reserva',
      'Por que / como assim a balsa reserva não está operando hoje à noite',
      'Quantos passageiros cabem na balsa reserva'
    ],
    2,
    '"How come...?" é uma forma idiomática muito frequente em diálogos para perguntar "por quê? / como assim?".',
    'interpretation'
  ],
  [
    'asmt-m2b-8', 'month-2-b', 'Jogos e diálogos', 'A2', 'a2-comparatives', 'Comparativo as...as',
    'Guia de build: "The Obsidian Dagger isn\'t as heavy as the Steel Axe, and it strikes twice as fast." O que o guia afirma sobre a adaga?',
    [
      'Ela é mais leve que o machado de aço e ataca com o dobro da velocidade',
      'Ela tem o mesmo peso do machado, mas causa metade do dano',
      'Ela é duas vezes mais pesada e mais lenta que o machado',
      'Ela só funciona quando equipada junto com o machado de aço'
    ],
    0,
    '"Isn\'t as heavy as" indica menor peso (mais leve) e "twice as fast" significa duas vezes mais rápido.',
    'detail_attention'
  ],

  // -------------------- MÊS 3 · FORM B (A2) --------------------
  [
    'asmt-m3b-1', 'month-3-b', 'Gramática receptiva', 'A2', 'a2-comparatives', 'Proporção the more..., the more...',
    'Mecânica de RPG: "The deeper you descend into the mine, the rarer the ore veins become." Que relação a frase estabelece?',
    [
      'Os veios de minério somem completamente no fundo da mina',
      'A entrada da mina tem os minérios mais raros do mapa',
      'Só é possível minerar depois de sair da caverna',
      'Quanto mais fundo você desce na mina, mais raros ficam os veios de minério'
    ],
    3,
    'A estrutura proporcional "The + comparativo..., the + comparativo..." equivale a "quanto mais..., mais...".',
    'grammar'
  ],
  [
    'asmt-m3b-2', 'month-3-b', 'Gramática receptiva', 'A2', 'a2-basic-modals', 'May vs. Have to',
    'Aviso de benchmark: "The graphics test may flicker briefly, and you have to keep the window focused until it finishes." O que é obrigatório fazer?',
    [
      'Manter a janela em foco até o teste terminar',
      'Fechar a janela assim que a tela piscar',
      'Forçar a tela a piscar manualmente antes de começar',
      'Reiniciar o computador no meio do benchmark'
    ],
    0,
    '"May flicker" indica apenas uma possibilidade ("pode piscar"), enquanto "have to keep" expressa obrigação prática.',
    'condition_exception'
  ],
  [
    'asmt-m3b-3', 'month-3-b', 'Vocabulário', 'A2', 'a2-connectors', 'Falso cognato: intend / support',
    'Post de roadmap: "We intend to support legacy plugins through December before releasing version 4." O que a equipe planeja fazer?',
    [
      'Eles fingem dar suporte aos plugins antigos, mas vão removê-los hoje',
      'Eles não suportam mais os plugins e vão bloquear a versão 4',
      'Eles pretendem manter suporte aos plugins legados até o fim de dezembro',
      'Eles já encerraram os plugins antigos em dezembro do ano passado'
    ],
    2,
    '"Intend to" = pretender/ter a intenção de; "support" em software significa oferecer suporte e compatibilidade.',
    'false_cognate'
  ],
  [
    'asmt-m3b-4', 'month-3-b', 'Vocabulário', 'A2', 'a2-irregular-verbs', 'Falso cognato: library',
    'Recado de mentoria: "I found a solid CSV parser in the standard library, so we saved two days of work." O que significa "library" neste contexto?',
    [
      'Uma livraria técnica que vende manuais de programação',
      'A biblioteca padrão da linguagem, com módulos prontos para uso',
      'Um arquivo de planilha criado para guardar dois dias de logs',
      'Um curso gratuito sobre leitura de arquivos CSV'
    ],
    1,
    '"Library" significa biblioteca (de empréstimo ou de código reutilizável); livraria comercial é "bookstore".',
    'false_cognate'
  ],
  [
    'asmt-m3b-5', 'month-3-b', 'Leitura e interpretação', 'A2', 'a2-connectors', 'Prazo com within',
    'E-mail de loja digital: "You can request a refund within fourteen days of purchase if your playtime is under two hours." Quem tem direito ao pedido de reembolso?',
    [
      'Quem pede reembolso depois de quinze dias da compra',
      'Quem solicita em até catorze dias da compra e jogou menos de duas horas',
      'Qualquer comprador, mesmo com mais de dez horas de jogo',
      'Apenas quem comprou o jogo há mais de dois meses sem instalar'
    ],
    1,
    '"Within fourteen days" significa dentro do prazo de até 14 dias; "under two hours" impõe o limite inferior a duas horas jogadas.',
    'detail_attention'
  ],
  [
    'asmt-m3b-6', 'month-3-b', 'Leitura e interpretação', 'A2', 'a2-superlatives', 'Superlativo e contraste',
    'Resumo de teste: "Of all three laptops we benchmarked, Model C had the shortest battery life, yet it ran compiling jobs faster than the others." Qual é o ponto forte do Model C?',
    [
      'A bateria mais longa entre os três notebooks',
      'O menor preço de varejo no teste',
      'A tela mais brilhante para assistir a séries',
      'A maior velocidade ao executar tarefas de compilação'
    ],
    3,
    '"The shortest battery life" é o ponto fraco (bateria mais curta), mas "ran compiling jobs faster than the others" destaca a compilação mais rápida.',
    'interpretation'
  ],
  [
    'asmt-m3b-7', 'month-3-b', 'Jogos e diálogos', 'A2', 'a2-wh-questions', 'Perguntas com How far',
    'Chat de equipe em co-op: "How far is the extraction point from the bunker?" — "About two hundred meters past the radar tower." O que o primeiro jogador perguntou?',
    [
      'Qual é a distância do ponto de extração até o bunker',
      'Quanto tempo falta para a torre de radar cair',
      'Com que frequência o helicóptero passa pelo bunker',
      'Quantos jogadores ainda estão vivos no ponto de extração'
    ],
    0,
    '"How far...?" pergunta distância ("a que distância fica"), diferindo de "how long" (duração) e "how often" (frequência).',
    'interpretation'
  ],
  [
    'asmt-m3b-8', 'month-3-b', 'Jogos e diálogos', 'A2', 'a2-basic-modals', 'Fala coloquial: gotta / gonna',
    'Legenda de série policial: "We\'ve gotta wrap up this interview — the prosecutor\'s gonna be here in five minutes." O que o detetive está dizendo?',
    [
      'Eles precisam começar a entrevista quando o promotor chegar',
      'O promotor já saiu há cinco minutos sem ouvir a testemunha',
      'Eles têm que encerrar a entrevista logo porque o promotor vai chegar em cinco minutos',
      'Eles podem continuar conversando por mais cinco horas'
    ],
    2,
    '"Gotta" = have got to (ter que); "wrap up" = encerrar/concluir; "gonna" = going to (vai chegar).',
    'idiom'
  ],

  // -------------------- MÊS 4 · FORM B (B1) --------------------
  [
    'asmt-m4b-1', 'month-4-b', 'Gramática receptiva', 'B1', 'b1-present-perfect', 'Already, yet e still',
    'Painel de release: "QA has already verified the login fix, yet the billing patch still hasn\'t passed staging." Qual é o status atual dos dois ajustes?',
    [
      'O ajuste de login já foi verificado, mas o patch de cobrança ainda não passou em staging',
      'Ambos os ajustes já foram publicados em produção sem pendências',
      'Nenhum dos dois ajustes foi testado pelo time de QA até o momento',
      'O patch de cobrança já passou, enquanto o ajuste de login falhou'
    ],
    0,
    '"Already" indica ação já concluída; "still hasn\'t" reforça que algo esperado ainda não aconteceu até agora.',
    'verb_tense'
  ],
  [
    'asmt-m4b-2', 'month-4-b', 'Gramática receptiva', 'B1', 'b1-modals', 'Had better vs. Would rather',
    'Diálogo de escritório: "You\'d better commit your branch before the power test; I\'d rather not recover lost work tonight." O que as duas contrações "\'d" representam?',
    [
      'Ambas representam "would" descrevendo hábitos antigos no passado',
      '"You\'d better" é um convite opcional; "I\'d rather not" é uma ordem formal',
      '"You\'d better" é um alerta firme ("é melhor você..."); "I\'d rather not" expressa preferência ("prefiro não...")',
      'Ambas indicam ações que já foram concluídas ontem à noite'
    ],
    2,
    '"\'d better" (had better) dá um alerta urgente com risco de consequência; "\'d rather" (would rather) indica preferência.',
    'grammar'
  ],
  [
    'asmt-m4b-3', 'month-4-b', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verb: figure out',
    'Post de fórum técnico: "It took three hours of log tracing, but we finally figured out why memory spiked at midnight." O que a equipe conseguiu fazer?',
    [
      'Aumentou o limite de memória do servidor para meia-noite',
      'Descobriu / decifrou a causa do pico de memória à meia-noite',
      'Apagou três horas de logs antigos para liberar espaço',
      'Desistiu de investigar o pico após três horas de tentativa'
    ],
    1,
    '"Figure out" = descobrir, compreender ou desvendar a solução/causa de um problema após análise.',
    'phrasal_verb'
  ],
  [
    'asmt-m4b-4', 'month-4-b', 'Vocabulário', 'B1', 'b1-contrast-connectors', 'Though no fim da frase',
    'Comentário sobre série: "The pilot episode drags a bit during the courtroom scene. The lead detective is magnetic, though." Qual é a função de "though" no final?',
    [
      'Confirmar que o detetive também tornou o episódio cansativo',
      'Indicar que a cena do tribunal aconteceu no último episódio',
      'Concluir que o crítico decidiu abandonar a série',
      'Introduzir uma ressalva positiva ("porém / no entanto") que equilibra a crítica anterior'
    ],
    3,
    'No fim da frase, "though" funciona como "porém / contudo", muito comum em diálogos de séries e críticas informais.',
    'interpretation'
  ],
  [
    'asmt-m4b-5', 'month-4-b', 'Leitura e interpretação', 'B1', 'b1-past-continuous', 'Ações simultâneas no passado',
    'Relato de incidente: "The data analyst was exporting the quarterly CSV while an automated script was rotating the database credentials." O que aconteceu nessa cena?',
    [
      'O script só rodou horas depois que a exportação foi salva',
      'O analista parou de exportar para trocar as credenciais manualmente',
      'A exportação do CSV e a rotação automática de credenciais ocorriam ao mesmo tempo',
      'Nenhuma das duas tarefas chegou a ser iniciada'
    ],
    2,
    'Dois verbos no Past Continuous ligados por "while" ("was exporting ... while ... was rotating") retratam ações simultâneas em andamento.',
    'verb_tense'
  ],
  [
    'asmt-m4b-6', 'month-4-b', 'Leitura e interpretação', 'B1', 'b1-conditionals', 'In case (prevenção)',
    'Guia de deploy: "Keep a snapshot of the previous schema in case the rollback script stalls." Quando o snapshot deve ser guardado?',
    [
      'Antes, por precaução, para o caso de o script de rollback travar',
      'Somente depois que o script de rollback já tiver travado',
      'Apenas se o banco de dados for apagado permanentemente',
      'Nunca, porque o script de rollback já cria cópias sozinho'
    ],
    0,
    '"In case" indica medida preventiva tomada antecipadamente ("para o caso de"), diferindo de uma reação condicional com "if".',
    'condition_exception'
  ],
  [
    'asmt-m4b-7', 'month-4-b', 'Jogos e diálogos', 'B1', 'b1-phrasal-verbs', 'Phrasal verb: run out of',
    'Fala de companheiro em survival: "Don\'t sprint through the marsh — we\'ll run out of bandages before reaching the outpost." Qual risco ele aponta?',
    [
      'Correr rápido demais fará o grupo passar direto pelo posto',
      'As bandagens vão molhar e ficar pesadas na mochila',
      'Eles vão encontrar bandagens extras no meio do pântano',
      'Eles vão ficar sem bandagens antes de alcançar o posto avançado'
    ],
    3,
    '"Run out of X" significa esgotar o estoque / ficar sem X.',
    'phrasal_verb'
  ],
  [
    'asmt-m4b-8', 'month-4-b', 'Jogos e diálogos', 'B1', 'b1-cause-effect', 'Sequência com as soon as',
    'Objetivo de missão stealth: "Disable the floodlights as soon as the patrol crosses the bridge, not before." Quando você deve desativar os holofotes?',
    [
      'Antes de a patrulha chegar perto da ponte',
      'Assim que a patrulha terminar de atravessar a ponte',
      'Somente depois que a patrulha acionar o alarme',
      'Em qualquer momento antes da troca de turno'
    ],
    1,
    '"As soon as" marca gatilho imediato após o evento citado ("assim que atravessar"), reforçado por "not before".',
    'detail_attention'
  ],

  // -------------------- MÊS 5 · FORM B (B1) --------------------
  [
    'asmt-m5b-1', 'month-5-b', 'Gramática receptiva', 'B1', 'b1-relative-clauses', 'Oração relativa sem "that"',
    'Release note: "The shader preset the community voted for last month ships in today\'s hotfix." O que está sendo entregue no hotfix de hoje?',
    [
      'Uma nova enquete comunitária agendada para o mês que vem',
      'A remoção de todos os presets criados pela comunidade',
      'A votação sobre qual hotfix será instalado primeiro',
      'O preset de shader que a comunidade escolheu por votação no mês passado'
    ],
    3,
    'O pronome relativo "that/which" foi omitido após "The shader preset" ("the preset [that] the community voted for"), e o verbo principal é "ships".',
    'grammar'
  ],
  [
    'asmt-m5b-2', 'month-5-b', 'Gramática receptiva', 'B1', 'b1-passive-voice', 'Voz passiva contínua',
    'Status de infraestrutura: "Two European nodes are currently being upgraded, so matchmaking queues may feel longer." O que está acontecendo nos dois nós europeus?',
    [
      'Foram desativados definitivamente na semana passada',
      'Estão passando por atualização neste exato momento',
      'Já concluíram a atualização e reduziram as filas',
      'Vão atualizar automaticamente os servidores das Américas'
    ],
    1,
    '"Are currently being upgraded" é voz passiva no Present Continuous ("estão sendo atualizados agora").',
    'verb_tense'
  ],
  [
    'asmt-m5b-3', 'month-5-b', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verb: turn out',
    'Crítica de filme: "The quiet archivist everyone ignored in act one turns out to be the mastermind behind the heist." O que acontece na trama?',
    [
      'O arquivista discreto acaba se revelando o mentor por trás do assalto',
      'O arquivista desliga as luzes do arquivo durante o primeiro ato',
      'Todos suspeitavam do arquivista desde o começo, mas ele era inocente',
      'O arquivista recusa o convite para participar do assalto'
    ],
    0,
    '"Turn out to be" significa acabar se revelando / mostrar-se ser, muitas vezes contrariando a primeira impressão.',
    'phrasal_verb'
  ],
  [
    'asmt-m5b-4', 'month-5-b', 'Vocabulário', 'B1', 'b1-cause-effect', 'Prior to',
    'Checklist de migração: "Export all environment secrets prior to wiping the legacy container." Quando os segredos de ambiente devem ser exportados?',
    [
      'Logo depois de apagar o contêiner antigo',
      'Apenas se o contêiner novo recusar a inicialização',
      'Antes de apagar o contêiner legado',
      'No lugar de configurar novas variáveis de ambiente'
    ],
    2,
    '"Prior to + -ing / substantivo" é equivalente formal de "before" (antes de), muito frequente em documentação técnica.',
    'vocabulary'
  ],
  [
    'asmt-m5b-5', 'month-5-b', 'Leitura e interpretação', 'B1', 'b1-conditionals', 'Concessão com even if',
    'Política de licença: "Your local project files remain readable even if your cloud subscription expires." O que acontece se a assinatura na nuvem expirar?',
    [
      'Os arquivos locais são criptografados e travados até a renovação',
      'Os arquivos salvos localmente continuam acessíveis para leitura',
      'Os projetos só permanecem abertos se o usuário pagar multa',
      'Todos os arquivos locais são movidos para a nuvem automaticamente'
    ],
    1,
    '"Even if" significa "mesmo que / ainda que", indicando que o resultado ("remain readable") se mantém apesar da condição.',
    'condition_exception'
  ],
  [
    'asmt-m5b-6', 'month-5-b', 'Leitura e interpretação', 'B1', 'b1-present-perfect', 'Present Perfect e impacto atual',
    'Artigo de análise de dados: "Compressing telemetry payloads has cut monthly bandwidth bills by nearly forty percent without losing precision." Qual é o impacto medido até hoje?',
    [
      'A compressão reduziu a precisão dos dados em quarenta por cento',
      'O custo mensal de banda aumentou quase quarenta por cento',
      'A equipe ainda estuda se vale a pena comprimir os pacotes no futuro',
      'Os gastos mensais com banda caíram quase quarenta por cento mantendo a precisão'
    ],
    3,
    '"Has cut ... by nearly forty percent" usa Present Perfect para destacar um ganho consolidado com efeito direto no presente.',
    'interpretation'
  ],
  [
    'asmt-m5b-7', 'month-5-b', 'Jogos e diálogos', 'B1', 'b1-phrasal-verbs', 'Phrasal verb: pull off',
    'Comentário de speedrun: "Nobody believed she could pull off that triple wall-jump on a live stage, yet she nailed it on attempt one." O que significa "pull off"?',
    [
      'Conseguir executar com sucesso algo difícil ou arriscado',
      'Desistir de uma manobra no meio da apresentação ao vivo',
      'Desconectar o controle antes do primeiro salto',
      'Copiar a estratégia de outro competidor após falhar'
    ],
    0,
    '"Pull off (something difficult)" significa conseguir realizar algo complexo com êxito; "nailed it" reforça a execução perfeita.',
    'idiom'
  ],
  [
    'asmt-m5b-8', 'month-5-b', 'Jogos e diálogos', 'B1', 'b1-modals', 'Dedução negativa com can\'t be',
    'Diálogo de RPG de mistério: "That can\'t be the real guild seal — the emblem is missing the third star." O que o personagem conclui?',
    [
      'Ele não tem permissão para tocar no selo da guilda',
      'O selo é verdadeiro, apenas está desgastado pelo tempo',
      'É impossível que aquele seja o selo verdadeiro, pois falta a terceira estrela',
      'Ele prefere trocar o selo por outro com duas estrelas'
    ],
    2,
    '"Can\'t be" expressa dedução lógica de impossibilidade no presente ("não pode ser / é impossível que seja"), baseada na pista visual.',
    'interpretation'
  ],

  // -------------------- MÊS 6 · FORM B (B1) --------------------
  [
    'asmt-m6b-1', 'month-6-b', 'Gramática receptiva', 'B1', 'b1-passive-voice', 'Passiva com modal',
    'Regra de contas: "Once linked to a studio profile, achievement badges cannot be transferred to another account." O que vale depois de vincular o perfil?',
    [
      'Os emblemas são transferidos automaticamente para outra conta',
      'O jogador pode mover emblemas uma única vez por trimestre',
      'Os emblemas de conquista não podem ser transferidos para outra conta',
      'O perfil do estúdio apaga todos os emblemas antigos'
    ],
    2,
    '"Cannot be transferred" (modal negativo + be + particípio) forma voz passiva indicando impossibilidade ou bloqueio definitivo.',
    'grammar'
  ],
  [
    'asmt-m6b-2', 'month-6-b', 'Gramática receptiva', 'B1', 'b1-cause-effect', 'Ordem cronológica com by the time',
    'Relato de incidente: "By the time the alert reached the on-call engineer, the fallback replica was already serving traffic." O que aconteceu primeiro?',
    [
      'A réplica de contingência começou a atender o tráfego antes de o alerta chegar ao engenheiro',
      'O engenheiro de plantão ativou a réplica manualmente após receber o alerta',
      'O tráfego ficou parado até o engenheiro desligar o alerta',
      'O alerta impediu a réplica de contingência de entrar no ar'
    ],
    0,
    '"By the time X, Y was already..." indica que Y já estava em execução antes de o marco X acontecer.',
    'verb_tense'
  ],
  [
    'asmt-m6b-3', 'month-6-b', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verb: end up',
    'Anedota de dev: "We only meant to tweak the search bar padding, yet we ended up refactoring the whole header component." O que aconteceu no fim?',
    [
      'Eles terminaram o ajuste em cinco minutos e fecharam o ticket',
      'Eles desistiram de mexer na barra de busca e mantiveram o cabeçalho intacto',
      'O cabeçalho parou de funcionar e foi excluído do repositório',
      'Apesar da intenção inicial simples, eles acabaram refatorando o componente inteiro do cabeçalho'
    ],
    3,
    '"End up + -ing" descreve um desfecho não planejado ("acabar fazendo X").',
    'phrasal_verb'
  ],
  [
    'asmt-m6b-4', 'month-6-b', 'Vocabulário', 'B1', 'b1-contrast-connectors', 'Falso cognato: eventually',
    'Resenha de RPG: "The crafting menu feels overwhelming at first, but every shortcut eventually becomes second nature." O que "eventually" significa aqui?',
    [
      'Eventualmente / por acaso, apenas em raras partidas',
      'Com o tempo / por fim, após algum período de prática',
      'Imediatamente no primeiro minuto do tutorial',
      'Nunca, pois o menu continua confuso até o fim do jogo'
    ],
    1,
    '"Eventually" é falso cognato clássico: significa "com o tempo / finalmente / no fim das contas", e não "de vez em quando" ("occasionally").',
    'false_cognate'
  ],
  [
    'asmt-m6b-5', 'month-6-b', 'Leitura e interpretação', 'B1', 'b1-relative-clauses', 'Oração relativa explicativa',
    'Relatório de produto: "The onboarding wizard, which previously forced users to connect three external calendars, now lets newcomers test sample data first." O que mudou no assistente de onboarding?',
    [
      'Ele passou a exigir três calendários externos para exibir dados de exemplo',
      'Ele foi removido porque os usuários não tinham calendários externos',
      'Ele continua obrigando a conexão de três calendários antes de qualquer teste',
      'Antes exigia conectar três calendários; agora permite testar dados de exemplo primeiro'
    ],
    3,
    'A oração entre vírgulas ("which previously forced...") descreve o comportamento anterior, contrastado por "now lets...".',
    'detail_attention'
  ],
  [
    'asmt-m6b-6', 'month-6-b', 'Leitura e interpretação', 'B1', 'b1-contrast-connectors', 'Concessão com while',
    'Nota de engenharia: "While single-threaded scripts are easier to debug, batching requests asynchronously cuts report generation from twelve minutes to ninety seconds." Qual argumento central o autor apresenta?',
    [
      'Scripts de thread única são sempre mais rápidos para gerar relatórios',
      'Requisições assíncronas eliminam completamente a necessidade de depuração',
      'Apesar de scripts simples facilitarem o debug, o processamento assíncrono em lote reduz drasticamente o tempo dos relatórios',
      'O tempo de geração subiu para doze minutos depois do processamento em lote'
    ],
    2,
    '"While..." reconhece a vantagem dos scripts simples para então destacar o ganho expressivo de velocidade do processamento assíncrono.',
    'interpretation'
  ],
  [
    'asmt-m6b-7', 'month-6-b', 'Jogos e diálogos', 'B1', 'b1-conditionals', 'Condicional com as long as',
    'Descrição de passiva em RPG: "Arcane Conduit doubles mana regeneration as long as you remain outside melee range." Em qual condição o bônus permanece ativo?',
    [
      'Apenas enquanto você ataca o inimigo corpo a corpo',
      'Desde que você se mantenha fora do alcance corpo a corpo',
      'Somente depois que sua mana chegar a zero',
      'Por um tempo fixo de dois segundos após entrar no combate próximo'
    ],
    1,
    '"As long as" = contanto que / desde que; "outside melee range" = fora do alcance de ataque corpo a corpo.',
    'condition_exception'
  ],
  [
    'asmt-m6b-8', 'month-6-b', 'Jogos e diálogos', 'B1', 'b1-modals', 'Dedução presente com must be',
    'Cena de série: "The studio lights are still on at two in the morning — the editors must be rushing to finish the final cut." O que o personagem está concluindo?',
    [
      'Os editores provavelmente estão correndo para terminar o corte final, a julgar pelas luzes acesas',
      'Os editores foram obrigados por contrato a desligar as luzes às duas da manhã',
      'O corte final já foi concluído ontem e o estúdio está vazio',
      'Alguém esqueceu de pagar a conta de energia do estúdio'
    ],
    0,
    '"Must be + -ing" expressa dedução lógica forte no presente ("devem estar correndo"), apoiada na evidência das luzes acesas.',
    'interpretation'
  ]
]);
