export type RefCategory = 'Falsos Amigos' | 'Conectores' | 'Contrações' | 'Modais e Prazos';

export interface QuickRefEntry {
  category: RefCategory;
  en: string;
  pt: string;
  example: string;
  note: string;
}

export const QUICK_REF_ENTRIES: QuickRefEntry[] = [
  // FALSOS AMIGOS
  { category: 'Falsos Amigos', en: 'actually', pt: 'na verdade', example: "He's actually a spy.", note: 'Não é "atualmente" (currently).' },
  { category: 'Falsos Amigos', en: 'pretend', pt: 'fingir', example: "Stop pretending you didn't hear.", note: 'Não é "pretender" (intend).' },
  { category: 'Falsos Amigos', en: 'eventually', pt: 'com o tempo / por fim', example: 'You will eventually beat the boss.', note: 'Não é "eventualmente" (occasionally).' },
  { category: 'Falsos Amigos', en: 'comprehensive', pt: 'abrangente / completo', example: 'A comprehensive wiki guide.', note: 'Não é "compreensivo" (understanding).' },
  { category: 'Falsos Amigos', en: 'sensible', pt: 'sensato / razoável', example: 'That is a sensible plan.', note: 'Sensível = sensitive.' },
  { category: 'Falsos Amigos', en: 'sympathetic', pt: 'empático / solidário', example: 'She was sympathetic to our loss.', note: 'Simpático = friendly / nice.' },
  { category: 'Falsos Amigos', en: 'resume', pt: 'retomar / continuar', example: 'Press Start to resume game.', note: 'Resumo = summary.' },
  { category: 'Falsos Amigos', en: 'assume', pt: 'presumir / supor', example: 'Never assume the door is locked.', note: 'Assumir responsabilidade = take on.' },
  { category: 'Falsos Amigos', en: 'realize', pt: 'perceber / dar-se conta', example: "I didn't realize it was late.", note: 'Realizar (executar) = accomplish / carry out.' },
  { category: 'Falsos Amigos', en: 'support', pt: 'apoiar / dar suporte', example: 'This engine supports 120 FPS.', note: 'Suportar (aguentar) = stand / put up with.' },
  { category: 'Falsos Amigos', en: 'novel', pt: 'romance (livro) / inovador', example: 'A novel combat mechanic.', note: 'Novela de TV = soap opera.' },
  { category: 'Falsos Amigos', en: 'fabric', pt: 'tecido / estrutura', example: 'The fabric of reality.', note: 'Fábrica = factory.' },

  // CONECTORES DE LEITURA (A2 -> C1)
  { category: 'Conectores', en: 'however / yet', pt: 'porém / contudo', example: 'Short game, yet deeply memorable.', note: 'Sinaliza virada de direção da frase.' },
  { category: 'Conectores', en: 'although / though / albeit', pt: 'embora / ainda que', example: 'Hard fight. Fun, though!', note: '"Though" no fim da fala equivale a "mas / apesar disso".' },
  { category: 'Conectores', en: 'despite / in spite of', pt: 'apesar de', example: 'Despite the bugs, it won awards.', note: 'Sempre seguido de substantivo ou verbo-ing.' },
  { category: 'Conectores', en: 'whereas', pt: 'ao passo que / enquanto', example: 'Mode A favors speed, whereas Mode B favors detail.', note: 'Contraste direto entre dois lados.' },
  { category: 'Conectores', en: 'unless', pt: 'a menos que / se não', example: "The door stays locked unless you pull the lever.", note: 'Substitua mentalmente por "se não".' },
  { category: 'Conectores', en: 'otherwise', pt: 'caso contrário / senão', example: 'Save now; otherwise progress is lost.', note: 'Introduz a consequência negativa.' },
  { category: 'Conectores', en: 'nonetheless / nevertheless', pt: 'mesmo assim / ainda assim', example: 'The path is risky; nonetheless, we go.', note: 'Conector muito comum em artigos B2/C1.' },
  { category: 'Conectores', en: 'therefore / thus / thereby', pt: 'portanto / com isso', example: 'It compresses files, thereby saving 10 GB.', note: '"Thereby + -ing" liga ação ao resultado.' },
  { category: 'Conectores', en: 'rather than', pt: 'em vez de', example: 'Dodge rather than block heavy hits.', note: '"Rather + adjetivo" sozinho = bastante.' },
  { category: 'Conectores', en: 'the former / the latter', pt: 'o primeiro / o segundo', example: 'SSD vs HDD: the latter is slower.', note: '"The latter" sempre aponta para o último citado.' },
  { category: 'Conectores', en: 'whether', pt: 'se (diante de opções)', example: "Not sure whether it works.", note: 'Não confundir com weather (clima).' },
  { category: 'Conectores', en: 'as (4 usos)', pt: 'enquanto / já que / conforme / tão', example: 'As it was dark, we lit a torch.', note: 'O contexto define qual dos 4 sentidos vale.' },

  // CONTRAÇÕES DE LEGENDAS
  { category: 'Contrações', en: 'gonna / wanna / gotta', pt: 'vai / quer / tem que', example: "You're gonna wanna see this.", note: 'going to / want to / (have) got to.' },
  { category: 'Contrações', en: "won't", pt: 'não vai / recusa-se', example: "He won't open the gate.", note: 'will not — nunca confundir com want (querer).' },
  { category: 'Contrações', en: "should've / could've / would've", pt: 'deveria ter / poderia ter / teria', example: "We should've saved earlier!", note: 'Sempre refere-se ao passado.' },
  { category: 'Contrações', en: "'d + base vs. 'd + particípio", pt: 'would (iria) vs. had (tinha)', example: "I'd go if I'd known.", note: "Antes de verbo base = would; antes de particípio = had." },
  { category: 'Contrações', en: "'s + particípio", pt: 'has (Present Perfect)', example: "He's already taken the train.", note: "Não é 'He is', e sim 'He has'." },
  { category: 'Contrações', en: "dunno / kinda / sorta", pt: 'sei lá / meio que', example: 'I dunno, it looks kinda sketchy.', note: "don't know / kind of / sort of." },
  { category: 'Contrações', en: "ain't", pt: 'não é / não está / não tem', example: "I ain't going back in there.", note: 'Negação informal muito comum em filmes.' },
  { category: 'Contrações', en: 'how come...?', pt: 'por que / como assim...?', example: 'How come nobody called?', note: 'Nada a ver com o verbo vir.' },

  // MODAIS, PRAZOS E QUANTIDADES
  { category: 'Modais e Prazos', en: "mustn't vs. don't have to", pt: 'proibido vs. opcional', example: "You don't have to fight, but mustn't trigger alarms.", note: '"Don\'t have to" nunca significa proibido.' },
  { category: 'Modais e Prazos', en: 'by vs. until', pt: 'prazo limite vs. duração contínua', example: 'Stay until noon; deliver by 3 PM.', note: '"By" = até no máximo; "until" = sem parar até.' },
  { category: 'Modais e Prazos', en: 'few vs. a few / little vs. a little', pt: 'quase nenhum vs. alguns', example: 'Few survived, though a few escaped.', note: 'Sem o "a" tem sentido negativo/insuficiente.' },
  { category: 'Modais e Prazos', en: 'used to vs. be used to', pt: 'costumava vs. estar acostumado', example: "I used to pause, now I'm used to fast lines.", note: '"Used to" = passado encerrado; "be used to" = presente.' },
  { category: 'Modais e Prazos', en: 'reduced by vs. reduced to', pt: 'variação vs. valor final', example: 'Reduced from 100 by 20 = 80.', note: '"By" = quanto mudou; "to" = onde parou.' },
  { category: 'Modais e Prazos', en: 'had better (\'d better)', pt: 'é melhor (aviso sério)', example: "You'd better run before dusk.", note: 'Carrega alerta de consequência.' },
  { category: 'Modais e Prazos', en: 'would rather (\'d rather)', pt: 'preferiria / prefiro', example: "I'd rather play stealth.", note: 'Expressa preferência direta.' },
  { category: 'Modais e Prazos', en: "must've vs. can't have", pt: 'só pode ter vs. impossível ter', example: "He can't have stolen it.", note: 'Especulação lógica sobre o passado.' }
];
