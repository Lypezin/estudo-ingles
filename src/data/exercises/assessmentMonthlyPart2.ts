import { hydrateAssessmentItems, type ReservedAssessmentItem } from './assessmentMonthlyPart1';

// =============================================================================
// MESES 7 A 12 — 48 QUESTÕES RESERVADAS EXCLUSIVAS (8 POR MÊS, 2 POR ÁREA)
// =============================================================================
export const ASSESSMENT_MONTHS_7_TO_12: ReservedAssessmentItem[] = hydrateAssessmentItems([
  // -------------------- MÊS 7 (B2) --------------------
  [
    'asmt-m07-g1', 'month-7', 'Gramática receptiva', 'B2', 'b2-past-perfect', 'Past Perfect',
    'Narrativa: "By the time rescue boats reached the lighthouse, the keeper had already extinguished the beacon." O que aconteceu primeiro?',
    ['Os barcos de resgate chegaram ao farol', 'O faroleiro apagou o sinal luminoso antes de os barcos chegarem', 'As duas ações aconteceram juntas', 'O sinal nunca foi apagado'],
    1,
    '"Had already extinguished" (Past Perfect) marca o evento anterior a "reached".',
    'verb_tense'
  ],
  [
    'asmt-m07-g2', 'month-7', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Terceira condicional',
    'Análise: "If the studio had delayed the port by two months, reviewers would not have slammed its frame pacing." O estúdio adiou o port?',
    ['Sim, adiou dois meses', 'Não adiou — e por isso os críticos detonaram o frame pacing', 'Os críticos elogiaram o frame pacing', 'O port nunca foi lançado'],
    1,
    '3ª condicional ("If + had + particípio ... would not have + particípio") analisa passado irreal.',
    'condition_exception'
  ],
  [
    'asmt-m07-v1', 'month-7', 'Vocabulário', 'B2', 'b2-idioms', 'Expressão idiomática',
    'Diálogo: "After our supplier vanished, we had to pull together a backup plan on the fly." Como o plano foi montado?',
    ['Com meses de antecedência', 'Na hora / improvisando em movimento, sem tempo prévio', 'Durante um voo', 'Pelo fornecedor antigo'],
    1,
    '"On the fly" = na hora, em tempo real, enquanto as coisas acontecem.',
    'idiom'
  ],
  [
    'asmt-m07-v2', 'month-7', 'Vocabulário', 'B2', 'b2-semantic-nuances', 'Reduced by vs. reduced to',
    'Patch de balanceamento: "Mana cost was reduced from 80 by 20, while cast range was reduced to 20 meters." Quais são o novo custo de mana e o novo alcance?',
    ['Custo 20 e alcance 20m', 'Custo 60 e alcance 20m', 'Custo 60 e alcance 60m', 'Custo 100 e alcance 20m'],
    1,
    '"Reduced by 20" subtrai a variação (80 - 20 = 60); "reduced to 20" define o valor final (20m).',
    'detail_attention'
  ],
  [
    'asmt-m07-r1', 'month-7', 'Leitura e interpretação', 'B2', 'b2-inference', 'Inferência',
    'Texto: "Three senior engineers resigned within a month of the mandatory return-to-office memo, citing \'personal flexibility\'." O que o texto permite inferir?',
    ['O memorando presencial provavelmente motivou as saídas', 'Os engenheiros queriam trabalhar mais horas no escritório', 'A empresa dobrou os salários', 'Ninguém leu o memorando'],
    0,
    'A proximidade temporal + o motivo citado ("flexibilidade pessoal") apontam relação implícita com a política presencial.',
    'interpretation'
  ],
  [
    'asmt-m07-r2', 'month-7', 'Leitura e interpretação', 'B2', 'b2-reported-speech', 'Discurso indireto',
    'Notícia: "The spokesperson insisted that no user credentials had been exposed during the outage." O que o porta-voz afirmou?',
    ['Que todas as senhas vazaram', 'Que nenhuma credencial de usuário havia sido exposta durante a queda', 'Que o site nunca ficou fora do ar', 'Que os usuários devem apagar suas contas'],
    1,
    'Discurso indireto com "had been exposed" recua o tempo verbal para reportar afirmação sobre o passado.',
    'grammar'
  ],
  [
    'asmt-m07-j1', 'month-7', 'Jogos e diálogos', 'B2', 'b2-complex-structures', 'Descrição de habilidade',
    'Skill tree: "Critical strikes refund 15% of stamina, stacking up to three times within six seconds." Qual o teto de bônus em seis segundos?',
    ['15% apenas', 'Até 45% (três acúmulos de 15%)', '60% infinitamente', 'Perde 15% de stamina'],
    1,
    '"Stacking up to three times" = acumulando até no máximo 3 vezes (3 × 15% = 45%).',
    'detail_attention'
  ],
  [
    'asmt-m07-j2', 'month-7', 'Jogos e diálogos', 'B2', 'b2-idioms', 'Diálogo de negociação',
    'Cena: "Your offer is generous, yet I\'m not ready to sign away full creative control." O que o personagem recusou?',
    ['Assinar o recibo de entrega', 'Abrir mão / ceder o controle criativo total em contrato', 'Receber qualquer pagamento', 'Conversar novamente no futuro'],
    1,
    '"Sign away" = abrir mão de um direito ao assinar um acordo.',
    'idiom'
  ],

  // -------------------- MÊS 8 (B2) --------------------
  [
    'asmt-m08-g1', 'month-8', 'Gramática receptiva', 'B2', 'b2-advanced-conditionals', 'Condicional mista',
    'Artigo: "If the team had documented the API properly last year, onboarding new devs would be effortless today." Qual é a relação temporal?',
    ['Passado irreal (não documentou) gerando consequência presente (hoje não é fácil)', 'Futuro provável gerando passado', 'A equipe documentou tudo corretamente', 'Não há novos desenvolvedores'],
    0,
    'Condicional mista ("had documented" + "would be today") liga causa passada a resultado atual.',
    'condition_exception'
  ],
  [
    'asmt-m08-g2', 'month-8', 'Gramática receptiva', 'B2', 'b2-complex-structures', 'Participial clause',
    'Texto: "Having overlooked a single semicolon in the migration script, the lead spent two hours tracing the syntax error." Por que ele gastou duas horas?',
    ['Porque apagou o banco inteiro', 'Por ter deixado passar um único ponto e vírgula no script de migração', 'Porque o servidor travou', 'Porque não usou controle de versão'],
    1,
    '"Having overlooked..." (particípio perfeito) indica a causa anterior ao evento principal.',
    'grammar'
  ],
  [
    'asmt-m08-v1', 'month-8', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Falso cognato',
    'Resenha: "The forged map was a brilliant piece of deception that misled two armies." O que "deception" significa aqui?',
    ['Decepção / tristeza', 'Enganação / ardil deliberado', 'Recepção calorosa', 'Decisão rápida'],
    1,
    '"Deception" = fraude/engano deliberado (decepção emocional = disappointment).',
    'false_cognate'
  ],
  [
    'asmt-m08-v2', 'month-8', 'Vocabulário', 'B2', 'b2-ambiguity', 'Polissemia técnica',
    'Doc: "We should address the memory bottleneck before shipping version 2." O que "address" significa nesta frase?',
    ['Escrever o endereço postal', 'Tratar / resolver / endereçar um problema técnico', 'Ignorar o gargalo', 'Aumentar o uso de memória'],
    1,
    'Como verbo em inglês profissional, "address (an issue)" = lidar com / resolver o problema.',
    'vocabulary'
  ],
  [
    'asmt-m08-r1', 'month-8', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Leitura crítica',
    'Artigo: "Benchmark charts look impressive at first glance, yet they only measure synthetic workloads with cached data." Que limitação o autor aponta?',
    ['Os gráficos estão em preto e branco', 'Os testes medem apenas cargas artificiais em cache, podendo não refletir o uso real', 'Os dados não usam cache', 'O benchmark foi lento demais'],
    1,
    '"Yet they only measure synthetic workloads..." alerta para viés de medição.',
    'interpretation'
  ],
  [
    'asmt-m08-r2', 'month-8', 'Leitura e interpretação', 'B2', 'b2-semantic-nuances', 'Nuance modal',
    'E-mail: "You might want to double-check column C before presenting to the board." Qual é o tom real da frase?',
    ['Elogio entusiasmado pela coluna C', 'Recomendação polida — quase certamente há um erro ou risco na coluna C', 'Proibição de abrir a planilha', 'Indiferença total'],
    1,
    '"You might want to..." em inglês corporativo funciona como alerta diplomático firme.',
    'interpretation'
  ],
  [
    'asmt-m08-j1', 'month-8', 'Jogos e diálogos', 'B2', 'b2-inference', 'Diálogo de RPG',
    'Mercador: "I\'d gladly sell you that relic — assuming you don\'t mind explaining to the guild how you got it." O que o mercador insinua?',
    ['Que a relíquia é barata', 'Que a relíquia provavelmente é roubada ou proibida pela guilda', 'Que a guilda entrega de graça', 'Que ele perdeu a relíquia'],
    1,
    '"Assuming you don\'t mind explaining to the guild..." sinaliza origem ilícita/arriscada.',
    'interpretation'
  ],
  [
    'asmt-m08-j2', 'month-8', 'Jogos e diálogos', 'B2', 'b2-idioms', 'Diálogo de série',
    'Cena: "Don\'t jump to conclusions — we haven\'t even heard her side of the story." O que o personagem pede?',
    ['Que tirem conclusões rápidas', 'Que não tirem conclusões precipitadas antes de ouvir a versão dela', 'Que encerrem a conversa', 'Que mudem de assunto'],
    1,
    '"Jump to conclusions" = tirar conclusões precipitadas sem evidências completas.',
    'idiom'
  ],

  // -------------------- MÊS 9 (B2) --------------------
  [
    'asmt-m09-g1', 'month-9', 'Gramática receptiva', 'B2', 'b2-complex-structures', 'Even if vs. Even though',
    'Contrato: "Even if the courier arrives late, the payment remains fixed." A frase trata de um fato já ocorrido ou hipótese?',
    ['Um fato que já ocorreu ontem', 'Uma hipótese futura/condicional ("mesmo que chegue atrasado")', 'Uma garantia de entrega pontual', 'Uma proibição de pagamento'],
    1,
    '"Even if" introduz hipótese; "even though" introduz um fato real.',
    'condition_exception'
  ],
  [
    'asmt-m09-g2', 'month-9', 'Gramática receptiva', 'B2', 'b2-reported-speech', 'Verbos de relato',
    'Jornal: "The former director denied having approved the unannounced price hike." O ex-diretor admitiu ou negou?',
    ['Admitiu ter aprovado o aumento', 'Negou ter aprovado o aumento de preço sem aviso', 'Anunciou um novo desconto', 'Confirmou a data do aumento'],
    1,
    '"Denied having approved" = negou ter aprovado.',
    'grammar'
  ],
  [
    'asmt-m09-v1', 'month-9', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Vocabulário analítico',
    'Relatório de dados: "A steep spike in checkout errors coincided with the third-party gateway update." O que "coincided with" implica?',
    ['Prova matemática absoluta sem necessidade de investigação', 'Aconteceu ao mesmo tempo que a atualização do gateway (correlação temporal)', 'Aconteceu meses depois', 'Resolveu os erros'],
    1,
    '"Coincide with" = coincidir no tempo; útil em leitura crítica de dados.',
    'vocabulary'
  ],
  [
    'asmt-m09-v2', 'month-9', 'Vocabulário', 'B2', 'b2-semantic-nuances', 'Raise vs. Rise',
    'Economia: "While cloud costs continue to rise, the studio refused to raise subscription prices." Qual verbo precisa de objeto direto?',
    ['"Rise" (subir sozinho) é intransitivo; "raise" (aumentar algo) exige objeto ("prices")', '"Raise" nunca leva objeto', 'Os dois são idênticos', 'Ambos significam reduzir'],
    0,
    '"Costs rise" (sobe por si); "raise prices" (alguém eleva os preços).',
    'grammar'
  ],
  [
    'asmt-m09-r1', 'month-9', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Argumento vs. ressalva',
    'Ensaio: "Granted, procedural maps extend replay value; nonetheless, hand-crafted dungeons remain far more memorable." Qual é a tese principal do autor?',
    ['Mapas procedurais são sempre superiores', 'Embora mapas procedurais aumentem o fator replay, masmorras artesanais ainda são muito mais memoráveis', 'O autor rejeita qualquer fator replay', 'Masmorras artesanais não podem ser jogadas duas vezes'],
    1,
    '"Granted, X; nonetheless, Y" concede X apenas para defender Y como tese principal.',
    'interpretation'
  ],
  [
    'asmt-m09-r2', 'month-9', 'Leitura e interpretação', 'B2', 'b2-ambiguity', 'Desambiguação contextual',
    'Texto: "The defense rested its case after the witness stepped down from the stand." O que significa "stand" aqui?',
    ['Suportar alguém chato', 'O banco/tribuna das testemunhas no tribunal', 'Ficar em pé na fila', 'Uma barraca de feira'],
    1,
    'Em contexto jurídico/séries de tribunal, "the stand" = o banco das testemunhas.',
    'vocabulary'
  ],
  [
    'asmt-m09-j1', 'month-9', 'Jogos e diálogos', 'B2', 'b2-complex-structures', 'Notas de patch',
    'Patch: "Allies within 10m take 25% less fire damage, whereas enemies inside the same radius suffer 15% more." O que ocorre dentro do raio de 10m?',
    ['Todos recebem menos dano', 'Aliados sofrem 25% menos dano de fogo, ao passo que inimigos sofrem 15% a mais', 'Inimigos ficam imunes a fogo', 'O efeito só vale fora dos 10m'],
    1,
    '"Whereas" contrasta dois grupos opostos sob a mesma área.',
    'detail_attention'
  ],
  [
    'asmt-m09-j2', 'month-9', 'Jogos e diálogos', 'B2', 'b2-idioms', 'Série de investigação',
    'Detetive: "That alibi doesn\'t hold water — the toll booth camera logged his plate twenty miles away." O que significa "doesn\'t hold water"?',
    ['O carro está vazando água', 'O álibi não se sustenta / não faz sentido diante das provas', 'A câmera falhou por causa da chuva', 'O álibi foi confirmado'],
    1,
    '"Not hold water" = não se sustentar logicamente sob escrutínio.',
    'idiom'
  ],

  // -------------------- MÊS 10 (B2) --------------------
  [
    'asmt-m10-g1', 'month-10', 'Gramática receptiva', 'B2', 'b2-past-perfect', 'Past Perfect Continuous',
    'Relato: "They had been profiling the memory leak for four days before spotting the unclosed stream." O que essa estrutura enfatiza?',
    ['Que o problema levou 4 segundos', 'A duração contínua de 4 dias de investigação antes da descoberta', 'Que eles ainda não começaram a investigar', 'Que o stream fechou sozinho'],
    1,
    '"Had been + -ing" enfatiza duração contínua de uma ação antes de outro ponto no passado.',
    'verb_tense'
  ],
  [
    'asmt-m10-g2', 'month-10', 'Gramática receptiva', 'B2', 'b2-semantic-nuances', 'Affect vs. Effect',
    'Relatório BI: "Seasonal promotions strongly affect retention, though the long-term effect fades by quarter three." Qual é verbo e qual é substantivo aqui?',
    ['"Affect" = verbo (afetar); "effect" = substantivo (efeito)', '"Effect" = verbo; "affect" = adjetivo', 'Ambos são verbos', 'Ambos significam cancelar'],
    0,
    'Na grande maioria dos textos, "affect" é verbo (influenciar/afetar) e "effect" é substantivo (efeito/resultado).',
    'grammar'
  ],
  [
    'asmt-m10-v1', 'month-10', 'Vocabulário', 'B2', 'b2-abstract-vocab', 'Conectores formais',
    'Artigo: "We compressed static assets, thereby slashing initial load time by half." Qual é o papel de "thereby"?',
    ['Introduzir uma dúvida', 'Ligar a ação anterior diretamente ao resultado produzido ("com isso / desse modo")', 'Negar a compressão', 'Mudar de assunto'],
    1,
    '"Thereby + -ing" = com isso / por meio disso.',
    'vocabulary'
  ],
  [
    'asmt-m10-v2', 'month-10', 'Vocabulário', 'B2', 'b2-idioms', 'Expressão idiomática',
    'Reunião: "Let\'s not beat around the bush — the current schema won\'t handle next year\'s traffic." O que o orador pede?',
    ['Que adiem a discussão', 'Que parem de enrolar e vão direto ao ponto', 'Que plantem mais servidores', 'Que aprovem o schema atual'],
    1,
    '"Beat around the bush" = enrolar / rodear sem falar diretamente o assunto central.',
    'idiom'
  ],
  [
    'asmt-m10-r1', 'month-10', 'Leitura e interpretação', 'B2', 'b2-critical-reading', 'Paráfrase fiel',
    'Frase: "Seldom has a sequel matched the pacing of the original, yet Chapter Two comes remarkably close." Qual paráfrase é fiel?',
    ['A continuação supera de longe o original', 'Raramente uma sequência iguala o ritmo do original, mas o Capítulo Dois chega notavelmente perto', 'O Capítulo Dois arruinou o ritmo da série', 'Sequências sempre têm ritmo melhor'],
    1,
    '"Seldom has..." (inversão de frequência rara) + "comes remarkably close" (chega bem perto).',
    'interpretation'
  ],
  [
    'asmt-m10-r2', 'month-10', 'Leitura e interpretação', 'B2', 'b2-inference', 'Análise de dados',
    'Resumo: "Average session length grew 18%, yet completion rates stayed flat — suggesting users spent longer stuck on menus rather than clearing stages." Que conclusão o analista sugere?',
    ['Os jogadores ficaram muito mais habilidosos', 'O maior tempo de sessão pode indicar atrito nos menus, não progresso real nas fases', 'Os menus foram removidos', 'A taxa de conclusão dobrou'],
    1,
    'O contraste entre tempo maior e conclusão estagnada sugere fricção de usabilidade.',
    'interpretation'
  ],
  [
    'asmt-m10-j1', 'month-10', 'Jogos e diálogos', 'B2', 'b2-complex-structures', 'Mecânica de chefe',
    'Guia: "Interrupting the boss mid-chant cancels the lightning storm; failing to do so triggers an unavoidable shockwave." O que ocorre se você NÃO interromper o cântico?',
    ['O chefe perde vida', 'Uma onda de choque inevitável é disparada', 'A tempestade é cancelada', 'Nada acontece'],
    1,
    '"Failing to do so" = se não fizer isso; "unavoidable" = inevitável.',
    'condition_exception'
  ],
  [
    'asmt-m10-j2', 'month-10', 'Jogos e diálogos', 'B2', 'b2-ambiguity', 'Diálogo tenso',
    'Cena: "You\'re telling me the backup drive was wiped right before the audit? Convenient." Qual é o sentido implícito de "Convenient"?',
    ['Ele acha a coincidência muito prática e útil', 'Ironia — ele suspeita que o apagamento foi proposital para esconder algo da auditoria', 'Ele elogia a equipe de TI', 'Ele esqueceu a data da auditoria'],
    1,
    'Diante de uma "coincidência" suspeita antes de uma auditoria, "Convenient." carrega ironia clara.',
    'interpretation'
  ],

  // -------------------- MÊS 11 (C1) --------------------
  [
    'asmt-m11-g1', 'month-11', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão condicional',
    'Relatório: "Should any replica fall behind by more than five seconds, reads automatically route to the primary node." O que significa "Should any replica fall behind..."?',
    ['A réplica deveria cair de propósito', 'Caso alguma réplica fique atrasada mais de 5 segundos (equivalente formal de "If any replica should...")', 'Todas as réplicas falharam ontem', 'As leituras foram bloqueadas permanentemente'],
    1,
    'Inversão C1 com "Should + sujeito + verbo" substitui "If..." em documentação técnica e contratos.',
    'condition_exception'
  ],
  [
    'asmt-m11-g2', 'month-11', 'Gramática receptiva', 'C1', 'c1-emphatic', 'Estrutura enfática (Cleft)',
    'Crítica: "It was not the difficulty that alienated newcomers, but rather the opaque upgrade system." O que realmente afastou os novatos?',
    ['A dificuldade elevada do combate', 'O sistema de melhorias confuso/opaco', 'A duração curta da campanha', 'A falta de modo online'],
    1,
    '"It was not X that..., but rather Y" foca ênfase corretiva exclusivamente em Y.',
    'grammar'
  ],
  [
    'asmt-m11-v1', 'month-11', 'Vocabulário', 'C1', 'c1-collocations', 'Colocações avançadas',
    'Ensaio: "The study stops short of claiming causation, pointing instead to a compelling correlation." O que significa "stops short of claiming"?',
    ['Afirma causalidade com total certeza', 'Fica um passo aquém / evita chegar ao ponto de afirmar causalidade', 'Interrompe o estudo pela metade por falta de verba', 'Descarta qualquer correlação'],
    1,
    '"Stop short of + -ing" = quase chegar a fazer algo, mas deter-se antes.',
    'idiom'
  ],
  [
    'asmt-m11-v2', 'month-11', 'Vocabulário', 'C1', 'c1-register', 'Registro & nuance',
    'Série britânica: "I wouldn\'t say the rollout was a disaster, though it was rather a shambles." O que o falante realmente pensa do lançamento?',
    ['Foi impecável', 'Foi uma grande bagunça/caos (atenuação britânica — understatement)', 'Foi adiado para o próximo ano', 'Ninguém usou o produto'],
    1,
    '"Rather a shambles" (UK) usa atenuação polida ("rather") para descrever um caos completo.',
    'interpretation'
  ],
  [
    'asmt-m11-r1', 'month-11', 'Leitura e interpretação', 'C1', 'c1-subtext', 'Subtexto',
    'Carta: "We deeply appreciate your ambitious proposal and will certainly keep your profile on file should our priorities shift." Qual é a resposta real?',
    ['A proposta foi aprovada imediatamente', 'Uma recusa educada — a proposta não se encaixa nas prioridades atuais', 'Eles pediram início na segunda-feira', 'Eles perderam o currículo'],
    1,
    'Fórmula diplomática clássica de recusa polida em inglês corporativo/editorial.',
    'interpretation'
  ],
  [
    'asmt-m11-r2', 'month-11', 'Leitura e interpretação', 'C1', 'c1-technical-academic', 'Leitura técnica C1',
    'Artigo de arquitetura: "Eventual consistency is not a flaw to be patched out; it is a deliberate trade-off accepted in exchange for availability under network partitions." Como o autor define consistência eventual?',
    ['Um bug grave que precisa ser eliminado', 'Uma escolha deliberada de compromisso (trade-off) em troca de disponibilidade durante partições de rede', 'Um protocolo obsoleto de redes locais', 'Sinônimo de perda permanente de dados'],
    1,
    '"Not a flaw ... deliberate trade-off in exchange for..." contrapõe visão ingênua e princípio arquitetural.',
    'interpretation'
  ],
  [
    'asmt-m11-j1', 'month-11', 'Jogos e diálogos', 'C1', 'c1-figurative', 'Lore de fantasia',
    'Crônica: "The treaty bought the capital a decade of fragile peace, yet its ink barely masked the knives being sharpened behind closed doors." Qual o sentido da metáfora?',
    ['Os cozinheiros preparavam um banquete', 'Apesar do tratado oficial, conspirações e preparativos de guerra seguiam ocultos nos bastidores', 'A tinta do documento borrou', 'A paz durou um século inteiro'],
    1,
    '"Knives being sharpened behind closed doors" = preparação secreta para traição ou conflito.',
    'literal_translation'
  ],
  [
    'asmt-m11-j2', 'month-11', 'Jogos e diálogos', 'C1', 'c1-irony-sarcasm', 'Ironia em série',
    'Engenheiro (olhando um servidor pegando fogo nos logs): "Well, at least nobody can accuse our new deployment of going unnoticed." Qual é o tom?',
    ['Orgulho genuíno pela visibilidade', 'Sarcasmo amargo diante de uma falha catastrófica impossível de esconder', 'Alívio porque o deploy funcionou', 'Elogio à equipe de marketing'],
    1,
    'Humor seco/sarcástico típico de séries de tecnologia e drama.',
    'interpretation'
  ],

  // -------------------- MÊS 12 (C1) --------------------
  [
    'asmt-m12-g1', 'month-12', 'Gramática receptiva', 'C1', 'c1-inversions', 'Inversão negativa',
    'Resenha: "Little did the players suspect that the cheerful shopkeeper was orchestrating the entire siege." Os jogadores desconfiavam do mercador?',
    ['Sim, desde o primeiro diálogo', 'Não faziam a menor ideia de que ele orquestrava o cerco', 'Eles ajudaram no cerco', 'O mercador não aparecia no jogo'],
    1,
    '"Little did X suspect..." é inversão enfática C1 significando "X não fazia a mínima ideia".',
    'grammar'
  ],
  [
    'asmt-m12-g2', 'month-12', 'Gramática receptiva', 'C1', 'c1-emphatic', 'Inversão "Were it not for"',
    'Postmortem: "Were it not for automated rollback triggers, the bad release would have lingered for hours." O que impediu que o erro durasse horas?',
    ['Os gatilhos automáticos de rollback', 'Uma intervenção manual de madrugada', 'O erro durou várias horas mesmo assim', 'A falta de testes automatizados'],
    0,
    '"Were it not for X" = Se não fosse por X (inversão formal de "If it were not for X").',
    'condition_exception'
  ],
  [
    'asmt-m12-v1', 'month-12', 'Vocabulário', 'C1', 'c1-collocations', 'Precisão lexical C1',
    'Ensaio: "Notwithstanding initial skepticism from publishers, the tiny studio delivered a watershed RPG." O que significa "watershed" aqui?',
    ['Um jogo ambientado no mar', 'Um marco divisório / divisor de águas que muda o padrão do gênero', 'Um fracasso comercial', 'Um problema técnico'],
    1,
    '"A watershed moment/work" = divisor de águas; "notwithstanding" = não obstante / apesar de.',
    'vocabulary'
  ],
  [
    'asmt-m12-v2', 'month-12', 'Vocabulário', 'C1', 'c1-implicit-meaning', 'Nuance retórica',
    'Análise: "The interface is slick, albeit somewhat starved of keyboard shortcuts for power users." Qual é a ressalva exata?',
    ['A interface é feia e lenta', 'É elegante, porém um tanto carente de atalhos de teclado para usuários avançados', 'Tem excesso de atalhos', 'Funciona apenas no celular'],
    1,
    '"Albeit" = embora/porém; "starved of" = carente de.',
    'vocabulary'
  ],
  [
    'asmt-m12-r1', 'month-12', 'Leitura e interpretação', 'C1', 'c1-complex-narratives', 'Narrador não confiável',
    'Trecho: "I only borrowed the archive key for a quiet look — naturally, I had to disable the hallway sensor so it wouldn\'t bother the night watchman." O que o leitor percebe sobre o narrador?',
    ['Ele tinha permissão oficial e estava ajudando o vigia', 'Ele tenta justificar e suavizar uma invasão deliberada ao arquivo', 'O sensor quebrou sozinho', 'Ele devolveu a chave sem entrar'],
    1,
    'A desculpa absurda ("desliguei o sensor para não incomodar o vigia") revela narrador não confiável.',
    'interpretation'
  ],
  [
    'asmt-m12-r2', 'month-12', 'Leitura e interpretação', 'C1', 'c1-technical-academic', 'Síntese de ensaio',
    'Artigo: "Metrics can illuminate blind spots, yet the moment a team optimizes for a proxy score instead of real comprehension, the dashboard turns into theater." Qual é a tese central?',
    ['Dashboards nunca devem exibir números', 'Métricas ajudam, mas otimizar apenas o indicador artificial em vez do aprendizado real transforma o painel em encenação', 'Notas brutas são sempre mais importantes que compreensão', 'Equipes não devem medir progresso'],
    1,
    'Referência clara à Lei de Goodhart aplicada a aprendizado e engenharia.',
    'interpretation'
  ],
  [
    'asmt-m12-j1', 'month-12', 'Jogos e diálogos', 'C1', 'c1-subtext', 'Diálogo diplomático de RPG',
    'Chanceler: "Your province is, of course, free to decline our garrison — though border raids have been terribly unpredictable this winter." O que o chanceler está fazendo?',
    ['Agradecendo a independência da província', 'Fazendo uma ameaça velada para pressionar a província a aceitar a guarnição', 'Avisando sobre a previsão do tempo', 'Retirando as tropas da fronteira'],
    1,
    'A combinação de liberdade aparente ("free to decline") + ameaça indireta ("raids have been unpredictable") é coerção velada.',
    'interpretation'
  ],
  [
    'asmt-m12-j2', 'month-12', 'Jogos e diálogos', 'C1', 'c1-register', 'Série de investigação',
    'Inspetor: "I\'m not accusing anyone yet, Mr. Vance — I\'m merely curious why your alibi was drafted before the crime occurred." Qual é o sentido real?',
    ['Ele realmente não tem suspeitas', 'Ele está confrontando Vance com uma contradição fatal que praticamente o incrimina', 'Ele elogia a organização de Vance', 'Ele errou a data do crime'],
    1,
    'Contenção formal ("merely curious") usada para desferir uma acusação devastadora.',
    'interpretation'
  ]
]);
