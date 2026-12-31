import type { AssessmentEvidenceStatus, CefrLevel } from '../../types';
import {
  ASSESSMENT_MONTHS_1_TO_6,
  hydrateAssessmentItems,
  type AssessmentArea,
  type ReservedAssessmentItem
} from './assessmentMonthlyPart1';
import { ASSESSMENT_MONTHS_7_TO_12 } from './assessmentMonthlyPart2';

// =============================================================================
// AVALIAÇÕES TRIMESTRAIS (Q1..Q4 — 32 QUESTÕES INÉDITAS, 8 POR TRIMESTRE)
// =============================================================================
const QUARTERLY_ITEMS: ReservedAssessmentItem[] = hydrateAssessmentItems([
  // -------------------- Q1 (A1->A2) --------------------
  [
    'asmt-q1-g1', 'q-1', 'Gramática receptiva', 'A2', 'a2-simple-past', 'Passado vs. Presente',
    'Nota de patch: "Earlier versions required manual saves, whereas version 3 saves automatically after each chapter." O que acontece na versão 3?',
    ['Ainda exige salvamento manual', 'Salva automaticamente após cada capítulo', 'Apaga o save ao fechar o capítulo', 'Só funciona em versões antigas'],
    1,
    '"Required" (passado) contrasta com "saves" (presente na versão 3).',
    'verb_tense'
  ],
  [
    'asmt-q1-g2', 'q-1', 'Gramática receptiva', 'A2', 'a2-basic-modals', 'Prazos',
    'Inscrição: "Upload your slides by 6 PM. The portal stays open until 9 PM for edits only." É possível enviar os slides pela primeira vez às 20h?',
    ['Sim, até as 21h', 'Não — o envio inicial vence às 18h ("by 6 PM"); até 21h vale apenas para edições', 'Somente após as 21h', 'Não é permitido editar slides'],
    1,
    '"By 6 PM" = prazo final do upload; "until 9 PM for edits only" restringe o intervalo seguinte.',
    'condition_exception'
  ],
  [
    'asmt-q1-v1', 'q-1', 'Vocabulário', 'A2', 'a2-connectors', 'Falso cognato',
    'Guia: "Do not pretend to be offline during co-op matching, or the lobby will drop you." O que o aviso proíbe?',
    ['Ter a intenção de jogar solo', 'Fingir estar offline durante o pareamento cooperativo', 'Usar internet cabeada', 'Entrar no lobby cedo'],
    1,
    '"Pretend" = fingir (nunca "pretender").',
    'false_cognate'
  ],
  [
    'asmt-q1-v2', 'q-1', 'Vocabulário', 'A2', 'a1-frequency', 'Frequência e quantidade',
    'Pesquisa: "Almost all users read patch headlines, yet few read the full technical notes." Qual afirmação é verdadeira?',
    ['Quase todos leem os títulos, mas pouquíssimos leem as notas técnicas completas', 'Ninguém lê os títulos', 'A maioria lê todas as notas técnicas', 'Todos ignoram atualizações'],
    0,
    '"Almost all" = quase todos; "few" = poucos/quase ninguém.',
    'vocabulary'
  ],
  [
    'asmt-q1-r1', 'q-1', 'Leitura e interpretação', 'A2', 'a2-irregular-verbs', 'Transferência de leitura',
    'Texto: "Before moving to the northern coast, Nadia sold her old workstation and bought a lighter laptop so she could read articles on the train." Por que Nadia comprou um notebook mais leve?',
    ['Porque o antigo quebrou na chuva', 'Para conseguir ler artigos no trem', 'Porque parou de estudar inglês', 'Para vender mais caro no norte'],
    1,
    '"So she could read articles on the train" indica a finalidade exata da troca.',
    'interpretation'
  ],
  [
    'asmt-q1-r2', 'q-1', 'Leitura e interpretação', 'A2', 'a2-comparatives', 'Interpretação comparativa',
    'Comparativo: "Reading graded stories feels slower at first than watching short clips, yet it builds twice as much vocabulary retention." Qual vantagem o texto atribui às histórias graduadas?',
    ['São sempre mais rápidas que vídeos curtos', 'Constroem o dobro de retenção de vocabulário', 'Não exigem leitura', 'Têm metade do vocabulário'],
    1,
    '"Twice as much vocabulary retention" = o dobro de retenção lexical.',
    'interpretation'
  ],
  [
    'asmt-q1-j1', 'q-1', 'Jogos e diálogos', 'A2', 'a2-superlatives', 'Escolha de equipamento',
    'Loja: "Iron Cloak: +10 Armor, Heavy · Silk Cloak: +4 Armor, Silent · Leather Cloak: +7 Armor, Fastest recovery." Qual capa escolher para recuperar stamina mais rápido?',
    ['Iron Cloak', 'Silk Cloak', 'Leather Cloak', 'Nenhuma oferece recuperação'],
    2,
    '"Fastest recovery" (superlativo de fast) aponta diretamente para a Leather Cloak.',
    'detail_attention'
  ],
  [
    'asmt-q1-j2', 'q-1', 'Jogos e diálogos', 'A2', 'a2-future', 'Diálogo cotidiano',
    'Fala: "Are we going to split the cab, or are you taking the subway?" O que a pessoa quer saber?',
    ['Quanto custa o metrô', 'Se vão dividir o táxi ou se o outro vai de metrô', 'Onde fica o ponto de ônibus', 'Se o táxi já foi embora'],
    1,
    '"Split the cab" = dividir o táxi; "take the subway" = pegar o metrô.',
    'interpretation'
  ],

  // -------------------- Q2 (B1) --------------------
  [
    'asmt-q2-g1', 'q-2', 'Gramática receptiva', 'B1', 'b1-present-perfect', 'Present Perfect vs. Past',
    'Relatório: "Our analytics pipeline has processed two million rows since midnight, whereas yesterday it stalled twice." Qual parte descreve o período até agora?',
    ['"Yesterday it stalled twice"', '"Has processed two million rows since midnight"', 'Ambas estão no futuro', 'Nenhuma menciona hoje'],
    1,
    'Present Perfect ("has processed ... since midnight") conecta o início à meia-noite até o momento atual.',
    'verb_tense'
  ],
  [
    'asmt-q2-g2', 'q-2', 'Gramática receptiva', 'B1', 'b1-passive-voice', 'Voz passiva no passado',
    'Histórico: "Three legacy endpoints were retired last week after traffic dropped to zero." O que ocorreu com os três endpoints antigos?',
    ['Foram desativados na semana passada após o tráfego zerar', 'Receberam o dobro de tráfego', 'Ainda estão ativos aguardando aprovação', 'Foram renomeados hoje'],
    0,
    '"Were retired" (passiva no passado) = foram aposentados/desativados.',
    'grammar'
  ],
  [
    'asmt-q2-v1', 'q-2', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verbs',
    'Diálogo: "I couldn\'t make out what the radio operator said through all that static." O que o personagem não conseguiu fazer?',
    ['Desligar o rádio', 'Distinguir / entender claramente o que o operador disse em meio à estática', 'Consertar a antena', 'Responder em voz alta'],
    1,
    '"Make out" = conseguir discernir/entender (som, letra ou imagem difícil).',
    'idiom'
  ],
  [
    'asmt-q2-v2', 'q-2', 'Vocabulário', 'B1', 'b1-contrast-connectors', 'Conectores de contraste',
    'Análise: "Even though the sequel runs on older hardware, its lighting system looks remarkably sharp." A segunda parte confirma ou contraria a expectativa da primeira?',
    ['Contraria a expectativa — mesmo em hardware antigo, a iluminação impressiona', 'Confirma que a iluminação é ruim', 'Explica por que o hardware queimou', 'Diz que o jogo não roda em hardware antigo'],
    0,
    '"Even though" introduz concessão diante de um fato real que surpreende.',
    'grammar'
  ],
  [
    'asmt-q2-r1', 'q-2', 'Leitura e interpretação', 'B1', 'b1-conditionals', 'Condição e exceção',
    'Política: "Offline changes sync automatically once connectivity returns, unless browser storage has been manually wiped." Quando os dados offline podem ser perdidos?',
    ['Sempre que a internet cai', 'Se o armazenamento do navegador for apagado manualmente antes da reconexão', 'Sempre que o usuário troca de aba', 'Nunca podem ser sincronizados'],
    1,
    '"Unless browser storage has been manually wiped" define a única exceção.',
    'condition_exception'
  ],
  [
    'asmt-q2-r2', 'q-2', 'Leitura e interpretação', 'B1', 'b1-relative-clauses', 'Leitura de artigo',
    'Trecho: "Players who disable minimap markers often discover side quests that guided routes skip entirely." Quem costuma encontrar missões secundárias escondidas?',
    ['Jogadores que seguem apenas a rota guiada', 'Jogadores que desativam marcadores do minimapa', 'Apenas jogadores no modo fácil', 'Ninguém encontra essas missões'],
    1,
    'Duas orações relativas ("who disable..." e "that guided routes skip...") estruturam a frase.',
    'interpretation'
  ],
  [
    'asmt-q2-j1', 'q-2', 'Jogos e diálogos', 'B1', 'b1-modals', 'Regra de combate',
    'Tutorial: "You don\'t have to parry every thrust — dodging works fine — yet you mustn\'t stand inside the red ring." Qual ação causa falha grave ou dano severo?',
    ['Esquivar em vez de aparar', 'Ficar parado dentro do círculo vermelho', 'Aparar um golpe', 'Usar poção durante a esquiva'],
    1,
    '"Mustn\'t stand inside the red ring" marca proibição crítica; aparar é opcional ("don\'t have to").',
    'condition_exception'
  ],
  [
    'asmt-q2-j2', 'q-2', 'Jogos e diálogos', 'B1', 'b1-cause-effect', 'Diálogo de série',
    'Fala: "We put off testing the payment flow, so now we\'re stuck debugging at midnight." Por que eles estão depurando à meia-noite?',
    ['Porque desligaram o servidor cedo', 'Porque adiaram ("put off") o teste do fluxo de pagamento', 'Porque o pagamento foi cancelado', 'Porque terminaram antes do prazo'],
    1,
    '"Put off" = adiar/postergar; "so" liga causa à consequência.',
    'idiom'
  ],

  // -------------------- Q3 (B2) --------------------
  [
    'asmt-q3-g1', 'q-3', 'Gramática receptiva', 'B2', 'b2-past-perfect', 'Ordem cronológica',
    'Suspense: "Once the detective noticed that the diary had been rewritten in fresher ink, she reopened the cold case." Qual evento ocorreu primeiro na linha do tempo?',
    ['A reabertura do caso arquivado', 'A reescrita do diário com tinta mais nova', 'A leitura do diário pela detetive', 'A prisão do suspeito'],
    1,
    '"Had been rewritten" (Past Perfect passivo) ocorreu antes de "noticed" e "reopened".',
    'verb_tense'
  ],
  [
    'asmt-q3-g2', 'q-3', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Condicional 3ª',
    'Postmortem: "Had QA tested the migration on a copy of production data, the null-pointer crash would have surfaced immediately." O QA testou na cópia de produção?',
    ['Sim, e corrigiu tudo', 'Não — e por isso o erro não apareceu antes do deploy', 'O erro não existia em produção', 'O deploy nunca foi feito'],
    1,
    '"Had QA tested..." = inversão de "If QA had tested..." (fato não ocorrido no passado).',
    'condition_exception'
  ],
  [
    'asmt-q3-v1', 'q-3', 'Vocabulário', 'B2', 'b2-idioms', 'Expressões de trabalho',
    'Tech lead: "Rewriting the whole parser from scratch is overkill when a two-line regex fixes the bug." O que "overkill" significa?',
    ['A solução mais barata', 'Exagero desproporcional para um problema simples', 'Uma falha fatal de segurança', 'Obrigatório antes do deploy'],
    1,
    '"Overkill" = exagero excessivo / matar formiga com canhão.',
    'vocabulary'
  ],
  [
    'asmt-q3-v2', 'q-3', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Precisão numérica',
    'Relatório BI: "Churn fell from 12% by 3 percentage points, while active subscriptions rose to 40,000." Qual é o churn atual?',
    ['3%', '9%', '15%', '4%'],
    1,
    '"Fell from 12% by 3 percentage points" = 12% − 3 pp = 9%.',
    'detail_attention'
  ],
  [
    'asmt-q3-r1', 'q-3', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Transferência em artigo',
    'Artigo: "Early adopters praised the minimalist layout, whereas longtime power users lamented the disappearance of batch shortcuts." Como os dois públicos reagiram?',
    ['Ambos rejeitaram o layout', 'Novos adotantes elogiaram o visual limpo; usuários avançados antigos lamentaram a perda dos atalhos em lote', 'Usuários antigos aprovaram a remoção dos atalhos', 'Ninguém notou mudanças'],
    1,
    '"Whereas" divide reações opostas entre "early adopters" e "longtime power users".',
    'interpretation'
  ],
  [
    'asmt-q3-r2', 'q-3', 'Leitura e interpretação', 'B2', 'b2-inference', 'Inferência em texto',
    'E-mail: "Our vendor promised \'seamless migration\' three months ago; we are still maintaining two parallel databases today." O que o autor está comunicando implicitamente?',
    ['Que a migração foi concluída com perfeição', 'Que a promessa do fornecedor falhou e a migração está longe de ser tranquila', 'Que manter dois bancos era o plano original', 'Que o contrato acabou ontem'],
    1,
    'As aspas irônicas em \'seamless migration\' + "still maintaining two parallel databases" revelam atraso/falha.',
    'interpretation'
  ],
  [
    'asmt-q3-j1', 'q-3', 'Jogos e diálogos', 'B2', 'b2-complex-structures', 'Mecânica de crafting',
    'Descrição: "Reforging resets all sockets, though any mythic gem already slotted is safely returned to your stash." O que acontece com uma gema mítica encaixada ao reforjar?',
    ['Ela é destruída permanentemente', 'Volta em segurança para o seu baú (stash)', 'Perde metade do bônus', 'Impede a reforja'],
    1,
    '"Safely returned to your stash" indica que a gema mítica não é perdida.',
    'detail_attention'
  ],
  [
    'asmt-q3-j2', 'q-3', 'Jogos e diálogos', 'B2', 'b2-reported-speech', 'Diálogo dramático',
    'Personagem A: "Did Sam really say he\'d back out?" — Personagem B: "He implied he wouldn\'t risk his reputation if the data looked shaky." O que Sam deixou subentendido?',
    ['Que apoiaria o projeto de qualquer maneira', 'Que desistiria caso os dados parecessem frágeis/duvidosos', 'Que os dados já estavam validados', 'Que ele nunca trabalhou com dados'],
    1,
    '"Back out" = desistir/recuar; "shaky" = frágil/pouco confiável; "implied" = deu a entender.',
    'interpretation'
  ],

  // -------------------- Q4 (C1) --------------------
  [
    'asmt-q4-g1', 'q-4', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão "Not until"',
    'Artigo: "Not until the final benchmark ran did engineers realize the cache eviction policy was inverted." Quando os engenheiros perceberam o erro?',
    ['Antes de rodar qualquer benchmark', 'Somente quando o benchmark final foi executado', 'Eles nunca perceberam o erro', 'Durante o planejamento inicial'],
    1,
    '"Not until X did Y..." enfatiza que Y só aconteceu quando X ocorreu.',
    'grammar'
  ],
  [
    'asmt-q4-g2', 'q-4', 'Gramática receptiva', 'C1', 'c1-emphatic', 'Inversão "No sooner... than"',
    'Narrativa: "No sooner had the envoy signed the armistice than beacon fires lit up across the western ridge." O que a estrutura comunica sobre o tempo?',
    ['Passaram-se vários anos após a assinatura', 'Mal o enviado assinou o armistício, os sinais de fogo se acenderam imediatamente', 'Os sinais acenderam dias antes', 'O enviado rasgou o armistício'],
    1,
    '"No sooner had ... than ..." indica sucessão imediata ("mal X aconteceu, Y ocorreu").',
    'verb_tense'
  ],
  [
    'asmt-q4-v1', 'q-4', 'Vocabulário', 'C1', 'c1-collocations', 'Vocabulário editorial',
    'Crítica: "Her measured rebuttal dismantled every sweeping generalization in the keynote." Como foi a refutação dela?',
    ['Agressiva e sem provas', 'Equilibrada/ponderada ("measured") e desmontou todas as generalizações amplas ("sweeping")', 'Curta e concordante', 'Focada apenas em detalhes visuais'],
    1,
    '"Measured rebuttal" = resposta ponderada; "sweeping generalization" = generalização abrangente sem nuance.',
    'vocabulary'
  ],
  [
    'asmt-q4-v2', 'q-4', 'Vocabulário', 'C1', 'c1-register', 'Registro UK/US',
    'Podcast UK: "The timetable went completely pear-shaped once the freight strike started." O que aconteceu com o cronograma?',
    ['Ficou mais eficiente', 'Deu completamente errado / desandou de vez', 'Ganhou um novo formato visual', 'Foi aprovado sem mudanças'],
    1,
    '"Go pear-shaped" é expressão britânica clássica para algo que deu muito errado.',
    'idiom'
  ],
  [
    'asmt-q4-r1', 'q-4', 'Leitura e interpretação', 'C1', 'c1-technical-academic', 'Análise crítica de dados',
    'Relatório: "Survivorship bias skews our telemetry: we only log sessions that survive boot, masking clients that crash on startup." Qual distorção existe nos dados?',
    ['Há excesso de logs de inicialização', 'A telemetria ignora clientes que travam na abertura, enxergando apenas sessões que passaram do boot', 'Todos os clientes funcionam perfeitamente', 'Os dados são coletados offline apenas'],
    1,
    '"Survivorship bias" + "masking clients that crash on startup" = viés de sobrevivência nos logs.',
    'interpretation'
  ],
  [
    'asmt-q4-r2', 'q-4', 'Leitura e interpretação', 'C1', 'c1-implicit-meaning', 'Sentido implícito',
    'Resenha: "Calling the remaster \'ambitious\' is generous; aside from sharper fonts, it leaves twenty-year-old pathfinding quirks untouched." Qual é a opinião real do crítico?',
    ['O crítico considera o remaster verdadeiramente ambicioso', 'O crítico acha que o remaster fez o mínimo (só melhorou fontes e deixou bugs antigos intactos)', 'O pathfinding foi totalmente reconstruído', 'As fontes ficaram piores'],
    1,
    '"Calling X generous" sinaliza desacordo polido seguido da crítica concreta.',
    'interpretation'
  ],
  [
    'asmt-q4-j1', 'q-4', 'Jogos e diálogos', 'C1', 'c1-complex-narratives', 'Decisão narrativa C1',
    'Conselheiro: "Spare the rebel captain if mercy suits your conscience, yet remember that magnanimity rarely feeds a besieged garrison." O conselheiro recomenda poupar o capitão?',
    ['Sim, ele defende a misericórdia acima de tudo', 'Não — sob um discurso aparentemente neutro, ele pressiona contra poupar o capitão alegando pragmatismo militar', 'Ele pede para abandonar a cidade', 'Ele é aliado dos rebeldes'],
    1,
    'Concede a escolha apenas retoricamente ("if mercy suits your conscience") para argumentar contra ela.',
    'interpretation'
  ],
  [
    'asmt-q4-j2', 'q-4', 'Jogos e diálogos', 'C1', 'c1-irony-sarcasm', 'Sarcasmo em série',
    'Diretor (lendo um relatório de 40 páginas sem nenhuma solução): "Truly inspiring — forty pages of bold prose to conclude that we should schedule another meeting." O que o diretor critica?',
    ['A falta de reuniões na empresa', 'Um relatório prolixo que não propõe nenhuma ação real além de marcar outra reunião', 'O excesso de decisões práticas', 'O estilo curto demais do texto'],
    1,
    '"Truly inspiring" contrastado com "40 pages ... schedule another meeting" é sarcasmo direto.',
    'interpretation'
  ]
]);

// =============================================================================
// AVALIAÇÃO FINAL ANUAL (12 QUESTÕES CAPSTONE REALISTAS, 3 POR ÁREA)
// =============================================================================
const FINAL_CAPSTONE_ITEMS: ReservedAssessmentItem[] = hydrateAssessmentItems([
  [
    'asmt-fin-g1', 'final', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Condicional mista',
    'Análise: "If the studio had invested in automated regression tests early on, each seasonal patch wouldn\'t feel like a gamble today." Qual é a crítica?',
    ['Os testes existem e funcionam bem hoje', 'A falta de testes no passado faz cada patch atual parecer uma aposta arriscada', 'O jogo não recebe patches sazonais', 'Testes automatizados atrasam os patches'],
    1,
    'Condicional mista ligando decisão passada ("had invested") ao impacto presente ("wouldn\'t feel today").',
    'condition_exception'
  ],
  [
    'asmt-fin-g2', 'final', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão formal',
    'Artigo: "Rarely does an open-source tool balance zero-config simplicity with enterprise observability so gracefully." O que o autor destaca?',
    ['A ferramenta é simples, porém sem observabilidade', 'É raro uma ferramenta open-source equilibrar tão bem simplicidade e observabilidade avançada', 'Ferramentas open-source nunca funcionam em empresas', 'A configuração exige dezenas de etapas manuais'],
    1,
    'Inversão "Rarely does + sujeito + verbo" reforça o elogio à raridade desse equilíbrio.',
    'grammar'
  ],
  [
    'asmt-fin-g3', 'final', 'Gramática receptiva', 'C1', 'c1-emphatic', 'Ênfase e contraste',
    'Ensaio: "What separates passive recognition from fluent reading is not knowing rare words, but parsing clause boundaries effortlessly." O que define leitura fluente segundo o texto?',
    ['Decorar palavras raríssimas do dicionário', 'Reconhecer fronteiras de orações sem esforço, mais do que saber palavras raras', 'Traduzir cada frase mentalmente para português', 'Evitar frases compostas'],
    1,
    'Estrutura clivada "What separates X from Y is not A, but B" coloca todo o peso argumentativo em B.',
    'interpretation'
  ],
  [
    'asmt-fin-v1', 'final', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Vocabulário técnico & dados',
    'Doc de Dados: "Outliers can distort the arithmetic mean substantially; using the median yields a far more robust baseline." Por que o texto recomenda a mediana?',
    ['Porque é mais rápida de digitar', 'Porque valores extremos (outliers) distorcem muito a média aritmética, tornando a mediana mais robusta', 'Porque elimina todos os dados reais', 'Porque a média nunca funciona'],
    1,
    '"Outliers" = valores atípicos/extremos; "distort" = distorcer; "yields" = produz/gera.',
    'vocabulary'
  ],
  [
    'asmt-fin-v2', 'final', 'Vocabulário', 'C1', 'c1-collocations', 'Colocações em críticas',
    'Crítica de série: "The third season breathes fresh life into a premise that had grown decidedly stale." O que a 3ª temporada fez?',
    ['Repetiu a fórmula cansada sem novidades', 'Deu fôlego novo a uma premissa que havia ficado claramente desgastada/batida', 'Encerrou a série no primeiro episódio', 'Mudou todos os atores'],
    1,
    '"Breathe fresh life into" = renovar/dar fôlego novo; "stale" = velho/batido/sem graça.',
    'idiom'
  ],
  [
    'asmt-fin-v3', 'final', 'Vocabulário', 'C1', 'c1-register', 'Nuance lexical',
    'Relatório: "The fix is merely a stopgap until the core scheduler is overhauled next quarter." O que "stopgap" indica?',
    ['Uma solução definitiva para os próximos cinco anos', 'Uma solução paliativa/temporária até a reformulação principal no próximo trimestre', 'Uma pausa obrigatória no desenvolvimento', 'Um erro sem solução'],
    1,
    '"Stopgap" = paliativo/tapa-buraco provisório; "overhauled" = totalmente reformulado.',
    'vocabulary'
  ],
  [
    'asmt-fin-r1', 'final', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Artigo técnico',
    'Trecho: "Microservices solve organizational bottlenecks when dozens of squads ship independently, yet adopting them in a three-person team trades simple function calls for distributed network failures." Que alerta o texto faz?',
    ['Microsserviços são obrigatórios para times de três pessoas', 'Adotar microsserviços em equipe muito pequena troca chamadas locais simples por falhas distribuídas de rede sem o ganho organizacional', 'Chamadas de função locais falham mais que redes distribuídas', 'Equipes grandes nunca devem usar microsserviços'],
    1,
    'Avaliação clássica de trade-off arquitetural: "trades X for Y" = troca X por Y.',
    'interpretation'
  ],
  [
    'asmt-fin-r2', 'final', 'Leitura e interpretação', 'C1', 'c1-complex-narratives', 'Narrativa com pista implícita',
    'Conto: "Everyone at the manor swore the vault had remained sealed since Tuesday. Yet when Mara opened the ledger inside, the ink on Friday\'s balance hadn\'t fully dried." O que Mara descobriu?',
    ['Que o cofre realmente ficou fechado desde terça', 'Que alguém abriu o cofre na sexta-feira e mentiu dizendo que estava lacrado desde terça', 'Que o livro estava molhado de chuva', 'Que Mara esqueceu a senha'],
    1,
    'A tinta fresca no balanço de sexta contradiz diretamente o juramento de que o cofre estava selado desde terça.',
    'interpretation'
  ],
  [
    'asmt-fin-r3', 'final', 'Leitura e interpretação', 'C1', 'c1-subtext', 'Subtexto editorial',
    'Editorial: "The publisher boasts of \'unprecedented engagement\', conspicuously omitting that daily rewards now require twice as many login streaks to claim." O que o editorial expõe?',
    ['Que o jogo ficou duas vezes mais generoso', 'Que o "engajamento recorde" pode ser inflado artificialmente por exigir o dobro de logins para as mesmas recompensas', 'Que ninguém mais faz login', 'Que as recompensas diárias foram removidas'],
    1,
    '"Conspicuously omitting" = omitindo de forma gritante/conveniente.',
    'interpretation'
  ],
  [
    'asmt-fin-j1', 'final', 'Jogos e diálogos', 'B2', 'b2-complex-structures', 'Missão complexa de RPG',
    'Contrato: "Retrieve at least three lunar shards from the Sunken Observatory before dawn. Guards may be stunned, but slaying any scholar voids the guild bonus unless they strike first." Qual situação ANULA o bônus da guilda?',
    ['Atordoar dois guardas antes do amanhecer', 'Coletar quatro fragmentos lunares', 'Matar um estudioso (scholar) que NÃO atacou primeiro', 'Defender-se de um estudioso que atacou primeiro'],
    2,
    'Radar completo: ação (retrieve), quantidade (at least 3), prazo (before dawn), permissão (may stun), proibição com exceção (slaying scholar voids bonus UNLESS they strike first).',
    'condition_exception'
  ],
  [
    'asmt-fin-j2', 'final', 'Jogos e diálogos', 'C1', 'c1-irony-sarcasm', 'Diálogo com ironia',
    'Série: "So you deleted the production index without a backup, and your big plan is to \'see how Monday goes\'? Bold strategy." Qual é a reação do interlocutor?',
    ['Apoio entusiasmado à coragem do colega', 'Sarcasmo cortante diante de uma decisão altamente irresponsável', 'Sugestão de tirar folga na segunda', 'Dúvida sobre o que é um índice'],
    1,
    '"Bold strategy" após listar uma catástrofe evidente é ironia pura.',
    'interpretation'
  ],
  [
    'asmt-fin-j3', 'final', 'Jogos e diálogos', 'C1', 'c1-figurative', 'Diálogo de fantasia',
    'Rainha: "A crown rests lightly only on heads that mistake flattery for loyalty." Qual advertência a rainha faz?',
    ['A coroa física é leve demais', 'Governantes só acham fácil liderar quando cometem o erro ingênuo de confundir bajulação com lealdade genuína', 'Bajulação garante lealdade eterna', 'Ela quer abdicar hoje'],
    1,
    '"Mistake X for Y" = confundir X com Y; metáfora política clássica em RPGs e séries.',
    'literal_translation'
  ]
]);

// =============================================================================
// FORMULÁRIO ALTERNATIVO (FORM B — 16 QUESTÕES RESERVADAS PARA RETOMADA/RETESTE)
// =============================================================================
const FORM_B_ITEMS: ReservedAssessmentItem[] = hydrateAssessmentItems([
  [
    'asmt-fb-01', 'form-b', 'Gramática receptiva', 'A1', 'a1-simple-present', 'Simple Present (Form B)',
    'Interface: "Auto-sort groups potions by weight and places quest items at the top." O que o botão Auto-sort faz?',
    ['Apaga itens de missão', 'Agrupa poções por peso e coloca itens de missão no topo', 'Vende poções automaticamente', 'Bloqueia o inventário'],
    1,
    'Verbos com -s ("groups", "places") indicam o efeito padrão da funcionalidade.',
    'grammar'
  ],
  [
    'asmt-fb-02', 'form-b', 'Vocabulário', 'A1', 'a1-quantities', 'Quantidades (Form B)',
    'Guia: "Both doors lead to the courtyard, but only one has a torch nearby." Onde há uma tocha?',
    ['Em nenhuma das portas', 'Perto de apenas uma das duas portas', 'Em todas as salas do castelo', 'Atrás das duas portas'],
    1,
    '"Both" = ambas; "only one" = apenas uma.',
    'vocabulary'
  ],
  [
    'asmt-fb-03', 'form-b', 'Leitura e interpretação', 'A2', 'a2-simple-past', 'Leitura curta (Form B)',
    'Nota: "Lucas missed the early bus because his alarm failed, so he read two chapters on his phone while waiting for the next one." O que ele fez enquanto esperava?',
    ['Voltou para casa dormir', 'Leu dois capítulos no celular', 'Comprou um novo alarme', 'Foi a pé para o trabalho'],
    1,
    '"Read two chapters on his phone while waiting" descreve a ação exata na espera.',
    'interpretation'
  ],
  [
    'asmt-fb-04', 'form-b', 'Jogos e diálogos', 'A2', 'a2-basic-modals', 'Prazos (Form B)',
    'Evento: "Claim your festival cloak by Sunday night. The plaza decorations stay up until Wednesday." Até quando você pode resgatar a capa?',
    ['Até quarta-feira', 'Até domingo à noite', 'Apenas na segunda', 'O evento já acabou'],
    1,
    '"By Sunday night" = prazo limite para resgatar; "until Wednesday" refere-se apenas à decoração.',
    'condition_exception'
  ],
  [
    'asmt-fb-05', 'form-b', 'Gramática receptiva', 'B1', 'b1-modals', 'Modais (Form B)',
    'Regra: "Contributors don\'t have to write documentation in English first, though they mustn\'t merge untested code." O que é proibido?',
    ['Escrever documentação em português', 'Fazer merge de código sem testes', 'Contribuir sem permissão', 'Abrir pull requests pequenos'],
    1,
    '"Mustn\'t merge untested code" = proibição explícita; "don\'t have to" = opcional.',
    'condition_exception'
  ],
  [
    'asmt-fb-06', 'form-b', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verb (Form B)',
    'Série: "We thought the trail went cold, until a witness turned up at the precinct." O que aconteceu na delegacia?',
    ['O caso foi arquivado de vez', 'Uma testemunha apareceu / surgiu inesperadamente', 'A testemunha fugiu', 'O telefone ficou mudo'],
    1,
    '"Turn up" = aparecer/surgir inesperadamente.',
    'idiom'
  ],
  [
    'asmt-fb-07', 'form-b', 'Leitura e interpretação', 'B1', 'b1-contrast-connectors', 'Contraste (Form B)',
    'Texto: "In spite of modest graphics, the tactical RPG won praise for writing that treats players like adults." Por que o jogo foi elogiado?',
    ['Pelos gráficos realistas', 'Pelo roteiro/escrita madura que respeita a inteligência do jogador', 'Pela curta duração', 'Pela ausência de diálogos'],
    1,
    '"In spite of modest graphics" concede a limitação visual para destacar o mérito do roteiro.',
    'interpretation'
  ],
  [
    'asmt-fb-08', 'form-b', 'Jogos e diálogos', 'B1', 'b1-conditionals', 'Exceção (Form B)',
    'Tooltip: "Frost traps freeze approaching foes unless they wear insulated boots." Quem NÃO congela na armadilha?',
    ['Qualquer inimigo rápido', 'Inimigos usando botas isoladas', 'Apenas chefes voadores', 'Todos congelam sem exceção'],
    1,
    '"Unless they wear insulated boots" cria a exceção exata.',
    'condition_exception'
  ],
  [
    'asmt-fb-09', 'form-b', 'Gramática receptiva', 'B2', 'b2-past-perfect', 'Past Perfect (Form B)',
    'Relato: "When the auditor checked the log, someone had already purged the entries from Tuesday." O que aconteceu antes da chegada do auditor?',
    ['O auditor apagou os logs', 'Alguém já havia eliminado os registros de terça-feira', 'Os registros foram restaurados', 'Nada havia mudado'],
    1,
    '"Had already purged" ocorreu antes de "checked".',
    'verb_tense'
  ],
  [
    'asmt-fb-10', 'form-b', 'Vocabulário', 'B2', 'b2-idioms', 'Expressão idiomática (Form B)',
    'Diálogo: "Launching without a mobile layout could easily come back to bite us." Qual risco está sendo apontado?',
    ['O layout desktop ficará mais bonito', 'A decisão pode se voltar contra eles e causar problemas depois', 'Ninguém usa celular', 'O custo vai cair'],
    1,
    '"Come back to bite someone" = voltar para assombrar / cobrar a conta mais tarde.',
    'idiom'
  ],
  [
    'asmt-fb-11', 'form-b', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Dados (Form B)',
    'Dashboard: "Page views doubled after the redesign, yet time-on-page fell by half because navigation became clearer rather than users leaving early." Como o analista interpreta a queda no tempo na página?',
    ['Os usuários odiaram o redesign e saíram', 'Os usuários encontraram o que precisavam mais rápido graças à navegação mais clara', 'O contador quebrou', 'As visualizações caíram pela metade'],
    1,
    'O texto explica explicitamente que o menor tempo reflete eficiência de navegação, não abandono.',
    'interpretation'
  ],
  [
    'asmt-fb-12', 'form-b', 'Jogos e diálogos', 'B2', 'b2-semantic-nuances', 'Patch numérico (Form B)',
    'Patch: "Boss shield regeneration was reduced from 500 to 300, whereas armor piercing increased by 10%." Qual é a nova regeneração do escudo?',
    ['200', '300', '510', '800'],
    1,
    '"Reduced to 300" define o novo valor final exato (300).',
    'detail_attention'
  ],
  [
    'asmt-fb-13', 'form-b', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão C1 (Form B)',
    'Artigo: "Only after profiling real mobile devices did the studio uncover the shader stall." Quando o travamento de shader foi descoberto?',
    ['Em simuladores desktop logo no início', 'Somente depois de fazer profiling em dispositivos móveis reais', 'Nunca foi descoberto', 'Antes de escrever os shaders'],
    1,
    '"Only after X did Y..." destaca condição temporal estrita com inversão auxiliar.',
    'grammar'
  ],
  [
    'asmt-fb-14', 'form-b', 'Vocabulário', 'C1', 'c1-collocations', 'Colocação C1 (Form B)',
    'Crítica: "The documentary sheds much-needed light on how indie teams weather multi-year development cycles." O que significa "weather" como verbo aqui?',
    ['Prever a chuva', 'Suportar / atravessar com resistência períodos difíceis', 'Encurtar o ciclo', 'Desistir no meio'],
    1,
    '"Weather a storm/cycle" (verbo) = resistir e atravessar uma fase difícil.',
    'vocabulary'
  ],
  [
    'asmt-fb-15', 'form-b', 'Leitura e interpretação', 'C1', 'c1-subtext', 'Subtexto (Form B)',
    'E-mail: "While I admire the enthusiasm behind proposing a full rewrite two weeks before launch, perhaps we could channel that energy into closing the remaining blocker bugs." Qual é a resposta real?',
    ['Aprovação imediata da reescrita completa', 'Rejeição firme e diplomática da reescrita, redirecionando o foco para os bugs bloqueadores', 'Adiamento do lançamento em seis meses', 'Pedido para ignorar os bugs'],
    1,
    '"While I admire..., perhaps we could..." é recusa executiva polida mas inequívoca.',
    'interpretation'
  ],
  [
    'asmt-fb-16', 'form-b', 'Jogos e diálogos', 'C1', 'c1-irony-sarcasm', 'Ironia (Form B)',
    'NPC (após o jogador derrubar a única ponte da vila): "Splendid work — nothing says \'stealth mission\' quite like collapsing a stone bridge in broad daylight." Qual o tom do NPC?',
    ['Elogio pela discrição do jogador', 'Sarcasmo evidente pela falha total na abordagem furtiva', 'Pedido para destruir outra ponte', 'Confusão sobre o horário do dia'],
    1,
    '"Splendid work — nothing says stealth quite like..." é ironia clássica de diálogo em RPG.',
    'interpretation'
  ]
]);

export const RESERVED_ASSESSMENT_BANK: ReservedAssessmentItem[] = [
  ...ASSESSMENT_MONTHS_1_TO_6,
  ...ASSESSMENT_MONTHS_7_TO_12,
  ...QUARTERLY_ITEMS,
  ...FINAL_CAPSTONE_ITEMS,
  ...FORM_B_ITEMS
];

const LEVEL_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

/**
 * Monta avaliações mensais (1..12), trimestrais (1..4) ou avaliação final anual
 * EXCLUSIVAMENTE a partir do Banco Reservado de Avaliação (0% de sobreposição com EXERCISE_BANK!).
 * Suporta Form A (oficial) e Form B (formulário alternativo inédito para nova tentativa).
 */
export function buildStructuredAssessment(
  kind: 'monthly' | 'quarterly' | 'final',
  periodNumber: number,
  form: 'A' | 'B' = 'A'
): { title: string; targetLevel: CefrLevel; form: 'A' | 'B'; items: ReservedAssessmentItem[] } {
  const monthLevels: CefrLevel[] = ['A1', 'A2', 'A2', 'B1', 'B1', 'B1', 'B2', 'B2', 'B2', 'B2', 'C1', 'C1'];
  const qLevels: CefrLevel[] = ['A2', 'B1', 'B2', 'C1'];

  const safePeriod =
    kind === 'monthly'
      ? Math.min(12, Math.max(1, periodNumber))
      : kind === 'quarterly'
        ? Math.min(4, Math.max(1, periodNumber))
        : 1;

  const targetLevel: CefrLevel =
    kind === 'final'
      ? 'C1'
      : kind === 'monthly'
        ? monthLevels[safePeriod - 1]
        : qLevels[safePeriod - 1];

  const slotKey = kind === 'final' ? 'final' : kind === 'monthly' ? `month-${safePeriod}` : `q-${safePeriod}`;

  let items: ReservedAssessmentItem[];
  if (form === 'B') {
    // Formulário alternativo: prioriza o banco Form B no nível alvo + vizinhos (0 overlap com Form A do mesmo período!)
    const targetIdx = LEVEL_ORDER.indexOf(targetLevel);
    const rankedFormB = [...FORM_B_ITEMS].sort(
      (a, b) =>
        Math.abs(LEVEL_ORDER.indexOf(a.level) - targetIdx) -
        Math.abs(LEVEL_ORDER.indexOf(b.level) - targetIdx)
    );
    const areas: AssessmentArea[] = [
      'Gramática receptiva',
      'Vocabulário',
      'Leitura e interpretação',
      'Jogos e diálogos'
    ];
    const perArea = kind === 'final' ? 3 : 2;
    items = [];
    for (const area of areas) {
      const pool = rankedFormB.filter((q) => q.area === area);
      items.push(...pool.slice(0, perArea));
    }
  } else {
    items = RESERVED_ASSESSMENT_BANK.filter((q) => q.examSlot === slotKey);
  }

  const formSuffix = form === 'B' ? ' · Formulário B (Reteste)' : '';
  const title =
    kind === 'final'
      ? `Avaliação Final Anual 2027 (Capstone B2→C1)${formSuffix}`
      : kind === 'monthly'
        ? `Avaliação Mensal · Mês ${safePeriod} (Alvo ${targetLevel})${formSuffix}`
        : `Avaliação Trimestral · ${safePeriod}º Trimestre (Alvo ${targetLevel})${formSuffix}`;

  return { title, targetLevel, form, items };
}

export interface AssessmentClassificationOptions {
  answeredCount?: number;
  totalCount?: number;
  byArea?: Record<string, { correct: number; total: number }>;
  byLevel?: Partial<Record<CefrLevel, { correct: number; total: number }>>;
  priorDemonstratedLevel?: CefrLevel | null;
  isRetest?: boolean;
}

export interface AssessmentClassificationResult {
  demonstratedLevel: CefrLevel | null;
  consolidatingLevel: CefrLevel | null;
  recommendedNextLevel: CefrLevel;
  evidenceStatus: AssessmentEvidenceStatus;
  limitationNote: string;
}

/**
 * Classificação estritamente baseada em evidências (Seção 7.1):
 * - NUNCA promove ou atribui nível inferior não demonstrado (ex.: 0% em C1 JAMAIS retorna B2!).
 * - Exige participação mínima (>= 50% respondidas) para gerar classificação válida.
 * - Detecta desempenho irregular (uma competência alta com outra crítica < 40%) sem declarar domínio pleno.
 * - Preserva evidência histórica anterior sem promoção artificial em caso de falha ou reteste parcial.
 */
export function classifyAssessmentPerformance(
  targetLevel: CefrLevel,
  pct: number,
  options: AssessmentClassificationOptions = {}
): AssessmentClassificationResult {
  const {
    answeredCount,
    totalCount,
    byArea,
    byLevel,
    priorDemonstratedLevel = null,
    isRetest = false
  } = options;

  const targetIdx = LEVEL_ORDER.indexOf(targetLevel);
  const safePct = Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : 0;

  // 1. Avaliação parcialmente respondida (< 50% das questões) ou 0 questões
  if (
    (totalCount !== undefined && totalCount <= 0) ||
    (answeredCount !== undefined && totalCount !== undefined && answeredCount < Math.ceil(totalCount * 0.5))
  ) {
    return {
      demonstratedLevel: priorDemonstratedLevel,
      consolidatingLevel: priorDemonstratedLevel,
      recommendedNextLevel: priorDemonstratedLevel
        ? LEVEL_ORDER[Math.min(LEVEL_ORDER.length - 1, LEVEL_ORDER.indexOf(priorDemonstratedLevel) + 1)]
        : 'A1',
      evidenceStatus: 'insufficient',
      limitationNote:
        'Avaliação respondida parcialmente — não há evidência suficiente para classificar o nível atual.'
    };
  }

  // 2. Avaliação multinível com evidência separada por faixa CEFR (ex.: Final / Diagnóstico)
  if (byLevel) {
    const testedLevels = LEVEL_ORDER.filter((lv) => (byLevel[lv]?.total || 0) > 0);
    if (testedLevels.length >= 2) {
      let proven: CefrLevel | null = null;
      let highestAttemptedPass: CefrLevel | null = null;
      let lowerFloorBroken = false;

      for (const lv of testedLevels) {
        const stats = byLevel[lv]!;
        const lvPct = Math.round((stats.correct / stats.total) * 100);
        if (lvPct >= 75 && !lowerFloorBroken) {
          proven = lv;
          highestAttemptedPass = lv;
        } else if (lvPct < 60) {
          lowerFloorBroken = true;
        } else if (lvPct >= 60 && !highestAttemptedPass) {
          highestAttemptedPass = lv;
        }
      }

      if (!proven && safePct === 0) {
        return {
          demonstratedLevel: priorDemonstratedLevel,
          consolidatingLevel: priorDemonstratedLevel,
          recommendedNextLevel: priorDemonstratedLevel
            ? LEVEL_ORDER[Math.min(LEVEL_ORDER.length - 1, LEVEL_ORDER.indexOf(priorDemonstratedLevel) + 1)]
            : 'A1',
          evidenceStatus: 'insufficient',
          limitationNote:
            'Nenhuma resposta correta registrada. Não é possível demonstrar nível acima da base inicial.'
        };
      }

      const effectiveDemo =
        proven && priorDemonstratedLevel
          ? LEVEL_ORDER[Math.max(LEVEL_ORDER.indexOf(proven), LEVEL_ORDER.indexOf(priorDemonstratedLevel))]
          : proven || priorDemonstratedLevel;

      const cons = proven
        ? proven
        : highestAttemptedPass || (testedLevels[0] ?? 'A1');
      const nextIdx = effectiveDemo
        ? Math.min(LEVEL_ORDER.length - 1, LEVEL_ORDER.indexOf(effectiveDemo) + 1)
        : Math.min(LEVEL_ORDER.length - 1, LEVEL_ORDER.indexOf(cons));

      return {
        demonstratedLevel: effectiveDemo,
        consolidatingLevel: cons,
        recommendedNextLevel: LEVEL_ORDER[nextIdx],
        evidenceStatus: proven ? 'sufficient' : 'insufficient',
        limitationNote: proven
          ? isRetest
            ? `Nível ${proven} confirmado em reteste. Estimativa pedagógica interna (não é certificação oficial CEFR).`
            : `Evidência consistente até ${proven} nas faixas avaliadas.`
          : 'Acertos concentrados apenas em faixas iniciais ou abaixo do critério de 75%.'
      };
    }
  }

  // 3. Verifica irregularidade forte por competência (ex.: 100% em Vocabulário e 0% em Gramática/Leitura)
  const areaPcts = byArea
    ? Object.entries(byArea)
        .filter(([, st]) => st.total > 0)
        .map(([area, st]) => ({ area, pct: Math.round((st.correct / st.total) * 100) }))
    : [];
  const weakAreas = areaPcts.filter((a) => a.pct < 40);
  const strongAreas = areaPcts.filter((a) => a.pct >= 80);
  const isIrregular = areaPcts.length >= 2 && strongAreas.length >= 1 && weakAreas.length >= 1;

  // 4. Desempenho zero ou abaixo de 60% no nível alvo: NUNCA fabrica nível inferior!
  if (safePct < 60) {
    const nextRec: CefrLevel = priorDemonstratedLevel
      ? LEVEL_ORDER[Math.min(LEVEL_ORDER.length - 1, LEVEL_ORDER.indexOf(priorDemonstratedLevel) + 1)]
      : targetIdx === 0
        ? 'A1'
        : 'A1';
    return {
      demonstratedLevel: priorDemonstratedLevel,
      consolidatingLevel: priorDemonstratedLevel,
      recommendedNextLevel: nextRec,
      evidenceStatus: isIrregular ? 'irregular' : 'insufficient',
      limitationNote:
        safePct === 0
          ? `0% de acertos em ${targetLevel}: evidência insuficiente para demonstrar ${targetLevel} ou inferir níveis inferiores sem teste próprio.`
          : `Desempenho abaixo de 60% em ${targetLevel} (${safePct}%): não comprova domínio em ${targetLevel} nem promove níveis anteriores.`
    };
  }

  // 5. Entre 60% e 79% — em consolidação no nível alvo, sem promover domínio pleno
  if (safePct < 80) {
    return {
      demonstratedLevel: priorDemonstratedLevel,
      consolidatingLevel: targetLevel,
      recommendedNextLevel: targetLevel,
      evidenceStatus: isIrregular ? 'irregular' : 'sufficient',
      limitationNote: isIrregular
        ? `Desempenho irregular em ${targetLevel}: forte em ${strongAreas.map((a) => a.area).join(', ')}, mas crítico em ${weakAreas.map((a) => a.area).join(', ')}.`
        : `Em consolidação no nível ${targetLevel} (${safePct}%). Reforce antes de avançar.`
    };
  }

  // 6. >= 80%, mas com lacuna grave em uma área específica -> irregular (não promove domínio pleno ainda)
  if (isIrregular) {
    return {
      demonstratedLevel: priorDemonstratedLevel,
      consolidatingLevel: targetLevel,
      recommendedNextLevel: targetLevel,
      evidenceStatus: 'irregular',
      limitationNote: `Média alta (${safePct}%), porém desempenho irregular: competência ${weakAreas.map((a) => a.area).join(', ')} abaixo de 40%.`
    };
  }

  // 7. >= 80% equilibrado entre competências -> nível alvo demonstrado
  const promotedDemo =
    priorDemonstratedLevel && LEVEL_ORDER.indexOf(priorDemonstratedLevel) > targetIdx
      ? priorDemonstratedLevel
      : targetLevel;
  const nextRec = LEVEL_ORDER[Math.min(LEVEL_ORDER.length - 1, LEVEL_ORDER.indexOf(promotedDemo) + 1)];

  return {
    demonstratedLevel: promotedDemo,
    consolidatingLevel: targetLevel,
    recommendedNextLevel: nextRec,
    evidenceStatus: 'sufficient',
    limitationNote: isRetest
      ? `Desempenho equilibrado em reteste (${safePct}%). Revalide em contextos inéditos ao longo do tempo.`
      : `Evidência equilibrada em ${targetLevel} (${safePct}%). Estimativa interna sujeita à retenção ao longo do ano.`
  };
}
