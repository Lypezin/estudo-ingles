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
    id: 'sample-a2',
    title: 'Why I Switched My Games to English',
    level: 'A2',
    category: 'Artigo',
    content: `Last month, I decided to change the language of my favorite RPG to English. At first, I was a little nervous because the menus looked unfamiliar. Most players usually play in their native language, and I used to do the same. However, I wanted to learn faster without feeling like I was studying all day.

During the first week, I kept a dictionary next to me, though I tried not to pause on every single word. When a merchant asked me to collect five herbs before sunset, I checked the key details: the action, the target, the quantity, and the deadline. Little by little, common words like shield, health, quest, and reward became automatic. Playing felt fun again, and my reading speed started to grow.`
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
    id: 'sample-movie-b2',
    title: 'Scene: The Midnight Train (Diálogo com Contrações)',
    level: 'B2',
    category: 'Legenda de Filme',
    content: `MARA: Wait — you're telling me we missed the last train? Oh, fantastic. Just my luck.
ELIAS: Cut me some slack, Mara! The bridge was blocked, so we ended up taking the long road. I dunno what else I could've done.
MARA: You should've checked the traffic app before we left! Now we're stuck out here in the rain.
ELIAS: Fair enough. Look, there's a diner right across the street. Since we're already soaked, we might as well grab some coffee and figure out a backup plan.
MARA: [sighs] Fine. Though if we don't make it to the hearing by nine, we're gonna have to wing it — and you know how much the director hates surprises.`
  },
  {
    id: 'sample-c1',
    title: 'Why Great Subtitles Feel Invisible',
    level: 'C1',
    category: 'Artigo',
    content: `Most viewers take subtitles for granted until a clumsy line pulls them out of a scene. Yet crafting compelling captions is far more subtle than simply typing every spoken syllable. Because human eyes comfortably process roughly 150 to 180 words per minute while still following visual cues, translators must condense rapid banter without undermining the speaker's tone or subtext.

Consider sarcasm: a literal rendering might convey the surface meaning while completely missing the sting underneath. Likewise, idioms rarely survive word-for-word translation. A seasoned subtitle editor therefore aims for rhythm rather than perfection — trimming filler words so the audience retains the emotional punch of the original performance, even if a minor detail is left behind.`
  }
];

export interface SubtitleScene {
  id: string;
  title: string;
  genre: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  recommendedWpm: number;
  lines: string[];
  questions: {
    p: string;
    o: string[];
    a: number;
    e: string;
  }[];
}

export const SUBTITLE_SCENES: SubtitleScene[] = [
  {
    id: 'sub-0',
    title: 'First Day at the Shop',
    genre: 'Cotidiano (A1 Calmo)',
    level: 'A1',
    recommendedWpm: 95,
    lines: [
      'Good morning! Welcome to the shop.',
      'My name is Sam, and I work here every day.',
      'We usually open at eight and close at six.',
      'Most customers buy coffee in the morning.',
      'However, today is quiet because it is raining.',
      'Here is your key and your blue jacket.',
      'Do you have any questions before we start?',
      'Great! Let us turn on the lights and open the door.'
    ],
    questions: [
      { p: 'Por que a loja está tranquila hoje?', o: ['Porque está chovendo', 'Porque está fechada', 'Porque acabou o café'], a: 0, e: '"today is quiet because it is raining" = porque está chovendo.' },
      { p: 'Que horas a loja geralmente abre?', o: ['Às seis', 'Às oito', 'Ao meio-dia'], a: 1, e: '"We usually open at eight and close at six."' }
    ]
  },
  {
    id: 'sub-1',
    title: 'The Tavern Quest',
    genre: 'RPG Fantasia',
    level: 'A2',
    recommendedWpm: 115,
    lines: [
      'Welcome, stranger. You look tired.',
      'The roads north have been dangerous since the storm.',
      'Most travelers usually stay inside until sunrise.',
      'However, I need someone brave tonight.',
      'My brother left for the old mine two days ago.',
      'He took a lantern, a map, and three healing potions.',
      'He promised to return by noon yesterday, but he never showed up.',
      'If you find him before dawn, I will pay you two hundred gold.',
      'Just watch out for the wolves near the wooden bridge.'
    ],
    questions: [
      { p: 'Quando o irmão deveria ter voltado?', o: ['Hoje à noite', 'Ontem ao meio-dia', 'Semana que vem'], a: 1, e: '"He promised to return by noon yesterday" = até o meio-dia de ontem.' },
      { p: 'O que o irmão levou consigo?', o: ['Uma espada e escudo', 'Lanterna, mapa e 3 poções de cura', '200 moedas de ouro'], a: 1, e: '"He took a lantern, a map, and three healing potions."' }
    ]
  },
  {
    id: 'sub-2',
    title: 'Power Outage at the Lab',
    genre: 'Ficção Científica',
    level: 'B1',
    recommendedWpm: 140,
    lines: [
      'Hey! Did the main lights just go out?',
      'Yeah, backup power kicked in, so we only have ten minutes.',
      'We ran out of coolant in sector four.',
      'Unless we override the valve manually, the core will overheat.',
      'Wait — do I have to crawl through that maintenance vent?',
      "No, you don't have to, there's a service hatch on the left.",
      'Just make sure you pull the red lever before pressing reset.',
      "Got it! Stay on the radio in case the door locks behind me.",
      "Don't worry. Once the pressure drops, I'll open the blast gate."
    ],
    questions: [
      { p: 'Quanto tempo de energia reserva eles têm?', o: ['2 minutos', '10 minutos', '1 hora'], a: 1, e: '"backup power kicked in, so we only have ten minutes."' },
      { p: 'Ele é OBRIGADO a rastejar pelo duto de ventilação?', o: ['Sim, único caminho', 'Não — é opcional, há uma escotilha à esquerda', 'A escotilha está quebrada'], a: 1, e: '"No, you don\'t have to, there\'s a service hatch on the left."' }
    ]
  },
  {
    id: 'sub-3',
    title: 'The Missing Watch',
    genre: 'Mistério / Série',
    level: 'B2',
    recommendedWpm: 165,
    lines: [
      "Hold on — you're saying the vault wasn't forced open?",
      "Not a scratch on it. Whoever took the watch must've known the code.",
      "Well, it can't have been Victor. He was on stage the whole night.",
      "Fair enough. What about the caterer who showed up late?",
      "Beats me, I barely spoke to him. Though something felt off when he left.",
      "Wait a second — didn't he ask to borrow Elena's keycard?",
      "Oh, no! It completely slipped my mind! She gave it to him around ten.",
      "We'd better check the security footage before it gets overwritten.",
      "Right behind you. Let's figure out where he went."
    ],
    questions: [
      { p: 'Por que Victor foi descartado como suspeito?', o: ['Ele estava no palco a noite toda', 'Ele não sabia a senha', 'Ele viajou ontem'], a: 0, e: '"It can\'t have been Victor. He was on stage the whole night."' },
      { p: 'O que o personagem tinha esquecido ("slipped my mind")?', o: ['A senha do cofre', 'Que Elena emprestou o cartão-chave ao funcionário do buffet', 'De trancar a porta'], a: 1, e: '"didn\'t he ask to borrow Elena\'s keycard? — It completely slipped my mind! She gave it to him around ten."' }
    ]
  },
  {
    id: 'sub-4',
    title: 'Startup Pitch Gone Wrong',
    genre: 'Comédia Rápida',
    level: 'C1',
    recommendedWpm: 185,
    lines: [
      '[sighs] Tell me the demo crashed during the investors meeting.',
      "Look, cut me some slack! Everything worked fine ten minutes prior to the pitch.",
      "Little did I know Leo had pushed an untested hotfix right before we walked in.",
      "Oh, wonderful. Because nothing screams 'invest in us' like a giant blue screen.",
      "Hey, it actually turned out better than you'd think — we ended up winging it.",
      "Wait, seriously? You pulled it off without a live demo?",
      "Sorta. Rather than faking it, I walked them through the architecture on a whiteboard.",
      "Surprisingly, they found it kinda refreshing — neither partner seemed bothered at all.",
      "Huh. All those late nights might actually pay off after all. Let's call it a day."
    ],
    questions: [
      { p: 'Por que a demo travou na reunião?', o: ['Faltou internet no prédio', 'Leo subiu um hotfix sem testar logo antes da apresentação', 'O notebook acabou a bateria'], a: 1, e: '"Little did I know Leo had pushed an untested hotfix right before we walked in."' },
      { p: 'Como os dois investidores reagiram no final?', o: ['Ficaram furiosos e cancelaram', 'Nenhum dos dois se incomodou — acharam a apresentação no quadro até revigorante', 'Um gostou e o outro foi embora'], a: 1, e: '"neither partner seemed bothered at all" = nenhum dos dois parceiros pareceu incomodado.' }
    ]
  }
];
