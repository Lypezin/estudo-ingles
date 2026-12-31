import type { TechTrackModule } from './techDataTrack';

export const TECH_DATA_TRACK_EXTRA: TechTrackModule[] = [
  {
    id: 'td-fundamentals',
    area: 'Engenharia de Software',
    level: 'A1',
    skillId: 'a1-negatives',
    title: 'Fundamentos de Programação & Documentação de Sintaxe',
    goalPt: 'Ler referências básicas de funções, tipos de retorno, parâmetros opcionais e avisos de mutação sem inverter negativas.',
    excerptTitle: 'Array.prototype.slice() — Language Reference',
    excerptEn:
      'This method returns a shallow copy of a portion of an array. It accepts two optional integers: a start index and an end index. The end index is not included in the output, and the original array does not change.',
    glossary: [
      { term: 'returns', pt: 'retorna / devolve como resultado' },
      { term: 'shallow copy', pt: 'cópia rasa (novo array com referências internas compartilhadas)' },
      { term: 'optional', pt: 'opcional (pode ser omitido na chamada)' },
      { term: 'output', pt: 'saída / valor produzido pela função' }
    ],
    readingTipPt:
      'Em documentação de sintaxe, "returns" descreve o valor devolvido e "does not change" garante que o dado original permanece intacto. Sempre confirme se o índice final é "included" ou "not included".',
    checkQuestion: {
      prompt: 'Segundo a documentação do método, o que acontece com o array original e com o índice final?',
      options: [
        'O array original não muda, e o elemento do índice final não entra na saída',
        'O array original é apagado após gerar a cópia',
        'Os dois índices são obrigatórios e o índice final sempre entra na saída',
        'O método modifica o array original e não devolve nenhum valor'
      ],
      correctIndex: 0,
      explanation:
        '"The end index is not included in the output, and the original array does not change" confirma as duas negativas.',
      errorCause: 'negation'
    }
  },
  {
    id: 'td-software-docs',
    area: 'Engenharia de Software',
    level: 'A2',
    skillId: 'a2-future',
    title: 'READMEs, Guias de Instalação e Avisos de Deprecation',
    goalPt: 'Interpretar pré-requisitos de instalação, comandos de setup e alertas de recursos obsoletos (deprecated) em repositórios.',
    excerptTitle: 'README.md — Quick Start & Deprecation Notice',
    excerptEn:
      "Prerequisites: Node.js 20 or higher must be installed before running the setup script. Run `npm ci` to install the exact locked versions. Warning: the `--legacy-auth` flag is deprecated and will be removed in v4.0; migrate to OAuth tokens soon because legacy mode won't receive bug fixes.",
    glossary: [
      { term: 'prerequisites', pt: 'pré-requisitos necessários antes de começar' },
      { term: 'locked versions', pt: 'versões travadas/exatas definidas no lockfile' },
      { term: 'deprecated', pt: 'obsoleto / desencorajado (marcado para remoção futura)' },
      { term: "won't receive", pt: 'não receberá (contração de will not)' }
    ],
    readingTipPt:
      'Falso amigo frequente no Brasil: "deprecated" NÃO significa "quebrado hoje", e sim "obsoleto e agendado para remoção". Também nunca confunda "won\'t" (não vai) com "want" (querer).',
    checkQuestion: {
      prompt: 'O que o README informa sobre a flag `--legacy-auth`?',
      options: [
        'Ela já foi removida e impede a instalação do Node.js 20',
        'Ela é obrigatória ao executar `npm ci` em versões recentes',
        'Ela está obsoleta, será removida na v4.0 e não receberá correções de bugs',
        'Ela recebe correções prioritárias em relação aos tokens OAuth'
      ],
      correctIndex: 2,
      explanation:
        '"is deprecated and will be removed in v4.0 ... legacy mode won\'t receive bug fixes" mostra o aviso de remoção futura e fim de suporte.',
      errorCause: 'verb_tense'
    }
  },
  {
    id: 'td-requirements',
    area: 'Engenharia de Software',
    level: 'B1',
    skillId: 'b1-modals',
    title: 'Requisitos de Software, Critérios de Aceitação e Edge Cases',
    goalPt: 'Diferenciar obrigações rígidas (must), recomendações (should), permissões (may) e casos de borda em especificações.',
    excerptTitle: 'Story #892 — Checkout Coupon Acceptance Criteria',
    excerptEn:
      'Users may apply at most one discount code per order. Expired coupons must be rejected with an inline error, whereas leading or trailing spaces should be trimmed automatically. Edge case: when a cart total drops to zero after the discount, the payment step must be bypassed so no zero-amount charge is sent to the gateway.',
    glossary: [
      { term: 'at most', pt: 'no máximo (limite superior inclusivo)' },
      { term: 'leading or trailing spaces', pt: 'espaços extras no início ou no fim do texto' },
      { term: 'trimmed', pt: 'aparado / removido das extremidades' },
      { term: 'bypassed', pt: 'ignorado / pulado diretamente no fluxo' }
    ],
    readingTipPt:
      'Em critérios de aceitação (padrão RFC 2119), "must" é obrigatório, "should" é recomendado e "may" é permitido. Cuidado com "at most" (no máximo), que brasileiros costumam confundir com "at least" (pelo menos).',
    checkQuestion: {
      prompt: 'No caso de borda (edge case) descrito, o que o sistema DEVE fazer se o cupom zerar o carrinho?',
      options: [
        'Enviar uma cobrança de valor zero ao gateway para validar o cartão',
        'Pular a etapa de pagamento para não enviar uma cobrança de valor zero ao gateway',
        'Rejeitar o cupom como expirado e exigir um segundo código de desconto',
        'Remover o desconto e cobrar o valor integral do carrinho'
      ],
      correctIndex: 1,
      explanation:
        '"the payment step must be bypassed so no zero-amount charge is sent to the gateway" define exatamente a regra do edge case.',
      errorCause: 'detail_attention'
    }
  },
  {
    id: 'td-databases',
    area: 'Dados & SQL',
    level: 'B1',
    skillId: 'b1-relative-clauses',
    title: 'Bancos Relacionais, Transações, Chaves Estrangeiras e Locks',
    goalPt: 'Ler explicações sobre integridade referencial, restrições de chave estrangeira, deadlocks e rollback de transações.',
    excerptTitle: 'Relational Engine — Integrity & Deadlock Handling',
    excerptEn:
      'A foreign key enforces referential integrity by ensuring every child row points to a parent record that actually exists. Deleting a parent row raises a constraint violation unless `ON DELETE CASCADE` is enabled. If two concurrent transactions wait on row-level locks held by each other, the database detects a deadlock and rolls back one of them so the other can commit.',
    glossary: [
      { term: 'enforces', pt: 'impõe / faz cumprir obrigatoriamente' },
      { term: 'constraint violation', pt: 'violação de restrição de integridade' },
      { term: 'deadlock', pt: 'impasse mútuo (duas transações travando uma à outra)' },
      { term: 'rolls back', pt: 'desfaz / reverte todas as alterações da transação' }
    ],
    readingTipPt:
      'Em bancos relacionais, "enforce" significa impor a regra no motor do banco (não apenas sugerir), e "roll back" significa desfazer a transação inteira. Note a cláusula reduzida "locks held by each other" (= locks retidos uma pela outra).',
    checkQuestion: {
      prompt: 'Como o banco de dados resolve um deadlock entre duas transações simultâneas, segundo o texto?',
      options: [
        'Desativa temporariamente todas as chaves estrangeiras da tabela',
        'Confirma (commit) ambas as transações ao mesmo tempo para liberar o lock',
        'Deleta os registros pais usando ON DELETE CASCADE automaticamente',
        'Desfaz (roll back) uma das transações para permitir que a outra conclua o commit'
      ],
      correctIndex: 3,
      explanation:
        '"the database detects a deadlock and rolls back one of them so the other can commit" explica exatamente a resolução do impasse.',
      errorCause: 'phrasal_verb'
    }
  },
  {
    id: 'td-python',
    area: 'Dados & SQL',
    level: 'A2',
    skillId: 'a2-basic-modals',
    title: 'Documentação de Python & Pandas (DataFrames e Parâmetros)',
    goalPt: 'Interpretar assinaturas de métodos do Pandas, valores padrão (default), eixos (axis) e retorno de cópia vs. alteração no objeto original.',
    excerptTitle: 'pandas.DataFrame.dropna() — API Reference',
    excerptEn:
      'Remove missing values from a DataFrame. By default, `axis=0` drops any row that contains at least one missing value, while `axis=1` drops columns. You can pass `subset` to check only specific columns, and `inplace=False` means the method returns a new DataFrame without changing the original object.',
    glossary: [
      { term: 'by default', pt: 'por padrão (quando o parâmetro não é informado)' },
      { term: 'drops', pt: 'descarta / remove linhas ou colunas' },
      { term: 'at least one', pt: 'pelo menos um' },
      { term: 'subset', pt: 'subconjunto específico de colunas' }
    ],
    readingTipPt:
      'Na documentação de Python e Pandas, "by default" mostra o comportamento automático sem argumentos extras, e "drop" significa descartar/remover (nunca traduza literalmente como "derrubar").',
    checkQuestion: {
      prompt: 'O que acontece ao chamar `df.dropna()` usando apenas os valores padrão (`axis=0`, `inplace=False`)?',
      options: [
        'Remove todas as colunas com valores ausentes e sobrescreve o DataFrame original',
        'Remove apenas linhas em que todas as colunas estão vazias',
        'Descarta qualquer linha com pelo menos um valor ausente e retorna um novo DataFrame sem alterar o original',
        'Mantém todas as linhas e substitui os valores ausentes por zero'
      ],
      correctIndex: 2,
      explanation:
        '"By default, axis=0 drops any row that contains at least one missing value ... inplace=False means the method returns a new DataFrame without changing the original object."',
      errorCause: 'detail_attention'
    }
  },
  {
    id: 'td-data-cleaning',
    area: 'Dados & SQL',
    level: 'B1',
    skillId: 'b1-contrast-connectors',
    title: 'Limpeza de Dados, Nulos, Deduplicação e Schema Drift',
    goalPt: 'Ler incidentes de pipelines ETL envolvendo deduplicação, preenchimento de nulos (imputation) e mudanças inesperadas de schema.',
    excerptTitle: 'ETL Pipeline Incident — Schema Drift & Deduplication',
    excerptEn:
      'Although duplicate event IDs are deduplicated during ingestion by keeping the latest timestamp, upstream schema drift silently renamed `unit_price` to `item_cost` overnight. As a result, downstream tables filled the expected column with null values. However, imputing missing prices with zeros would severely distort monthly revenue, so the job must fail fast when required columns vanish.',
    glossary: [
      { term: 'upstream', pt: 'na origem / etapa anterior do fluxo de dados' },
      { term: 'schema drift', pt: 'mudança inesperada na estrutura ou nomes das colunas' },
      { term: 'imputing', pt: 'preencher ou estimar valores ausentes artificialmente' },
      { term: 'fail fast', pt: 'falhar imediatamente para expor o erro cedo' }
    ],
    readingTipPt:
      'Em pipelines de dados, "upstream" indica quem produz o dado e "downstream" quem o consome depois. Observe "However": ele rejeita uma solução aparentemente simples (trocar nulos por zero) que corromperia a receita.',
    checkQuestion: {
      prompt: 'Por que o pipeline deve falhar imediatamente ("fail fast") em vez de preencher os preços nulos com zero?',
      options: [
        'Porque imputar zeros nos preços ausentes distorceria gravemente a receita mensal',
        'Porque a deduplicação durante a ingestão já elimina todos os valores nulos',
        'Porque a coluna `item_cost` sempre chega zerada na etapa upstream',
        'Porque falhar rápido impede que o timestamp mais recente seja mantido'
      ],
      correctIndex: 0,
      explanation:
        '"However, imputing missing prices with zeros would severely distort monthly revenue, so the job must fail fast when required columns vanish."',
      errorCause: 'interpretation'
    }
  },
  {
    id: 'td-desc-stats',
    area: 'BI & Estatística',
    level: 'B1',
    skillId: 'b1-cause-effect',
    title: 'Estatística Descritiva (Percentis, Variância e Distribuições)',
    goalPt: 'Interpretar percentis (p50, p95), caudas assimétricas, variância e dispersão em relatórios operacionais e de SLA.',
    excerptTitle: 'Support SLA Report — Distribution & Spread',
    excerptEn:
      'Although the 50th percentile (p50) for ticket resolution sits at 2.4 hours, the 95th percentile (p95) reaches 18 hours due to a long right tail of complex billing cases. High variance shows that resolution times are widely spread out instead of clustered near the center. Consequently, reporting only a single average hides how inconsistent the customer experience really is.',
    glossary: [
      { term: 'percentile', pt: 'percentil (valor abaixo do qual cai determinada porcentagem dos dados)' },
      { term: 'right tail', pt: 'cauda direita (valores extremos altos em uma distribuição assimétrica)' },
      { term: 'variance', pt: 'variância (medida de dispersão dos valores em torno da média)' },
      { term: 'widely spread out', pt: 'amplamente dispersos / muito espalhados' }
    ],
    readingTipPt:
      'Em relatórios de SLA em inglês, "p95 = 18 hours" significa que 95% dos casos terminam em até 18 horas (e os 5% piores passam disso). "Spread out" indica alta dispersão, o oposto de "clustered" (agrupado).',
    checkQuestion: {
      prompt: 'O que a variância alta e a distância entre p50 (2,4h) e p95 (18h) revelam sobre o atendimento?',
      options: [
        'Que 95% dos chamados levam exatamente 18 horas para serem resolvidos',
        'Que todos os tempos de resposta ficam agrupados bem próximos de 2,4 horas',
        'Que uma média única já basta para demonstrar consistência no suporte',
        'Que os tempos de resolução são muito dispersos e uma média única esconde essa inconsistência'
      ],
      correctIndex: 3,
      explanation:
        '"High variance shows that resolution times are widely spread out ... Consequently, reporting only a single average hides how inconsistent the customer experience really is."',
      errorCause: 'quantity'
    }
  },
  {
    id: 'td-excel',
    area: 'BI & Estatística',
    level: 'A2',
    skillId: 'a2-comparatives',
    title: 'Fórmulas de Excel, Tabelas Dinâmicas e XLOOKUP em Inglês',
    goalPt: 'Entender guias de planilhas em inglês, argumentos do `XLOOKUP`, tratamento de `#N/A` e construção de Pivot Tables.',
    excerptTitle: 'Spreadsheet Guide — XLOOKUP & Pivot Tables',
    excerptEn:
      'XLOOKUP is more flexible than VLOOKUP because it can search both left and right without breaking when you insert new columns. Its fourth argument sets a custom fallback text if no match is found, preventing ugly `#N/A` errors. For quick summaries, build a Pivot Table by dragging categories into Rows and totals into Values.',
    glossary: [
      { term: 'fallback text', pt: 'texto alternativo exibido quando não há correspondência' },
      { term: 'no match is found', pt: 'nenhuma correspondência é encontrada' },
      { term: 'Pivot Table', pt: 'Tabela Dinâmica (resumo interativo por linhas e valores)' },
      { term: 'dragging', pt: 'arrastando (com o mouse na interface)' }
    ],
    readingTipPt:
      'Muitos brasileiros travam no Excel em inglês pela troca de nomes: PROCV é VLOOKUP, PROCX é XLOOKUP e Tabela Dinâmica é Pivot Table. Além disso, "match" aqui significa "correspondência" (não "partida").',
    checkQuestion: {
      prompt: 'Para que serve o quarto argumento do `XLOOKUP`, segundo o guia?',
      options: [
        'Para bloquear a inserção de novas colunas na planilha',
        'Para definir um texto alternativo quando nenhuma correspondência é encontrada, evitando erros `#N/A`',
        'Para transformar a fórmula automaticamente em uma Tabela Dinâmica',
        'Para limitar a busca apenas às colunas à direita'
      ],
      correctIndex: 1,
      explanation:
        '"Its fourth argument sets a custom fallback text if no match is found, preventing ugly #N/A errors."',
      errorCause: 'vocabulary'
    }
  },
  {
    id: 'td-powerbi',
    area: 'BI & Estatística',
    level: 'B2',
    skillId: 'b2-abstract-vocab',
    title: 'Power BI, DAX, Row Context e Filter Context',
    goalPt: 'Compreender a documentação oficial de DAX sobre contexto de linha, contexto de filtro, medidas e sobrescrita de slicers via `CALCULATE`.',
    excerptTitle: 'DAX Engine Reference — Evaluation Context',
    excerptEn:
      'Row context iterates through a table one row at a time, as seen in calculated columns, yet it does not filter related tables by itself. Filter context, in contrast, restricts the subset of rows visible before a measure is evaluated. Calling `CALCULATE` modifies active filters and even overrides existing slicers unless `KEEPFILTERS` is explicitly applied.',
    glossary: [
      { term: 'iterates through', pt: 'percorre item por item (linha a linha)' },
      { term: 'measure', pt: 'medida (cálculo dinâmico avaliado segundo os filtros ativos)' },
      { term: 'overrides', pt: 'sobrescreve / anula o filtro anterior' },
      { term: 'slicers', pt: 'segmentações de dados (filtros visuais interativos)' }
    ],
    readingTipPt:
      'Na documentação do Power BI, "measure" é "medida" e "slicer" é "segmentação de dados". Preste atenção ao verbo "override" (sobrescrever um filtro já aplicado) e à exceção "unless KEEPFILTERS is explicitly applied".',
    checkQuestion: {
      prompt: 'O que acontece com os filtros de segmentação (slicers) quando `CALCULATE` aplica um filtro sem `KEEPFILTERS`?',
      options: [
        'O `CALCULATE` modifica os filtros ativos e chega a sobrescrever os slicers existentes',
        'O contexto de linha passa a filtrar automaticamente todas as tabelas relacionadas',
        'Os slicers sempre prevalecem e impedem a execução do `CALCULATE`',
        'A medida deixa de ser avaliada dinamicamente e vira coluna calculada'
      ],
      correctIndex: 0,
      explanation:
        '"Calling CALCULATE modifies active filters and even overrides existing slicers unless KEEPFILTERS is explicitly applied."',
      errorCause: 'condition_exception'
    }
  },
  {
    id: 'td-dataviz',
    area: 'BI & Estatística',
    level: 'B2',
    skillId: 'b2-critical-reading',
    title: 'Visualização de Dados e Crítica de Gráficos Enganosos',
    goalPt: 'Identificar distorções visuais em revisões de design e artigos técnicos: eixos truncados, eixos duplos e correlações ilusórias.',
    excerptTitle: 'Design Review — Misleading Bar & Dual-Axis Charts',
    excerptEn:
      'Truncating the y-axis on a bar chart exaggerates minor differences because readers judge magnitude by bar length relative to zero. Similarly, pairing two unrelated metrics on a dual-axis chart invites spurious visual correlations simply by tweaking the axis bounds. Reserve non-zero baselines for line charts where tiny fluctuations genuinely matter, and label the break transparently.',
    glossary: [
      { term: 'truncating', pt: 'truncando / cortando o início da escala sem partir do zero' },
      { term: 'spurious', pt: 'espúria / falsa ou enganosa na aparência' },
      { term: 'tweaking', pt: 'ajustando manualmente (aqui, manipulando os limites)' },
      { term: 'non-zero baselines', pt: 'linhas de base que não começam em zero' }
    ],
    readingTipPt:
      'Em críticas de visualização de dados, "spurious correlation" indica correlação falsa/ilusória. Note o contraste entre "bar chart" (onde truncar o eixo distorce o tamanho da barra) e "line chart" (onde a exceção exige rótulo transparente).',
    checkQuestion: {
      prompt: 'Por que o revisor condena o truncamento do eixo Y especificamente em gráficos de barras ("bar charts")?',
      options: [
        'Porque gráficos de barras não suportam rótulos numéricos nos eixos',
        'Porque pequenas oscilações nunca podem ser exibidas em gráficos de linha',
        'Porque os leitores julgam a magnitude pelo comprimento da barra em relação ao zero, exagerando diferenças pequenas',
        'Porque eixos iniciados em zero criam correlações espúrias em gráficos de eixo duplo'
      ],
      correctIndex: 2,
      explanation:
        '"Truncating the y-axis on a bar chart exaggerates minor differences because readers judge magnitude by bar length relative to zero."',
      errorCause: 'interpretation'
    }
  },
  {
    id: 'td-eda-story',
    area: 'BI & Estatística',
    level: 'B2',
    skillId: 'b2-inference',
    title: 'Análise Exploratória (EDA) e Data Storytelling Executivo',
    goalPt: 'Interpretar achados exploratórios, ressalvas metodológicas (caveats) e próximos passos proporcionais em memorandos executivos.',
    excerptTitle: 'EDA Memo — Churn Drivers & Executive Takeaway',
    excerptEn:
      'Exploratory analysis surfaced an unexpected drop-off right after the onboarding checklist: accounts that skip workspace integration churn at triple the baseline rate within 30 days. One caveat warrants attention before acting on this finding: self-selected power users may adopt integrations faster regardless of nudges. Even so, running a guided-setup pilot is a low-cost next step to validate causality.',
    glossary: [
      { term: 'surfaced', pt: 'trouxe à tona / revelou na análise' },
      { term: 'drop-off', pt: 'queda abrupta / abandono em uma etapa do funil' },
      { term: 'caveat', pt: 'ressalva / alerta importante antes de concluir' },
      { term: 'warrants attention', pt: 'merece / justifica atenção' }
    ],
    readingTipPt:
      'Em memorandos executivos de dados, "takeaway" é a conclusão central e "caveat" introduz a ressalva que evita conclusões precipitadas. Note "Even so" (= mesmo assim): ele conecta a ressalva a um piloto de baixo custo para validar causalidade.',
    checkQuestion: {
      prompt: 'Diante da ressalva ("caveat") levantada na análise exploratória, qual conclusão é sustentada pelo memorando?',
      options: [
        'Está comprovado que pular a integração causa diretamente 100% do churn em 30 dias',
        'O achado deve ser descartado por completo sem nenhum experimento adicional',
        'Usuários avançados (power users) nunca cancelam após concluir o onboarding',
        'A correlação pode refletir autosseleção de usuários avançados, mas ainda vale rodar um piloto guiado de baixo custo para testar causalidade'
      ],
      correctIndex: 3,
      explanation:
        '"self-selected power users may adopt integrations faster ... Even so, running a guided-setup pilot is a low-cost next step to validate causality."',
      errorCause: 'inference'
    }
  },
  {
    id: 'td-app-security',
    area: 'APIs & Backend',
    level: 'C1',
    skillId: 'c1-inversions',
    title: 'Inglês de Segurança de Aplicações (Advisories, OWASP, Least Privilege)',
    goalPt: 'Ler boletins de vulnerabilidade (CVEs), falhas OWASP, verificações de propriedade no servidor e contenção de impacto por menor privilégio.',
    excerptTitle: 'Security Advisory CVE-2026-4109 — Broken Object Level Authorization',
    excerptEn:
      'Unvalidated path parameters in `/v1/invoices/{id}` expose arbitrary tenant records to authenticated callers, constituting a classic OWASP Broken Object Level Authorization flaw. Remediation requires server-side ownership checks at the repository layer instead of relying solely on unguessable UUIDs. Should a service token still be compromised, adhering to the principle of least privilege sharply curtails the blast radius.',
    glossary: [
      { term: 'remediation', pt: 'correção definitiva da vulnerabilidade' },
      { term: 'ownership checks', pt: 'verificações de propriedade do recurso no servidor' },
      { term: 'principle of least privilege', pt: 'princípio do menor privilégio (acesso mínimo necessário)' },
      { term: 'curtails the blast radius', pt: 'reduz drasticamente o raio de impacto de um incidente' }
    ],
    readingTipPt:
      'Em advisories de segurança de nível C1, "Should + sujeito + verbo" equivale a "If ... should" (inversão condicional formal, NÃO uma pergunta). E guarde o léxico de AppSec: "remediation" (correção) e "blast radius" (alcance do dano).',
    checkQuestion: {
      prompt: 'Segundo o boletim de segurança, o que corrige a vulnerabilidade e qual é o papel do princípio do menor privilégio?',
      options: [
        'Trocar os IDs por UUIDs difíceis de adivinhar já resolve a falha e dispensa validações no servidor',
        'É preciso validar a propriedade do registro no servidor, e o menor privilégio reduz o raio de impacto caso um token de serviço seja comprometido',
        'A vulnerabilidade só afeta chamadas sem autenticação, pois UUIDs bloqueiam usuários logados',
        'O boletim pergunta se o token já foi comprometido antes de autorizar qualquer correção'
      ],
      correctIndex: 1,
      explanation:
        '"Remediation requires server-side ownership checks ... instead of relying solely on unguessable UUIDs. Should a service token still be compromised, adhering to the principle of least privilege sharply curtails the blast radius."',
      errorCause: 'grammar'
    }
  }
];
