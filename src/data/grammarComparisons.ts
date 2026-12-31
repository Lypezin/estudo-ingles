import type { CefrLevel } from '../types';

export interface GrammarComparison {
  id: string;
  title: string;
  level: CefrLevel;
  skillId: string;
  interpretationFocus: string;
  leftLabel: string;
  leftMeaning: string;
  rightLabel: string;
  rightMeaning: string;
  keyRule: string;
  brazilianTrap: string;
  breakdownSentence: string;
  highlights: { part: string; role: string }[];
  examples: { en: string; pt: string }[];
  checkQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const GRAMMAR_COMPARISONS: GrammarComparison[] = [
  {
    id: 'cmp-by-until',
    title: 'By vs. Until',
    level: 'A2',
    skillId: 'a2-connectors',
    interpretationFocus: 'Identificar se há prazo máximo ou duração contínua',
    leftLabel: 'by + momento',
    leftMeaning: 'Prazo limite para concluir (no máximo até aquele horário/data).',
    rightLabel: 'until / till + momento',
    rightMeaning: 'Duração contínua sem parar até aquele momento.',
    keyRule: 'Entregar/terminar antes do limite = BY. Permanecer/esperar continuamente = UNTIL.',
    brazilianTrap: 'Em português usamos "até" para ambos, por isso é fácil confundir prazo de entrega com duração obrigatória.',
    breakdownSentence: 'Defend the bridge until dawn, and send the report by noon.',
    highlights: [
      { part: 'until dawn', role: 'duração contínua (segure a ponte sem sair até amanhecer)' },
      { part: 'by noon', role: 'prazo limite máximo (pode enviar às 9h, nunca depois das 12h)' }
    ],
    examples: [
      { en: 'The sale runs until Sunday night.', pt: 'A promoção dura continuamente até domingo à noite.' },
      { en: 'Claim your reward by Friday.', pt: 'Resgate sua recompensa até sexta-feira (prazo máximo).' }
    ],
    checkQuestion: {
      prompt: 'Aviso: "Submit your ticket by 5 PM; live chat stays open until 8 PM." Até que horas você pode enviar o chamado?',
      options: ['Até 20h', 'No máximo até 17h', 'Apenas entre 17h e 20h'],
      correctIndex: 1,
      explanation: '"By 5 PM" define o prazo máximo para envio; "until 8 PM" indica até quando o chat permanece aberto.'
    }
  },
  {
    id: 'cmp-because-because-of',
    title: 'Because vs. Because of',
    level: 'A2',
    skillId: 'a2-connectors',
    interpretationFocus: 'Identificar a causa ligada a uma ação ou a um substantivo',
    leftLabel: 'because + sujeito + verbo',
    leftMeaning: 'Introduz uma oração completa de causa ("porque algo aconteceu").',
    rightLabel: 'because of + substantivo / -ing',
    rightMeaning: 'Introduz a causa em forma de coisa/evento ("por causa de...").',
    keyRule: 'Tem verbo depois? Because. É só um nome/fato? Because of.',
    brazilianTrap: 'Ao ler rápido, pular o "of" faz esperar um verbo onde há um bloco nominal longo.',
    breakdownSentence: 'The raid failed because the tank disconnected, not because of low damage.',
    highlights: [
      { part: 'because the tank disconnected', role: 'oração completa explicando o motivo' },
      { part: 'because of low damage', role: 'causa em forma de substantivo ("por causa de dano baixo")' }
    ],
    examples: [
      { en: 'We stayed home because it was snowing.', pt: 'Ficamos em casa porque estava nevando.' },
      { en: 'Flights were canceled because of the heavy fog.', pt: 'Voos foram cancelados por causa da névoa densa.' }
    ],
    checkQuestion: {
      prompt: 'Frase: "The build failed because of a missing dependency." O que causou a falha?',
      options: ['Uma dependência ausente', 'O computador desligou', 'Não houve causa informada'],
      correctIndex: 0,
      explanation: '"Because of + substantivo" aponta diretamente o fator causador: uma dependência ausente.'
    }
  },
  {
    id: 'cmp-because-to-verb',
    title: 'Because vs. To + verbo',
    level: 'A2',
    skillId: 'a2-connectors',
    interpretationFocus: 'Separar motivo (passado/causa) de finalidade (objetivo)',
    leftLabel: 'because',
    leftMeaning: 'Responde "por que aconteceu?" (causa ou motivo).',
    rightLabel: 'to + verbo (in order to)',
    rightMeaning: 'Responde "para que fez isso?" (finalidade ou intenção).',
    keyRule: 'Because olha para trás (causa); To + verbo olha para frente (objetivo).',
    brazilianTrap: 'Misturar causa com objetivo faz errar perguntas clássicas de interpretação em provas e missões.',
    breakdownSentence: 'I upgraded my GPU because frames dropped, to play smoothly at 1440p.',
    highlights: [
      { part: 'because frames dropped', role: 'motivo (o problema que motivou a troca)' },
      { part: 'to play smoothly', role: 'finalidade (o objetivo desejado com a troca)' }
    ],
    examples: [
      { en: 'She saved early because the boss hits hard.', pt: 'Ela salvou cedo porque o chefe bate forte (motivo).' },
      { en: 'She saved early to test two different endings.', pt: 'Ela salvou cedo para testar dois finais diferentes (finalidade).' }
    ],
    checkQuestion: {
      prompt: 'Frase: "He lowered shadows because his laptop overheated, to keep temperatures stable." Qual era o OBJETIVO?',
      options: ['Manter as temperaturas estáveis', 'Porque o notebook superaquecia', 'Deixar o jogo mais escuro'],
      correctIndex: 0,
      explanation: '"To keep temperatures stable" expressa a finalidade; "because his laptop overheated" é o motivo.'
    }
  },
  {
    id: 'cmp-mustnt-dont-have-to',
    title: "Mustn't vs. Don't have to",
    level: 'B1',
    skillId: 'b1-modals',
    interpretationFocus: 'Distinguir proibição absoluta de algo opcional',
    leftLabel: "mustn't / must not",
    leftMeaning: 'PROIBIDO — não pode fazer de jeito nenhum.',
    rightLabel: "don't have to / don't need to",
    rightMeaning: 'OPCIONAL — você não precisa fazer, mas pode se quiser.',
    keyRule: "Mustn't bloqueia a ação. Don't have to apenas remove a obrigação.",
    brazilianTrap: 'Ler "You don\'t have to fight him" como "não pode lutar com ele" inverte completamente a regra de um jogo.',
    breakdownSentence: "You don't have to defeat the boss, but you mustn't leave the area.",
    highlights: [
      { part: "don't have to", role: 'ausência de obrigação (derrotar o chefe é opcional)' },
      { part: 'but', role: 'contraste entre a regra opcional e a proibição' },
      { part: "mustn't", role: 'proibição (sair da área faz falhar a missão)' }
    ],
    examples: [
      { en: "You don't have to pay to read documentation.", pt: 'Você não precisa pagar para ler documentação (é opcional/grátis).' },
      { en: "You mustn't share your API secret publicly.", pt: 'Você não pode compartilhar sua chave secreta publicamente (proibido).' }
    ],
    checkQuestion: {
      prompt: 'Missão: "You don\'t have to loot the chest, yet you must not wake the dragon." O que é proibido?',
      options: ['Abrir o baú', 'Acordar o dragão', 'Entrar na caverna'],
      correctIndex: 1,
      explanation: '"Must not" indica proibição (acordar o dragão); "don\'t have to" torna o baú opcional.'
    }
  },
  {
    id: 'cmp-few-a-few',
    title: 'Few vs. A few',
    level: 'A2',
    skillId: 'a1-quantities',
    interpretationFocus: 'Perceber se a quantidade é insuficiente ou satisfatória',
    leftLabel: 'few (sem "a")',
    leftMeaning: 'Pouquíssimos / quase nenhum (tom negativo, escassez).',
    rightLabel: 'a few (com "a")',
    rightMeaning: 'Alguns / uns poucos (tom positivo, suficientes para algo).',
    keyRule: 'O pequeno artigo "a" transforma escassez (few) em disponibilidade (a few).',
    brazilianTrap: 'Ignorar a ausência do "a" faz achar que um texto crítico está sendo otimista.',
    breakdownSentence: 'Few studios survived the crash, though a few rebuilt from scratch.',
    highlights: [
      { part: 'Few studios', role: 'quase nenhum estúdio (escassez / tom negativo)' },
      { part: 'a few', role: 'alguns conseguiram (tom positivo)' }
    ],
    examples: [
      { en: 'Few players reached the secret ending without a guide.', pt: 'Quase nenhum jogador chegou ao final secreto sem guia.' },
      { en: 'A few players discovered a hidden shortcut.', pt: 'Alguns jogadores descobriram um atalho escondido.' }
    ],
    checkQuestion: {
      prompt: 'Texto: "Few bugs remain after the hotfix." O texto indica que ainda há muitos bugs?',
      options: ['Sim, muitos bugs', 'Não — restam pouquíssimos / quase nenhum bug', 'Nenhum detalhe sobre quantidade'],
      correctIndex: 1,
      explanation: '"Few" sem "a" enfatiza quantidade mínima, quase zero.'
    }
  },
  {
    id: 'cmp-little-a-little',
    title: 'Little vs. A little',
    level: 'A2',
    skillId: 'a1-quantities',
    interpretationFocus: 'Avaliar escassez vs. reserva útil em incontáveis (tempo, esperança, energia)',
    leftLabel: 'little (sem "a")',
    leftMeaning: 'Pouquíssimo / quase nada (insuficiente).',
    rightLabel: 'a little (com "a")',
    rightMeaning: 'Um pouco (há alguma reserva útil).',
    keyRule: 'Mesma lógica de few/a few, aplicada a incontáveis: time, hope, mana, money, evidence.',
    brazilianTrap: 'Traduzir "There is little hope" como "há um pouco de esperança" suaviza demais um alerta grave.',
    breakdownSentence: 'We have little oxygen left, yet a little patience can save the crew.',
    highlights: [
      { part: 'little oxygen', role: 'quase nenhum oxigênio (situação crítica)' },
      { part: 'a little patience', role: 'um pouco de paciência já ajuda' }
    ],
    examples: [
      { en: 'There is little evidence supporting that rumor.', pt: 'Há quase nenhuma evidência apoiando esse boato.' },
      { en: 'With a little practice, subtitles feel effortless.', pt: 'Com um pouco de prática, legendas parecem sem esforço.' }
    ],
    checkQuestion: {
      prompt: 'Cena: "Little time remains before the reactor melts down." A equipe tem tempo folgado?',
      options: ['Sim, bastante tempo', 'Não — resta pouquíssimo / quase nenhum tempo', 'O reator já esfriou'],
      correctIndex: 1,
      explanation: '"Little" (sem "a") sinaliza escassez severa.'
    }
  },
  {
    id: 'cmp-used-to-be-used-to',
    title: 'Used to vs. Be used to',
    level: 'B1',
    skillId: 'b1-present-perfect',
    interpretationFocus: 'Saber se o hábito acabou no passado ou se é costume atual',
    leftLabel: 'used to + verbo base',
    leftMeaning: 'Costumava fazer no passado (e NÃO faz mais).',
    rightLabel: 'be / get used to + -ing / substantivo',
    rightMeaning: 'Estar (ou ficar) acostumado a algo no presente.',
    keyRule: 'Tem verbo BE/GET antes de used to? É "estar acostumado". Não tem? É "costumava".',
    brazilianTrap: 'Ler "I\'m used to reading fast" como "eu costumava ler rápido" muda o tempo verbal inteiro.',
    breakdownSentence: "I used to pause every minute, but now I'm used to watching without stopping.",
    highlights: [
      { part: 'used to pause', role: 'hábito antigo que ficou no passado' },
      { part: "I'm used to watching", role: 'costume consolidado no presente' }
    ],
    examples: [
      { en: 'He used to play only in Portuguese.', pt: 'Ele costumava jogar apenas em português (não faz mais).' },
      { en: 'She is used to reading technical RFCs.', pt: 'Ela está acostumada a ler especificações técnicas.' }
    ],
    checkQuestion: {
      prompt: 'Frase: "They\'re used to playing on hardcore mode." Eles ainda jogam no modo hardcore?',
      options: ['Não, pararam há anos', 'Sim — estão acostumados a jogar assim hoje', 'Nunca jogaram'],
      correctIndex: 1,
      explanation: '"Be used to + -ing" indica familiaridade/costume atual.'
    }
  },
  {
    id: 'cmp-since-for',
    title: 'Since vs. For',
    level: 'B1',
    skillId: 'b1-present-perfect',
    interpretationFocus: 'Separar ponto de início no tempo de duração total (e detectar "since" como causa)',
    leftLabel: 'since + marco inicial',
    leftMeaning: 'Desde um ponto específico (since 2024, since Monday) — ou "já que" no início da frase.',
    rightLabel: 'for + período / duração',
    rightMeaning: 'Por / há uma quantidade de tempo (for three hours, for two years).',
    keyRule: 'Ponto de partida no calendário = SINCE. Contador de tempo = FOR.',
    brazilianTrap: 'Ler "Since the server crashed, we lost progress" como "desde que" quando na verdade significa "já que / como".',
    breakdownSentence: 'The curse has lingered for centuries since the king broke his oath.',
    highlights: [
      { part: 'for centuries', role: 'duração acumulada (há séculos)' },
      { part: 'since the king broke his oath', role: 'ponto exato em que tudo começou' }
    ],
    examples: [
      { en: 'I have studied daily for three months.', pt: 'Estudo diariamente há três meses.' },
      { en: 'Since it is raining, let us stay indoors.', pt: 'Já que está chovendo, vamos ficar em casa (causa!).' }
    ],
    checkQuestion: {
      prompt: 'Frase: "Since you already finished Chapter 2, you can enter the citadel." O que "Since" significa aqui?',
      options: ['Já que / visto que (motivo)', 'Há dois capítulos', 'Durante o capítulo 2'],
      correctIndex: 0,
      explanation: 'No início da oração ligando uma condição cumprida à consequência, "since" equivale a "já que".'
    }
  },
  {
    id: 'cmp-make-do',
    title: 'Make vs. Do',
    level: 'A2',
    skillId: 'a2-irregular-verbs',
    interpretationFocus: 'Reconhecer expressões fixas e sentido causativo de "make"',
    leftLabel: 'make',
    leftMeaning: 'Criar/produzir algo OU causar um efeito ("make it harder" = tornar mais difícil; "make it" = conseguir chegar/vencer).',
    rightLabel: 'do',
    rightMeaning: 'Executar tarefa/ação (do research, do damage) ou funcionar como auxiliar de pergunta/ênfase.',
    keyRule: 'Na leitura, fique atento a "make + alguém/algo + adjetivo/verbo" = fazer/tornar!',
    brazilianTrap: 'Não reconhecer "We made it!" (= Conseguimos!) ou "It makes no sense" (= Não faz sentido).',
    breakdownSentence: 'That patch did wonders and made early quests far more fun.',
    highlights: [
      { part: 'did wonders', role: 'expressão fixa ("fez maravilhas")' },
      { part: 'made early quests far more fun', role: 'make + objeto + adjetivo ("tornou muito mais divertidas")' }
    ],
    examples: [
      { en: 'Did you make it to the extraction point in time?', pt: 'Você conseguiu chegar ao ponto de extração a tempo?' },
      { en: 'Doing side quests yields extra gold.', pt: 'Fazer missões secundárias rende ouro extra.' }
    ],
    checkQuestion: {
      prompt: 'Legenda: "We barely made it out before the bridge collapsed." O que aconteceu?',
      options: ['Eles construíram a ponte', 'Eles mal conseguiram sair antes de a ponte desabar', 'Eles ficaram presos lá dentro'],
      correctIndex: 1,
      explanation: '"Make it (out)" significa conseguir escapar/chegar a tempo.'
    }
  },
  {
    id: 'cmp-say-tell',
    title: 'Say vs. Tell',
    level: 'B1',
    skillId: 'b2-reported-speech',
    interpretationFocus: 'Identificar quem falou, para quem falou e o sentido de "tell" como distinguir',
    leftLabel: 'say (something)',
    leftMeaning: 'Dizer palavras ou informações (sem objeto de pessoa direto logo após).',
    rightLabel: 'tell (someone / the difference)',
    rightMeaning: 'Contar/informar a alguém, ordenar ("told him to wait") ou DISTINGUIR ("I can\'t tell the difference").',
    keyRule: 'Em textos B1–C1, "can\'t tell" quase sempre significa "não consigo saber/distinguir"!',
    brazilianTrap: 'Traduzir "Hard to tell" literalmente como "difícil de contar" em vez de "difícil dizer/saber".',
    breakdownSentence: "The scout told us the road was safe, though I couldn't tell if he was lying.",
    highlights: [
      { part: 'told us', role: 'informou para nós' },
      { part: "couldn't tell", role: 'não conseguia perceber / saber com certeza' }
    ],
    examples: [
      { en: 'The log says the backup finished at 2 AM.', pt: 'O registro diz que o backup terminou às 2h.' },
      { en: 'Can you tell which file is corrupted?', pt: 'Você consegue identificar qual arquivo está corrompido?' }
    ],
    checkQuestion: {
      prompt: 'Diálogo: "From this distance, I can\'t tell whether that\'s a guard or a statue." O que o personagem não consegue fazer?',
      options: ['Falar alto', 'Distinguir / saber se é um guarda ou uma estátua', 'Contar quantas estátuas existem'],
      correctIndex: 1,
      explanation: '"Can\'t tell" + whether/if significa não conseguir distinguir ou saber.'
    }
  },
  {
    id: 'cmp-despite-although',
    title: 'Despite vs. Although',
    level: 'B2',
    skillId: 'b1-contrast-connectors',
    interpretationFocus: 'Identificar concessão/contraste em períodos longos',
    leftLabel: 'despite / in spite of + substantivo / -ing',
    leftMeaning: 'Apesar de + coisa ou ação no gerúndio (nunca leva "of" depois de despite!).',
    rightLabel: 'although / even though + sujeito + verbo',
    rightMeaning: 'Embora + frase completa.',
    keyRule: 'Ambos anunciam um obstáculo que NÃO impediu o resultado principal.',
    brazilianTrap: 'Perder o foco da frase principal após um longo bloco iniciado por "Despite...".',
    breakdownSentence: 'Despite losing two party members, they cleared the dungeon although supplies were scarce.',
    highlights: [
      { part: 'Despite losing two party members', role: 'obstáculo que não impediu a vitória' },
      { part: 'although supplies were scarce', role: 'ressalva em frase completa' }
    ],
    examples: [
      { en: 'Despite the steep learning curve, the game is deeply rewarding.', pt: 'Apesar da curva de aprendizado íngreme, o jogo é muito gratificante.' },
      { en: 'Although the article is dense, its conclusion is crystal clear.', pt: 'Embora o artigo seja denso, sua conclusão é cristalina.' }
    ],
    checkQuestion: {
      prompt: 'Review: "Despite occasional frame drops, the combat feels crisp." Os travamentos estragaram o combate?',
      options: ['Sim, o combate ficou péssimo', 'Não — apesar das quedas ocasionais de quadros, o combate é preciso', 'Não houve nenhuma queda de quadros'],
      correctIndex: 1,
      explanation: '"Despite" introduz um ponto negativo que não anula o elogio principal.'
    }
  },
  {
    id: 'cmp-unless-if',
    title: 'Unless vs. If',
    level: 'B1',
    skillId: 'b1-conditionals',
    interpretationFocus: 'Ler condições negativas e exceções sem inverter a lógica',
    leftLabel: 'unless',
    leftMeaning: 'A menos que / SE NÃO (condição negativa embutida!).',
    rightLabel: 'if',
    rightMeaning: 'Se (condição direta).',
    keyRule: 'Sempre troque "unless" mentalmente por "SE NÃO" e confira se o verbo continua afirmativo.',
    brazilianTrap: 'Ler "unless" como "se" inverte 100% de regras de jogos, documentação e alertas de sistema.',
    breakdownSentence: 'The cache will not refresh unless you pass the force flag.',
    highlights: [
      { part: 'will not refresh', role: 'resultado padrão (não atualiza)' },
      { part: 'unless you pass the force flag', role: 'exceção necessária ("se você não passar a flag force")' }
    ],
    examples: [
      { en: 'Do not restart unless the progress bar freezes.', pt: 'Não reinicie, a menos que a barra de progresso trave.' },
      { en: 'Restart if the progress bar freezes.', pt: 'Reinicie se a barra de progresso travar.' }
    ],
    checkQuestion: {
      prompt: 'Documentação: "Tokens expire in 1 hour unless auto-refresh is enabled." Quando o token NÃO expira em 1 hora?',
      options: ['Quando auto-refresh estiver desativado', 'Quando auto-refresh estiver ativado', 'Nunca expira'],
      correctIndex: 1,
      explanation: '"Expires unless X is enabled" = expira SE X NÃO estiver ativado. Logo, ativado evita a expiração.'
    }
  },
  {
    id: 'cmp-reduced-by-to',
    title: 'Reduced by vs. Reduced to',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    interpretationFocus: 'Ler variações numéricas exatas em patch notes, finanças e benchmarks',
    leftLabel: 'reduced / increased BY X',
    leftMeaning: 'Tamanho da MUDANÇA (soma ou subtrai X do valor original).',
    rightLabel: 'reduced / increased TO X',
    rightMeaning: 'Valor FINAL alcançado após a mudança.',
    keyRule: 'BY = delta (quanto mudou). TO = destino (em quanto ficou).',
    brazilianTrap: 'Em patch notes, confundir "reduced by 20" (100→80) com "reduced to 20" (100→20) muda totalmente o balanceamento.',
    breakdownSentence: 'Cooldown was reduced from 20s by 5s, bringing cast time down to 15s.',
    highlights: [
      { part: 'by 5s', role: 'variação removida (−5 segundos)' },
      { part: 'to 15s', role: 'novo valor final (15 segundos)' }
    ],
    examples: [
      { en: 'Memory usage dropped by 30%.', pt: 'O uso de memória caiu 30% (variação).' },
      { en: 'Memory usage dropped to 30%.', pt: 'O uso de memória caiu para 30% (nível final).' }
    ],
    checkQuestion: {
      prompt: 'Patch note: "Boss HP (10,000) was reduced by 2,500." Qual é a nova vida do chefe?',
      options: ['2.500', '7.500', '12.500'],
      correctIndex: 1,
      explanation: '"Reduced by 2,500" subtrai 2.500 de 10.000, resultando em 7.500.'
    }
  },
  {
    id: 'cmp-eventually-possibly',
    title: 'Eventually vs. Possibly / Occasionally',
    level: 'B1',
    skillId: 'b2-semantic-nuances',
    interpretationFocus: 'Evitar o falso cognato clássico sobre certeza temporal vs. probabilidade',
    leftLabel: 'eventually',
    leftMeaning: 'Com o tempo / no fim das contas / finalmente (indica que VAI acontecer depois de algum tempo).',
    rightLabel: 'possibly / occasionally',
    rightMeaning: 'Talvez / ocasionalmente / de vez em quando.',
    keyRule: 'Eventually nunca significa "talvez" nem "de vez em quando" — sempre indica desfecho após espera/esforço.',
    brazilianTrap: 'Achar que "You will eventually understand" significa "talvez você entenda" em vez de "com o tempo você vai entender".',
    breakdownSentence: 'Errors occasionally occur, yet the retry queue eventually delivers every event.',
    highlights: [
      { part: 'occasionally', role: 'de vez em quando (raro)' },
      { part: 'eventually', role: 'ao fim do processo, acaba entregando tudo' }
    ],
    examples: [
      { en: 'They eventually uncovered the traitor.', pt: 'Com o tempo / por fim, eles descobriram o traidor.' },
      { en: 'This might possibly delay the release.', pt: 'Isso pode possivelmente atrasar o lançamento.' }
    ],
    checkQuestion: {
      prompt: 'Frase: "The old server eventually crashed under peak traffic." O servidor caiu?',
      options: ['Talvez tenha caído', 'Sim — depois de aguentar algum tempo, acabou caindo', 'Cai de vez em quando apenas'],
      correctIndex: 1,
      explanation: '"Eventually" indica que o evento realmente aconteceu após determinado tempo.'
    }
  },
  {
    id: 'cmp-actually-currently',
    title: 'Actually vs. Currently',
    level: 'B1',
    skillId: 'b2-semantic-nuances',
    interpretationFocus: 'Separar correção de fato ("na verdade") de tempo presente ("atualmente")',
    leftLabel: 'actually',
    leftMeaning: 'Na verdade / de fato (corrige uma suposição ou revela surpresa).',
    rightLabel: 'currently',
    rightMeaning: 'Atualmente / neste momento.',
    keyRule: 'Actually contradiz ou esclarece uma expectativa; Currently situa no presente.',
    brazilianTrap: 'Um dos falsos amigos mais frequentes em legendas de filmes e documentação de software.',
    breakdownSentence: 'The feature is currently in beta, though it actually runs faster than the stable build.',
    highlights: [
      { part: 'currently in beta', role: 'estado no momento presente ("atualmente")' },
      { part: 'actually runs faster', role: 'contraria a expectativa ("na verdade roda mais rápido")' }
    ],
    examples: [
      { en: 'I thought he was an NPC, but he is actually another player.', pt: 'Achei que era um NPC, mas na verdade é outro jogador.' },
      { en: 'Three engineers are currently investigating the outage.', pt: 'Três engenheiros estão investigando a queda atualmente.' }
    ],
    checkQuestion: {
      prompt: 'Legenda: "Wait — you actually read the entire manual?" Qual o sentido de "actually"?',
      options: ['Atualmente', 'De verdade / realmente (surpresa)', 'Rapidamente'],
      correctIndex: 1,
      explanation: '"Actually" enfatiza fato real ou surpresa ("você leu mesmo?").'
    }
  },
  {
    id: 'cmp-raise-rise',
    title: 'Raise vs. Rise',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    interpretationFocus: 'Distinguir quem causa o aumento (raise + objeto) do que sobe por si só (rise)',
    leftLabel: 'raise + objeto (transitivo)',
    leftMeaning: 'Elevar/aumentar ALGO (alguém ou uma ação provoca a subida: raise taxes, raise the cap, raise an alert).',
    rightLabel: 'rise (intransitivo)',
    rightMeaning: 'Subir por conta própria (sem objeto direto: latency rose, prices rise, the sun rises).',
    keyRule: 'Tem objeto sendo levantado? RAISE (passado: raised). Sobe sozinho? RISE (passado: rose / particípio: risen).',
    brazilianTrap: 'Em relatórios de dados e patch notes, confundir "raised an issue" (levantou um alerta) com "prices rose" (os preços subiram) muda quem agiu.',
    breakdownSentence: 'The studio raised the level cap to 80, and daily active players rose by 25%.',
    highlights: [
      { part: 'raised the level cap', role: 'verbo transitivo: o estúdio elevou o limite (tem objeto)' },
      { part: 'players rose by 25%', role: 'verbo intransitivo: o número subiu 25% (passado irregular de rise)' }
    ],
    examples: [
      { en: 'The update raises armor resistance by 10 points.', pt: 'A atualização aumenta a resistência de armadura em 10 pontos.' },
      { en: 'Error rates rose sharply after the weekend release.', pt: 'As taxas de erro subiram bruscamente após a versão de fim de semana.' }
    ],
    checkQuestion: {
      prompt: 'Relatório: "Memory usage rose overnight, which raised concerns among the SRE team." O que aconteceu?',
      options: [
        'A equipe aumentou a memória manualmente',
        'O uso de memória subiu durante a noite e isso levantou preocupações na equipe',
        'A memória caiu durante a noite'
      ],
      correctIndex: 1,
      explanation: '"Rose" (intransitivo) indica que o uso subiu sozinho; "raised concerns" (transitivo) indica que isso levantou preocupações.'
    }
  },
  {
    id: 'cmp-affect-effect',
    title: 'Affect vs. Effect',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    interpretationFocus: 'Separar ação de influenciar (affect = verbo) do resultado produzido (effect = substantivo)',
    leftLabel: 'affect (quase sempre verbo)',
    leftMeaning: 'Afetar / influenciar / alterar algo ("Lag affects timing").',
    rightLabel: 'effect (quase sempre substantivo)',
    rightMeaning: 'Efeito / resultado / consequência ("side effect", "status effect", "take effect").',
    keyRule: 'A de Ação = Affect (verbo). E de Efeito/Resultado = Effect (substantivo).',
    brazilianTrap: 'Em jogos e documentação técnica, "status effects", "take effect" (entrar em vigor) e "affect performance" aparecem juntos na mesma frase.',
    breakdownSentence: 'This balance patch affects shield timing, and the change takes effect immediately.',
    highlights: [
      { part: 'affects shield timing', role: 'verbo: altera/influencia o tempo do escudo' },
      { part: 'takes effect', role: 'expressão nominal: entra em vigor' }
    ],
    examples: [
      { en: 'Enabling shadows does not affect multiplayer matchmaking.', pt: 'Ativar sombras não afeta o pareamento multijogador.' },
      { en: 'The poison effect lasts for eight seconds.', pt: 'O efeito de veneno dura oito segundos.' }
    ],
    checkQuestion: {
      prompt: 'Documentação: "New rate limits take effect Monday and only affect unauthenticated requests." Qual afirmação está correta?',
      options: [
        'Os limites entram em vigor segunda e só influenciam requisições sem autenticação',
        'Os limites não influenciam nenhuma requisição',
        'O texto fala apenas de um efeito visual'
      ],
      correctIndex: 0,
      explanation: '"Take effect" = entram em vigor (substantivo); "affect" = afetam/influenciam (verbo).'
    }
  }
];
