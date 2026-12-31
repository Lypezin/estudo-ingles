import type { DailyStageRole, MonthMeta, StudySession, WeekCurriculum } from '../types';
import { getSkillsForWeek } from './skills';
import { pad } from '../lib/utils';

export const MONTHS: MonthMeta[] = [
  { m: 1, name: 'Janeiro', short: 'Jan', semester: 1, phase: 1, level: 'A1→A2', exam: '2027-01-30', goal: 'Começando do básico A1 em gramática: sujeitos, to be, rotinas, negações e frequência.' },
  { m: 2, name: 'Fevereiro', short: 'Fev', semester: 1, phase: 1, level: 'A2', exam: '2027-02-27', goal: 'Dominar passado (regular/irregular), futuro (will/gonna), perguntas e motivo vs. finalidade.' },
  { m: 3, name: 'Março', short: 'Mar', semester: 1, phase: 1, level: 'A2→B1', exam: '2027-03-27', goal: 'Precisão total: contrastes (however/though), limites (by/until), quantidades e comparações.' },
  { m: 4, name: 'Abril', short: 'Abr', semester: 1, phase: 2, level: 'B1', exam: '2027-04-24', goal: 'Regras de jogos e modais (mustn\'t vs. don\'t have to), instruções e Present Perfect I.' },
  { m: 5, name: 'Maio', short: 'Mai', semester: 1, phase: 2, level: 'B1', exam: '2027-05-29', goal: 'Present Perfect II, condicionais (if/unless/even if), hipóteses (would) e voz passiva.' },
  { m: 6, name: 'Junho', short: 'Jun', semester: 1, phase: 2, level: 'B1+', exam: '2027-06-26', goal: 'Fechar toda a gramática de leitura: relativas, contrações de legenda e phrasal verbs I & II.' },
  { m: 7, name: 'Julho', short: 'Jul', semester: 2, phase: 3, level: 'B2', exam: '2027-07-31', goal: 'Início do Acelerador B2→C1: documentação técnica, variações (by/to) e conectores sofisticados.' },
  { m: 8, name: 'Agosto', short: 'Ago', semester: 2, phase: 3, level: 'B2', exam: '2027-08-28', goal: 'Domínio de Jogos/RPG & Vocabulário: verbos de mecânicas, inferência e morfologia multiplicadora.' },
  { m: 9, name: 'Setembro', short: 'Set', semester: 2, phase: 3, level: 'B2+', exam: '2027-09-25', goal: 'Filmes e Legendas a 155+ WPM: elipses, falas cortadas, sarcasmo, especulação e idioms I.' },
  { m: 10, name: 'Outubro', short: 'Out', semester: 2, phase: 4, level: 'B2+', exam: '2027-10-30', goal: 'Artigos e livros: leitura crítica, inversões literárias, collocations e falsos amigos.' },
  { m: 11, name: 'Novembro', short: 'Nov', semester: 2, phase: 4, level: 'B2→C1', exam: '2027-11-27', goal: 'Fluência real em mídia: subtexto, gírias modernas, textos longos (1.500+ palavras) e 175 WPM.' },
  { m: 12, name: 'Dezembro', short: 'Dez', semester: 2, phase: 4, level: 'C1', exam: '2027-12-31', goal: 'Autonomia integral em RPGs densos, filmes sem pausa, jornalismo C1 e manutenção livre em 2028.' }
];

export const LINKS = {
  gramA: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar',
  gramB: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
  readA1: 'https://learnenglish.britishcouncil.org/skills/reading/a1-reading',
  readA2: 'https://learnenglish.britishcouncil.org/skills/reading/a2-reading',
  readB1: 'https://learnenglish.britishcouncil.org/skills/reading/b1-reading',
  readB2: 'https://learnenglish.britishcouncil.org/skills/reading/b2-reading',
  readC1: 'https://learnenglish.britishcouncil.org/skills/reading/c1-reading',
  stories: 'https://learnenglish.britishcouncil.org/general-english/story-zone',
  dict: 'https://dictionary.cambridge.org/',
  lr: 'https://www.languagereactor.com/',
  arstechnica: 'https://arstechnica.com/',
  theverge: 'https://www.theverge.com/'
};

export const WEEKS: Record<number, WeekCurriculum> = {
  0: {
    w: 0, tier: 'A1', title: 'Setup e Calibragem Inicial', focus: 'diagnóstico · Anki FSRS · radar dos 5 detalhes',
    guide: 'A trilha divide 2027 em duas metades: nos meses 1 a 6 você fecha toda a gramática essencial de leitura (A1 ao B1+); nos meses 7 a 12 você acelera em vocabulário, jogos, filmes e textos autênticos rumo ao B2 alto e C1.',
    trap: 'Para chegar ao B2 alto ou C1, combine o estudo diário com 30 a 60 minutos de lazer real em inglês (jogos, séries ou leitura), registrando esse tempo na Etapa 05 (Fechamento).',
    ex: {
      t: ['I replaced my PC because it was slow, to run modern games smoothly.', 'Troquei meu PC porque estava lento (motivo), para rodar jogos modernos com fluidez (finalidade).'],
      g: ['Collect 5 herbs before sunset to unlock the healing potion.', 'Colete 5 ervas (ação e quantidade) antes do pôr do sol (prazo) para desbloquear a poção.'],
      m: ['I usually watch series with English subtitles, though I still miss fast jokes.', 'Geralmente assisto a séries com legendas em inglês, embora ainda perca piadas rápidas.']
    },
    mission: 'Faça sua primeira rodada no Anki, teste o Leitor clicando em 3 palavras e experimente a cena A1 (95 WPM) na guia Legendas.',
    q: [
      { p: 'Na frase "I bought a monitor because mine flickered, to read comfortably", qual foi a finalidade?', o: ['Porque o antigo piscava', 'Ler com conforto', 'Gastar menos energia'], a: 1, e: '"Because" indica motivo; "to + verbo" (to read) indica finalidade.' },
      { p: 'Na frase "Most players quit before the final boss", o que é correto afirmar?', o: ['Todos desistiram', 'A maioria desistiu, mas alguns podem ter seguido', 'Ninguém chegou ao chefe'], a: 1, e: '"Most" significa maioria, nunca totalidade.' }
    ]
  },
  1: {
    w: 1, tier: 'A1', title: 'Pronomes, To Be e Presente Simples', focus: "I'm · it's · they're · he/she/it + -s · descrições de itens",
    guide: 'Em inglês o sujeito é obrigatório ("It\'s raining") e o Presente Simples descreve rotinas, verdades e efeitos fixos de habilidades em jogos ("This ring restores mana"). Com he/she/it, o verbo leva -s.',
    trap: 'Não confunda "it\'s" (= it is) com "its" (dele/dela), nem "they\'re" (= they are) com "their" (deles). E não confunda -s de verbo (he plays) com plural!',
    ex: {
      t: ["This guide isn't long, and it explains every core rule clearly.", 'Este guia não é longo e explica cada regra central com clareza.'],
      g: ['This amulet grants fire resistance and reduces poison duration by 50%.', 'Este amuleto concede resistência a fogo e reduz a duração de veneno em 50%.'],
      m: ["They're already inside — it's too late to turn back now.", 'Eles já estão lá dentro — é tarde demais para voltar agora.']
    },
    mission: 'Abra a descrição de 5 itens ou habilidades num jogo em inglês e anote os verbos com "-s" no Anki (ex: grants, restores, deals, blocks).',
    q: [
      { p: 'Item: "This cloak hides your footsteps and increases crouch speed." O que a capa faz?', o: ['Faz barulho ao andar', 'Esconde seus passos e aumenta a velocidade agachado', 'Só funcionou no passado'], a: 1, e: 'Verbos no presente simples com -s descrevem efeitos permanentes do equipamento.' },
      { p: 'Legenda: "The gate is rusted, and its lock is broken." O que significa "its"?', o: ['Ele é (it is)', 'Dele / dela (a fechadura DO portão)', 'Eles são'], a: 1, e: '"Its" (sem apóstrofo) indica posse de coisa/animal.' }
    ]
  },
  2: {
    w: 2, tier: 'A1', title: 'Negativas, Perguntas (Do/Does) e Frequência', focus: "don't · doesn't · always · usually · rarely · hardly ever · never",
    guide: '"Do/does" e "don\'t/doesn\'t" apenas sinalizam pergunta ou negação no presente — pule direto para o verbo principal ao ler! E domine a régua de frequência: always (100%) > usually > often > sometimes > rarely / hardly ever (quase nunca) > never (0%).',
    trap: '"Hardly ever" e "seldom" significam "quase nunca" — têm sentido negativo mesmo sem a palavra "not"!',
    ex: {
      t: ["This patch doesn't wipe old saves, though it rarely boosts FPS on older GPUs.", 'Este patch não apaga saves antigos, embora raramente aumente FPS em GPUs antigas.'],
      g: ['Rare chests seldom spawn in the first biome, but merchants usually sell keys.', 'Baús raros quase nunca surgem no primeiro bioma, mas mercadores geralmente vendem chaves.'],
      m: ["Wait — you don't know who he is? We hardly ever miss his shows!", 'Espera — você não sabe quem ele é? Quase nunca perdemos os shows dele!']
    },
    mission: 'Leia um texto A2 marcando toda palavra de frequência e checando se "usually" não foi lido erroneamente como "sempre".',
    q: [
      { p: 'Aviso: "Enabling this mod doesn\'t disable achievements." As conquistas continuam funcionando?', o: ['Sim — o mod NÃO desativa as conquistas', 'Não — são desativadas', 'Só no modo difícil'], a: 0, e: '"Doesn\'t disable" = não desativa.' },
      { p: 'Legenda: "We hardly ever talk anymore." O que significa?', o: ['Conversamos com dificuldade', 'Quase nunca conversamos mais', 'Conversamos todo dia'], a: 1, e: '"Hardly ever" = quase nunca.' }
    ]
  },
  3: {
    w: 3, tier: 'A1', title: 'Agora vs. Rotina · Todos os Usos do -ING', focus: 'am/is/are + -ing · right now · currently · planos próximos · substantivo -ing',
    guide: '"Be + verbo-ing" mostra algo acontecendo AGORA ("Boss is charging!"). Mas na leitura, "-ing" aparece em mais 2 papéis essenciais: planos próximos ("We\'re leaving at six") e como nome da ação ("Reading daily builds fluency").',
    trap: 'Quando uma frase começa com verbo-ing ("Saving before bosses prevents frustration"), traduza como infinitivo ("Salvar antes de chefes evita frustração")!',
    ex: {
      t: ['Reading extensively every evening is currently the fastest way to expand vocabulary.', 'Ler extensivamente toda noite é atualmente o jeito mais rápido de expandir vocabulário.'],
      g: ['Warning: reinforcements are arriving from the east! Reloading takes three seconds.', 'Aviso: reforços estão chegando do leste! Recarregar leva três segundos.'],
      m: ["I'm not kidding — we're leaving in ten minutes whether you're ready or not.", 'Não estou brincando — vamos sair em dez minutos estando você pronto ou não.']
    },
    mission: 'Na sessão de quinta com legenda EN, identifique 3 "-ing" de ação acontecendo agora e 1 "-ing" funcionando como plano futuro.',
    q: [
      { p: 'Combate: "The boss is channeling an area attack." Qual a situação agora?', o: ['Ele já terminou o ataque', 'Ele está carregando o ataque neste instante', 'Ele nunca usa ataque em área'], a: 1, e: '"Is + -ing" indica ação em andamento no momento.' },
      { p: 'Texto: "Skipping the tutorial makes early fights harder." Qual a tradução natural de "Skipping"?', o: ['Pulando agora', 'Pular o tutorial torna lutas iniciais mais difíceis', 'Ele pulou o tutorial'], a: 1, e: 'Verbo-ing como sujeito da frase funciona como substantivo/infinitivo ("Pular").' }
    ]
  },
  4: {
    w: 4, tier: 'A2', title: 'Passado Simples · Was/Were, -ED & Irregulares I', focus: 'was · were · -ed · went · bought · found · left · took · saw · knew',
    guide: 'Histórias, lore de jogos e diálogos de filmes vivem no passado simples. Verbos regulares ganham "-ed"; os mais comuns são irregulares (buy→bought, leave→left, find→found, think→thought, bring→brought).',
    trap: '"Left" pode ser "esquerda" OU passado de "leave" ("He left early" = saiu cedo). E "-ed" com "is/are" vira estado atual ("The door is locked" = está trancada), não ação passada!',
    ex: {
      t: ['The developer released a demo last month and quickly found a huge audience.', 'O desenvolvedor lançou uma demo mês passado e logo encontrou um público enorme.'],
      g: ['A hooded stranger left this note and took the map before the guards woke up.', 'Um estranho encapuzado deixou este bilhete e levou o mapa antes de os guardas acordarem.'],
      m: ['I knew it! She saw the whole thing and went straight to the captain.', 'Eu sabia! Ela viu tudo e foi direto falar com o capitão.']
    },
    mission: 'Abra uma página de lore no seu jogo ou um texto no Leitor Interativo e clique em qualquer verbo irregular passado que não reconhecer de primeira para salvar no Anki.',
    q: [
      { p: 'Lore: "The outpost was abandoned after supplies ran out." Quando foi abandonado?', o: ['Depois que os suprimentos acabaram', 'Antes de os suprimentos acabarem', 'Ainda está ocupado'], a: 0, e: '"After" marca a ordem: 1º acabaram os suprimentos, 2º o posto foi abandonado.' },
      { p: 'Diálogo: "He thought I brought the spare key." O que o personagem achou?', o: ['Que eu quebrei a chave', 'Que eu trouxe a chave reserva', 'Que eu comprei a chave'], a: 1, e: 'thought = think (achou); brought = bring (trouxe).' }
    ]
  },
  5: {
    w: 5, tier: 'A2', title: "Did / Didn't + Futuro com Will, 'll e Won't", focus: "did · didn't · will · 'll · won't · ênfase com did",
    guide: '"Did/didn\'t" colocam a pergunta ou negação no passado. "Will / \'ll" e "won\'t" projetam o futuro, promessas e consequências imediatas em jogos e filmes.',
    trap: 'Duas armadilhas fatais em legendas: (1) NUNCA confunda "won\'t" (não vai) com "want" (querer)! (2) "I DID lock it!" usa "did" na afirmativa para dar ÊNFASE ("Eu tranquei SIM!").',
    ex: {
      t: ["The update didn't fix audio stutter, but the next hotfix will address it.", 'A atualização não corrigiu o travamento de áudio, mas o próximo hotfix vai resolver.'],
      g: ["Exiting now will cancel the raid, and enemies won't drop loot twice.", 'Sair agora vai cancelar a invasão, e inimigos não vão dropar saque duas vezes.'],
      m: ["I DID warn you! Trust me, he won't listen to anyone tonight.", 'Eu avisei você, sim! Confie em mim, ele não vai ouvir ninguém hoje à noite.']
    },
    mission: 'Treine a cena "The Tavern Quest" no Treinador de Legendas (115 WPM) reparando na velocidade com que você reconhece "\'ll" e "won\'t".',
    q: [
      { p: 'Legenda: "She won\'t answer her phone." O que significa?', o: ['Ela quer atender o telefone', 'Ela não vai / se recusa a atender o telefone', 'Ela atendeu ontem'], a: 1, e: '"Won\'t" = will not (não vai). Jamais confunda com "want".' },
      { p: 'Diálogo: "You didn\'t even read the warning!" — "I DID read it!" Por que há um "DID" na resposta?', o: ['É uma pergunta', 'Dá ênfase forte: "Eu li SIM!"', 'Está no futuro'], a: 1, e: 'Auxiliar "did" antes do verbo base na afirmativa enfatiza o fato contra uma dúvida.' }
    ]
  },
  6: {
    w: 6, tier: 'A2', title: 'Going to, Gonna, About to & Perguntas Wh-/How', focus: 'going to · gonna · about to · how long · how far · how come · whose',
    guide: '"Going to" (quase sempre "gonna" em legendas!) mostra planos e previsões; "be about to" indica algo que acontece em segundos! Já "how + palavra" muda totalmente o alvo da pergunta (how long = quanto tempo; how far = quão longe; how come = por que/como assim).',
    trap: '"How come you didn\'t call?" é uma das perguntas mais frequentes de séries e significa "Por que / como assim você não ligou?" — nada a ver com "vir"!',
    ex: {
      t: ['How long does the campaign take, and when is the expansion going to launch?', 'Quanto tempo leva a campanha, e quando a expansão vai lançar?'],
      g: ['Watch out — the reactor is about to blow! Whose keycard opens the exit?', 'Cuidado — o reator está prestes a explodir! O cartão de quem abre a saída?'],
      m: ["How come nobody told me we're gonna work late tonight?", 'Como assim ninguém me avisou que vamos trabalhar até tarde hoje?']
    },
    mission: 'Durante 20 min de série com legenda EN, conte quantas vezes aparecem "gonna", "about to" e "how come".',
    q: [
      { p: 'Jogo: "The shield is about to shatter!" Quando o escudo vai quebrar?', o: ['A qualquer segundo / prestes a quebrar', 'Daqui a 2 horas', 'Já quebrou ontem'], a: 0, e: '"Be about to" indica iminência imediata.' },
      { p: 'Legenda: "How come the shop is closed?" Qual a tradução natural?', o: ['Como chegar à loja?', 'Por que / como assim a loja está fechada?', 'Quanto custa na loja?'], a: 1, e: '"How come...?" equivale a "Por que / como assim...?".' }
    ]
  },
  7: {
    w: 7, tier: 'A2', title: 'Motivo vs. Finalidade · Because, Since, So & To + Verbo', focus: 'because · because of · since (causa) · so · to + verb · in order to',
    guide: 'Direto do seu diagnóstico! Separe sempre CAUSA (because / because of / since no início da frase) de FINALIDADE/OBJETIVO (to + verbo / in order to) e de CONSEQUÊNCIA (so = então).',
    trap: '"Because" pede frase com verbo ("because it lagged"); "because of" pede substantivo ("because of the lag"). E "since" no começo da frase geralmente significa "JÁ QUE" (motivo), não "desde"!',
    ex: {
      t: ['The studio delayed launch because of server load, to guarantee a smooth debut.', 'O estúdio adiou o lançamento por causa da carga no servidor (motivo), para garantir uma estreia estável (finalidade).'],
      g: ['Since your torch went out, use the flare to illuminate the cavern.', 'Já que sua tocha apagou (motivo), use o sinalizador para iluminar a caverna (objetivo).'],
      m: ["I came back to warn you, so grab your coat — we're leaving because they found us.", 'Voltei para avisar você, então pegue o casaco — vamos sair porque nos acharam.']
    },
    mission: 'Em 5 frases reais da sua leitura ou jogo desta semana, destaque mentalmente [CAUSA] vs. [OBJETIVO] vs. [CONSEQUÊNCIA].',
    q: [
      { p: 'Frase: "Since it\'s raining hard, we\'ll stay inside to finish the co-op campaign." O que "Since" indica?', o: ['Desde que começou a chover', 'Já que / porque está chovendo forte (motivo)', 'Durante a chuva'], a: 1, e: '"Since" + presente explicando decisão = "já que / visto que".' },
      { p: 'Frase: "He traded his sword to buy armor because his defense was too low." Qual era a FINALIDADE da troca?', o: ['Porque sua defesa era baixa', 'Comprar armadura', 'A espada estava quebrada'], a: 1, e: '"To buy armor" = finalidade; "because his defense was too low" = motivo.' }
    ]
  },
  8: {
    w: 8, tier: 'A2', title: 'Revisão Bimestral + Fluxo de Leitura sem Travar', focus: 'leitura em blocos (chunks) · regra dos 3x · consolidação A2',
    guide: 'Fechando o 1º bimestre! Agora que presente, passado, futuro, perguntas e causas já estão claros, comece a ler grupos de palavras de uma vez ("in order to", "a few days ago", "how long does it take") em vez de decifrar palavra por palavra.',
    trap: 'Parar no dicionário a cada palavra desconhecida destrói a compreensão da cena inteira. Aplique a Regra dos 3x: só consulte se bloquear totalmente o sentido ou aparecer 3 vezes!',
    ex: {
      t: ['Reading in chunks doubles your speed and helps you enjoy long articles naturally.', 'Ler em blocos dobra sua velocidade e ajuda a curtir artigos longos naturalmente.'],
      g: ['Before the ambush started, the scout noticed footprints leading toward the ruins.', 'Antes de a emboscada começar, o batedor notou pegadas levando às ruínas.'],
      m: ["We'll figure it out once we get there — no need to panic yet.", 'A gente resolve quando chegar lá — sem necessidade de pânico ainda.']
    },
    mission: 'Use o Leitor Interativo para ler "Why I Switched My Games to English" tentando clicar em NO MÁXIMO 4 palavras!',
    q: [
      { p: 'Ao ler um conto ou jogar um RPG, quando você deve abrir o dicionário imediatamente?', o: ['Em 100% das palavras desconhecidas', 'Quando a palavra trava o sentido da cena ou se repete várias vezes', 'Nunca usar dicionário'], a: 1, e: 'A Regra dos 3x protege seu ritmo e ainda garante aprendizado do que realmente importa.' },
      { p: 'Na frase "Last week I bought a headset because my old one broke, to hear footsteps better", qual foi o MOTIVO?', o: ['Ouvir passos melhor', 'Porque o antigo quebrou', 'Semana passada'], a: 1, e: '"Because my old one broke" = motivo; "to hear footsteps better" = finalidade.' }
    ]
  },
  9: {
    w: 9, tier: 'A2', title: 'Contraste · But, However, Although, Though, Yet', focus: 'but · however · although · though (no final!) · even though · yet',
    guide: 'Conectores de contraste viram a direção da frase em 180°. "However" (porém) e "although" (embora) preparam o leitor para uma ressalva decisiva — muitas vezes a opinião real do autor vem logo depois deles!',
    trap: 'Em filmes e diálogos informais, "though" aparece o tempo todo NO FINAL da frase ("Hard fight. Fun, though!" = "Luta difícil. Mas divertida!"). E "yet" entre frases também equivale a "porém"!',
    ex: {
      t: ['The story feels short; however, every chapter is packed with memorable choices.', 'A história parece curta; porém, cada capítulo é cheio de escolhas memoráveis.'],
      g: ['Although the hammer swings slowly, it shatters heavy shields in one hit.', 'Embora o martelo bata devagar, ele estilhaça escudos pesados em um golpe.'],
      m: ["That stunt was insane. Looked cool, though!", 'Aquela manobra foi insana. Ficou irada, apesar disso!']
    },
    mission: 'Ao ler uma review da Steam ou artigo hoje, repare como a conclusão quase sempre vem depois do "however", "although" ou "yet".',
    q: [
      { p: 'Legenda: "The hotel was tiny. Great breakfast, though." O que o personagem achou do café da manhã?', o: ['Terrível', 'Ótimo, apesar de o hotel ser minúsculo', 'Não tomou café'], a: 1, e: '"Though" no fim da frase introduz um contraste positivo ("mas / apesar disso").' },
      { p: 'Review: "Simple mechanics, yet endlessly replayable." Qual o papel de "yet" aqui?', o: ['Significa "ainda não"', 'Cria contraste: "porém / ainda assim"', 'Significa "já"'], a: 1, e: 'Entre duas ideias contrastantes, "yet" significa "porém".' }
    ]
  },
  10: {
    w: 10, tier: 'A2', title: 'Limites de Tempo · By, Until, Before, Within, During', focus: 'by · until · till · before · within · during · throughout',
    guide: 'Precisão de prazos: "until / till" = duração contínua ATÉ aquele momento (fique até); "by" = prazo máximo para concluir (entregue até); "within" = dentro de um intervalo; "throughout" = ao longo de todo o período.',
    trap: 'Erro clássico em quests: "Defend the gate until noon" (segure continuamente até 12h) ≠ "Reach the gate by noon" (pode chegar às 10h, desde que não passe das 12h!).',
    ex: {
      t: ['Claim your free copy by Sunday; the event discount runs until midnight.', 'Resgate sua cópia grátis até domingo (prazo); o desconto vai até meia-noite (duração).'],
      g: ['Defeat the guardian within 90 seconds to unlock the secret achievement.', 'Derrote o guardião dentro de 90 segundos para liberar a conquista secreta.'],
      m: ["Wait right here till I signal you — don't move a muscle before then.", 'Espere bem aqui até eu dar sinal — não mova um músculo antes disso.']
    },
    mission: 'Verifique prazos e durações reais em eventos de jogos ou avisos de serviço diferenciando "by", "until" e "within".',
    q: [
      { p: 'Missão: "Escort the cart until it reaches the city gates." Quando você pode sair de perto da carroça?', o: ['Antes de chegar aos portões', 'Somente depois que ela alcançar os portões da cidade', 'Nunca'], a: 1, e: '"Until" exige continuidade até o evento indicado.' },
      { p: 'Aviso: "Passwords expire within 15 minutes." O que significa?', o: ['A senha só ativa após 15 min', 'A senha vale apenas dentro dos próximos 15 minutos', 'A senha nunca expira'], a: 1, e: '"Within + tempo" = dentro desse limite de tempo.' }
    ]
  },
  11: {
    w: 11, tier: 'A2', title: 'Quantidades · Most, Few, A Few, Little, Enough, Too', focus: 'all · most · several · a few · few · a little · little · enough · too many/much',
    guide: 'Palavras de quantidade definem se uma afirmação é exata ou exagerada: all (todos) > most (maioria) > several (vários) > a few (alguns) > few (pouquíssimos / quase nenhum) > none (nenhum).',
    trap: 'Diferença sutil e decisiva em provas e livros: "a few / a little" = positivo ("temos alguns/um pouco, dá!"); "few / little" SEM o "a" = negativo ("quase nenhum / insuficiente!").',
    ex: {
      t: ['Few indie titles sell a million copies, though several earn enough to fund a sequel.', 'Pouquíssimos jogos indie vendem 1 milhão (quase nenhum), embora vários ganhem o bastante para financiar sequência.'],
      g: ["You don't have enough space, and you're carrying too many heavy potions.", 'Você não tem espaço suficiente e está carregando poções pesadas demais.'],
      m: ["There's little hope left, unless a few volunteers step forward.", 'Resta quase nenhuma esperança, a menos que alguns voluntários se apresentem.']
    },
    mission: 'Revise os cartões de quantidade no baralho "Diagnóstico & Armadilhas" do Anki até o contraste "few vs. a few" ficar automático.',
    q: [
      { p: 'Texto: "Little time remained before the server shut down." Havia bastante tempo?', o: ['Sim, tempo confortável', 'Não — restava pouquíssimo / quase nenhum tempo', 'O servidor já tinha fechado'], a: 1, e: '"Little" (sem "a") indica escassez quase total.' },
      { p: 'Frase: "Most fans enjoyed the ending." Isso significa que TODOS gostaram?', o: ['Sim, 100% gostaram', 'Não — a maioria gostou, mas alguns podem não ter gostado', 'Ninguém gostou'], a: 1, e: '"Most" = maioria, nunca totalidade.' }
    ]
  },
  12: {
    w: 12, tier: 'B1', title: 'Comparações · -er, Less, As...As & The More, The More', focus: 'stronger · less durable · the best · as fast as · way better · the more..., the more...',
    guide: 'Essencial para comparar equipamentos em RPGs e análises de hardware: "less X than" = menos X que; "not as X as" = pior/menor que; "way / far / much + comparativo" = MUITO mais; "the more..., the more..." = quanto mais..., mais...',
    trap: '"Twice as fast as" = duas vezes mais rápido que; "half as effective" = metade tão eficaz (50% pior!).',
    ex: {
      t: ['The new engine loads twice as fast and feels far more responsive than the old one.', 'O novo motor carrega duas vezes mais rápido e parece muito mais responsivo que o antigo.'],
      g: ['The lower your health drops, the higher your critical chance climbs.', 'Quanto mais baixa sua vida cai, mais alta sobe sua chance de crítico.'],
      m: ["This maze is way bigger than I thought — it's not as easy as it looked.", 'Este labirinto é bem maior do que eu pensei — não é tão fácil quanto parecia.']
    },
    mission: 'Compare 2 builds, armas ou placas de vídeo em inglês destacando "twice as", "less than", "far more" e "the more..., the more...".',
    q: [
      { p: 'Passiva de RPG: "The heavier your armor, the slower you dodge." Como esquivar mais rápido?', o: ['Usando armadura mais pesada', 'Usando armadura mais leve', 'O peso não muda nada'], a: 1, e: '"The + comparativo..., the + comparativo..." mostra relação proporcional ("Quanto mais pesada, mais lenta").' },
      { p: 'Review: "The sequel isn\'t as tense as the original." Qual jogo é mais tenso?', o: ['A sequência', 'O original', 'São iguais'], a: 1, e: '"Isn\'t as X as Y" significa que Y tem mais dessa qualidade.' }
    ]
  },
  13: {
    w: 13, tier: 'B1', title: 'Modais I · Capacidade, Permissão & Dedução', focus: 'can · could · may · be able to · must (obrigação vs. dedução) · have to · gotta',
    guide: '"May" tem 2 sentidos na leitura: permissão ("You may enter") e possibilidade ("May cause lag"). "Must" também tem 2 sentidos: obrigação ("Must link account") e DEDUÇÃO lógica ("You must be tired" = Você deve estar cansado!).',
    trap: 'Em filmes, "gotta" (= have got to = tenho que) aparece o tempo todo! E "You must be joking" = "Você só pode estar brincando" (dedução, não obrigação).',
    ex: {
      t: ['Installing third-party plugins may affect performance, so users must test carefully.', 'Instalar plugins de terceiros pode afetar o desempenho (possibilidade), então usuários devem testar com cuidado.'],
      g: ['Once repaired, you will be able to cross the lava bridge.', 'Uma vez consertada, você conseguirá atravessar a ponte de lava.'],
      m: ["You've been running for an hour — you must be exhausted! Wait, I gotta grab my keys.", 'Você correu por uma hora — deve estar exausto! Espera, tenho que pegar minhas chaves.']
    },
    mission: 'Durante 20 min de filme com legenda EN, classifique cada "must" e "may" que surgir: é regra/permissão ou palpite/dedução?',
    q: [
      { p: 'Legenda: "Nobody answered the door — they must be out." Qual o sentido de "must"?', o: ['Eles são obrigados a sair', 'Dedução lógica: eles devem estar fora', 'Eles querem sair'], a: 1, e: '"Must be + estado/lugar" expressa conclusão lógica provável.' },
      { p: 'Aviso técnico: "Updating drivers may resolve flickering." É 100% garantido que resolve?', o: ['Sim, certeza absoluta', 'Não — "may" indica possibilidade (pode resolver)', 'Vai piorar o problema'], a: 1, e: '"May + verbo" em avisos indica possibilidade.' }
    ]
  },
  14: {
    w: 14, tier: 'B1', title: "Modais II · Mustn't vs. Don't Have To, Should & Had Better", focus: "mustn't · don't have to · don't need to · should · ought to · had better ('d better)",
    guide: 'Pegadinha campeã em jogos e regras: "mustn\'t" = PROIBIDO! Já "don\'t have to / don\'t need to" = NÃO PRECISA (opcional!). "Should / ought to" dão conselho ou expectativa ("should work"); "had better (\'d better)" dá um aviso firme ("é melhor fazer, senão...").',
    trap: 'Nunca leia "You don\'t have to destroy the turrets" como proibido — significa que você PODE ignorá-las se quiser!',
    ex: {
      t: ["You don't have to create an account to browse, though you mustn't scrape data.", 'Você não precisa criar conta para navegar (opcional), mas é proibido raspar dados.'],
      g: ["You must not trigger the alarm! You don't need to defeat every guard to escape.", 'Você não pode disparar o alarme (proibido)! Não precisa derrotar cada guarda para fugir (opcional).'],
      m: ["We'd better leave before dusk, or we'll lose the trail.", 'É melhor sairmos antes do anoitecer, senão vamos perder a trilha.']
    },
    mission: 'Treine a cena "Power Outage at the Lab" (140 WPM) no Treinador de Legendas — ela usa exatamente "don\'t have to" e "unless"!',
    q: [
      { p: 'Quest: "You don\'t have to sell the crystal." É proibido vender?', o: ['Sim, proibido', 'Não — vender é opcional', 'Você é obrigado a vender'], a: 1, e: '"Don\'t have to" remove obrigação, não cria proibição.' },
      { p: 'Legenda: "You\'d better tell me the truth right now." Qual o tom?', o: ['Elogio casual', 'Aviso sério: "É melhor você me dizer a verdade agora"', 'Pergunta sobre o passado'], a: 1, e: '"Had better (\'d better)" carrega tom de alerta/consequência.' }
    ]
  },
  15: {
    w: 15, tier: 'B1', title: 'Sequência & Instruções · Once, As Soon As, By The Time', focus: 'first · before · after · once · as soon as · while · by the time · make sure',
    guide: 'Em tutoriais, puzzles e narrativas, a ordem das palavras nem sempre é a ordem do tempo! "Once" (no início) = assim que / uma vez que; "while" = enquanto; "by the time" + Past Perfect ("had + particípio") marca algo que JÁ tinha ocorrido antes de outro evento passado.',
    trap: '"By the time we got there, the ship had sailed" = Quando chegamos, o navio JÁ tinha zarpado (chegamos atrasados!).',
    ex: {
      t: ['Make sure you back up your saves prior to installing; once updated, restart the app.', 'Certifique-se de fazer backup antes de instalar; uma vez atualizado, reinicie o app.'],
      g: ['While the shield is up, dodge attacks. As soon as it drops, strike the core!', 'Enquanto o escudo estiver ativo, esquive. Assim que ele cair, acerte o núcleo!'],
      m: ['By the time the police arrived, the thief had already vanished into the crowd.', 'Quando a polícia chegou, o ladrão já tinha sumido na multidão.']
    },
    mission: 'Leia um guia de chefe ou tutorial de mod em inglês numerando os eventos na ordem cronológica real.',
    q: [
      { p: 'Cena: "By the time we opened the gate, the caravan had already left." Encontramos a caravana?', o: ['Sim, ainda estava lá', 'Não — ela já tinha partido antes de abrirmos o portão', 'Ela vai chegar depois'], a: 1, e: '"By the time + passado, ... had + particípio" = evento anterior já concluído.' },
      { p: 'Instrução: "Save your game before enabling experimental mode." O que vem primeiro?', o: ['Ativar modo experimental', 'Salvar o jogo', 'Apagar o jogo'], a: 1, e: '"Before enabling" coloca salvar antes de ativar.' }
    ]
  },
  16: {
    w: 16, tier: 'B1', title: 'Present Perfect I · O Passado Conectado ao Agora', focus: "have / has + particípio · 've · 's (= has) · since · for",
    guide: 'Na leitura, o Present Perfect (have/has + particípio) anuncia novidades, conquistas e ações passadas cujo efeito vale AGORA ("Patch has launched", "I\'ve lost my key"). Com "since" = desde (início); com "for" = há/por (duração).',
    trap: 'Olho no "\'s" + particípio! "He\'s gone" = "He HAS gone" (Ele foi embora), não "He is"! E "I\'ve been playing for two hours" = Estou jogando há 2 horas (e ainda continuo!).',
    ex: {
      t: ['The studio has released three free expansions since the game debuted in 2024.', 'O estúdio lançou três expansões grátis desde que o jogo estreou em 2024.'],
      g: ["You've discovered a hidden shrine! This curse has lingered here for centuries.", 'Você descobriu um santuário oculto! Esta maldição persiste aqui há séculos.'],
      m: ["Something's changed — she's been acting strange ever since Tuesday.", 'Algo mudou — ela tem agido estranho desde terça-feira.']
    },
    mission: 'Leia o texto "Patch 2.4 Notes" no Leitor Interativo destacando todos os usos de "has/have + particípio".',
    q: [
      { p: 'Legenda: "He\'s already taken the train." O que significa "\'s" aqui?', o: ['He is', 'He has (Present Perfect: ele já pegou o trem)', 'Posse'], a: 1, e: '\'s seguido de particípio (taken) é sempre contração de "has".' },
      { p: 'Frase: "I\'ve studied English for four months." Qual o sentido?', o: ['Estudei há 4 meses e parei', 'Estudo inglês há 4 meses (duração até hoje)', 'Vou estudar daqui a 4 meses'], a: 1, e: 'Present Perfect + "for" = duração contínua até o presente.' }
    ]
  },
  17: {
    w: 17, tier: 'B1', title: 'Present Perfect II · Already, Yet, Still, Just & Used To', focus: 'already · yet · still · just · ever · used to vs. be used to',
    guide: 'Quatro palavras de status: "already" (já), "just" (acabou de), "still" (ainda continua), "yet" (ainda não, em negativas; já, em perguntas). E domine o par letal: "used to + verbo" (costumava fazer — acabou!) vs. "be used to + -ing/coisa" (estar acostumado hoje!).',
    trap: '"I\'m used to fast subtitles" = Estou acostumado com legendas rápidas (presente!). "I used to need Portuguese subtitles" = Eu costumava precisar de legendas em português (passado encerrado!).',
    ex: {
      t: ['The beta has just ended, yet many players are still discussing the balance changes.', 'O beta acabou de terminar, porém muitos jogadores ainda estão discutindo o balanceamento.'],
      g: ["You haven't unlocked fast travel yet, though you've already cleared two outposts.", 'Você ainda não desbloqueou viagem rápida, embora já tenha limpado dois postos avançados.'],
      m: ["I used to hate horror movies, but I'm used to jump scares by now.", 'Eu costumava odiar filmes de terror, mas já estou acostumado com sustos a essa altura.']
    },
    mission: 'Ao assistir a séries esta semana, note como "just" alterna entre "acabou de" ("He just left") e "apenas/só" ("Just wait").',
    q: [
      { p: 'Frase: "She used to stream every night." Ela ainda faz live toda noite?', o: ['Sim, ainda faz', 'Não — costumava fazer no passado, não faz mais', 'Está acostumada a fazer'], a: 1, e: '"Used to + verbo" indica hábito passado que já encerrou.' },
      { p: 'Frase: "He\'s used to playing on nightmare difficulty." Qual o sentido?', o: ['Ele parou de jogar', 'Ele está acostumado a jogar na dificuldade pesadelo', 'Ele tentou uma vez'], a: 1, e: '"Be used to + -ing" = estar acostumado com aquilo hoje.' }
    ]
  },
  18: {
    w: 18, tier: 'B1', title: 'Condições & Exceções · If, In Case, Unless, Even If', focus: 'if · in case · unless · as long as · provided that · even if',
    guide: 'Em mecânicas de jogos e regras técnicas, 90% dos erros acontecem nas condicionais: "in case" = por precaução; "unless" = SE NÃO / a menos que; "as long as / provided that" = contanto que; "even if" = mesmo que (não muda o resultado!).',
    trap: 'Sempre troque "unless" mentalmente por "se não": "The trap won\'t disarm unless you cut the green wire" = "A armadilha não desarma SE NÃO cortar o fio verde".',
    ex: {
      t: ['The app syncs automatically as long as you are signed in, unless offline mode is enabled.', 'O app sincroniza automaticamente contanto que esteja logado, a menos que o modo offline esteja ligado.'],
      g: ['Carry an antidote in case spiders ambush you. Even if you block, acid still drains armor.', 'Leve antídoto por precaução caso aranhas embosquem você. Mesmo que bloqueie, o ácido ainda corrói a armadura.'],
      m: ["I'll help you, provided that nobody gets left behind.", 'Eu te ajudo, contanto que ninguém seja deixado para trás.']
    },
    mission: 'Leia 5 habilidades passivas de um jogo identificando cada condição ("If / Unless / While / Even if").',
    q: [
      { p: 'Regra: "The vault stays locked unless all four statues face north." Como abrir?', o: ['Virando todas as 4 estátuas para o norte', 'Não virando nenhuma', 'Virando apenas uma'], a: 0, e: '"Stays locked unless..." = permanece trancado se não fizer isso.' },
      { p: 'Aviso: "Bring a jacket in case it gets cold tonight." Quando levar o casaco?', o: ['Só depois que já estiver com frio', 'Desde agora, por precaução', 'Não levar'], a: 1, e: '"In case" significa prevenção antecipada.' }
    ]
  },
  19: {
    w: 19, tier: 'B1', title: 'Hipóteses & Realidades Alternativas · Would & Could', focus: "would · 'd · wouldn't · could · if I were / had · would rather",
    guide: '"If + passado" seguido de "would / could" cria uma HIPÓTESE no presente ou futuro ("If I had time, I\'d play all night" = Se eu tivesse tempo, jogaria a noite toda). Não está falando do passado!',
    trap: 'Em filmes, "would rather (\'d rather)" = preferiria ("I\'d rather walk" = Preferiria ir a pé). E "would" em narrações de livros também descreve hábitos antigos ("Every winter we would sit by the fire").',
    ex: {
      t: ['Removing forced tutorials would make replaying the campaign far more enjoyable.', 'Remover tutoriais forçados tornaria rejogar a campanha muito mais agradável.'],
      g: ['If you equipped a lighter bow, you could fire twice before the boss recovers.', 'Se você equipasse um arco mais leve, conseguiria atirar duas vezes antes do chefe se recuperar.'],
      m: ["If I were you, I'd rather stay quiet than argue with the judge.", 'Se eu fosse você, eu preferiria ficar quieto a discutir com o juiz.']
    },
    mission: 'Observe em 20 min de filme/série quantas vezes "\'d" significa "would" (seguido de verbo na forma base).',
    q: [
      { p: 'Frase: "If I knew where the key was, I\'d give it to you." Ele sabe onde está a chave?', o: ['Sim, sabe', 'Não sabe — é uma hipótese irreal', 'Sabia ontem e esqueceu'], a: 1, e: '"If + passado + would" expressa situação hipotética no presente.' },
      { p: 'Legenda: "I\'d rather not talk about it." O que a pessoa quer?', o: ['Prefere não falar sobre isso', 'Quer falar muito sobre isso', 'Já falou sobre isso'], a: 0, e: '"Would rather not" = preferir não fazer algo.' }
    ]
  },
  20: {
    w: 20, tier: 'B1', title: 'Voz Passiva · Patch Notes, Mecânicas & Notícias', focus: 'is/are + particípio · was/were + particípio · is being · has been · cannot be',
    guide: 'Na voz passiva, o sujeito RECEBE a ação: [BE] + [particípio]. É a estrutura número 1 de patch notes ("Bugs were fixed"), descrições de RPG ("Damage taken is reduced") e notícias ("The studio has been acquired").',
    trap: 'Diferencie o tempo no verbo BE: "is fixed" (estado/rotina), "was fixed" (foi corrigido), "is being fixed" (ESTÁ SENDO corrigido agora!), "has been fixed" (foi corrigido recentemente).',
    ex: {
      t: ['A critical exploit has been patched, and affected accounts are currently being restored.', 'Um exploit crítico foi corrigido e contas afetadas estão atualmente sendo restauradas.'],
      g: ['Quest items cannot be sold, dropped, or dismantled. Incoming fire damage is halved.', 'Itens de missão não podem ser vendidos, largados nem desmontados. Dano de fogo recebido é cortado pela metade.'],
      m: ['The footage was erased sometime after midnight — someone had to be inside.', 'A gravação foi apagada depois da meia-noite — alguém precisava estar lá dentro.']
    },
    mission: 'Leia um changelog real na Steam ou nota de atualização em inglês identificando 6 frases na voz passiva.',
    q: [
      { p: 'Status: "The servers are being upgraded right now." Os servidores já voltaram?', o: ['Sim, já terminou', 'Não — estão sendo atualizados neste exato momento', 'Nunca serão atualizados'], a: 1, e: '"Are being + particípio" = passiva em andamento ("estão sendo...").' },
      { p: 'Item: "Can only be wielded by mages." Um guerreiro pode usar o item?', o: ['Sim', 'Não — só pode ser empunhado por magos', 'Apenas no nível 1'], a: 1, e: '"Can only be + particípio" restringe quem pode realizar a ação.' }
    ]
  },
  21: {
    w: 21, tier: 'B1', title: 'Orações Relativas · Who, Which, Whose & o That Invisível', focus: 'who · which · that · whose · redução sem "that" · frases longas',
    guide: 'Para ler artigos e livros B2/C1 sem se perder em frases enormes, identifique o bloco descritivo introduzido por "who/which/that/whose" e ligue o sujeito lá de trás ao VERBO PRINCIPAL!',
    trap: 'O inglês elimina o "that" o tempo todo! Em "The film you recommended last week won three awards", enxergue "[The film (that) you recommended last week] + WON three awards".',
    ex: {
      t: ['The journalist who broke the story published documents the company tried to hide.', 'O jornalista que furou a história publicou documentos [que] a empresa tentou esconder.'],
      g: ['Enemies whose shields are broken take double damage from heavy strikes.', 'Inimigos cujos escudos estão quebrados sofrem dano dobrado de golpes pesados.'],
      m: ['The detective we spoke to earlier is the same woman who solved the harbor case.', 'A detetive [com quem] falamos antes é a mesma mulher que resolveu o caso do porto.']
    },
    mission: 'No Leitor Interativo, pegue 3 frases longas de um artigo B1/B2 e localize onde o "that" foi omitido.',
    q: [
      { p: 'Frase longa: "The potions the alchemist brewed before sunrise cured the plague." O que curou a praga?', o: ['O nascer do sol', 'As poções (preparadas pelo alquimista antes do amanhecer)', 'A própria praga'], a: 1, e: '"[that] the alchemist brewed before sunrise" apenas especifica "The potions". O verbo principal é "cured".' },
      { p: 'Regra: "Players whose connection drops twice receive a warning." Quem leva aviso?', o: ['Todos os jogadores', 'Jogadores cuja conexão cair duas vezes', 'Apenas o líder'], a: 1, e: '"Whose" = cujo/cuja.' }
    ]
  },
  22: {
    w: 22, tier: 'B1', title: 'Contrações & Fala Escrita nas Legendas', focus: "gonna · wanna · gotta · kinda · sorta · dunno · ain't · 'cause · should've · 'd (had vs. would)",
    guide: 'Legendas refletem o inglês falado real: "wanna" (want to), "kinda/sorta" (meio que), "dunno" (don\'t know), "ain\'t" (isn\'t/aren\'t/haven\'t), "should\'ve / could\'ve / would\'ve" (deveria/poderia/teria + particípio).',
    trap: 'Regra de ouro do "\'d": antes de verbo base ("I\'d go") = WOULD (eu iria). Antes de particípio ("I\'d gone / I\'d seen") = HAD (eu tinha ido/visto)!',
    ex: {
      t: ['Dialogue-heavy scripts rely on contractions like "should\'ve" and "kinda" to sound natural.', 'Roteiros cheios de diálogo usam contrações como "should\'ve" e "kinda" para soar naturais.'],
      g: ["I dunno, traveler — this swamp looks kinda cursed. You should've brought torches.", 'Sei lá, viajante — esse pântano parece meio amaldiçoado. Você devia ter trazido tochas.'],
      m: ["If I'd known they were coming, I'd have locked the vault! I ain't risking that again.", 'Se eu tivesse sabido que eles vinham, eu teria trancado o cofre! Não vou arriscar de novo.']
    },
    mission: 'Leia "Scene: The Midnight Train" no Leitor Interativo e pratique o baralho "Filmes & Legendas EN" no Anki.',
    q: [
      { p: 'Compare: (1) "She\'d help us" vs. (2) "She\'d helped us". Qual é qual?', o: ['(1) had / (2) would', '(1) would (ela nos ajudaria) / (2) had (ela já tinha nos ajudado)', 'Ambas são futuro'], a: 1, e: 'Verbo base (help) → would; particípio (helped) → had.' },
      { p: 'Legenda: "We should\'ve checked the fuel gauge." Eles checaram o combustível?', o: ['Sim, checaram antes', 'Não — deveriam ter checado (arrependimento no passado)', 'Vão checar amanhã'], a: 1, e: '"Should\'ve" (should have) + particípio = algo que devia ter sido feito e não foi.' }
    ]
  },
  23: {
    w: 23, tier: 'B1', title: 'Phrasal Verbs I · Ação, Jogos & Interfaces', focus: 'pick up · look for · run out of · set up · turn on/off · break down · put off · carry out',
    guide: 'Phrasal verbs mudam o sentido do verbo base! Domine os mais presentes em jogos, guias e tech: "run out of" (ficar sem), "set up" (configurar), "break down" (quebrar / desmontar item), "put off" (adiar), "carry out" (executar uma tarefa/plano).',
    trap: 'Muitos se separam na frase: "Turn the alarms off" = "Turn off the alarms". Sempre ligue a partícula solta no final ("off / up / out / down") ao verbo lá atrás!',
    ex: {
      t: ['Never put off backing up your files — drives can break down without warning.', 'Nunca adie fazer backup dos seus arquivos — discos podem pifar sem aviso.'],
      g: ['Carry out the ambush once the patrol passes, then pick up any salvageable gear.', 'Execute a emboscada assim que a patrulha passar, depois colete qualquer equipamento aproveitável.'],
      m: ["Hold on, we're running out of daylight — let's set up camp right here.", 'Segura aí, estamos ficando sem luz do dia — vamos montar acampamento aqui mesmo.']
    },
    mission: 'Minere 5 phrasal verbs novos no seu jogo da semana e adicione ao baralho "Jogos, RPG & Interfaces".',
    q: [
      { p: 'Frase: "They had to put off the tournament until May." O que fizeram com o torneio?', o: ['Cancelaram para sempre', 'Adiaram para maio', 'Desligaram o torneio'], a: 1, e: '"Put off" = adiar / postergar.' },
      { p: 'Jogo: "Break down duplicate shields at the forge." O que fazer na forja?', o: ['Chorar na forja', 'Desmontar escudos repetidos para materiais', 'Equipar dois escudos'], a: 1, e: 'Em jogos, "break down" = desmontar/reciclar itens.' }
    ]
  },
  24: {
    w: 24, tier: 'B1', title: 'Phrasal Verbs II · Os Campeões de Filmes & Séries', focus: 'figure out · turn out · end up · find out · show up · give up · pull off · get over · bring up',
    guide: 'Estes aparecem em QUASE TODO episódio de série! "Figure out" (decifrar/resolver), "turn out" (acabar se revelando), "end up" (acabar fazendo/indo), "pull off" (conseguir realizar algo difícil), "bring up" (trazer à tona um assunto), "get over" (superar).',
    trap: '"It turned out fine" = Acabou dando tudo certo! "Why did you bring that up?" = Por que você trouxe esse assunto à tona?',
    ex: {
      t: ['What seemed like a small delay turned out to be a complete engine rewrite.', 'O que parecia um pequeno atraso acabou se revelando uma reescrita total da engine.'],
      g: ["Once you figure out the boss's rhythm, you can pull off a no-hit victory.", 'Assim que você decifrar o ritmo do chefe, consegue emplacar uma vitória sem tomar dano.'],
      m: ["He never showed up, so we ended up watching two movies — don't bring it up tomorrow, okay?", 'Ele nem apareceu, então acabamos vendo dois filmes — não toque nesse assunto amanhã, combinado?']
    },
    mission: 'Assista a 25 min de série com legenda EN contando quantos desses 9 phrasal verbs aparecem — você vai se surpreender!',
    q: [
      { p: 'Legenda: "I can\'t believe we pulled it off!" O que aconteceu?', o: ['Eles falharam feio', 'Eles conseguiram realizar algo difícil com sucesso!', 'Eles puxaram uma corda'], a: 1, e: '"Pull off" = conseguir executar algo arriscado ou difícil.' },
      { p: 'Diálogo: "It turns out she was the undercover agent." Qual o sentido?', o: ['Ela virou a esquina', 'Acabou se revelando / descobrindo-se que ela era a agente infiltrada', 'Ela desligou o rádio'], a: 1, e: '"It turns out (that)..." = acontece que / no fim revelou-se que.' }
    ]
  },
  25: {
    w: 25, tier: 'B1', title: 'Diálogos, Referências & Pronomes (One/Ones, Each Other)', focus: 'it · them · those · one / ones · each other · themselves · either / neither',
    guide: 'Para acompanhar conversas rápidas e livros sem se confundir sobre "quem fez o quê", treine rastrear pronomes de retomada: "one/ones" substitui substantivos ("the blue one" = o azul), "each other" = um ao outro, "neither" = nenhum dos dois (0 de 2!).',
    trap: '"Neither review mentions multiplayer" já é frase NEGATIVA (nenhuma das duas cita multiplayer), mesmo com o verbo na afirmativa!',
    ex: {
      t: ['Older GPUs struggled with ray tracing; modern ones handle it with ease.', 'GPUs antigas sofriam com ray tracing; as modernas lidam com isso com facilidade.'],
      g: ['Neither path is safe, yet both lead to the summit — cover each other!', 'Nenhum dos dois caminhos é seguro, mas ambos levam ao cume — cubram um ao outro!'],
      m: ["Which mug is yours? — The chipped one. And neither of us touched your coffee.", 'Qual caneca é a sua? — A lascada. E nenhum de nós dois tocou no seu café.']
    },
    mission: 'Ao ler contos ou diálogos de RPG esta semana, cheque sempre o referente exato de "ones", "those", "them" e "neither".',
    q: [
      { p: 'Loja: "Skip the rusty blades — grab the forged ones." O que "ones" substitui?', o: ['O número um', 'Blades (lâminas forjadas)', 'O ferreiro'], a: 1, e: '"Ones" retoma um substantivo plural já mencionado.' },
      { p: 'Texto: "Neither update resolved the crash." Quantas atualizações resolveram o erro?', o: ['As duas', 'Apenas uma', 'Nenhuma das duas'], a: 2, e: '"Neither" exclui ambas as opções.' }
    ]
  },
  26: {
    w: 26, tier: 'B1', title: 'Marco Semestral · Fim da Gramática Base (B1 Sólido)', focus: 'revisão geral A1→B1 · salto para o Acelerador B2→C1',
    guide: 'Em 6 meses você cobriu toda a gramática essencial para ler inglês. A partir de julho, começa o Semestre 2 (Acelerador B2→C1): menos foco em regras e muito mais vocabulário de alta frequência, legendas em ritmo real (155–185 WPM) e leitura autêntica.',
    trap: 'A principal barreira de B1 para B2 não é gramática, mas vocabulário. Mantenha o Anki em dia (10 minutos diários) e use o Leitor para minerar expressões reais.',
    ex: {
      t: ['Having built a solid grammar core, your biggest leap now comes from sheer reading volume.', 'Tendo construído uma base sólida de gramática, seu maior salto agora vem do puro volume de leitura.'],
      g: ['Chapter One complete: all core mechanics unlocked. Welcome to high-rank territory.', 'Capítulo Um concluído: todas as mecânicas centrais desbloqueadas. Bem-vindo ao território avançado.'],
      m: ["Look how far we've come — and we're just getting started.", 'Olha o quão longe chegamos — e estamos só começando.']
    },
    mission: 'Faça o Check-up de junho (nível B1), confira seu gráfico na aba Evolução e compare seu WPM atual com o de janeiro.',
    q: [
      { p: 'Qual é a principal alavanca para saltar de B1 para B2 alto / C1 em compreensão de leitura e legendas?', o: ['Decorar listas de regras raras', 'Volume de vocabulário em contexto + leitura extensa + ritmo de legendas (WPM)', 'Estudar pronúncia para falar'], a: 1, e: 'A partir do B1, vocabulário (3.000→5.000+ palavras) e exposição fluida definem o salto B2→C1.' },
      { p: 'Frase de revisão: "Despite losing our map, we eventually figured out the route." Eles acharam o caminho?', o: ['Não, se perderam para sempre', 'Sim — com o tempo acabaram descobrindo a rota, apesar de perder o mapa', 'Desistiram'], a: 1, e: '"Despite" (apesar de) + "eventually" (com o tempo/por fim) + "figured out" (descobriram).' }
    ]
  }
};

Object.assign(WEEKS, {
  27: {
    w: 27, tier: 'B2', title: 'Documentação, Versões e Limites Exatos', focus: 'at least · up to · at most · or later · no longer · prior to · threshold',
    guide: 'Início do Acelerador B2→C1. Começamos afinando a leitura de precisão em requisitos técnicos, jogos e contratos: "at least" (no mínimo), "up to / at most" (no máximo), "or later" (dessa versão em diante), "no longer" (não mais) e "prior to" (antes de).',
    trap: '"Up to 4 players" permite no máximo 4 (nunca 5). "Legacy saves are no longer supported" significa que saves antigos não funcionam mais.',
    ex: {
      t: ['Requires 16 GB RAM or higher; older 32-bit systems are no longer supported from v4 onward.', 'Requer 16 GB de RAM ou mais; sistemas 32-bit antigos não têm mais suporte a partir da v4.'],
      g: ['Fury stacks up to 8 times; triggers automatically once health drops below the 25% threshold.', 'Fúria acumula até 8 vezes; dispara automaticamente quando a vida cai abaixo do limiar de 25%.'],
      m: ["This pass is no longer valid — you needed to renew it prior to March.", 'Este passe não é mais válido — você precisava renovar antes de março.']
    },
    mission: 'Leia a página real de um jogo na Steam (System Requirements + Patch Notes) checando todos os limites e versões.',
    q: [
      { p: 'Regra: "Effect stacks up to 4 times." Se você ativar 6 vezes, quantos acúmulos ficam?', o: ['6', '4 (máximo permitido)', '2'], a: 1, e: '"Up to" define o teto máximo.' },
      { p: 'Aviso: "Back up your saves prior to updating." Quando fazer backup?', o: ['Depois de atualizar', 'Antes de atualizar', 'Não precisa'], a: 1, e: '"Prior to" = antes de (forma comum em documentação e artigos B2/C1).' }
    ]
  },
  28: {
    w: 28, tier: 'B2', title: 'Dados, Buffs/Nerfs & Variações · By vs. To', focus: 'rise by · rise to · drop by · drop to · nearly · over · roughly · twofold',
    guide: 'Em balanceamento de jogos e jornalismo tech: "BY" é a VARIAÇÃO (+15%, -20 pts); "TO" é o RESULTADO FINAL! Reconheça também aproximações comuns: "nearly" (quase), "roughly" (aproximadamente), "over" (mais de).',
    trap: '"Damage dropped BY 30" (se era 100, virou 70!) ≠ "Damage dropped TO 30" (se era 100, caiu PARA 30!).',
    ex: {
      t: ['Concurrent players jumped by 40% to roughly 95,000 following the free update.', 'Jogadores simultâneos subiram 40% (variação), chegando a cerca de 95 mil (valor final).'],
      g: ['Shield cooldown was reduced from 14s to 9s, while bow damage rose by 12%.', 'Recarga do escudo caiu de 14s para 9s, enquanto o dano do arco subiu 12%.'],
      m: ['Rent went up by a third — we are paying nearly two grand a month now!', 'O aluguel subiu um terço — estamos pagando quase dois mil por mês agora!']
    },
    mission: 'Leia um post de balanceamento ou benchmark de GPU em inglês e traduza mentalmente cada "by" e "to" sem hesitar.',
    q: [
      { p: 'Patch: "Axe damage was reduced from 120 by 30." Qual o novo dano?', o: ['30', '90', '150'], a: 1, e: '"Reduced by 30" = 120 - 30 = 90.' },
      { p: 'Texto: "Roughly half of respondents switched to English subtitles." O que "roughly" indica?', o: ['Exatamente 50,0%', 'Aproximadamente / cerca de metade', 'Menos de 10%'], a: 1, e: '"Roughly" = aproximadamente / por volta de.' }
    ]
  },
  29: {
    w: 29, tier: 'B2', title: 'Conectores B2 · Despite, Whereas, Nonetheless & Provided', focus: 'despite · in spite of · whereas · nevertheless · nonetheless · albeit · given that',
    guide: 'Em artigos longos e RPGs bem escritos, os conectores ficam mais ricos: "despite / in spite of" (apesar de), "whereas" (ao passo que), "nonetheless / nevertheless" (mesmo assim), "albeit" (embora curto: "short, albeit brilliant"), "given that" (dado que). Atenção também aos 4 usos de "as": enquanto ("As I walked in"), já que ("As it was late"), conforme ("As expected") e comparação ("as fast as").',
    trap: '"Albeit" parece estranho mas é super fácil: sempre troque por "embora" ("It worked, albeit slowly" = Funcionou, embora devagar).',
    ex: {
      t: ['The port runs smoothly, albeit with minor frame pacing dips; nonetheless, it is a triumph.', 'A versão roda com fluidez, embora com leves quedas de ritmo; mesmo assim, é um triunfo.'],
      g: ['Given that fire mages excel at area damage, whereas rogues melt single targets, balance your party.', 'Dado que magos de fogo brilham em dano em área, ao passo que ladinos derretem alvos únicos, equilibre o grupo.'],
      m: ['Despite every warning, he walked straight into the ambush — nonetheless, he survived.', 'Apesar de todo aviso, ele entrou direto na emboscada — mesmo assim, sobreviveu.']
    },
    mission: 'Cole um artigo real de tecnologia ou games (The Verge / Ars Technica) no Leitor Interativo e marque os conectores B2!',
    q: [
      { p: 'Review: "A charming indie adventure, albeit a bit repetitive near the end." O que "albeit" significa?', o: ['Porque', 'Embora / ainda que', 'Portanto'], a: 1, e: '"Albeit" = embora / se bem que.' },
      { p: 'Texto: "Given that the game is free, the lack of microtransactions is remarkable." Qual a função de "Given that"?', o: ['Dado que / considerando que', 'Apesar de', 'Em vez de'], a: 0, e: '"Given that" apresenta a premissa/contexto que fundamenta a conclusão.' }
    ]
  },
  30: {
    w: 30, tier: 'B2', title: 'Palavras-Ponte · The Latter, Otherwise, Therefore, Thereby', focus: 'the former · the latter · otherwise · instead · therefore · thus · thereby · meanwhile',
    guide: 'Para ler parágrafos densos sem reler duas vezes: "the former / the latter" (o 1º / o 2º de dois citados), "otherwise" (caso contrário), "therefore / thus" (portanto), "thereby + -ing" (com isso / desse modo).',
    trap: 'Confundir "the former" (primeiro) com "the latter" (segundo/último) inverte toda a conclusão de comparações técnicas!',
    ex: {
      t: ['The update compresses audio assets, thereby cutting install size by 15 GB.', 'A atualização comprime arquivos de áudio, com isso reduzindo o tamanho instalado em 15 GB.'],
      g: ['Between poison and frost, the latter slows bosses; choose wisely, otherwise phase two will overwhelm you.', 'Entre veneno e gelo, o segundo (gelo) desacelera chefes; escolha bem, caso contrário a fase dois vai atropelar você.'],
      m: ["Keep your voice down, otherwise security will spot us. Meanwhile, I'll disable the cameras.", 'Abaixe a voz, senão a segurança nos vê. Enquanto isso, vou desativar as câmeras.']
    },
    mission: 'Complete sua revisão do baralho "Alta Frequência B1→C1" no Anki e confira sua retenção.',
    q: [
      { p: 'Texto: "The game offers Performance and Quality modes; the latter targets 4K." Qual modo mira 4K?', o: ['Performance', 'Quality (o segundo citado)', 'Nenhum'], a: 1, e: '"The latter" sempre retoma o último dos dois itens.' },
      { p: 'Frase: "He parried the blow, thereby opening the knight\'s guard." O que "thereby" indica?', o: ['Contraste', 'Resultado direto da ação anterior ("com isso / assim")', 'Dúvida'], a: 1, e: '"Thereby + -ing" conecta uma ação à sua consequência imediata.' }
    ]
  },
  31: {
    w: 31, tier: 'B2', title: 'Vocabulário de RPG, Combate & Mecânicas (Nível B2)', focus: 'inflict · mitigate · stagger · yield · depleted · salvage · wield · linger · overhaul',
    guide: 'Jogos em inglês têm um "dialeto" próprio super consistente! Se você domina cerca de 40 verbos e substantivos recorrentes de mecânicas (stagger, inflict, mitigate, yield, override, threshold, foe, slay, linger), passa a ler qualquer RPG ou estratégia como um nativo.',
    trap: 'Verbos que mudam de sentido em jogos: "yield" (render/produzir recurso — em placas de trânsito significa "dê preferência"), "proc / trigger" (disparar efeito), "scale with" (crescer proporcionalmente a um atributo).',
    ex: {
      t: ['Reviewers praised the combat overhaul, noting how heavy attacks now stagger armored foes.', 'Críticos elogiaram a reformulação do combate, notando como golpes pesados agora atordoam inimigos blindados.'],
      g: ['Damage scales with Intellect and inflicts Frostbite; heavy armor mitigates 30% of physical blows.', 'Dano escala com Intelecto e inflige Congelamento; armadura pesada mitiga 30% de golpes físicos.'],
      m: ['Our oxygen is nearly depleted — salvage whatever parts you can before we override the hatch!', 'Nosso oxigênio está quase esgotado — recupere as peças que puder antes de anularmos a trava da escotilha!']
    },
    mission: 'Zere a fila do baralho "Jogos, RPG & Interfaces" no Anki e jogue 1 sessão inteira de RPG/Indie em inglês.',
    q: [
      { p: 'Habilidade: "Heavy shields mitigate incoming blows, though stamina is quickly depleted." O que acontece?', o: ['Escudos aumentam dano recebido', 'Escudos reduzem o impacto dos golpes, mas a estamina esgota rápido', 'Estamina fica infinita'], a: 1, e: '"Mitigate" = reduzir/suavizar; "depleted" = esgotada.' },
      { p: 'Crafting: "Dismantling epic staves yields rare dust." O que "yields" significa aqui?', o: ['Destrói a poeira', 'Rende / produz poeira rara como resultado', 'Cede passagem'], a: 1, e: '"Yield" em jogos e finanças significa "render / gerar como retorno".' }
    ]
  },
  32: {
    w: 32, tier: 'B2', title: 'Morfologia Multiplicadora · Prefixos e Sufixos', focus: 'un- · mis- · over- · under- · out- · -less · -proof · -worthy · -wise',
    guide: 'Hack de vocabulário B2→C1: em vez de decorar 500 palavras isoladas, aprenda prefixos e sufixos que decifram centenas de palavras inéditas na hora! Ex: "mis-" (errado: mislead = enganar), "over-" (excesso: overpowered), "under-" (abaixo: underrated), "out-" (superar: outrun/outsmart), "-less" (sem: fearless), "-proof" (à prova de: waterproof).',
    trap: '"Priceless" (sem preço) NÃO significa "barato/sem valor" — significa INESTIMÁVEL (valioso demais para ter preço)! Já "worthless" = sem valor nenhum!',
    ex: {
      t: ['The sequel outperformed expectations and outlasted far bigger, overhyped competitors.', 'A sequência superou expectativas e durou mais que concorrentes muito maiores e superestimados.'],
      g: ['A seemingly harmless shortcut turned into a relentless trap — you cannot outrun the fog.', 'Um atalho aparentemente inofensivo virou uma armadilha implacável — você não consegue correr mais que a névoa.'],
      m: ["Don't underestimate him — he's misread maps before, yet somehow he always outsmarts the guards.", 'Não o subestime — ele já leu mapas errado antes, mas de algum jeito sempre passa a perna nos guardas.']
    },
    mission: 'Ao ler artigos hoje, procure 5 palavras com prefixos "over- / under- / mis- / out-" e deduza o sentido antes de conferir.',
    q: [
      { p: 'Texto: "The villain outsmarted the entire council." O que significa "outsmarted"?', o: ['Ficou menos esperto', 'Superou em esperteza / enganou o conselho inteiro', 'Saiu da sala'], a: 1, e: 'Prefixo "out- + verbo/adjetivo" = fazer mais/melhor que alguém (outsmart, outrun, outlive).' },
      { p: 'RPG: "This relic is priceless, whereas those rusted coins are worthless." Qual a diferença?', o: ['Ambas não valem nada', 'A relíquia tem valor inestimável; as moedas não valem nada', 'As moedas são mais caras'], a: 1, e: '"Priceless" = inestimável; "worthless" = sem valor.' }
    ]
  },
  33: {
    w: 33, tier: 'B2', title: 'Inferência & Decifrando Palavras Desconhecidas pelo Contexto', focus: 'pistas sintáticas · contraste · exemplos · tolerância à ambiguidade',
    guide: 'Leitores C1 NÃO conhecem todas as palavras de um livro — eles inferem 80% das palavras raras em meio segundo usando a estrutura ao redor (pistas de contraste, causa, exemplo ou adjetivos vizinhos).',
    trap: 'Nunca deixe UMA palavra desconhecida parar seu olho por 20 segundos: leia a frase até o ponto final primeiro — muitas vezes a metade final explica a primeira!',
    ex: {
      t: ['Far from being a dreary chore, the puzzle design feels brisk and inventive.', 'Longe de ser uma tarefa monótona/enfadonha ("dreary" contrastado com "brisk/inventive"!), o design parece ágil e criativo.'],
      g: ['The once bustling harbor now lies deserted, its piers rotting beneath a bleak sky.', 'O porto outrora movimentado ("once bustling" oposto a "deserted"!) agora jaz deserto sob um céu sombrio.'],
      m: ["He's usually taciturn, so hearing him talk for an hour straight stunned everybody.", 'Ele geralmente é caladão ("taciturn" deduzido pelo choque ao ouvi-lo falar por 1 hora!).']
    },
    mission: 'Leia 1 artigo inteiro B2 (ou capítulo curto) proibindo-se de clicar em palavras antes de terminar cada parágrafo!',
    q: [
      { p: 'Frase: "Unlike his frugal brother, Leo spent every coin the moment he earned it." O que "frugal" provavelmente significa?', o: ['Gastador / impulsivo', 'Econômico / moderado com dinheiro', 'Famoso'], a: 1, e: '"Unlike" cria oposição direta a "gastava cada moeda na hora" → econômico.' },
      { p: 'Frase: "The flimsy wooden bridge swayed dangerously under a single step." O que é "flimsy"?', o: ['Sólida e reforçada', 'Frágil / instável', 'Extremamente larga'], a: 1, e: 'Balançar perigosamente com um único passo entrega o significado "frágil".' }
    ]
  },
  34: {
    w: 34, tier: 'B2', title: 'Lore, Narrativa & Descrição Rica em Jogos e Livros', focus: 'particípios descritivos (-ing / -ed) · verbos de movimento e ambiente',
    guide: 'Livros e RPGs narrativos condensam descrições usando particípios no início da frase: "Exhausted from the march, the knight collapsed" (= Como estava exausto...) ou "Glancing over his shoulder, he slipped inside" (= Olhando por cima do ombro...).',
    trap: 'Verbos expressivos substituem "walk/look/say": "glanced" (deu uma olhada rápida), "stared" (encarou), "stumbled" (tropeçou), "crept" (rastejou/andou na ponta dos pés), "whispered / muttered / snapped".',
    ex: {
      t: ['Driven by curiosity, readers often dive into hundreds of pages of world-building lore.', 'Impulsionados pela curiosidade, leitores mergulham em centenas de páginas de construção de mundo.'],
      g: ['Hidden beneath moss-covered stones, the inscription warned travelers not to linger after dusk.', 'Escondida sob pedras cobertas de musgo, a inscrição alertava viajantes para não permanecerem após o anoitecer.'],
      m: ['Peeking through the blinds, she watched the black sedan pull away.', 'Espiando pela persiana, ela observou o sedã preto arrancar e sair.']
    },
    mission: 'Leia 3 entradas de codex/diário em um RPG (ou conto B2) no Leitor Interativo salvando verbos descritivos bacanas.',
    q: [
      { p: 'Narrativa: "Startled by the thunder, the horse bolted into the woods." O que aconteceu com o cavalo?', o: ['Dormiu tranquilo', 'Assustado pelo trovão, disparou correndo para a floresta', 'Parou para beber água'], a: 1, e: '"Startled" = assustado de súbito; "bolted" = disparou em fuga.' },
      { p: 'Frase: "Creeping past the sleeping sentry, she grabbed the satchel." Como ela passou pelo sentinela?', o: ['Correndo e gritando', 'Esgueirando-se silenciosamente / devagar', 'Voando'], a: 1, e: '"Creep" (passado "crept") = mover-se devagar e em silêncio para não ser notado.' }
    ]
  },
  35: {
    w: 35, tier: 'B2', title: 'Elipses & Falas Cortadas em Legendas (155 WPM)', focus: 'Got it? · Been there · Might as well · Beats me · Sounds good · Long story short',
    guide: 'Mês focado em cinema e legendas (B2+). Na fala real, sujeitos e auxiliares são cortados para ganhar velocidade: "[Have you] Got it?", "[I have] Been there, done that", "[We] Might as well try", "[It] Beats me", "[It] Makes sense".',
    trap: 'Quando uma legenda começar direto no particípio ou verbo ("Seen him lately?", "Heard anything?", "Care for coffee?"), seu cérebro só precisa restaurar o "Have you / Do you" invisível!',
    ex: {
      t: ['Spoken English drops auxiliaries constantly — recognizing ellipsis makes subtitles effortless.', 'O inglês falado corta auxiliares o tempo todo — reconhecer elipses torna legendas sem esforço.'],
      g: ['"Lost your nerve already?" — "Not a chance. Just catching my breath."', '"Perdeu a coragem já?" — "Nem pensar. Só recuperando o fôlego."'],
      m: ['"Ever been to Chicago?" — "Once. Long story short, missed my flight and ended up sleeping at the gate."', '"Já foi a Chicago?" — "Uma vez. Resumindo, perdi meu voo e acabei dormindo no portão."']
    },
    mission: 'Treine "The Missing Watch" (165 WPM) no Treinador de Legendas até acertar 100% das perguntas na primeira passada!',
    q: [
      { p: 'Legenda rápida: "We\'re already late — might as well grab breakfast." O que "might as well" expressa?', o: ['É proibido comer', 'Já que já estamos atrasados, bem que podemos tomar café logo', 'Nunca vamos comer'], a: 1, e: '"Might as well" = "já que estamos nessa, não custa / bem que podemos...".' },
      { p: 'Diálogo: "Why did the alarm go off?" — "Beats me." O que a pessoa respondeu?', o: ['Alguém me bateu', 'Sei lá / não faço a menor ideia', 'Fui eu quem ligou'], a: 1, e: '"Beats me" = não faço ideia (super comum em filmes!).' }
    ]
  },
  36: {
    w: 36, tier: 'B2', title: 'Sarcasmo, Suavização & Cortesia Indireta em Filmes', focus: 'Would you mind...? · Not at all · Sure, whatever · Nice going · Not particularly',
    guide: 'Filmes adoram falar o contrário do que sentem! "Oh, brilliant..." diante de um desastre é sarcasmo puro. E em inglês educado/britânico, críticas vêm suavizadas ("not quite what we hoped" = bem ruim!).',
    trap: 'Nunca esqueça: "Do you mind if I borrow this?" — "Not at all!" = SIM, PODE PEGAR! Porque "Not at all" significa "Não me importo nem um pouco".',
    ex: {
      t: ['Understatement is a staple of British journalism: "somewhat disappointing" often signals failure.', 'Suavização é marca do jornalismo britânico: "um tanto decepcionante" costuma sinalizar fracasso.'],
      g: ['"Oh, lovely — another poisoned swamp," sighed the archer. "Just what I was hoping for."', '"Ah, adorável — outro pântano envenenado", suspirou a arqueira. "Era tudo que eu queria" (ironia!).'],
      m: ['"Would you mind sliding over a bit?" — "Not at all, help yourself."', '"Se importaria de chegar um pouco para o lado?" — "De forma alguma, fique à vontade."']
    },
    mission: 'Assista a 25 min de uma série de humor/sarcasmo (The Office, Brooklyn Nine-Nine, Severance, House) com legenda EN pescando 3 falas irônicas.',
    q: [
      { p: 'Diálogo: "Would you mind lowering the volume?" — "Not at all." A pessoa vai abaixar o volume?', o: ['Não, ela recusou', 'Sim — ela não se importa e vai abaixar', 'Ficou brava'], a: 1, e: '"Not at all" responde negativamente a "você se importaria?", concedendo o pedido.' },
      { p: 'Cena: o personagem derruba a única chave num ralo e o amigo diz "Nice going, genius." Qual o sentido?', o: ['Elogio sincero', 'Sarcasmo / bronca ("Mandou bem hein, gênio...")', 'Dúvida'], a: 1, e: '"Nice going" em contexto de erro é ironia clássica.' }
    ]
  },
  37: {
    w: 37, tier: 'B2', title: "Especulação no Passado · Must've, Might've, Can't Have", focus: "must've · might've · could've · would've · can't have · couldn't have + particípio",
    guide: 'Chave para filmes de mistério, tribunal e drama: "must\'ve" (só pode ter / certeza lógica), "might\'ve / could\'ve" (talvez tenha), "can\'t have / couldn\'t have" (impossível ter acontecido!), "shouldn\'t have" (não deveria ter feito!).',
    trap: 'Diferença crucial: "He couldn\'t have done it" (é IMPOSSÍVEL ele ter feito) vs. "He might not have done it" (talvez ele não tenha feito — ainda há dúvida!).',
    ex: {
      t: ['Analysts believe the leak must have originated internally, as external firewalls remained intact.', 'Analistas creem que o vazamento só pode ter se originado internamente, pois firewalls externos ficaram intactos.'],
      g: ['The campfire is cold — the bandits must have moved on hours ago.', 'A fogueira está fria — os bandidos com certeza partiram horas atrás.'],
      m: ["She can't have forgotten the passcode; she uses it every morning! Someone must've changed it.", 'É impossível ela ter esquecido a senha; ela usa toda manhã! Alguém só pode ter mudado.']
    },
    mission: 'Durante um episódio investigativo ou drama esta semana, observe toda fala com "\'ve + particípio" avaliando o nível de certeza.',
    q: [
      { p: 'Detetive: "He can\'t have broken the window from outside — the glass fell outward!" Qual a conclusão?', o: ['Talvez ele tenha quebrado por fora', 'É impossível que o vidro tenha sido quebrado por fora', 'Ele quebrou por fora'], a: 1, e: '"Can\'t have + particípio" = impossibilidade lógica sobre o passado.' },
      { p: 'Legenda: "I shouldn\'t have trusted that tip." Qual o sentimento?', o: ['Arrependimento por ter confiado na dica', 'Orgulho por ter confiado', 'Plano futuro'], a: 0, e: '"Shouldn\'t have + particípio" expressa arrependimento.' }
    ]
  },
  38: {
    w: 38, tier: 'B2', title: 'Expressões Idiomáticas I · As 25 Campeãs de Séries', focus: 'cut me some slack · wing it · fair enough · no big deal · bear with me · hang in there · out of the blue',
    guide: 'Quando você conhece cada palavra da legenda mas a frase não faz sentido literal, trata-se de uma expressão idiomática (idiom). Dominar as 50 expressões mais usadas em filmes e séries elimina a maior parte das travadas.',
    trap: '"Break a leg" (boa sorte), "Under the weather" (indisposto), "Bite the bullet" (encarar algo difícil de uma vez) e "Miss the boat" (perder a oportunidade).',
    ex: {
      t: ['After months of silence, the studio dropped a trailer completely out of the blue.', 'Após meses de silêncio, o estúdio lançou um trailer completamente do nada.'],
      g: ['Bear with me while I translate these runes — hang in there, we are close!', 'Tenha paciência enquanto traduzo estas runas — aguente firme, estamos perto!'],
      m: ["We're gonna have to bite the bullet and tell the boss we missed the deadline.", 'Vamos ter que encarar a situação de uma vez e dizer ao chefe que perdemos o prazo.']
    },
    mission: 'Zere todas as revisões do baralho "Filmes & Legendas EN" no Anki e importe um arquivo .srt no Leitor.',
    q: [
      { p: 'Legenda: "I\'m feeling a bit under the weather today." Como a pessoa está?', o: ['Tomando chuva na rua', 'Meio indisposta / começando a ficar doente', 'Super empolgada'], a: 1, e: '"Under the weather" = indisposto / meio mal de saúde.' },
      { p: 'Diálogo: "Let\'s just bite the bullet and refactor the whole file." O que estão decidindo?', o: ['Desistir do projeto', 'Encarar a tarefa chata/difícil logo de uma vez', 'Morder uma bala'], a: 1, e: '"Bite the bullet" = engolir o desconforto e fazer logo o que precisa ser feito.' }
    ]
  },
  39: {
    w: 39, tier: 'B2', title: 'Leitura Crítica · Claim, Allegedly, Rather Than, Whether', focus: 'claim · allegedly · reportedly · suggests a link · rather than · whether or not · bias',
    guide: 'ENTRANDO NA RETA FINAL (B2→C1)! Em artigos longos e jornalismo, diferencie fato de alegação ("allegedly / claims"), causalidade de correlação ("suggests a link") e entenda estruturas precisas como "rather than" (em vez de) e "whether or not" (quer... quer não).',
    trap: '"Whether" (se, diante de opções) ≠ "weather" (clima). E "rather" sozinho antes de adjetivo ("rather odd") significa "bastante / um tanto"!',
    ex: {
      t: ['Rather than proving causation, the paper merely suggests a subtle link between the two habits.', 'Em vez de provar causalidade, o estudo apenas sugere uma ligação sutil entre os dois hábitos.'],
      g: ['Whether you side with the rebels or the crown, the harbor falls by chapter five.', 'Quer você fique do lado dos rebeldes ou da coroa, o porto cai no capítulo cinco.'],
      m: ["That's rather odd — he allegedly resigned, yet his name is still on the payroll.", 'Isso é bem estranho — ele supostamente se demitiu, mas o nome ainda está na folha.']
    },
    mission: 'Leia um artigo longo da Ars Technica ou The Verge no Leitor Interativo clicando nas palavras B2/C1 para o Anki!',
    q: [
      { p: 'Artigo: "The results are rather compelling." O que "rather" faz antes de "compelling"?', o: ['Significa "em vez de"', 'Intensifica com elegância: "bastante / bem convincentes"', 'Nega o adjetivo'], a: 1, e: '"Rather + adjetivo" = bastante / um tanto. Só significa "em vez de" em "rather than".' },
      { p: 'Notícia: "The firmware update allegedly slows older handsets." Isso está comprovado?', o: ['Sim, 100% provado', 'Não — "allegedly" indica alegação ainda não comprovada oficialmente', 'A empresa confirmou'], a: 1, e: '"Allegedly" = supostamente / segundo acusações ou relatos.' }
    ]
  },
  40: {
    w: 40, tier: 'B2', title: 'Inversões & Ênfase em Livros e Artigos B2→C1', focus: 'Not only did... · Never have I... · Little did he know · Had I known · Were it not for',
    guide: 'Padrão clássico de livros, jornalismo C1 e RPGs épicos: quando a frase começa com expressão negativa ou restritiva ("Never", "Not only", "Rarely", "Little"), o inglês INVERTE o auxiliar antes do sujeito (como se fosse pergunta, mas NÃO é pergunta!).',
    trap: 'Também existe o "if" invisível com inversão: "Had I known..." = "If I had known..." (Se eu tivesse sabido!). "Should you need help..." = "If you should need help..." (Caso precise de ajuda!).',
    ex: {
      t: ['Not only did the remake preserve the atmosphere, but it also refined every mechanic.', 'Não só o remake preservou a atmosfera, como também refinou cada mecânica.'],
      g: ['Little did the explorer know that the ruins had been sealed for a reason. Should you fall, return to the bell.', 'Mal sabia o explorador que as ruínas tinham sido seladas por um motivo. Caso você caia, volte ao sino.'],
      m: ['Had I known you were undercover, I never would have blown the whistle!', 'Se eu tivesse sabido que você estava infiltrado, eu nunca teria feito a denúncia!']
    },
    mission: 'Treine a cena C1 "Startup Pitch Gone Wrong" (185 WPM) no Treinador de Legendas — ela usa "Little did I know"!',
    q: [
      { p: 'Manual: "Should you encounter a corrupted save, restore from cloud backup." O que "Should you..." significa?', o: ['Você é obrigado a corromper', 'Caso você encontre / se por acaso encontrar um save corrompido', 'Você já encontrou'], a: 1, e: '"Should + sujeito + verbo" no início da frase é condicional formal equivalente a "If you...".' },
      { p: 'Livro: "Never had she witnessed such a fierce storm." Isso é uma pergunta?', o: ['Sim, está perguntando algo', 'Não — é uma frase enfática ("Nunca ela havia presenciado tamanha tempestade")', 'Está no futuro'], a: 1, e: 'Inversão após advérbio negativo ("Never / Rarely / Seldom") serve apenas para dar força estilística.' }
    ]
  },
  41: {
    w: 41, tier: 'B2', title: 'Expressões Idiomáticas II & Collocations de Alto Nível', focus: 'take for granted · pay off · make a point · on the verge of · at stake · in the long run · backfire',
    guide: 'Inglês C1 soa natural pelas "collocations" (combinações fixas que nativos usam juntas): "at stake" (em jogo/risco), "on the verge of" (à beira de), "in the long run" (a longo prazo), "backfire" (sair pela culatra), "take for granted" (dar como garantido).',
    trap: '"Backfire" é ótimo em filmes e games: "Our plan backfired!" = "Nosso plano saiu pela culatra / deu o efeito oposto!".',
    ex: {
      t: ['Cutting corners on QA often backfires in the long run, with studio reputation at stake.', 'Cortar caminho em testes costuma sair pela culatra a longo prazo, com a reputação do estúdio em jogo.'],
      g: ['The kingdom stands on the verge of collapse — every choice you make carries real weight.', 'O reino está à beira do colapso — cada escolha sua tem peso real.'],
      m: ["Don't take this chance for granted — all our work is finally about to pay off.", 'Não dê essa chance como garantida — todo nosso esforço está finalmente prestes a valer a pena.']
    },
    mission: 'Minere 5 collocations de um artigo longo ou vídeo-ensaio no YouTube com Language Reactor.',
    q: [
      { p: 'Legenda: "Trying to hide the mistake totally backfired." O que aconteceu?', o: ['Deu super certo esconder', 'Saiu pela culatra — piorou ainda mais a situação', 'Pegou fogo de verdade'], a: 1, e: '"Backfire" = produzir o efeito contrário ao desejado.' },
      { p: 'Filme: "There\'s too much at stake to quit now." O que "at stake" significa?', o: ['No churrasco', 'Em jogo / em risco', 'Sem importância'], a: 1, e: '"At stake" = em jogo, arriscado a ser perdido.' }
    ]
  },
  42: {
    w: 42, tier: 'B2', title: 'Falsos Amigos Avançados (Armadilhas para Brasileiros)', focus: 'actually · pretend · eventually · comprehensive · resume · sensible vs sensitive · sympathetic · assume · attend',
    guide: 'Os falsos cognatos que derrubam até leitores experientes: "comprehensive" (abrangente/completo, NÃO compreensivo!), "sensible" (sensato/razoável) vs. "sensitive" (sensível), "sympathetic" (solidário/empático, NÃO simpático!), "resume" (retomar, ex: "Resume game"!), "assume" (presumir/supor).',
    trap: 'Também cuidado com "novel" (romance/livro OU inovador!), "support" (apoiar/dar suporte — NÃO "suportar" de aguentar, que é "stand / put up with"!), "fabric" (tecido, NÃO fábrica!).',
    ex: {
      t: ['The paper offers a comprehensive, sensible overview, assuming readers already know basic physics.', 'O artigo oferece uma visão abrangente e sensata, presumindo que leitores já saibam física básica.'],
      g: ['Press Start to resume your journey. The novel mechanic lets you rewind time.', 'Pressione Start para retomar sua jornada. A mecânica inovadora permite voltar no tempo.'],
      m: ["She was surprisingly sympathetic when I admitted I couldn't stand the noise anymore.", 'Ela foi surpreendentemente empática quando admiti que não aguentava mais o barulho.']
    },
    mission: 'Revise cada um desses falsos amigos e crie cartões no Anki para os 3 que ainda pegam você de surpresa.',
    q: [
      { p: 'Review: "A comprehensive guide with sensible recommendations." Como é o guia?', o: ['Um guia simpático e sensível', 'Um guia abrangente/completo com recomendações sensatas', 'Um guia curto e difícil'], a: 1, e: '"Comprehensive" = completo/abrangente; "sensible" = sensato.' },
      { p: 'Legenda: "I can\'t put up with this lag anymore!" O que "put up with" significa?', o: ['Apoiar o lag', 'Aguentar / tolerar esse lag', 'Instalar o lag'], a: 1, e: '"Put up with" = suportar/tolerar algo irritante.' }
    ]
  },
  43: {
    w: 43, tier: 'C1', title: 'Subtexto, Metáforas & Escrita Editorial C1', focus: 'convey · undermine · subtle · compelling · nuance · double meaning · irony',
    guide: 'Artigos de alta qualidade (The Atlantic, Ars Technica, ensaios de cinema/games) e roteiros premiados usam verbos de precisão: "convey" (transmitir), "undermine" (minar/sabotar), "bolster" (reforçar), "gloss over" (passar por cima sem aprofundar).',
    trap: 'Leia o artigo C1 "Why Great Subtitles Feel Invisible" no Leitor Interativo — ele reúne vários desses termos em 2 parágrafos!',
    ex: {
      t: ['A single sloppy dialogue scene can undermine an otherwise compelling narrative.', 'Uma única cena de diálogo descuidada pode minar uma narrativa que no resto é envolvente.'],
      g: ['Rather than spelling everything out, environmental storytelling conveys tragedy through subtle ruins.', 'Em vez de explicar tudo mastigado, a narrativa ambiental transmite tragédia por meio de ruínas sutis.'],
      m: ["You're glossing over the part where we almost got arrested!", 'Você está passando por cima da parte em que a gente quase foi preso!']
    },
    mission: 'Abra "Why Great Subtitles Feel Invisible" (C1) no Leitor Interativo, leia inteiro e envie apenas as palavras inéditas para o Anki.',
    q: [
      { p: 'Crítica: "Excessive exposition undermines the film\'s tension." O que a exposição excessiva faz com a tensão?', o: ['Fortalece a tensão', 'Enfraquece / sabota a tensão', 'Cria tensão'], a: 1, e: '"Undermine" = minar, enfraquecer aos poucos.' },
      { p: 'Artigo: "The report glossed over the battery issues." Como o relatório tratou o problema da bateria?', o: ['Investigou em detalhes profundos', 'Passou por cima rapidamente, sem aprofundar', 'Resolveu o problema'], a: 1, e: '"Gloss over" = passar por cima, minimizar ou ignorar um problema.' }
    ]
  },
  44: {
    w: 44, tier: 'C1', title: 'Gírias Modernas, Internet, YouTube & Comédias', focus: 'lowkey · no-brainer · hit different · hang tight · vibe · legit · sketchy · binge · spoiler-free',
    guide: 'Para entender YouTube de games, reviews modernas, Reddit e séries atuais sem estranhar: "no-brainer" (escolha óbvia), "sketchy" (suspeito/duvidoso), "hang tight" (espera firme aí), "legit" (genuíno/muito bom), "lowkey" (meio que / discretamente), "binge" (maratonar).',
    trap: '"Sick!" e "Insane!" em reviews de jogos ou séries quase sempre significam "INCRÍVEL / INSANO DE BOM!", não doente ou louco!',
    ex: {
      t: ['Picking up the complete edition on sale for ten bucks is an absolute no-brainer.', 'Pegar a edição completa em promoção por dez dólares é escolha óbvia.'],
      g: ['That shortcut looks super sketchy — hang tight while I scout ahead. Wait, that boss fight was legit sick!', 'Esse atalho parece super suspeito — segura aí enquanto espio na frente. Caramba, essa luta de chefe foi animal!'],
      m: ["I lowkey want to binge the whole season tonight, no spoilers!", 'Meio que quero maratonar a temporada inteira hoje à noite, sem spoilers!']
    },
    mission: 'Assista a 20 min de um canal do YouTube em inglês sobre jogos ou filmes que você ama (com legenda EN) anotando 4 gírias reais.',
    q: [
      { p: 'YouTuber gamer: "That download link looks kinda sketchy." Ele recomenda clicar no link?', o: ['Sim, super seguro', 'Não — "sketchy" significa suspeito / duvidoso', 'Significa desenhado a lápis'], a: 1, e: '"Sketchy" na fala moderna = suspeito, pouco confiável.' },
      { p: 'Review: "Getting both DLCs included for free? Total no-brainer." O que ele quer dizer?', o: ['É preciso pensar muito', 'Escolha óbvia, nem precisa pensar duas vezes', 'Não vale a pena'], a: 1, e: '"No-brainer" = decisão facílima e óbvia.' }
    ]
  },
  45: {
    w: 45, tier: 'C1', title: 'Subtexto Profundo & Diálogos em Cinema C1', focus: 'closed captions [CC] · reticências · falas interrompidas · ironia fina',
    guide: 'Em dramas e suspenses de nível C1 (Severance, Succession, True Detective, Oppenheimer), metade da cena está no que não é dito: pausas, desvios de assunto e perguntas respondidas com outra pergunta.',
    trap: 'Use legendas [CC] de vez em quando: as indicações entre colchetes ([scoffs], [exhales sharply], [voice trembling], [deadpan]) revelam o tom exato do ator!',
    ex: {
      t: ['In prestige television, characters often deflect uncomfortable questions rather than answering directly.', 'Na TV de prestígio, personagens costumam desviar de perguntas incômodas em vez de responder direto.'],
      g: ['"A curious choice of words," the chancellor murmured, his smile never reaching his eyes.', '"Curiosa escolha de palavras", murmurou o chanceler, o sorriso nunca chegando aos olhos (ameaça velada!).'],
      m: ['[deadpan] "Yes, because hiding evidence has worked out so well for you in the past."', '[tom impassível/sério] "Sim, porque esconder provas deu muito certo para você no passado."']
    },
    mission: 'Assista a 30 min de um drama ou suspense complexo com legenda EN [CC] acompanhando tanto as falas quanto o subtexto.',
    q: [
      { p: 'Legenda [CC]: "[deadpan] Oh, sure. That sounds completely legal." Como o ator falou essa linha?', o: ['Gritando de raiva', 'Com cara séria / tom seco e inexpressivo (ironia seca)', 'Rindo alto'], a: 1, e: '"Deadpan" = entrega séria/inexpressiva para humor ou sarcasmo seco.' },
      { p: 'Narrativa: "His smile never reached his eyes." O sorriso é sincero?', o: ['Sim, alegria pura', 'Não — é um sorriso falso, frio ou calculista', 'Ele fechou os olhos'], a: 1, e: 'Expressão clássica de livros e roteiros indicando sorriso forçado/falso.' }
    ]
  },
  46: {
    w: 46, tier: 'C1', title: 'Leitura Longa sem Fadiga (1.500+ Palavras)', focus: 'skimming · ritmo sustentado · foco em tese e estrutura',
    guide: 'Ler 1 parágrafo é fácil; manter clareza por 1.500–2.500 palavras (um artigo profundo ou capítulo de livro) exige resistência de leitura! Treine esta semana ler do começo ao fim sem abrir tradutor, salvando no máximo 5 palavras ao final.',
    trap: 'Não volte o olho a cada linha! Ler para frente com confiança (aceitando 92–95% de clareza) faz seu cérebro preencher lacunas sozinho.',
    ex: {
      t: ['Sustained reading builds mental stamina, turning dense essays into effortless evening reading.', 'Leitura sustentada constrói fôlego mental, transformando ensaios densos em leitura leve de fim de tarde.'],
      g: ['Longer codex entries reward patient players with clues hidden across multiple chapters.', 'Entradas longas de codex recompensam jogadores pacientes com pistas espalhadas por vários capítulos.'],
      m: ["Stay focused on the big picture — the smaller details will click into place.", 'Mantenha o foco no panorama geral — os detalhes menores vão se encaixar.']
    },
    mission: 'Escolha 1 artigo longo real (1.500+ palavras) sobre games, ciência ou cinema e cole no Leitor Interativo para somar ao contador de palavras lidas!',
    q: [
      { p: 'Qual o melhor hábito para ganhar fôlego em capítulos de livros e artigos longos em inglês?', o: ['Traduzir cada frase para o português mentalmente', 'Ler continuamente para frente tolerando pequenas lacunas e consultar só o que trava o sentido', 'Ler só 2 linhas por dia'], a: 1, e: 'Fluidez de leitura C1 vem de processamento contínuo em inglês, sem tradução palavra por palavra.' },
      { p: 'Frase: "After ten pages, the terminology finally clicked into place." O que aconteceu?', o: ['O livro travou', 'A terminologia finalmente fez sentido / encaixou na mente', 'Ele parou de ler'], a: 1, e: '"Click into place" = encaixar-se, passar a fazer total sentido.' }
    ]
  },
  47: {
    w: 47, tier: 'C1', title: 'Velocidade de Legendas · Desafio 175–185 WPM', focus: 'leitura periférica · chunks de 3–4 palavras · séries rápidas sem pausar',
    guide: 'Hora de quebrar a barreira da velocidade! No cinema e em sitcoms rápidas, duas linhas aparecem e somem em 3 segundos (~175 WPM). Treine olhar para o CENTRO da legenda captando a frase inteira de uma vez em vez de mover o olho palavra por palavra.',
    trap: 'Se perder 1 fala rápida, deixe passar! Pausar a cada 30 segundos treina seu cérebro a depender de pausa; deixar rodar treina recuperação instantânea.',
    ex: {
      t: ['Peripheral reading lets your eyes absorb entire subtitle lines in two fixations rather than eight.', 'A leitura periférica permite que seus olhos absorvam linhas inteiras em duas fixações em vez de oito.'],
      g: ['Fast combat banter during boss fights mirrors movie subtitles — catch the core verb and move!', 'Falas rápidas durante chefes lembram legendas de filme — pegue o verbo principal e siga!'],
      m: ["Wait — did he just say we're out of fuel, or that the gauge is busted? Either way, brace yourself!", 'Espera — ele acabou de dizer que estamos sem combustível ou que o marcador quebrou? De qualquer jeito, prepare-se!']
    },
    mission: 'Bata seu recorde no Treinador de Legendas (tente 175 ou 185 WPM com 100% nas perguntas!) e assista a 1 episódio inteiro SEM PAUSAR.',
    q: [
      { p: 'Legenda rápida: "The sensor is busted — brace yourself!" O que significa?', o: ['O sensor está perfeito', 'O sensor quebrou/pifou — prepare-se para o impacto!', 'Desligue o sensor'], a: 1, e: '"Busted" = quebrado/estragado (informal); "brace yourself" = prepare-se para o impacto/choque.' },
      { p: 'O que acontece se você pausar a cada linha que não pegou 100% num filme?', o: ['Ganha velocidade mais rápido', 'Quebra o ritmo natural e impede o cérebro de aprender a acompanhar velocidade real', 'Melhora o áudio'], a: 1, e: 'A velocidade real só nasce mantendo o vídeo rodando na Passada 1 (e revisando só 1 trecho depois).' }
    ]
  },
  48: {
    w: 48, tier: 'C1', title: 'Sotaques & Variedades Escritas · Inglês Britânico vs. Americano', focus: 'mate · reckon · bloke · knackered · bloody · queue · flat · colour / realise',
    guide: 'Séries britânicas (Sherlock, Black Mirror, Peaky Blinders) e RPGs de fantasia (The Witcher, Baldur\'s Gate, Elden Ring) usam vocabulário britânico com frequência: "reckon" (achar/acreditar), "knackered" (exausto), "queue" (fila), "flat" (apartamento), "rubbish" (bobagem) e "cheers" (obrigado).',
    trap: '"Quid" = libra esterlina (£), "dodgy" = suspeito/duvidoso (igual ao americano "sketchy"), "gutted" = arrasado/muito decepcionado!',
    ex: {
      t: ['British publications spell "colour" and "realise" differently and favour words like "whilst" and "amongst."', 'Publicações britânicas grafam "colour" e "realise" diferente e usam termos como "whilst" e "amongst".'],
      g: ['"I reckon this path is dodgy, mate — better keep your blade drawn."', '"Eu acho que esse caminho é suspeito, parceiro — melhor manter a lâmina sacada."'],
      m: ["I'm absolutely knackered! That queue took ages, and the ending was total rubbish — I'm gutted.", 'Estou absolutamente exausto! Aquela fila levou séculos, e o final foi uma porcaria — estou arrasado.']
    },
    mission: 'Assista a 25 min de uma série ou filme britânico com legenda EN reparando em "reckon", "cheers", "dodgy" e "mate".',
    q: [
      { p: 'Legenda britânica: "I reckon we\'ll make it before the pub closes." O que "reckon" significa?', o: ['Reconhecer', 'Achar / estimar / acreditar ("Eu acho que...")', 'Recusar'], a: 1, e: '"Reckon" é muito usado no Reino Unido e Austrália significando "achar/pensar".' },
      { p: 'Diálogo UK: "He was gutted when his team lost in the last minute." Como ele ficou?', o: ['Super feliz', 'Arrasado / muito decepcionado', 'Com fome'], a: 1, e: '"Gutted" = devastado / extremamente decepcionado.' }
    ]
  },
  49: {
    w: 49, tier: 'C1', title: 'Desafio RPG Pesado sem Tradutor (Nível C1)', focus: 'imersão integral · lore denso · escolhas narrativas complexas',
    guide: 'Mês final de autonomia. Teste sua evolução nos jogos mais densos em texto, política e ironia (Disco Elysium, Baldur\'s Gate 3, Cyberpunk, The Witcher 3, Pentiment) totalmente em inglês, sem tradutor automático.',
    trap: 'Lembre: palavras arcaicas/fantásticas inventadas ("eldritch", "aether", "thane") não precisam ir para o Anki — só salve vocabulário que você quer reconhecer na vida real!',
    ex: {
      t: ['Narrative-driven RPGs offer tens of thousands of words of rich dialogue — a goldmine for C1 readers.', 'RPGs narrativos oferecem dezenas de milhares de palavras de diálogo rico — mina de ouro para leitores C1.'],
      g: ['"Diplomacy is a fragile bargain, Commander. Break faith once, and neither faction will heed your counsel."', '"Diplomacia é um acordo frágil, Comandante. Quebre a confiança uma vez e nenhuma facção dará ouvidos ao seu conselho."'],
      m: ["We're past the point of no return — every alliance we've forged gets tested tonight.", 'Passamos do ponto sem volta — cada aliança que forjamos será testada hoje à noite.']
    },
    mission: 'Faça 2 sessões de 45 min de um jogo rico em texto 100% em inglês, registrando o tempo em Imersão extra (Etapa 05).',
    q: [
      { p: 'Diálogo de RPG: "Heed my warning, or pay the price." O que significa "heed"?', o: ['Ignorar', 'Dar ouvidos / prestar atenção cuidadosa a', 'Esconder'], a: 1, e: '"Heed" = dar atenção/seguir (muito comum em RPGs e literatura!).' },
      { p: 'Frase: "We\'re past the point of no return." Qual a situação?', o: ['Podemos cancelar e voltar fácil', 'Não há mais como voltar atrás', 'Ainda não começamos'], a: 1, e: '"Point of no return" = ponto sem volta.' }
    ]
  },
  50: {
    w: 50, tier: 'C1', title: 'Desafio Cinema Integral · Filme Inteiro com Legenda EN', focus: 'filme completo (90–120 min) · zero legenda em português · compreensão global',
    guide: 'Escolha um filme inédito de ação, ficção científica, suspense ou drama e assista do começo ao fim com áudio em inglês e legendas apenas em inglês, sem pausar para traduzir.',
    trap: 'Depois que os créditos subirem, pergunte a si mesmo: "Eu entendi a trama, as motivações, as viradas e as piadas principais?" Se sim (mesmo perdendo 5% de falas soltas), você ATINGIU fluência funcional em filmes!',
    ex: {
      t: ['Watching an unfamiliar two-hour film purely with English captions proves real-world comprehension.', 'Assistir a um filme inédito de duas horas só com legendas em inglês comprova compreensão no mundo real.'],
      g: ['Long narrative cutscenes now flow seamlessly — no more breaking immersion to translate.', 'Cutscenes narrativas longas agora fluem sem corte — sem quebrar a imersão para traduzir.'],
      m: ["Sit back, dim the lights, and enjoy the ride — you've earned this.", 'Sente-se, diminua as luzes e aproveite o passeio — você conquistou isso.']
    },
    mission: 'Assista a 1 filme inédito completo com legenda EN durante a semana (pode dividir em duas metades, quinta e sábado) e registre sua impressão no diário!',
    q: [
      { p: 'Se você assiste a um filme inédito com legenda EN entendendo 92–95% da história e só perde algumas gírias obscuras, qual seu estágio?', o: ['Ainda iniciante A1', 'Fluência funcional de compreensão (B2 alto / C1) — objetivo cumprido!', 'Precisa recomeçar do zero'], a: 1, e: 'Até nativos perdem termos regionais ou falas murmuradas; 92–95%+ de clareza em tempo real é fluência real!' },
      { p: 'Legenda: "Everything is coming together — enjoy the ride!" O que "coming together" significa?', o: ['Se desmontando', 'Se encaixando / dando certo e tomando forma', 'Voltando atrás'], a: 1, e: '"Come together" = se encaixar, formar um todo coerente.' }
    ]
  },
  51: {
    w: 51, tier: 'C1', title: 'Jornalismo, Essays & Documentação C1', focus: 'textos autênticos C1 · argumentos complexos · síntese de leitura',
    guide: 'Penúltima semana! Teste seu nível de leitura nos textos mais desafiadores da internet real: reportagens investigativas, ensaios culturais, documentação técnica de software ou um capítulo de livro não adaptado em inglês.',
    trap: 'Compare como você lia em janeiro (texto A1/A2 de ~150 palavras) com o que lê agora sem esforço. O ganho de vocabulário composto ao longo do ano é silencioso até você olhar para trás.',
    ex: {
      t: ['Though daunting at first, sustained daily input compounds into effortless comprehension over twelve months.', 'Embora assustador no início, o contato diário sustentado se acumula em compreensão sem esforço ao longo de doze meses.'],
      g: ['Endgame content unlocked: you can now read wikis, guides, devlogs, and discussions straight from the source.', 'Conteúdo endgame liberado: agora você lê wikis, guias, devlogs e discussões direto da fonte.'],
      m: ["Turns out consistency beats intensity every single time.", 'No fim das contas, constância vence intensidade todas as vezes.']
    },
    mission: 'Leia 1 ensaio ou artigo C1 real (British Council C1, Ars Technica ou livro de seu interesse) no Leitor Interativo.',
    q: [
      { p: 'Texto: "The task looked daunting at first, yet proved surprisingly manageable." O que "daunting" significa?', o: ['Fácil demais', 'Intimidador / assustador pelo tamanho do desafio', 'Divertido'], a: 1, e: '"Daunting" = intimidador, que dá frio na barriga no começo.' },
      { p: 'Frase: "Small daily habits compound over a year." O que "compound" significa aqui?', o: ['Desaparecem', 'Se acumulam / multiplicam efeito ao longo do tempo', 'Ficam mais lentos'], a: 1, e: '"Compound" (como juros compostos!) = acumular e amplificar resultados.' }
    ]
  },
  52: {
    w: 52, tier: 'C1', title: 'Check-up Final 2027 & Horizonte Livre 2028', focus: 'balanço anual · celebração · manutenção vitalícia por lazer',
    guide: 'Conclusão da jornada de 2027. Faça o Check-up Final em 31/12, revise seu mapa de constância, suas horas totais, seu recorde de WPM e quantas palavras domina no Anki. A partir daqui, o inglês se mantém naturalmente pelo seu lazer diário.',
    trap: 'Para manter o nível (e continuar evoluindo) em 2028 sem esforço, mantenha jogos em inglês, filmes com legenda em inglês e revisões curtas no Anki sempre que encontrar expressões novas.',
    ex: {
      t: ['Most tasks are behind you; however, fluency thrives whenever you keep reading for pure curiosity.', 'A maior parte das tarefas ficou para trás; porém, a fluência cresce sempre que você continua lendo por curiosidade.'],
      g: ['New Game+ Unlocked: English is no longer a barrier — it is your native playground for every world ahead.', 'New Game+ desbloqueado: o inglês não é mais barreira — é seu território livre para todos os mundos à frente.'],
      m: ["Look how far you've come in one year — honestly, that's nothing short of remarkable.", 'Olha o quão longe você chegou em um ano — sinceramente, isso é nada menos que extraordinário.']
    },
    mission: 'Faça o Check-up Final em 31/12 na aba Evolução e compare seus números de janeiro com os de dezembro.',
    q: [
      { p: 'Fechando o ciclo de 01/01: "Most milestones are complete; however, one final check-up remains." Acabou tudo?', o: ['Sim, não falta nada', 'Não — a maioria terminou, porém ainda resta um último check-up', 'Nada começou'], a: 1, e: '"Most" + "however" + "remains": você domina cada nuance!' },
      { p: 'Expressão C1 final: "Your progress this year is nothing short of remarkable." O que significa "nothing short of"?', o: ['Nada próximo de', 'Nada menos que / verdadeiramente extraordinário', 'Muito curto'], a: 1, e: '"Nothing short of + adjetivo" = nada menos do que (super elogio enfático!).' }
    ]
  }
});

// =============================================================================
// GERADOR EXATO DO CALENDÁRIO 2027 (313 SESSÕES · SEGUNDA A SÁBADO)
// =============================================================================
const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const EXAM_DATES = new Set(MONTHS.map((m) => m.exam));

export function buildSessions2027(): StudySession[] {
  const list: StudySession[] = [];
  const start = new Date(2027, 0, 1, 12, 0, 0);
  const end = new Date(2027, 11, 31, 12, 0, 0);
  const firstMonday = new Date(2027, 0, 4, 12, 0, 0);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dow = d.getDay();
    if (dow === 0) continue; // Domingo livre
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const id = `${y}-${pad(m)}-${pad(day)}`;

    let week = 0;
    if (d >= firstMonday) {
      const diffDays = Math.floor((d.getTime() - firstMonday.getTime()) / 86400000);
      week = Math.min(52, Math.floor(diffDays / 7) + 1);
    }

    const mo = MONTHS[m - 1];
    const isExam = EXAM_DATES.has(id);
    const weekCur = WEEKS[week] || WEEKS[0];
    const primarySkill = getSkillsForWeek(week)[0];
    let kind: StudySession['kind'] = 'text';
    let label = 'Leitura Guiada';
    let dailyStageRole: DailyStageRole = 'Introdução';
    let dailyObjective = '';
    let completionCriteria = '';

    if (id === '2027-01-01') {
      kind = 'text';
      label = 'Ponto de Partida';
      dailyStageRole = 'Calibragem';
      dailyObjective = 'Realizar diagnóstico inicial, calibrar o ritmo (60m/25m) e testar o Leitor + Anki pela primeira vez.';
      completionCriteria = 'Diagnóstico salvo + primeira leitura A1 + 10 cartões iniciais no Anki.';
    } else if (id === '2027-01-02') {
      kind = 'game';
      label = 'Radar de Jogos e WPM';
      dailyStageRole = 'Calibragem';
      dailyObjective = 'Aplicar o Radar dos 5 Detalhes em uma missão e medir sua velocidade confortável inicial de legendas.';
      completionCriteria = 'Revisão Anki concluída + 1 cenário de jogo + 1 cena A1 testada.';
    } else if (isExam) {
      kind = 'exam';
      label = `Check-up · ${mo.name}`;
      dailyStageRole = 'Avaliação Mensal';
      dailyObjective = `Concluir a avaliação reservada de 4 áreas do Mês ${m} (${mo.level}) e registrar evolução real sem tradutor.`;
      completionCriteria = `Prova mensal ${m} finalizada (questões inéditas) e lacunas mapeadas.`;
    } else if (dow === 1) {
      kind = 'text';
      label = 'Leitura Guiada';
      dailyStageRole = 'Introdução';
      dailyObjective = `Introduzir "${weekCur.title}" e reconhecer a estrutura em leitura guiada (${weekCur.tier}).`;
      completionCriteria = 'Aula lida + exercícios de introdução + 1 texto graduado.';
    } else if (dow === 2) {
      kind = 'gram';
      label = 'Raio-X no Leitor';
      dailyStageRole = 'Reconhecimento';
      dailyObjective = `Identificar padrões de "${weekCur.focus.split('·')[0].trim()}" em frases reais e distinguir armadilhas.`;
      completionCriteria = 'Fila Anki + reconhecimento contextual + 3 estruturas mineradas.';
    } else if (dow === 3) {
      kind = 'game';
      label = 'Imersão em Jogos';
      dailyStageRole = 'Aplicação contextual';
      dailyObjective = `Aplicar "${weekCur.title}" em missões, itens, habilidades e diálogos do Laboratório de Jogos ou RPG.`;
      completionCriteria = 'Cenário de jogo resolvido + vocabulário útil enviado ao Anki.';
    } else if (dow === 4) {
      kind = 'movie';
      label = 'Filmes e Legendas';
      dailyStageRole = 'Compreensão prática';
      dailyObjective = `Treinar compreensão de diálogos e legendas em 3 passadas aplicando o foco da Semana ${week}.`;
      completionCriteria = '1 cena em 3 passadas (compreensão >= 75%) ou 25m de série com legenda EN.';
    } else if (dow === 5) {
      kind = 'free';
      label = 'Leitura Extensiva';
      dailyStageRole = 'Transferência inédita';
      dailyObjective = `Transferir o aprendizado da Semana ${week} para texto inédito em fluxo contínuo (Regra dos 3x).`;
      completionCriteria = 'Leitura contínua concluída + perguntas de compreensão respondidas.';
    } else {
      kind = 'free';
      label = 'Revisão e Prática Livre';
      dailyStageRole = 'Consolidação';
      dailyObjective = `Consolidar os pontos da Semana ${week}, zerar o Caderno de Erros e curtir imersão livre antes do domingo.`;
      completionCriteria = 'Fila FSRS zerada + revisão dos erros da semana concluída.';
    }

    list.push({
      id, y, m, day, dow,
      dowName: DAY_NAMES[dow],
      week,
      phase: mo.phase,
      level: mo.level,
      monthName: mo.name,
      isExam, kind, label,
      dailyStageRole,
      dailyObjective,
      primarySkillId: primarySkill?.id,
      completionCriteria
    });
  }
  return list;
}

export const SESSIONS = buildSessions2027();
export const SESSION_BY_ID: Record<string, StudySession> = Object.fromEntries(SESSIONS.map((s) => [s.id, s]));

export interface SessionStep {
  min: number;
  title: string;
  desc: string;
  link?: string;
  linkText?: string;
  actionTab?: 'anki' | 'reader' | 'subtitles' | 'progress';
  actionText?: string;
}

export function getReadingLink(level: string): string {
  if (level.includes('C1')) return LINKS.readC1;
  if (level.includes('B2')) return LINKS.readB2;
  if (level.includes('B1')) return LINKS.readB1;
  if (level.startsWith('A1')) return LINKS.readA1;
  return LINKS.readA2;
}

export function getStepsForSession(s: StudySession, pace: '60' | '25'): SessionStep[] {
  const w = WEEKS[s.week];
  const express = pace === '25';
  const readUrl = getReadingLink(s.level);

  if (s.id === '2027-01-01') {
    return express
      ? [
          { min: 10, title: 'Primeira leitura no Leitor (A1)', desc: 'Leia o texto A1 "My Evening Routine and PC Games", clique em 2 palavras novas e salve no Anki.', actionTab: 'reader', actionText: 'Abrir Leitor' },
          { min: 10, title: 'Estreia no Anki (10 cartões)', desc: 'Faça sua primeira meta diária no baralho Diagnóstico & Armadilhas.', actionTab: 'anki', actionText: 'Abrir Anki' },
          { min: 5, title: 'Testar cena A1 em Legendas (95 WPM)', desc: 'Assista à cena "First Day at the Shop" com tradução simultânea.', actionTab: 'subtitles', actionText: 'Abrir Legendas' }
        ]
      : [
          { min: 15, title: 'Leitura de calibragem (A1 ou A2)', desc: 'Comece pelo texto A1 no Leitor ou teste "A message to a new friend" (A2) sem tradutor para medir seu ponto de partida.', actionTab: 'reader', actionText: 'Abrir Leitor A1', link: 'https://learnenglish.britishcouncil.org/skills/reading/a2-reading/message-new-friend', linkText: 'Testar texto A2' },
          { min: 15, title: 'Estreia no Anki (meta de 10 novos)', desc: 'Estude os primeiros cartões de Diagnóstico & Armadilhas usando Espaço e as teclas 1 a 4.', actionTab: 'anki', actionText: 'Abrir Anki' },
          { min: 20, title: 'Primeira sessão com legendas em inglês', desc: 'Rode 2 cenas A1 na guia Legendas (95–100 WPM) ou assista a 15 min de série leve usando Language Reactor.', actionTab: 'subtitles', actionText: 'Abrir Legendas', link: LINKS.lr, linkText: 'Language Reactor' },
          { min: 10, title: 'Escolher seu primeiro jogo em inglês', desc: 'Escolha um jogo com diálogo pausável (RPG ou indie) para começar amanhã.' }
        ];
  }

  if (s.id === '2027-01-02') {
    return express
      ? [
          { min: 10, title: 'Revisão diária no Anki', desc: 'Conclua as revisões do dia na aba Anki.', actionTab: 'anki', actionText: 'Abrir Anki' },
          { min: 15, title: 'Radar dos 5 Detalhes em jogo', desc: 'Em uma missão ou guia em inglês, identifique: Ação, Alvo, Quantidade, Condição e Exceção.' }
        ]
      : [
          { min: 12, title: 'Revisão diária no Anki', desc: 'Conclua os cartões vencidos e avance no baralho Jogos, RPG & Interfaces.', actionTab: 'anki', actionText: 'Abrir Anki' },
          { min: 28, title: 'Primeira missão em inglês (Radar dos 5 Detalhes)', desc: 'Jogue em inglês ou leia um guia aplicando o radar: Ação, Alvo, Quantidade, Prazo/Condição e Exceção.' },
          { min: 20, title: 'Leitura prática no Leitor Interativo', desc: 'Leia "Beginner Guide: Surviving Your First Night" (A2) e salve 3 termos novos para o Anki.', actionTab: 'reader', actionText: 'Abrir Leitor' }
        ];
  }

  if (s.isExam) {
    return express
      ? [
          { min: 12, title: `Leitura inédita (${s.level}) sem dicionário`, desc: 'Leia um texto inédito com perguntas e calcule seu percentual de acertos.', link: readUrl, linkText: `Leitura ${s.level}` },
          { min: 8, title: 'Checagem rápida: jogo e legenda', desc: 'Verifique 5 detalhes de uma missão e rode uma cena nova em Legendas sem tradução.', actionTab: 'subtitles', actionText: 'Abrir Legendas' },
          { min: 5, title: 'Registrar notas do mês', desc: 'Preencha os 4 indicadores na guia Evolução.', actionTab: 'progress', actionText: 'Abrir Evolução' }
        ]
      : [
          { min: 20, title: `Leitura de texto (${s.level}) — nota em %`, desc: 'Faça uma leitura inédita sem dicionário. Calcule acertos divididos pelo total × 100.', link: readUrl, linkText: `Texto inédito ${s.level}` },
          { min: 15, title: 'Precisão em jogo — nota de 0 a 5', desc: 'Leia uma missão, habilidade ou aviso novo em inglês. Dê 1 ponto por detalhe correto (ação, alvo, quantidade, condição, exceção).' },
          { min: 15, title: 'Velocidade de legendas — nota de 0 a 5', desc: 'Assista a 5 min de cena inédita com legenda em inglês no ritmo normal ou faça um teste em Legendas.', actionTab: 'subtitles', actionText: 'Testar Legendas' },
          { min: 10, title: 'Gramática do mês (/5) e registro', desc: 'Avalie seu domínio dos temas do mês e lance as 4 notas na guia Evolução.', actionTab: 'progress', actionText: 'Abrir Evolução' }
        ];
  }

  // Sem redundância com Passo 01 (Mini-Aula) nem Passo 03 (Quiz) — 3 blocos diretos!
  const tAnki = express ? 8 : 12;
  const tMain = express ? 12 : 36;
  const tMine = express ? 5 : 12;

  if (s.dow === 1) {
    return [
      { min: tAnki, title: 'Anki — meta diária (FSRS)', desc: 'Conclua as revisões vencidas e os cartões novos do dia.', actionTab: 'anki', actionText: 'Abrir Anki' },
      { min: tMain, title: `Leitura guiada inédita (${s.level})`, desc: 'Leia um texto completo sem dicionário na primeira passada e faça as questões. Pode colar o texto no Leitor.', link: readUrl, linkText: `Textos ${s.level}`, actionTab: 'reader', actionText: 'Abrir Leitor' },
      { min: tMine, title: 'Minerar 3 a 5 expressões reais', desc: 'Clique nas palavras que travaram a leitura e salve-as com a frase de contexto no Anki.' }
    ];
  }

  if (s.dow === 2) {
    return [
      { min: tAnki, title: 'Anki — manutenção diária', desc: 'Revise a fila do dia focando em reconhecimento rápido na frase.', actionTab: 'anki', actionText: 'Abrir Anki' },
      { min: tMain, title: `Raio-X no Leitor (${w.tier})`, desc: `Abra um texto no Leitor (ou cole uma wiki/artigo) e identifique exemplos de: ${w.focus.split('·').slice(0, 3).join(' · ')}.`, actionTab: 'reader', actionText: 'Abrir Leitor', link: s.phase === 1 ? LINKS.gramA : LINKS.gramB, linkText: 'Referência gramatical' },
      { min: tMine, title: 'Salvar 3 frases desafiadoras', desc: 'Envie para o Anki as 3 estruturas mais úteis que encontrou na leitura de hoje.' }
    ];
  }

  if (s.dow === 3) {
    return [
      { min: tAnki, title: 'Anki — baralho Jogos, RPG & Interfaces', desc: 'Conclua as revisões vencidas e avance no vocabulário gamer.', actionTab: 'anki', actionText: 'Abrir Anki' },
      { min: tMain, title: 'Imersão em jogos em inglês', desc: `${w.mission} Aplique o Radar dos 5 Detalhes (Ação, Alvo, Quantidade, Condição e Exceção).` },
      { min: tMine, title: 'Registrar 3 termos do jogo', desc: 'Salve 3 palavras ou expressões de itens, menus ou diálogos no Anki.' }
    ];
  }

  if (s.dow === 4) {
    return [
      { min: tAnki, title: 'Anki — baralho Filmes & Legendas EN', desc: 'Revise os cartões com áudio ligado para associar escrita e som.', actionTab: 'anki', actionText: 'Abrir Anki' },
      { min: tMain, title: 'Treino de legendas + filme ou série em inglês', desc: 'Aqueça com 1 cena na guia Legendas (com tradução oculta na segunda passada) e assista a 25 min de série ou filme com legenda em inglês.', actionTab: 'subtitles', actionText: 'Abrir Legendas', link: LINKS.lr, linkText: 'Language Reactor' },
      { min: tMine, title: 'Minerar 1 cena curta (2–3 min)', desc: 'Volte em um trecho marcante ou importe um arquivo .srt no Leitor e salve 3 falas reais no Anki.' }
    ];
  }

  if (s.dow === 5) {
    return [
      { min: tAnki, title: 'Anki — consolidação da semana', desc: 'Revise as expressões mineradas de segunda a quinta.', actionTab: 'anki', actionText: 'Abrir Anki' },
      { min: tMain, title: `Leitura extensiva por prazer (${s.level})`, desc: 'Leia contos, artigos, fóruns de jogos ou capítulos em fluxo contínuo. Só consulte palavras que travem o sentido ou se repitam 3 vezes.', link: s.phase >= 3 ? LINKS.arstechnica : LINKS.stories, linkText: s.phase >= 3 ? 'Ars Technica' : 'Contos Story Zone', actionTab: 'reader', actionText: 'Abrir Leitor' },
      { min: tMine, title: 'Registrar palavras lidas', desc: 'Some a leitura no Leitor e salve apenas 2 ou 3 expressões realmente úteis.' }
    ];
  }

  return [
    { min: tAnki, title: 'Anki — limpeza semanal', desc: 'Zere a fila de revisões e confira sua previsão para os próximos 7 dias.', actionTab: 'anki', actionText: 'Abrir Anki' },
    { min: tMain, title: 'Prática livre: jogo ou episódio em inglês', desc: 'Escolha jogar em inglês, assistir a um episódio com legenda em inglês ou recuperar alguma sessão leve da semana.', actionTab: 'subtitles', actionText: 'Treinar Legendas' },
    { min: tMine, title: 'Fechamento leve da semana', desc: 'Anote em uma linha o que ficou mais claro esta semana. Domingo é livre.' }
  ];
}
