import type { CefrLevel } from '../types';
import { WEEKS } from './curriculum';
import { getSkillsForWeek } from './skills';
import { Q1_DEEP_LESSONS } from './lessons/q1DeepLessons';
import { Q2Q4_DEEP_LESSONS } from './lessons/q2q4DeepLessons';
import { Q2Q4_REMAINING_PART1 } from './lessons/q2q4RemainingPart1';
import { Q2Q4_REMAINING_PART2 } from './lessons/q2q4RemainingPart2';

export interface DeepLessonUnit {
  week: number;
  level: CefrLevel;
  title: string;
  skillIds: string[];
  whatYouWillLearn: string;
  whyItMatters: string;
  explanationPt: string;
  grammarStructure: string;
  forms?: {
    affirmative: string;
    negative: string;
    interrogative: string;
  };
  highlightedSentence: {
    sentence: string;
    parts: { token: string; meaning: string }[];
  };
  examples: {
    simple: [string, string];
    intermediate: [string, string];
    game: [string, string];
    movie: [string, string];
    tech: [string, string];
  };
  comparisonNote: string;
  commonBrazilianErrors: string[];
  visualSummary: string[];
  reviewScheduleNote: string;
}

const HAND_AUTHORED_DEEP: Record<number, Partial<DeepLessonUnit>> = {
  0: {
    whatYouWillLearn: 'Como funciona o método receptivo de 2027, o Radar dos 5 Detalhes (ação, alvo, quantidade, condição e exceção) e a calibração inicial.',
    whyItMatters: 'Quem tenta aprender leitura usando método de conversação perde meses em exercícios irrelevantes. Aqui cada minuto vai direto para interpretar jogos, legendas e documentação técnica.',
    grammarStructure: '[Sujeito] + [Verbo Principal] + [Detalhe/Quantidade] + [Motivo: because / Objetivo: to + verbo]',
    highlightedSentence: {
      sentence: 'I replaced my monitor because it flickered, to read technical docs comfortably.',
      parts: [
        { token: 'I replaced my monitor', meaning: 'ação principal no passado' },
        { token: 'because it flickered', meaning: 'motivo (por que trocou)' },
        { token: 'to read technical docs', meaning: 'finalidade (para que trocou)' }
      ]
    },
    examples: {
      simple: ['I read English articles every evening.', 'Eu leio artigos em inglês toda noite.'],
      intermediate: ['Most beginners pause on every word, though scanning the whole sentence works better.', 'A maioria dos iniciantes pausa em cada palavra, embora ler a frase toda funcione melhor.'],
      game: ['Collect 5 herbs before sunset to unlock the healing potion.', 'Colete 5 ervas antes do pôr do sol para desbloquear a poção de cura.'],
      movie: ['I usually watch series with English subtitles, though I still miss fast jokes.', 'Geralmente assisto a séries com legendas em inglês, embora ainda perca piadas rápidas.'],
      tech: ['Read the changelog before upgrading to avoid breaking dependencies.', 'Leia o changelog antes de atualizar para evitar quebrar dependências.']
    },
    comparisonNote: 'Diferença central do Dia 1: "most" (maioria) ≠ "all" (todos); "usually" (geralmente) ≠ "always" (sempre); "because" (motivo) ≠ "to + verbo" (objetivo).',
    commonBrazilianErrors: [
      'Traduzir "usually" como "sempre" ou "most" como "todos".',
      'Pausar o jogo ou série a cada palavra desconhecida em vez de terminar a frase primeiro.',
      'Confundir "because" (causa) com "to + verbo" (finalidade).'
    ],
    visualSummary: [
      'Radar dos 5 Detalhes: Ação · Alvo · Quantidade · Condição/Prazo · Exceção',
      'Regra 80/20: consulte só o que travar o sentido ou repetir 3 vezes',
      'Domingo livre: descanso programado sem perder sua sequência'
    ]
  },
  1: {
    whatYouWillLearn: 'Pronomes obrigatórios, verbo To Be, contrações (it\'s / they\'re) e o Presente Simples (-s) usado em 90% das descrições de itens e documentação.',
    whyItMatters: 'Em RPGs e manuais técnicos, efeitos permanentes e propriedades de software quase sempre aparecem no Simple Present com he/she/it + -s.',
    grammarStructure: '[I/You/We/They + verbo] · [He/She/It + verbo-s] · [Sujeito + am/is/are + estado]',
    forms: {
      affirmative: 'This ring restores mana and boosts speed.',
      negative: "This ring doesn't restore health. / It isn't heavy.",
      interrogative: 'Does this ring stack with armor? / Is it rare?'
    },
    highlightedSentence: {
      sentence: "This amulet grants fire resistance, and its passive effect isn't lost on death.",
      parts: [
        { token: 'grants', meaning: 'verbo no presente com -s (efeito fixo do amuleto)' },
        { token: 'its', meaning: 'posse sem apóstrofo ("o efeito dele")' },
        { token: "isn't lost", meaning: 'negação de estado ("não é perdido")' }
      ]
    },
    examples: {
      simple: ["It's cold outside, and the door is open.", 'Está frio lá fora, e a porta está aberta.'],
      intermediate: ['The compiler checks types before it builds the bundle.', 'O compilador verifica tipos antes de gerar o pacote.'],
      game: ['This amulet grants fire resistance and reduces poison duration by 50%.', 'Este amuleto concede resistência a fogo e reduz a duração de veneno em 50%.'],
      movie: ["They're already inside — it's too late to turn back now.", 'Eles já estão lá dentro — é tarde demais para voltar agora.'],
      tech: ['This function accepts a string and returns a parsed object.', 'Esta função aceita uma string e retorna um objeto analisado.']
    },
    comparisonNote: "It's (= it is / it has) vs. Its (dele/dela) · They're (= they are) vs. Their (deles) vs. There (lá / há).",
    commonBrazilianErrors: [
      'Achar que o "-s" no final do verbo ("grants", "runs", "returns") significa plural.',
      'Confundir "its" (posse) com "it\'s" (é/está).',
      'Estranhar o "it" obrigatório sem tradução em "It rains" ou "It takes ten minutes".'
    ],
    visualSummary: [
      'He / She / It → verbo recebe -s (efeito permanente ou rotina)',
      "It's = it is · Its = dele/dela",
      "They're = they are · Their = deles · There = lá"
    ]
  },
  2: {
    whatYouWillLearn: 'Como ler negações (don\'t/doesn\'t), perguntas diretas e a escala completa de frequência (de always a never, incluindo hardly ever e seldom).',
    whyItMatters: 'Uma única negação despercebida ("doesn\'t disable", "hardly ever") inverte totalmente avisos de jogos, patch notes e falas de filmes.',
    grammarStructure: "[Sujeito + don't/doesn't + verbo base] · [Do/Does + sujeito + verbo base?] · [Sujeito + frequência + verbo]",
    forms: {
      affirmative: 'Rare chests usually spawn near water.',
      negative: "This mod doesn't disable achievements.",
      interrogative: 'Do you usually play with subtitles?'
    },
    highlightedSentence: {
      sentence: "Enabling this mod doesn't wipe saves, though rare bosses hardly ever spawn early.",
      parts: [
        { token: "doesn't wipe", meaning: 'negação no presente ("não apaga")' },
        { token: 'though', meaning: 'contraste ("embora")' },
        { token: 'hardly ever', meaning: 'frequência negativa sem "not" ("quase nunca")' }
      ]
    },
    examples: {
      simple: ["I don't drink coffee at night.", 'Eu não tomo café à noite.'],
      intermediate: ['Does the API rate limit apply to cached requests?', 'O limite de requisições da API se aplica a chamadas em cache?'],
      game: ['Rare chests seldom spawn in the first biome, but merchants usually sell keys.', 'Baús raros quase nunca surgem no primeiro bioma, mas mercadores geralmente vendem chaves.'],
      movie: ["Wait — you don't know who he is? We hardly ever miss his shows!", 'Espera — você não sabe quem ele é? Quase nunca perdemos os shows dele!'],
      tech: ["Restarting the worker doesn't clear persistent storage.", 'Reiniciar o worker não limpa o armazenamento persistente.']
    },
    comparisonNote: 'Escala real: always (100%) > usually (~80%) > often (~65%) > sometimes (~40%) > rarely / seldom / hardly ever (~5%) > never (0%).',
    commonBrazilianErrors: [
      'Tentar traduzir o auxiliar "do/does" como "fazer" em perguntas e negativas.',
      'Ler "hardly ever" como "com dificuldade" em vez de "quase nunca".',
      'Confundir "usually" com "sempre".'
    ],
    visualSummary: [
      'Do / Does no início apenas sinalizam pergunta — pule para o verbo principal',
      'Hardly ever / Seldom = quase nunca (sentido negativo sem "not")',
      'Don\'t / Doesn\'t negam o verbo imediatamente seguinte'
    ]
  },
  3: {
    whatYouWillLearn: 'Os 3 papéis reais da terminação -ING na leitura: ação acontecendo agora, plano futuro próximo e substantivo/infinitivo no início da frase.',
    whyItMatters: 'Brasileiros costumam traduzir todo "-ing" como "-ando/-endo/-indo", o que deixa frases técnicas e tutoriais truncados.',
    grammarStructure: '[be + verbo-ing (agora / plano)] · [Verbo-ing + verbo principal (ação como sujeito)]',
    forms: {
      affirmative: 'The boss is charging a fire attack right now.',
      negative: "We aren't leaving until the storm stops.",
      interrogative: 'Is the server currently running maintenance?'
    },
    highlightedSentence: {
      sentence: 'Warning: reinforcements are arriving now, and skipping cover is risking defeat.',
      parts: [
        { token: 'are arriving', meaning: 'ação em andamento neste instante ("estão chegando")' },
        { token: 'skipping cover', meaning: '-ing como sujeito/infinitivo ("pular/ignorar cobertura")' }
      ]
    },
    examples: {
      simple: ['She is reading a short story right now.', 'Ela está lendo um conto agora.'],
      intermediate: ['Caching responses reduces latency during peak hours.', 'Armazenar respostas em cache reduz a latência nos horários de pico.'],
      game: ['Warning: reinforcements are arriving from the east! Reloading takes three seconds.', 'Aviso: reforços estão chegando do leste! Recarregar leva três segundos.'],
      movie: ["I'm not kidding — we're leaving in ten minutes whether you're ready or not.", 'Não estou brincando — vamos sair em dez minutos estando você pronto ou não.'],
      tech: ['Deleting the lockfile before running npm ci breaks reproducible builds.', 'Apagar o lockfile antes de rodar npm ci quebra builds reprodutíveis.']
    },
    comparisonNote: 'Verbo-ing após preposição (before saving, without pausing, after updating) também se traduz como infinitivo em português ("antes de salvar", "sem pausar").',
    commonBrazilianErrors: [
      'Traduzir "Reading daily helps" como "Lendo diariamente ajuda" em vez de "Ler diariamente ajuda".',
      'Não notar que "We\'re leaving tomorrow" expressa futuro planejado, não presente.'
    ],
    visualSummary: [
      'Be + -ing (agora): "is loading" = está carregando',
      'Be + -ing (plano): "are leaving at 8" = vamos sair às 8h',
      '-ing no sujeito ou pós-preposição: traduza no infinitivo ("Salvar", "Sem pausar")'
    ]
  },
  4: {
    whatYouWillLearn: 'Passado Simples com was/were, verbos regulares (-ed) e os verbos irregulares mais frequentes em histórias, lore de jogos e filmes.',
    whyItMatters: 'Praticamente toda história, resumo de episódio, diário de missão e relatório de incidente (postmortem) vive no passado simples.',
    grammarStructure: '[Sujeito + verbo-ed / forma irregular] · [Sujeito + was/were + estado]',
    forms: {
      affirmative: 'The scout found a hidden key and left a note.',
      negative: "The outpost wasn't empty yesterday.",
      interrogative: 'Were the guards awake when he escaped?'
    },
    highlightedSentence: {
      sentence: 'A stranger left this note before the door was locked from inside.',
      parts: [
        { token: 'left', meaning: 'passado irregular de leave ("deixou"), não "esquerda"' },
        { token: 'was locked', meaning: 'estado/passiva no passado ("foi trancada")' }
      ]
    },
    examples: {
      simple: ['I watched a movie and finished my notes.', 'Eu assisti a um filme e terminei minhas anotações.'],
      intermediate: ['They found a memory leak that slowed down the client.', 'Eles encontraram um vazamento de memória que deixou o cliente lento.'],
      game: ['A hooded stranger left this note and took the map before the guards woke up.', 'Um estranho encapuzado deixou este bilhete e levou o mapa antes de os guardas acordarem.'],
      movie: ['I knew it! She saw the whole thing and went straight to the captain.', 'Eu sabia! Ela viu tudo e foi direto falar com o capitão.'],
      tech: ['The team rolled back the deploy after latency spiked.', 'A equipe reverteu o deploy depois que a latência disparou.']
    },
    comparisonNote: 'Atenção a "-ed" como adjetivo/estado ("The chest is locked" = está trancado) vs. ação no passado ("He locked the chest" = ele trancou).',
    commonBrazilianErrors: [
      'Confundir "left" (saiu/deixou) com "left" (esquerda).',
      'Confundir "thought" (achou/pensou) com "though" (embora) ou "through" (através).'
    ],
    visualSummary: [
      'Irregulares campeões: go→went · buy→bought · leave→left · find→found · take→took · bring→brought · think→thought',
      'is/are + -ed = estado atual · verbo direto + -ed = passado'
    ]
  },
  14: {
    whatYouWillLearn: "Diferença crítica entre proibição (mustn't), ausência de obrigação (don't have to), conselho/expectativa (should/ought to) e aviso firme (had better).",
    whyItMatters: 'Esses modais aparecem o tempo todo em tutoriais de jogos, regras de missão, termos técnicos e diálogos tensos de filmes.',
    grammarStructure: "[mustn't = proibido] · [don't have to = opcional] · [should = deveria/espera-se] · ['d better = é melhor, senão...]",
    forms: {
      affirmative: 'You should back up your saves. / We had better hurry.',
      negative: "You mustn't drop the key. / You don't have to kill every enemy.",
      interrogative: 'Should I upgrade the bow or the shield first?'
    },
    highlightedSentence: {
      sentence: "You don't have to defeat the boss, but you mustn't leave the area.",
      parts: [
        { token: "don't have to", meaning: 'ausência de obrigação (derrotar o chefe é opcional)' },
        { token: 'but', meaning: 'contraste entre duas informações' },
        { token: "mustn't", meaning: 'proibição estrita (sair da área é proibido)' }
      ]
    },
    examples: {
      simple: ["You don't have to wake up early on Sunday.", 'Você não precisa acordar cedo no domingo.'],
      intermediate: ['This query should return in under 50ms once indexed.', 'Esta consulta deve retornar em menos de 50 ms depois de indexada.'],
      game: ["You must not trigger the alarm! You don't need to defeat every guard to escape.", 'Você não pode disparar o alarme! Não precisa derrotar cada guarda para fugir.'],
      movie: ["We'd better leave before dusk, or we'll lose the trail.", 'É melhor sairmos antes do anoitecer, senão vamos perder a trilha.'],
      tech: ['Clients must not store raw tokens in URLs; they should use headers instead.', 'Clientes não podem armazenar tokens crus em URLs; devem usar cabeçalhos.']
    },
    comparisonNote: "Mustn't ≠ Don't have to. Had better ('d better) NÃO é passado — é um alerta para o agora/futuro imediato!",
    commonBrazilianErrors: [
      'Interpretar "don\'t have to" como proibição.',
      'Achar que "You\'d better leave" está no passado por causa do "had".'
    ],
    visualSummary: [
      "mustn't = PROIBIDO",
      "don't have to / don't need to = OPCIONAL",
      "'d better = aviso sério com consequência se não fizer"
    ]
  },
  ...Q1_DEEP_LESSONS,
  ...Q2Q4_DEEP_LESSONS,
  ...Q2Q4_REMAINING_PART1,
  ...Q2Q4_REMAINING_PART2
};

export const HAND_AUTHORED_WEEK_NUMBERS: number[] = Object.keys(HAND_AUTHORED_DEEP)
  .map(Number)
  .sort((a, b) => a - b);

export function getDeepLessonForWeek(weekNum: number): DeepLessonUnit {
  const w = WEEKS[weekNum] || WEEKS[0];
  const skills = getSkillsForWeek(w.w);
  const custom = HAND_AUTHORED_DEEP[w.w];
  const focusTokens = w.focus.split('·').map((s) => s.trim()).filter(Boolean);

  // Extrai automaticamente partes destacadas da frase principal caso não haja versão artesanal
  const defaultHighlighted = {
    sentence: w.ex.g[0],
    parts: focusTokens.slice(0, 3).map((tk) => ({
      token: tk,
      meaning: `ponto-chave da semana (${w.tier}) presente no contexto de leitura`
    }))
  };

  return {
    week: w.w,
    level: w.tier,
    title: w.title,
    skillIds: skills.map((s) => s.id),
    whatYouWillLearn:
      custom?.whatYouWillLearn ||
      `Reconhecer e interpretar ${focusTokens.slice(0, 4).join(', ')} em artigos, descrições de jogos e legendas de filmes (${w.tier}).`,
    whyItMatters:
      custom?.whyItMatters ||
      `Dominar "${w.title}" evita erros de interpretação frequentes em frases reais do nível ${w.tier} e acelera sua leitura sem tradução mental.`,
    explanationPt: w.guide,
    grammarStructure: custom?.grammarStructure || `Foco estrutural: ${w.focus}`,
    forms: custom?.forms,
    highlightedSentence: custom?.highlightedSentence || defaultHighlighted,
    examples: custom?.examples || {
      simple: [w.ex.t[0], w.ex.t[1]],
      intermediate: [w.ex.g[0], w.ex.g[1]],
      game: [w.ex.g[0], w.ex.g[1]],
      movie: [w.ex.m[0], w.ex.m[1]],
      tech: [w.ex.t[0], w.ex.t[1]]
    },
    comparisonNote:
      custom?.comparisonNote ||
      `Compare sempre o contexto antes e depois de ${focusTokens[0] || 'a estrutura'}: em inglês receptivo, o sentido real nasce do bloco completo da frase.`,
    commonBrazilianErrors: custom?.commonBrazilianErrors || [
      w.trap,
      'Traduzir palavra por palavra sem ler até o ponto final.',
      'Ignorar palavras curtas de controle (not, by, until, unless, though, yet) que mudam a direção da frase.'
    ],
    visualSummary: custom?.visualSummary || [
      `Nível alvo: ${w.tier} · Foco: ${focusTokens.slice(0, 3).join(' · ')}`,
      `Armadilha principal: ${w.trap.slice(0, 120)}${w.trap.length > 120 ? '…' : ''}`,
      `Aplicação prática: ${w.mission.slice(0, 120)}${w.mission.length > 120 ? '…' : ''}`
    ],
    reviewScheduleNote:
      'Revisão programada automaticamente na Central de Exercícios (50% atual / 30% semanas anteriores / 20% dificuldades) e no Anki FSRS.'
  };
}
