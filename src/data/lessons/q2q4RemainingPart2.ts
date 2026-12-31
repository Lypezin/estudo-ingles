import type { DeepLessonUnit } from '../lessons';

// =============================================================================
// AULAS APROFUNDADAS ARTESANAIS — SEMANAS RESTANTES PARTE 2 (SEMANAS 36 A 52)
// =============================================================================
export const Q2Q4_REMAINING_PART2: Record<number, Partial<DeepLessonUnit>> = {
  36: {
    whatYouWillLearn: 'Ironia seca (deadpan), suavização britânica/americana (understatement) e respostas indiretas de cortesia ("Would you mind...?" → "Not at all").',
    whyItMatters: 'Um dos maiores choques em filmes e séries é ouvir "Not at all!" achando que é uma recusa, quando significa exatamente o oposto ("De jeito nenhum — pode fazer!"), ou levar um elogio sarcástico ao pé da letra.',
    grammarStructure: '[Would you mind + -ing? → "Not at all / Go ahead" = SIM, pode!] · [Elogio exagerado + situação desastrosa = sarcasmo]',
    highlightedSentence: {
      sentence: '"Would you mind closing the window?" — "Not at all." / "Oh, brilliant — the bridge collapsed right on cue."',
      parts: [
        { token: 'Would you mind...?', meaning: 'Você se importaria de...? (a resposta negativa concorda!)' },
        { token: 'Not at all', meaning: 'Não me importo nada = SIM, claro que fecho!' },
        { token: 'Oh, brilliant', meaning: 'sarcasmo diante de um desastre evidente' }
      ]
    },
    examples: {
      simple: ['"Do you mind if I sit here?" — "Not at all!"', '"Você se importa se eu sentar aqui?" — "De forma alguma (pode sentar)!"'],
      intermediate: ['Calling a four-hour outage "a minor hiccup" is quite an understatement.', 'Chamar uma queda de quatro horas de "um pequeno soluço" é um belo eufemismo.'],
      game: ['"Nice going, genius — you triggered every trap in the corridor."', '"Belo trabalho, gênio — você disparou todas as armadilhas do corredor" (sarcasmo).'],
      movie: ["I'm not particularly thrilled about walking ten miles in the snow.", 'Não estou nem um pouco animado (= odeio a ideia) com andar 16 km na neve.'],
      tech: ['"Well, that deploy was... eventful." (= broke production briefly)', '"Bem, aquele deploy foi... agitado" (suavização para algo que deu errado).']
    },
    comparisonNote: 'Em inglês, "Not particularly", "A bit rough" e "Hardly ideal" costumam significar desaprovação forte expressa com polidez seca.',
    commonBrazilianErrors: [
      'Achar que "Not at all" após "Do you mind...?" significa "Não, não pode!".',
      'Levar "Nice going!" ou "Sure, whatever" ao pé da letra sem checar o contexto.',
      'Subestimar a força crítica de "somewhat disappointing" ou "not exactly optimal".'
    ],
    visualSummary: [
      'Do/Would you mind? + Not at all = permissão concedida!',
      'Contraste entre elogio ("brilliant", "nice going") e fato ruim = sarcasmo',
      'Understatement ("not ideal", "a bit messy") geralmente esconde crítica séria'
    ]
  },

  37: {
    whatYouWillLearn: 'Especulação, dedução e arrependimento sobre o passado com modal perfeito (must\'ve, might\'ve, could\'ve, would\'ve, can\'t have, shouldn\'t have + particípio).',
    whyItMatters: 'Cenas de investigação, mistérios em RPGs e análises de incidentes (postmortems) dependem dessa estrutura para diferenciar certeza lógica ("must\'ve"), hipótese ("might\'ve"), impossibilidade ("can\'t have") e erro ("shouldn\'t have").',
    grammarStructure: "[Sujeito + must've / might've / can't have / shouldn't have / would've + particípio]",
    forms: {
      affirmative: "He must've slipped out through the back door.",
      negative: "She can't have known the password — it was rotated today.",
      interrogative: 'Could the sensor have triggered a false alarm?'
    },
    highlightedSentence: {
      sentence: "They can't have left on foot — someone must've unlocked the garage before midnight.",
      parts: [
        { token: "can't have left", meaning: 'impossibilidade lógica no passado ("não podem ter saído")' },
        { token: "must've unlocked", meaning: 'dedução quase certa no passado ("alguém deve ter destrancado")' }
      ]
    },
    examples: {
      simple: ["I shouldn't have stayed up so late.", 'Eu não deveria ter ficado acordado tão tarde (arrependimento).'],
      intermediate: ['The retry storm might have saturated the connection pool.', 'A tempestade de retentativas pode ter saturado o pool de conexões.'],
      game: ['"You could\'ve warned me about the ambush!" — "I would\'ve, if the radio hadn\'t died."', '"Você poderia ter me avisado da emboscada!" — "Eu teria avisado, se o rádio não tivesse morrido."'],
      movie: ["Look at the dust on this shelf — nobody can't? No, nobody could've touched it for years.", 'Olhe a poeira nesta prateleira — ninguém poderia ter tocado nela por anos.'],
      tech: ['A rogue script must have overwritten the staging config overnight.', 'Um script descontrolado deve ter sobrescrito a config de staging durante a noite.']
    },
    comparisonNote: 'O oposto lógico de "must have" (certeza positiva) NÃO é "mustn\'t have", e sim "can\'t have / couldn\'t have" (impossibilidade lógica)!',
    commonBrazilianErrors: [
      'Confundir "should have" (deveria ter feito, mas NÃO fez) com fato realizado.',
      'Não reconhecer as contrações rápidas de legenda: must\'ve, might\'ve, could\'ve, would\'ve, shouldn\'t\'ve.',
      'Ler "can\'t have done" como falta de habilidade em vez de dedução de impossibilidade.'
    ],
    visualSummary: [
      "must've = certeza lógica · might've / could've = hipótese",
      "can't have = impossível ter acontecido",
      "shouldn't have = aconteceu e foi erro · would've = teria feito (mas não ocorreu)"
    ]
  },

  38: {
    whatYouWillLearn: 'Expressões idiomáticas de altíssima frequência em séries, diálogos e jogos (cut someone some slack, wing it, fair enough, bear with me, hang in there, out of the blue).',
    whyItMatters: 'Idioms não fazem sentido traduzidos palavra por palavra — mas os 30 mais usados se repetem em quase todo episódio de série e cutscene moderna.',
    grammarStructure: '[Bloco fixo idiomático → significado pragmático direto no diálogo]',
    highlightedSentence: {
      sentence: "Cut him some slack — he got called in out of the blue and had to wing it.",
      parts: [
        { token: 'Cut him some slack', meaning: 'dê um desconto / pegue leve com ele' },
        { token: 'out of the blue', meaning: 'do nada / completamente de surpresa' },
        { token: 'wing it', meaning: 'improvisar na hora sem roteiro' }
      ]
    },
    examples: {
      simple: ['Fair enough, let us try your plan first.', 'Justo / faz sentido, vamos tentar seu plano primeiro.'],
      intermediate: ['Bear with me for a minute while the dashboard finishes indexing.', 'Tenha paciência comigo por um minuto enquanto o painel termina de indexar.'],
      game: ['"No big deal — hang in there, my healing spell is almost off cooldown!"', '"Sem problema — aguenta firme, minha magia de cura já está quase pronta!"'],
      movie: ['He quit out of the blue, and now the rest of us have to wing it before launch.', 'Ele pediu demissão do nada, e agora o resto de nós precisa improvisar antes do lançamento.'],
      tech: ['Cut the legacy service some slack; it was written ten years ago for a tenth of this traffic.', 'Dê um desconto ao serviço legado; ele foi escrito há dez anos para um décimo deste tráfego.']
    },
    comparisonNote: 'Salve idioms no Anki SEMPRE dentro da frase inteira (nunca "slack = folga" isolado), para o cérebro disparar o sentido de bloco inteiro.',
    commonBrazilianErrors: [
      'Tentar decifrar "wing it" pensando em "asa" ou "out of the blue" pensando na cor azul.',
      'Confundir "bear with me" (tenha paciência comigo) com "urso".',
      'Achar que "fair enough" é elogio entusiasmado — normalmente é aceitação pragmática ("justo / faz sentido").'
    ],
    visualSummary: [
      'cut some slack = dar um desconto · wing it = improvisar',
      'out of the blue = do nada · bear with me = aguarde / tenha paciência',
      'fair enough = justo · hang in there = aguenta firme · no big deal = nada demais'
    ]
  },

  41: {
    whatYouWillLearn: 'Collocations e expressões de alto nível em textos, negócios, cinema e RPGs (take for granted, pay off, at stake, on the verge of, in the long run, backfire).',
    whyItMatters: 'Essas combinações naturais carregam carga dramática e analítica. Em críticas, artigos de tecnologia e roteiros densos, elas resumem causa, risco e recompensa em duas ou três palavras.',
    grammarStructure: '[Collocation fixa] → risco (at stake) · retorno (pay off) · tiro pela culatra (backfire) · longo prazo (in the long run)',
    highlightedSentence: {
      sentence: 'With the entire guild at stake, cutting corners might save time now but backfire in the long run.',
      parts: [
        { token: 'at stake', meaning: 'em jogo / em risco' },
        { token: 'cutting corners', meaning: 'pegar atalhos sacrificando qualidade' },
        { token: 'backfire', meaning: 'sair pela culatra (produzir o efeito oposto ao desejado)' },
        { token: 'in the long run', meaning: 'no longo prazo' }
      ]
    },
    examples: {
      simple: ['All your daily practice will pay off.', 'Toda a sua prática diária vai valer a pena / dar retorno.'],
      intermediate: ['Teams often take reliable CI pipelines for granted until a deploy breaks.', 'Equipes frequentemente dão pipelines de CI confiáveis como garantidos até um deploy quebrar.'],
      game: ['The kingdom is on the verge of collapse; every alliance you forge is at stake.', 'O reino está à beira do colapso; cada aliança que você forja está em jogo.'],
      movie: ['That bluff could seriously backfire if the detective checks the security tapes.', 'Esse blefe pode sair seriamente pela culatra se o detetive checar as câmeras.'],
      tech: ['Investing in automated tests pays off in the long run by preventing regressions.', 'Investir em testes automatizados compensa no longo prazo ao evitar regressões.']
    },
    comparisonNote: '"Take X for granted" significa não valorizar X por achar que sempre estará lá (ou assumir algo como certo sem checar).',
    commonBrazilianErrors: [
      'Ler "pay off" apenas como "pagar dívida", ignorando o uso mais comum: "valer a pena / dar resultado".',
      'Traduzir "at stake" como "na estaca" em vez de "em jogo / em risco".',
      'Não perceber que "backfire" é verbo ("saiu pela culatra").'
    ],
    visualSummary: [
      'pay off = compensar/dar fruto · backfire = sair pela culatra',
      'at stake = em jogo · on the verge of = à beira de',
      'take for granted = dar como garantido · in the long run = no longo prazo'
    ]
  },

  42: {
    whatYouWillLearn: 'Falsos cognatos (false friends) que mais causam erros de leitura para brasileiros em nível B2/C1 (comprehensive, sensible vs. sensitive, sympathetic, assume, pretend, attend, resume).',
    whyItMatters: 'No nível B2, você já entende a estrutura da frase — mas um único falso cognato ("comprehensive" ≠ compreensivo, "pretend" ≠ pretender) distorce completamente o sentido de um parágrafo.',
    grammarStructure: '[Aparência parecida com PT ≠ significado real em EN] → conferir sempre pelo contexto',
    highlightedSentence: {
      sentence: 'She assumed the comprehensive audit would resume on Monday, so she attended the sensible briefing.',
      parts: [
        { token: 'assumed', meaning: 'presumiu / supôs (não "assumiu culpa")' },
        { token: 'comprehensive', meaning: 'abrangente / completo (não "compreensivo")' },
        { token: 'resume', meaning: 'retomar / recomeçar (não "resumir")' },
        { token: 'attended', meaning: 'compareceu a (não "atendeu")' },
        { token: 'sensible', meaning: 'sensato / prático (não "sensível")' }
      ]
    },
    examples: {
      simple: ['Press Start to resume your game.', 'Pressione Start para retomar (continuar) seu jogo.'],
      intermediate: ['The team published a comprehensive guide covering edge cases.', 'A equipe publicou um guia abrangente cobrindo casos extremos.'],
      game: ['Do not pretend to be an ally — the guards will assume you are a spy.', 'Não finja ser um aliado — os guardas vão presumir que você é um espião.'],
      movie: ['He was surprisingly sympathetic when I told him the sensible plan fell apart.', 'Ele foi surpreendentemente solidário/compreensivo quando contei que o plano sensato desmoronou.'],
      tech: ['Never assume incoming JSON is sanitized; validate every field before persistence.', 'Nunca presuma que o JSON recebido está higienizado; valide cada campo antes de persistir.']
    },
    comparisonNote: 'Trinca de ouro: sensible = sensato; sensitive = sensível; sympathetic = solidário/empático (e NÃO "simpático"!).',
    commonBrazilianErrors: [
      'Traduzir "pretend" como "pretender" (o certo é "fingir"; "pretender" é "intend").',
      'Traduzir "resume" como "resumir" (o certo é "retomar"; "resumir" é "summarize").',
      'Traduzir "comprehensive" como "compreensivo" (o certo é "abrangente/completo").'
    ],
    visualSummary: [
      'pretend = fingir · assume = presumir · attend = comparecer',
      'resume = retomar · comprehensive = abrangente · actually = na verdade',
      'sensible = sensato · sensitive = sensível · sympathetic = solidário'
    ]
  },

  43: {
    whatYouWillLearn: 'Linguagem figurada, verbos metafóricos e nuance editorial C1 (convey, undermine, gloss over, compelling, subtle, compound, spark).',
    whyItMatters: 'Críticas de filmes, ensaios culturais, artigos de tecnologia e RPGs literários raramente falam tudo de forma seca — eles usam verbos metafóricos precisos para expressar argumento e tom.',
    grammarStructure: '[Verbo metafórico + conceito abstrato]: undermine trust · gloss over flaws · convey tension · spark debate',
    highlightedSentence: {
      sentence: 'While the film conveys quiet dread through subtle framing, a rushed third act undermines its compelling premise.',
      parts: [
        { token: 'conveys', meaning: 'transmite / comunica (emoção ou ideia)' },
        { token: 'subtle', meaning: 'sutil / discreto' },
        { token: 'undermines', meaning: 'mina / enfraquece por baixo' },
        { token: 'compelling', meaning: 'envolvente / convincente' }
      ]
    },
    examples: {
      simple: ['The short trailer conveys the dark mood immediately.', 'O trailer curto transmite o clima sombrio imediatamente.'],
      intermediate: ['The postmortem did not gloss over the root cause; it addressed every failure openly.', 'O postmortem não passou pano / encobriu a causa raiz; tratou cada falha abertamente.'],
      game: ['Small narrative choices compound across chapters, subtly reshaping faction loyalties.', 'Pequenas escolhas narrativas se acumulam ao longo dos capítulos, remodelando sutilmente lealdades.'],
      movie: ['A single lingering close-up conveys more heartbreak than pages of exposition.', 'Um único close demorado transmite mais dor do que páginas de explicação.'],
      tech: ['Silent fallbacks can undermine observability and mask critical regressions.', 'Fallbacks silenciosos podem minar a observabilidade e mascarar regressões críticas.']
    },
    comparisonNote: '"Gloss over" = passar por cima / disfarçar um defeito; "undermine" = corroer/enfraquecer a base de algo.',
    commonBrazilianErrors: [
      'Traduzir "compelling" como "compulsivo" (o certo é "cativante / convincente").',
      'Não captar o tom crítico de "gloss over" ou "paper over" em resenhas e análises.',
      'Ignorar a mudança de sentido quando "compound" funciona como verbo ("agravar / acumular").'
    ],
    visualSummary: [
      'convey = transmitir · compelling = convincente/envolvente · subtle = sutil',
      'undermine = minar/enfraquecer · gloss over = minimizar/passar por cima',
      'compound = acumular/agravar · spark = desencadear'
    ]
  },

  44: {
    whatYouWillLearn: 'Gírias contemporâneas de internet, YouTube, podcasts, comunidades de jogos e comédias atuais (no-brainer, sketchy, lowkey, legit, binge, hit different, hang tight).',
    whyItMatters: 'Fóruns (Reddit, Discord), reviews no YouTube e séries atuais misturam inglês padrão com expressões coloquiais que não aparecem em livros didáticos tradicionais.',
    grammarStructure: '[Gíria contemporânea → registro informal / humor / avaliação rápida]',
    highlightedSentence: {
      sentence: 'That free upgrade is a total no-brainer, though that third-party download link looks pretty sketchy.',
      parts: [
        { token: 'no-brainer', meaning: 'escolha óbvia que nem precisa pensar' },
        { token: 'sketchy', meaning: 'suspeito / duvidoso / pouco confiável' }
      ]
    },
    examples: {
      simple: ['Hang tight — the server will be back in two minutes.', 'Aguenta aí / aguarde firme — o servidor volta em dois minutos.'],
      intermediate: ['I lowkey enjoyed the side quests more than the main storyline.', 'Confesso (discretamente) que curti mais as missões secundárias do que a história principal.'],
      game: ['Playing this soundtrack late at night just hits different — legit masterpiece.', 'Ouvir essa trilha tarde da noite bate diferente (tem outro impacto) — obra-prima de verdade.'],
      movie: ['We binged the whole first season in one weekend, completely spoiler-free.', 'Maratonamos a primeira temporada inteira em um fim de semana, totalmente sem spoilers.'],
      tech: ['Moving static assets to a CDN was a no-brainer once latency jumped.', 'Mover arquivos estáticos para CDN foi uma escolha óbvia quando a latência subiu.']
    },
    comparisonNote: 'Reconhecer registro evita confusão: "legit" (= genuíno / de verdade) e "lowkey" (= discretamente / meio que) são informais, não técnicos.',
    commonBrazilianErrors: [
      'Traduzir "sketchy" como "rabiscado" em vez de "suspeito / duvidoso".',
      'Não entender "no-brainer" (achando que é ofensa, quando significa "decisão óbvia e fácil").',
      'Achar que "binge" só serve para comida (em séries = maratonar episódios).'
    ],
    visualSummary: [
      'no-brainer = decisão óbvia · sketchy = suspeito/duvidoso',
      'lowkey = discretamente/meio que · legit = legítimo/de verdade',
      'hang tight = aguarde firme · binge = maratonar · hits different = tem impacto especial'
    ]
  },

  46: {
    whatYouWillLearn: 'Sustentação de leitura longa (1.500+ palavras) sem fadiga: skimming estrutural, identificação de tese vs. evidência e ritmo contínuo sem tradução mental.',
    whyItMatters: 'Ler um parágrafo C1 é uma habilidade; atravessar um ensaio completo, RFC técnica ou capítulo de romance mantendo clareza da linha argumentativa exige estratégia de leitura.',
    grammarStructure: '[Tópico do parágrafo (1ª frase)] → [Evidência / Exemplo] → [Virada (However/Yet)] → [Conclusão / Síntese]',
    highlightedSentence: {
      sentence: 'Rather than chasing every unfamiliar adjective, anchor your reading on each paragraph\'s topic sentence and transition cues.',
      parts: [
        { token: 'Rather than chasing', meaning: 'em vez de perseguir (contraste de método)' },
        { token: 'topic sentence', meaning: 'frase-guia que abre o argumento do parágrafo' },
        { token: 'transition cues', meaning: 'conectores que indicam se o parágrafo reforça ou contesta o anterior' }
      ]
    },
    examples: {
      simple: ['Read the first and last sentences of a section to map its core point.', 'Leia a primeira e a última frase de uma seção para mapear o ponto central.'],
      intermediate: ['By treating technical RFCs as structured arguments rather than vocabulary lists, reading stamina grows rapidly.', 'Ao tratar RFCs técnicas como argumentos estruturados em vez de listas de palavras, o fôlego de leitura cresce rápido.'],
      game: ['Even lengthy RPG codex entries follow a clear arc: origin, conflict, and present-day impact.', 'Mesmo textos longos de códice em RPGs seguem um arco claro: origem, conflito e impacto atual.'],
      movie: ['Critics often bury their true verdict in the final two paragraphs after summarizing the plot.', 'Críticos costumam colocar seu veredito real nos dois últimos parágrafos após resumir a trama.'],
      tech: ['Skim the architecture overview first, then dive deeply only into the sections relevant to your incident.', 'Passe os olhos na visão geral de arquitetura primeiro e aprofunde apenas nas seções ligadas ao seu incidente.']
    },
    comparisonNote: 'Leitura intensiva (analisar cada estrutura) treina precisão; leitura extensiva (seguir o fluxo sem pausar) constrói resistência e velocidade real.',
    commonBrazilianErrors: [
      'Tratar textos de 1.500 palavras como exercícios de tradução frase por frase e cansar no 3º parágrafo.',
      'Ignorar marcadores de estrutura ("First...", "Conversely...", "In practice...") que entregam o mapa do texto.'
    ],
    visualSummary: [
      'Mapeie a frase-tópico e os conectores de virada em cada parágrafo',
      'Aceite 95% de clareza em leitura longa sem interromper o fluxo',
      'Alterne leitura intensiva curta com leitura extensiva contínua'
    ]
  },

  47: {
    whatYouWillLearn: 'Leitura veloz de legendas a 175–185 WPM: visão periférica, captura por blocos (chunks) de 3–4 palavras e redução da subvocalização.',
    whyItMatters: 'Diálogos rápidos de comédias, thrillers e cenas de ação exibem duas linhas por menos de 3 segundos. Acompanhar sem pausar exige capturar sentido em bloco, não sílaba por sílaba.',
    grammarStructure: '[Bloco 1: sujeito+verbo] + [Bloco 2: núcleo de sentido] → sem traduzir mentalmente para PT',
    highlightedSentence: {
      sentence: "Wait — did he just say we're out of fuel, or that the gauge is busted? Either way, brace yourself!",
      parts: [
        { token: "we're out of fuel", meaning: 'bloco instantâneo: estamos sem combustível' },
        { token: 'the gauge is busted', meaning: 'o marcador pifou/quebrou' },
        { token: 'Either way, brace yourself', meaning: 'de qualquer jeito, prepare-se para o impacto' }
      ]
    },
    examples: {
      simple: ['Heads up — incoming from the left!', 'Atenção — vindo pela esquerda!'],
      intermediate: ['Either way, we are running out of time to verify the manifest.', 'De qualquer forma, estamos ficando sem tempo para conferir o manifesto.'],
      game: ['"Shields down! Reroute power to thrusters — brace for impact!"', '"Escudos caíram! Redirecione energia para os propulsores — prepare-se para o impacto!"'],
      movie: ['"Hold on, did you just wing that entire speech?" — "Pretty much, yeah."', '"Espera, você acabou de improvisar aquele discurso inteiro?" — "Basicamente, sim."'],
      tech: ['Fast-paced engineering talks become effortless once recurring phrases register as single visual chunks.', 'Palestras técnicas rápidas ficam naturais quando frases recorrentes são reconhecidas como blocos visuais únicos.']
    },
    comparisonNote: 'No método de 3 passadas, a Passada 1 NUNCA pausa — ela obriga o cérebro a adaptar-se à cadência real do cinema.',
    commonBrazilianErrors: [
      'Pausar a cada fala perdida de 5% e destruir o treino de velocidade.',
      'Mover os olhos palavra por palavra traduzindo mentalmente em voz interna para português.'
    ],
    visualSummary: [
      'Fixe o olhar no centro de cada bloco de 3–4 palavras',
      'Passada 1 sem pausas → Passada 2 consulta cirúrgica → Passada 3 sem tradução',
      'Entender 90%+ em 175+ WPM já garante acompanhamento fluido em tempo real'
    ]
  },

  49: {
    whatYouWillLearn: 'Leitura autônoma de RPGs densos e narrativas literárias C1: registro arcaico/diplomático, escolhas morais ambíguas e filtro inteligente de vocabulário útil vs. fantasia.',
    whyItMatters: 'RPGs narrativos (Disco Elysium, Baldur\'s Gate, The Witcher, Pentiment) oferecem dezenas de milhares de palavras ricas em subtexto, política e vocabulário C1.',
    grammarStructure: '[Registro formal/literário]: heed (dar ouvidos) · forge (forjar) · oath (juramento) · counsel (conselho) · past the point of no return',
    highlightedSentence: {
      sentence: 'Diplomacy is a fragile bargain, Commander: break faith once, and neither faction will heed your counsel.',
      parts: [
        { token: 'fragile bargain', meaning: 'acordo/pacto frágil' },
        { token: 'break faith', meaning: 'quebrar a confiança / trair a palavra dada' },
        { token: 'heed your counsel', meaning: 'dar ouvidos ao seu conselho' }
      ]
    },
    examples: {
      simple: ['He swore an oath to protect the citadel.', 'Ele fez um juramento de proteger a cidadela.'],
      intermediate: ['The treaty was ratified reluctantly, leaving deep resentment beneath the surface.', 'O tratado foi ratificado a contragosto, deixando profundo ressentimento sob a superfície.'],
      game: ['"We are past the point of no return — every alliance we forged gets tested tonight."', '"Passamos do ponto sem volta — cada aliança que forjamos será testada hoje à noite."'],
      movie: ['"Heed my warning, or you will pay the price when winter reaches the valley."', '"Dê ouvidos ao meu aviso, ou pagará o preço quando o inverno chegar ao vale."'],
      tech: ['Long-form architecture proposals use similar persuasive rhetoric: weighing trade-offs, precedents, and long-term risk.', 'Propostas longas de arquitetura usam retórica persuasiva semelhante: pesando trade-offs, precedentes e risco de longo prazo.']
    },
    comparisonNote: 'Regra de ouro em RPGs C1: adicione ao Anki palavras transferíveis ("heed", "bargain", "reluctantly"); ignore termos inventados de lore fantástico.',
    commonBrazilianErrors: [
      'Gastar energia minerando jargões fictícios de magia/fantasia em vez de vocabulário C1 real.',
      'Ignorar o tom diplomático ou irônico de um NPC que fala de modo polido enquanto ameaça.'
    ],
    visualSummary: [
      'Filtre vocabulário real transferível (heed, counsel, reluctant) de jargão fictício',
      'Observe quem concede, pressiona ou blefa em diálogos políticos',
      'Jogue sessões inteiras em inglês registrando tempo na Central Minha Imersão'
    ]
  },

  50: {
    whatYouWillLearn: 'Compreensão de cinema integral (90–120 min) apenas com legendas em inglês: acompanhamento de trama, viradas, humor e subtexto sem interrupções.',
    whyItMatters: 'Assistir a um filme inédito inteiro sem legenda em português é o teste de fogo definitivo da sua fluência receptiva em entretenimento.',
    grammarStructure: '[Compreensão global contínua]: tolerar 5% de ruído mantendo 95% de clareza de trama, motivação e tom',
    highlightedSentence: {
      sentence: 'Everything is finally coming together — sit back, let the dialogue flow, and enjoy the ride.',
      parts: [
        { token: 'coming together', meaning: 'se encaixando / tomando forma coerente' },
        { token: 'let the dialogue flow', meaning: 'acompanhar o fluxo contínuo sem pausar a cada gíria' },
        { token: 'enjoy the ride', meaning: 'aproveitar a experiência' }
      ]
    },
    examples: {
      simple: ['We watched the whole film with English captions only.', 'Assistimos ao filme inteiro apenas com legendas em inglês.'],
      intermediate: ['Even when a rapid regional joke slips past, context keeps the emotional beat crystal clear.', 'Mesmo quando uma piada regional rápida escapa, o contexto mantém o ritmo emocional cristalino.'],
      game: ['Extended cinematic cutscenes now unfold naturally without pausing to look up idioms.', 'Cutscenes cinematográficas longas agora se desenrolam naturalmente sem pausar para consultar expressões.'],
      movie: ['"Look, I know it sounds crazy, but trust me — every piece is coming together."', '"Olha, sei que parece loucura, mas confie em mim — cada peça está se encaixando."'],
      tech: ['Following two-hour conference keynotes with English captions uses the exact same sustained attention muscle.', 'Acompanhar palestras de duas horas de conferências com legendas EN usa exatamente o mesmo músculo de atenção contínua.']
    },
    comparisonNote: 'Até nativos perdem 2–5% de falas murmuradas ou referências locais obscuras; fluência real é acompanhar a obra inteira com prazer e autonomia.',
    commonBrazilianErrors: [
      'Achar que perder 3 frases em 2 horas significa "ainda não sei inglês".',
      'Voltar para a legenda em português nos primeiros 5 minutos difíceis (quando o ouvido ainda está aquecendo).'
    ],
    visualSummary: [
      'Dê 10 minutos de aquecimento antes de julgar a dificuldade de um filme',
      'Avalie a compreensão pelo todo: trama, motivações, conflito e viradas',
      'Registre o filme na Central Minha Imersão com sua nota real de clareza'
    ]
  },

  52: {
    whatYouWillLearn: 'Consolidação final do ciclo 2027, comparação baseada em evidências (Diagnóstico Inicial vs. Avaliação Final) e plano de manutenção natural para 2028+.',
    whyItMatters: 'Aprender um idioma não termina em 31/12 — ele transita de "estudo estruturado" para "hábito de lazer e profissão" (jogos, filmes, documentação e livros em inglês).',
    grammarStructure: '[Consolidação vitalícia]: input compreensível diário + revisão espaçada enxuta + leitura/mídia autêntica',
    highlightedSentence: {
      sentence: 'Your consistency this year is nothing short of remarkable — English is now a tool you own, not a barrier.',
      parts: [
        { token: 'nothing short of remarkable', meaning: 'nada menos que extraordinário (collocation C1 enfática)' },
        { token: 'a tool you own', meaning: 'ferramenta que você domina no dia a dia' }
      ]
    },
    examples: {
      simple: ['Keep reading a little every week to keep your English sharp.', 'Continue lendo um pouco toda semana para manter seu inglês afiado.'],
      intermediate: ['Consistency over twelve months outperforms sporadic weekend marathons every time.', 'Constância ao longo de doze meses supera maratonas esporádicas de fim de semana todas as vezes.'],
      game: ['New Game+ unlocked: every RPG, wiki, patch note, and community discussion is now directly accessible.', 'New Game+ desbloqueado: todo RPG, wiki, patch note e discussão da comunidade agora está diretamente acessível.'],
      movie: ['Look how far you have come in one year — honestly, that is nothing short of remarkable.', 'Olha o quão longe você chegou em um ano — sinceramente, isso é nada menos que extraordinário.'],
      tech: ['Reading primary documentation, RFCs, and engineering essays directly in English compounds your career leverage in 2028 and beyond.', 'Ler documentação primária, RFCs e ensaios de engenharia direto em inglês multiplica sua alavancagem profissional em 2028 em diante.']
    },
    comparisonNote: 'Em 2028, use o modo Manutenção Livre: 10 min de Anki (apenas novas expressões que valem a pena) + seu lazer normal em inglês.',
    commonBrazilianErrors: [
      'Achar que terminar o calendário encerra o contato com o idioma (sem contato, o vocabulário passivo esfria).',
      'Medir evolução só pela perfeição absoluta em vez de comparar com seu próprio ponto de partida em 01/01/2027.'
    ],
    visualSummary: [
      'Execute a Avaliação Final 2027 (12q) e abra o Relatório Comparativo na aba Evolução',
      'Compare seu Diagnóstico Inicial com suas evidências reais de fim de ano',
      'Modo 2028+: manutenção sem pressão via jogos, filmes, livros e docs técnicos'
    ]
  }
};
