import type { SubtitleScene } from '../readerLibrary';

export const EXTRA_SUBTITLE_SCENES: SubtitleScene[] = [
  // ===================== A1 (3 cenas · 95–105 WPM) =====================
  {
    id: 'scene-v4-1',
    title: 'Check-in at the Seaside Hotel',
    genre: 'Viagens',
    level: 'A1',
    recommendedWpm: 95,
    lines: [
      { en: 'Good afternoon! I would like to check in, please.', pt: 'Boa tarde! Eu gostaria de fazer o check-in, por favor.', note: 'check in = registrar entrada em hotel ou aeroporto' },
      { en: 'Welcome! May I see your passport and booking number?', pt: 'Bem-vindo! Posso ver seu passaporte e número da reserva?' },
      { en: 'Here they are. My reservation is under Lucas Silva.', pt: 'Aqui estão. Minha reserva está no nome de Lucas Silva.' },
      { en: 'Thank you. Please fill out this short card with your phone number.', pt: 'Obrigado. Por favor, preencha este cartão curto com seu telefone.', note: 'fill out = preencher (formulário ou ficha)' },
      { en: 'Sure! Is breakfast included in the room price?', pt: 'Claro! O café da manhã está incluído no preço do quarto?' },
      { en: 'Yes, we serve breakfast from seven to ten on the first floor.', pt: 'Sim, servimos café da manhã das sete às dez no primeiro andar.' },
      { en: 'Great. Can I drop off my backpack before going to the beach?', pt: 'Ótimo. Posso deixar minha mochila antes de ir à praia?', note: 'drop off = deixar algo ou alguém em um local' }
    ],
    questions: [
      {
        p: 'O que o recepcionista pede para Lucas preencher no cartão?',
        o: ['O número de telefone dele', 'O endereço do trabalho', 'O horário do voo de volta'],
        a: 0,
        e: '"Please fill out this short card with your phone number."'
      },
      {
        p: 'Em qual horário o hotel serve café da manhã?',
        o: ['Das seis às nove', 'Das sete às dez', 'Das oito às onze'],
        a: 1,
        e: '"we serve breakfast from seven to ten on the first floor."'
      }
    ]
  },
  {
    id: 'scene-v4-2',
    title: 'Wrong Pizza Order',
    genre: 'Comédia',
    level: 'A1',
    recommendedWpm: 100,
    lines: [
      { en: 'Hey! I just came back to pick up our cheese pizza.', pt: 'Ei! Acabei de voltar para buscar nossa pizza de queijo.', note: 'pick up = buscar / retirar (encomenda ou pessoa)' },
      { en: 'Wait a second — why does this box smell like fish?', pt: 'Espera um segundo — por que esta caixa tem cheiro de peixe?' },
      { en: 'Hold on, let me open the lid and look inside.', pt: 'Segura aí, deixa eu abrir a tampa e olhar dentro.', note: 'hold on = espere um instante' },
      { en: 'Oh no! That is pineapple and tuna, not four cheese!', pt: 'Ah, não! Isso é abacaxi com atum, não quatro queijos!' },
      { en: 'They probably mixed up our bag with table twelve.', pt: 'Eles provavelmente confundiram nossa sacola com a da mesa doze.', note: 'mix up = confundir / trocar por engano' },
      { en: 'Do not worry, the shop is only two blocks away.', pt: 'Não se preocupe, a pizzaria fica a só dois quarteirões daqui.' },
      { en: 'Good — run fast before I get too hungry and eat the tuna!', pt: 'Ótimo — corra rápido antes que eu fique com muita fome e coma o atum!' }
    ],
    questions: [
      {
        p: 'Qual pizza veio por engano dentro da caixa?',
        o: ['Calabresa com cebola', 'Quatro queijos', 'Abacaxi com atum'],
        a: 2,
        e: '"That is pineapple and tuna, not four cheese!"'
      },
      {
        p: 'O que provavelmente aconteceu na pizzaria?',
        o: ['Confundiram a sacola deles com a da mesa doze', 'O forno quebrou', 'Acabou o queijo'],
        a: 0,
        e: '"They probably mixed up our bag with table twelve."'
      }
    ]
  },
  {
    id: 'scene-v4-3',
    title: 'Quick Morning Standup',
    genre: 'Reunião Técnica / Daily Standup',
    level: 'A1',
    recommendedWpm: 105,
    lines: [
      { en: 'Morning, team! Let us start our quick five-minute update.', pt: 'Bom dia, equipe! Vamos começar nossa atualização rápida de cinco minutos.' },
      { en: 'Yesterday I worked on the login button and fixed two small bugs.', pt: 'Ontem eu trabalhei no botão de login e corrigi dois bugs pequenos.', note: 'work on = trabalhar em / dedicar-se a uma tarefa' },
      { en: 'Nice job! What is your plan for today?', pt: 'Bom trabalho! Qual é o seu plano para hoje?' },
      { en: 'Today I want to wrap up the dark mode colors before lunch.', pt: 'Hoje eu quero concluir as cores do modo escuro antes do almoço.', note: 'wrap up = finalizar / encerrar uma tarefa' },
      { en: 'Are you blocked on anything right now?', pt: 'Você está travado em alguma coisa agora?' },
      { en: 'Not yet, though I still need the new icons from the design folder.', pt: 'Ainda não, porém ainda preciso dos ícones novos da pasta de design.' },
      { en: 'Sure — reach out to Clara after this call, and she will share the link.', pt: 'Claro — fale com a Clara depois desta chamada, e ela vai compartilhar o link.', note: 'reach out = entrar em contato com alguém' }
    ],
    questions: [
      {
        p: 'O que o desenvolvedor quer terminar antes do almoço hoje?',
        o: ['O botão de login', 'As cores do modo escuro', 'A instalação do servidor'],
        a: 1,
        e: '"Today I want to wrap up the dark mode colors before lunch."'
      },
      {
        p: 'De que ele ainda precisa e com quem deve falar?',
        o: ['Precisa dos ícones novos e deve entrar em contato com a Clara', 'Precisa de um monitor novo e deve falar com o gerente', 'Não precisa de nada hoje'],
        a: 0,
        e: '"I still need the new icons... reach out to Clara after this call".'
      }
    ]
  },

  // ===================== A2 (3 cenas · 115–125 WPM) =====================
  {
    id: 'scene-v4-4',
    title: 'Bargaining at the Bazaar',
    genre: 'Fantasia',
    level: 'A2',
    recommendedWpm: 115,
    lines: [
      { en: 'Step closer, traveler! This fire cloak keeps you warm in the frozen peaks.', pt: 'Chegue mais perto, viajante! Esta capa de fogo mantém você aquecido nos picos congelados.' },
      { en: 'Three hundred gold? Come on, do not try to rip me off!', pt: 'Trezentas moedas de ouro? Qual é, não tente me passar a perna!', note: 'rip someone off = cobrar caro demais / passar a perna' },
      { en: 'Hey, dragon thread is hard to find these days!', pt: 'Ei, fio de dragão é difícil de encontrar hoje em dia!' },
      { en: 'Look, I have to deal with frost giants tonight, and my budget is tight.', pt: 'Olha, eu tenho que lidar com gigantes de gelo hoje à noite, e meu orçamento está apertado.', note: 'deal with = lidar com / enfrentar' },
      { en: 'Fair point. Tell you what: two hundred and twenty, final price.', pt: 'Ponto justo. Vou te dizer uma coisa: duzentas e vinte, preço final.' },
      { en: 'Make it two hundred, and throw in two warming potions as well.', pt: 'Faça por duzentas, e inclua duas poções de aquecimento de brinde também.', note: 'throw in = incluir de brinde no negócio' },
      { en: 'Deal! You drive a tough bargain for a rookie adventurer.', pt: 'Fechado! Você negocia duro para um aventureiro novato.' }
    ],
    questions: [
      {
        p: 'Qual foi o preço inicial pedido pelo mercador pela capa?',
        o: ['Duzentas moedas de ouro', 'Duzentas e vinte moedas de ouro', 'Trezentas moedas de ouro'],
        a: 2,
        e: '"Three hundred gold? Come on, do not try to rip me off!"'
      },
      {
        p: 'O que o viajante conseguiu incluir de brinde ("throw in") no acordo final?',
        o: ['Uma espada de gelo', 'Duas poções de aquecimento', 'Um mapa dos picos'],
        a: 1,
        e: '"Make it two hundred, and throw in two warming potions as well."'
      }
    ]
  },
  {
    id: 'scene-v4-5',
    title: 'The Missing Train Ticket',
    genre: 'Viagens',
    level: 'A2',
    recommendedWpm: 120,
    lines: [
      { en: 'Wait — stop walking! I cannot find my train ticket anywhere!', pt: 'Espera — pare de andar! Não consigo achar minha passagem de trem em lugar nenhum!' },
      { en: 'Calm down and check your jacket pockets slowly.', pt: 'Acalme-se e confira os bolsos da sua jaqueta devagar.', note: 'calm down = acalmar-se' },
      { en: 'I already looked for it in my wallet and my backpack.', pt: 'Eu já procurei na minha carteira e na minha mochila.', note: 'look for = procurar' },
      { en: 'Did you leave it on the coffee counter when we bought water?', pt: 'Você deixou no balcão do café quando compramos água?' },
      { en: 'Maybe... wait, our platform closes in eight minutes!', pt: 'Talvez... espera, nossa plataforma fecha em oito minutos!' },
      { en: 'Hold on — what is that white paper sticking out of your book?', pt: 'Segura aí — o que é aquele papel branco saindo do seu livro?' },
      { en: 'Oh! Thank goodness it turned up — I used it as a bookmark!', pt: 'Ah! Ainda bem que apareceu — eu usei como marcador de página!', note: 'turn up = aparecer / ser encontrado inesperadamente' }
    ],
    questions: [
      {
        p: 'Onde a passagem de trem estava o tempo todo?',
        o: ['Dentro do livro, sendo usada como marcador de página', 'No balcão da cafeteria', 'No bolso da mochila'],
        a: 0,
        e: '"what is that white paper sticking out of your book? ... I used it as a bookmark!"'
      },
      {
        p: 'Quanto tempo faltava para a plataforma fechar?',
        o: ['Quinze minutos', 'Três minutos', 'Oito minutos'],
        a: 2,
        e: '"our platform closes in eight minutes!"'
      }
    ]
  },
  {
    id: 'scene-v4-6',
    title: "Choosing Tonight's Movie",
    genre: 'Discussão Informal',
    level: 'A2',
    recommendedWpm: 125,
    lines: [
      { en: 'It is Friday night! What do you feel like watching?', pt: 'É sexta à noite! O que você está a fim de assistir?' },
      { en: 'Honestly, I am really into that new space mystery series.', pt: 'Sinceramente, estou bem empolgado com aquela nova série de mistério espacial.', note: 'be into something = gostar muito / curtir algo' },
      { en: 'Wait — is it super long? I do not want to stay up past midnight.', pt: 'Espera — é super longa? Eu não quero ficar acordado depois da meia-noite.', note: 'stay up = ficar acordado até tarde' },
      { en: 'Each episode is only forty minutes, so we can watch just one.', pt: 'Cada episódio tem só quarenta minutos, então podemos ver só um.' },
      { en: 'All right, I will give it a shot if we turn on English subtitles.', pt: 'Tudo bem, eu vou dar uma chance se ligarmos as legendas em inglês.', note: 'give it a shot = tentar / dar uma chance' },
      { en: 'Deal! Grab the popcorn while I dim the living room lights.', pt: 'Fechado! Pegue a pipoca enquanto eu abaixo as luzes da sala.' },
      { en: 'Just promise you will not spoil the ending if you read reviews online!', pt: 'Só prometa que não vai dar spoiler do final se leu resenhas online!' }
    ],
    questions: [
      {
        p: 'Qual condição a segunda pessoa coloca para dar uma chance à série?',
        o: ['Assistir a três episódios seguidos', 'Ligar as legendas em inglês', 'Assistir somente no sábado'],
        a: 1,
        e: '"I will give it a shot if we turn on English subtitles."'
      },
      {
        p: 'Por que ela não queria algo longo demais?',
        o: ['Porque não quer ficar acordada depois da meia-noite', 'Porque não gosta de ficção científica', 'Porque a internet cai às 23h'],
        a: 0,
        e: '"I do not want to stay up past midnight."'
      }
    ]
  },

  // ===================== B1 (4 cenas · 135–150 WPM) =====================
  {
    id: 'scene-v4-7',
    title: 'Sprint Blocker on Production',
    genre: 'Reunião Técnica / Daily Standup',
    level: 'B1',
    recommendedWpm: 135,
    lines: [
      { en: "Quick heads-up everyone — checkout errors jumped right after last night's deploy.", pt: 'Aviso rápido, pessoal — os erros de checkout dispararam logo após o deploy de ontem à noite.' },
      { en: 'Did we narrow down whether the bug is in the frontend or the payment worker?', pt: 'Conseguimos restringir se o bug está no frontend ou no worker de pagamento?', note: 'narrow down = afunilar / isolar a causa' },
      { en: 'Logs point straight to the worker. One timeout change broke retry handling.', pt: 'Os logs apontam direto para o worker. Uma mudança de timeout quebrou o tratamento de retentativas.' },
      { en: 'Okay, let us roll back release 4.8 immediately so customers are not stuck.', pt: 'Certo, vamos reverter a versão 4.8 imediatamente para os clientes não ficarem travados.', note: 'roll back = reverter para versão anterior' },
      { en: 'Already on it. Should I spin up a staging mirror to reproduce the timeout safely?', pt: 'Já estou nisso. Devo subir um espelho de homologação para reproduzir o timeout com segurança?', note: 'spin up = inicializar / subir rapidamente um ambiente ou servidor' },
      { en: 'Yes, please. Keep the incident channel updated every fifteen minutes.', pt: 'Sim, por favor. Mantenha o canal de incidentes atualizado a cada quinze minutos.' },
      { en: 'Got it. Once production stabilizes, I will follow up with a short root-cause note.', pt: 'Entendido. Assim que produção estabilizar, eu retorno com uma nota curta de causa raiz.', note: 'follow up = dar retorno / acompanhar depois' },
      { en: 'Thanks for jumping on this so fast — let us keep the rest of the sprint light today.', pt: 'Obrigado por agirem tão rápido nisso — vamos manter o resto do sprint leve hoje.' }
    ],
    questions: [
      {
        p: 'Qual foi a causa apontada pelos logs para os erros de checkout?',
        o: ['Um botão quebrado no frontend', 'Falta de espaço no banco de imagens', 'Uma alteração de timeout no worker de pagamento que quebrou as retentativas'],
        a: 2,
        e: '"Logs point straight to the worker. One timeout change broke retry handling."'
      },
      {
        p: 'Qual ação imediata a equipe decide tomar para proteger os clientes?',
        o: ['Reverter imediatamente a versão 4.8 (roll back)', 'Desligar a loja até segunda-feira', 'Ignorar os logs por uma hora'],
        a: 0,
        e: '"let us roll back release 4.8 immediately so customers are not stuck."'
      }
    ]
  },
  {
    id: 'scene-v4-8',
    title: 'Signal Under the Ice',
    genre: 'Ficção Científica',
    level: 'B1',
    recommendedWpm: 140,
    lines: [
      { en: 'Hold everything — the sonar just picked up a metallic echo beneath the shelf.', pt: 'Pare tudo — o sonar acabou de captar um eco metálico sob a camada de gelo.', note: 'pick up = captar (sinal, áudio ou padrão)' },
      { en: 'Impossible. There is nothing down there except four hundred meters of frozen ocean.', pt: 'Impossível. Não há nada lá embaixo exceto quatrocentos metros de oceano congelado.' },
      { en: 'Look at the rhythm: three short pulses, pause, three short pulses. That is not natural.', pt: 'Olhe o ritmo: três pulsos curtos, pausa, três pulsos curtos. Isso não é natural.' },
      { en: 'Wait — should we shut down the drill before the vibrations damage whatever is down there?', pt: 'Espera — devemos desligar a broca antes que as vibrações danifiquem o que quer que esteja lá embaixo?', note: 'shut down = desligar completamente (máquina ou sistema)' },
      { en: 'Already cut the power. Also pack an extra beacon in case the storm hits early.', pt: 'Já cortei a energia. Também leve um transmissor extra caso a tempestade chegue cedo.', note: 'in case = por precaução, caso...' },
      { en: 'Our oxygen tanks are down to forty percent — we should head back before dark.', pt: 'Nossos tanques de oxigênio caíram para quarenta por cento — devemos voltar antes de escurecer.', note: 'head back = voltar / retornar ao ponto de origem' },
      { en: 'Agreed. Mark the coordinates first; the science team will not believe this until they hear the tape.', pt: 'Combinado. Marque as coordenadas primeiro; a equipe científica não vai acreditar até ouvir a gravação.' }
    ],
    questions: [
      {
        p: 'Por que o primeiro personagem concluiu que o sinal sob o gelo não era natural?',
        o: ['Porque repetia um padrão rítmico de três pulsos curtos, pausa e três pulsos curtos', 'Porque o gelo derreteu de repente', 'Porque o rádio tocou música'],
        a: 0,
        e: '"three short pulses, pause, three short pulses. That is not natural."'
      },
      {
        p: 'Por que eles decidem voltar para a base antes de escurecer?',
        o: ['Porque a broca quebrou', 'Porque os tanques de oxigênio caíram para 40%', 'Porque o sonar parou de funcionar'],
        a: 1,
        e: '"Our oxygen tanks are down to forty percent — we should head back before dark."'
      }
    ]
  },
  {
    id: 'scene-v4-9',
    title: 'Alibi at the Cafe',
    genre: 'Investigação',
    level: 'B1',
    recommendedWpm: 145,
    lines: [
      { en: 'Thank you for coming back, Marcus. Something in your statement does not add up.', pt: 'Obrigado por voltar, Marcus. Algo no seu depoimento não bate.', note: 'add up = fazer sentido / bater (em contas ou histórias)' },
      { en: 'I told you everything I remember — I was having espresso at Rosa Cafe until nine.', pt: 'Eu contei tudo que lembro — estava tomando espresso no Café Rosa até as nove.' },
      { en: 'Right. Let me point out one small detail: Rosa Cafe closes at eight on Sundays.', pt: 'Certo. Deixe-me apontar um pequeno detalhe: o Café Rosa fecha às oito aos domingos.', note: 'point out = apontar / chamar atenção para um detalhe' },
      { en: 'Oh... I meant the bakery next door! I always mix up those two corners.', pt: 'Ah... eu quis dizer a padaria ao lado! Eu sempre confundo aquelas duas esquinas.' },
      { en: 'Interesting. You also left out the phone call you made from the alley at 8:20.', pt: 'Interessante. Você também omitiu a ligação que fez do beco às 8h20.', note: 'leave out = omitir / deixar de fora' },
      { en: 'Wait — how do you even know about that call? It was personal!', pt: 'Espera — como você sequer sabe dessa ligação? Era pessoal!' },
      { en: 'Because we looked into the tower records this morning, and the number belongs to the missing driver.', pt: 'Porque investigamos os registros das antenas hoje cedo, e o número pertence ao motorista desaparecido.', note: 'look into = investigar / apurar' },
      { en: 'Okay, okay — turn off the recorder and I will tell you where he parked the van.', pt: 'Tá bom, tá bom — desligue o gravador e eu conto onde ele estacionou a van.' }
    ],
    questions: [
      {
        p: 'Por que o álibi de Marcus sobre o Café Rosa não batia?',
        o: ['Porque ele não gosta de café', 'Porque o Café Rosa fecha às oito aos domingos', 'Porque o café estava em reforma'],
        a: 1,
        e: '"Rosa Cafe closes at eight on Sundays."'
      },
      {
        p: 'Para quem pertencia o número da ligação que Marcus omitiu?',
        o: ['Para a dona da padaria', 'Para o advogado dele', 'Para o motorista desaparecido'],
        a: 2,
        e: '"the number belongs to the missing driver."'
      }
    ]
  },
  {
    id: 'scene-v4-10',
    title: 'Renegotiating the Freelance Scope',
    genre: 'Negociação',
    level: 'B1',
    recommendedWpm: 150,
    lines: [
      { en: 'Thanks for jumping on a call. We loved the dashboard prototype, and we want two extra modules.', pt: 'Obrigado por entrar na chamada. Adoramos o protótipo do painel, e queremos dois módulos extras.' },
      { en: 'I am glad you liked it! Just to be clear, those modules were not in the original contract.', pt: 'Fico feliz que tenham gostado! Só para ficar claro, esses módulos não estavam no contrato original.' },
      { en: 'True, though we were hoping to squeeze them in before Friday without changing the fee.', pt: 'Verdade, porém estávamos esperando encaixá-los antes de sexta sem mudar o valor.' },
      { en: 'I have to push back on that deadline — rushing both modules would hurt quality.', pt: 'Preciso contestar esse prazo — correr com ambos os módulos prejudicaria a qualidade.', note: 'push back on = resistir / contestar educadamente' },
      { en: 'Fair enough. How can we meet halfway so our investors still see progress on Friday?', pt: 'Justo. Como podemos chegar a um meio-termo para os investidores ainda verem progresso na sexta?', note: 'meet halfway = chegar a um meio-termo / ceder dos dois lados' },
      { en: 'Let us spell out phase two separately: I ship module one by Friday and module two next Wednesday.', pt: 'Vamos detalhar a fase dois separadamente: eu entrego o módulo um até sexta e o dois na quarta que vem.', note: 'spell out = especificar claramente em detalhes' },
      { en: 'If we add twenty percent to the budget for phase two, are you on board?', pt: 'Se adicionarmos vinte por cento ao orçamento para a fase dois, você topa?', note: 'be on board = concordar / estar dentro do plano' }
    ],
    questions: [
      {
        p: 'Por que o freelancer contestou ("push back on") o pedido inicial do cliente?',
        o: ['Porque não sabia fazer os módulos extras', 'Porque correr com ambos os módulos extras até sexta prejudicaria a qualidade e não estava no contrato', 'Porque queria cancelar o projeto'],
        a: 1,
        e: '"those modules were not in the original contract... rushing both modules would hurt quality."'
      },
      {
        p: 'Qual meio-termo foi proposto no final?',
        o: ['Entregar o módulo 1 até sexta, o módulo 2 na quarta seguinte e adicionar 20% ao orçamento', 'Fazer tudo de graça até domingo', 'Adiar o projeto por dois meses'],
        a: 0,
        e: '"I ship module one by Friday and module two next Wednesday... add twenty percent to the budget".'
      }
    ]
  },

  // ===================== B2 (3 cenas · 160–170 WPM) =====================
  {
    id: 'scene-v4-11',
    title: 'No Signal in the Cabin',
    genre: 'Suspense',
    level: 'B2',
    recommendedWpm: 160,
    lines: [
      { en: 'Great — zero bars on both phones, and the landline cable outside was cut clean.', pt: 'Ótimo — zero sinal nos dois celulares, e o cabo do telefone fixo lá fora foi cortado limpo.' },
      { en: 'Do not freak out yet. Maybe a falling branch tore the wire during the gale.', pt: 'Não surte ainda. Talvez um galho caindo tenha rompido o fio durante a ventania.', note: 'freak out = entrar em pânico / surtar' },
      { en: 'A branch does not leave neat scissor marks two feet off the ground, Leo.', pt: 'Um galho não deixa marcas retas de tesoura a sessenta centímetros do chão, Leo.' },
      { en: 'Okay, message received. Help me lock down the back porch shutters right now.', pt: 'Certo, recado entendido. Me ajude a trancar as venezianas da varanda dos fundos agora mesmo.', note: 'lock down = trancar / selar completamente' },
      { en: 'If someone tries to break in through the basement hatch, we will hear the iron latch.', pt: 'Se alguém tentar invadir pela escotilha do porão, vamos ouvir a tranca de ferro.', note: 'break in = arrombar / invadir' },
      { en: 'Wait — did headlights just sweep across the pine trees by the gate?', pt: 'Espera — faróis acabaram de passar pelos pinheiros perto do portão?' },
      { en: 'Kill the kitchen lamp and sit tight. Do not make a sound until they pass.', pt: 'Apague a luz da cozinha e fique quieto aguardando. Não faça um som até eles passarem.', note: 'sit tight = aguardar firme sem agir precipitadamente' },
      { en: 'They stopped right by the mailbox... hold on, that is the park ranger truck!', pt: 'Eles pararam bem perto da caixa de correio... espera aí, é a caminhonete do guarda florestal!' }
    ],
    questions: [
      {
        p: 'Por que o primeiro personagem descartou a hipótese de um galho ter rompido o cabo do telefone?',
        o: ['Porque não havia árvores por perto', 'Porque o cabo tinha marcas retas de tesoura perto do chão', 'Porque não estava ventando'],
        a: 1,
        e: '"A branch does not leave neat scissor marks two feet off the ground".'
      },
      {
        p: 'Quem acabou aparecendo de caminhonete perto da caixa de correio?',
        o: ['O guarda florestal ("the park ranger truck")', 'O vizinho da cabana', 'A polícia da cidade'],
        a: 0,
        e: '"that is the park ranger truck!"'
      }
    ]
  },
  {
    id: 'scene-v4-12',
    title: 'The Guild Truce',
    genre: 'Fantasia',
    level: 'B2',
    recommendedWpm: 165,
    lines: [
      { en: 'Sheathe your blades, both of you. Neutral ground means no bloodshed inside this hall.', pt: 'Embainhem as lâminas, vocês dois. Terreno neutro significa sem derramamento de sangue neste salão.' },
      { en: 'Tell that to the Iron Wolves — they refused to back down at the river crossing.', pt: 'Diga isso aos Lobos de Ferro — eles se recusaram a recuar na travessia do rio.', note: 'back down = recuar / desistir de um confronto' },
      { en: 'Only because your scouts failed to call off the ambush after the bell rang!', pt: 'Só porque seus batedores não cancelaram a emboscada depois que o sino tocou!', note: 'call off = cancelar / suspender' },
      { en: 'Enough! With the northern fleet approaching, the entire port is at stake tonight.', pt: 'Chega! Com a frota do norte se aproximando, o porto inteiro está em jogo hoje à noite.', note: 'at stake = em jogo / em risco' },
      { en: 'Why should we share our powder reserves? How do we know you will not double-cross us at dawn?', pt: 'Por que deveríamos dividir nossas reservas de pólvora? Como saber que vocês não vão nos trair ao amanhecer?', note: 'double-cross = trair alguém após fazer um acordo' },
      { en: 'Because if the sea wall falls, neither guild will have a warehouse left to fight over.', pt: 'Porque se o paredão do mar cair, nenhuma das duas guildas terá um armazém sequer pelo qual brigar.' },
      { en: 'Fine. A truce until the fleet retreats — after that, we settle our debt properly.', pt: 'Tudo bem. Uma trégua até a frota recuar — depois disso, acertamos nossa dívida direito.' }
    ],
    questions: [
      {
        p: 'Por que as duas guildas rivais aceitam fazer uma trégua temporária?',
        o: ['Porque a frota do norte está chegando e ambas perderão tudo se o paredão do mar cair', 'Porque o rei proibiu armas no porto', 'Porque ficaram sem espadas'],
        a: 0,
        e: '"With the northern fleet approaching... if the sea wall falls, neither guild will have a warehouse left to fight over."'
      },
      {
        p: 'Qual medo um dos líderes expressa com a expressão "double-cross us"?',
        o: ['Ficar sem pólvora na metade da batalha', 'Errar a travessia do rio', 'Ser traído pelos rivais ao amanhecer depois de dividir os recursos'],
        a: 2,
        e: '"double-cross" = trair alguém com quem você fechou um acordo.'
      }
    ]
  },
  {
    id: 'scene-v4-13',
    title: 'Office Microwave Mystery',
    genre: 'Comédia',
    level: 'B2',
    recommendedWpm: 170,
    lines: [
      { en: 'Okay, somebody reheated garlic curry for six minutes without a lid, and the kitchen looks like a crime scene.', pt: 'Certo, alguém esquentou curry com alho por seis minutos sem tampa, e a cozinha parece uma cena de crime.' },
      { en: 'Relax, maybe you are blowing this slightly out of proportion — it is just sauce.', pt: 'Relaxa, talvez você esteja exagerando um pouco nisso — é só molho.', note: "blow out of proportion = exagerar / fazer tempestade em copo d'água" },
      { en: 'There is orange sauce on the ceiling, Dave! Somebody needs to own up to this.', pt: 'Tem molho laranja no teto, Dave! Alguém precisa assumir a culpa por isso.', note: 'own up to = assumir a responsabilidade / confessar' },
      { en: 'Wait — why is everyone staring at me? I brought a cold sandwich today!', pt: 'Espera — por que está todo mundo olhando para mim? Eu trouxe um sanduíche frio hoje!' },
      { en: 'Because last month you got away with burning popcorn and blaming the interns.', pt: 'Porque mês passado você escapou impune de queimar pipoca e culpar os estagiários.', note: 'get away with = sair impune de algo errado' },
      { en: "Hold on — look at the manager's shirt cuff. Is that bright orange curry?", pt: 'Segura aí — olhe o punho da camisa do gerente. Aquilo é curry laranja vibrante?' },
      { en: 'Huh. Suddenly I think we should just wipe it down and let it slide before the bonus review.', pt: 'Hmm. De repente acho que devemos só limpar e deixar pra lá antes da avaliação de bônus.', note: 'let it slide = deixar passar / relevar sem punir' }
    ],
    questions: [
      {
        p: 'Por que todos desconfiaram inicialmente de Dave?',
        o: ['Porque ele estava comendo curry na mesa', 'Porque no mês passado ele escapou impune após queimar pipoca e culpar os estagiários', 'Porque ele estava limpando o micro-ondas'],
        a: 1,
        e: '"last month you got away with burning popcorn and blaming the interns."'
      },
      {
        p: 'Por que decidiram "let it slide" (deixar pra lá) no final da cena?',
        o: ['Porque viram molho laranja na camisa do gerente logo antes da avaliação de bônus', 'Porque a faxineira já tinha limpado', 'Porque Dave admitiu a culpa'],
        a: 0,
        e: '"look at the manager\'s shirt cuff. Is that bright orange curry? ... let it slide before the bonus review."'
      }
    ]
  },

  // ===================== C1 (3 cenas · 180–185 WPM) =====================
  {
    id: 'scene-v4-14',
    title: 'Rainy Afternoon in Edinburgh',
    genre: 'Série Britânica',
    level: 'C1',
    recommendedWpm: 180,
    lines: [
      { en: 'Blimey, this drizzle came out of nowhere — I am soaked through to my socks.', pt: 'Caramba, essa garoa veio do nada — estou encharcado até as meias.' },
      { en: 'Stop faffing around with that broken umbrella and duck into the bookshop.', pt: 'Pare de perder tempo enrolando com esse guarda-chuva quebrado e entre na livraria.', note: 'faff around = perder tempo / enrolar com besteira (UK)' },
      { en: 'Easy for you to say; you actually remembered a proper waterproof coat.', pt: 'Fácil pra você falar; você realmente lembrou de trazer um casaco impermeável de verdade.' },
      { en: "Still, I am dead chuffed we managed to snag tickets for tonight's theatre preview.", pt: 'Mesmo assim, estou super feliz que conseguimos garantir ingressos para a pré-estreia de teatro hoje.', note: 'chuffed = muito feliz / satisfeito (UK) · snag = conseguir pegar' },
      { en: 'Wait — did you seriously book front-row seats? Are you taking the mickey?', pt: 'Espera — você realmente reservou assentos na primeira fila? Está tirando onda comigo?', note: 'take the mickey = tirar sarro / brincar com alguém (UK)' },
      { en: 'Not at all! The box office had two returns, so the whole evening is sorted.', pt: 'De jeito nenhum! A bilheteria teve duas devoluções, então a noite inteira está resolvida.', note: 'sorted = resolvido / tudo certo (UK)' },
      { en: 'Brilliant. Let us grab two flat whites next door while the skies clear up.', pt: 'Brilhante. Vamos pegar dois cafés ao lado enquanto o céu abre.' },
      { en: 'Now you are talking — nothing cures Scottish rain like caffeine and dry shoes.', pt: 'Agora sim você falou bonito — nada cura chuva escocesa como cafeína e sapatos secos.' }
    ],
    questions: [
      {
        p: 'Como eles conseguiram ingressos na primeira fila para a pré-estreia?',
        o: ['Compraram com um ano de antecedência', 'A bilheteria teve duas devoluções ("two returns")', 'Um ator amigo deles deu de presente'],
        a: 1,
        e: '"The box office had two returns, so the whole evening is sorted."'
      },
      {
        p: 'O que significam as expressões britânicas "faffing around" e "dead chuffed"?',
        o: ['Correr depressa e ficar chateado', 'Falar alto e ficar entediado', 'Perder tempo enrolando e estar super feliz/satisfeito'],
        a: 2,
        e: 'Expressões típicas de séries britânicas: "faff around" = enrolar; "chuffed" = muito satisfeito.'
      }
    ]
  },
  {
    id: 'scene-v4-15',
    title: 'Hostile Acquisition Meeting',
    genre: 'Negociação',
    level: 'C1',
    recommendedWpm: 185,
    lines: [
      { en: 'Let us dispense with pleasantries: your valuation assumes growth numbers you have not hit yet.', pt: 'Vamos dispensar formalidades: o seu valuation presume números de crescimento que vocês ainda não atingiram.' },
      { en: 'And your opening bid conveniently ignores our patent portfolio — you drive a hard bargain, Elena.', pt: 'E a sua proposta inicial convenientemente ignora nosso portfólio de patentes — você negocia pesado, Elena.', note: 'drive a hard bargain = negociar duro / fazer jogo difícil' },
      { en: 'Look, I am not here to play hardball for sport, yet my board will not overpay for projections.', pt: 'Olha, não estou aqui para jogar pesado por esporte, porém meu conselho não vai pagar a mais por projeções.', note: 'play hardball = jogar pesado / agir de forma implacável' },
      { en: 'Then we may be at an impasse. We have two rival funds waiting for our call tomorrow.', pt: 'Então podemos estar num impasse. Temos dois fundos rivais esperando nossa ligação amanhã.' },
      { en: 'If you are bluffing, that is bold. Still, suppose we sweeten the deal with an earn-out tied to Q4 revenue?', pt: 'Se você está blefando, é ousado. Ainda assim, suponha que adoçemos o acordo com um bônus atrelado à receita do 4º trimestre?', note: 'sweeten the deal = melhorar a oferta para torná-la mais atraente' },
      { en: 'That depends entirely on whether our engineering team retains autonomy over the roadmap.', pt: 'Isso depende inteiramente de nossa equipe de engenharia manter autonomia sobre o roadmap.' },
      { en: 'Give us forty-eight hours to draft the clause; otherwise we are both free to walk away cleanly.', pt: 'Dê-nos quarenta e oito horas para redigir a cláusula; caso contrário, ambos estamos livres para desistir sem desgaste.', note: 'walk away = desistir / sair de uma negociação' },
      { en: 'Agreed. Send the redlines by Thursday noon, and keep the champagne on ice until ink hits paper.', pt: 'Combinado. Envie as revisões até quinta ao meio-dia, e deixe o champanhe no gelo até assinarmos.' }
    ],
    questions: [
      {
        p: 'Como Elena propõe destravar o impasse ("sweeten the deal")?',
        o: ['Dobrando o valor à vista na hora', 'Oferecendo um bônus (earn-out) vinculado à receita do 4º trimestre', 'Retirando todas as patentes do acordo'],
        a: 1,
        e: '"suppose we sweeten the deal with an earn-out tied to Q4 revenue?"'
      },
      {
        p: 'Qual condição o outro lado exige para aceitar a proposta?',
        o: ['Manter autonomia da equipe de engenharia sobre o roadmap', 'Fechar o contrato em duas horas', 'Demitir o conselho atual'],
        a: 0,
        e: '"depends entirely on whether our engineering team retains autonomy over the roadmap."'
      }
    ]
  },
  {
    id: 'scene-v4-16',
    title: 'Postmortem After the Outage',
    genre: 'Reunião Técnica / Daily Standup',
    level: 'C1',
    recommendedWpm: 185,
    lines: [
      { en: 'Before we dive into timelines, remember this review is blameless — we are fixing systems, not people.', pt: 'Antes de mergulharmos na linha do tempo, lembrem que esta revisão não busca culpados — estamos corrigindo sistemas, não pessoas.' },
      { en: 'Appreciate that. Still, I want to take ownership of the migration script that stalled the primary queue.', pt: 'Agradeço por isso. Ainda assim, quero assumir a responsabilidade pelo script de migração que travou a fila principal.', note: 'take ownership = assumir total responsabilidade por algo' },
      { en: 'Fair, yet we should not paper over the bigger flaw: why did our canary checks miss the memory leak?', pt: 'Justo, porém não devemos encobrir a falha maior: por que nossas checagens canário não detectaram o vazamento de memória?', note: 'paper over = encobrir / maquiar um problema estrutural' },
      { en: 'It essentially boils down to synthetic traffic — staging never simulates concurrent bulk imports.', pt: 'Isso basicamente se resume ao tráfego sintético — homologação nunca simula importações em massa simultâneas.', note: 'boil down to = resumir-se a / reduzir-se ao ponto essencial' },
      { en: 'Right. Had we capped batch sizes at the API layer, latency would have degraded gracefully instead of crashing.', pt: 'Certo. Se tivéssemos limitado o tamanho dos lotes na camada de API, a latência teria degradado de forma controlada em vez de cair.' },
      { en: 'Agreed. Let us iron out automated load tests this sprint and add circuit breakers around background jobs.', pt: 'Combinado. Vamos aparar as arestas dos testes de carga automatizados neste sprint e adicionar disjuntores nos jobs em segundo plano.', note: 'iron out = resolver detalhes pendentes / aparar arestas' },
      { en: 'Who is driving the runbook update so on-call engineers are not flying blind next time?', pt: 'Quem vai conduzir a atualização do runbook para os engenheiros de plantão não agirem no escuro da próxima vez?' },
      { en: 'I have got it — draft will be ready for review by tomorrow afternoon, complete with rollback commands.', pt: 'Eu cuido disso — o rascunho estará pronto para revisão amanhã à tarde, completo com os comandos de rollback.' }
    ],
    questions: [
      {
        p: 'Segundo a discussão, a que se resume ("boils down to") o motivo de os testes canário não pegarem o vazamento?',
        o: ['Ao tráfego sintético em homologação, que nunca simula importações em massa simultâneas', 'À falta de permissão no banco de dados', 'A um erro de digitação no runbook'],
        a: 0,
        e: '"It essentially boils down to synthetic traffic — staging never simulates concurrent bulk imports."'
      },
      {
        p: 'O que teria acontecido se tivessem limitado o tamanho dos lotes na camada de API?',
        o: ['O sistema teria apagado a fila', 'Os testes de carga seriam dispensados', 'A latência teria degradado de forma controlada em vez de derrubar o serviço'],
        a: 2,
        e: '"Had we capped batch sizes at the API layer, latency would have degraded gracefully instead of crashing."'
      }
    ]
  }
];
