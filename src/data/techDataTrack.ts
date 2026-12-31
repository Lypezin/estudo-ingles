import type { CefrLevel, ErrorCause } from '../types';
import { TECH_DATA_TRACK_EXTRA } from './techDataTrackExtra';

export interface TechTrackModule {
  id: string;
  area: 'Engenharia de Software' | 'Git & GitHub' | 'APIs & Backend' | 'Dados & SQL' | 'BI & Estatística' | 'Frontend & UI' | 'ML Introdutório';
  level: CefrLevel;
  skillId: string;
  title: string;
  goalPt: string;
  excerptTitle: string;
  excerptEn: string;
  glossary: { term: string; pt: string }[];
  readingTipPt: string;
  checkQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    errorCause: ErrorCause;
  };
}

const TECH_DATA_TRACK_BASE: TechTrackModule[] = [
  {
    id: 'td-git-pr',
    area: 'Git & GitHub',
    level: 'A2',
    skillId: 'a2-connectors',
    title: 'Code Review, Pull Requests & Rebase',
    goalPt: 'Entender comentários reais de revisão de código, pedidos de ajuste (nit, blocking) e avisos de histórico no Git.',
    excerptTitle: 'PR #418 Review Comment',
    excerptEn:
      'Nice cleanup overall! One blocking issue before merging: this migration drops a column without backfilling existing rows first. Also, minor nit — rename `tmpVal` to `retryCount` to clarify intent. Please squash your fixup commits prior to merge.',
    glossary: [
      { term: 'blocking issue', pt: 'impeditivo obrigatório antes do merge' },
      { term: 'backfilling', pt: 'preencher retroativamente registros já existentes' },
      { term: 'nit', pt: 'detalhe pequeno / sugestão não bloqueante' },
      { term: 'prior to', pt: 'antes de' }
    ],
    readingTipPt: 'Em PRs em inglês, "nit:" significa ajuste cosmético/opcional; "blocking" significa obrigatório antes de aprovar.',
    checkQuestion: {
      prompt: 'O que IMPEDE o merge imediato do PR #418?',
      options: [
        'Apenas o nome da variável tmpVal',
        'A migração apaga uma coluna sem preencher retroativamente as linhas existentes primeiro',
        'O revisor rejeitou toda a refatoração',
        'Não há nenhum impedimento'
      ],
      correctIndex: 1,
      explanation: '"One blocking issue ... drops a column without backfilling existing rows first" aponta o único impeditivo real.',
      errorCause: 'vocabulary'
    }
  },
  {
    id: 'td-api-docs',
    area: 'APIs & Backend',
    level: 'B1',
    skillId: 'b1-conditionals',
    title: 'Documentação de API, Idempotência e Rate Limit',
    goalPt: 'Interpretar contratos REST, limites de requisição, retentativas e exceções sem inverter condições.',
    excerptTitle: 'POST /v2/orders — API Reference',
    excerptEn:
      'Clients may safely retry timed-out requests provided that they send the same `Idempotency-Key` header within 24 hours. Exceeding 120 requests per minute yields HTTP 429; avoid tight retry loops unless an exponential backoff is implemented.',
    glossary: [
      { term: 'provided that', pt: 'contanto que / desde que' },
      { term: 'yields', pt: 'produz / retorna' },
      { term: 'tight retry loop', pt: 'loop de retentativa imediata sem pausa' },
      { term: 'exponential backoff', pt: 'espera crescente exponencial entre tentativas' }
    ],
    readingTipPt: '"Provided that" cria condição obrigatória; "unless" bloqueia a prática caso o backoff não exista.',
    checkQuestion: {
      prompt: 'Quando é seguro reenviar uma requisição que deu timeout nesse endpoint?',
      options: [
        'Em qualquer momento, sem cabeçalhos extras',
        'Contanto que o cliente envie o mesmo cabeçalho Idempotency-Key dentro de 24 horas',
        'Apenas depois de receber HTTP 429',
        'Nunca é seguro reenviar'
      ],
      correctIndex: 1,
      explanation: '"Provided that they send the same Idempotency-Key header within 24 hours" traz exatamente a condição e o prazo.',
      errorCause: 'condition_exception'
    }
  },
  {
    id: 'td-sql-db',
    area: 'Dados & SQL',
    level: 'B1',
    skillId: 'b1-passive-voice',
    title: 'SQL, Índices e Planos de Execução',
    goalPt: 'Ler explicações de desempenho de banco de dados, locks e migrações com voz passiva.',
    excerptTitle: 'Postgres Indexing Note',
    excerptEn:
      'Creating a standard index locks table writes until the build finishes. To prevent downtime in production, the index should be created using `CONCURRENTLY`, albeit at the cost of taking roughly twice as long and failing silently if duplicate keys are encountered.',
    glossary: [
      { term: 'locks table writes', pt: 'bloqueia escritas na tabela' },
      { term: 'downtime', pt: 'indisponibilidade / fora do ar' },
      { term: 'albeit', pt: 'embora / ainda que' },
      { term: 'roughly twice as long', pt: 'aproximadamente o dobro do tempo' }
    ],
    readingTipPt: 'Observe o padrão clássico de trade-off técnico: "To prevent X, use Y, albeit at the cost of Z."',
    checkQuestion: {
      prompt: 'Qual é a contrapartida de criar o índice com `CONCURRENTLY`?',
      options: [
        'Bloqueia todas as escritas da tabela',
        'Leva cerca do dobro do tempo e pode deixar índice inválido se encontrar chaves duplicadas',
        'Impede leituras no banco',
        'É mais rápido que o índice padrão'
      ],
      correctIndex: 1,
      explanation: '"Albeit at the cost of taking roughly twice as long and failing..." lista exatamente o trade-off.',
      errorCause: 'detail_attention'
    }
  },
  {
    id: 'td-errors-py-ts',
    area: 'Engenharia de Software',
    level: 'B1',
    skillId: 'b1-cause-effect',
    title: 'Mensagens de Erro (Python, TypeScript & Runtime)',
    goalPt: 'Ler stack traces, mensagens de tipagem e diagnósticos de exceção identificando causa raiz vs. sintoma.',
    excerptTitle: 'Runtime & Type Diagnostic',
    excerptEn:
      'TypeError: Cannot read properties of undefined (reading "map"). Usually triggered when asynchronous state is rendered prior to hydration. Rather than suppressing the error with a broad try/catch, guard the list with a fallback or narrow the union type.',
    glossary: [
      { term: 'triggered when', pt: 'disparado quando' },
      { term: 'prior to', pt: 'antes de' },
      { term: 'rather than', pt: 'em vez de' },
      { term: 'narrow the union type', pt: 'estreitar o tipo união (type narrowing)' }
    ],
    readingTipPt: 'Sempre destaque "Rather than X, do Y": a documentação está dizendo explicitamente o que EVITAR (X) e o que FAZER (Y).',
    checkQuestion: {
      prompt: 'O que o diagnóstico recomenda EVITAR nesse caso?',
      options: [
        'Usar um fallback na lista',
        'Estreitar o tipo união',
        'Suprimir o erro com um try/catch genérico ("Rather than suppressing...")',
        'Esperar a hidratação do estado'
      ],
      correctIndex: 2,
      explanation: '"Rather than suppressing the error with a broad try/catch" indica exatamente a prática desaconselhada.',
      errorCause: 'interpretation'
    }
  },
  {
    id: 'td-bi-dashboards',
    area: 'BI & Estatística',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    title: 'Dashboards, Métricas de Negócio e Outliers',
    goalPt: 'Interpretar relatórios analíticos, percentis, mediana vs. média e variações percentuais (by vs. to / percentage points).',
    excerptTitle: 'Q3 Analytics Executive Summary',
    excerptEn:
      'Mean checkout latency rose by 180ms to 620ms, whereas median latency barely moved (+8ms). The discrepancy stems from a small cohort of legacy mobile clients skewing the arithmetic average. Conversion dropped by 1.2 percentage points exclusively on those devices.',
    glossary: [
      { term: 'stems from', pt: 'decorre de / tem origem em' },
      { term: 'cohort', pt: 'coorte / grupo segmentado de usuários' },
      { term: 'skewing', pt: 'distorcendo / puxando para um lado' },
      { term: 'barely moved', pt: 'mal se mexeu / quase não mudou' }
    ],
    readingTipPt: 'Em dados, "mean" = média aritmética; "median" = mediana; "stems from" aponta a causa raiz da divergência.',
    checkQuestion: {
      prompt: 'Por que a média de latência subiu 180ms enquanto a mediana mal mudou?',
      options: [
        'Todos os usuários ficaram muito mais lentos',
        'Um pequeno grupo de celulares antigos distorceu a média aritmética',
        'Os dados foram coletados sem conversão',
        'A mediana subiu para 620ms'
      ],
      correctIndex: 1,
      explanation: '"The discrepancy stems from a small cohort of legacy mobile clients skewing the arithmetic average."',
      errorCause: 'vocabulary'
    }
  },
  {
    id: 'td-ab-stats',
    area: 'BI & Estatística',
    level: 'B2',
    skillId: 'b2-critical-reading',
    title: 'Testes A/B, Correlação vs. Causalidade e Viés',
    goalPt: 'Avaliar criticamente conclusões estatísticas e distinguir evidência robusta de leitura precipitada.',
    excerptTitle: 'Experiment Readout — Variant B',
    excerptEn:
      'Variant B showed a 4% lift in click-through rate; however, the sample was underpowered and the effect vanished once novelty bias wore off in week two. Treating early fluctuations as statistically significant risks shipping regressions.',
    glossary: [
      { term: 'lift', pt: 'aumento / ganho relativo' },
      { term: 'underpowered', pt: 'com tamanho de amostra insuficiente (baixo poder estatístico)' },
      { term: 'wore off', pt: 'passou / perdeu o efeito inicial' },
      { term: 'shipping regressions', pt: 'colocar em produção mudanças que pioram o sistema' }
    ],
    readingTipPt: 'Em análise de dados, preste muita atenção a "however" e "once ... wore off" — eles frequentemente derrubam o resultado inicial animador.',
    checkQuestion: {
      prompt: 'O relatório recomenda lançar a Variante B imediatamente?',
      options: [
        'Sim, porque 4% é definitivo',
        'Não — a amostra tinha baixo poder estatístico e o ganho sumiu quando o efeito novidade passou',
        'Sim, na segunda semana o ganho dobrou',
        'O experimento não teve cliques'
      ],
      correctIndex: 1,
      explanation: '"Underpowered" + "effect vanished once novelty bias wore off" + "risks shipping regressions" desaconselham o lançamento.',
      errorCause: 'interpretation'
    }
  },
  {
    id: 'td-fe-obs',
    area: 'Frontend & UI',
    level: 'B2',
    skillId: 'b2-complex-structures',
    title: 'Performance Web, Code-Splitting e Observabilidade',
    goalPt: 'Compreender relatórios de Core Web Vitals, bundles e gargalos de renderização.',
    excerptTitle: 'Web Performance Audit',
    excerptEn:
      'Deferring non-critical modules via dynamic imports shaved 210 KB off the initial bundle, thereby cutting Time to Interactive by nearly a third on mid-tier Android phones. Nevertheless, unmemoized chart recalculations still cause sporadic frame drops during rapid filtering.',
    glossary: [
      { term: 'deferring', pt: 'adiando / postergando o carregamento' },
      { term: 'shaved off', pt: 'cortou / removeu (informal técnico)' },
      { term: 'nearly a third', pt: 'quase um terço (~33%)' },
      { term: 'sporadic frame drops', pt: 'quedas esporádicas de quadros' }
    ],
    readingTipPt: '"Thereby + -ing" liga a otimização ao ganho obtido; "Nevertheless" introduz o gargalo que ainda falta resolver.',
    checkQuestion: {
      prompt: 'Qual problema AINDA persiste após o code-splitting?',
      options: [
        'O bundle inicial aumentou 210 KB',
        'Recálculos de gráficos sem memoização ainda causam quedas esporádicas de FPS ao filtrar rápido',
        'O carregamento em Android parou de funcionar',
        'Nenhum problema restou'
      ],
      correctIndex: 1,
      explanation: '"Nevertheless, unmemoized chart recalculations still cause sporadic frame drops during rapid filtering."',
      errorCause: 'detail_attention'
    }
  },
  {
    id: 'td-ml-intro',
    area: 'ML Introdutório',
    level: 'C1',
    skillId: 'c1-technical-academic',
    title: 'Machine Learning: Precision, Recall e Data Leakage',
    goalPt: 'Ler artigos e relatórios de avaliação de modelos sem confundir métricas enganosas em dados desbalanceados.',
    excerptTitle: 'Fraud Classifier Evaluation',
    excerptEn:
      'Headline accuracy reached 99.1%, yet that figure is deeply misleading given that fraudulent transactions account for under 1% of traffic. Worse still, target leakage in the training pipeline inflated offline validation scores, causing recall to plummet once deployed on unseen production events.',
    glossary: [
      { term: 'account for', pt: 'representam / respondem por' },
      { term: 'target leakage', pt: 'vazamento de informação do rótulo futuro nos dados de treino' },
      { term: 'inflated', pt: 'inflou artificialmente' },
      { term: 'plummet', pt: 'despencar abruptamente' }
    ],
    readingTipPt: 'Observe os conectores C1 de avaliação crítica: "yet ... deeply misleading given that..." + "Worse still...".',
    checkQuestion: {
      prompt: 'Por que a acurácia de 99,1% é considerada enganosa e o que ocorreu em produção?',
      options: [
        'Porque fraudes representam menos de 1% do tráfego, e o data leakage inflou os testes offline antes de o recall despencar em produção',
        'Porque houve 99,1% de fraudes',
        'Porque o recall subiu em produção',
        'Porque o modelo não foi treinado'
      ],
      correctIndex: 0,
      explanation: 'Combina desbalanceamento ("under 1%") + "target leakage inflated offline scores" + "recall plummeted on unseen production events".',
      errorCause: 'interpretation'
    }
  }
];

export const TECH_DATA_TRACK: TechTrackModule[] = [
  ...TECH_DATA_TRACK_BASE,
  ...TECH_DATA_TRACK_EXTRA
];
