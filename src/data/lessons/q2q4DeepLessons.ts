import type { DeepLessonUnit } from '../lessons';

export const Q2Q4_DEEP_LESSONS: Record<number, Partial<DeepLessonUnit>> = {
  15: {
    whatYouWillLearn:
      'Reconstruir a ordem cronológica real de eventos e instruções usando once, as soon as, while, before/after e by the time combinado com Past Perfect (had + particípio).',
    whyItMatters:
      'Em postmortems de produção, guias de chefes e cenas de suspense, a ordem das palavras na frase frequentemente é oposta à ordem em que os fatos aconteceram no tempo.',
    grammarStructure:
      '[Once / As soon as + evento 1, + evento 2] · [While + ação contínua] · [By the time + passado simples (2º), + sujeito + had + particípio (1º)]',
    forms: {
      affirmative: 'By the time the alert fired, the worker had already crashed.',
      negative: "Don't flip the switch until the shield drops; make sure the valve isn't leaking while it vents.",
      interrogative: 'Had the team rolled back the deploy before traffic spiked, or only once users complained?'
    },
    highlightedSentence: {
      sentence:
        'By the time the alert fired, the replica had already stalled, so restart it once the backup finishes.',
      parts: [
        { token: 'By the time', meaning: 'marca o marco posterior ("Quando o alerta disparou...")' },
        { token: 'had already stalled', meaning: 'Past Perfect: já tinha travado ANTES do alerta' },
        { token: 'once', meaning: 'conector temporal ("assim que / uma vez que"), não "uma vez"' }
      ]
    },
    examples: {
      simple: [
        'As soon as the kettle boils, turn off the stove and steep the tea.',
        'Assim que a chaleira ferver, desligue o fogão e deixe o chá em infusão.'
      ],
      intermediate: [
        'While the installer was unpacking assets, a background check verified the checksum.',
        'Enquanto o instalador descompactava os arquivos, uma checagem em segundo plano verificou o checksum.'
      ],
      game: [
        'While the barrier holds, clear the archers; once it shatters, focus every spell on the core.',
        'Enquanto a barreira resistir, elimine os arqueiros; assim que ela se estilhaçar, concentre toda magia no núcleo.'
      ],
      movie: [
        'By the time the squad reached the dock, the ferry had already vanished into the fog.',
        'Quando a equipe chegou ao cais, a balsa já tinha desaparecido na neblina.'
      ],
      tech: [
        'Make sure you export environment keys prior to wiping the container; once rebuilt, verify health checks.',
        'Certifique-se de exportar as chaves de ambiente antes de limpar o contêiner; assim que reconstruir, verifique os health checks.'
      ]
    },
    comparisonNote:
      'Once no início de uma oração ("Once updated, restart") significa "assim que / uma vez que", diferente de once no fim da frase ("Try it once" = uma vez). Já "By the time + passado" quase sempre anuncia atraso: o fato com "had + particípio" já estava concluído antes.',
    commonBrazilianErrors: [
      'Ler os eventos na ordem esquerda→direita e achar que o primeiro verbo escrito ocorreu primeiro no tempo.',
      'Traduzir "Once you unlock the gate" como "Uma vez você desbloqueia" em vez de "Assim que você desbloquear".',
      'Perder o valor de anterioridade do "had + particípio" em relatos de incidentes e filmes investigativos.'
    ],
    visualSummary: [
      'By the time + Passado (depois) + had + particípio (aconteceu ANTES)',
      'Once + oração = assim que / uma vez que (gatilho de sequência)',
      'While + ação contínua = cenário simultâneo durante outro evento'
    ]
  },

  18: {
    whatYouWillLearn:
      'Ler portões condicionais e exceções com precisão absoluta: if, unless (se não), in case (por precaução), as long as / provided that (contanto que) e even if (mesmo que).',
    whyItMatters:
      'Regras de passivas em RPGs, pipelines de CI/CD, contratos de API e diálogos de tensão dependem de saber exatamente qual condição ativa, bloqueia ou é irrelevante para o resultado.',
    grammarStructure:
      '[unless = se NÃO / a menos que] · [in case = prevenção antecipada] · [as long as / provided that = condição necessária] · [even if = não altera o resultado]',
    forms: {
      affirmative: 'The pipeline passes as long as coverage stays above 80%, provided that no secret leaks.',
      negative: "The vault won't unlock unless all three runes align, even if you carry the master key.",
      interrogative: 'Should we keep a fallback cached in case the external API drops out?'
    },
    highlightedSentence: {
      sentence:
        'The deploy will fail unless all tests pass, even if you skip linting, so keep a rollback ready in case latency spikes.',
      parts: [
        { token: 'unless', meaning: 'condição negativa ("se todos os testes NÃO passarem")' },
        { token: 'even if', meaning: 'concessão extrema ("mesmo que pule o linter, ainda falha")' },
        { token: 'in case', meaning: 'prevenção antes do problema ("por precaução caso a latência suba")' }
      ]
    },
    examples: {
      simple: [
        'Take an umbrella in case it rains on the way home.',
        'Leve um guarda-chuva por precaução caso chova no caminho de volta.'
      ],
      intermediate: [
        'You can cancel anytime without fees, provided that you notify support before renewal.',
        'Você pode cancelar a qualquer momento sem taxas, contanto que avise o suporte antes da renovação.'
      ],
      game: [
        'Poison keeps ticking even if you block, and the curse will not lift unless you reach a shrine.',
        'O veneno continua causando dano mesmo que você bloqueie, e a maldição não some a menos que chegue a um santuário.'
      ],
      movie: [
        "I'll hand over the drive as long as nobody gets hurt — and don't move unless I say so.",
        'Eu entrego o disco contanto que ninguém se machuque — e não se mexa a menos que eu mande.'
      ],
      tech: [
        'Workers retry automatically unless the endpoint returns a 400 error; keep idempotency keys enabled in case duplicate events arrive.',
        'Os workers tentam novamente de forma automática, a menos que o endpoint devolva erro 400; mantenha chaves de idempotência ativas para o caso de chegarem eventos duplicados.'
      ]
    },
    comparisonNote:
      'Troque mentalmente "unless" por "if... not" ("won\'t open unless you pay" = não abre se você não pagar). Diferencie "in case" (aja agora por precaução) de "if" (aja apenas se acontecer). Já "even if" sinaliza que a condição citada NÃO muda o desfecho.',
    commonBrazilianErrors: [
      'Inverter o sentido de "unless", achando que significa "a menos" sem aplicar a negação na condição.',
      'Confundir "in case" (prevenção prévia) com "if" (reação condicional).',
      'Ler "provided that" literalmente como "providenciado que" em vez de "contanto que / desde que".'
    ],
    visualSummary: [
      'unless = SE NÃO / a menos que (inverte a condição)',
      'in case = prevenção antecipada · as long as / provided that = contanto que',
      'even if = mesmo que (o resultado continua o mesmo)'
    ]
  },

  22: {
    whatYouWillLearn:
      "Decodificar instantaneamente contrações e reduções de fala escrita nas legendas (gonna, wanna, gotta, kinda, sorta, dunno, ain't, 'cause, should've) e separar 'd (= would) de 'd (= had).",
    whyItMatters:
      'Filmes, séries e diálogos de jogos modernos comprimem vários auxiliares em sílabas curtíssimas; dominar essas formas elimina o principal gargalo de leitura em legendas acima de 140 WPM.',
    grammarStructure:
      "['d + verbo base = would (hipótese)] · ['d + particípio = had (passado anterior)] · [should've / could've / would've + particípio = passado irreal]",
    forms: {
      affirmative: "I'd have checked the logs earlier if I'd known the build was kinda flaky.",
      negative: "I dunno why it crashed, and we ain't shipping anything till we've fixed it.",
      interrogative: "Wanna grab coffee first, or shouldn't we have tested that branch locally?"
    },
    highlightedSentence: {
      sentence:
        "If I'd known the server was kinda unstable, I'd have paused the rollout — we should've run load tests.",
      parts: [
        { token: "If I'd known", meaning: "'d + particípio = HAD (\"Se eu tivesse sabido\")" },
        { token: 'kinda', meaning: 'contração de "kind of" ("meio / um tanto")' },
        { token: "I'd have paused", meaning: "'d + have = WOULD HAVE (\"eu teria pausado\")" },
        { token: "should've run", meaning: 'arrependimento no passado ("devíamos ter rodado")' }
      ]
    },
    examples: {
      simple: [
        "I dunno where my keys are — I gotta leave in five minutes 'cause the bus won't wait.",
        'Sei lá onde estão minhas chaves — tenho que sair em cinco minutos porque o ônibus não espera.'
      ],
      intermediate: [
        "She'd call if she needed help, and she'd already sent the slides before noon.",
        'Ela ligaria (would) se precisasse de ajuda, e ela já tinha enviado (had) os slides antes do meio-dia.'
      ],
      game: [
        "This cavern feels sorta cursed, traveler — you should've stocked up on torches before heading down.",
        'Esta caverna parece meio amaldiçoada, viajante — você devia ter estocado tochas antes de descer.'
      ],
      movie: [
        "I ain't gonna lie, we could've walked away clean if he'd kept his mouth shut.",
        'Não vou mentir, a gente podia ter saído limpo se ele tivesse ficado de boca fechada.'
      ],
      tech: [
        "We'd normally pin that package, though we should've audited its transitive dependencies first.",
        'Nós normalmente fixaríamos aquele pacote, embora devêssemos ter auditado as dependências transitivas antes.'
      ]
    },
    comparisonNote:
      "Teste rápido do 'd: olhe a palavra logo depois. Verbo na forma base ('d go, 'd fix, 'd have) = WOULD. Particípio ('d gone, 'd seen, 'd fixed) = HAD. E lembre: \"should've\" sempre marca algo que devia ter acontecido no passado e NÃO aconteceu.",
    commonBrazilianErrors: [
      'Confundir "I\'d seen" (eu tinha visto) com "I\'d see" (eu veria) sem olhar o verbo seguinte.',
      'Estranhar "ain\'t" em falas informais, sem notar que substitui isn\'t / aren\'t / haven\'t / am not.',
      'Ler "should\'ve" como conselho presente em vez de arrependimento ou crítica sobre o passado.'
    ],
    visualSummary: [
      "'d + verbo base = would · 'd + particípio = had",
      "should've / could've / would've + particípio = passado que não aconteceu",
      "wanna · gonna · gotta · kinda · dunno · ain't · 'cause = fala rápida nas legendas"
    ]
  },

  23: {
    whatYouWillLearn:
      'Interpretar phrasal verbs essenciais de ação, jogos e tecnologia (set up, run out of, break down, put off, carry out, pick up, turn off) mesmo quando a partícula aparece separada no fim da frase.',
    whyItMatters:
      'Menus de jogos, tutoriais de infraestrutura e diálogos de filmes trocam verbos latinos formais por phrasal verbs o tempo todo; ler apenas o verbo base sem a partícula distorce completamente o sentido.',
    grammarStructure:
      '[Verbo + Partícula (sentido novo)] · [Separado: Verbo + Objeto + Partícula (ex: set the server up)]',
    forms: {
      affirmative: 'Set the staging cluster up first, then carry out the migration in small batches.',
      negative: "Don't put off security patches until you run out of maintenance windows.",
      interrogative: 'Did you break the duplicate gear down, or did the forge run out of iron?'
    },
    highlightedSentence: {
      sentence:
        'Never put off backups until a drive breaks down; set the mirror up before you run out of time.',
      parts: [
        { token: 'put off', meaning: 'adiar / postergar (não "colocar fora")' },
        { token: 'breaks down', meaning: 'pifar / parar de funcionar (em jogos: desmontar item)' },
        { token: 'set the mirror up', meaning: 'phrasal verb separado: configurar/montar o espelho' },
        { token: 'run out of', meaning: 'ficar sem / esgotar o estoque de tempo' }
      ]
    },
    examples: {
      simple: [
        'Turn the hallway lights off before bed, and pick up your jacket from the chair.',
        'Apague as luzes do corredor antes de dormir e pegue sua jaqueta da cadeira.'
      ],
      intermediate: [
        'Let us break the problem down into three smaller tasks before we carry out the rewrite.',
        'Vamos dividir o problema em três tarefas menores antes de executarmos a reescrita.'
      ],
      game: [
        'Loot every crate before you run out of ammo, and break down spare rifles for scrap.',
        'Saqueie cada caixa antes de ficar sem munição e desmonte rifles sobressalentes para sucata.'
      ],
      movie: [
        "Hold on, the van just broke down — we can't put the handoff off any longer!",
        'Segura aí, a van acabou de pifar — não podemos adiar a entrega nem mais um minuto!'
      ],
      tech: [
        'The script sets up a local proxy, spins down idle workers, and carries out automated smoke tests.',
        'O script configura um proxy local, encerra workers ociosos e executa testes rápidos automatizados.'
      ]
    },
    comparisonNote:
      'Nunca traduza só o primeiro verbo: "put" (colocar) ≠ "put off" (adiar); "break" (quebrar) ≠ "break down" (pifar, desmontar item ou dividir um problema em partes). Em frases com objeto no meio ("turn the alarms off"), conecte o "off" lá do final de volta ao verbo "turn".',
    commonBrazilianErrors: [
      'Ignorar uma partícula solta no fim da frase ("put the meeting off", "set it up") e perder o sentido real.',
      'Traduzir "run out of" como "correr para fora de" em vez de "ficar sem".',
      'Achar que "break down" tem um único sentido, ignorando o uso de "desmontar item" em RPGs e "dividir em partes" em tech.'
    ],
    visualSummary: [
      'Phrasal verb = verbo + partícula formando UMA única unidade de sentido',
      'Atenção à separação: "set the server up" = "set up the server"',
      'Campeões imediatos: put off (adiar) · run out of (ficar sem) · carry out (executar) · break down (pifar/desmontar/dividir)'
    ]
  },

  27: {
    whatYouWillLearn:
      'Interpretar requisitos técnicos, versionamento, pisos, tetos e descontinuação com precisão cirúrgica (at least, up to, at most, or later, no longer, prior to, threshold).',
    whyItMatters:
      'Na entrada do B2, um único detalhe perdido em requisitos de sistema, changelogs de biblioteca ou descrições de acúmulo de buffs em jogos faz você quebrar compatibilidade ou errar o limite de uma mecânica.',
    grammarStructure:
      '[at least = mínimo >=] · [up to / at most = máximo <=] · [X or later / onward = a partir de X] · [no longer = descontinuado] · [prior to = antes de]',
    forms: {
      affirmative: 'This SDK requires Node 20 or later and retries up to five times prior to aborting.',
      negative: 'Legacy v2 endpoints are no longer maintained and will not accept new tokens.',
      interrogative: 'Does the rate limiter require at least three consecutive failures before crossing the threshold?'
    },
    highlightedSentence: {
      sentence:
        'Node 20 or later is required; legacy plugins are no longer loaded, and retries scale up to five attempts prior to failing.',
      parts: [
        { token: 'or later', meaning: 'daquela versão em diante (20, 21, 22...)' },
        { token: 'no longer', meaning: 'não mais (funcionava antes, foi descontinuado)' },
        { token: 'up to five attempts', meaning: 'teto máximo de 5 tentativas (nunca 6)' },
        { token: 'prior to', meaning: 'registro formal para "antes de"' }
      ]
    },
    examples: {
      simple: [
        'Each guest may bring up to two bags, and tickets must be scanned prior to boarding.',
        'Cada passageiro pode levar até duas malas, e os bilhetes devem ser escaneados antes do embarque.'
      ],
      intermediate: [
        'The warranty covers defects for at least two years, though accidental water damage is no longer included.',
        'A garantia cobre defeitos por no mínimo dois anos, embora danos acidentais por água não sejam mais incluídos.'
      ],
      game: [
        'Bleed stacks up to six times and detonates automatically once the target drops below the 30% health threshold.',
        'Sangramento acumula até seis vezes e detona automaticamente quando o alvo cai abaixo do limiar de 30% de vida.'
      ],
      movie: [
        "That clearance badge is no longer active — you should've renewed it prior to the audit.",
        'Aquele crachá de acesso não está mais ativo — você devia tê-lo renovado antes da auditoria.'
      ],
      tech: [
        'Runners need at least 8 GB of RAM and Docker 24 or later; container logs retain at most 50 MB per service.',
        'Runners precisam de no mínimo 8 GB de RAM e Docker 24 ou superior; logs de contêiner retêm no máximo 50 MB por serviço.'
      ]
    },
    comparisonNote:
      'At least define o piso (>=); up to e at most definem o teto (<=). "No longer" indica que algo existia antes e parou agora, diferente de "not yet" (ainda não começou). "Prior to" é equivalente exato e mais formal de "before".',
    commonBrazilianErrors: [
      'Confundir "at least" (no mínimo) com "at most" (no máximo) ao ler rápido.',
      'Interpretar "up to 4 players" como "mais de 4 jogadores" em vez de "até no máximo 4".',
      'Traduzir "no longer" como "não mais longo" em vez de "não mais / deixou de".'
    ],
    visualSummary: [
      'at least = piso mínimo (>=) · up to / at most = teto máximo (<=)',
      'or later / onward = dessa versão em diante · prior to = antes de',
      'no longer = deixou de existir/valer · threshold = limiar que dispara uma regra'
    ]
  },

  31: {
    whatYouWillLearn:
      'Dominar o vocabulário de alta precisão compartilhado entre RPGs, jogos de estratégia e engenharia de software (mitigate, inflict, stagger, yield, depleted, salvage, wield, linger, overhaul).',
    whyItMatters:
      'Cerca de 40 verbos recorrentes destravam quase qualquer tooltip de RPG, patch note e artigo de arquitetura ou segurança (SRE), porque muitos desses verbos operam com a mesma lógica nos dois mundos.',
    grammarStructure:
      '[Sujeito + mitigate / inflict / stagger / yield / overhaul + Objeto] · [Estado: depleted / lingering] · [scale with + atributo]',
    forms: {
      affirmative: 'Armor mitigates physical blows, while heavy hammers stagger foes and inflict fracture.',
      negative: 'Rushing without stamina yields little damage once your energy bar is depleted.',
      interrogative: 'Does the combat overhaul let players salvage epic runes from old gear?'
    },
    highlightedSentence: {
      sentence:
        'Heavy armor mitigates incoming blows and lets you stagger foes, though depleted stamina yields slower recovery.',
      parts: [
        { token: 'mitigates', meaning: 'reduz/atenua o impacto (não zera necessariamente)' },
        { token: 'stagger', meaning: 'atordoar/quebrar postura (em tech: escalonar execuções)' },
        { token: 'depleted', meaning: 'esgotado / drenado até o fim' },
        { token: 'yields', meaning: 'rende / produz como resultado' }
      ]
    },
    examples: {
      simple: [
        'After the long climb, our water supply was completely depleted.',
        'Depois da subida longa, nosso suprimento de água estava completamente esgotado.'
      ],
      intermediate: [
        'The team salvaged reusable modules from the legacy app during the architecture overhaul.',
        'A equipe aproveitou módulos reutilizáveis do app legado durante a reformulação da arquitetura.'
      ],
      game: [
        'Only battlemages can wield this staff; frost spells scale with Intellect and linger on the ground for four seconds.',
        'Apenas magos de batalha podem empunhar este cajado; magias de gelo escalam com Intelecto e persistem no chão por quatro segundos.'
      ],
      movie: [
        "Oxygen reserves are nearly depleted — salvage the beacon core before the hull gives way!",
        'As reservas de oxigênio estão quase esgotadas — recupere o núcleo do sinalizador antes que o casco ceda!'
      ],
      tech: [
        'To mitigate thundering-herd spikes, stagger retry timers so background jobs yield predictable latency.',
        'Para mitigar picos simultâneos de requisições, escalone os temporizadores de retentativa para que jobs em segundo plano produzam latência previsível.'
      ]
    },
    comparisonNote:
      'Observe os sentidos duplos de alto valor: "yield" em jogos, finanças e Python/JS significa produzir/render (não "ceder passagem"); "stagger" em RPG é atordoar e em sistemas distribuídos é escalonar no tempo; "mitigate" significa reduzir danos/risco, nunca garantir eliminação de 100%.',
    commonBrazilianErrors: [
      'Achar que "mitigate" significa "eliminar completamente", quando indica redução de severidade.',
      'Estranhar "yield" em crafting ("yields 3 gems") ou código ("yields an error") por lembrar só de placas de trânsito.',
      'Não notar que "linger" expressa algo que continua pairando/ativo depois que a causa terminou.'
    ],
    visualSummary: [
      'mitigate (reduzir impacto) · inflict (aplicar dano/efeito) · linger (persistir após o fim)',
      'yield (render/produzir) · salvage (recuperar/aproveitar) · depleted (esgotado)',
      'stagger (atordoar / escalonar) · wield (empunhar) · overhaul (reformulação total)'
    ]
  },

  34: {
    whatYouWillLearn:
      'Interpretar orações participiais condensadas no início ou meio da frase (-ed vs. -ing) e verbos descritivos expressivos (glance, stare, stumble, creep, mutter, loom) em livros, codex de RPG e ensaios.',
    whyItMatters:
      'Textos B2/C1, entradas de lore e artigos técnicos bem escritos economizam conectores abrindo frases com particípios ("Built atop...", "Facing tight deadlines..."); quem não identifica o sujeito lógico se perde logo na primeira vírgula.',
    grammarStructure:
      '[Particípio -ed (passivo/estado), + Sujeito + Verbo] · [Particípio -ing (ativo/simultâneo), + Sujeito + Verbo]',
    forms: {
      affirmative: 'Built atop an open protocol, the client runs smoothly while consuming minimal memory.',
      negative: 'Not realizing the bridge was rigged, the scout crept forward into the mist.',
      interrogative: 'Driven by curiosity, why did the archivist hide the ledger beneath the altar?'
    },
    highlightedSentence: {
      sentence:
        'Hidden behind rusted gears, the ledger revealed who had tampered with the valves, prompting the engineer to stare in disbelief.',
      parts: [
        { token: 'Hidden behind rusted gears', meaning: 'particípio passivo descrevendo o sujeito logo após a vírgula (the ledger)' },
        { token: 'prompting', meaning: 'particípio ativo de consequência ("levando o engenheiro a...")' },
        { token: 'stare', meaning: 'verbo específico de olhar ("encarar fixamente", ≠ glance)' }
      ]
    },
    examples: {
      simple: [
        'Exhausted after the shift, he stumbled to the couch and fell asleep immediately.',
        'Exausto depois do turno, ele tropeçou até o sofá e adormeceu na hora.'
      ],
      intermediate: [
        'Glancing quickly at the clock, she muttered an apology and hurried toward the gate.',
        'Dando uma olhada rápida no relógio, ela murmurou um pedido de desculpas e correu para o portão.'
      ],
      game: [
        'Carved into obsidian stone, the warning loomed above the gate, urging travelers not to linger after dusk.',
        'Entalhado em pedra obsidiana, o aviso se erguia imponente sobre o portão, exortando viajantes a não permanecerem após o anoitecer.'
      ],
      movie: [
        'Peeking through the Venetian blinds, the detective watched the black sedan pull away.',
        'Espiando pela persiana, a detetive observou o sedã preto arrancar e ir embora.'
      ],
      tech: [
        'Designed for low-latency streams, the broker batches writes in memory, cutting disk I/O dramatically.',
        'Projetado para fluxos de baixa latência, o broker agrupa escritas em memória, reduzindo drasticamente o I/O de disco.'
      ]
    },
    comparisonNote:
      'Regra do particípio inicial: se termina em -ed (ou irregular como Hidden, Built, Driven), o sujeito depois da vírgula RECEBE a ação ou está naquele estado ("Driven by demand, the team..."). Se termina em -ing ("Driving demand, the release..."), o sujeito REALIZA a ação. Nos verbos de olhar: glance = olhada rápida; stare = encarar fixo.',
    commonBrazilianErrors: [
      'Achar que o particípio inicial com -ed é um verbo no passado simples e procurar o sujeito errado.',
      'Traduzir todo verbo de movimento/olhar (stumbled, crept, glanced, glared) como "andou" ou "olhou", perdendo o tom da cena.',
      'Não perceber que ", -ing" no fim da frase ("..., cutting disk I/O") expressa consequência direta.'
    ],
    visualSummary: [
      'Particípio -ed no início = estado ou voz passiva do sujeito após a vírgula',
      'Particípio -ing no início/fim = ação ativa simultânea ou consequência direta',
      'Verbos de precisão: glance (olhada rápida) · stare (encarar) · creep (esgueirar-se) · stumble (tropeçar)'
    ]
  },

  39: {
    whatYouWillLearn:
      'Aplicar leitura crítica B2→C1 separando fato confirmado de alegação (claim, allegedly, reportedly), correlação de causalidade (suggests a link) e dominando rather than, rather + adjetivo e whether (or not).',
    whyItMatters:
      'Ao ler artigos da Ars Technica, The Verge, discussões de arquitetura, notícias de segurança ou roteiros investigativos, detectar o grau de certeza do autor evita engolir especulação como fato comprovado.',
    grammarStructure:
      '[claim / allegedly / reportedly = sem confirmação oficial] · [rather than = em vez de] · [rather + adj = bastante] · [whether ... (or not) = se / quer... quer não]',
    forms: {
      affirmative: 'The study suggests a correlation rather than direct causation, which is rather revealing.',
      negative: "Whether or not the vendor admits fault, analysts haven't confirmed the alleged breach.",
      interrogative: 'Does the evidence prove a hardware defect, or is the article merely repeating what insiders claim?'
    },
    highlightedSentence: {
      sentence:
        'The report allegedly links the outage to firmware, though the data suggests a configuration flaw rather than faulty hardware.',
      parts: [
        { token: 'allegedly', meaning: 'marca alegação ainda não comprovada ("supostamente")' },
        { token: 'suggests', meaning: 'verbo cauteloso de evidência ("sugere", não "prova")' },
        { token: 'rather than', meaning: 'substituição/contraste direto ("em vez de")' }
      ]
    },
    examples: {
      simple: [
        'I prefer reading technical specs rather than watching long promo videos.',
        'Prefiro ler especificações técnicas em vez de assistir a vídeos promocionais longos.'
      ],
      intermediate: [
        'The results look rather promising, though independent labs still need to verify what the authors claim.',
        'Os resultados parecem bastante promissores, embora laboratórios independentes ainda precisem verificar o que os autores alegam.'
      ],
      game: [
        'Whether you side with the guild or the rebels, the harbor falls before act three begins.',
        'Quer você fique do lado da guilda ou dos rebeldes, o porto cai antes de o ato três começar.'
      ],
      movie: [
        "That's rather odd — he reportedly resigned on Monday, yet his credentials worked last night.",
        'Isso é bem estranho — ele supostamente se demitiu na segunda, mas as credenciais dele funcionaram ontem à noite.'
      ],
      tech: [
        'Rather than rewriting the entire monolith, the benchmark suggests extracting only the bottleneck service.',
        'Em vez de reescrever o monólito inteiro, o benchmark sugere extrair apenas o serviço gargalo.'
      ]
    },
    comparisonNote:
      'Rather than = "em vez de"; já "rather" sozinho antes de adjetivo ("rather odd", "rather complex") = "bastante / um tanto". Whether (se, entre opções) ≠ weather (clima). "Allegedly / reportedly / claims" sempre reduzem o compromisso de verdade do autor.',
    commonBrazilianErrors: [
      'Confundir "rather + adjetivo" ("bastante") com "rather than" ("em vez de").',
      'Tratar "suggests a link" ou "allegedly caused" como prova definitiva de causalidade.',
      'Confundir visualmente "whether" (se) com "weather" (clima) durante leitura rápida.'
    ],
    visualSummary: [
      'allegedly / reportedly / claim = alegação atribuída, não fato provado',
      'rather than = em vez de · rather + adjetivo = bastante / um tanto',
      'whether (or not) = se / independentemente de escolher A ou B'
    ]
  },

  40: {
    whatYouWillLearn:
      'Reconhecer inversões enfáticas com expressões negativas no início da frase (Not only did..., Never have I..., Rarely..., Little did...) e condicionais formais sem "if" (Had I known, Should you need, Were it not for).',
    whyItMatters:
      'Ensaios C1, manuais oficiais, contratos de API, livros e diálogos épicos de RPG e cinema usam inversão para dar peso retórico; sem reconhecer o padrão, o leitor acha que a frase é uma pergunta e perde a estrutura inteira.',
    grammarStructure:
      '[Expressão Negativa/Restritiva + Auxiliar + Sujeito + Verbo] · [Had / Should / Were + Sujeito... = condicional formal sem "if"]',
    forms: {
      affirmative: 'Not only did the rewrite cut latency in half, but it also simplified every test suite.',
      negative: 'Never have I seen a cleaner rollback, and rarely do outages resolve without side effects.',
      interrogative: 'Have you ever seen such a drop? (pergunta real) vs. Never have I seen such a drop. (ênfase)'
    },
    highlightedSentence: {
      sentence:
        'Not only did the rewrite cut latency in half, but should an edge node fail, traffic reroutes instantly.',
      parts: [
        { token: 'Not only did', meaning: 'inversão enfática ("Não apenas a reescrita reduziu...")' },
        { token: 'should an edge node fail', meaning: 'condicional formal sem "if" ("caso um nó de borda falhe")' },
        { token: 'reroutes instantly', meaning: 'consequência garantida no presente simples' }
      ]
    },
    examples: {
      simple: [
        'Never have I read a chapter that twisted the plot so cleanly.',
        'Nunca eu tinha lido um capítulo que virasse a trama de forma tão limpa.'
      ],
      intermediate: [
        'Were it not for automated snapshots, the corrupted disk would have wiped three weeks of work.',
        'Se não fosse pelos snapshots automáticos, o disco corrompido teria apagado três semanas de trabalho.'
      ],
      game: [
        'Little did the warden know that the seal had cracked; should you fall in battle, return to the bell.',
        'Mal sabia o guardião que o selo havia rachado; caso você caia em batalha, retorne ao sino.'
      ],
      movie: [
        'Had I known you were working undercover, I never would have burned the safehouse.',
        'Se eu tivesse sabido que você estava trabalhando infiltrado, eu nunca teria queimado o esconderijo.'
      ],
      tech: [
        'Rarely does a single flag fix two bottlenecks at once; should you encounter memory spikes, lower concurrency first.',
        'Raramente uma única flag resolve dois gargalos de uma vez; caso encontre picos de memória, reduza a concorrência primeiro.'
      ]
    },
    comparisonNote:
      'Inversão após advérbio negativo ("Never / Rarely / Not only / Little") usa ordem de pergunta, mas termina em ponto final e serve apenas para dar ênfase. Nas condicionais formais, "if" some e o auxiliar vai para a frente: Had I known = If I had known; Should you need = If you need; Were it not for = If it were not for.',
    commonBrazilianErrors: [
      'Confundir "Never had she..." ou "Not only did..." com uma pergunta por causa da troca de posição do auxiliar.',
      'Interpretar "Should you encounter an error..." como obrigação ("Você deve encontrar um erro") em vez de "Caso encontre um erro".',
      'Traduzir "Little did he know" literalmente como "pouco fez ele saber" em vez de "Mal sabia ele".'
    ],
    visualSummary: [
      'Not only did / Never have I / Little did he know = afirmação enfática (não é pergunta)',
      'Had + sujeito = Se tivesse... · Should + sujeito = Caso aconteça...',
      'Were it not for = Se não fosse por...'
    ]
  },

  45: {
    whatYouWillLearn:
      'Decifrar subtexto, respostas evasivas (deflection), ironia seca, falas interrompidas e marcações de legenda [CC] ([deadpan], [scoffs], [dryly]) em dramas e suspenses de nível C1.',
    whyItMatters:
      'Em séries complexas (Severance, Succession, True Detective), RPGs políticos e reviews críticos, a superfície da frase pode parecer educada enquanto a mensagem real é sarcasmo, desconfiança ou ameaça velada.',
    grammarStructure:
      '[Superfície polida / neutra] + [Pista de contexto / [CC] / pausa "..." / quebra "—"] => [Intenção real nas entrelinhas]',
    forms: {
      affirmative: '[deadpan] Yes, because skipping code review worked out brilliantly last quarter.',
      negative: '"Did you leak the memo?" — "I would hardly call sharing public numbers a leak."',
      interrogative: '"Are you seriously backing that proposal?" — "Does it look like we have another choice?"'
    },
    highlightedSentence: {
      sentence:
        '[deadpan] That is certainly one way to describe deleting production — though I suppose you had your reasons.',
      parts: [
        { token: '[deadpan]', meaning: 'marcação [CC]: tom seco e impassível sinalizando ironia fina' },
        { token: 'certainly one way to describe', meaning: 'eufemismo crítico ("eufemismo para algo grave")' },
        { token: 'though I suppose', meaning: 'suavização irônica que na verdade questiona a justificativa' }
      ]
    },
    examples: {
      simple: [
        '"How was the meeting?" — "Let\'s just say nobody asked for a sequel."',
        '"Como foi a reunião?" — "Digamos apenas que ninguém pediu continuação."'
      ],
      intermediate: [
        '[exhales sharply] "Interesting timing — you only bring up the risk after we signed the contract."',
        '[solta o ar bruscamente] "Timing interessante — você só menciona o risco depois que assinamos o contrato."'
      ],
      game: [
        '"A bold move, Commander," the chancellor murmured, his smile never reaching his eyes.',
        '"Jogada ousada, Comandante", murmurou o chanceler, o sorriso nunca chegando aos olhos.'
      ],
      movie: [
        '[scoffs] "Sure, blame the witness. You always did have a convenient memory."',
        '[ri com desdém] "Claro, culpe a testemunha. Você sempre teve uma memória conveniente."'
      ],
      tech: [
        'Describing a six-hour outage as "brief intermittent degradation" is an unusually generous reading of the metrics.',
        'Descrever uma queda de seis horas como "breve degradação intermitente" é uma leitura incomumente generosa das métricas.'
      ]
    },
    comparisonNote:
      'No nível C1, frases como "That\'s certainly one way to put it", "Interesting choice" ou "I\'m sure you did your best" frequentemente operam por atenuação (understatement): quanto mais calma e polida a forma diante de um desastre, mais cortante é a crítica real. Marcações [CC] confirmam o tom exato.',
    commonBrazilianErrors: [
      'Interpretar suavizações britânicas ou corporativas ("somewhat concerning", "a generous estimate") ao pé da letra, perdendo a gravidade real.',
      'Ignorar marcações [CC] como "[deadpan]", "[dryly]" ou "[scoffs]", que entregam de graça a intenção da cena.',
      'Perder o subtexto quando um personagem desvia de uma pergunta respondendo com outra pergunta.'
    ],
    visualSummary: [
      'Superfície polida + contexto tenso = crítica velada ou ironia seca',
      'Fique atento a [CC]: [deadpan] (seco/impassível) · [scoffs] (desdém) · [dryly] (ironia contida)',
      'Desvio de pergunta e reticências revelam o que o personagem está evitando admitir'
    ]
  },

  48: {
    whatYouWillLearn:
      'Transitar sem atrito entre inglês americano e britânico em legendas, RPGs de fantasia e textos técnicos (reckon, dodgy, knackered, gutted, rubbish, cheers, queue, whilst, colour/realise).',
    whyItMatters:
      'Séries britânicas aclamadas, podcasts e blogs de engenharia do Reino Unido e quase todo RPG de fantasia medieval usam léxico e grafia UK; reconhecer esses equivalentes evita pausas bobas em palavras super comuns.',
    grammarStructure:
      '[Léxico UK <-> Equivalente US] · [Grafia UK: -our / -ise / -re / -ll- <-> US: -or / -ize / -er / -l-]',
    forms: {
      affirmative: "I reckon that third-party package looks a bit dodgy, mate — better check the queue.",
      negative: "We're not keen on shipping half-baked rubbish whilst tests are still flaking.",
      interrogative: "Are you knackered after the night shift, or fancy grabbing a quick brew?"
    },
    highlightedSentence: {
      sentence:
        "I reckon that third-party library looks a bit dodgy, mate — I'd be gutted if it broke the release queue.",
      parts: [
        { token: 'reckon', meaning: 'UK/AU para "achar / estimar / acreditar"' },
        { token: 'dodgy', meaning: 'suspeito / duvidoso (equivalente ao americano "sketchy")' },
        { token: 'mate', meaning: 'parceiro / cara (vocativo informal UK/AU)' },
        { token: 'gutted', meaning: 'arrasado / extremamente decepcionado' }
      ]
    },
    examples: {
      simple: [
        'Cheers for lending me the cable — I left the spare one back at my flat.',
        'Valeu por me emprestar o cabo — deixei o reserva lá no meu apartamento.'
      ],
      intermediate: [
        'The article favours concise examples whilst highlighting subtle behaviour amongst concurrent threads.',
        'O artigo privilegia exemplos concisos enquanto destaca comportamentos sutis entre threads concorrentes.'
      ],
      game: [
        '"I\'m proper knackered, mate, and that merchant\'s map turned out to be total rubbish."',
        '"Estou completamente exausto, parceiro, e o mapa daquele mercador acabou sendo uma porcaria total."'
      ],
      movie: [
        "We waited in that queue for ages, paid forty quid, and the final act was dodgy — I'm honestly gutted.",
        'Esperamos naquela fila por séculos, pagamos quarenta libras e o ato final foi duvidoso — estou sinceramente arrasado.'
      ],
      tech: [
        'UK engineering blogs spell "serialise", "optimise", and "behaviour" differently, yet the underlying distributed-queue semantics stay identical.',
        'Blogs de engenharia britânicos grafam "serialise", "optimise" e "behaviour" diferente, mas a semântica de filas distribuídas permanece idêntica.'
      ]
    },
    comparisonNote:
      'Mapa de equivalências rápidas (UK = US): reckon = think/guess · dodgy = sketchy · knackered = exhausted · gutted = devastated · rubbish = nonsense/garbage · flat = apartment · quid = pound (£) · cheers = thanks · whilst = while · colour/realise = color/realize.',
    commonBrazilianErrors: [
      'Confundir "reckon" (achar/estimar) com "recognize" (reconhecer).',
      'Ler "cheers" apenas como brinde de bebida, perdendo o uso diário britânico de "obrigado / valeu".',
      'Achar que "gutted" tem sentido literal violento quando em séries significa apenas "muito decepcionado / arrasado".'
    ],
    visualSummary: [
      'reckon (achar) · dodgy (suspeito = sketchy) · gutted (arrasado) · knackered (exausto)',
      'cheers (obrigado) · flat (apartamento) · queue (fila) · rubbish (bobagem/porcaria)',
      'Grafia UK (-our, -ise, -re, whilst/amongst) muda a aparência, nunca a gramática central'
    ]
  },

  51: {
    whatYouWillLearn:
      'Sintetizar textos autênticos de nível C1 (jornalismo investigativo, ensaios longos e RFCs/documentação técnica) rastreando tese, concessão, trade-offs, nominalizações e verbos analíticos (daunting, compound, underscore, hinge on, caveat).',
    whyItMatters:
      'Na reta final de 2027, seu objetivo é ler documentação de arquitetura, ensaios culturais e capítulos de livros sem adaptação nem tradução mental — captando a linha argumentativa mesmo em parágrafos densos de 100+ palavras.',
    grammarStructure:
      '[Concessão: Though / Albeit...] + [Tese Principal] + [Implicação: underscoring / thereby + -ing] + [Ressalva: caveat / hinges on]',
    forms: {
      affirmative: 'Sustained daily reading compounds quietly over twelve months, underscoring why consistency beats intensity.',
      negative: 'The proposal does not eliminate operational complexity; rather, it shifts the trade-off toward clearer caveats.',
      interrogative: 'Does the long-term resilience of the system hinge on stricter contracts or simpler tooling?'
    },
    highlightedSentence: {
      sentence:
        'Though daunting at first, sustained architectural discipline compounds over time, underscoring why early trade-offs hinge on clear caveats.',
      parts: [
        { token: 'daunting', meaning: 'intimidador / desafiador à primeira vista' },
        { token: 'compounds', meaning: 'se acumula e multiplica efeito (como juros compostos)' },
        { token: 'underscoring', meaning: 'evidenciando / reforçando com ênfase' },
        { token: 'hinge on', meaning: 'depender criticamente de um fator decisivo' }
      ]
    },
    examples: {
      simple: [
        'Small reading habits compound quietly until long books feel natural.',
        'Pequenos hábitos de leitura se acumulam silenciosamente até que livros longos pareçam naturais.'
      ],
      intermediate: [
        'The essay reconciles two rival theories, with one notable caveat regarding early sample sizes.',
        'O ensaio concilia duas teorias rivais, com uma ressalva importante quanto ao tamanho inicial das amostras.'
      ],
      game: [
        'Late-game strategy hinges on managing scarce resources, underscoring why careless early upgrades backfire hours later.',
        'A estratégia de fim de jogo depende criticamente de gerir recursos escassos, evidenciando por que melhorias descuidadas no início saem pela culatra horas depois.'
      ],
      movie: [
        "Turns out the whole conspiracy hinged on a single forged ledger — daunting to uncover, yet obvious in hindsight.",
        'No fim das contas, toda a conspiração dependia de um único livro-razão falsificado — intimidador de desvendar, mas óbvio em retrospecto.'
      ],
      tech: [
        'While adopting distributed tracing looks daunting initially, its diagnostic payoff compounds rapidly across microservices, provided teams document sampling caveats.',
        'Embora adotar rastreamento distribuído pareça intimidador de início, seu retorno diagnóstico se multiplica rápido em microsserviços, contanto que as equipes documentem as ressalvas de amostragem.'
      ]
    },
    comparisonNote:
      'No nível C1, não trate toda frase com o mesmo peso: separe em tempo real o esqueleto argumentativo — (1) concessão inicial (Though/While), (2) afirmação central (verbos como underscore, reconcile, compound), (3) fator decisivo (hinge on) e (4) limite/ressalva (caveat, trade-off).',
    commonBrazilianErrors: [
      'Traduzir "compound" apenas como "composto químico", perdendo o verbo C1 "acumular/multiplicar efeitos ao longo do tempo".',
      'Ignorar "caveat" (ressalva/aviso limitador) em RFCs e análises críticas, tomando uma conclusão condicionada como verdade absoluta.',
      'Travar em nominalizações densas ("the proliferation of...", "mitigation strategies") em vez de identificar o verbo-raiz escondido no substantivo.'
    ],
    visualSummary: [
      'daunting (intimidador) · compound (acumular/multiplicar) · underscore (evidenciar)',
      'hinge on (depender criticamente de) · caveat (ressalva importante) · trade-off (escolha com contrapartida)',
      'Leitura C1 mapeia a arquitetura do parágrafo: Concessão -> Tese -> Evidência -> Ressalva'
    ]
  }
};
