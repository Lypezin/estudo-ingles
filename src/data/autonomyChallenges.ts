import type { CefrLevel } from '../types';

export interface AutonomyChallengeDef {
  id: string;
  month: number;
  level: CefrLevel;
  title: string;
  taskPt: string;
  noTranslationRule: string;
  objectiveCheckQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const AUTONOMY_CHALLENGES: AutonomyChallengeDef[] = [
  {
    id: 'aut-m01',
    month: 1,
    level: 'A1',
    title: 'Mês 1 · Menu e Descrição de Item sem Tradutor',
    taskPt: 'Abra um jogo ou leitura A1 e interprete 5 itens ou regras básicas sem traduzir palavra por palavra.',
    noTranslationRule: 'Consulte no máximo 3 palavras isoladas durante o desafio.',
    objectiveCheckQuestion: {
      prompt: 'Item real: "Leather Boots: Increases movement speed by 10%. Does not protect against fire." O que a bota faz?',
      options: ['Protege contra fogo e diminui velocidade', 'Aumenta a velocidade em 10% e NÃO protege contra fogo', 'Só funciona à noite'],
      correctIndex: 1,
      explanation: '"Increases ... by 10%" + negação "Does not protect against fire".'
    }
  },
  {
    id: 'aut-m02',
    month: 2,
    level: 'A2',
    title: 'Mês 2 · Ideia Principal de um Conto Curto',
    taskPt: 'Leia um texto A2 inteiro até o ponto final antes de consultar qualquer palavra.',
    noTranslationRule: 'Sem tradutor automático; use apenas inferência na 1ª leitura.',
    objectiveCheckQuestion: {
      prompt: 'Trecho: "Liam missed the last ferry because his bike broke, so he stayed at a quiet inn to catch the dawn boat." Por que ele ficou na pousada?',
      options: ['Porque perdeu a última balsa e queria pegar o barco do amanhecer', 'Porque gostava da pousada', 'Porque vendeu a bicicleta'],
      correctIndex: 0,
      explanation: 'Combina causa ("missed the last ferry because...") e finalidade ("to catch the dawn boat").'
    }
  },
  {
    id: 'aut-m03',
    month: 3,
    level: 'A2',
    title: 'Mês 3 · Missão com Prazo e Quantidade Exata',
    taskPt: 'Complete uma missão em inglês usando o Radar dos 5 Detalhes (Ação, Alvo, Quantidade, Prazo, Exceção).',
    noTranslationRule: 'Leia a descrição toda em inglês sem traduzir a frase inteira.',
    objectiveCheckQuestion: {
      prompt: 'Quest: "Deliver at least 4 crates by sunset. Few guards patrol the east gate." O que é verdadeiro?',
      options: ['Entregar no máximo 4 caixas', 'Entregar 4 ou mais caixas até o pôr do sol; quase nenhum guarda patrulha o portão leste', 'Muitos guardas vigiam o portão leste'],
      correctIndex: 1,
      explanation: '"At least 4" = mínimo 4; "by sunset" = prazo; "Few guards" = quase nenhum guarda.'
    }
  },
  {
    id: 'aut-m04',
    month: 4,
    level: 'B1',
    title: 'Mês 4 · Episódio Curto com Legenda Apenas em EN',
    taskPt: 'Assista a 15 minutos contínuos de série ou cena B1 com legenda apenas em inglês, sem pausar na 1ª passada.',
    noTranslationRule: 'Legenda PT desligada durante os 15 minutos.',
    objectiveCheckQuestion: {
      prompt: 'Legenda: "You don\'t have to apologize, though we\'d better leave before the storm hits." Qual é o tom da fala?',
      options: ['Proíbe pedir desculpas', 'Dispensa desculpas e alerta que é melhor sair antes da tempestade', 'Diz que a tempestade já acabou'],
      correctIndex: 1,
      explanation: '"Don\'t have to" = opcional; "\'d better" = alerta firme.'
    }
  },
  {
    id: 'aut-m05',
    month: 5,
    level: 'B1',
    title: 'Mês 5 · Patch Notes e Condicionais sem Tradutor',
    taskPt: 'Leia um patch note real ou documentação curta interpretando passiva e exceções (unless/even if).',
    noTranslationRule: 'Zero tradução de parágrafo; consulte no máximo 2 termos técnicos.',
    objectiveCheckQuestion: {
      prompt: 'Patch: "Cloud saves are synced automatically unless Offline Mode is toggled on." Quando NÃO sincroniza?',
      options: ['Quando o Modo Offline estiver ligado', 'Sempre sincroniza', 'Apenas no domingo'],
      correctIndex: 0,
      explanation: '"Unless Offline Mode is toggled on" define a única condição que interrompe o sync.'
    }
  },
  {
    id: 'aut-m06',
    month: 6,
    level: 'B1',
    title: 'Mês 6 · Sessão de 30 min de RPG com Diálogos em EN',
    taskPt: 'Jogue 30 minutos de um jogo com diálogos em inglês captando phrasal verbs e intenções sem tradutor.',
    noTranslationRule: 'Anote no máximo 3 expressões novas na Captura Rápida.',
    objectiveCheckQuestion: {
      prompt: 'NPC: "It turned out the captain never showed up, so we ended up figuring the route out ourselves." O que aconteceu?',
      options: ['O capitão liderou o grupo', 'O capitão não apareceu e o grupo acabou descobrindo a rota por conta própria', 'Eles cancelaram a viagem'],
      correctIndex: 1,
      explanation: '"Turned out" + "never showed up" + "ended up figuring out".'
    }
  },
  {
    id: 'aut-m07',
    month: 7,
    level: 'B2',
    title: 'Mês 7 · Documentação Técnica ou RFC Real',
    taskPt: 'Leia uma página real de documentação técnica (MDN, Python, Postgres ou React) resolvendo uma dúvida prática.',
    noTranslationRule: 'Priorize definição em inglês quando consultar um termo.',
    objectiveCheckQuestion: {
      prompt: 'Doc: "Memory overhead dropped by 35% to 120 MB, whereas cold-start latency remained flat." Qual foi o resultado?',
      options: ['Memória caiu 35% (chegando a 120 MB) e o cold-start ficou igual', 'Memória caiu para 35%', 'O cold-start subiu 35%'],
      correctIndex: 0,
      explanation: '"By 35% to 120 MB" + "whereas ... remained flat".'
    }
  },
  {
    id: 'aut-m08',
    month: 8,
    level: 'B2',
    title: 'Mês 8 · Árvore de Habilidades Extensa sem Dicionário',
    taskPt: 'Analise uma árvore de habilidades ou build guide completo em inglês deduzindo palavras novas por prefixos/contexto.',
    noTranslationRule: 'Zero consultas antes de ler a árvore inteira.',
    objectiveCheckQuestion: {
      prompt: 'Skill: "Outnumbered allies gain 20% mitigation; however, this bonus is negated if stamina is depleted." Quando o bônus some?',
      options: ['Quando os aliados estão em menor número', 'Quando o vigor (stamina) se esgota completamente', 'Sempre que ganham combate'],
      correctIndex: 1,
      explanation: '"Negated if stamina is depleted" anula o bônus quando a stamina zera.'
    }
  },
  {
    id: 'aut-m09',
    month: 9,
    level: 'B2',
    title: 'Mês 9 · Episódio Completo (40 min) a 155+ WPM',
    taskPt: 'Assista a um episódio completo com legenda apenas em inglês mantendo compreensão de sarcasmo e elipses.',
    noTranslationRule: 'Nenhuma pausa para traduzir durante todo o episódio.',
    objectiveCheckQuestion: {
      prompt: 'Diálogo: "Would you mind covering my shift?" — "Not at all, I\'m already at the desk." O colega aceitou?',
      options: ['Não, recusou educadamente', 'Sim — "Not at all" significa "não me importo nada, pode deixar"', 'Não respondeu'],
      correctIndex: 1,
      explanation: 'Resposta negativa a "Would you mind...?" indica concordância total.'
    }
  },
  {
    id: 'aut-m10',
    month: 10,
    level: 'B2',
    title: 'Mês 10 · Artigo Longo de Tecnologia ou Análise de Dados',
    taskPt: 'Leia um artigo de 1.000+ palavras (Ars Technica, engenharia ou dados) separando fato de opinião e alegação.',
    noTranslationRule: 'Resumo mental em 3 frases sem reler tradução.',
    objectiveCheckQuestion: {
      prompt: 'Artigo: "Not only did the audit uncover biased samples, but it also showed earlier headlines had overstated the gains." O que a auditoria provou?',
      options: ['Que os ganhos eram ainda maiores', 'Que havia amostras enviesadas E que as manchetes anteriores exageraram os ganhos', 'Que não havia problema algum'],
      correctIndex: 1,
      explanation: 'Inversão "Not only did... but also..." + "overstated" (= exageraram).'
    }
  },
  {
    id: 'aut-m11',
    month: 11,
    level: 'C1',
    title: 'Mês 11 · Capítulo de Livro ou Ensaio C1 (1.500+ Palavras)',
    taskPt: 'Leia um capítulo completo em inglês no Leitor (ou EPUB importado) sustentando foco sem fadiga.',
    noTranslationRule: 'Consulte apenas termos que bloqueiem o enredo (<= 3 consultas).',
    objectiveCheckQuestion: {
      prompt: 'Ensaio: "Calling the migration effortless glosses over months of quiet refactoring." Qual a intenção do autor?',
      options: ['Confirmar que a migração não deu trabalho', 'Criticar quem minimiza meses de trabalho silencioso de refatoração', 'Elogiar a rapidez sem esforço'],
      correctIndex: 1,
      explanation: '"Glosses over" = passa por cima / disfarça o esforço real.'
    }
  },
  {
    id: 'aut-m12',
    month: 12,
    level: 'C1',
    title: 'Mês 12 · Filme Inteiro Inédito (90–120 min) Só com Legenda EN',
    taskPt: 'Assista a um filme completo inédito com legenda apenas em inglês, sem pausar para traduzir.',
    noTranslationRule: 'Imersão integral do início aos créditos finais.',
    objectiveCheckQuestion: {
      prompt: 'Cena final: "Had we cut corners back in spring, none of this would\'ve held up tonight." O que o personagem afirma?',
      options: ['Que eles pegaram atalhos na primavera e tudo falhou', 'Que por NÃO terem pegado atalhos na primavera, tudo aguentou firme esta noite', 'Que ainda é primavera'],
      correctIndex: 1,
      explanation: 'Inversão condicional C1 "Had we cut corners..." (= Se tivéssemos pegado atalhos...).'
    }
  }
];
