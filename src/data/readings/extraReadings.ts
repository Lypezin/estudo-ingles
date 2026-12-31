import type { GradedReading } from './index';

export const EXTRA_READINGS: GradedReading[] = [
  // ===================== A1 (3 textos) =====================
  {
    id: 'read-v4-a1-1',
    title: 'Quest Board: The Lost Herbalist',
    level: 'A1',
    category: 'Jogo / Lore',
    theme: 'Quadro de missões em vila RPG',
    objective: 'Identificar ação, local, prazo e aviso de perigo no Presente Simples e em imperativos.',
    keywords: ['herb', 'bridge', 'lantern', 'reward', 'danger'],
    content: `Attention, travelers of Oakvale! Mira, the village herbalist, went to the east meadow this morning to pick silver herbs. She usually returns before lunch, but it is almost four o'clock and her shop is still closed.

Walk past the stone bridge and follow the small yellow flags along the path. Carry a lantern because the fog gets thick after five. Do not cross the black river — giant spiders live on the other side. Bring Mira safely back to the town square to earn eighty gold coins and three healing potions.`,
    questions: [
      {
        p: 'Para onde Mira foi esta manhã e o que ela foi buscar?',
        o: ['Para o prado leste buscar ervas prateadas', 'Para o rio negro caçar aranhas', 'Para a praça central comprar lanternas'],
        a: 0,
        e: '"went to the east meadow this morning to pick silver herbs."'
      },
      {
        p: 'Por que o aviso diz para NÃO atravessar o rio negro?',
        o: ['Porque a ponte quebrou', 'Porque a água está congelada', 'Porque aranhas gigantes vivem do outro lado'],
        a: 2,
        e: '"Do not cross the black river — giant spiders live on the other side."'
      },
      {
        p: 'Qual é a recompensa por trazer Mira em segurança?',
        o: ['Cinquenta moedas de ouro', 'Oitenta moedas de ouro e três poções de cura', 'Uma espada de prata'],
        a: 1,
        e: '"earn eighty gold coins and three healing potions."'
      }
    ]
  },
  {
    id: 'read-v4-a1-2',
    title: 'Basic Guide: Reading Error Messages',
    level: 'A1',
    category: 'Documentação Técnica',
    theme: 'Primeiros passos com erros de código',
    objective: 'Ler instruções curtas de depuração usando números de linha, imperativos e conectores de sequência.',
    keywords: ['error', 'line', 'check', 'missing', 'fix'],
    content: `New programmers often feel scared when red text appears in the terminal. That red text is actually your friend because it tells you where the problem lives.

First, read the file name and the line number at the top of the message. Next, open that exact line in your editor and check for simple mistakes, such as a missing comma or a wrong variable name. Fix one small bug at a time, then save the file and run your program again. Soon, error messages become clear clues instead of scary walls of text.`,
    questions: [
      {
        p: 'Qual é o primeiro passo recomendado ao ver uma mensagem de erro no terminal?',
        o: ['Apagar o arquivo inteiro', 'Reinstalar o editor de código', 'Ler o nome do arquivo e o número da linha no topo da mensagem'],
        a: 2,
        e: '"First, read the file name and the line number at the top of the message."'
      },
      {
        p: 'O que o guia sugere fazer depois de corrigir um pequeno erro?',
        o: ['Salvar o arquivo e rodar o programa novamente', 'Mudar todas as variáveis do projeto', 'Fechar o terminal para não ver texto vermelho'],
        a: 0,
        e: '"save the file and run your program again."'
      }
    ]
  },
  {
    id: 'read-v4-a1-3',
    title: 'A Small Clue in the Library',
    level: 'A1',
    category: 'Conto / Mistério',
    theme: 'Mistério cotidiano em biblioteca',
    objective: 'Acompanhar uma narrativa breve no passado simples básico e ligar pistas concretas.',
    keywords: ['desk', 'notebook', 'stamp', 'stairs', 'quiet'],
    content: `Every Friday afternoon, Clara studies at the corner desk on the second floor of the old library. Yesterday, she left her blue notebook on the chair for two minutes to get water downstairs. When she came back, the notebook was gone.

Clara stayed calm and looked around the quiet room. Near the stairs, she saw a green pencil on the floor and a small wet coffee ring on the wooden rail. At the front desk, a young student held a paper cup and a blue book. Clara smiled — her name stamp was right on the inside cover.`,
    questions: [
      {
        p: 'Quanto tempo Clara ficou longe da mesa para pegar água?',
        o: ['Vinte minutos', 'Dois minutos', 'Uma hora inteira'],
        a: 1,
        e: '"she left her blue notebook on the chair for two minutes to get water downstairs."'
      },
      {
        p: 'Como Clara teve certeza de que o caderno com o estudante era dela?',
        o: ['O carimbo com o nome dela estava na parte interna da capa', 'A capa tinha uma mancha de tinta verde', 'O bibliotecário assinou a primeira página'],
        a: 0,
        e: '"her name stamp was right on the inside cover."'
      },
      {
        p: 'O que Clara encontrou perto da escada?',
        o: ['Um celular desligado', 'A chave da biblioteca', 'Um lápis verde no chão e uma marca úmida de café no corrimão'],
        a: 2,
        e: '"she saw a green pencil on the floor and a small wet coffee ring on the wooden rail."'
      }
    ]
  },

  // ===================== A2 (4 textos) =====================
  {
    id: 'read-v4-a2-1',
    title: 'Merchant Journal: Trading in Ironport',
    level: 'A2',
    category: 'Jogo / Lore',
    theme: 'Comércio e rotas marítimas em RPG',
    objective: 'Reconhecer passado simples, comparativos e exceções comerciais (except, until, cheaper than).',
    keywords: ['merchant', 'harbor', 'spices', 'bargain', 'guild'],
    content: `Last Tuesday, our ship finally reached Ironport after five rainy days at sea. The harbor was busy because winter storms were coming, and every captain wanted to unload cargo before Friday.

At the northern docks, iron tools were much cheaper than in the capital, so I bought two crates for my mountain guild. Spices were far more valuable here, especially cinnamon from the southern islands. However, the customs guard checked every barrel except sealed medicine boxes. I did not leave the market until sunset, when a local blacksmith traded a rare silver compass for three bags of salt. Even after paying the harbor tax, this trip turned into my best bargain of the year.`,
    questions: [
      {
        p: 'Por que o porto de Ironport estava tão movimentado na terça-feira?',
        o: ['Porque tempestades de inverno estavam chegando e os capitães queriam descarregar antes de sexta', 'Porque havia um festival de música nas docas', 'Porque o imposto do porto estava zerado'],
        a: 0,
        e: '"because winter storms were coming, and every captain wanted to unload cargo before Friday."'
      },
      {
        p: 'Qual tipo de carga o guarda da alfândega NÃO abriu para inspeção?',
        o: ['Caixas de ferramentas de ferro', 'Caixas seladas de remédios', 'Sacos de sal e canela'],
        a: 1,
        e: '"the customs guard checked every barrel except sealed medicine boxes."'
      },
      {
        p: 'O que o mercador recebeu do ferreiro local em troca de três sacos de sal?',
        o: ['Duas caixas de ferro', 'Um mapa das ilhas do sul', 'Uma bússola rara de prata'],
        a: 2,
        e: '"a local blacksmith traded a rare silver compass for three bags of salt."'
      }
    ]
  },
  {
    id: 'read-v4-a2-2',
    title: 'Why Databases Use Primary Keys',
    level: 'A2',
    category: 'Documentação Técnica',
    theme: 'Fundamentos de bancos de dados',
    objective: 'Compreender explicações técnicas simples com causa, consequência e prevenção de erros.',
    keywords: ['table', 'unique', 'record', 'duplicate', 'lookup'],
    content: `Imagine an online game with ten thousand players. Two players might choose the exact same display name, or a player might change their email address next month. If the database used only names to find accounts, the system could easily load the wrong inventory.

To avoid this problem, every table uses a primary key. A primary key is a unique identifier — usually a number or a random string — that belongs to only one record. Even if a player updates their username ten times, the primary key never changes. Because the database guarantees no duplicate keys exist, lookups stay fast and safe. Whenever another table needs to reference a player's saved items, it simply points to that permanent key.`,
    questions: [
      {
        p: 'Por que usar apenas o nome de exibição do jogador para localizar contas é arriscado?',
        o: ['Porque nomes ocupam muita energia elétrica', 'Porque bancos de dados não aceitam letras', 'Porque dois jogadores podem ter o mesmo nome ou mudar seus dados, carregando o inventário errado'],
        a: 2,
        e: '"Two players might choose the exact same display name... the system could easily load the wrong inventory."'
      },
      {
        p: 'O que acontece com a chave primária (primary key) quando o jogador muda seu nome de usuário?',
        o: ['Ela nunca muda — permanece sempre a mesma para aquele registro', 'Ela é apagada e o jogador perde os itens', 'Ela muda para o novo e-mail'],
        a: 0,
        e: '"Even if a player updates their username ten times, the primary key never changes."'
      },
      {
        p: 'Como outra tabela referencia os itens salvos de um jogador?',
        o: ['Copiando o nome completo do jogador várias vezes', 'Apontando simplesmente para a chave primária permanente dele', 'Buscando por ordem alfabética'],
        a: 1,
        e: '"it simply points to that permanent key."'
      }
    ]
  },
  {
    id: 'read-v4-a2-3',
    title: 'First Night on Mars Base Four',
    level: 'A2',
    category: 'Ficção Científica',
    theme: 'Rotina em base marciana',
    objective: 'Distinguir obrigações (must), opcionais (do not have to) e vocabulário espacial de nível A2.',
    keywords: ['dome', 'gravity', 'sensor', 'supply', 'dust storm'],
    content: `When our rover parked inside Dome Four, the red dust outside hid the entire horizon. Everything inside the station felt surprisingly calm and warm, though the low gravity made every step feel slightly bouncy.

Commander Sato gave us two strict rules for our first week. First, everyone must check the airlock seal before going to sleep, especially when a dust storm hits the ridge. Second, we must log our water use on the wall tablet every evening. Fortunately, newcomers do not have to repair the outside solar panels until next month, after they finish suit training. Lying in my bunk at midnight, I listened to the quiet hum of the oxygen fans and realized how far away Earth truly was.`,
    questions: [
      {
        p: 'Qual regra os recém-chegados precisam cumprir antes de dormir?',
        o: ['Limpar os painéis solares do lado de fora', 'Verificar a vedação da câmara de ar (airlock seal)', 'Desligar os ventiladores de oxigênio'],
        a: 1,
        e: '"everyone must check the airlock seal before going to sleep".'
      },
      {
        p: 'Os novatos são obrigados a consertar os painéis solares externos na primeira semana?',
        o: ['Sim, logo na primeira noite', 'Apenas se houver tempestade de poeira', 'Não precisam fazer isso até o mês seguinte, depois do treinamento com o traje'],
        a: 2,
        e: '"newcomers do not have to repair the outside solar panels until next month, after they finish suit training."'
      }
    ]
  },
  {
    id: 'read-v4-a2-4',
    title: 'Why Shorter Games Respect Your Time',
    level: 'A2',
    category: 'Artigo',
    theme: 'Opinião sobre design de videogames',
    objective: 'Identificar o argumento principal do autor, contrastes simples e vocabulário de jogos.',
    keywords: ['campaign', 'side quest', 'memorable', 'finish', 'filler'],
    content: `Many modern games advertise a hundred hours of content on the box, yet most adults with full-time jobs rarely see the ending credits. Halfway through a massive open world, repetitive side quests start feeling like homework instead of fun.

Although huge RPGs can be wonderful on vacation, a tight ten-hour campaign often leaves a stronger memory. When designers cut empty filler, every level introduces a fresh mechanic, a clever puzzle, or a meaningful story moment. Last winter, I finished three compact indie adventures in the same month and remembered every boss fight clearly. A great game does not need to stretch forever — it only needs to make each hour count.`,
    questions: [
      {
        p: 'Qual crítica o autor faz a muitos jogos de mundo aberto com cem horas de conteúdo?',
        o: ['Que missões secundárias repetitivas acabam parecendo dever de casa e poucos adultos chegam ao fim', 'Que eles custam barato demais', 'Que eles não possuem créditos finais'],
        a: 0,
        e: '"most adults with full-time jobs rarely see the ending credits... repetitive side quests start feeling like homework".'
      },
      {
        p: 'O que acontece quando os designers removem conteúdo de enchimento ("empty filler")?',
        o: ['O jogo fica sem chefes', 'Os jogadores esquecem a história rapidamente', 'Cada fase traz uma mecânica nova, um quebra-cabeça inteligente ou um momento marcante'],
        a: 2,
        e: '"every level introduces a fresh mechanic, a clever puzzle, or a meaningful story moment."'
      },
      {
        p: 'Qual foi a experiência pessoal do autor no inverno passado?',
        o: ['Desistiu de jogar videogames', 'Zerou três aventuras indie curtas no mesmo mês e lembrou claramente de cada chefe', 'Jogou apenas um RPG de cem horas'],
        a: 1,
        e: '"I finished three compact indie adventures in the same month and remembered every boss fight clearly."'
      }
    ]
  },

  // ===================== B1 (4 textos) =====================
  {
    id: 'read-v4-b1-1',
    title: 'Patch 3.1 Notes: Crafting and Alchemy Overhaul',
    level: 'B1',
    category: 'Jogo / Lore',
    theme: 'Patch notes e mecânicas de crafting',
    objective: 'Interpretar variações numéricas (by vs to), voz passiva, unless e no longer em notas de atualização.',
    keywords: ['overhaul', 'dismantle', 'cooldown', 'stack', 'unless'],
    content: `Patch 3.1 introduces a major overhaul to the crafting and alchemy benches across all regions. Based on community feedback, raw iron ore can now stack up to 99 units per slot instead of 25, freeing significant space during long dungeon runs.

In addition, healing potion cooldown has been reduced by 3 seconds (from 15 down to 12 seconds), whereas fire bombs now deal 10% less area damage against bosses. Players can also dismantle unwanted purple gear directly at campfires to recover rare crystal shards, unless the item is marked as quest-locked. Finally, expired seasonal elixirs will no longer carry over into ranked arena matches. Please check your loadout prior to queuing, as outdated presets will automatically revert to default armor.`,
    questions: [
      {
        p: 'Qual é o novo tempo de recarga (cooldown) da poção de cura após o Patch 3.1?',
        o: ['3 segundos', '12 segundos (reduzido em 3 segundos, de 15 para 12)', '18 segundos'],
        a: 1,
        e: '"reduced by 3 seconds (from 15 down to 12 seconds)". Atenção à diferença entre "by" (variação) e "to" (valor final).'
      },
      {
        p: 'Em que situação você NÃO pode desmontar um equipamento roxo na fogueira?',
        o: ['Se estiver jogando sozinho', 'Se o inventário tiver ferro', 'Se o item estiver marcado como bloqueado por missão ("quest-locked")'],
        a: 2,
        e: '"unless the item is marked as quest-locked."'
      },
      {
        p: 'O que acontece com presets antigos se o jogador não revisar o equipamento antes da fila ranqueada?',
        o: ['Eles revertem automaticamente para a armadura padrão', 'A conta é suspensa por 24 horas', 'Os elixires vencidos viram cristais'],
        a: 0,
        e: '"outdated presets will automatically revert to default armor."'
      }
    ]
  },
  {
    id: 'read-v4-b1-2',
    title: 'Understanding TypeScript Strict Mode',
    level: 'B1',
    category: 'Documentação Técnica',
    theme: 'TypeScript e segurança de tipos',
    objective: 'Ler documentação de linguagem de programação com condicionais, gerúndios e contraste técnico.',
    keywords: ['compile', 'nullable', 'catch', 'refactor', 'runtime'],
    content: `When teams migrate a JavaScript project to TypeScript, turning on strict mode can feel frustrating at first because dozens of red warnings suddenly appear. However, disabling strict checks removes the main reason for adopting TypeScript in the first place.

With strictNullChecks enabled, the compiler forces you to verify whether a value might be null or undefined before accessing its properties. Instead of discovering a broken screen in production when a user clicks a button, you catch the defect seconds after writing the line. Strict types also make large refactors much safer: if you rename a field in a shared data model, the editor immediately highlights every file that still relies on the old name. Over several months, that upfront discipline saves far more hours than it costs.`,
    questions: [
      {
        p: 'Por que ativar o strict mode costuma parecer frustrante no início de uma migração?',
        o: ['Porque o computador fica sem memória', 'Porque apaga arquivos JavaScript antigos', 'Porque dezenas de avisos vermelhos aparecem de repente'],
        a: 2,
        e: '"turning on strict mode can feel frustrating at first because dozens of red warnings suddenly appear."'
      },
      {
        p: 'O que a opção strictNullChecks obriga o desenvolvedor a fazer?',
        o: ['Remover todos os botões da tela', 'Verificar se um valor pode ser null ou undefined antes de acessar suas propriedades', 'Converter tudo para strings de texto'],
        a: 1,
        e: '"forces you to verify whether a value might be null or undefined before accessing its properties."'
      },
      {
        p: 'Como tipos estritos ajudam durante grandes refatorações?',
        o: ['Ao renomear um campo compartilhado, o editor destaca imediatamente todo arquivo que ainda usa o nome antigo', 'Eles escrevem automaticamente os testes de banco de dados', 'Eles impedem que qualquer arquivo seja salvo'],
        a: 0,
        e: '"if you rename a field in a shared data model, the editor immediately highlights every file that still relies on the old name."'
      }
    ]
  },
  {
    id: 'read-v4-b1-3',
    title: "The Watchmaker's Last Train Ticket",
    level: 'B1',
    category: 'Conto / Mistério',
    theme: 'Investigação de álibi em estação de trem',
    objective: 'Conectar pistas cronológicas no passado e deduzir falhas no depoimento de um suspeito.',
    keywords: ['alibi', 'conductor', 'ticket', 'luggage', 'witness'],
    content: `Inspector Nunes examined the pocket watch left inside the shattered display case. Its hands had stopped at exactly 10:14 PM during the struggle, which immediately put the shop's former apprentice, Dario, under suspicion.

Dario insisted he had an airtight alibi. He claimed he was already riding the 9:45 night train to Porto when the break-in occurred, and he even pulled a stamped paper ticket from his coat pocket to prove it. Yet while Nunes was reading the conductor's punch mark, she noticed something odd. The punch showed a small crescent moon — the symbol used exclusively on the 10:30 express, not the 9:45 local. Worse still, a platform witness recalled seeing Dario sprint past the gate with a heavy leather bag at 10:26, barely catching the closing doors.`,
    questions: [
      {
        p: 'Qual detalhe do bilhete entregou que Dario estava mentindo sobre o trem das 9h45?',
        o: ['A marca de picote em forma de lua crescente era exclusiva do expresso das 10h30', 'O bilhete estava rasgado ao meio e sem data', 'O nome no bilhete pertencia ao inspetor'],
        a: 0,
        e: '"The punch showed a small crescent moon — the symbol used exclusively on the 10:30 express, not the 9:45 local."'
      },
      {
        p: 'Como os investigadores souberam o horário aproximado do arrombamento?',
        o: ['Pelo relógio da estação central', 'Pelo depoimento do aprendiz', 'Pelo relógio de bolso encontrado na vitrine quebrada, parado às 22h14'],
        a: 2,
        e: '"Its hands had stopped at exactly 10:14 PM during the struggle".'
      },
      {
        p: 'O que a testemunha da plataforma viu às 10h26?',
        o: ['O relojoeiro fechando a loja', 'Dario correndo pelo portão com uma bolsa pesada de couro, quase perdendo o fechamento das portas', 'O condutor rasgando um bilhete'],
        a: 1,
        e: '"seeing Dario sprint past the gate with a heavy leather bag at 10:26, barely catching the closing doors."'
      }
    ]
  },
  {
    id: 'read-v4-b1-4',
    title: 'Scene: The Backup Server Room',
    level: 'B1',
    category: 'Legenda de Filme',
    theme: 'Diálogo de suspense técnico em sala de servidores',
    objective: 'Acompanhar ritmo de diálogo, phrasal verbs (run out of, pull off, lock down) e instruções urgentes.',
    keywords: ['override', 'firewall', 'run out of', 'pull off', 'lockdown'],
    content: `NINA: [whispering] The badge scanner blinked amber. We've got ninety seconds before the floor enters automatic lockdown.
RAFAEL: Relax — I'm already inside the backup rack. Hand me the blue drive before I run out of time.
NINA: Here! Wait, isn't that firewall encrypted with rotating keys?
RAFAEL: Normally, yes. Luckily, the night crew forgot to patch the legacy maintenance port after Tuesday's drill.
NINA: Hold on — footsteps in the east corridor! Someone's heading straight toward this glass door.
RAFAEL: Keep watch and don't touch the lights. Progress is at eighty percent... ninety... done! Unplug the cable and follow me down the service stairs.
NINA: I can't believe we actually pulled that off without setting off a single silent alarm.`,
    questions: [
      {
        p: 'Por que Rafael conseguiu contornar a proteção normalmente criptografada?',
        o: ['Porque ele roubou a senha do diretor', 'Porque a equipe da noite esqueceu de atualizar a porta antiga de manutenção após o teste de terça', 'Porque a energia do prédio caiu'],
        a: 1,
        e: '"the night crew forgot to patch the legacy maintenance port after Tuesday\'s drill."'
      },
      {
        p: 'Quanto tempo eles tinham antes do bloqueio automático do andar?',
        o: ['Noventa segundos', 'Oito minutos', 'Trinta segundos'],
        a: 0,
        e: '"We\'ve got ninety seconds before the floor enters automatic lockdown."'
      },
      {
        p: 'O que Nina expressa na última fala com "we actually pulled that off"?',
        o: ['Que eles precisaram puxar um cabo pesado', 'Que o plano falhou no final', 'Surpresa por terem conseguido realizar algo tão difícil sem disparar nenhum alarme'],
        a: 2,
        e: '"pull off" = conseguir realizar algo difícil com sucesso.'
      }
    ]
  },

  // ===================== B2 (4 textos) =====================
  {
    id: 'read-v4-b2-1',
    title: 'B-Trees, Indexes, and Why Full Table Scans Hurt',
    level: 'B2',
    category: 'Documentação Técnica',
    theme: 'Arquitetura e performance de bancos de dados SQL',
    objective: 'Interpretar trade-offs técnicos (whereas, overhead, at the expense of, bottleneck) em documentação B2.',
    keywords: ['index', 'scan', 'overhead', 'latency', 'trade-off'],
    content: `A query that returns in two milliseconds during local development can easily grind a production database to a halt once a table reaches twenty million rows. Without an appropriate index, the database engine must perform a full table scan — inspecting every single record on disk until it finds matching entries.

Adding a B-Tree index lets the engine narrow the search logarithmically, jumping directly to the relevant leaf pages in a handful of disk reads. Yet indexes are never free: faster reads come directly at the expense of write overhead and extra storage. Every INSERT, UPDATE, or DELETE must keep all associated index trees balanced and consistent. Whereas a read-heavy analytics table benefits dramatically from composite indexes, an event log receiving thousands of writes per second can suffer severe latency spikes if over-indexed. Good schema design therefore treats every index as a measured trade-off backed by real execution plans, rather than a blind cure for slow endpoints.`,
    questions: [
      {
        p: 'Por que uma consulta rápida no ambiente local pode travar o banco em produção?',
        o: ['Porque sem índice adequado o banco precisa fazer um full table scan em milhões de linhas', 'Porque B-Trees não funcionam em produção', 'Porque o banco local ignora chaves primárias'],
        a: 0,
        e: '"Without an appropriate index, the database engine must perform a full table scan — inspecting every single record on disk".'
      },
      {
        p: 'Qual é o custo ("trade-off") de criar índices em excesso em uma tabela de logs com milhares de escritas por segundo?',
        o: ['As leituras param de retornar dados corretos', 'Aumenta o custo de escrita e o uso de espaço, pois toda alteração precisa atualizar e balancear cada árvore de índice', 'O banco converte automaticamente tudo em arquivos de texto'],
        a: 1,
        e: '"faster reads come directly at the expense of write overhead and extra storage. Every INSERT, UPDATE, or DELETE must keep all associated index trees balanced".'
      },
      {
        p: 'Em que um bom design de esquema deve basear a criação de índices, segundo o texto?',
        o: ['Em adicionar um índice para absolutamente todas as colunas', 'Em remover todos os índices de tabelas analíticas', 'Em trade-offs medidos com planos reais de execução ("real execution plans")'],
        a: 2,
        e: '"treats every index as a measured trade-off backed by real execution plans".'
      }
    ]
  },
  {
    id: 'read-v4-b2-2',
    title: 'The Memory Archivist of Kepler-9',
    level: 'B2',
    category: 'Ficção Científica',
    theme: 'Ética tecnológica e arquivos neurais',
    objective: 'Compreender concessão (despite, nonetheless), nuances éticas e inferências em narrativa de ficção científica.',
    keywords: ['archive', 'corrupted', 'nonetheless', 'consent', 'echo'],
    content: `On Kepler-9, colonists who worked deep-shaft ice drills were required to back up their short-term sensory logs before every shift. Officially, the archive existed solely to diagnose decompression injuries; nonetheless, rumors persisted that corporate auditors combed through private recordings whenever a safety dispute reached arbitration.

As the station's senior archivist, Toma had spent six years repairing corrupted memory frames without ever questioning their origin. That routine shattered the evening he restored a damaged file belonging to Engineer Velasquez, who had vanished during an alleged tunnel collapse in Sector Seven. Despite the official report blaming equipment failure, the recovered audio echo captured two unmistakable sounds seconds before the blast: a calm voice overriding the blast-door lock from the control deck, followed by the metallic click of a manual seal. Toma stared at the waveform, fully aware that reporting the discrepancy would end his career — yet deleting it would make him an accomplice.`,
    questions: [
      {
        p: 'Qual era o propósito oficial do arquivo de registros sensoriais e o que diziam os rumores?',
        o: ['Oficialmente era entretenimento; rumores diziam que era um backup de mapas', 'Oficialmente era para treinar novatos; rumores diziam que apagava memórias', 'Oficialmente era para diagnosticar lesões por descompressão; rumores diziam que auditores vasculhavam gravações privadas em disputas'],
        a: 2,
        e: '"Officially, the archive existed solely to diagnose decompression injuries; nonetheless, rumors persisted that corporate auditors combed through private recordings..."'
      },
      {
        p: 'O que o áudio recuperado revelou que contradizia o relatório oficial sobre Velasquez?',
        o: ['Que alguém anulou a trava da porta blindada a partir do convés de controle segundos antes da explosão', 'Que Velasquez esqueceu de ligar a broca de gelo', 'Que o arquivo estava completamente vazio'],
        a: 0,
        e: '"a calm voice overriding the blast-door lock from the control deck, followed by the metallic click of a manual seal."'
      },
      {
        p: 'Qual dilema moral Toma enfrenta no final do texto?',
        o: ['Escolher entre mudar de setor ou voltar à Terra', 'Denunciar a discrepância e arruinar sua carreira, ou apagar o arquivo e se tornar cúmplice', 'Publicar os dados na rede de entretenimento da colônia'],
        a: 1,
        e: '"reporting the discrepancy would end his career — yet deleting it would make him an accomplice."'
      }
    ]
  },
  {
    id: 'read-v4-b2-3',
    title: 'How Sound Design Directs Attention in Cinema',
    level: 'B2',
    category: 'Artigo',
    theme: 'Edição de som, silêncio e tensão no cinema',
    objective: 'Analisar explicações estéticas B2 sobre percepção audiovisual e vocabulário cinematográfico.',
    keywords: ['foley', 'cue', 'anticipation', 'convey', 'dread'],
    content: `Ask most moviegoers what makes a thriller unforgettable, and they will cite cinematography, lighting, or a dramatic twist. Yet film editors know that roughly half of a scene's emotional grip comes from what audiences hear — and, crucially, from what suddenly goes silent.

Long before a threat appears on camera, subtle foley layers prepare the viewer's nervous system. The faint creak of floorboards, a low hum beneath the dialogue, or an abrupt drop in ambient street noise can convey dread far more effectively than a loud orchestral sting. Filmmakers also use audio cues to bridge cuts seamlessly: letting the next scene's rain begin two seconds before the visual transition guides the eye smoothly without jarring the viewer. Paradoxically, when every explosion is cranked to maximum volume, nothing feels impactful anymore. Restraint — saving silence for the moment right before impact — is what turns ordinary footage into genuine anticipation.`,
    questions: [
      {
        p: 'Como o texto explica a técnica de iniciar o som da próxima cena dois segundos antes do corte visual?',
        o: ['Serve para economizar tempo de edição', 'Conduz o olhar e costura a transição de forma suave, sem causar choque no espectador', 'Serve para esconder falhas de iluminação'],
        a: 1,
        e: '"letting the next scene\'s rain begin two seconds before the visual transition guides the eye smoothly without jarring the viewer."'
      },
      {
        p: 'Qual paradoxo o autor aponta sobre cenas de ação em que toda explosão fica no volume máximo?',
        o: ['O cinema precisa reduzir a luz da sala', 'As legendas desaparecem da tela', 'Nada mais parece impactante, pois falta contraste e contenção ("restraint")'],
        a: 2,
        e: '"when every explosion is cranked to maximum volume, nothing feels impactful anymore. Restraint... is what turns ordinary footage into genuine anticipation."'
      },
      {
        p: 'De acordo com o texto, o que costuma transmitir pavor ("dread") com mais eficácia do que um impacto orquestral alto?',
        o: ['Camadas sutis de foley, um ruído baixo sob o diálogo ou o sumiço repentino do som ambiente', 'Aumentar o brilho das legendas', 'Colocar narração explicando o perigo'],
        a: 0,
        e: '"The faint creak of floorboards, a low hum beneath the dialogue, or an abrupt drop in ambient street noise can convey dread far more effectively".'
      }
    ]
  },
  {
    id: 'read-v4-b2-4',
    title: 'Chronicle of the Glass Citadel',
    level: 'B2',
    category: 'Jogo / Lore',
    theme: 'Política de facções e cerco em fantasia',
    objective: 'Interpretar condições formais (provided that, prior to), relações diplomáticas e traição em lore denso.',
    keywords: ['treaty', 'siege', 'provided that', 'faction', 'betrayal'],
    content: `Built atop a volcanic ridge, the Glass Citadel withstood three centuries of border skirmishes not because its walls were unbreakable, but because its guildmasters controlled the valley's sole aqueduct. Prior to the Ash War, rival northern houses reluctantly respected the neutrality treaty, provided that grain caravans were granted safe passage across the high bridges every autumn.

That fragile balance collapsed during the drought of year 412. Desperate to preserve their reservoirs, the Citadel's inner faction secretly diverted water toward their own prism forges while blaming southern raiders for the dry riverbeds. When scouts from House Veyra uncovered the sealed sluice gates, indignation spread faster than wildfire. Even former allies refused to honor the treaty's defense clause, arguing that a pact broken in secret carried no moral weight. By winter, the fortress stood illuminated by its own furnaces yet surrounded on all four approaches — a monument to the cost of mistaking cleverness for trust.`,
    questions: [
      {
        p: 'Sob qual condição as casas do norte aceitavam respeitar o tratado de neutralidade antes da Guerra das Cinzas?',
        o: ['Desde que recebessem ouro das forjas todo inverno', 'Desde que os muros da cidadela fossem demolidos', 'Contanto que caravanas de grãos tivessem passagem segura pelas pontes altas todo outono'],
        a: 2,
        e: '"provided that grain caravans were granted safe passage across the high bridges every autumn."'
      },
      {
        p: 'O que a facção interna da Cidadela fez secretamente durante a seca do ano 412?',
        o: ['Abriu todas as comportas para inundar o vale', 'Desviou água para suas próprias forjas de prisma e culpou invasores do sul pelos leitos secos', 'Vendeu o aqueduto para a Casa Veyra'],
        a: 1,
        e: '"secretly diverted water toward their own prism forges while blaming southern raiders for the dry riverbeds."'
      },
      {
        p: 'Por que até antigos aliados se recusaram a defender a fortaleza no inverno?',
        o: ['Argumentaram que um pacto quebrado em segredo não tinha peso moral', 'Porque o inverno congelou as estradas de acesso', 'Porque nunca assinaram o tratado'],
        a: 0,
        e: '"arguing that a pact broken in secret carried no moral weight."'
      }
    ]
  },

  // ===================== C1 (3 textos) =====================
  {
    id: 'read-v4-c1-1',
    title: 'Eventual Consistency and the Illusion of Now',
    level: 'C1',
    category: 'Documentação Técnica',
    theme: 'Sistemas distribuídos, replicação e consistência eventual',
    objective: 'Dominar prosa arquitetural C1 com insofar as, thereby, inversões e precisão sobre trade-offs distribuídos.',
    keywords: ['stale', 'partition', 'insofar as', 'thereby', 'convergence'],
    content: `Developers raised on single-node relational databases instinctively assume there is a single, unambiguous "now" shared by every client. In geo-distributed systems, however, the speed of light turns that intuition into an expensive illusion. Coordinating synchronous consensus across continents adds hundreds of milliseconds to every write, and during a network partition a strongly consistent cluster must reject requests altogether rather than risk diverging state.

Many large-scale platforms therefore embrace eventual consistency — allowing regional replicas to accept updates independently and exchange deltas asynchronously, thereby preserving low latency and high availability. This bargain works remarkably well insofar as the domain tolerates briefly stale reads, such as social feeds, view counters, or collaborative annotations merged via conflict-free data types. Rarely is the trade-off purely technical, though: product designers must decide what users see while replicas are still converging. Masking temporary divergence behind optimistic UI updates feels effortless when conflicts resolve cleanly, yet poorly modeled invariants — like double-spending an account balance — demand strict coordination no matter how inconvenient physics happens to be.`,
    questions: [
      {
        p: 'O que um cluster estritamente consistente precisa fazer durante uma partição de rede, segundo o texto?',
        o: ['Aceitar todas as escritas localmente sem validar', 'Rejeitar requisições para não correr o risco de estado divergente', 'Apagar réplicas antigas automaticamente'],
        a: 1,
        e: '"during a network partition a strongly consistent cluster must reject requests altogether rather than risk diverging state."'
      },
      {
        p: 'Em que medida ("insofar as") a consistência eventual funciona muito bem?',
        o: ['Na medida em que o domínio tolera leituras brevemente desatualizadas (stale), como feeds ou contadores', 'Apenas em sistemas financeiros com saldo bancário', 'Somente quando todos os clientes estão no mesmo data center'],
        a: 0,
        e: '"insofar as the domain tolerates briefly stale reads, such as social feeds, view counters, or collaborative annotations".'
      },
      {
        p: 'Por que o autor afirma que o trade-off raramente é puramente técnico?',
        o: ['Porque a velocidade da luz muda conforme o navegador', 'Porque bancos relacionais não suportam replicação', 'Porque designers de produto também precisam decidir o que o usuário vê enquanto as réplicas convergem, e invariantes críticos ainda exigem coordenação estrita'],
        a: 2,
        e: '"product designers must decide what users see while replicas are still converging... poorly modeled invariants — like double-spending an account balance — demand strict coordination".'
      }
    ]
  },
  {
    id: 'read-v4-c1-2',
    title: 'The Detective Who Refused Easy Confessions',
    level: 'C1',
    category: 'Conto / Mistério',
    theme: 'Conto policial literário e viés de confirmação',
    objective: 'Compreender inversões condicionais (Were it not for...), nuances de credibilidade e subtexto C1.',
    keywords: ['plausible', 'coerced', 'discrepancy', 'scrutiny', 'unravel'],
    content: `Nothing made Detective Halvorsen more suspicious than a confession delivered too smoothly. Throughout twenty years on the precinct, she had learned that guilty suspects usually stumble over petty timelines, whereas rehearsed stories glide past contradictions like oiled glass.

When the night watchman signed a crisp three-page admission to stealing the museum's silver astrolabe, her colleagues celebrated an early weekend. Were it not for a single margin note in the evidence inventory, the case would have closed by noon. The watchman had described prying open the velvet case with a flat screwdriver and tossing the tool into the harbor canal; yet microscopic scrutiny of the brass hinges showed zero tool marks — only fresh chemical residue from a specialized solvent locked inside the curator's restoration lab. Once Halvorsen noticed that discrepancy, the entire narrative began to unravel. Someone had paid a desperate man to absorb the blame, counting on the precinct's eagerness for a neat, plausible ending to keep the real thief safely beyond reach.`,
    questions: [
      {
        p: 'Por que uma confissão excessivamente fluida deixava a detetive Halvorsen desconfiada?',
        o: ['Porque suspeitos reais costumam tropeçar em detalhes de horário, enquanto histórias ensaiadas deslizam sobre contradições', 'Porque ninguém costuma assinar documentos de três páginas', 'Porque ela não gostava de encerrar casos na sexta-feira'],
        a: 0,
        e: '"guilty suspects usually stumble over petty timelines, whereas rehearsed stories glide past contradictions like oiled glass."'
      },
      {
        p: 'Qual evidência desmontou a confissão do vigia noturno?',
        o: ['A chave de fenda foi encontrada no bolso do curador', 'As câmeras mostraram que o vigia não estava no museu', 'As dobradiças não tinham nenhuma marca de ferramenta, apenas resíduo químico de um solvente restrito ao laboratório do curador'],
        a: 2,
        e: '"microscopic scrutiny of the brass hinges showed zero tool marks — only fresh chemical residue from a specialized solvent locked inside the curator\'s restoration lab."'
      },
      {
        p: 'O que significa a estrutura invertida "Were it not for a single margin note..."?',
        o: ['Ela não encontrou nenhuma anotação na margem', 'Se não fosse por uma única anotação na margem, o caso teria sido encerrado ao meio-dia', 'Apesar da anotação na margem, o caso foi arquivado'],
        a: 1,
        e: '"Were it not for..." é a inversão formal C1 de "If it were not for..." (Se não fosse por...).'
      }
    ]
  },
  {
    id: 'read-v4-c1-3',
    title: 'Why Emergent Systems Outlive Scripted Spectacle',
    level: 'C1',
    category: 'Artigo',
    theme: 'Ensaio analítico sobre game design sistêmico',
    objective: 'Interpretar argumentação ensaística C1 com albeit, not only... but also, backfire e vocabulário crítico.',
    keywords: ['emergent', 'albeit', 'scripted', 'agency', 'longevity'],
    content: `Blockbuster trailers almost always showcase lavishly choreographed set pieces: collapsing skyscrapers, synchronized explosions, and camera sweeps worthy of a summer film. Such spectacle undeniably dazzles on a first playthrough, albeit at a steep hidden cost. Because scripted sequences rely on tightly controlled triggers, deviating even slightly from the designer's intended corridor can backfire, shattering immersion with invisible walls or abrupt failure screens.

By contrast, games built around interacting rules — fire spreading across dry grass, wind altering arrow trajectories, or rival factions reacting dynamically to player shortages — trade cinematic polish for genuine agency. Not only do systemic worlds invite players to invent solutions the developers never explicitly anticipated, but they also generate personal stories no writer could script in advance. Years after release, communities rarely dissect a linear cutscene frame by frame; instead, they swap accounts of absurd improvisations that somehow worked. Tightly authored spectacle may sell millions of copies during launch week, yet it is coherent, responsive rulesets that quietly secure a game's cultural longevity.`,
    questions: [
      {
        p: 'Qual custo oculto das sequências altamente roteirizadas o ensaio destaca?',
        o: ['Elas não funcionam em telas widescreen', 'Elas impedem a existência de trilhas sonoras', 'Desviar minimamente do caminho planejado pode sair pela culatra, quebrando a imersão com paredes invisíveis ou falhas bruscas'],
        a: 2,
        e: '"deviating even slightly from the designer\'s intended corridor can backfire, shattering immersion with invisible walls or abrupt failure screens."'
      },
      {
        p: 'Que dupla vantagem os mundos sistêmicos oferecem na frase com "Not only... but also"?',
        o: ['Gráficos mais baratos e downloads menores', 'Convidam jogadores a inventar soluções não previstas pelos devs e geram histórias pessoais impossíveis de roteirizar previamente', 'Eliminam a necessidade de testes e garantem vendas na estreia'],
        a: 1,
        e: '"Not only do systemic worlds invite players to invent solutions... but they also generate personal stories no writer could script in advance."'
      },
      {
        p: 'Qual é a conclusão do autor sobre longevidade cultural nos jogos?',
        o: ['Espetáculo roteirizado vende bem na estreia, mas regras coerentes e responsivas são o que sustenta a longevidade cultural ao longo dos anos', 'Cutscenes lineares são o único fator que mantém comunidades ativas', 'Sistemas emergentes nunca precisam de regras coerentes'],
        a: 0,
        e: '"Tightly authored spectacle may sell millions of copies during launch week, yet it is coherent, responsive rulesets that quietly secure a game\'s cultural longevity."'
      }
    ]
  }
];
