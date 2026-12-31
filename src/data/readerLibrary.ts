import { EXTRA_SUBTITLE_SCENES } from './subtitles/extraScenes';

export interface SampleText {
  id: string;
  title: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  category: 'Artigo' | 'Jogo / Lore' | 'Legenda de Filme';
  content: string;
}

export const SAMPLE_READINGS: SampleText[] = [
  {
    id: 'sample-a1',
    title: 'My Evening Routine and PC Games',
    level: 'A1',
    category: 'Artigo',
    content: `My name is Lucas and I live in Brazil. I work from Monday to Friday, and I usually get home at six in the evening. After dinner, I turn on my computer to study English for one hour.

I do not want to speak in class. I want to read articles, play video games, and watch movies with English subtitles. On Saturdays, I play RPGs with my friends. Sometimes the story is fast, so I pause and read the quest again. Every week I learn new words, and the menus are not scary anymore.`
  },
  {
    id: 'sample-a1-game',
    title: 'Quest Log: First Town Mission',
    level: 'A1',
    category: 'Jogo / Lore',
    content: `Welcome to Greenhill Village. Your map is open in the corner of the screen, and your bag holds one small sword and two red potions. Talk to the baker near the fountain to start your first quest.

He needs five apples from the south garden before sunset. Walk down the stone road and collect the apples from the ground. Do not enter the dark cave today because the monsters inside are too strong. Bring the apples back to earn fifty gold coins and a wooden shield.`
  },
  {
    id: 'sample-a2',
    title: 'Why I Switched My Games to English',
    level: 'A2',
    category: 'Artigo',
    content: `Last month, I decided to change the language of my favorite RPG to English. At first, I was a little nervous because the menus looked unfamiliar. Most players usually play in their native language, and I used to do the same. However, I wanted to learn faster without feeling like I was studying all day.

During the first week, I kept a dictionary next to me, though I tried not to pause on every single word. When a merchant asked me to collect five herbs before sunset, I checked the key details: the action, the target, the quantity, and the deadline. Little by little, common words like shield, health, quest, and reward became automatic. Playing felt fun again, and my reading speed started to grow.`
  },
  {
    id: 'sample-a2-game',
    title: 'Beginner Guide: Surviving Your First Night',
    level: 'A2',
    category: 'Jogo / Lore',
    content: `When you start a new survival game, your first ten minutes matter a lot. Before sunset, gather enough wood and stone to build a basic shelter. Do not wander far from the camp until you craft a torch.

Most enemies appear only after dark, though wild boars can attack during the day if you get too close. Remember to check your stamina bar before sprinting across the river. You do not have to fight every creature you meet — running back to the campfire is often the smartest choice.`
  },
  {
    id: 'sample-game-b1',
    title: 'Patch 2.4 Notes — Frostfall Chronicles',
    level: 'B1',
    category: 'Jogo / Lore',
    content: `Welcome back, travelers! Patch 2.4 has finally been released, and it addresses several balance issues reported by the community since October.

First, bow damage has been increased by 15%, while heavy axes now consume slightly less stamina per swing. In addition, frost traps will no longer trigger on allied companions. Players who have already completed Chapter Three can now access the northern shrine, unless they chose to destroy the ancient bridge earlier in the story.

Warning: legacy save files from version 1.8 or earlier are no longer compatible. Please back up your folder prior to updating, otherwise your custom keybinds might reset.`
  },
  {
    id: 'sample-lore-b1',
    title: 'Codex Entry: The Lighthouse Keeper',
    level: 'B1',
    category: 'Jogo / Lore',
    content: `For forty years, Jonas kept the iron lantern burning above the cliffs of Red Harbor. Sailors who passed through the fog knew that as long as the amber beam swept across the water, the rocks beneath were easy to avoid.

On the night of November twelfth, however, the light went out before midnight. When local fishermen climbed the stone stairs at dawn, they found the watch room empty. A cup of tea still sat on the desk, and the logbook lay open to a single unfinished sentence: "Someone is knocking at the sea gate."`
  },
  {
    id: 'sample-movie-b2',
    title: 'Scene: The Midnight Train',
    level: 'B2',
    category: 'Legenda de Filme',
    content: `MARA: Wait — you're telling me we missed the last train? Oh, fantastic. Just my luck.
ELIAS: Cut me some slack, Mara! The bridge was blocked, so we ended up taking the long road. I dunno what else I could've done.
MARA: You should've checked the traffic app before we left! Now we're stuck out here in the rain.
ELIAS: Fair enough. Look, there's a diner right across the street. Since we're already soaked, we might as well grab some coffee and figure out a backup plan.
MARA: [sighs] Fine. Though if we don't make it to the hearing by nine, we're gonna have to wing it — and you know how much the director hates surprises.`
  },
  {
    id: 'sample-tech-b2',
    title: 'How Frame Pacing Shapes How Smooth a Game Feels',
    level: 'B2',
    category: 'Artigo',
    content: `Most players look straight at frames per second when judging performance, yet a high average number rarely tells the whole story. A title running at a steady 60 FPS often feels far smoother than one jumping erratically between 70 and 110 FPS.

The difference comes down to frame pacing — how evenly each image arrives on screen. When one frame takes twice as long to render as the previous one, your eyes notice an abrupt stutter, even if the counter still looks impressive. Locking the frame rate slightly below your hardware's ceiling therefore yields a much more consistent experience in the long run.`
  },
  {
    id: 'sample-c1',
    title: 'Why Great Subtitles Feel Invisible',
    level: 'C1',
    category: 'Artigo',
    content: `Most viewers take subtitles for granted until a clumsy line pulls them out of a scene. Yet crafting compelling captions is far more subtle than simply typing every spoken syllable. Because human eyes comfortably process roughly 150 to 180 words per minute while still following visual cues, translators must condense rapid banter without undermining the speaker's tone or subtext.

Consider sarcasm: a literal rendering might convey the surface meaning while completely missing the sting underneath. Likewise, idioms rarely survive word-for-word translation. A seasoned subtitle editor therefore aims for rhythm rather than perfection — trimming filler words so the audience retains the emotional punch of the original performance, even if a minor detail is left behind.`
  },
  {
    id: 'sample-c1-rpg',
    title: 'Why Unreliable Narrators Make Better Games',
    level: 'C1',
    category: 'Jogo / Lore',
    content: `In conventional storytelling, players assume that a journal entry or voice-over states objective truth. Rarely do designers challenge that contract; yet when a narrative deliberately distorts memory or bias, every mundane clue suddenly carries double weight.

Rather than spelling out a twist in a dramatic cutscene, an unreliable narrator lets doubt accumulate gradually. A discrepancy between what an NPC insists happened and what the ruins visibly show forces the player to read between the lines. Had the script delivered straightforward exposition instead, the revelation would have felt routine — whereas uncovering the deception yourself makes the world linger long after the credits roll.`
  }
];

export interface SubtitleLine {
  en: string;
  pt: string;
  note?: string;
}

export interface SubtitleScene {
  id: string;
  title: string;
  genre: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  recommendedWpm: number;
  lines: SubtitleLine[];
  questions: {
    p: string;
    o: string[];
    a: number;
    e: string;
  }[];
}

export const SUBTITLE_SCENES: SubtitleScene[] = [
  // ===================== A1 (3 cenas · 90–105 WPM) =====================
  {
    id: 'sub-a1-1',
    title: 'First Day at the Shop',
    genre: 'Cotidiano',
    level: 'A1',
    recommendedWpm: 95,
    lines: [
      { en: 'Good morning! Welcome to the shop.', pt: 'Bom dia! Bem-vindo à loja.' },
      { en: 'My name is Sam, and I work here every day.', pt: 'Meu nome é Sam, e eu trabalho aqui todo dia.' },
      { en: 'We usually open at eight and close at six.', pt: 'Nós geralmente abrimos às oito e fechamos às seis.', note: 'usually = geralmente (não é sempre)' },
      { en: 'Most customers buy coffee in the morning.', pt: 'A maioria dos clientes compra café de manhã.', note: 'most = a maioria' },
      { en: 'However, today is quiet because it is raining.', pt: 'Porém, hoje está calmo porque está chovendo.', note: 'however = porém · because = motivo' },
      { en: 'Here are your key and your blue jacket.', pt: 'Aqui estão sua chave e sua jaqueta azul.' },
      { en: 'Do you have any questions before we start?', pt: 'Você tem alguma pergunta antes de começarmos?' },
      { en: "Great! Let's turn on the lights and open the door.", pt: 'Ótimo! Vamos acender as luzes e abrir a porta.', note: 'turn on = ligar / acender' }
    ],
    questions: [
      { p: 'Por que a loja está tranquila hoje?', o: ['Porque está chovendo', 'Porque está fechada', 'Porque acabou o café'], a: 0, e: '"today is quiet because it is raining".' },
      { p: 'Que horas a loja geralmente abre?', o: ['Às seis', 'Às oito', 'Ao meio-dia'], a: 1, e: '"We usually open at eight and close at six."' }
    ]
  },
  {
    id: 'sub-a1-2',
    title: 'Setting Up the New PC',
    genre: 'Tecnologia / Casa',
    level: 'A1',
    recommendedWpm: 100,
    lines: [
      { en: 'Look! My new computer arrived this morning.', pt: 'Olha! Meu computador novo chegou esta manhã.' },
      { en: 'I bought it because my old laptop was too slow.', pt: 'Eu comprei porque meu notebook antigo era lento demais.', note: 'bought = passado de buy' },
      { en: 'I need a fast machine to play modern games.', pt: 'Preciso de uma máquina rápida para jogar jogos modernos.', note: 'to play = finalidade' },
      { en: 'First, plug the monitor cable into the back.', pt: 'Primeiro, conecte o cabo do monitor atrás.' },
      { en: 'Wait — do not press the power button yet.', pt: 'Espera — não aperte o botão de ligar ainda.', note: 'yet (negativa) = ainda' },
      { en: 'Check the keyboard and the mouse first.', pt: 'Confira o teclado e o mouse primeiro.' },
      { en: 'Now turn it on! The screen is bright and clear.', pt: 'Agora ligue! A tela está brilhante e nítida.' },
      { en: 'Awesome! It loads in less than ten seconds.', pt: 'Incrível! Carrega em menos de dez segundos.' }
    ],
    questions: [
      { p: 'Por que ele comprou um computador novo?', o: ['Porque o antigo quebrou a tela', 'Porque o notebook antigo estava lento demais', 'Para trabalhar fora'], a: 1, e: '"because my old laptop was too slow".' },
      { p: 'Quanto tempo o novo PC leva para carregar?', o: ['Mais de um minuto', 'Menos de dez segundos', 'Meia hora'], a: 1, e: '"It loads in less than ten seconds."' }
    ]
  },
  {
    id: 'sub-a1-3',
    title: 'Meeting the Blacksmith',
    genre: 'RPG Fantasia',
    level: 'A1',
    recommendedWpm: 100,
    lines: [
      { en: 'Hello, young hero. Your sword looks old.', pt: 'Olá, jovem herói. Sua espada parece velha.' },
      { en: 'The forest outside is not safe at night.', pt: 'A floresta lá fora não é segura à noite.' },
      { en: 'I can forge a stronger blade for you.', pt: 'Eu posso forjar uma lâmina mais forte para você.' },
      { en: 'However, I do not have enough iron today.', pt: 'Porém, eu não tenho ferro suficiente hoje.', note: 'enough = suficiente' },
      { en: 'Go to the east hill and find four iron stones.', pt: 'Vá até a colina leste e encontre quatro pedras de ferro.' },
      { en: 'Bring them back to my shop before evening.', pt: 'Traga-as de volta à minha loja antes do anoitecer.', note: 'them = as quatro pedras' },
      { en: 'Do not fight the giant bear near the river.', pt: 'Não lute contra o urso gigante perto do rio.' },
      { en: 'Take this small shield for free. Good luck!', pt: 'Pegue este escudo pequeno de graça. Boa sorte!' }
    ],
    questions: [
      { p: 'Quantas pedras de ferro o ferreiro pediu?', o: ['Duas', 'Quatro', 'Dez'], a: 1, e: '"find four iron stones".' },
      { p: 'O que o ferreiro diz sobre o urso perto do rio?', o: ['Para derrotar o urso', 'Para NÃO lutar contra o urso', 'Para alimentar o urso'], a: 1, e: '"Do not fight the giant bear near the river."' }
    ]
  },

  // ===================== A2 (4 cenas · 110–125 WPM) =====================
  {
    id: 'sub-a2-1',
    title: 'The Tavern Quest',
    genre: 'RPG Fantasia',
    level: 'A2',
    recommendedWpm: 115,
    lines: [
      { en: 'Welcome, stranger. You look tired.', pt: 'Bem-vindo, estranho. Você parece cansado.' },
      { en: 'The roads north have been dangerous since the storm.', pt: 'As estradas ao norte estão perigosas desde a tempestade.', note: 'since = desde' },
      { en: 'Most travelers usually stay inside until sunrise.', pt: 'A maioria dos viajantes geralmente fica lá dentro até o nascer do sol.' },
      { en: 'However, I need someone brave tonight.', pt: 'Porém, eu preciso de alguém corajoso hoje à noite.' },
      { en: 'My brother left for the old mine two days ago.', pt: 'Meu irmão partiu para a mina antiga dois dias atrás.', note: 'left = passado de leave' },
      { en: 'He took a lantern, a map, and three healing potions.', pt: 'Ele levou uma lanterna, um mapa e três poções de cura.' },
      { en: 'He promised to return by noon yesterday, but he never showed up.', pt: 'Ele prometeu voltar até o meio-dia de ontem, mas nunca apareceu.', note: 'by noon = prazo limite · show up = aparecer' },
      { en: 'If you find him before dawn, I will pay you two hundred gold.', pt: 'Se você o encontrar antes do amanhecer, vou te pagar duzentas moedas de ouro.' },
      { en: 'Just watch out for the wolves near the wooden bridge.', pt: 'Só tome cuidado com os lobos perto da ponte de madeira.', note: 'watch out = fique atento / cuidado' }
    ],
    questions: [
      { p: 'Quando o irmão deveria ter voltado?', o: ['Hoje à noite', 'Ontem ao meio-dia', 'Semana que vem'], a: 1, e: '"return by noon yesterday".' },
      { p: 'O que o irmão levou consigo?', o: ['Espada e escudo', 'Lanterna, mapa e 3 poções de cura', '200 moedas de ouro'], a: 1, e: '"a lantern, a map, and three healing potions".' }
    ]
  },
  {
    id: 'sub-a2-2',
    title: 'Weekend Co-op Match',
    genre: 'Games / Amigos',
    level: 'A2',
    recommendedWpm: 120,
    lines: [
      { en: 'Hey! Are you ready for the dungeon raid tonight?', pt: 'Ei! Você está pronto para a invasão da masmorra hoje à noite?' },
      { en: 'Almost. My game is still downloading a small patch.', pt: 'Quase. Meu jogo ainda está baixando um pequeno patch.', note: 'still = ainda' },
      { en: 'No problem — Alex did not finish dinner yet either.', pt: 'Sem problema — o Alex também ainda não terminou o jantar.' },
      { en: 'Wait, which class are you going to pick this time?', pt: 'Espera, qual classe você vai escolher desta vez?' },
      { en: 'I usually play tank, but tonight I am trying archer.', pt: 'Geralmente jogo de tanque, mas hoje à noite vou testar arqueiro.' },
      { en: 'Nice! Just remember to buy extra arrows before we enter.', pt: 'Legal! Só lembre de comprar flechas extras antes de entrarmos.' },
      { en: 'Last week we ran out of supplies halfway through.', pt: 'Semana passada ficamos sem suprimentos na metade do caminho.', note: 'run out of = ficar sem' },
      { en: 'Do not worry, my bag is full of potions and traps!', pt: 'Não se preocupe, minha bolsa está cheia de poções e armadilhas!' }
    ],
    questions: [
      { p: 'Por que ele ainda não está 100% pronto?', o: ['O PC desligou', 'O jogo ainda está baixando um patch', 'Ele perdeu a senha'], a: 1, e: '"My game is still downloading a small patch."' },
      { p: 'Que classe ele vai testar hoje à noite?', o: ['Tanque', 'Arqueiro', 'Mago'], a: 1, e: '"tonight I am trying archer".' }
    ]
  },
  {
    id: 'sub-a2-3',
    title: 'Lost at the Airport',
    genre: 'Filme / Viagem',
    level: 'A2',
    recommendedWpm: 120,
    lines: [
      { en: 'Excuse me — is this the line for flight 408 to Lisbon?', pt: 'Com licença — esta é a fila para o voo 408 para Lisboa?' },
      { en: 'No, sorry. That gate changed ten minutes ago.', pt: 'Não, desculpa. Aquele portão mudou dez minutos atrás.' },
      { en: 'What? Where do I need to go now?', pt: 'O quê? Para onde eu preciso ir agora?' },
      { en: 'Look at the blue screen — it moved to Gate B14.', pt: 'Olhe na tela azul — mudou para o Portão B14.' },
      { en: 'How far is Gate B14 from here?', pt: 'Quão longe fica o Portão B14 daqui?', note: 'how far = qual distância' },
      { en: 'About a ten-minute walk, if you hurry.', pt: 'Uns dez minutos a pé, se você se apressar.' },
      { en: 'Boarding closes at 7:30, so you still have a few minutes.', pt: 'O embarque fecha às 7h30, então você ainda tem alguns minutos.', note: 'a few = alguns (positivo)' },
      { en: 'Thank you so much! I will run right now.', pt: 'Muito obrigado! Vou correr agora mesmo.' }
    ],
    questions: [
      { p: 'Para qual portão o voo mudou?', o: ['Portão A4', 'Portão B14', 'Portão C8'], a: 1, e: '"it moved to Gate B14".' },
      { p: 'Ele ainda tem tempo de embarcar?', o: ['Não, o voo já partiu', 'Sim, ainda tem alguns minutos se correr', 'Só amanhã'], a: 1, e: '"you still have a few minutes" + "if you hurry".' }
    ]
  },
  {
    id: 'sub-a2-4',
    title: 'The Locked Attic',
    genre: 'Mistério Leve',
    level: 'A2',
    recommendedWpm: 125,
    lines: [
      { en: 'Did you hear that noise upstairs?', pt: 'Você ouviu aquele barulho lá em cima?' },
      { en: 'Relax, it is probably just the wind.', pt: 'Relaxa, provavelmente é só o vento.' },
      { en: 'No — the attic window is closed, and I heard footsteps.', pt: 'Não — a janela do sótão está fechada, e eu ouvi passos.' },
      { en: 'Wait. Nobody has been up there since last summer.', pt: 'Espera. Ninguém sobe lá desde o verão passado.' },
      { en: 'Grab the flashlight from the kitchen drawer.', pt: 'Pegue a lanterna na gaveta da cozinha.' },
      { en: 'Stay behind me, and do not touch anything yet.', pt: 'Fique atrás de mim, e não toque em nada ainda.' },
      { en: 'Look on the floor! Someone dropped an old brass key.', pt: 'Olhe no chão! Alguém derrubou uma chave velha de latão.' },
      { en: 'Wait a second... that is not a burglar — it is our cat!', pt: 'Espera um segundo... isso não é um ladrão — é o nosso gato!' }
    ],
    questions: [
      { p: 'O que eles encontraram no chão do sótão?', o: ['Um celular', 'Uma chave antiga de latão', 'Uma carta'], a: 1, e: '"Someone dropped an old brass key."' },
      { p: 'Quem realmente estava fazendo barulho no sótão?', o: ['Um ladrão', 'O gato deles', 'O vizinho'], a: 1, e: '"that is not a burglar — it is our cat!"' }
    ]
  },

  // ===================== B1 (4 cenas · 135–150 WPM) =====================
  {
    id: 'sub-b1-1',
    title: 'Power Outage at the Lab',
    genre: 'Ficção Científica',
    level: 'B1',
    recommendedWpm: 140,
    lines: [
      { en: 'Hey! Did the main lights just go out?', pt: 'Ei! As luzes principais acabaram de apagar?', note: 'go out = apagar (luz/fogo)' },
      { en: 'Yeah, backup power kicked in, so we only have ten minutes.', pt: 'Sim, a energia reserva entrou em ação, então só temos dez minutos.', note: 'kick in = entrar em funcionamento' },
      { en: 'We ran out of coolant in sector four.', pt: 'Ficamos sem líquido de resfriamento no setor quatro.' },
      { en: 'Unless we override the valve manually, the core will overheat.', pt: 'A menos que acionemos a válvula manualmente, o núcleo vai superaquecer.', note: 'unless = se não / a menos que' },
      { en: 'Wait — do I have to crawl through that maintenance vent?', pt: 'Espera — eu tenho que rastejar por aquele duto de manutenção?' },
      { en: "No, you don't have to, there's a service hatch on the left.", pt: 'Não, você não precisa, tem uma escotilha de serviço à esquerda.', note: "don't have to = opcional (não precisa)" },
      { en: 'Just make sure you pull the red lever before pressing reset.', pt: 'Só certifique-se de puxar a alavanca vermelha antes de apertar reset.' },
      { en: "Got it! Stay on the radio in case the door locks behind me.", pt: 'Entendido! Fique no rádio caso a porta tranque atrás de mim.', note: 'in case = por precaução, caso...' },
      { en: "Don't worry. Once the pressure drops, I'll open the blast gate.", pt: 'Não se preocupe. Assim que a pressão cair, eu abro a comporta blindada.', note: 'once = assim que' }
    ],
    questions: [
      { p: 'Quanto tempo de energia reserva eles têm?', o: ['2 minutos', '10 minutos', '1 hora'], a: 1, e: '"so we only have ten minutes".' },
      { p: 'Ele é OBRIGADO a rastejar pelo duto?', o: ['Sim, único caminho', 'Não — há uma escotilha à esquerda', 'A escotilha está trancada'], a: 1, e: '"No, you don\'t have to, there\'s a service hatch on the left."' }
    ]
  },
  {
    id: 'sub-b1-2',
    title: 'Before the Boss Fight',
    genre: 'RPG Ação',
    level: 'B1',
    recommendedWpm: 145,
    lines: [
      { en: 'Hold on — save at the shrine before crossing that bridge.', pt: 'Segura aí — salve no santuário antes de atravessar aquela ponte.' },
      { en: 'Why? Is the arena right behind those iron doors?', pt: 'Por quê? A arena fica logo atrás daquelas portas de ferro?' },
      { en: 'Yes, and the knight inside has two completely different phases.', pt: 'Sim, e o cavaleiro lá dentro tem duas fases completamente diferentes.' },
      { en: 'In phase one, his heavy swings are slow, yet they shatter shields.', pt: 'Na fase um, os golpes pesados são lentos, porém quebram escudos.', note: 'yet = porém' },
      { en: 'So I should dodge rather than block, right?', pt: 'Então eu deveria esquivar em vez de bloquear, certo?', note: 'rather than = em vez de' },
      { en: 'Exactly. If you parry his third strike, you will stagger him for three seconds.', pt: 'Exatamente. Se você aparar o terceiro golpe, vai atordoá-lo por três segundos.', note: 'stagger = atordoar' },
      { en: 'Once his health drops below half, he unleashes lightning across the floor.', pt: 'Assim que a vida dele cair abaixo da metade, ele solta raios pelo chão.' },
      { en: 'Got it. Even if I lose once, I will figure out his timing.', pt: 'Entendido. Mesmo que eu perca uma vez, vou decifrar o ritmo dele.', note: 'even if = mesmo que · figure out = decifrar' }
    ],
    questions: [
      { p: 'O que acontece se você aparar ("parry") o terceiro golpe do chefe?', o: ['Seu escudo quebra', 'Você o atordoa por 3 segundos', 'Ele solta raios'], a: 1, e: '"If you parry his third strike, you will stagger him for three seconds."' },
      { p: 'Quando começa o ataque de raios pelo chão?', o: ['Logo no início da luta', 'Quando a vida dele cai abaixo da metade', 'Só depois que ele morre'], a: 1, e: '"Once his health drops below half, he unleashes lightning".' }
    ]
  },
  {
    id: 'sub-b1-3',
    title: 'Caught in the Rain',
    genre: 'Série / Cotidiano',
    level: 'B1',
    recommendedWpm: 145,
    lines: [
      { en: 'Seriously? It was sunny twenty minutes ago!', pt: 'Sério? Estava ensolarado vinte minutos atrás!' },
      { en: 'I told you to bring an umbrella in case the weather turned.', pt: 'Eu te disse para trazer guarda-chuva caso o tempo virasse.' },
      { en: "Well, I didn't check the forecast — I was running late!", pt: 'Bom, eu não olhei a previsão — eu estava atrasado!', note: 'run late = estar atrasado' },
      { en: "Look, there's a small bookstore right across the street.", pt: 'Olha, tem uma livraria pequena bem do outro lado da rua.' },
      { en: "Let's wait inside until the storm calms down.", pt: 'Vamos esperar lá dentro até a tempestade acalmar.' },
      { en: "Good call. Wait — isn't our reservation at eight?", pt: 'Boa ideia. Espera — nossa reserva não é às oito?', note: 'good call = boa ideia / decisão acertada' },
      { en: "It is, though I can call and push it back thirty minutes.", pt: 'É sim, mas eu posso ligar e adiar trinta minutos.', note: 'push back = empurrar / adiar horário' },
      { en: "Perfect. Might as well browse some sci-fi books while we dry off.", pt: 'Perfeito. Bem que podemos folhear uns livros de ficção científica enquanto secamos.', note: 'might as well = já que estamos aqui...' }
    ],
    questions: [
      { p: 'Por que ele não trouxe guarda-chuva?', o: ['Porque quebrou', 'Porque estava atrasado e não olhou a previsão', 'Porque gosta de chuva'], a: 1, e: '"I didn\'t check the forecast — I was running late!"' },
      { p: 'O que eles decidem fazer com a reserva das oito?', o: ['Cancelar de vez', 'Ligar para adiar em 30 minutos', 'Ir correndo na chuva'], a: 1, e: '"push it back thirty minutes".' }
    ]
  },
  {
    id: 'sub-b1-4',
    title: 'Late Night Diner',
    genre: 'Drama / Série',
    level: 'B1',
    recommendedWpm: 150,
    lines: [
      { en: 'Thanks for meeting me this late. I know you had a long shift.', pt: 'Obrigado por me encontrar tão tarde. Sei que você teve um turno longo.' },
      { en: "No big deal. You sounded stressed on the phone — what's going on?", pt: 'Nada demais. Você pareceu estressado no telefone — o que está acontecendo?', note: 'no big deal = nada demais' },
      { en: "I've been thinking about quitting my job at the agency.", pt: 'Tenho pensado em pedir demissão do meu emprego na agência.' },
      { en: "Whoa — since when? I thought you loved that team.", pt: 'Uau — desde quando? Achei que você adorava aquela equipe.' },
      { en: 'I used to, back when we actually built creative projects.', pt: 'Eu costumava adorar, lá quando realmente criávamos projetos criativos.', note: 'used to = costumava (acabou!)' },
      { en: 'Lately, though, management has turned every task into endless meetings.', pt: 'Ultimamente, porém, a gerência transformou cada tarefa em reuniões sem fim.' },
      { en: "Have you found another offer yet, or are you still looking?", pt: 'Você já achou outra proposta, ou ainda está procurando?' },
      { en: "Not yet, so I won't leave until I have something solid lined up.", pt: 'Ainda não, então não vou sair até ter algo sólido engatilhado.', note: 'lined up = engatilhado / encaminhado' }
    ],
    questions: [
      { p: 'Ele já pediu demissão?', o: ['Sim, hoje cedo', 'Não — só vai sair quando tiver outra proposta engatilhada', 'Foi demitido'], a: 1, e: '"I won\'t leave until I have something solid lined up."' },
      { p: 'Por que ele não gosta mais do trabalho como antes?', o: ['O salário caiu', 'A gerência transformou tudo em reuniões sem fim', 'A equipe mudou de cidade'], a: 1, e: '"management has turned every task into endless meetings."' }
    ]
  },

  // ===================== B2 (4 cenas · 160–170 WPM) =====================
  {
    id: 'sub-b2-1',
    title: 'The Missing Watch',
    genre: 'Thriller / Investigação',
    level: 'B2',
    recommendedWpm: 165,
    lines: [
      { en: "Hold on — you're saying the vault wasn't forced open?", pt: 'Espera aí — você está dizendo que o cofre não foi arrombado?' },
      { en: "Not a scratch on it. Whoever took the watch must've known the code.", pt: 'Nem um arranhão. Quem pegou o relógio só pode ter sabido o código.', note: "must've = certeza lógica no passado" },
      { en: "Well, it can't have been Victor. He was on stage the whole night.", pt: 'Bom, é impossível ter sido o Victor. Ele ficou no palco a noite toda.', note: "can't have been = impossível ter sido" },
      { en: 'Fair enough. What about the caterer who showed up late?', pt: 'Justo. E quanto ao funcionário do buffet que apareceu atrasado?', note: 'fair enough = justo / faz sentido' },
      { en: 'Beats me, I barely spoke to him. Though something felt off when he left.', pt: 'Sei lá, mal falei com ele. Mas algo pareceu estranho quando ele saiu.', note: 'beats me = sei lá · felt off = pareceu suspeito' },
      { en: "Wait a second — didn't he ask to borrow Elena's keycard?", pt: 'Espera um segundo — ele não pediu emprestado o cartão-chave da Elena?' },
      { en: 'Oh, no! It completely slipped my mind! She gave it to him around ten.', pt: 'Ah, não! Fugiu completamente da minha cabeça! Ela deu a ele por volta das dez.', note: 'slipped my mind = esqueci completamente' },
      { en: "We'd better check the security footage before it gets overwritten.", pt: 'É melhor checarmos as gravações de segurança antes que sejam sobrescritas.', note: "'d better = aviso sério (é melhor...)" },
      { en: "Right behind you. Let's figure out where he went.", pt: 'Logo atrás de você. Vamos descobrir para onde ele foi.' }
    ],
    questions: [
      { p: 'Por que Victor foi descartado como suspeito?', o: ['Ele estava no palco a noite toda', 'Ele não sabia a senha', 'Ele viajou ontem'], a: 0, e: '"It can\'t have been Victor. He was on stage the whole night."' },
      { p: 'O que o personagem tinha esquecido ("slipped my mind")?', o: ['A senha do cofre', 'Que Elena emprestou o cartão-chave ao funcionário do buffet', 'De trancar a porta'], a: 1, e: '"didn\'t he ask to borrow Elena\'s keycard? — It completely slipped my mind!"' }
    ]
  },
  {
    id: 'sub-b2-2',
    title: 'Midnight Train Delay',
    genre: 'Filme / Contrações & Sarcasmo',
    level: 'B2',
    recommendedWpm: 165,
    lines: [
      { en: "Wait — you're telling me we missed the last train? Oh, fantastic.", pt: 'Espera — tá me dizendo que perdemos o último trem? Ah, fantástico (sarcasmo!).', note: 'Sarcasmo clássico de cinema' },
      { en: 'Cut me some slack! The bridge was blocked, so we ended up taking the long road.', pt: 'Pegue leve comigo! A ponte estava bloqueada, então acabamos pegando o caminho longo.', note: 'cut me some slack = pegue leve comigo' },
      { en: "I dunno what else I could've done back there.", pt: 'Sei lá o que mais eu poderia ter feito lá atrás.', note: "dunno = don't know · could've = poderia ter" },
      { en: "You should've checked the traffic app before we left!", pt: 'Você devia ter checado o app de trânsito antes de sairmos!', note: "should've = arrependimento/cobrança no passado" },
      { en: "Fair enough. Look, there's a 24-hour diner across the street.", pt: 'Justo. Olha, tem uma lanchonete 24h do outro lado da rua.' },
      { en: "Since we're already soaked, we might as well grab coffee and warm up.", pt: 'Já que já estamos encharcados, bem que podemos tomar um café e nos aquecer.' },
      { en: '[sighs] Fine. Do you mind if I call a cab while we wait?', pt: '[suspira] Tudo bem. Você se importa se eu chamar um táxi enquanto esperamos?' },
      { en: 'Not at all, go ahead. Otherwise we will have to wing it at nine.', pt: 'De forma alguma, vai lá. Caso contrário vamos ter que improvisar às nove.', note: 'Not at all = SIM, pode fazer! · wing it = improvisar' }
    ],
    questions: [
      { p: 'Quando ela responde "Not at all, go ahead" para "Do you mind if I call a cab?", ela concorda?', o: ['Não, ela recusou', 'Sim — significa que não se importa e pode chamar o táxi', 'Ficou em dúvida'], a: 1, e: '"Not at all" responde negativamente a "você se importaria?" → permissão concedida!' },
      { p: 'O que "cut me some slack" significa?', o: ['Me empresta dinheiro', 'Pega leve comigo / me dá um desconto', 'Corre mais rápido'], a: 1, e: 'Expressão idiomática muito comum em diálogos.' }
    ]
  },
  {
    id: 'sub-b2-3',
    title: 'Betrayal at the Council',
    genre: 'RPG Político / Fantasia',
    level: 'B2',
    recommendedWpm: 165,
    lines: [
      { en: 'Order! The northern border has fallen, and the garrison barely escaped.', pt: 'Ordem! A fronteira norte caiu, e a guarnição escapou por pouco.' },
      { en: 'Despite our warnings last winter, the council refused to send supplies.', pt: 'Apesar dos nossos avisos no inverno passado, o conselho recusou enviar suprimentos.', note: 'despite = apesar de' },
      { en: 'Careful, Commander. Are you accusing the chancellor of negligence?', pt: 'Cuidado, Comandante. Está acusando o chanceler de negligência?' },
      { en: 'I am accusing him of far worse. This letter bears his personal seal.', pt: 'Estou acusando de muito pior. Esta carta carrega o selo pessoal dele.' },
      { en: 'Not only did he delay reinforcements, but he also tipped off the raiders.', pt: 'Não só ele atrasou os reforços, como também avisou os invasores.', note: 'Not only did... = inversão enfática · tip off = dar dica secreta' },
      { en: 'That flimsy parchment proves nothing! Anyone could have forged my signature.', pt: 'Esse pergaminho frágil não prova nada! Qualquer um poderia ter falsificado minha assinatura.', note: 'flimsy = frágil / pouco convincente' },
      { en: 'Perhaps. Yet the scout who intercepted it is standing right outside.', pt: 'Talvez. Porém o batedor que o interceptou está parado bem lá fora.' },
      { en: 'Guards! Seal the chamber — nobody leaves until the truth comes out.', pt: 'Guardas! Selem a câmara — ninguém sai até a verdade vir à tona.', note: 'come out = vir à tona / revelar-se' }
    ],
    questions: [
      { p: 'De que o Comandante acusa o Chanceler?', o: ['De roubar impostos', 'De atrasar reforços E avisar os invasores', 'De abandonar a cidade'], a: 1, e: '"Not only did he delay reinforcements, but he also tipped off the raiders."' },
      { p: 'Como o Chanceler tenta se defender da carta?', o: ['Diz que o pergaminho é frágil e alguém pode ter falsificado sua assinatura', 'Confessa na hora', 'Diz que perdeu a carta'], a: 0, e: '"That flimsy parchment proves nothing! Anyone could have forged my signature."' }
    ]
  },
  {
    id: 'sub-b2-4',
    title: 'Emergency Orbit Maneuver',
    genre: 'Sci-Fi Tenso',
    level: 'B2',
    recommendedWpm: 170,
    lines: [
      { en: 'Captain, debris just clipped our left thruster — hull pressure is dropping!', pt: 'Capitã, destroços acabaram de raspar nosso propulsor esquerdo — a pressão do casco está caindo!' },
      { en: 'Switch to manual navigation! Autopilot will burn through our remaining fuel.', pt: 'Mude para navegação manual! O piloto automático vai queimar nosso combustível restante.', note: 'burn through = consumir rapidamente' },
      { en: 'If we fire the starboard engines now, we might stabilize the spin.', pt: 'Se dispararmos os motores de estibordo agora, talvez estabilizemos o giro.' },
      { en: 'Wait — oxygen reserves are down to 18%, whereas the station is twenty minutes away.', pt: 'Espera — as reservas de oxigênio caíram para 18%, ao passo que a estação está a vinte minutos.', note: 'whereas = ao passo que' },
      { en: 'Shut down non-essential decks immediately, otherwise we will never make it.', pt: 'Desligue os conveses não essenciais imediatamente, caso contrário nunca chegaremos.', note: 'otherwise = caso contrário' },
      { en: 'Done! Thrusters holding steady — though the docking clamps are offline.', pt: 'Feito! Propulsores firmes — porém as travas de acoplagem estão fora do ar.' },
      { en: 'No problem. Once we match their rotation, I will override the latch from here.', pt: 'Sem problema. Assim que igualarmos a rotação deles, eu anulo a trava daqui.' },
      { en: 'Brace yourself — three, two, one... contact! We actually pulled it off!', pt: 'Prepare-se para o impacto — três, dois, um... contato! A gente conseguiu mesmo!', note: 'brace yourself = segure-se · pull off = conseguir realizar' }
    ],
    questions: [
      { p: 'Por que a capitã mandou desligar os conveses não essenciais?', o: ['Para economizar oxigênio (em 18%) até chegar à estação', 'Porque pegaram fogo', 'Para aumentar a velocidade'], a: 0, e: '"oxygen reserves are down to 18%... Shut down non-essential decks immediately".' },
      { p: 'A manobra de acoplagem deu certo no final?', o: ['Não, falhou', 'Sim — conseguiram realizar ("We actually pulled it off!")', 'Ficou em aberto'], a: 1, e: '"contact! We actually pulled it off!"' }
    ]
  },

  // ===================== C1 (3 cenas · 180–195 WPM) =====================
  {
    id: 'sub-c1-1',
    title: 'Startup Pitch Gone Wrong',
    genre: 'Comédia Rápida / Tech',
    level: 'C1',
    recommendedWpm: 185,
    lines: [
      { en: "[sighs] Tell me the demo crashed during the investors' meeting.", pt: '[suspira] Me diz que a demo travou durante a reunião de investidores.' },
      { en: 'Look, cut me some slack! Everything worked fine ten minutes prior to the pitch.', pt: 'Olha, pega leve comigo! Tudo funcionou bem dez minutos antes da apresentação.', note: 'prior to = antes de' },
      { en: 'Little did I know Leo had pushed an untested hotfix right before we walked in.', pt: 'Mal sabia eu que o Leo tinha subido um hotfix sem testar logo antes de entrarmos.', note: 'Little did I know = mal sabia eu (inversão C1!)' },
      { en: "Oh, wonderful. Because nothing screams 'invest in us' like a giant blue screen.", pt: "Ah, maravilhoso. Porque nada grita 'invista na gente' como uma tela azul gigante." },
      { en: "Hey, it actually turned out better than you'd think — we ended up winging it.", pt: 'Ei, na verdade acabou saindo melhor do que você imagina — acabamos improvisando.', note: 'actually = na verdade · turn out = acabar se revelando' },
      { en: 'Wait, seriously? You pulled it off without a live demo?', pt: 'Espera, sério? Você conseguiu fazer dar certo sem uma demo ao vivo?' },
      { en: 'Sorta. Rather than faking it, I walked them through the architecture on a whiteboard.', pt: 'Meio que sim. Em vez de fingir, expliquei a arquitetura passo a passo num quadro branco.', note: 'walk someone through = explicar passo a passo' },
      { en: 'Surprisingly, they found it kinda refreshing — neither partner seemed bothered at all.', pt: 'Surpreendentemente, acharam meio revigorante — nenhum dos dois sócios pareceu incomodado.', note: 'neither = nenhum dos dois' },
      { en: "Huh. All those late nights might actually pay off after all. Let's call it a day.", pt: 'Olha só. Todas aquelas noites viradas podem acabar valendo a pena. Vamos encerrar por hoje.', note: 'pay off = valer a pena · call it a day = encerrar o dia' }
    ],
    questions: [
      { p: 'Por que a demo travou?', o: ['Faltou internet', 'Leo subiu um hotfix sem testar logo antes', 'Acabou a bateria'], a: 1, e: '"Leo had pushed an untested hotfix right before we walked in."' },
      { p: 'Como os dois sócios reagiram à apresentação no quadro branco?', o: ['Ficaram furiosos', 'Nenhum dos dois se incomodou — acharam até revigorante', 'Um gostou e outro saiu'], a: 1, e: '"neither partner seemed bothered at all".' }
    ]
  },
  {
    id: 'sub-c1-2',
    title: 'The Interrogation Room',
    genre: 'Suspense / Subtexto C1',
    level: 'C1',
    recommendedWpm: 185,
    lines: [
      { en: 'You have been remarkably calm for someone whose fingerprints are on the ledger.', pt: 'Você tem estado notavelmente calmo para alguém cujas digitais estão no livro-caixa.' },
      { en: '[deadpan] Shocking, I know — an accountant touching the company ledger.', pt: '[tom seco/impassível] Chocante, eu sei — um contador tocando o livro-caixa da empresa.', note: '[deadpan] = humor/ironia de cara séria' },
      { en: "Don't gloss over the missing transfer, Arthur. Two million vanished on Friday.", pt: 'Não passe por cima da transferência sumida, Arthur. Dois milhões sumiram na sexta.', note: 'gloss over = minimizar / passar por cima' },
      { en: 'And yet, had I stolen two million, I would hardly be sitting here in a rented suit.', pt: 'E contudo, tivesse eu roubado dois milhões, dificilmente estaria aqui num terno alugado.', note: 'had I stolen = If I had stolen (inversão C1!)' },
      { en: 'Clever deflection. Nonetheless, your badge unlocked the server room at 2 AM.', pt: 'Desvio esperto. Mesmo assim, seu crachá destrancou a sala de servidores às 2h.', note: 'nonetheless = mesmo assim' },
      { en: 'Unless, of course, someone borrowed it while I was out of town — check the flight logs.', pt: 'A menos, é claro, que alguém tenha pegado enquanto eu estava fora da cidade — cheque os voos.' },
      { en: '[exhales sharply] If you are bluffing, this will backfire spectacularly.', pt: '[solta o ar bruscamente] Se você estiver blefando, isso vai sair pela culatra espetacularmente.', note: 'backfire = sair pela culatra' },
      { en: 'Check the logs, Detective. Then ask yourself who actually benefits from framing me.', pt: 'Cheque os registros, Detetive. Depois pergunte a si mesma quem realmente ganha me incriminando.', note: 'frame someone = incriminar falsamente' }
    ],
    questions: [
      { p: 'Qual álibi Arthur apresenta para o uso do crachá às 2h da manhã?', o: ['Ele estava dormindo na sala', 'Ele estava fora da cidade e manda checar os registros de voo', 'Ele perdeu o crachá há um ano'], a: 1, e: '"while I was out of town — check the flight logs."' },
      { p: 'O que significa "this will backfire spectacularly"?', o: ['Vai dar muito certo', 'Vai sair pela culatra / voltar contra você', 'Vai encerrar o caso'], a: 1, e: '"Backfire" = produzir o efeito oposto e prejudicar quem tentou.' }
    ]
  },
  {
    id: 'sub-c1-3',
    title: 'London Pub Debate',
    genre: 'Inglês Britânico (UK)',
    level: 'C1',
    recommendedWpm: 190,
    lines: [
      { en: 'Cheers, mate! Grab a seat — I am absolutely knackered after that commute.', pt: 'Valeu, parceiro! Senta aí — estou absolutamente exausto depois daquele trajeto.', note: 'cheers = valeu · knackered = exausto (UK)' },
      { en: 'Tell me about it. The tube queue stretched all the way down the stairs.', pt: 'Nem me fale. A fila do metrô se estendia até lá embaixo na escada.', note: 'Tell me about it = nem me fale · queue = fila' },
      { en: 'Anyway, did you catch the finale last night? Please tell me no spoilers.', pt: 'Enfim, você viu o episódio final ontem à noite? Por favor, sem spoilers.' },
      { en: "I did, and honestly? Bit of a letdown — I reckon the writers rushed it.", pt: 'Vi sim, e sinceramente? Meio decepcionante — acho que os roteiristas correram com tudo.', note: 'letdown = decepção · reckon = achar/acreditar (UK)' },
      { en: 'Gutted! I waited two years for that payoff. Was the twist at least plausible?', pt: 'Arrasado! Esperei dois anos por esse desfecho. A reviravolta foi ao menos plausível?', note: 'gutted = arrasado (UK)' },
      { en: 'Hardly. The whole plot relied on a rather dodgy coincidence in the final ten minutes.', pt: 'Dificilmente. A trama inteira dependeu de uma coincidência bem duvidosa nos 10 minutos finais.', note: 'dodgy = duvidoso/suspeito (UK)' },
      { en: 'Rubbish! Well, rather than bingeing that tonight, what else is worth watching?', pt: 'Que porcaria! Bom, em vez de maratonar isso hoje, o que mais vale a pena ver?', note: 'rubbish = porcaria/bobagem (UK)' },
      { en: 'Try that new sci-fi miniseries — subtle, gripping, and a total no-brainer.', pt: 'Experimente aquela nova minissérie de sci-fi — sutil, envolvente e escolha óbvia.', note: 'no-brainer = escolha óbvia' }
    ],
    questions: [
      { p: 'O que o amigo britânico achou do final da série ("Bit of a letdown / dodgy coincidence")?', o: ['Achou genial e perfeito', 'Achou meio decepcionante, corrido e com coincidência forçada', 'Não assistiu'], a: 1, e: '"letdown" = decepção; "reckon the writers rushed it" = acho que correram; "dodgy" = duvidoso.' },
      { p: 'O que significam as gírias britânicas "knackered" e "gutted"?', o: ['Feliz e animado', 'Exausto e arrasado/muito decepcionado', 'Com fome e atrasado'], a: 1, e: 'Vocabulário britânico essencial para séries UK e RPGs!' }
    ]
  },
  ...EXTRA_SUBTITLE_SCENES
];
