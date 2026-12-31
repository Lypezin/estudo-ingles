import type { DeepLessonUnit } from '../lessons';

export const Q1_DEEP_LESSONS: Record<number, Partial<DeepLessonUnit>> = {
  5: {
    whatYouWillLearn:
      "Reconhecer negações e perguntas no passado com did/didn't, o uso enfático de did na afirmativa e projeções de futuro com will, 'll e won't.",
    whyItMatters:
      "Changelogs, alertas de deploy, diálogos de filmes e avisos de missão usam didn't e won't o tempo todo; confundir won't com want ou perder um 'll rápido inverte consequências inteiras em tela.",
    grammarStructure:
      "[Sujeito + didn't + verbo base] · [Did + sujeito + verbo base?] · [Sujeito + DID + verbo base (ênfase)] · [Sujeito + will / 'll / won't + verbo base]",
    forms: {
      affirmative: "I did check the logs, and the next hotfix will restore your progress.",
      negative: "The patch didn't break local saves, and it won't reset your bindings.",
      interrogative: "Did the server reboot cleanly, and will the queue stay open?"
    },
    highlightedSentence: {
      sentence:
        "I did back up the config, so the update won't erase settings — it'll migrate them automatically.",
      parts: [
        { token: 'did back up', meaning: 'ênfase no passado afirmativo ("fiz backup SIM")' },
        { token: "won't erase", meaning: 'futuro negativo ("não vai apagar"), nunca "querer"' },
        { token: "it'll migrate", meaning: 'contração rápida de "it will" ("vai migrar")' }
      ]
    },
    examples: {
      simple: [
        "She didn't call yesterday, so I'll check my messages later.",
        'Ela não ligou ontem, então vou checar minhas mensagens mais tarde.'
      ],
      intermediate: [
        "Did the benchmark finish already, or will it take another hour?",
        'O benchmark já terminou, ou vai levar mais uma hora?'
      ],
      game: [
        "Leaving the dungeon now will forfeit bonus loot, and the boss won't respawn until dawn.",
        'Sair da masmorra agora vai anular o saque bônus, e o chefe não vai ressurgir até o amanhecer.'
      ],
      movie: [
        "You didn't lock the back door! — I did lock it, I swear, and they won't get far.",
        'Você não trancou a porta dos fundos! — Eu tranquei SIM, eu juro, e eles não vão longe.'
      ],
      tech: [
        "The hotfix didn't touch the database schema, so existing queries will keep running without changes.",
        'O hotfix não mexeu no esquema do banco, então consultas existentes continuarão rodando sem alterações.'
      ]
    },
    comparisonNote:
      "Won't (= will not, futuro negativo/recusa) ≠ want (querer). Em perguntas/negações com did/didn't, o verbo principal volta à forma base (didn't go, não didn't went). Já na afirmativa, did + verbo base dá ênfase forte contra uma dúvida.",
    commonBrazilianErrors: [
      'Ler "won\'t" como "want" ("She won\'t help" = ela não vai ajudar, não "ela quer ajudar").',
      'Estranhar o "did" no meio de uma frase afirmativa ("I did read it" = "Eu li sim!").',
      'Deixar escapar contrações rápidas como "it\'ll", "we\'ll" e "that\'ll" em legendas velozes.'
    ],
    visualSummary: [
      "did / didn't marcam passado e devolvem o verbo seguinte à forma base",
      "Sujeito + DID + verbo = ênfase forte (\"fez SIM\")",
      "will / 'll = vai acontecer · won't = não vai (jamais confundir com want)"
    ]
  },

  6: {
    whatYouWillLearn:
      'Interpretar planos e iminência imediata (going to, gonna, be about to) e decifrar perguntas com Wh- e combinações de How (how long, how far, how come, whose).',
    whyItMatters:
      'Em séries, cutscenes e reuniões técnicas legendadas, quase ninguém fala "going to" pausado — aparece "gonna", "about to" em momentos de urgência e "how come" no lugar de "why".',
    grammarStructure:
      '[be + going to / gonna + verbo] · [be + about to + verbo (segundos)] · [How + adjetivo/come + frase] · [Whose + substantivo]',
    forms: {
      affirmative: "The cluster is about to restart, and we're gonna monitor the metrics.",
      negative: "This patch isn't going to change the story or reset rankings.",
      interrogative: "How long does the raid take, and how come nobody checked whose key opened the vault?"
    },
    highlightedSentence: {
      sentence:
        "How come nobody warned us the bridge is about to collapse? We're gonna miss the evac chopper.",
      parts: [
        { token: 'How come', meaning: 'equivale a "por que / como assim" (sem inverter o verbo)' },
        { token: 'is about to collapse', meaning: 'iminência imediata ("está prestes a desabar")' },
        { token: "We're gonna", meaning: 'contração de "we are going to" ("nós vamos")' }
      ]
    },
    examples: {
      simple: [
        'How far is the station, and when is the next bus going to arrive?',
        'Quão longe fica a estação, e quando o próximo ônibus vai chegar?'
      ],
      intermediate: [
        "How long is the maintenance window going to last tonight?",
        'Quanto tempo a janela de manutenção vai durar hoje à noite?'
      ],
      game: [
        "Watch the gauge — the boss is about to enter phase two! Whose turret is still active?",
        'Olhe a barra — o chefe está prestes a entrar na fase dois! A torre de quem ainda está ativa?'
      ],
      movie: [
        "How come you didn't tell me they're gonna close the harbor before midnight?",
        'Como assim você não me contou que eles vão fechar o porto antes da meia-noite?'
      ],
      tech: [
        "The certificate is about to expire, so the gateway is going to reject untrusted calls.",
        'O certificado está prestes a expirar, então o gateway vai rejeitar chamadas não confiáveis.'
      ]
    },
    comparisonNote:
      'Going to / gonna = plano ou previsão geral; be about to = vai acontecer em segundos! Whose (de quem, posse) ≠ who\'s (who is / who has). How come...? significa "Por que / como assim?" e usa ordem direta (How come it failed?), sem auxiliar invertido.',
    commonBrazilianErrors: [
      'Traduzir "how come" literalmente como "como vir" em vez de "por que / como assim".',
      'Confundir "whose" (posse: de quem) com "who\'s" (quem é / quem está).',
      'Ler "is about to" como "é sobre" em vez de "está prestes a".'
    ],
    visualSummary: [
      'gonna = going to (plano/previsão) · be about to = a qualquer segundo',
      'how long (tempo) · how far (distância) · how come (por que / como assim)',
      'whose + substantivo = posse ("de quem") ≠ who\'s ("quem é")'
    ]
  },

  7: {
    whatYouWillLearn:
      'Separar com precisão causa (because, because of, since), finalidade (to + verbo, in order to) e consequência (so) em frases compostas.',
    whyItMatters:
      'Em postmortems de engenharia, relatórios de bugs e guias de RPG, misturar o motivo de um problema com o objetivo de uma ação gera decisões e interpretações opostas ao texto.',
    grammarStructure:
      '[Causa: because + frase / because of + substantivo / Since + frase] · [Finalidade: (in order) to + verbo] · [Consequência: so + resultado]',
    forms: {
      affirmative: 'We cached the response to reduce latency because the upstream API slowed down.',
      negative: "Since the client didn't retry, the upload failed because of a brief timeout.",
      interrogative: 'Did you lower shadow quality to boost FPS, or because your GPU overheated?'
    },
    highlightedSentence: {
      sentence:
        'Since the server crashed because of a memory leak, the team added a cap to prevent downtime.',
      parts: [
        { token: 'Since', meaning: 'no início da frase, indica causa ("já que / visto que")' },
        { token: 'because of a memory leak', meaning: 'motivo seguido de substantivo ("por causa de...")' },
        { token: 'to prevent downtime', meaning: 'finalidade/objetivo ("para evitar indisponibilidade")' }
      ]
    },
    examples: {
      simple: [
        'I bought a desk lamp to read better at night because the room was dim.',
        'Comprei uma luminária de mesa para ler melhor à noite porque o quarto estava escuro.'
      ],
      intermediate: [
        'Since the flight was delayed because of fog, we took a train so we would arrive on time.',
        'Já que o voo atrasou por causa da neblina, pegamos um trem para chegarmos a tempo.'
      ],
      game: [
        'Use frost arrows to slow the giant, since melee hits bounce off because of its stone armor.',
        'Use flechas de gelo para desacelerar o gigante, já que golpes corpo a corpo ricocheteiam por causa da armadura de pedra.'
      ],
      movie: [
        "I came all this way to warn you, so grab your bag — we're leaving because they traced the call.",
        'Vim até aqui para avisar você, então pegue sua mochila — vamos sair porque rastrearam a ligação.'
      ],
      tech: [
        'In order to isolate failures, the service splits queues so one slow tenant cannot block the rest.',
        'Para isolar falhas, o serviço divide as filas de modo que um cliente lento não bloqueie o resto.'
      ]
    },
    comparisonNote:
      'Because pede frase completa com verbo ("because it lagged"); because of pede substantivo ("because of the lag"). Since no início da frase explicando decisão significa "já que" (causa), e não "desde" (tempo). To + verbo mostra objetivo; so mostra consequência.',
    commonBrazilianErrors: [
      'Traduzir todo "since" como "desde", ignorando o uso causal super comum ("já que / uma vez que").',
      'Inverter causa ("because") e finalidade ("to + verbo") em perguntas de interpretação.',
      'Confundir "so" de consequência ("então/por isso") com "so" de intensidade ("tão": "so fast").'
    ],
    visualSummary: [
      'Causa: because (+ verbo) · because of (+ substantivo) · since (já que)',
      'Finalidade/Objetivo: to + verbo · in order to + verbo',
      'Consequência: so (então / por isso)'
    ]
  },

  8: {
    whatYouWillLearn:
      'Consolidar os tempos básicos do nível A2 e substituir a leitura palavra por palavra pelo reconhecimento de blocos prontos de sentido (chunks) e pela Regra dos 3x.',
    whyItMatters:
      'Quem decifra uma palavra por vez trava em legendas de 120+ WPM e cansa no segundo parágrafo de uma documentação; ler em blocos libera memória para entender a lógica geral.',
    grammarStructure:
      '[Bloco de Tempo/Condição] + [Sujeito + Verbo Principal] + [Bloco de Finalidade / Motivo]',
    forms: {
      affirmative: 'A few days ago, we switched the build tool in order to speed up local tests.',
      negative: "Don't stop for every rare word unless it blocks the meaning of the scene.",
      interrogative: 'How long does it take to scan a whole paragraph without pausing?'
    },
    highlightedSentence: {
      sentence:
        'A few days ago, the team refactored the query in order to cut load time without breaking old clients.',
      parts: [
        { token: 'A few days ago', meaning: 'bloco temporal lido de uma vez ("há alguns dias")' },
        { token: 'in order to cut load time', meaning: 'bloco de finalidade ("para reduzir o tempo de carga")' },
        { token: 'without breaking', meaning: 'bloco pós-preposição com -ing ("sem quebrar")' }
      ]
    },
    examples: {
      simple: [
        'At the end of the day, short daily sessions beat long weekend marathons.',
        'No fim das contas, sessões diárias curtas vencem maratonas longas de fim de semana.'
      ],
      intermediate: [
        'Once you finish reading the full sentence, most unknown words make sense from context.',
        'Assim que você termina de ler a frase inteira, a maioria das palavras desconhecidas faz sentido pelo contexto.'
      ],
      game: [
        'Before the ambush started, the scout spotted fresh tracks leading toward the eastern ruins.',
        'Antes de a emboscada começar, o batedor avistou pegadas frescas levando às ruínas orientais.'
      ],
      movie: [
        "Hold on — we'll figure it out as soon as we get there, so there's no need to panic yet.",
        'Calma — a gente resolve assim que chegar lá, então não há necessidade de pânico ainda.'
      ],
      tech: [
        'For the most part, scanning the error trace first saves more time than reading the entire manual.',
        'Na maior parte das vezes, examinar o stack trace primeiro economiza mais tempo do que ler o manual inteiro.'
      ]
    },
    comparisonNote:
      'Leitura palavra por palavra traduz 12 peças soltas e perde o fio; leitura em chunks agrupa em 3 blocos: [quando/por quê] + [quem fez o quê] + [com qual efeito]. Use a Regra dos 3x: só consulte um termo se travar a cena ou repetir 3 vezes.',
    commonBrazilianErrors: [
      'Pausar a série ou abrir o tradutor na primeira palavra desconhecida sem ler até o ponto final.',
      'Traduzir expressões fixas ("at the end of the day", "in order to") peça por peça.',
      'Voltar os olhos para reler a mesma linha por insegurança, quebrando o ritmo natural.'
    ],
    visualSummary: [
      'Leia em blocos prontos (a few days ago · in order to · as soon as · no need to)',
      'Termine a frase até o ponto final antes de decidir se precisa consultar algo',
      'Regra dos 3x: consulte apenas o que trava a cena ou reaparece 3 vezes'
    ]
  },

  9: {
    whatYouWillLearn:
      'Captar viradas de sentido com but, however, although, even though, yet contrastivo e o though posicionado no final de falas informais.',
    whyItMatters:
      'Em reviews de jogos, discussões técnicas (RFCs, issues no GitHub) e diálogos de cinema, a conclusão real do autor quase sempre chega imediatamente depois de um conector de contraste.',
    grammarStructure:
      '[Although / Even though + concessão, + fato principal] · [Ideia A; however / yet + virada B] · [Fala B, though.]',
    forms: {
      affirmative: 'Although the build passed locally, it failed in CI; the fix was tiny, though.',
      negative: "The weapon isn't fast, yet it still breaks heavy shields in two strikes.",
      interrogative: 'Is the new engine stable, even though it still drops frames on older GPUs?'
    },
    highlightedSentence: {
      sentence:
        'Although the migration looked risky, it went smoothly; the docs remain outdated, though.',
      parts: [
        { token: 'Although', meaning: 'abre uma concessão ("embora") antes do resultado principal' },
        { token: 'it went smoothly', meaning: 'fato principal que vence a ressalva ("correu bem")' },
        { token: 'though', meaning: 'no fim da frase, introduz ressalva informal ("porém / apesar disso")' }
      ]
    },
    examples: {
      simple: [
        'The book was short; however, the ending stayed with me for weeks.',
        'O livro era curto; porém, o final ficou comigo por semanas.'
      ],
      intermediate: [
        'Even though the library looks minimal, it handles complex edge cases cleanly.',
        'Mesmo que a biblioteca pareça minimalista, ela lida bem com casos de borda complexos.'
      ],
      game: [
        'Simple controls, yet endlessly challenging — the stealth route feels tense, though.',
        'Controles simples, porém infinitamente desafiadores — a rota furtiva parece tensa, no entanto.'
      ],
      movie: [
        "That plan was completely reckless. Worked like a charm, though!",
        'Aquele plano foi totalmente imprudente. Funcionou perfeitamente, apesar disso!'
      ],
      tech: [
        'Compression lowers bandwidth costs; however, it adds slight CPU overhead under peak load.',
        'Compressão reduz custos de banda; porém, adiciona um leve custo de CPU sob carga de pico.'
      ]
    },
    comparisonNote:
      'Although / even though introduzem o fato cedido (concessão); however e yet introduzem a virada principal. Atenção dupla: "yet" entre duas ideias = "porém" (não "ainda"), e "though" no final da frase equivale a "mas / apesar disso".',
    commonBrazilianErrors: [
      'Ignorar o "though" no final de uma legenda ("Great view, though") e perder o contraste.',
      'Confundir "yet" contrastivo ("small, yet powerful" = pequeno, porém poderoso) com "ainda não".',
      'Confundir grafia e sentido de "though" (embora), "thought" (pensou) e "through" (através).'
    ],
    visualSummary: [
      'although / even though = embora (preparam uma virada na segunda metade)',
      'however / yet (entre ideias) = porém / contudo',
      '..., though (no fim da fala) = mas / apesar disso (campeão de legendas)'
    ]
  },

  10: {
    whatYouWillLearn:
      'Diferenciar limites exatos de tempo: duração contínua (until/till), prazo limite (by), intervalo fechado (within) e extensão de período (during vs. throughout).',
    whyItMatters:
      'Objetivos de missão em jogos, SLAs, expiração de tokens e instruções de filmes mudam completamente de regra dependendo de uma única preposição temporal.',
    grammarStructure:
      '[until / till = ação contínua até o marco] · [by = concluir antes ou no marco] · [within = dentro do prazo] · [during / throughout = durante / ao longo de todo]',
    forms: {
      affirmative: 'Keep the portal open until dawn, and send the report by 9 a.m.',
      negative: "Don't reboot the node during the backup; the token isn't valid after midnight.",
      interrogative: 'Will the session expire within fifteen minutes, or stay active throughout the day?'
    },
    highlightedSentence: {
      sentence:
        'The trial stays active until Friday, so confirm your upgrade by Thursday to receive support within two hours.',
      parts: [
        { token: 'until Friday', meaning: 'continuidade sem interrupção até sexta-feira' },
        { token: 'by Thursday', meaning: 'prazo máximo (quinta ou antes, nunca depois)' },
        { token: 'within two hours', meaning: 'dentro do intervalo de até duas horas' }
      ]
    },
    examples: {
      simple: [
        'Stay inside until the rain stops, and finish the call before dinner.',
        'Fique lá dentro até a chuva parar e termine a ligação antes do jantar.'
      ],
      intermediate: [
        'Performance stayed steady throughout the stress test, despite a brief spike during minute four.',
        'O desempenho ficou estável ao longo de todo o teste de estresse, apesar de um pico breve durante o minuto quatro.'
      ],
      game: [
        'Defend the beacon until extraction finishes, and clear the wave within 90 seconds for a gold rank.',
        'Defenda o sinalizador até a extração terminar e limpe a onda dentro de 90 segundos para nota ouro.'
      ],
      movie: [
        "Wait right here till I give the signal — if I'm not back by ten, leave without me.",
        'Espere bem aqui até eu dar o sinal — se eu não voltar até as dez, vá embora sem mim.'
      ],
      tech: [
        'One-time links expire within ten minutes; deprecated endpoints remain online until June and must be replaced by July 1.',
        'Links de uso único expiram dentro de dez minutos; endpoints obsoletos ficam no ar até junho e devem ser substituídos até 1º de julho.'
      ]
    },
    comparisonNote:
      'Until / till indica algo que continua acontecendo até um ponto ("Wait until 8"); by indica o prazo máximo para um evento pontual terminar ("Finish by 8"). During = em algum ponto de um período; throughout = do início ao fim do período inteiro.',
    commonBrazilianErrors: [
      'Traduzir "by" e "until" ambos como "até" sem perceber a diferença entre prazo limite e duração contínua.',
      'Interpretar "within 15 minutes" como "daqui a 15 minutos" em vez de "dentro dos próximos 15 minutos".',
      'Não distinguir "during the week" (em algum dia da semana) de "throughout the week" (a semana inteira).'
    ],
    visualSummary: [
      'until / till = segure/mantenha continuamente até aquele instante',
      'by = prazo limite para concluir (na hora marcada ou antes)',
      'within = dentro de um intervalo · throughout = do começo ao fim do período'
    ]
  },

  11: {
    whatYouWillLearn:
      'Interpretar quantificadores com precisão milimétrica (all, most, several, a few, few, a little, little, enough e too many/much) sem exagerar nem suavizar o sentido do texto.',
    whyItMatters:
      'Trocar "most" por "todos", ler "few" como "alguns" ou não perceber o tom negativo de "too" distorce estatísticas técnicas, notas de balanceamento e diálogos inteiros.',
    grammarStructure:
      '[all > most > several > a few / a little (positivo) > few / little (escasso) > none] · [adjetivo + enough / enough + substantivo] · [too + excesso negativo]',
    forms: {
      affirmative: 'Most tests pass, and a few helpers already cover enough edge cases.',
      negative: "There's little time left, and we don't have enough memory for too many workers.",
      interrogative: 'Are there enough slots left, or did too many players join the lobby?'
    },
    highlightedSentence: {
      sentence:
        'Most players keep a few potions handy, yet few notice when they carry too much weight.',
      parts: [
        { token: 'Most', meaning: 'maioria (não 100%)' },
        { token: 'a few', meaning: 'alguns, em tom positivo/suficiente' },
        { token: 'few', meaning: 'sem "a": pouquíssimos / quase nenhum (tom negativo)' },
        { token: 'too much', meaning: 'excesso prejudicial ("peso demais")' }
      ]
    },
    examples: {
      simple: [
        'We have a little coffee left, enough for two quick cups.',
        'Ainda temos um pouco de café, o bastante para duas xícaras rápidas.'
      ],
      intermediate: [
        'Several teams tried the workaround, though little documentation existed at the time.',
        'Várias equipes tentaram a solução alternativa, embora quase nenhuma documentação existisse na época.'
      ],
      game: [
        "Your stamina isn't high enough to dodge twice, and you're holding too many heavy relics.",
        'Sua estamina não está alta o bastante para esquivar duas vezes, e você está carregando relíquias pesadas demais.'
      ],
      movie: [
        "Few people survive that crossing — we have a few hours of daylight left, so let's move.",
        'Quase ninguém sobrevive àquela travessia — temos algumas horas de luz do dia restantes, então vamos.'
      ],
      tech: [
        'Most requests hit the cache, leaving very few calls to reach the primary database.',
        'A maioria das requisições acerta o cache, deixando pouquíssimas chamadas chegarem ao banco principal.'
      ]
    },
    comparisonNote:
      'A few / a little (com "a") têm tom positivo ("alguns / um pouco, dá para usar"); few / little (sem "a") têm tom negativo ("quase nenhum / insuficiente"). Too sempre indica excesso indesejado ("too slow" = lento demais), diferente de very ("muito").',
    commonBrazilianErrors: [
      'Traduzir "few bugs remained" ou "little hope remained" com tom positivo, ignorando a falta do "a".',
      'Ler "most users" como "todos os usuários" em relatórios e questões de leitura.',
      'Estranhar "enough" depois do adjetivo ("fast enough" = rápido o suficiente) e antes do substantivo ("enough RAM").'
    ],
    visualSummary: [
      'most = maioria (nunca todos) · several = vários',
      'a few / a little = alguns / um pouco (positivo) · few / little = quase nenhum (escasso)',
      'enough = suficiente · too = excesso que gera problema'
    ]
  },

  12: {
    whatYouWillLearn:
      'Decifrar comparativos (-er, more, less), superlativos, igualdades/desigualdades (as...as, twice as...as) e relações proporcionais (the more..., the more...).',
    whyItMatters:
      'Comparar builds de RPG, benchmarks de GPU/CPU, planos de nuvem e análises de performance depende diretamente de ler multiplicadores, intensificadores e proporções sem inverter quem ganha.',
    grammarStructure:
      '[comparativo (-er / more / less) + than] · [way / far / much + comparativo] · [(not / twice / half) as + adj + as] · [The + comparativo..., the + comparativo...]',
    forms: {
      affirmative: 'The new runtime is twice as fast and far more predictable than the legacy one.',
      negative: "This blade isn't as light as the dagger, and it is less durable than steel.",
      interrogative: 'Which build is the most reliable, and is it way faster than your old setup?'
    },
    highlightedSentence: {
      sentence:
        'The lighter the payload, the faster the page loads — it is twice as quick and far less fragile.',
      parts: [
        { token: 'The lighter', meaning: 'primeira metade proporcional ("Quanto mais leve...")' },
        { token: 'the faster', meaning: 'segunda metade proporcional ("...mais rápido")' },
        { token: 'twice as quick', meaning: 'multiplicador exato ("duas vezes mais rápido")' },
        { token: 'far less', meaning: 'intensificador negativo ("bem menos / muito menos")' }
      ]
    },
    examples: {
      simple: [
        'This route is much shorter than the highway, though it is less smooth.',
        'Esta rota é muito mais curta que a rodovia, embora seja menos lisa.'
      ],
      intermediate: [
        'The old parser was half as efficient as the streaming version we shipped last quarter.',
        'O parser antigo tinha metade da eficiência da versão em streaming que lançamos no trimestre passado.'
      ],
      game: [
        'The lower your health drops, the higher your critical rate climbs — making risky builds way stronger.',
        'Quanto mais baixa sua vida cai, mais alta sobe sua taxa de crítico — tornando builds arriscadas bem mais fortes.'
      ],
      movie: [
        "That vault isn't as secure as they boasted; getting out is the hardest part, though.",
        'Aquele cofre não é tão seguro quanto eles se gabaram; sair de lá é a parte mais difícil, porém.'
      ],
      tech: [
        'The more indexes you attach to a write-heavy table, the slower bulk inserts become.',
        'Quanto mais índices você adiciona a uma tabela com muita escrita, mais lentas ficam as inserções em lote.'
      ]
    },
    comparisonNote:
      '"X isn\'t as fast as Y" significa que Y é mais rápido que X. "Twice as fast" = 2x mais rápido; "half as effective" = metade da eficácia (50% pior). Em "The + comparativo..., the + comparativo...", o "the" não é artigo comum — marca correlação ("quanto mais..., mais...").',
    commonBrazilianErrors: [
      'Inverter quem é superior em "The sequel isn\'t as tense as the original" (o original é mais tenso).',
      'Traduzir "way better" ou "far faster" literalmente ("caminho melhor" / "longe mais rápido") em vez de "bem melhor / muito mais rápido".',
      'Confundir "half as strong" (metade da força) com "duas vezes mais forte".'
    ],
    visualSummary: [
      'way / far / much + comparativo = muito mais (ênfase de grau)',
      'twice as X as = 2x mais · half as X as = metade tão X · not as X as = inferior a',
      'The + comparativo..., the + comparativo... = quanto mais..., mais...'
    ]
  },

  13: {
    whatYouWillLearn:
      'Distinguir os sentidos reais de can, could, may, be able to, have to/gotta e os dois papéis de must (obrigação vs. dedução lógica).',
    whyItMatters:
      'Em documentação técnica, "may" separa comportamentos possíveis de garantidos e "must" define requisitos obrigatórios; já em filmes e investigações, "must be" expressa dedução instantânea.',
    grammarStructure:
      '[can / be able to = capacidade] · [may = permissão OU possibilidade] · [must = obrigação (regra) OU dedução lógica (must be)] · [have to / gotta = necessidade prática]',
    forms: {
      affirmative: 'That spike must be a cache miss, and tuning the TTL may stabilize response times.',
      negative: "Legacy clients can't parse the header, so they won't be able to connect yet.",
      interrogative: 'Could that warning be a false positive, or do we have to patch it today?'
    },
    highlightedSentence: {
      sentence:
        'That crash must be a race condition; enabling strict mode may reveal it so we will be able to patch it.',
      parts: [
        { token: 'must be', meaning: 'dedução lógica forte ("só pode ser / deve ser")' },
        { token: 'may reveal', meaning: 'possibilidade sem garantia ("pode revelar")' },
        { token: 'will be able to', meaning: 'capacidade no futuro ("conseguiremos")' }
      ]
    },
    examples: {
      simple: [
        'Lights are off inside — they must be asleep already.',
        'As luzes estão apagadas lá dentro — eles devem estar dormindo já.'
      ],
      intermediate: [
        'Once you verify your email, you will be able to access archived builds.',
        'Assim que verificar seu e-mail, você conseguirá acessar builds arquivadas.'
      ],
      game: [
        'Heavy storms may disable radar pings, so scouts have to navigate by landmarks.',
        'Tempestades fortes podem desativar pings de radar, então batedores têm que navegar por pontos de referência.'
      ],
      movie: [
        "You must be joking — I gotta cross town in ten minutes and the subway's down!",
        'Você só pode estar brincando — tenho que atravessar a cidade em dez minutos e o metrô parou!'
      ],
      tech: [
        'Services must validate every JWT signature; expired tokens may trigger an automatic refresh flow.',
        'Serviços devem obrigatoriamente validar cada assinatura JWT; tokens expirados podem acionar um fluxo automático de renovação.'
      ]
    },
    comparisonNote:
      'Must + ação em regras/RFCs = obrigação rígida ("Users must verify"). Must + be / verbo-ing em diálogos e diagnósticos = dedução lógica ("You must be tired" = Você deve estar cansado). May em avisos técnicos indica possibilidade (não certeza), diferente de will.',
    commonBrazilianErrors: [
      'Interpretar "may cause lag" ou "may resolve the issue" como garantia de 100%, quando indica apenas possibilidade.',
      'Ler "He must be exhausted" como obrigação ("ele é obrigado a ficar exausto") em vez de dedução lógica.',
      'Não reconhecer "gotta" nas legendas como contração direta de "(have) got to" ("ter que").'
    ],
    visualSummary: [
      'must = regra obrigatória (docs) OU dedução lógica forte (must be)',
      'may = possibilidade ("pode acontecer") ou permissão formal',
      'will be able to = capacidade no futuro · gotta = tenho/tem que (legendas)'
    ]
  }
};
