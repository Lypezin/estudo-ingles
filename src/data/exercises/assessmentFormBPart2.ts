import { hydrateAssessmentItems, type ReservedAssessmentItem } from './assessmentMonthlyPart1';

// =============================================================================
// FORMULÁRIO B (RETESTE 100% INÉDITO) — PARTE 2
// MESES 7 A 12 (48) + TRIMESTRAIS Q1..Q4 (32) + FINAL CAPSTONE (12) = 92 ITENS
// =============================================================================
export const ASSESSMENT_FORM_B_MONTHS_7_TO_12_AND_QF: ReservedAssessmentItem[] = hydrateAssessmentItems([
  // -------------------- MÊS 7 FORM B (B2) --------------------
  [
    'asmt-m7b-1', 'month-7-b', 'Gramática receptiva', 'B2', 'b2-past-perfect', 'Past Perfect em incidente',
    'Relatório de plantão: "When the on-call analyst checked the warehouse at 07:00, the nightly ETL job had failed twice and triggered a fallback snapshot." O que ocorreu antes das 07h?',
    [
      'O analista disparou manualmente um snapshot emergencial após abrir o painel',
      'O pipeline noturno terminou com sucesso e gerou o snapshot de rotina',
      'O job noturno de ETL falhou duas vezes e acionou o snapshot de contingência',
      'O data warehouse ficou fora do ar somente depois da inspeção das 07h'
    ],
    2,
    '"Had failed twice and triggered" está no Past Perfect, marcando eventos concluídos antes de "checked" (07:00).',
    'verb_tense'
  ],
  [
    'asmt-m7b-2', 'month-7-b', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Dedução negativa no passado',
    'Série investigativa: "Elena can\'t have leaked the source code; her VPN credentials were revoked forty-eight hours before the breach." O que o falante conclui sobre Elena?',
    [
      'É praticamente impossível que Elena tenha vazado o código-fonte',
      'Elena provavelmente vazou o código usando a VPN dois dias antes',
      'Elena deveria ter revogado a própria VPN antes do vazamento',
      'Ainda há grande chance de Elena ter acessado o servidor no dia do ataque'
    ],
    0,
    '"Can\'t have + particípio" expressa dedução lógica forte de impossibilidade no passado ("não pode ter feito").',
    'verb_tense'
  ],
  [
    'asmt-m7b-3', 'month-7-b', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Vocabulário de infraestrutura',
    'Documentação de API: "Rate limiting helps mitigate burst traffic before latency crosses the 400 ms threshold." Qual é o sentido de "mitigate" e "threshold"?',
    [
      'Acelerar o tráfego de pico antes que a latência desapareça em 400 ms',
      'Eliminar completamente requisições acima de 400 ms sem deixar fila',
      'Duplicar a largura de banda quando o tempo de resposta cai abaixo de 400 ms',
      'Amenizar picos de tráfego antes que a latência ultrapasse o limite de 400 ms'
    ],
    3,
    '"Mitigate" = atenuar/reduzir o impacto; "threshold" = limiar/limite a partir do qual um efeito ou alerta ocorre.',
    'vocabulary'
  ],
  [
    'asmt-m7b-4', 'month-7-b', 'Vocabulário', 'B2', 'b2-idioms', 'Expressão idiomática de trabalho',
    'Reunião de sprint: "We can ship a smaller scope this sprint, as long as we don\'t cut corners on data validation." O que o tech lead rejeita?',
    [
      'Reduzir a quantidade de telas entregues nesta sprint',
      'Tomar atalhos descuidados que comprometam a validação de dados',
      'Adiar a validação de dados para uma etapa automatizada',
      'Dividir o escopo entre dois desenvolvedores de backend'
    ],
    1,
    '"Cut corners" = cortar caminho de forma apressada ou desleixada, sacrificando qualidade ou segurança.',
    'idiom'
  ],
  [
    'asmt-m7b-5', 'month-7-b', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Correlação vs. causalidade',
    'Relatório de BI: "Sales of cold-brew cans jumped alongside our app redesign, yet regional store audits showed that an unseasonable heatwave drove most of the surge." O que as auditorias esclarecem?',
    [
      'O pico de vendas foi puxado sobretudo pela onda de calor atípica, não pelo redesign do app',
      'O redesign do aplicativo foi a causa principal do aumento nas lojas físicas',
      'As lojas regionais não registraram crescimento nas vendas de café gelado',
      'A onda de calor derrubou o uso do aplicativo durante a campanha'
    ],
    0,
    '"Alongside" indica coincidência temporal, enquanto "drove most of the surge" aponta o verdadeiro fator causal.',
    'interpretation'
  ],
  [
    'asmt-m7b-6', 'month-7-b', 'Leitura e interpretação', 'B2', 'b2-reported-speech', 'Atribuição jornalística',
    'Notícia de tecnologia: "A rival studio allegedly poached two engine programmers using leaked compensation spreadsheets." Por que o texto emprega "allegedly"?',
    [
      'Para confirmar que a justiça já condenou o estúdio rival pelo vazamento',
      'Para indicar que os programadores pediram demissão por conta própria',
      'Para afirmar que a planilha de salários era pública e oficial',
      'Para sinalizar que se trata de uma acusação relatada, ainda sem comprovação definitiva'
    ],
    3,
    '"Allegedly" = supostamente / segundo relatos, usado para atribuir alegações não provadas em definitivo.',
    'inference'
  ],
  [
    'asmt-m7b-7', 'month-7-b', 'Jogos e diálogos', 'B2', 'b2-complex-structures', 'Descrição de equipamento',
    'Tooltip de RPG: "Equipped with the Ash Veil, the rogue remains undetected while crouching in shadows, losing stealth only upon firing a ranged weapon." O que quebra a furtividade do ladino?',
    [
      'Agachar-se em áreas sombreadas perto de guardas',
      'Equipar o Ash Veil antes de entrar em combate',
      'Disparar uma arma de longo alcance',
      'Movimentar-se devagar enquanto permanece agachado'
    ],
    2,
    '"Losing stealth only upon firing a ranged weapon" define o único gatilho que remove o estado furtivo.',
    'condition_exception'
  ],
  [
    'asmt-m7b-8', 'month-7-b', 'Jogos e diálogos', 'B2', 'b2-ambiguity', 'Polissemia de "charge"',
    'Cena de RPG: "The council charged Captain Vance with defending the eastern aqueduct, yet refused to grant him extra troops." Qual é o significado de "charged" aqui?',
    [
      'Cobrou uma taxa alta do capitão pelo uso do aqueduto',
      'Incumbiu / encarregou o capitão da responsabilidade de defender o aqueduto',
      'Atacou o capitão Vance por recusar reforços',
      'Recarregou as armas mágicas da tropa leste'
    ],
    1,
    '"Charge someone with + -ing" significa encarregar formalmente alguém de uma missão ou dever.',
    'vocabulary'
  ],

  // -------------------- MÊS 8 FORM B (B2) --------------------
  [
    'asmt-m8b-1', 'month-8-b', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Crítica no passado',
    'Postmortem de banco: "We shouldn\'t have dropped the legacy foreign key before confirming that every reporting script had switched to the new ID." O que essa frase revela?',
    [
      'A equipe manteve a chave antiga até todos os scripts migrarem',
      'Nenhum script de relatório dependia do identificador antigo',
      'A remoção da chave estrangeira ainda está planejada para a próxima semana',
      'A equipe removeu a chave antiga cedo demais, antes de validar todos os scripts'
    ],
    3,
    '"Shouldn\'t have + particípio" critica uma ação que de fato ocorreu no passado e gerou arrependimento.',
    'verb_tense'
  ],
  [
    'asmt-m8b-2', 'month-8-b', 'Gramática receptiva', 'B2', 'b2-complex-structures', 'Oração participial causal',
    'Artigo de engenharia: "Driven by rising cloud egress fees, several analytics startups have begun shifting archival tables back to on-premise servers." O que motivou a mudança?',
    [
      'A falta de espaço em servidores locais das startups',
      'O aumento nos custos de saída de dados (egress) na nuvem',
      'Uma exigência legal que proíbe tabelas arquivadas em nuvem',
      'A lentidão dos servidores locais em consultas analíticas'
    ],
    1,
    '"Driven by..." abre uma oração participial que explicita o fator impulsionador da decisão descrita em seguida.',
    'grammar'
  ],
  [
    'asmt-m8b-3', 'month-8-b', 'Vocabulário', 'B2', 'b2-semantic-nuances', 'Falso cognato avançado',
    'Documentação de SDK: "Before migrating to v4, review our comprehensive changelog covering breaking endpoints and deprecated headers." O que "comprehensive" significa?',
    [
      'Abrangente e completo, cobrindo todos os pontos relevantes',
      'Compreensivo e tolerante com erros de configuração',
      'Resumido em apenas três tópicos superficiais',
      'Opcional para quem usa endpoints antigos'
    ],
    0,
    '"Comprehensive" = completo/extenso (não confundir com "compreensivo", que em inglês seria "understanding").',
    'false_cognate'
  ],
  [
    'asmt-m8b-4', 'month-8-b', 'Vocabulário', 'B2', 'b2-ambiguity', 'Polissemia de "yield"',
    'Estudo de performance SQL: "Partitioning the transaction table by month yielded a 65% drop in query scan costs." O que "yielded" expressa nesta frase?',
    [
      'Exigiu um orçamento 65% maior para consultas mensais',
      'Cedeu prioridade para tabelas não particionadas',
      'Produziu / resultou em uma queda de 65% no custo de varredura',
      'Interrompeu temporariamente o particionamento da tabela'
    ],
    2,
    'Em textos técnicos e de dados, "yield" como verbo transitivo significa gerar ou produzir um resultado mensurável.',
    'vocabulary'
  ],
  [
    'asmt-m8b-5', 'month-8-b', 'Leitura e interpretação', 'B2', 'b2-inference', 'Inferência por contraste',
    'Estudo de caso: "Instead of buying an off-the-shelf dashboard, the bank commissioned a bespoke telemetry console tailored strictly to its own compliance rules." O que significa "bespoke"?',
    [
      'Gratuito e mantido por código aberto',
      'Feito sob medida / personalizado para uma necessidade específica',
      'Pronto de prateleira para qualquer empresa usar',
      'Desativado por incompatibilidade com normas internas'
    ],
    1,
    'O contraste com "off-the-shelf" (pronto de prateleira) e a pista "tailored strictly" revelam o sentido de "sob medida".',
    'inference'
  ],
  [
    'asmt-m8b-6', 'month-8-b', 'Leitura e interpretação', 'B2', 'b2-semantic-nuances', 'Referência former vs. latter',
    'Análise gráfica: "We benchmarked deferred rendering against forward rendering; while the former handles dozens of dynamic lights gracefully, the latter uses less video memory on older GPUs." Qual técnica consome menos memória de vídeo?',
    [
      'Forward rendering',
      'Deferred rendering',
      'Ambas consomem exatamente a mesma memória de vídeo',
      'Nenhuma das duas funciona em GPUs mais antigas'
    ],
    0,
    '"The former" retoma o primeiro termo citado (deferred rendering); "the latter" retoma o segundo (forward rendering).',
    'pronoun_ref'
  ],
  [
    'asmt-m8b-7', 'month-8-b', 'Jogos e diálogos', 'B2', 'b2-idioms', 'Expressão idiomática em série',
    'Série sci-fi: "Our docking chart is corrupted, so we\'ll have to wing it once we enter the asteroid belt." O que a tripulação precisará fazer?',
    [
      'Acionar as asas auxiliares da nave para frear',
      'Abortar a rota e esperar o envio de um mapa novo',
      'Seguir o piloto automático do plano original',
      'Improvisar a manobra na hora, sem um roteiro confiável'
    ],
    3,
    '"Wing it" = improvisar sem preparo prévio ou sem guia estruturado.',
    'idiom'
  ],
  [
    'asmt-m8b-8', 'month-8-b', 'Jogos e diálogos', 'B2', 'b2-reported-speech', 'Relato sob suspeita',
    'Diálogo de RPG: "The tavern keeper claimed he hadn\'t seen any hooded riders all evening, though fresh mud still clung to the stable gate." O que o contraste da frase sugere?',
    [
      'Que a chuva impediu qualquer cavaleiro de viajar naquela noite',
      'Que o taverneiro confirmou ter escondido os cavaleiros no estábulo',
      'Que o relato do taverneiro é suspeito diante do vestígio recente no portão',
      'Que o portão do estábulo não era aberto havia semanas'
    ],
    2,
    '"Claimed" distancia o narrador da fala, e "though fresh mud still clung..." apresenta indício físico que contradiz o relato.',
    'interpretation'
  ],

  // -------------------- MÊS 9 FORM B (B2) --------------------
  [
    'asmt-m9b-1', 'month-9-b', 'Gramática receptiva', 'B2', 'b2-past-perfect', 'Contração "\'d": had vs. would',
    'Filme dramático: "She\'d barely stepped onto the platform when the express train pulled away, so she\'d rather wait inside the cafe than freeze outside." Qual é a forma expandida de cada "\'d"?',
    [
      'Primeiro = "had" (Past Perfect); segundo = "would" ("would rather")',
      'Primeiro = "would"; segundo = "had"',
      'Ambos correspondem a "had"',
      'Ambos correspondem a "would"'
    ],
    0,
    '"\'d + particípio" ("stepped") expande para "had"; "\'d + rather + base" expande para "would".',
    'grammar'
  ],
  [
    'asmt-m9b-2', 'month-9-b', 'Gramática receptiva', 'B2', 'b2-complex-structures', 'Contraste técnico com whereas',
    'Especificação de dados: "Streaming ingestion handles malformed JSON records by routing them to a dead-letter queue, whereas batch imports abort the entire job upon encountering a single invalid row." O que ocorre quando uma importação em lote encontra uma linha inválida?',
    [
      'A linha inválida é enviada para a fila de revisão e o restante continua',
      'O sistema corrige automaticamente o formato JSON e conclui a carga',
      'Todo o job de importação em lote é interrompido imediatamente',
      'O processo ignora a linha com erro sem emitir nenhum aviso'
    ],
    2,
    '"Whereas" opõe o comportamento resiliente do streaming ao comportamento estrito do batch ("abort the entire job").',
    'condition_exception'
  ],
  [
    'asmt-m9b-3', 'month-9-b', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Vocabulário de mecânicas',
    'Guia de jogo de sobrevivência: "Once oxygen reserves are depleted, movement speed drops sharply until the diver reaches a pressurized airlock." O que "are depleted" indica?',
    [
      'As reservas de oxigênio duplicam ao entrar na água',
      'As reservas de oxigênio se esgotam completamente',
      'As reservas ficam estáveis em metade da capacidade',
      'O tanque de oxigênio passa a recarregar automaticamente'
    ],
    1,
    '"Depleted" = esgotado / exaurido após consumo contínuo.',
    'vocabulary'
  ],
  [
    'asmt-m9b-4', 'month-9-b', 'Vocabulário', 'B2', 'b2-semantic-nuances', 'Falso cognato "sympathetic"',
    'Crítica de série: "Although the antagonist commits ruthless acts, the script renders him surprisingly sympathetic by revealing the famine that shaped his youth." Como o roteiro torna o antagonista?',
    [
      'Divertido e extrovertido nas cenas de alívio cômico',
      'Completamente inocente de todos os crimes cometidos',
      'Frio e impossível de ser compreendido pela audiência',
      'Capaz de despertar empatia e compaixão no público'
    ],
    3,
    '"Sympathetic" refere-se a despertar simpatia moral/compaixão ou mostrar solidariedade, não a ser "simpático/amigável".',
    'false_cognate'
  ],
  [
    'asmt-m9b-5', 'month-9-b', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Viés de seleção em métricas',
    'Memorando de produto: "Our in-app satisfaction survey scored 4.8 out of 5, yet the prompt only appears after a customer completes a purchase without errors." Por que essa nota exige cautela?',
    [
      'Porque a escala máxima da pesquisa era 10 em vez de 5',
      'Porque clientes que concluem compras nunca respondem a pesquisas',
      'Porque a pesquisa exclui quem enfrentou falhas ou abandonou o fluxo antes de comprar',
      'Porque a nota 4,8 está abaixo do padrão mínimo de satisfação'
    ],
    2,
    'Exibir o questionário apenas após sucesso sem erros gera viés de seleção, ocultando usuários frustrados.',
    'interpretation'
  ],
  [
    'asmt-m9b-6', 'month-9-b', 'Leitura e interpretação', 'B2', 'b2-inference', 'Inferência lexical',
    'Revisão de SQL: "A cursory glance suggested the query was harmless, yet inspecting the execution plan revealed a full table scan across eighty million rows." Pelo contexto, o que é "a cursory glance"?',
    [
      'Uma auditoria profunda executada ao longo de horas',
      'Uma olhada rápida e superficial sem exame detalhado',
      'Um erro de sintaxe causado por cursor mal fechado',
      'Uma aprovação automática gerada pelo banco de dados'
    ],
    1,
    'O contraste com "yet inspecting the execution plan revealed..." mostra que "cursory" equivale a apressado/superficial.',
    'inference'
  ],
  [
    'asmt-m9b-7', 'month-9-b', 'Jogos e diálogos', 'B2', 'b2-idioms', 'Expressão idiomática "bite the bullet"',
    'Série de escritório tech: "The deprecated auth library loses security patches next month, so we might as well bite the bullet and upgrade this week." O que o engenheiro sugere?',
    [
      'Encarar logo a atualização trabalhosa que não dá mais para adiar',
      'Abandonar a biblioteca sem instalar nenhum substituto',
      'Esperar o fim dos patches de segurança para ver se algo falha',
      'Repassar a atualização para outra equipe sem avisar'
    ],
    0,
    '"Bite the bullet" = engolir o desconforto e enfrentar de uma vez uma tarefa difícil mas inevitável.',
    'idiom'
  ],
  [
    'asmt-m9b-8', 'month-9-b', 'Jogos e diálogos', 'B2', 'b2-ambiguity', 'Desambiguação de "draw"',
    'Log de combate: "Casting Taunt draws aggro from every nearby sentinel, freeing the healer to reposition behind the barricade." O que o verbo "draws" indica nessa mecânica?',
    [
      'Desenha um círculo protetor ao redor do curandeiro',
      'Encerra o combate em empate com os sentinelas',
      'Retira a barreira física do campo de batalha',
      'Atrai / puxa o foco ofensivo dos sentinelas próximos'
    ],
    3,
    'Em inglês e em RPGs, "draw attention/fire/aggro" significa atrair o foco ou os ataques inimigos para si.',
    'vocabulary'
  ],

  // -------------------- MÊS 10 FORM B (B2) --------------------
  [
    'asmt-m10b-1', 'month-10-b', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Especulação no passado',
    'Thriller policial: "He might\'ve left the encryption dongle at the airport lounge, or someone on the flight could\'ve slipped it from his coat pocket." O que "might\'ve" e "could\'ve" expressam?',
    [
      'Certeza absoluta de que houve furto dentro do avião',
      'Duas hipóteses plausíveis sobre o passado, sem confirmação definitiva',
      'Uma recomendação do que ele deveria fazer no próximo voo',
      'Fatos confirmados pelas câmeras do aeroporto'
    ],
    1,
    '"Might have / could have + particípio" introduzem possibilidades especulativas sobre um evento passado.',
    'verb_tense'
  ],
  [
    'asmt-m10b-2', 'month-10-b', 'Gramática receptiva', 'B2', 'b2-reported-speech', 'Verbos de relato com gerúndio',
    'Nota de imprensa: "The cloud vendor denied throttling third-party connectors, insisting instead that partner apps had exceeded published concurrency quotas." Qual foi a resposta da provedora?',
    [
      'Admitiu limitar os conectores externos por falta de capacidade',
      'Prometeu remover todas as cotas de concorrência para parceiros',
      'Afirmou que os aplicativos parceiros nunca atingiram os limites',
      'Negou restringir propositalmente os conectores e atribuiu o problema ao excesso de uso dos parceiros'
    ],
    3,
    '"Denied throttling" = negou estar limitando; "insisting instead that..." apresenta a contra-explicação atribuída aos parceiros.',
    'grammar'
  ],
  [
    'asmt-m10b-3', 'month-10-b', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Vocabulário analítico de dados',
    'Relatório de engenharia de dados: "Exporting metrics at hourly granularity doubled storage overhead without improving forecast accuracy." O que "granularity" e "overhead" significam aqui?',
    [
      'Velocidade de envio e ganho de compressão do banco',
      'Qualidade visual do gráfico e tempo médio de resposta',
      'Nível de detalhamento temporal e custo adicional de armazenamento',
      'Taxa de erro de previsão e número de usuários ativos'
    ],
    2,
    '"Granularity" = nível de detalhe dos dados; "overhead" = sobrecarga/custo extra de recursos.',
    'vocabulary'
  ],
  [
    'asmt-m10b-4', 'month-10-b', 'Vocabulário', 'B2', 'b2-semantic-nuances', 'Limites: at least vs. up to',
    'Review de GPU: "Enabling frame generation smooths camera pans, though it adds at least 18 ms of input latency and requires up to 1.5 GB of extra VRAM." Qual leitura dos números está correta?',
    [
      'O atraso extra é de 18 ms ou mais, e o consumo adicional de VRAM chega no máximo a 1,5 GB',
      'O atraso extra nunca passa de 18 ms, e a VRAM extra começa em 1,5 GB',
      'O recurso reduz a latência em 18 ms e libera 1,5 GB de VRAM',
      'Os valores são fixos em exatamente 18 ms e 1,5 GB em qualquer placa'
    ],
    0,
    '"At least 18 ms" estabelece piso mínimo (>= 18 ms); "up to 1.5 GB" estabelece teto máximo (<= 1,5 GB).',
    'quantity'
  ],
  [
    'asmt-m10b-5', 'month-10-b', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Efeito colateral em sistemas',
    'Blog de SRE: "Automated anomaly alerts dramatically shrink detection time; left untuned, however, alert fatigue soon trains engineers to mute the entire channel." Qual risco o autor destaca?',
    [
      'Alertas automáticos aumentam o tempo de detecção de incidentes',
      'Engenheiros nunca leem canais de monitoramento mesmo quando bem calibrados',
      'A calibração de alertas elimina a necessidade de monitoramento automático',
      'Sem ajuste fino, o excesso de alertas faz a equipe silenciar o canal por fadiga'
    ],
    3,
    '"Left untuned" = se deixados sem ajuste; "alert fatigue" leva ao efeito inverso de silenciar todo o canal.',
    'interpretation'
  ],
  [
    'asmt-m10b-6', 'month-10-b', 'Leitura e interpretação', 'B2', 'b2-complex-structures', 'Concessão com "albeit"',
    'Resenha de portátil: "The handheld runs modern open-world titles smoothly, albeit at reduced shadow resolution and a capped 40 Hz refresh rate." Qual é a função de "albeit" na frase?',
    [
      'Indicar que o console roda tudo no máximo sem nenhuma concessão',
      'Explicar a causa técnica pela qual os jogos travam',
      'Introduzir uma ressalva moderada sobre os ajustes gráficos exigidos',
      'Apresentar uma alternativa de outro fabricante'
    ],
    2,
    '"Albeit" equivale a "embora / ainda que" antes de expressões sem verbo, registrando uma ressalva importante.',
    'grammar'
  ],
  [
    'asmt-m10b-7', 'month-10-b', 'Jogos e diálogos', 'B2', 'b2-idioms', 'Expressão idiomática "cut some slack"',
    'Diálogo de série: "Cut the new analyst some slack — it\'s only her first week wrestling with that legacy SQL schema." O que o falante pede?',
    [
      'Que transfiram a analista para outro projeto hoje mesmo',
      'Que tenham mais paciência e peguem mais leve com a analista nova',
      'Que cortem o acesso dela ao banco de dados legado',
      'Que reduzam o prazo de entrega da consulta SQL'
    ],
    1,
    '"Cut someone some slack" = dar um desconto / ser menos rígido com alguém diante de circunstâncias difíceis.',
    'idiom'
  ],
  [
    'asmt-m10b-8', 'month-10-b', 'Jogos e diálogos', 'B2', 'b2-inference', 'Mecânica condicional em roguelike',
    'Relíquia de roguelike: "Cursed Hourglass: Halves all spell cooldowns, yet every third cast drains 15% of maximum health unless shielded by an active ward." Quando o jogador evita a perda de vida?',
    [
      'Quando mantém uma proteção ativa (ward) no momento da terceira magia',
      'Sempre que lança apenas duas magias por turno com recarga normal',
      'Quando sua vida máxima está abaixo de 15%',
      'Nunca — a terceira magia sempre remove 15% da vida sem exceção'
    ],
    0,
    '"Unless shielded by an active ward" estabelece a condição exata que neutraliza o custo de vida na terceira conjuração.',
    'condition_exception'
  ],

  // -------------------- MÊS 11 FORM B (C1) --------------------
  [
    'asmt-m11b-1', 'month-11-b', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão enfática "Not only did"',
    'Retrospectiva técnica: "Not only did the schema normalization eliminate duplicate customer rows, but it also cut nightly backup windows in half." O que essa inversão comunica?',
    [
      'Ênfase em dois ganhos cumulativos: fim de duplicatas e redução pela metade no tempo de backup',
      'Uma pergunta retórica duvidando da eficácia da normalização',
      'Que as duplicatas sumiram, mas o tempo de backup dobrou',
      'Que a normalização ainda não foi aplicada em produção'
    ],
    0,
    'A inversão "Not only + auxiliar + sujeito + verbo" não é pergunta: reforça dramaticamente dois resultados positivos somados.',
    'grammar'
  ],
  [
    'asmt-m11b-2', 'month-11-b', 'Gramática receptiva', 'C1', 'c1-emphatic', 'Elipse rápida em legenda C1',
    'Diálogo acelerado de série policial: "Already checked the freight manifests — nothing matches the serial numbers. Might as well pull the harbor camera footage before it overwrites." O que o detetive resolve fazer?',
    [
      'Reexaminar os manifestos de carga desde o início',
      'Apagar as imagens do porto antes que sejam sobrescritas',
      'Desistir da investigação porque os números não bateram',
      'Puxar as gravações das câmeras do porto antes que o sistema as sobrescreva'
    ],
    3,
    'Elipse típica de fala rápida: "[I] already checked..." e "[We] might as well pull..." = já que estamos aqui, melhor puxar logo.',
    'grammar'
  ],
  [
    'asmt-m11b-3', 'month-11-b', 'Vocabulário', 'C1', 'c1-figurative', 'Verbo metafórico "gloss over"',
    'Crítica de produto: "The polished launch keynote glossed over the fact that offline export remains locked behind an enterprise tier." O que a apresentação fez com esse detalhe?',
    [
      'Explicou em detalhes técnicos por que o recurso exige plano corporativo',
      'Anunciou a liberação gratuita da exportação offline para todos',
      'Passou por cima de forma superficial, disfarçando uma limitação incômoda',
      'Destacou a restrição como principal novidade do evento'
    ],
    2,
    '"Gloss over" = encobrir ou minimizar rapidamente um ponto desfavorável sem dar explicação honesta.',
    'literal_translation'
  ],
  [
    'asmt-m11b-4', 'month-11-b', 'Vocabulário', 'C1', 'c1-collocations', 'Colocações "at stake" e "in the long run"',
    'RFC de arquitetura: "Skipping automated contract tests saves an afternoon now, yet puts cross-team velocity at stake in the long run." Qual é o aviso do documento?',
    [
      'Testes de contrato consomem tempo demais sem trazer benefícios futuros',
      'Pular testes economiza hoje, mas coloca em risco a velocidade entre equipes a longo prazo',
      'A velocidade entre equipes melhora imediatamente quando os testes são removidos',
      'O time deve rodar testes apenas uma vez por trimestre'
    ],
    1,
    '"Put X at stake" = colocar X em risco/em jogo; "in the long run" = no longo prazo.',
    'idiom'
  ],
  [
    'asmt-m11b-5', 'month-11-b', 'Leitura e interpretação', 'C1', 'c1-technical-academic', 'Precisão em RFC de sistemas',
    'RFC de pagamentos: "Idempotency keys do not prevent duplicate network requests from arriving; rather, they ensure that replaying the same request produces no unintended side effects." Segundo o texto, o que as chaves garantem?',
    [
      'Que a rede bloqueia automaticamente qualquer pacote repetido antes do servidor',
      'Que toda requisição duplicada gera uma cobrança nova rastreável',
      'Que clientes móveis não precisam reenviar requisições após queda de sinal',
      'Que o reenvio da mesma requisição não provoque efeitos colaterais indesejados'
    ],
    3,
    'O trecho contrasta o que a chave NÃO faz (impedir chegada) com o que ela garante (reexecução segura sem duplicar efeitos).',
    'interpretation'
  ],
  [
    'asmt-m11b-6', 'month-11-b', 'Leitura e interpretação', 'C1', 'c1-implicit-meaning', 'Contradição implícita',
    'Crônica corporativa: "Three executives praised the open-plan floor during the town hall, yet each quietly booked a soundproof conference pod from nine to five every day." O que o texto deixa implícito?',
    [
      'Os executivos defendem o escritório aberto no discurso, mas evitam trabalhar nele na prática',
      'As cabines à prova de som foram instaladas apenas para reuniões com clientes',
      'Os executivos passaram o dia inteiro conversando no salão aberto',
      'Os funcionários proibiram os diretores de usar as mesas compartilhadas'
    ],
    0,
    'A oposição entre elogiar em público e reservar cabines isoladas das 9h às 17h expõe hipocrisia sem precisar nomeá-la.',
    'inference'
  ],
  [
    'asmt-m11b-7', 'month-11-b', 'Jogos e diálogos', 'C1', 'c1-register', 'Inglês britânico coloquial',
    'Série britânica: "I reckon we\'re all knackered after that twelve-hour shift, and Sam\'s properly gutted that the patch got pushed back again." Como estão a equipe e o Sam?',
    [
      'A equipe está animada com o turno extra e Sam comemorou o adiamento',
      'A equipe desistiu do projeto e Sam removeu o patch por engano',
      'A equipe está exausta após o turno e Sam está arrasado por mais um adiamento',
      'A equipe não sabe quem fez o turno e Sam quer adiar ainda mais'
    ],
    2,
    'Vocabulário UK clássico: "reckon" = achar/supor; "knackered" = exausto; "gutted" = arrasado/muito decepcionado.',
    'vocabulary'
  ],
  [
    'asmt-m11b-8', 'month-11-b', 'Jogos e diálogos', 'C1', 'c1-subtext', 'Evasiva em interrogatório',
    'Drama investigativo: "Detective: \'Where were you when the vault alarm went off?\' — CFO: \'Look, I\'ve spent fifteen years building trust with our shareholders; isn\'t that what really matters here?\'" Que manobra retórica o CFO utiliza?',
    [
      'Confessa que estava no cofre conferindo relatórios trimestrais',
      'Desvia da pergunta objetiva apelando ao próprio histórico para evitar responder onde estava',
      'Apresenta um álibi verificável confirmado pelos acionistas',
      'Acusa o detetive de desconhecer o balanço financeiro da empresa'
    ],
    1,
    'Ao responder uma pergunta factual com um apelo moral ("isn\'t that what really matters?"), o personagem esquiva-se do álibi.',
    'inference'
  ],

  // -------------------- MÊS 12 FORM B (C1) --------------------
  [
    'asmt-m12b-1', 'month-12-b', 'Gramática receptiva', 'C1', 'c1-emphatic', 'Cleft enfática causal',
    'Análise de engenharia: "It is precisely because the parser validates tokens lazily that corrupted rows only surface during export." Por que as linhas corrompidas só aparecem na exportação?',
    [
      'Porque a exportação corrompe linhas que já haviam sido validadas',
      'Porque o parser desativa completamente qualquer checagem de tokens',
      'Exatamente porque o parser faz validação tardia (lazy), adiando o erro até a exportação',
      'Porque apenas usuários externos conseguem acionar o parser'
    ],
    2,
    '"It is precisely because X that Y" coloca foco causal absoluto em X como explicação direta de Y.',
    'grammar'
  ],
  [
    'asmt-m12b-2', 'month-12-b', 'Gramática receptiva', 'C1', 'c1-inversions', 'Condicional formal invertida',
    'Relatório de IA e dados: "Had the committee audited the training corpus prior to release, the geographic skew would have been caught before deployment." O que realmente aconteceu?',
    [
      'O comitê auditou o corpus antes do lançamento e corrigiu o viés geográfico',
      'O comitê não auditou o corpus antes de lançar, deixando o viés passar para produção',
      'O viés geográfico só surgiu meses após a auditoria concluída',
      'O lançamento foi cancelado assim que a auditoria começou'
    ],
    1,
    '"Had the committee audited..." equivale formalmente a "If the committee had audited...", descrevendo passado não ocorrido.',
    'condition_exception'
  ],
  [
    'asmt-m12b-3', 'month-12-b', 'Vocabulário', 'C1', 'c1-figurative', 'Verbos metafóricos "backfire" e "compound"',
    'Postmortem: "Attempting to patch the race condition with a global lock backfired, compounding tail latency across every checkout node." Qual foi o efeito do lock global?',
    [
      'Saiu pela culatra e agravou ainda mais a latência de cauda em todos os nós de checkout',
      'Resolveu a condição de corrida e estabilizou a latência nos horários de pico',
      'Afetou apenas um nó secundário sem impacto no checkout',
      'Reduziu o número de nós necessários para processar pagamentos'
    ],
    0,
    '"Backfire" = produzir o efeito oposto ao desejado; "compound" (verbo) = agravar um problema somando outro.',
    'vocabulary'
  ],
  [
    'asmt-m12b-4', 'month-12-b', 'Vocabulário', 'C1', 'c1-collocations', 'Colocações "on the verge of" e "nothing short of"',
    'Documentário sobre estúdios indie: "By winter the studio was on the verge of insolvency, making the sleeper hit\'s reception nothing short of miraculous." O que a frase afirma?',
    [
      'O estúdio tinha caixa sobrando e esperava um sucesso imediato',
      'O lançamento fracassou no inverno por falta de divulgação',
      'A recepção do jogo foi tímida, insuficiente para evitar a falência',
      'O estúdio estava à beira da insolvência, e o sucesso inesperado foi nada menos que milagroso'
    ],
    3,
    '"On the verge of" = à beira de; "nothing short of" = nada menos do que (intensificador de alto impacto).',
    'idiom'
  ],
  [
    'asmt-m12b-5', 'month-12-b', 'Leitura e interpretação', 'C1', 'c1-technical-academic', 'Tese de ensaio técnico',
    'Ensaio de software: "Premature abstraction rarely saves keystrokes; more often, it fossilizes early misunderstandings into layers that every subsequent feature must work around." Qual é a tese do autor?',
    [
      'Criar camadas abstratas desde o primeiro dia sempre acelera recursos futuros',
      'Abstrair cedo demais costuma cristalizar suposições iniciais equivocadas que travam a evolução do sistema',
      'Sistemas modernos não devem usar abstrações em nenhuma etapa',
      'O principal custo de uma abstração está apenas na quantidade de teclas digitadas'
    ],
    1,
    '"Fossilizes early misunderstandings" critica o engessamento causado por abstrair antes de compreender o domínio.',
    'interpretation'
  ],
  [
    'asmt-m12b-6', 'month-12-b', 'Leitura e interpretação', 'C1', 'c1-complex-narratives', 'Narrador não confiável em RPG',
    'Diário de RPG literário: "I assured the magistrates that I burned the ledger solely to protect the apprentices from gossip — the fact that my own guild dues vanished in the ashes was, of course, pure misfortune." O que o leitor percebe?',
    [
      'O narrador agiu por altruísmo puro e se prejudicou ao perder seus recibos',
      'Os aprendizes queimaram o livro para incriminar o narrador',
      'O narrador tenta disfarçar com cinismo o fato de ter destruído registros das próprias dívidas',
      'Os magistrados ordenaram oficialmente a queima do registro'
    ],
    2,
    'O comentário irônico "was, of course, pure misfortune" entrega o interesse oculto do narrador não confiável.',
    'inference'
  ],
  [
    'asmt-m12b-7', 'month-12-b', 'Jogos e diálogos', 'C1', 'c1-irony-sarcasm', 'Cortesia indireta "Would you mind"',
    'Cena de drama corporativo: "Colleague A: \'Would you mind sharing the raw SQL query before the client call?\' — Colleague B: \'Not at all — I\'ll send it straight over.\'" Qual foi a reação do colega B?',
    [
      'Recusou educadamente compartilhar a consulta antes da reunião',
      'Ficou irritado e pediu para o cliente esperar até amanhã',
      'Respondeu que não tem acesso à consulta SQL original',
      'Aceitou sem nenhum incômodo e avisou que vai enviar imediatamente'
    ],
    3,
    'Diante de "Would you mind...?" ("você se importaria?"), "Not at all" significa "de modo algum" — ou seja, concordância total.',
    'sarcasm'
  ],
  [
    'asmt-m12b-8', 'month-12-b', 'Jogos e diálogos', 'C1', 'c1-register', 'Gírias atuais em podcast tech',
    'Podcast de games: "That third-party launcher looks pretty sketchy, so sticking with the official client is a no-brainer — though I\'m lowkey impressed by its mod browser." Qual é a opinião do apresentador?',
    [
      'Acha o launcher alternativo suspeito e prefere sem dúvida o oficial, mas admite certa admiração discreta pelo navegador de mods',
      'Recomenda migrar imediatamente para o launcher alternativo por ser mais seguro',
      'Considera o navegador de mods confuso e mal desenhado',
      'Diz que escolher entre os dois clientes exige uma análise muito difícil'
    ],
    0,
    '"Sketchy" = duvidoso/suspeito; "no-brainer" = escolha óbvia; "lowkey impressed" = discretamente impressionado.',
    'vocabulary'
  ],

  // -------------------- TRIMESTRAL Q1 FORM B (A2) --------------------
  [
    'asmt-q1b-1', 'q-1-b', 'Gramática receptiva', 'A2', 'a2-irregular-verbs', 'Verbos irregulares no passado',
    'Recado de equipe: "Rafael brought his mechanical keyboard to the office, left the USB receiver at home, and found a spare cable in the storage closet." O que ficou na casa de Rafael?',
    [
      'O teclado mecânico',
      'O cabo reserva do armário',
      'O monitor do escritório',
      'O receptor USB'
    ],
    3,
    '"Brought" (trouxe), "left" (deixou) e "found" (encontrou) mostram que o receptor USB ficou em casa.',
    'verb_tense'
  ],
  [
    'asmt-q1b-2', 'q-1-b', 'Gramática receptiva', 'A2', 'a2-future', 'Won\'t vs. want e about to',
    'Aviso do sistema: "The backup is about to finish, so the screen won\'t lock for the next two minutes." O que o aviso informa?',
    [
      'O backup está prestes a terminar e a tela não vai bloquear nos próximos dois minutos',
      'O backup quer terminar, mas a tela vai bloquear em dois minutos',
      'O backup já foi cancelado há dois minutos',
      'A tela bloqueou antes do início do backup'
    ],
    0,
    '"Be about to" = estar prestes a; "won\'t" = will not (não vai), nunca confundir com "want" (querer).',
    'negation'
  ],
  [
    'asmt-q1b-3', 'q-1-b', 'Vocabulário', 'A2', 'a2-connectors', 'Finalidade e resultado',
    'Diário de dados: "Bruno exported the table to CSV so he could inspect the dates offline during his flight." Por que Bruno gerou o arquivo CSV?',
    [
      'Porque o formato CSV é exigido pela companhia aérea',
      'Porque perdeu o acesso ao arquivo durante o voo',
      'Para conseguir examinar as datas sem internet durante a viagem',
      'Para apagar as colunas de data antes de embarcar'
    ],
    2,
    '"So he could..." expressa o objetivo/finalidade prática da exportação.',
    'grammar'
  ],
  [
    'asmt-q1b-4', 'q-1-b', 'Vocabulário', 'A2', 'a2-present-continuous', 'Verbo -ING como sujeito',
    'Dica de estudo: "Reading item tooltips out loud takes five extra seconds, yet it helps new terms stick faster." A que se refere o verbo "takes"?',
    [
      'Apenas aos cinco segundos finais da partida',
      'Ao hábito de ler descrições de itens em voz alta',
      'À tradução automática dos menus do jogo',
      'Aos termos novos que já foram esquecidos'
    ],
    1,
    '"Reading item tooltips out loud" funciona como substantivo/sujeito singular ("ler ... leva cinco segundos extras").',
    'grammar'
  ],
  [
    'asmt-q1b-5', 'q-1-b', 'Leitura e interpretação', 'A2', 'a2-simple-past', 'Narrativa curta no passado',
    'Relato: "Yesterday evening, Maya tried two free puzzle games. She closed the first after ten minutes because the text was tiny, but she played the second until midnight." Por que Maya fechou o primeiro jogo?',
    [
      'Porque o jogo era pago após dez minutos',
      'Porque ela terminou todas as fases antes da meia-noite',
      'Porque as letras do texto eram muito pequenas',
      'Porque o computador desligou sozinho'
    ],
    2,
    '"Because the text was tiny" explica diretamente o motivo de fechar o primeiro jogo.',
    'interpretation'
  ],
  [
    'asmt-q1b-6', 'q-1-b', 'Leitura e interpretação', 'A2', 'a2-comparatives', 'Comparação técnica',
    'Resumo de hardware: "The new SSD is twice as fast as the old drive, runs cooler under load, and costs slightly less." Qual frase resume corretamente o novo SSD?',
    [
      'Tem o dobro da velocidade do antigo, esquenta menos sob carga e custa um pouco menos',
      'É metade da velocidade do antigo, porém aquece mais',
      'Custa o dobro do disco antigo por ser mais silencioso',
      'Tem a mesma velocidade do antigo e exige refrigeração extra'
    ],
    0,
    '"Twice as fast" = duas vezes mais rápido; "cooler" = mais frio; "slightly less" = um pouco menos.',
    'detail_attention'
  ],
  [
    'asmt-q1b-7', 'q-1-b', 'Jogos e diálogos', 'A2', 'a2-wh-questions', 'Perguntas com How',
    'Chat de jogo co-op: "How come the north bridge is closed? How long until the repair crew finishes?" O que o jogador quer saber?',
    [
      'Quantos operários trabalham na ponte e onde comprar ferramentas',
      'Por que a ponte norte está fechada e quanto tempo falta para a equipe terminar',
      'A distância até a ponte norte e se ela já reabriu ontem',
      'De quem é a ponte e com que frequência ela fecha'
    ],
    1,
    '"How come...?" = por que (informal); "How long...?" = quanto tempo.',
    'grammar'
  ],
  [
    'asmt-q1b-8', 'q-1-b', 'Jogos e diálogos', 'A2', 'a2-superlatives', 'Comparação de equipamentos',
    'Loja de RPG: "Oak Staff: 12 Magic, Lightest · Crystal Rod: 20 Magic, Most expensive · Runed Wand: 16 Magic, Fastest cast." Qual item lança feitiços mais rápido?',
    [
      'Oak Staff',
      'Crystal Rod',
      'Todos têm a mesma velocidade de lançamento',
      'Runed Wand'
    ],
    3,
    '"Fastest cast" (superlativo de fast) pertence exclusivamente à Runed Wand.',
    'detail_attention'
  ],

  // -------------------- TRIMESTRAL Q2 FORM B (B1) --------------------
  [
    'asmt-q2b-1', 'q-2-b', 'Gramática receptiva', 'B1', 'b1-present-perfect', 'Present Perfect: just e yet',
    'Nota de comunidade: "The indie studio has just pushed the co-op hotfix to Steam, though console players haven\'t received the update yet." Qual é a situação atual do hotfix?',
    [
      'Apenas os jogadores de console receberam a correção até agora',
      'O hotfix acabou de sair no Steam, enquanto os consoles ainda não receberam a atualização',
      'Nenhuma plataforma recebeu a correção porque o lançamento foi adiado',
      'Tanto o Steam quanto os consoles já baixaram o hotfix na semana passada'
    ],
    1,
    '"Has just pushed" marca ação recém-concluída ("acabou de enviar"); "haven\'t received ... yet" indica que ainda não chegou.',
    'verb_tense'
  ],
  [
    'asmt-q2b-2', 'q-2-b', 'Gramática receptiva', 'B1', 'b1-relative-clauses', 'Omissão de pronome relativo',
    'Nota de BI: "The dashboard filter the analyst built last Tuesday broke after the date column changed format." O que deixou de funcionar?',
    [
      'A tabela inteira construída na terça passada',
      'O computador do analista durante a alteração da coluna',
      'O filtro de painel criado pelo analista na terça-feira passada',
      'O novo formato de data configurado na quarta-feira'
    ],
    2,
    'Há um "that" implícito: "The dashboard filter [that] the analyst built last Tuesday" é o sujeito completo de "broke".',
    'grammar'
  ],
  [
    'asmt-q2b-3', 'q-2-b', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verbs em narrativa',
    'Diálogo de série: "We tried three shortcuts through the canyon and ended up right back at the guard post, so now we need to figure out another route." O que aconteceu com o grupo?',
    [
      'Acabaram voltando ao posto da guarda e agora precisam descobrir outro caminho',
      'Conseguiram atravessar o cânion pelo terceiro atalho sem problemas',
      'Desistiram de procurar rotas e se renderam aos guardas',
      'Desenharam três mapas novos dentro do posto da guarda'
    ],
    0,
    '"End up" = acabar indo parar em certo estado/lugar; "figure out" = descobrir/encontrar solução.',
    'phrasal_verb'
  ],
  [
    'asmt-q2b-4', 'q-2-b', 'Vocabulário', 'B1', 'b1-contrast-connectors', '"Though" no final da frase',
    'Comentário sobre filme: "The audio mix sounded muddy in the opening chase. The lead actress carried the whole third act, though." Qual sentido "though" adiciona à segunda frase?',
    [
      'Indica que o terceiro ato também teve problemas graves',
      'Mostra que a atriz principal saiu do filme antes do fim',
      'Explica a causa técnica da mixagem abafada na abertura',
      'Marca contraste positivo ("porém / ainda assim"), elogiando a atuação no terceiro ato'
    ],
    3,
    'No fim da frase em diálogos e reviews, "though" funciona como "porém / contudo", suavizando a crítica anterior.',
    'interpretation'
  ],
  [
    'asmt-q2b-5', 'q-2-b', 'Leitura e interpretação', 'B1', 'b1-past-continuous', 'Ações simultâneas no passado',
    'Relatório técnico: "Two background workers were exporting monthly invoices while the DBA was running a schema vacuum, causing disk I/O to spike." Por que houve pico de I/O em disco?',
    [
      'Porque a exportação de faturas e o vacuum do banco rodaram simultaneamente',
      'Porque o DBA cancelou a exportação antes de iniciar o vacuum',
      'Porque os workers pararam de gravar faturas durante o mês',
      'Porque o disco já estava cheio antes dos processos começarem'
    ],
    0,
    '"Were exporting ... while ... was running" descreve duas operações pesadas ocorrendo em paralelo.',
    'verb_tense'
  ],
  [
    'asmt-q2b-6', 'q-2-b', 'Leitura e interpretação', 'B1', 'b1-cause-effect', 'Sequência cronológica em runbook',
    'Guia de deploy: "Snapshot the primary database prior to running the script; as soon as health checks turn green, re-enable external webhooks." Qual é a ordem correta das ações?',
    [
      'Rodar o script, reativar webhooks e só depois tirar o snapshot',
      'Reativar webhooks, aguardar os health checks e tirar o snapshot',
      'Tirar o snapshot, reativar webhooks e depois rodar o script',
      'Tirar o snapshot, rodar o script e reativar webhooks assim que os health checks ficarem verdes'
    ],
    3,
    '"Prior to" = antes de; "as soon as" = logo que / assim que, fixando a sequência exata em três passos.',
    'detail_attention'
  ],
  [
    'asmt-q2b-7', 'q-2-b', 'Jogos e diálogos', 'B1', 'b1-conditionals', 'Prevenção com "in case"',
    'Dica de RPG de sobrevivência: "Pack two thermal flares in case the blizzard hits before you reach the ridge." Quando o jogador deve guardar os sinalizadores?',
    [
      'Somente depois que a nevasca já tiver começado',
      'Apenas se chegar à crista da montanha sem nevasca',
      'Antes de sair, por precaução, para o caso de a nevasca atingir no caminho',
      'Nunca, pois os sinalizadores atraem tempestades'
    ],
    2,
    '"In case" indica ação preventiva feita antecipadamente, diferindo de "if" (reagir apenas se ocorrer).',
    'condition_exception'
  ],
  [
    'asmt-q2b-8', 'q-2-b', 'Jogos e diálogos', 'B1', 'b1-modals', 'Alerta urgente com "had better"',
    'Filme de ação: "You\'d better mute that tracker before we cross the checkpoint, or every drone on this block will ping us." O que "You\'d better mute" expressa?',
    [
      'Uma preferência leve que pode ser ignorada sem consequências',
      'Um aviso firme e urgente para silenciar o rastreador antes do bloqueio',
      'Uma lembrança de que o rastreador já foi silenciado ontem',
      'Um elogio ao alcance dos drones de vigilância'
    ],
    1,
    '"You\'d better + verbo" = é melhor você fazer isso (alerta forte ligado a consequência imediata se não cumprir).',
    'grammar'
  ],

  // -------------------- TRIMESTRAL Q3 FORM B (B2) --------------------
  [
    'asmt-q3b-1', 'q-3-b', 'Gramática receptiva', 'B2', 'b2-past-perfect', 'Cronologia de segurança',
    'Relatório de incidente: "Before the firewall rules updated at 02:15, the botnet had already rotated through forty residential proxies." O que aconteceu primeiro?',
    [
      'As regras de firewall foram atualizadas às 02h15',
      'Os quarenta proxies residenciais foram bloqueados antes da invasão',
      'A botnet já havia alternado entre quarenta proxies residenciais',
      'A equipe desligou o firewall após detectar os proxies'
    ],
    2,
    '"Had already rotated" (Past Perfect) ocorreu antes do marco "updated at 02:15".',
    'verb_tense'
  ],
  [
    'asmt-q3b-2', 'q-3-b', 'Gramática receptiva', 'B2', 'b2-complex-structures', 'Oração participial como sujeito',
    'Artigo de performance: "Relying solely on average response times hides the slowest 1% of users who actually abandon checkout." Qual crítica o texto faz?',
    [
      'Olhar apenas o tempo médio de resposta mascara o 1% mais lento que de fato abandona o checkout',
      'O tempo médio de resposta sempre reflete com fidelidade quem abandona a compra',
      'Apenas 1% dos usuários utiliza o checkout sem problemas de lentidão',
      'Métricas de latência não têm relação com abandono de carrinho'
    ],
    0,
    '"Relying solely on..." atua como sujeito resumido da crítica à média simples frente aos percentis altos (p99).',
    'grammar'
  ],
  [
    'asmt-q3b-3', 'q-3-b', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Vocabulário de ciclo de API',
    'Changelog de plataforma: "Starting in Q4, we will deprecate v1 batch endpoints and remove redundant polling workers from the sync service." O que a equipe fará no 4º trimestre?',
    [
      'Reescrever os endpoints v1 para dobrar o volume de consultas',
      'Adicionar mais workers de polling para reforçar a sincronização',
      'Tornar os endpoints v1 obrigatórios para todos os clientes novos',
      'Marcar os endpoints v1 como obsoletos para descontinuação e retirar workers redundantes'
    ],
    3,
    '"Deprecate" = marcar para descontinuação gradual; "redundant" = redundante/supérfluo por duplicar função existente.',
    'vocabulary'
  ],
  [
    'asmt-q3b-4', 'q-3-b', 'Vocabulário', 'B2', 'b2-semantic-nuances', 'Falso cognato "eventually"',
    'Documentário de engenharia: "The prototypes crashed repeatedly in spring, yet the firmware team eventually stabilized frame pacing by October." O que "eventually" significa aqui?',
    [
      'Ocasionalmente, apenas em dias de pouco uso',
      'Por fim / ao final do processo, depois de insistência',
      'Instantaneamente, logo na primeira tentativa da primavera',
      'Teoricamente, sem confirmação prática até outubro'
    ],
    1,
    'Falso cognato frequente: "eventually" = finalmente / acabou acontecendo após um período (nunca "eventualmente").',
    'false_cognate'
  ],
  [
    'asmt-q3b-5', 'q-3-b', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Argumento vs. evidência de UX',
    'Ensaio de UX: "Proponents argue that infinite scroll boosts discovery; however, usability tests consistently reveal that users struggle to relocate previously viewed items without pagination." O que os testes mostram?',
    [
      'Que a rolagem infinita facilita voltar exatamente ao item visto minutos antes',
      'Que usuários preferem páginas sem nenhum tipo de histórico visual',
      'Que a paginação reduz a velocidade de carregamento em todos os testes',
      'Que, sem paginação, usuários têm dificuldade recorrente para reencontrar itens já vistos'
    ],
    3,
    '"However, usability tests consistently reveal..." apresenta evidência empírica que contrapõe o argumento inicial.',
    'interpretation'
  ],
  [
    'asmt-q3b-6', 'q-3-b', 'Leitura e interpretação', 'B2', 'b2-ambiguity', 'Desambiguação de "since"',
    'Documentação técnica: "Since JSON lacks a native date type, all timestamps must be serialized in ISO-8601 UTC format." Qual é o papel de "Since" nesta frase?',
    [
      'Indicar um ponto de partida no tempo ("desde que o JSON foi criado")',
      'Introduzir uma justificativa causal ("já que / uma vez que o JSON não possui tipo nativo de data")',
      'Estabelecer uma exceção opcional para datas locais',
      'Comparar o formato ISO-8601 com formatos antigos'
    ],
    1,
    'Quando seguido de fato explicativo no presente ("lacks"), "since" atua como conjunção causal ("uma vez que").',
    'grammar'
  ],
  [
    'asmt-q3b-7', 'q-3-b', 'Jogos e diálogos', 'B2', 'b2-idioms', 'Expressão idiomática "silver lining"',
    'Entrevista com dev indie: "Losing our original publisher delayed launch by six months; the silver lining was keeping full ownership of the IP." O que significa "the silver lining"?',
    [
      'O aspecto positivo encontrado dentro de uma situação desfavorável',
      'A cláusula financeira que gerou prejuízo no contrato',
      'O prazo extra cobrado pela distribuidora original',
      'A mudança no estilo artístico do jogo durante o atraso'
    ],
    0,
    '"Silver lining" = o lado bom ou consolo valioso escondido em um revés.',
    'idiom'
  ],
  [
    'asmt-q3b-8', 'q-3-b', 'Jogos e diálogos', 'B2', 'b2-reported-speech', 'Boato vs. prova em diálogo',
    'Intendente de RPG: "Word from the docks is that the smugglers paid off the harbor inspector — though nobody\'s produced a single receipt yet." Como o intendente trata essa informação?',
    [
      'Como fato judicialmente comprovado com recibos assinados',
      'Como uma confissão direta feita pelo próprio inspetor do porto',
      'Como um rumor vindo do cais que ainda carece de qualquer prova concreta',
      'Como uma ordem oficial para prender os contrabandistas hoje'
    ],
    2,
    '"Word from the docks is..." sinaliza boato, reforçado pela ressalva "nobody\'s produced a single receipt yet".',
    'interpretation'
  ],

  // -------------------- TRIMESTRAL Q4 FORM B (C1) --------------------
  [
    'asmt-q4b-1', 'q-4-b', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão "Hardly had... when"',
    'Thriller corporativo: "Hardly had the whistle-blower uploaded the encrypted archive when her corporate badge stopped working at every floor." O que a estrutura comunica sobre o tempo?',
    [
      'Mal a denunciante terminou o upload, seu crachá foi bloqueado quase instantaneamente',
      'Ela quase não conseguiu concluir o upload porque o crachá parou horas antes',
      'O bloqueio do crachá ocorreu dias depois do envio do arquivo',
      'O arquivo nunca chegou a ser enviado ao servidor'
    ],
    0,
    '"Hardly had + sujeito + particípio + when" expressa sucessão imediata ("mal X aconteceu, Y ocorreu").',
    'verb_tense'
  ],
  [
    'asmt-q4b-2', 'q-4-b', 'Gramática receptiva', 'C1', 'c1-emphatic', 'Auxiliar enfático afirmativo',
    'Resenha de RPG: "The remake may trim two minor side dungeons, yet it does preserve the original\'s punishing resource economy." Por que o autor escreveu "does preserve"?',
    [
      'Para transformar a segunda metade da frase em pergunta indireta',
      'Para sugerir que o remake falhou em manter a economia de recursos',
      'Porque o verbo "preserve" exige auxiliar "does" em toda frase afirmativa',
      'Para enfatizar em contraste que o remake preserva, sim, a economia rigorosa do original'
    ],
    3,
    'O auxiliar "do/does/did" em frases afirmativas cria contraste enfático após uma concessão ("may trim..., yet it does...").',
    'grammar'
  ],
  [
    'asmt-q4b-3', 'q-4-b', 'Vocabulário', 'C1', 'c1-figurative', 'Verbo metafórico "undermine"',
    'Artigo de governança de dados: "Silent schema drift in upstream tables can gradually undermine trust in executive dashboards long before an alert fires." O que "undermine" indica?',
    [
      'Reforçar gradualmente a confiabilidade dos painéis executivos',
      'Minar / corroer aos poucos a confiança nos painéis sem alarde imediato',
      'Disparar alertas preventivos assim que a tabela muda',
      'Duplicar a velocidade das consultas nas tabelas de origem'
    ],
    1,
    '"Undermine" (literalmente escavar por baixo) significa enfraquecer ou desgastar progressivamente uma base de confiança.',
    'vocabulary'
  ],
  [
    'asmt-q4b-4', 'q-4-b', 'Vocabulário', 'C1', 'c1-collocations', 'Colocações "by and large" e "point of no return"',
    'Revisão de arquitetura: "By and large, the read replicas behaved predictably, though migrating primary billing writes represents a point of no return." Qual é a leitura exata?',
    [
      'As réplicas de leitura falharam bastante, mas a migração de cobrança é reversível',
      'A migração das réplicas foi grande demais para ser monitorada',
      'No geral as réplicas se comportaram bem, mas migrar as escritas principais de cobrança é um passo sem volta',
      'Ambas as operações podem ser desfeitas sem risco a qualquer momento'
    ],
    2,
    '"By and large" = de modo geral / em grande medida; "point of no return" = ponto sem retorno.',
    'idiom'
  ],
  [
    'asmt-q4b-5', 'q-4-b', 'Leitura e interpretação', 'C1', 'c1-technical-academic', 'Gargalo em arquitetura distribuída',
    'Paper de sistemas: "Horizontal scaling is no panacea: when every node contends for the same hot row in a relational database, adding more application servers merely amplifies lock contention." O que acontece ao adicionar mais servidores de aplicação nesse cenário?',
    [
      'Agrava a disputa por bloqueios (lock contention) na mesma linha disputada do banco',
      'Elimina automaticamente o gargalo da linha mais acessada',
      'Divide o banco relacional em partições independentes sem custo',
      'Reduz o número de requisições simultâneas no servidor principal'
    ],
    0,
    '"No panacea" = não é solução mágica; adicionar nós concorrendo pelo mesmo registro apenas piora a contenção.',
    'interpretation'
  ],
  [
    'asmt-q4b-6', 'q-4-b', 'Leitura e interpretação', 'C1', 'c1-subtext', 'Crítica velada em feedback executivo',
    'Feedback de diretoria: "Daniel\'s slides were visually meticulous, though the committee left the room still wondering how the proposed migration pays for itself." Qual é a crítica real?',
    [
      'Os slides estavam mal diagramados e difíceis de ler',
      'O comitê aprovou o orçamento imediatamente sem fazer perguntas',
      'Apesar do capricho visual, a apresentação não justificou o retorno financeiro da migração',
      'Daniel esqueceu de incluir o cronograma visual das entregas'
    ],
    2,
    'Elogiar apenas o acabamento estético e notar que o comitê "left wondering how it pays for itself" aponta falha no caso de negócio.',
    'inference'
  ],
  [
    'asmt-q4b-7', 'q-4-b', 'Jogos e diálogos', 'C1', 'c1-irony-sarcasm', 'Sarcasmo seco (deadpan)',
    'Filme sci-fi (enquanto alarmes tocam e um motor se solta da nave): "Pilot: \'Good news — we just shed two tons of dead weight, so fuel efficiency should be phenomenal.\'" Qual é o tom da fala?',
    [
      'Otimismo técnico real porque a nave realmente precisava aliviar carga',
      'Sarcasmo seco diante de uma pane grave, disfarçando o desastre como ganho de eficiência',
      'Ordem direta para descartar o segundo motor da nave',
      'Alívio porque o alarme era apenas um teste de rotina'
    ],
    1,
    'Tratar a perda catastrófica de um motor como "boa notícia para o consumo" é humor deadpan/sarcástico clássico.',
    'sarcasm'
  ],
  [
    'asmt-q4b-8', 'q-4-b', 'Jogos e diálogos', 'C1', 'c1-complex-narratives', 'Intriga política em RPG',
    'RPG político: "Archivist: \'Odd how every witness who questioned the regent\'s decree received a sudden promotion to the frozen northern frontier.\'" O que o arquivista insinua?',
    [
      'Que o regente recompensa críticas honestas com os melhores cargos',
      'Que a fronteira norte oferece o posto mais desejado da corte',
      'Que nenhuma testemunha chegou a questionar o decreto',
      'Que as "promoções" funcionam como exílio disfarçado para calar opositores'
    ],
    3,
    '"Odd how..." somado ao destino remoto ("frozen northern frontier") revela remoção política disfarçada de promoção.',
    'inference'
  ],

  // -------------------- AVALIAÇÃO FINAL FORM B (CAPSTONE — 12 ITENS: 3 B1, 4 B2, 5 C1) --------------------
  [
    'asmt-finalb-1', 'final-b', 'Gramática receptiva', 'B1', 'b1-passive-voice', 'Voz passiva em andamento',
    'Comunicado de produto: "Two-factor authentication is currently being rolled out to regional accounts, while legacy API keys are scheduled to expire in May." Qual é o estado atual do 2FA?',
    [
      'Foi cancelado antes de chegar às contas regionais',
      'Expirou em maio junto com as chaves antigas de API',
      'Só será iniciado depois que todas as chaves expirarem',
      'Está sendo implantado gradualmente nas contas regionais neste momento'
    ],
    3,
    '"Is currently being rolled out" (Present Continuous passivo) indica implantação em curso agora.',
    'verb_tense'
  ],
  [
    'asmt-finalb-2', 'final-b', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Condicional mista (presente -> passado)',
    'Análise técnica: "If the billing service weren\'t so tightly coupled to the user database, yesterday\'s schema migration wouldn\'t have halted checkout for forty minutes." O que a frase indica sobre o acoplamento?',
    [
      'O acoplamento já foi removido antes da migração de ontem',
      'O acoplamento ainda existe hoje e provocou a interrupção de quarenta minutos ontem',
      'A migração de ontem ocorreu sem qualquer impacto no checkout',
      'O serviço de cobrança nunca compartilhou tabelas com o banco de usuários'
    ],
    1,
    'Condicional mista ("weren\'t" = estado atual permanente + "wouldn\'t have halted" = consequência passada já ocorrida).',
    'condition_exception'
  ],
  [
    'asmt-finalb-3', 'final-b', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão proibitiva formal',
    'Manual de segurança: "Under no circumstances should raw customer tokens be logged to plaintext debug consoles, even during temporary incident triage." Quando é permitido registrar tokens brutos no console de debug?',
    [
      'Em nenhuma hipótese, nem mesmo durante uma triagem temporária de incidente',
      'Apenas durante triagens emergenciais com duração inferior a uma hora',
      'Sempre que os logs estiverem em texto simples para agilizar o diagnóstico',
      'Somente quando o cliente solicitar suporte ao vivo'
    ],
    0,
    '"Under no circumstances should..." é inversão enfática C1 de proibição absoluta, reforçada por "even during...".',
    'negation'
  ],
  [
    'asmt-finalb-4', 'final-b', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verb "pull off"',
    'Documentário de engenharia: "With only four engineers and a three-week deadline, nobody expected them to pull off a zero-downtime database cutover." O que significa "pull off" na frase?',
    [
      'Adiar a migração do banco de dados por três semanas',
      'Desligar os servidores antigos antes do prazo combinado',
      'Conseguir realizar com sucesso uma operação difícil e improvável',
      'Contratar mais engenheiros externos durante o projeto'
    ],
    2,
    '"Pull off" = realizar com êxito algo complexo que parecia improvável de dar certo.',
    'phrasal_verb'
  ],
  [
    'asmt-finalb-5', 'final-b', 'Vocabulário', 'B2', 'b2-ambiguity', 'Uso corretivo de "rather"',
    'Diagnóstico de performance: "The slowdown wasn\'t caused by hardware limits; rather, a misconfigured retry loop flooded the worker queue." Qual é a função de "rather" neste contexto?',
    [
      'Corrigir a hipótese anterior e apontar a verdadeira causa ("pelo contrário / na verdade")',
      'Suavizar o problema indicando que a lentidão foi "um tanto" leve',
      'Expressar preferência pessoal do engenheiro pelo loop de retentativas',
      'Somar o limite de hardware como segunda causa do incidente'
    ],
    0,
    'Usado após negativa com ponto e vírgula, "rather," equivale a "em vez disso / pelo contrário", introduzindo a causa real.',
    'vocabulary'
  ],
  [
    'asmt-finalb-6', 'final-b', 'Vocabulário', 'C1', 'c1-figurative', 'Precisão lexical "convey"',
    'Crítica de cinema e jogos: "Sparse sound design conveys far more dread in this corridor than a loud orchestral sting ever could." O que "conveys" expressa na avaliação?',
    [
      'Esconde o clima de tensão usando efeitos sonoros mínimos',
      'Exige equipamentos de áudio mais potentes para funcionar',
      'Substitui os diálogos dos personagens por trilha orquestral',
      'Transmite / comunica muito mais pavor ao público'
    ],
    3,
    '"Convey (an emotion/idea)" = transmitir ou comunicar com eficácia uma sensação ou mensagem.',
    'vocabulary'
  ],
  [
    'asmt-finalb-7', 'final-b', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Limites de testes A/B',
    'Ensaio de produto e dados: "A/B tests excel at optimizing button copy and checkout friction, yet relying on them for long-term strategy traps teams in local maxima while blinding them to bolder product shifts." Qual alerta o texto apresenta?',
    [
      'Testes A/B não funcionam bem para melhorar textos de botões ou checkout',
      'Mudanças ousadas de produto devem sempre ser validadas apenas por cliques em botões',
      'Usar testes A/B como estratégia de longo prazo pode prender a equipe em ganhos locais e impedir saltos maiores',
      'Equipes de produto devem abandonar completamente experimentos controlados'
    ],
    2,
    '"Traps teams in local maxima" alerta para a limitação estrutural de otimizações incrementais frente à visão estratégica.',
    'interpretation'
  ],
  [
    'asmt-finalb-8', 'final-b', 'Leitura e interpretação', 'C1', 'c1-technical-academic', 'Trade-off de cache e dados',
    'Artigo de banco de dados: "Caching frequently queried aggregates relieves read pressure on the primary store, yet introduces a subtle staleness window whose cost depends entirely on how tolerant downstream decisions are to slightly outdated figures." Do que depende o custo real dessa janela de defasagem?',
    [
      'Unicamente da quantidade de memória RAM disponível no servidor de cache',
      'Do grau de tolerância das decisões consumidoras a números ligeiramente desatualizados',
      'Do número de tabelas arquivadas que nunca sofrem consultas',
      'Exclusivamente do formato usado para serializar os agregados'
    ],
    1,
    '"Depends entirely on how tolerant downstream decisions are..." liga o custo do staleness ao impacto real no negócio consumidor.',
    'interpretation'
  ],
  [
    'asmt-finalb-9', 'final-b', 'Leitura e interpretação', 'C1', 'c1-implicit-meaning', 'Crítica implícita de roteiro',
    'Resenha de finale de série: "The writers clearly spent their entire budget on the fifteen-minute dragon battle; by the closing dialogue, characters were reciting plot summaries as if rushing to catch a train." O que o crítico aponta sobre o desfecho?',
    [
      'Que a batalha do dragão foi curta demais e sem impacto visual',
      'Que o diálogo final teve ritmo pausado e profundidade dramática',
      'Que os personagens embarcaram literalmente em um trem na última cena',
      'Que o encerramento pareceu apressado e expositivo após gastar atenção e verba no espetáculo'
    ],
    3,
    'A imagem irônica "reciting plot summaries as if rushing to catch a train" critica um desfecho corrido e mecânico.',
    'inference'
  ],
  [
    'asmt-finalb-10', 'final-b', 'Jogos e diálogos', 'B1', 'b1-conditionals', 'Exceção em combate tático',
    'Tooltip de RPG tático: "Smoke Bombs break enemy line of sight for two turns, allowing your squad to retreat safely unless a scout flares the area first." Quando a bomba de fumaça NÃO garante retirada segura?',
    [
      'Quando um batedor inimigo ilumina a área com sinalizador antes da retirada',
      'Quando o esquadrão recua no primeiro turno após lançar a fumaça',
      'Quando os inimigos perdem a linha de visão por dois turnos',
      'Quando o esquadrão usa a bomba de fumaça para se reposicionar'
    ],
    0,
    '"Unless a scout flares the area first" define a exceção exata que anula a cobertura da fumaça.',
    'condition_exception'
  ],
  [
    'asmt-finalb-11', 'final-b', 'Jogos e diálogos', 'B2', 'b2-complex-structures', 'Contrato complexo de RPG',
    'Contrato de guilda: "Recover the sealed treaty chest from the flooded cistern before high tide locks the grates; triggering any alarm doubles guard patrols, though bribing the dockmaster buys ten extra minutes." Qual afirmação respeita todas as regras?',
    [
      'Subornar o chefe do cais desativa todos os alarmes e elimina as patrulhas',
      'Disparar alarmes dobra as patrulhas, enquanto subornar o chefe do cais rende dez minutos extras',
      'A maré alta abre as grades da cisterna e facilita a fuga com o baú',
      'O baú só pode ser recuperado depois que as grades estiverem travadas'
    ],
    1,
    'A leitura completa integra prazo ("before high tide"), penalidade ("doubles guard patrols") e vantagem ("buys ten extra minutes").',
    'detail_attention'
  ],
  [
    'asmt-finalb-12', 'final-b', 'Jogos e diálogos', 'C1', 'c1-subtext', 'Subtexto político em conselho',
    'Cena de série dramática: "Board Chair: \'We\'re thrilled you volunteered to lead the legacy cleanup initiative, Arthur — it\'ll keep you far too busy to worry about the Q3 restructuring vote.\'" O que a presidente do conselho está realmente fazendo?',
    [
      'Agradecendo a Arthur e garantindo seu voto decisivo na reestruturação do 3º trimestre',
      'Pedindo que Arthur adie a limpeza do legado para participar da votação',
      'Afastando Arthur estrategicamente da votação ao sobrecarregá-lo com uma tarefa ingrata sob elogio polido',
      'Informando que a votação de reestruturação foi cancelada neste trimestre'
    ],
    2,
    '"Far too busy to worry about the vote" sob tom entusiástico ("We\'re thrilled") revela manobra política para neutralizar Arthur.',
    'inference'
  ]
]);
