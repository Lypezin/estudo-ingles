import type { DeepLessonUnit } from '../lessons';

// =============================================================================
// AULAS APROFUNDADAS ARTESANAIS — SEMANAS RESTANTES PARTE 1 (SEMANAS 16 A 35)
// =============================================================================
export const Q2Q4_REMAINING_PART1: Record<number, Partial<DeepLessonUnit>> = {
  16: {
    whatYouWillLearn: 'Present Perfect (have/has + particípio) como ponte entre passado e presente, contrações \'ve / \'s (= has) e o contraste since vs. for.',
    whyItMatters: 'Em patch notes, notificações de RPG e séries, novidades que importam agora quase sempre usam Present Perfect ("A new patch has arrived", "I\'ve lost the key").',
    grammarStructure: "[Sujeito + have/has ('ve/'s) + particípio] · [since + ponto inicial] · [for + duração]",
    forms: {
      affirmative: "The studio has released three free expansions since 2024.",
      negative: "We haven't found the missing relic yet.",
      interrogative: "Have you ever played this campaign on nightmare mode?"
    },
    highlightedSentence: {
      sentence: "He's guarded this bridge for ten years since the war ended.",
      parts: [
        { token: "He's guarded", meaning: "He HAS guarded (Present Perfect: guarda desde então até hoje)" },
        { token: 'for ten years', meaning: 'duração acumulada ("há dez anos")' },
        { token: 'since the war ended', meaning: 'marco inicial exato no tempo ("desde que a guerra terminou")' }
      ]
    },
    examples: {
      simple: ["I've finished the first chapter.", 'Eu terminei o primeiro capítulo (e agora posso avançar).'],
      intermediate: ['Our database has processed over a million queries since Monday.', 'Nosso banco de dados processou mais de um milhão de consultas desde segunda-feira.'],
      game: ["You've discovered a hidden shrine! This curse has lingered here for centuries.", 'Você descobriu um santuário oculto! Esta maldição persiste aqui há séculos.'],
      movie: ["Something's changed — she's been acting strange ever since Tuesday.", 'Algo mudou — ela tem agido estranho desde terça-feira.'],
      tech: ['The maintainer has deprecated the legacy endpoint for two major versions.', 'O mantenedor descontinuou o endpoint legado há duas versões principais.']
    },
    comparisonNote: "Atenção ao 's seguido de particípio: \"She's left\" = \"She HAS left\" (Ela saiu), nunca \"She is\".",
    commonBrazilianErrors: [
      'Traduzir "have/has + particípio" literalmente como "eu tenho feito" quando o português usa passado simples ("terminei", "perdi").',
      'Trocar "since" (marco inicial) por "for" (duração total).',
      'Confundir "He\'s gone" (He has gone) com "He is".'
    ],
    visualSummary: [
      'Have/Has + particípio liga um fato passado ao estado atual',
      'Since + ponto no calendário · For + quantidade de tempo',
      "'s + particípio (gone, taken, changed) = HAS, nunca IS"
    ]
  },

  17: {
    whatYouWillLearn: 'Marcadores de status (already, yet, still, just) e o contraste vital entre used to (hábito passado encerrado) e be/get used to (estar/ficar acostumado hoje).',
    whyItMatters: 'Essas cinco expressões definem se uma tarefa já terminou, ainda pende ou virou rotina — erro aqui inverte o status inteiro de missões e diálogos.',
    grammarStructure: '[already = já] · [just = acabou de] · [still = ainda] · [not... yet = ainda não] · [used to + verbo vs. be used to + -ing]',
    forms: {
      affirmative: 'I have just saved the file. / I used to pause every minute.',
      negative: "You haven't unlocked fast travel yet. / I'm not used to this layout.",
      interrogative: 'Have you already cleared the eastern outpost?'
    },
    highlightedSentence: {
      sentence: "I used to rely on Portuguese captions, yet I'm finally used to reading English subtitles.",
      parts: [
        { token: 'used to rely', meaning: 'costumava depender no passado (hábito encerrado)' },
        { token: 'yet', meaning: 'contraste ("porém / mas")' },
        { token: "I'm ... used to reading", meaning: 'estou acostumado hoje (be used to + -ing)' }
      ]
    },
    examples: {
      simple: ['She has just arrived home.', 'Ela acabou de chegar em casa.'],
      intermediate: ['The build still fails on Windows even though tests already pass on Linux.', 'O build ainda falha no Windows embora os testes já passem no Linux.'],
      game: ["You haven't unlocked fast travel yet, though you've already cleared two outposts.", 'Você ainda não desbloqueou viagem rápida, embora já tenha limpado dois postos.'],
      movie: ["I used to hate horror movies, but I'm used to jump scares by now.", 'Eu costumava odiar filmes de terror, mas já estou acostumado com sustos.'],
      tech: ['Developers used to configure Webpack manually; now many are used to Vite.', 'Desenvolvedores costumavam configurar o Webpack manualmente; hoje muitos estão acostumados ao Vite.']
    },
    comparisonNote: 'Tem BE ou GET antes de "used to"? Significa "acostumado" (presente/processo). Não tem? Significa "costumava" (passado encerrado).',
    commonBrazilianErrors: [
      'Ler "I\'m used to working late" como "Eu costumava trabalhar até tarde".',
      'Confundir "just" (acabou de) com "just" (apenas/só) sem olhar o verbo seguinte.',
      'Esquecer que "yet" no meio da frase sem negativa significa "porém".'
    ],
    visualSummary: [
      'Already (já) · Just (acabou de) · Still (continua) · Not... yet (ainda não)',
      'Used to + verbo = hábito passado encerrado',
      'Be/Get used to + -ing/coisa = estar/ficar acostumado'
    ]
  },

  19: {
    whatYouWillLearn: 'Hipóteses, desejos e cenários imaginários com would (\'d), could, Second Conditional (If + passado, would) e preferência firme com would rather.',
    whyItMatters: 'Diálogos de RPG e filmes constantemente discutem planos alternativos ("If I were you, I\'d run", "That wouldn\'t work"). Sem dominar would/\'d, o leitor confunde hipótese com passado real.',
    grammarStructure: "[If + Past Simple, Sujeito + would/could + verbo base] · [Sujeito + would rather ('d rather) + verbo base]",
    forms: {
      affirmative: 'If we had a heavier shield, we would survive that strike.',
      negative: "I wouldn't trust that merchant even if he offered a discount.",
      interrogative: 'Would you rather stealth past the guards or fight them head-on?'
    },
    highlightedSentence: {
      sentence: "If I were in your boots, I'd rather wait until dawn than cross the swamp blind.",
      parts: [
        { token: 'If I were', meaning: 'hipótese irreal no presente ("Se eu estivesse no seu lugar")' },
        { token: "I'd rather wait", meaning: 'I WOULD rather wait ("eu preferiria esperar")' },
        { token: 'than cross', meaning: 'comparação da escolha ("do que atravessar")' }
      ]
    },
    examples: {
      simple: ['If I had more time, I would read another chapter.', 'Se eu tivesse mais tempo, leria outro capítulo.'],
      intermediate: ['Removing this index would slow down every report by ten seconds.', 'Remover este índice deixaria cada relatório dez segundos mais lento.'],
      game: ["Without cold resistance, your stamina would drain twice as fast in the glacier.", 'Sem resistência ao frio, seu vigor cairia duas vezes mais rápido na geleira.'],
      movie: ["I'd love to stay, honestly, but my sister would kill me if I missed dinner.", 'Eu adoraria ficar, sinceramente, mas minha irmã me mataria se eu perdesse o jantar.'],
      tech: ['Switching to streaming responses would cut perceived latency dramatically.', 'Mudar para respostas em streaming reduziria drasticamente a latência percebida.']
    },
    comparisonNote: "Desambiguação rápida do 'd: 'd + verbo base (I'd go, I'd rather) = WOULD; 'd + particípio (I'd gone) ou 'd better = HAD.",
    commonBrazilianErrors: [
      'Achar que o verbo no passado após "If" ("If we had...") significa que a ação realmente aconteceu no passado.',
      'Traduzir "I\'d rather" como "eu tive antes" em vez de "eu preferiria".',
      'Perder o "\'d" colado ao pronome em legendas rápidas e ler hipótese como fato.'
    ],
    visualSummary: [
      'If + passado + would = hipótese imaginária no presente/futuro',
      "'d + verbo base = would · 'd rather = preferiria",
      'Would também expressa recusa no passado ("The door wouldn\'t open")'
    ]
  },

  20: {
    whatYouWillLearn: 'Voz Passiva em todos os tempos mais comuns da leitura técnica, notícias e patch notes (is/was/has been/is being/cannot be + particípio).',
    whyItMatters: 'Patch notes, manuais de software e jornais priorizam o objeto afetado ("The crash was fixed", "Loot cannot be traded") em vez de quem fez a ação.',
    grammarStructure: '[Sujeito afetado + verbo BE (no tempo certo) + Particípio (-ed / 3ª coluna)] + (opcional: by + agente)',
    forms: {
      affirmative: 'The exploit has been patched and servers are being restarted.',
      negative: 'Bound quest items cannot be sold or dropped.',
      interrogative: 'Was the save file corrupted during the power cut?'
    },
    highlightedSentence: {
      sentence: 'Legendary items cannot be dismantled once they have been enchanted by a master smith.',
      parts: [
        { token: 'cannot be dismantled', meaning: 'voz passiva modal ("não podem ser desmontados")' },
        { token: 'once', meaning: 'condição temporal ("uma vez que / assim que")' },
        { token: 'have been enchanted', meaning: 'passiva no Present Perfect ("tenham sido encantados")' }
      ]
    },
    examples: {
      simple: ['The bridge was rebuilt last year.', 'A ponte foi reconstruída no ano passado.'],
      intermediate: ['All incoming payloads are validated before being stored.', 'Todos os payloads recebidos são validados antes de serem armazenados.'],
      game: ['Fixed an issue where shields were not being repaired when resting at camp.', 'Corrigido um problema em que escudos não estavam sendo reparados ao descansar no acampamento.'],
      movie: ["Someone's been watching this apartment — the lock was forced from outside.", 'Alguém tem vigiado este apartamento — a fechadura foi forçada por fora.'],
      tech: ['Deprecated endpoints will be removed in v4 unless an override flag is supplied.', 'Endpoints descontinuados serão removidos na v4, a menos que uma flag de substituição seja informada.']
    },
    comparisonNote: 'Quem faz a ação nem sempre é o sujeito! Sempre pergunte: o sujeito executa o verbo ou RECEBE a ação ("be + particípio")?',
    commonBrazilianErrors: [
      'Ler "The hero was defeated by the shadow" como se o herói tivesse vencido, ignorando "was + particípio".',
      'Não reconhecer "is being + particípio" ("está sendo...") em avisos de atualização.',
      'Confundir "has fixed" (ativa: corrigiu) com "has been fixed" (passiva: foi corrigido).'
    ],
    visualSummary: [
      'Be + Particípio = sujeito SOFRE a ação',
      'is being fixed = está sendo corrigido · has been fixed = foi corrigido',
      'cannot be + particípio = não pode ser (restrição frequente em itens/APIs)'
    ]
  },

  21: {
    whatYouWillLearn: 'Orações relativas (who, which, that, whose, where) e a elipse do pronome ("o that invisível") em frases longas de livros, artigos e jogos.',
    whyItMatters: 'Frases intermediárias e avançadas embutem explicações no meio do sujeito ("The merchant you met yesterday vanished"). Reconhecer onde o bloco começa e termina elimina o "me perdi no meio da frase".',
    grammarStructure: '[Substantivo + (who/which/that/whose) + bloco descritivo] + [Verbo principal da frase]',
    forms: {
      affirmative: 'The key (that) the guard dropped opens the north tower.',
      negative: "The patch, which wasn't tested on Linux, broke audio.",
      interrogative: 'Whose banner is hanging over the fortress gate?'
    },
    highlightedSentence: {
      sentence: 'The blueprint the engineer left in the vault reveals a flaw that nobody noticed.',
      parts: [
        { token: 'The blueprint [that] the engineer left in the vault', meaning: 'sujeito expandido com "that" invisível ("o projeto QUE o engenheiro deixou")' },
        { token: 'reveals', meaning: 'verbo principal da frase inteira (ligado a "The blueprint")' },
        { token: 'that nobody noticed', meaning: 'oração relativa qualificando "a flaw"' }
      ]
    },
    examples: {
      simple: ['The book that I borrowed is great.', 'O livro que eu peguei emprestado é ótimo.'],
      intermediate: ['Users whose tokens expired must refresh the session.', 'Usuários cujos tokens expiraram precisam renovar a sessão.'],
      game: ['The potion you brewed restores twice the health of standard flasks.', 'A poção (que) você preparou restaura o dobro da vida dos frascos comuns.'],
      movie: ["That's the witness whose testimony changed the whole trial.", 'Essa é a testemunha cujo depoimento mudou todo o julgamento.'],
      tech: ['The query the dashboard runs every minute scans the entire table.', 'A consulta (que) o painel executa todo minuto varre a tabela inteira.']
    },
    comparisonNote: 'Dois substantivos colados ("The file the script generated...") quase sempre escondem um "QUE" invisível no meio!',
    commonBrazilianErrors: [
      'Travar quando aparecem dois sujeitos seguidos sem "that" ("The sword the king forged...").',
      'Confundir "whose" (cujo / de quem) com "who\'s" (quem é / quem tem).',
      'Perder o verbo principal da frase depois de uma relativa longa entre vírgulas.'
    ],
    visualSummary: [
      'Substantivo + Sujeito + Verbo = "that" invisível ("que...")',
      'Whose = cujo / cuja (indica posse)',
      'Entre vírgulas (, which ...) = comentário extra — ligue o que vem antes ao verbo que vem depois'
    ]
  },

  24: {
    whatYouWillLearn: 'Os phrasal verbs mais recorrentes de filmes, séries e conversas informais (figure out, turn out, end up, find out, show up, pull off, bring up, get over).',
    whyItMatters: 'Em diálogos naturais, nativos preferem phrasal verbs a verbos latinos ("figure out" em vez de "deduce", "turn out" em vez de "result"). Reconhecê-los como unidade única destrava séries inteiras.',
    grammarStructure: '[Verbo + Partícula = significado único idiomático] · Atenção a phrasal verbs separáveis: figure IT out / pull IT off',
    highlightedSentence: {
      sentence: "It turned out he never showed up, so we ended up figuring the puzzle out ourselves.",
      parts: [
        { token: 'turned out', meaning: 'acabou se revelando / descobriu-se que' },
        { token: 'showed up', meaning: 'apareceu / compareceu' },
        { token: 'ended up', meaning: 'acabou (fazendo algo não planejado)' },
        { token: 'figuring ... out', meaning: 'decifrando / descobrindo (separado pelo objeto no meio!)' }
      ]
    },
    examples: {
      simple: ['Did you find out who called?', 'Você descobriu quem ligou?'],
      intermediate: ['We brought up the security risk before the release went live.', 'Levantamos/mencionamos o risco de segurança antes de a versão ir ao ar.'],
      game: ["I can't believe you pulled off a no-hit boss fight on your second try!", 'Não acredito que você conseguiu realizar uma luta sem levar dano na segunda tentativa!'],
      movie: ["Don't bring it up at dinner — she still hasn't gotten over the breakup.", 'Não toque nesse assunto no jantar — ela ainda não superou o término.'],
      tech: ['The slow query turned out to be caused by an unindexed join.', 'A consulta lenta acabou se revelando causada por um join sem índice.']
    },
    comparisonNote: 'Nunca traduza a partícula isolada ("out" ≠ fora; "up" ≠ para cima). Trate "pull off" (= conseguir algo difícil) e "turn out" (= acabar sendo) como palavras únicas.',
    commonBrazilianErrors: [
      'Traduzir "turn out" literalmente como "virar para fora".',
      'Não perceber o phrasal verb quando o objeto fica no meio ("figure the whole mystery out").',
      'Confundir "bring up" (mencionar assunto / criar filhos) com "show up" (aparecer).'
    ],
    visualSummary: [
      'figure out = decifrar · find out = descobrir · turn out = acabar se revelando',
      'end up + -ing = acabar fazendo · pull off = conseguir realizar algo difícil',
      'show up = aparecer · bring up = trazer à tona · get over = superar'
    ]
  },

  25: {
    whatYouWillLearn: 'Cadeia de referências em diálogos e textos (it, them, those, one/ones, each other, themselves, either/neither) para nunca perder de quem ou de quê a frase fala.',
    whyItMatters: 'Em textos longos e legendas rápidas, inglês evita repetir substantivos usando "one/ones", "those" e "neither". Perder o referente confunde totalmente quem fez o quê.',
    grammarStructure: '[one/ones = substitui substantivo já citado] · [either = qualquer um dos dois] · [neither = nenhum dos dois] · [each other = um ao outro]',
    highlightedSentence: {
      sentence: 'Both keys look identical, yet neither one fits the lock; try the brass ones instead.',
      parts: [
        { token: 'neither one', meaning: 'nenhuma das duas (sentido negativo sem "not")' },
        { token: 'the brass ones', meaning: 'as de latão ("ones" substitui "keys")' },
        { token: 'instead', meaning: 'em vez disso' }
      ]
    },
    examples: {
      simple: ['My old headset broke, so I bought a wireless one.', 'Meu fone antigo quebrou, então comprei um sem fio.'],
      intermediate: ['Neither option solves the bottleneck without increasing memory usage.', 'Nenhuma das duas opções resolve o gargalo sem aumentar o uso de memória.'],
      game: ['The twin bosses heal each other unless you keep them separated.', 'Os chefes gêmeos curam um ao outro, a menos que você os mantenha separados.'],
      movie: ["I didn't like the ending either — those earlier episodes were way tighter.", 'Eu também não gostei do final — aqueles episódios anteriores eram bem mais enxutos.'],
      tech: ['Choose either JSON or CSV; those schemas support nested metadata.', 'Escolha JSON ou CSV; esses esquemas suportam metadados aninhados.']
    },
    comparisonNote: 'Diferencie "each other" (reciprocidade: A ajuda B e B ajuda A) de "themselves" (reflexivo: eles próprios / sozinhos).',
    commonBrazilianErrors: [
      'Traduzir "one/ones" como o número "um" em "the red ones" (= os vermelhos).',
      'Confundir "either" (qualquer um / também em frase negativa) com "neither" (nenhum dos dois).',
      'Não voltar uma frase atrás para checar a qual substantivo "those" ou "it" se refere.'
    ],
    visualSummary: [
      'One / Ones = retoma o substantivo anterior sem repetir',
      'Either = um ou outro (ou "também" após negativa) · Neither = nenhum dos dois',
      'Each other = um ao outro (recíproco) · Themselves = eles mesmos'
    ]
  },

  26: {
    whatYouWillLearn: 'Síntese integrada da gramática base A1→B1 e transição consciente para leitura de precisão e velocidade (B2→C1) no 2º semestre.',
    whyItMatters: 'Antes de acelerar para textos técnicos densos, ironia e legendas em 155+ WPM, você precisa combinar tempos verbais, passiva, modais, condicionais e phrasal verbs no mesmo parágrafo sem pausar.',
    grammarStructure: '[Tempos + Modais + Condicionais + Passiva + Relativas + Phrasal Verbs integrados na mesma frase]',
    highlightedSentence: {
      sentence: "Although the patch wasn't released until Friday, players who had tested the beta figured out the new build quickly.",
      parts: [
        { token: "Although ... wasn't released until Friday", meaning: 'contraste + voz passiva + limite temporal' },
        { token: 'who had tested', meaning: 'relativa + Past Perfect (ação anterior)' },
        { token: 'figured out', meaning: 'phrasal verb ("decifraram")' }
      ]
    },
    examples: {
      simple: ['Even though the guide was long, it helped me finish the level.', 'Embora o guia fosse longo, ajudou-me a terminar a fase.'],
      intermediate: ['Unless the backup has been verified, we should not migrate production data yet.', 'A menos que o backup tenha sido verificado, não devemos migrar dados de produção ainda.'],
      game: ['Once the barrier has been shattered, you can stagger the guardian before it recovers.', 'Assim que a barreira tiver sido quebrada, você pode atordoar o guardião antes que ele se recupere.'],
      movie: ["If he'd shown up earlier, we wouldn't have ended up waiting in the rain.", 'Se ele tivesse aparecido mais cedo, não teríamos acabado esperando na chuva.'],
      tech: ['The service that had been leaking memory was finally patched without breaking clients.', 'O serviço que vinha vazando memória foi finalmente corrigido sem quebrar os clientes.']
    },
    comparisonNote: 'Da Semana 27 em diante, o foco muda de "aprender regras de base" para precisão numérica, vocabulário abstrato, subtexto e velocidade real.',
    commonBrazilianErrors: [
      'Acertar cada regra isoladamente, mas errar quando duas regras aparecem juntas (ex.: passiva + unless).',
      'Querer avançar para C1 sem revisar habilidades B1 que ainda estão abaixo de 75%.'
    ],
    visualSummary: [
      'Marco do 1º semestre: toda a gramática essencial de leitura está coberta',
      'Quebre frases longas nos conectores (although, unless, once, who/which)',
      'Use o Diagnóstico/Avaliação do 2º Trimestre para mapear lacunas antes do B2'
    ]
  },

  28: {
    whatYouWillLearn: 'Leitura cirúrgica de variações numéricas (by vs. to), aproximações (nearly, roughly, over, under) e multiplicadores (twofold, half as much) em dados, relatórios e patch notes.',
    whyItMatters: 'Para Engenharia de Software, Análise de Dados e RPGs (buffs/nerfs), errar uma única preposição ("reduced by 20%" vs. "reduced to 20%") altera totalmente a decisão.',
    grammarStructure: '[verbo de variação + BY + delta] vs. [verbo de variação + TO + valor final] · [nearly / roughly / over + número]',
    highlightedSentence: {
      sentence: 'Latency dropped by 40ms to 65ms, while throughput nearly doubled under peak load.',
      parts: [
        { token: 'dropped by 40ms', meaning: 'variação: caiu 40ms (saía de 105ms)' },
        { token: 'to 65ms', meaning: 'valor final atingido após a queda' },
        { token: 'nearly doubled', meaning: 'quase dobrou (não chegou exatamente a 2x)' }
      ]
    },
    examples: {
      simple: ['The price rose by ten dollars.', 'O preço subiu dez dólares.'],
      intermediate: ['Quarterly revenue increased to $4.2M, roughly 18% above forecast.', 'A receita trimestral subiu para US$ 4,2 milhões, aproximadamente 18% acima do previsto.'],
      game: ['Fireball mana cost was reduced by 15%, and cooldown was lowered to 6 seconds.', 'O custo de mana da Bola de Fogo foi reduzido em 15%, e a recarga foi reduzida para 6 segundos.'],
      movie: ['Over two hundred guests showed up — nearly twice what the hall can hold.', 'Mais de duzentos convidados apareceram — quase o dobro do que o salão comporta.'],
      tech: ['Caching cut database reads threefold, bringing p95 response times down to 32ms.', 'O cache reduziu leituras no banco em três vezes, levando o tempo p95 para 32ms.']
    },
    comparisonNote: 'By = quanto mudou (delta). To = onde chegou (destino). Nearly = quase (um pouco abaixo). Over = mais de.',
    commonBrazilianErrors: [
      'Confundir "reduced to 30%" (ficou em 30%) com "reduced by 30%" (caiu 30% do original).',
      'Ler "nearly 50" como "mais de 50" (na verdade é quase 50, ainda abaixo).',
      'Não reconhecer sufixo "-fold" (twofold = dobro, threefold = triplo, tenfold = dez vezes).'
    ],
    visualSummary: [
      'BY = tamanho da mudança · TO = valor final',
      'Nearly = quase · Roughly = aproximadamente · Over = mais de',
      '-fold (twofold, threefold) = multiplicação exata'
    ]
  },

  29: {
    whatYouWillLearn: 'Conectores de nível B2 usados em artigos, ensaios e documentação (despite, in spite of, whereas, nevertheless, nonetheless, albeit, given that).',
    whyItMatters: 'Esses conectores estruturam argumentos complexos. Eles avisam exatamente quando o autor está concedendo um ponto, comparando dois lados ou mantendo uma conclusão apesar de obstáculos.',
    grammarStructure: '[Despite/In spite of + substantivo/-ing] · [Clause A, whereas Clause B] · [Nevertheless/Nonetheless = ainda assim] · [Albeit + adjetivo/bloco curto]',
    highlightedSentence: {
      sentence: 'Despite its steep learning curve, the engine performs smoothly, albeit with higher RAM usage.',
      parts: [
        { token: 'Despite its steep learning curve', meaning: 'apesar da curva de aprendizado íngreme (substantivo, sem verbo)' },
        { token: 'performs smoothly', meaning: 'ideia principal positiva' },
        { token: 'albeit with higher RAM usage', meaning: 'ressalva elegante ("embora / ainda que com maior uso de RAM")' }
      ]
    },
    examples: {
      simple: ['Despite the rain, we walked to the station.', 'Apesar da chuva, fomos andando até a estação.'],
      intermediate: ['Given that traffic doubled, the cluster held up remarkably well.', 'Dado que o tráfego dobrou, o cluster aguentou notavelmente bem.'],
      game: ['Heavy spears deal piercing damage, whereas curved blades excel against unarmored foes.', 'Lanças pesadas causam dano perfurante, ao passo que lâminas curvas brilham contra inimigos sem armadura.'],
      movie: ["It's a risky plan; nonetheless, it's the only shot we've got.", 'É um plano arriscado; ainda assim, é a única chance que temos.'],
      tech: ['The migration succeeded, albeit slower than planned; whereas v1 locked tables, v2 runs online.', 'A migração funcionou, embora mais devagar que o previsto; enquanto a v1 travava tabelas, a v2 roda online.']
    },
    comparisonNote: 'Despite/In spite of nunca recebem "of" extra em "despite" (jamais "despite of") e sempre antecedem substantivo ou -ing; Although pede sujeito + verbo.',
    commonBrazilianErrors: [
      'Achar que "whereas" significa "onde" — na verdade indica contraste direto ("enquanto / ao passo que").',
      'Travar na palavra "albeit" (= "embora / ainda que", sempre seguida de um trecho curto sem verbo conjugado).',
      'Ignorar "given that" (= "tendo em vista que / já que").'
    ],
    visualSummary: [
      'Despite / In spite of + coisa/-ing = apesar de',
      'Whereas = ao passo que (contraste entre A e B)',
      'Nevertheless / Nonetheless = ainda assim · Albeit = ainda que'
    ]
  },

  30: {
    whatYouWillLearn: 'Palavras-ponte que ligam parágrafos inteiros sem repetir ideias (the former, the latter, otherwise, therefore, thus, thereby, meanwhile, instead).',
    whyItMatters: 'Em textos B2/C1 e documentação técnica, "the former / the latter" e "thereby" evitam repetir frases inteiras. Errar qual é o primeiro e qual é o segundo inverte conclusões técnicas.',
    grammarStructure: '[A and B: the former = A (primeiro) · the latter = B (último)] · [Ação, thereby + -ing = com isso gerando resultado]',
    highlightedSentence: {
      sentence: 'We evaluated SQLite and Postgres; the latter scales across nodes, thereby preventing write bottlenecks.',
      parts: [
        { token: 'the latter', meaning: 'o último citado (= Postgres; "the former" seria SQLite)' },
        { token: 'thereby preventing', meaning: 'com isso / desse modo evitando (consequência direta)' }
      ]
    },
    examples: {
      simple: ['Stay hydrated; otherwise, you will feel dizzy.', 'Mantenha-se hidratado; caso contrário, sentirá tontura.'],
      intermediate: ['Cache keys include a schema hash, thereby eliminating stale reads after deploy.', 'Chaves de cache incluem um hash de esquema, eliminando assim leituras obsoletas após deploy.'],
      game: ['You can bribe the captain or sneak through the sewers; the former costs gold, while the latter risks poison.', 'Você pode subornar o capitão ou esgueirar-se pelo esgoto; o primeiro custa ouro, enquanto o segundo arrisca veneno.'],
      movie: ["Keep your head down; meanwhile, I'll disable the cameras from the roof.", 'Mantenha a cabeça baixa; enquanto isso, vou desativar as câmeras do telhado.'],
      tech: ['The job timed out and therefore rolled back the transaction automatically.', 'O job expirou e, portanto, reverteu a transação automaticamente.']
    },
    comparisonNote: 'Macete definitivo: Former começa com F (First = primeiro); Latter parece Late/Last (último citado).',
    commonBrazilianErrors: [
      'Inverter "the former" (primeiro) e "the latter" (segundo/último).',
      'Ler "otherwise" como "outro caminho" em vez de "caso contrário / senão".',
      'Não conectar "thereby + -ing" como resultado direto da ação imediatamente anterior.'
    ],
    visualSummary: [
      'The former = 1º citado · The latter = último citado',
      'Otherwise = caso contrário · Meanwhile = enquanto isso',
      'Therefore / Thus = portanto · Thereby + -ing = desse modo'
    ]
  },

  32: {
    whatYouWillLearn: 'Morfologia multiplicadora: prefixos (un-, mis-, over-, under-, out-, re-) e sufixos (-less, -proof, -worthy, -wise, -ish) para decifrar centenas de palavras novas sem dicionário.',
    whyItMatters: 'Quem domina 10 afixos produtivos entende imediatamente palavras inéditas como "outperform", "misleading", "waterproof", "underestimated" e "trustworthy" na primeira leitura.',
    grammarStructure: '[out- + verbo = superar] · [over-/under- = excesso/falta] · [mis- = incorretamente] · [-less = sem] · [-worthy = digno de]',
    highlightedSentence: {
      sentence: 'An underestimated indie team outperformed bigger studios with a misleadingly simple, bug-free release.',
      parts: [
        { token: 'underestimated', meaning: 'under (abaixo) + estimate = subestimado' },
        { token: 'outperformed', meaning: 'out (superar) + perform = superou em desempenho' },
        { token: 'misleadingly', meaning: 'mis (errado) + lead = enganosamente' }
      ]
    },
    examples: {
      simple: ['This shield is useless against lightning.', 'Este escudo é inútil (sem uso) contra raio.'],
      intermediate: ['The article had a misleading headline that overstated the security flaw.', 'O artigo tinha uma manchete enganosa que exagerou a falha de segurança.'],
      game: ['Outnumbered three to one, the ranger relied on fireproof cloaks to outlast the siege.', 'Em menor número de três para um, o patrulheiro contou com capas à prova de fogo para resistir mais que o cerco.'],
      movie: ["He's trustworthy, sure, just don't overthink what he said — it was a harmless joke.", 'Ele é confiável, claro, só não pense demais no que ele disse — foi uma piada inofensiva.'],
      tech: ['Performance-wise, the lightweight parser outruns the legacy library effortlessly.', 'Em termos de desempenho, o parser leve supera facilmente a biblioteca legada.']
    },
    comparisonNote: 'Prefixo "out-" antes de verbo quase sempre significa "fazer mais/melhor/por mais tempo que o rival" (outsmart, outrun, outlive, outnumber).',
    commonBrazilianErrors: [
      'Achar que "outnumber" significa "fora do número" em vez de "superar em número".',
      'Ignorar "mis-" (fazer errado: misread = ler errado, misjudge = julgar errado, mislead = enganar).',
      'Traduzir "-less" ao contrário: "priceless" (sem preço = inestimável), "harmless" (sem dano = inofensivo).'
    ],
    visualSummary: [
      'out- = superar · mis- = errado · over- = demais · under- = de menos',
      '-less = sem · -proof = à prova de · -worthy = digno de',
      '-wise (time-wise, cost-wise) = em termos de / quanto a'
    ]
  },

  33: {
    whatYouWillLearn: 'Técnicas reais de inferência lexical pelo contexto: pistas de contraste, definição embutida, causa/efeito e tolerância estratégica à ambiguidade.',
    whyItMatters: 'Mesmo leitores C1 encontram palavras raras em romances e RPGs. Saber inferir o sentido aproximado mantendo a leitura fluindo é o que separa quem desiste de quem termina livros inteiros.',
    grammarStructure: '[Pista de contraste: unlike/yet/although] · [Aposto explicativo entre travessões/vírgulas] · [Pista de causa/efeito]',
    highlightedSentence: {
      sentence: 'Unlike his gregarious brother, who chatted with every stranger, Marcus remained aloof all evening.',
      parts: [
        { token: 'Unlike', meaning: 'pista de contraste oposto ("Ao contrário de")' },
        { token: 'who chatted with every stranger', meaning: 'define "gregarious" (= sociável/extrovertido)' },
        { token: 'remained aloof', meaning: 'oposto de sociável (= distante/reservado)' }
      ]
    },
    examples: {
      simple: ['The cave was pitch-black, so we could not see our own hands.', 'A caverna era totalmente escura (pista: não dava para ver as mãos).'],
      intermediate: ['Rather than mitigating the glitch, the hotfix exacerbated it, doubling crash rates.', 'Em vez de amenizar o erro, o hotfix o agravou (pista: dobrou os travamentos).'],
      game: ['The brittle blade shattered on the very first parry against the iron golem.', 'A lâmina frágil/quebradiça (pista: estilhaçou no primeiro bloqueio) quebrou contra o golem.'],
      movie: ["Stop being so evasive — just give me a straight answer for once!", 'Pare de ser tão evasivo/esquivo (pista: contraste com "straight answer") — dê uma resposta direta!'],
      tech: ['The log was too verbose, burying one critical error under ten thousand debug lines.', 'O log era prolixo demais (pista: enterrando 1 erro em 10 mil linhas).']
    },
    comparisonNote: 'Antes de clicar na tradução, faça 2 perguntas em 3 segundos: (1) A palavra é positiva, negativa ou neutra? (2) Qual é a classe gramatical (ação, qualidade ou coisa)?',
    commonBrazilianErrors: [
      'Parar na palavra desconhecida antes de ler o restante da frase (onde quase sempre está a pista!).',
      'Querer a tradução exata de dicionário quando entender "é algo negativo/frágil" já basta para a cena.'
    ],
    visualSummary: [
      'Leia sempre até o ponto final antes de consultar',
      'Procure pistas de oposição (unlike, yet, rather than) e consequência (so, doubling...)',
      'Aproxime polaridade (+/−) e papel na frase — consulte só se bloquear o sentido'
    ]
  },

  35: {
    whatYouWillLearn: 'Elipses, sujeitos/auxiliares omitidos e fórmulas ultrarrápidas em legendas a 155+ WPM (Got it?, Been there, Might as well, Beats me, Long story short).',
    whyItMatters: 'Em diálogos reais de filmes e séries, o início da frase desaparece o tempo todo ("[Have you] Ever been there?", "[It] Sounds good", "[We] Might as well try"). Quem procura o sujeito completo perde a legenda seguinte.',
    grammarStructure: '[Auxiliar/Sujeito implícito] + [Núcleo da fala] · Blocos prontos de alta frequência',
    highlightedSentence: {
      sentence: "Beats me why he bailed — long story short, might as well finish the job ourselves.",
      parts: [
        { token: 'Beats me', meaning: 'não faço ideia ("me pega / sei lá")' },
        { token: 'long story short', meaning: 'resumindo a história' },
        { token: 'might as well', meaning: 'já que estamos aqui, bem que podemos / não custa' }
      ]
    },
    examples: {
      simple: ['Got a minute? Sounds good to me.', '(Você) tem um minuto? Parece bom para mim.'],
      intermediate: ['Been there, done that — trust me, skipping backups never ends well.', 'Já passei por isso — confie em mim, pular backups nunca acaba bem.'],
      game: ['"Door\'s jammed. Any ideas?" — "Beats me. Might as well check the vents."', '"A porta emperrou. Alguma ideia?" — "Sei lá. Bem que podemos checar os dutos."'],
      movie: ["Careful on those stairs. Never mind, too late — you okay?", 'Cuidado nessa escada. Deixa pra lá, tarde demais — você está bem?'],
      tech: ['Long story short: cache expired, traffic spiked, server folded.', 'Resumindo: o cache expirou, o tráfego disparou, o servidor cedeu.']
    },
    comparisonNote: 'Em legendas rápidas, leia o bloco inteiro como uma só foto mental ("Might as well" = "já que é assim, vamos..."), nunca palavra por palavra.',
    commonBrazilianErrors: [
      'Traduzir "Beats me" como "me bate" em vez de "não faço a mínima ideia".',
      'Estranhar "Been there" ou "Got it?" sem pronome nem auxiliar no começo.',
      'Confundir "Never mind" (deixa pra lá / não importa) com "I don\'t mind" (eu não me importo).'
    ],
    visualSummary: [
      'Sujeito e auxiliar somem na fala rápida ("Got it?", "Sounds good", "Been there")',
      'Beats me = sei lá · Might as well = bem que podemos · Long story short = resumindo',
      'Leia em blocos de 3–4 palavras sem subvocalizar cada sílaba'
    ]
  }
};
