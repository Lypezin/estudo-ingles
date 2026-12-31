import type { CefrLevel, ErrorCause, ExerciseItem } from '../../types';

export type AssessmentArea =
  | 'Gramática receptiva'
  | 'Vocabulário'
  | 'Leitura e interpretação'
  | 'Jogos e diálogos';

export interface ReservedAssessmentItem extends ExerciseItem {
  area: AssessmentArea;
  examSlot: string; // ex: 'month-1', 'month-2', ..., 'q-1', 'final', 'form-b'
}

type CompactSpec = [
  id: string,
  examSlot: string,
  area: AssessmentArea,
  level: CefrLevel,
  skillId: string,
  topic: string,
  prompt: string,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string,
  cause: ErrorCause
];

export function hydrateAssessmentItems(specs: CompactSpec[]): ReservedAssessmentItem[] {
  return specs.map(
    ([id, examSlot, area, level, skillId, topic, prompt, options, correctIndex, explanation, cause]) => ({
      id,
      examSlot,
      area,
      level,
      skillId,
      topic,
      type:
        area === 'Jogos e diálogos'
          ? 'menu_description'
          : area === 'Leitura e interpretação'
            ? 'context_interpretation'
            : 'multiple_choice',
      prompt,
      options,
      correctIndex,
      explanation,
      defaultErrorCause: cause,
      difficulty: level === 'A1' ? 1 : level === 'A2' ? 2 : level === 'B1' ? 3 : level === 'B2' ? 4 : 5,
      recommendedSec: level === 'A1' || level === 'A2' ? 30 : 45,
      sourceNote: `Banco Reservado de Avaliação · ${examSlot}`
    })
  );
}

// =============================================================================
// MESES 1 A 6 — 48 QUESTÕES RESERVADAS EXCLUSIVAS (8 POR MÊS, 2 POR ÁREA)
// =============================================================================
const MONTHS_1_TO_6_SPECS: CompactSpec[] = [
  // -------------------- MÊS 1 (A1) --------------------
  [
    'asmt-m01-g1', 'month-1', 'Gramática receptiva', 'A1', 'a1-simple-present', 'Simple Present',
    'Manual de teclado: "This switch registers light taps and prevents double inputs." O que o "-s" nos verbos indica?',
    ['Que há vários teclados conectados', 'Um comportamento permanente/fixo desse switch', 'Uma ação concluída ontem', 'Uma ordem ao usuário'],
    1,
    'Em inglês, he/she/it + verbo-s descreve fatos fixos e propriedades de objetos — nunca plural.',
    'grammar'
  ],
  [
    'asmt-m01-g2', 'month-1', 'Gramática receptiva', 'A1', 'a1-negatives', 'Negativas',
    'Aviso de jogo: "Enabling subtitles does not lower performance." O que acontece se você ativar legendas?',
    ['O desempenho cai imediatamente', 'O desempenho não diminui', 'O jogo desativa o áudio', 'As legendas somem em combate'],
    1,
    '"Does not lower" = não reduz/diminui; o auxiliar "does" apenas carrega a negação no presente.',
    'grammar'
  ],
  [
    'asmt-m01-v1', 'month-1', 'Vocabulário', 'A1', 'a1-frequency', 'Frequência',
    'Fala de colega: "I seldom skip the morning backup, and I never deploy on Friday night." Com que frequência ele pula o backup?',
    ['Quase nunca', 'Todos os dias', 'Sempre às sextas', 'Metade das vezes'],
    0,
    '"Seldom" equivale a "rarely / hardly ever" (quase nunca).',
    'vocabulary'
  ],
  [
    'asmt-m01-v2', 'month-1', 'Vocabulário', 'A1', 'a1-quantities', 'Quantidades',
    'Nota de turma: "Most chapters have short audio clips, and several include extra maps." Todos os capítulos têm áudio?',
    ['Sim, 100% deles', 'Não — a maioria tem áudio, e vários incluem mapas extras', 'Apenas um capítulo tem áudio', 'Nenhum capítulo tem mapa'],
    1,
    '"Most" = a maioria (não todos); "several" = vários.',
    'vocabulary'
  ],
  [
    'asmt-m01-r1', 'month-1', 'Leitura e interpretação', 'A1', 'a1-pronouns', 'Leitura de rotina',
    'Texto: "Clara studies English for thirty minutes before work. On Sundays, she rests and watches one comedy episode." O que Clara faz aos domingos?',
    ['Trabalha o dia todo', 'Faz duas horas de gramática', 'Descansa e assiste a um episódio de comédia', 'Evita qualquer contato com inglês'],
    2,
    '"On Sundays, she rests and watches one comedy episode" indica descanso + imersão leve.',
    'interpretation'
  ],
  [
    'asmt-m01-r2', 'month-1', 'Leitura e interpretação', 'A1', 'a1-prepositions', 'Preposições',
    'Recado: "The spare router sits behind the blue monitor, inside the bottom drawer." Onde está o roteador reserva?',
    ['Em cima do monitor azul', 'Atrás do monitor azul, dentro da gaveta de baixo', 'Fora do escritório', 'Na gaveta de cima'],
    1,
    '"Behind" = atrás; "inside" = dentro; "bottom drawer" = gaveta inferior/de baixo.',
    'detail_attention'
  ],
  [
    'asmt-m01-j1', 'month-1', 'Jogos e diálogos', 'A1', 'a1-to-be', 'Menu de personagem',
    'Tela de status: "Stamina: Full · Poisoned: No · Torch: Empty." O que o jogador precisa recarregar ou trocar?',
    ['A barra de vigor (Stamina)', 'Um antídoto para veneno', 'A tocha (está vazia)', 'Nada — tudo está cheio'],
    2,
    '"Empty" = vazio; Stamina está cheia ("Full") e não há veneno ("No").',
    'vocabulary'
  ],
  [
    'asmt-m01-j2', 'month-1', 'Jogos e diálogos', 'A1', 'a1-questions', 'Diálogo curto',
    'NPC: "Do you have iron nails? Our bridge needs repairs tonight." O que o NPC está perguntando?',
    ['Se você já atravessou a ponte', 'Se você tem pregos de ferro', 'Onde fica a oficina', 'Quanto custa a ponte'],
    1,
    '"Do you have...?" pergunta se o jogador possui o item ("iron nails" = pregos de ferro).',
    'interpretation'
  ],

  // -------------------- MÊS 2 (A2) --------------------
  [
    'asmt-m02-g1', 'month-2', 'Gramática receptiva', 'A2', 'a2-simple-past', 'Simple Past',
    'Relatório: "The update launched at noon, and users reported a minor icon bug an hour later." Quando o bug foi relatado?',
    ['Às 11h, antes do lançamento', 'Às 13h, uma hora depois do lançamento', 'No dia anterior', 'Ainda não foi relatado'],
    1,
    '"Launched at noon" (lançou ao meio-dia) + "an hour later" (uma hora depois) = 13h.',
    'verb_tense'
  ],
  [
    'asmt-m02-g2', 'month-2', 'Gramática receptiva', 'A2', 'a2-irregular-verbs', 'Verbos irregulares',
    'Diário: "She wrote two drafts, tore up the first one, and kept the shorter version." Qual versão ela guardou?',
    ['As duas versões', 'A primeira versão rasgada', 'A versão mais curta', 'Nenhuma versão'],
    2,
    '"Wrote" (escreveu), "tore up" (rasgou), "kept" (passado de keep = guardou/manteve).',
    'verb_tense'
  ],
  [
    'asmt-m02-v1', 'month-2', 'Vocabulário', 'A2', 'a2-connectors', 'Falso cognato',
    'Série: "Everyone thought the new manager was strict, but he is actually quite patient." O que "actually" significa aqui?',
    ['Atualmente', 'Na verdade', 'Eventualmente', 'Aparentemente'],
    1,
    'Falso cognato clássico: "actually" = na verdade (atualmente = currently).',
    'false_cognate'
  ],
  [
    'asmt-m02-v2', 'month-2', 'Vocabulário', 'A2', 'a2-basic-modals', 'Falso cognato',
    'Manual: "Press Space to resume playback after inspecting a word." O que acontece ao apertar Espaço?',
    ['O vídeo cria um resumo', 'A reprodução é retomada de onde parou', 'A legenda é apagada', 'O arquivo é fechado'],
    1,
    '"Resume" como verbo significa retomar/continuar, não resumir ("summarize").',
    'false_cognate'
  ],
  [
    'asmt-m02-r1', 'month-2', 'Leitura e interpretação', 'A2', 'a2-present-continuous', 'Tempo vs. plano',
    'E-mail: "We are upgrading the search server this Saturday, so the site will pause for twenty minutes." Quando ocorre a atualização?',
    ['Neste exato segundo', 'Neste sábado (plano futuro agendado)', 'No sábado passado', 'Todos os sábados'],
    1,
    'Present Continuous com marcador futuro ("this Saturday") expressa evento agendado no futuro próximo.',
    'verb_tense'
  ],
  [
    'asmt-m02-r2', 'month-2', 'Leitura e interpretação', 'A2', 'a2-future', 'Finalidade vs. causa',
    'Texto: "Daniel switched to a dark monitor theme to reduce eye strain because he reads code late at night." Qual é a finalidade da troca?',
    ['Ler código de madrugada', 'Reduzir o cansaço visual', 'Economizar bateria do celular', 'Testar uma fonte maior'],
    1,
    '"To reduce eye strain" (to + verbo) expressa finalidade; "because..." explica o motivo.',
    'grammar'
  ],
  [
    'asmt-m02-j1', 'month-2', 'Jogos e diálogos', 'A2', 'a2-comparatives', 'Comparação de armas',
    'Inventário: "Silver Mace: lighter than the Iron Hammer, slower than the Short Sword." Qual arma é mais rápida que a Silver Mace?',
    ['Iron Hammer', 'Short Sword', 'Nenhuma das duas', 'A Silver Mace é a mais rápida'],
    1,
    '"Slower than the Short Sword" significa que a Short Sword é mais rápida que a Silver Mace.',
    'interpretation'
  ],
  [
    'asmt-m02-j2', 'month-2', 'Jogos e diálogos', 'A2', 'a2-wh-questions', 'Diálogo de filme',
    'Cena: "Whose backpack is blocking the fire door?" — "That belongs to the sound engineer." O que o primeiro personagem perguntou?',
    ['Quem está atrás da porta', 'De quem é a mochila bloqueando a porta de emergência', 'Onde fica a saída de incêndio', 'Quando chega o engenheiro'],
    1,
    '"Whose" pergunta posse ("de quem é").',
    'grammar'
  ],

  // -------------------- MÊS 3 (A2) --------------------
  [
    'asmt-m03-g1', 'month-3', 'Gramática receptiva', 'A2', 'a2-superlatives', 'Superlativos',
    'Review: "Of the four indie games we tested, Harbor Drift had the cleanest UI and the least frustrating tutorial." Qual foi o ponto forte do tutorial?',
    ['Foi o mais longo', 'Foi o menos frustrante entre os quatro', 'Foi o único sem texto', 'Foi o mais difícil'],
    1,
    '"The least frustrating" = o menos frustrante (superlativo de inferioridade).',
    'grammar'
  ],
  [
    'asmt-m03-g2', 'month-3', 'Gramática receptiva', 'A2', 'a2-basic-modals', 'Prazos by vs. until',
    'Aviso: "Register your team by Thursday. Practice rooms remain open until Saturday." Até quando é possível inscrever a equipe?',
    ['Até sábado', 'Até quinta-feira (prazo limite)', 'Apenas na sexta-feira', 'Depois de sábado'],
    1,
    '"By Thursday" define o limite para concluir a ação; "until Saturday" indica continuidade das salas.',
    'condition_exception'
  ],
  [
    'asmt-m03-v1', 'month-3', 'Vocabulário', 'A2', 'a2-connectors', 'Conectores de contraste',
    'Artigo: "The headset feels sturdy; however, its microphone picks up keyboard noise." O que "however" sinaliza?',
    ['Uma explicação adicional do mesmo elogio', 'Uma virada de contraste/ressalva sobre o produto', 'A consequência da resistência do fone', 'Um exemplo de uso'],
    1,
    '"However" = no entanto / porém, introduzindo contraste após um ponto positivo.',
    'vocabulary'
  ],
  [
    'asmt-m03-v2', 'month-3', 'Vocabulário', 'A2', 'a2-irregular-verbs', 'Falso cognato',
    'Notícia: "Over four hundred students attended the game design lecture." O que os estudantes fizeram?',
    ['Atenderam telefonemas durante a palestra', 'Compareceram / assistiram à palestra', 'Fingiram gostar da palestra', 'Cancelaram a palestra'],
    1,
    '"Attend" significa comparecer/participar de um evento ou aula.',
    'false_cognate'
  ],
  [
    'asmt-m03-r1', 'month-3', 'Leitura e interpretação', 'A2', 'a2-connectors', 'Because vs. because of',
    'Texto: "The ferry stopped early because of heavy fog, though passengers received a free bus ticket." Por que a balsa parou cedo?',
    ['Porque os ônibus atrasaram', 'Por causa da neblina densa', 'Porque faltaram bilhetes', 'Porque o porto fechou para reforma'],
    1,
    '"Because of" + substantivo ("heavy fog") introduz a causa direta.',
    'grammar'
  ],
  [
    'asmt-m03-r2', 'month-3', 'Leitura e interpretação', 'A2', 'a2-future', 'Plano de estudo',
    'Parágrafo: "At first, Diego paused every movie after two lines. After six weeks, he stopped checking minor adjectives and understood entire scenes." O que mudou após seis semanas?',
    ['Ele passou a traduzir cada adjetivo', 'Ele parou de consultar adjetivos secundários e passou a entender cenas inteiras', 'Ele desistiu de usar legendas', 'Ele só assistia a trailers de dois segundos'],
    1,
    '"Stopped checking minor adjectives and understood entire scenes" mostra ganho de fluidez.',
    'interpretation'
  ],
  [
    'asmt-m03-j1', 'month-3', 'Jogos e diálogos', 'A2', 'a2-basic-modals', 'Aviso de crafting',
    'Bancada: "You can craft rope from plant fiber, or buy it at the dock for ten coins." Como obter corda?',
    ['Somente comprando no cais', 'Criando com fibra vegetal OU comprando no cais por 10 moedas', 'Apenas derrotando um chefe', 'A corda não pode ser fabricada'],
    1,
    '"Can craft... or buy" apresenta duas alternativas válidas.',
    'interpretation'
  ],
  [
    'asmt-m03-j2', 'month-3', 'Jogos e diálogos', 'A2', 'a2-simple-past', 'Diálogo de série',
    'Fala: "Did you lock the studio?" — "I meant to, but my phone rang right as I stepped out." O estúdio foi trancado?',
    ['Sim, com certeza', 'Não — ele pretendia trancar, mas se distraiu quando o telefone tocou', 'O telefone quebrou a fechadura', 'Ele nunca saiu do estúdio'],
    1,
    '"I meant to, but..." expressa intenção não concretizada.',
    'interpretation'
  ],

  // -------------------- MÊS 4 (B1) --------------------
  [
    'asmt-m04-g1', 'month-4', 'Gramática receptiva', 'B1', 'b1-present-perfect', 'Present Perfect vs. Past',
    'Changelog: "We have migrated 80% of user tables to the new cluster since March." A migração já terminou?',
    ['Sim, terminou completamente em março', 'Não — começou em março e continua em andamento (80% concluído até agora)', 'Ainda não começou', 'Foi cancelada em março'],
    1,
    '"Have migrated ... since March" conecta um ponto inicial no passado ao presente.',
    'verb_tense'
  ],
  [
    'asmt-m04-g2', 'month-4', 'Gramática receptiva', 'B1', 'b1-modals', 'Mustn\'t vs. don\'t have to',
    'Regra de servidor: "You don\'t have to join voice chat, but you mustn\'t share account passwords." Qual ação é estritamente proibida?',
    ['Entrar no chat de voz', 'Compartilhar senhas de conta', 'Jogar sem microfone', 'Mudar o nome de exibição'],
    1,
    '"Don\'t have to" = opcional; "mustn\'t" = proibição rigorosa.',
    'condition_exception'
  ],
  [
    'asmt-m04-v1', 'month-4', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Phrasal verbs',
    'Tech blog: "The team ran into an unexpected caching bug right before launch." O que aconteceu?',
    ['A equipe resolveu o bug correndo', 'A equipe topou / encontrou um bug inesperado de cache', 'O cache dobrou a velocidade', 'O lançamento foi antecipado'],
    1,
    '"Run into (a problem/bug)" = deparar-se com um problema inesperado.',
    'vocabulary'
  ],
  [
    'asmt-m04-v2', 'month-4', 'Vocabulário', 'B1', 'b1-cause-effect', 'Since vs. For',
    'Perfil: "Marco has worked on indie RPGs for six years, since graduating in 2021." Qual palavra indica duração e qual indica ponto inicial?',
    ['"For" = duração (6 anos); "since" = marco inicial (2021)', '"Since" = duração; "for" = marco inicial', 'Ambas indicam futuro', 'Nenhuma indica tempo'],
    0,
    '"For + duração" (six years); "since + ponto de partida" (graduating in 2021).',
    'grammar'
  ],
  [
    'asmt-m04-r1', 'month-4', 'Leitura e interpretação', 'B1', 'b1-past-continuous', 'Past Continuous + Simple Past',
    'Narrativa: "While the engineer was inspecting the cooling pipes, the backup generator suddenly shut down." Qual ação estava em andamento quando a outra interrompeu?',
    ['O gerador já estava desligado há horas', 'A inspeção dos tubos de resfriamento estava em andamento quando o gerador desligou', 'Ele desligou os tubos de propósito', 'As duas ações aconteceram em dias diferentes'],
    1,
    '"While ... was inspecting" (ação longa em curso) + "shut down" (interrupção pontual).',
    'verb_tense'
  ],
  [
    'asmt-m04-r2', 'month-4', 'Leitura e interpretação', 'B1', 'b1-contrast-connectors', 'Few vs. a few',
    'Resumo: "A few testers spotted the glitch early, whereas few players noticed it after release." Qual contraste o texto expressa?',
    ['Nenhum testador viu o erro', 'Alguns testadores (positivo/suficiente) viram cedo; pouquíssimos jogadores notaram depois', 'Muitos jogadores reclamaram do erro', 'Os testadores ignoraram o erro'],
    1,
    '"A few" = alguns (positivo); "few" (sem "a") = poucos / quase ninguém.',
    'detail_attention'
  ],
  [
    'asmt-m04-j1', 'month-4', 'Jogos e diálogos', 'B1', 'b1-conditionals', 'Condição unless',
    'Tooltip: "The barrier absorbs frost damage unless your stamina drops below 20%." Quando a barreira PARA de absorver dano de gelo?',
    ['Sempre que você usar gelo', 'Quando seu vigor (stamina) cair abaixo de 20%', 'Quando seu vigor passar de 80%', 'Nunca para'],
    1,
    '"Unless" = a menos que / exceto se. Abaixo de 20% de stamina a proteção deixa de valer.',
    'condition_exception'
  ],
  [
    'asmt-m04-j2', 'month-4', 'Jogos e diálogos', 'B1', 'b1-phrasal-verbs', 'Diálogo de equipe',
    'Cena: "We need to call off the raid until our healer gets back online." O que o líder decidiu?',
    ['Ligar para o healer imediatamente', 'Cancelar / suspender a raid até o healer voltar', 'Iniciar a raid sem healer', 'Trocar de servidor'],
    1,
    '"Call off" = cancelar/suspender uma atividade combinada.',
    'idiom'
  ],

  // -------------------- MÊS 5 (B1) --------------------
  [
    'asmt-m05-g1', 'month-5', 'Gramática receptiva', 'B1', 'b1-passive-voice', 'Voz passiva',
    'Nota técnica: "All local backups are encrypted before being synced to the remote vault." Quem sofre a ação de criptografia?',
    ['O cofre remoto', 'Todos os backups locais (são criptografados antes do envio)', 'O usuário manualmente', 'Apenas backups antigos'],
    1,
    '"Are encrypted" (be + particípio) = voz passiva: os backups recebem a criptografia.',
    'grammar'
  ],
  [
    'asmt-m05-g2', 'month-5', 'Gramática receptiva', 'B1', 'b1-relative-clauses', 'Relative clauses',
    'Documentação: "The library whose schema we adopted last quarter now supports streaming queries." A que se refere "whose"?',
    ['Às consultas em streaming', 'Ao schema que pertence à biblioteca mencionada', 'Ao trimestre anterior', 'Aos desenvolvedores'],
    1,
    '"Whose schema" = cujo esquema (posse ligada a "The library").',
    'grammar'
  ],
  [
    'asmt-m05-v1', 'month-5', 'Vocabulário', 'B1', 'b1-contrast-connectors', 'Despite vs. Although',
    'Crítica: "Despite its slow opening hour, the sci-fi film earns a gripping finale." Qual frase expressa a mesma ideia?',
    ['Because of its slow opening, the finale is boring', 'Although the opening hour is slow, the film delivers a gripping finale', 'The film starts fast and ends slowly', 'The finale was cut from the film'],
    1,
    '"Despite + substantivo" equivale a "Although + sujeito + verbo" (concessão/contraste).',
    'grammar'
  ],
  [
    'asmt-m05-v2', 'month-5', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Used to vs. Be used to',
    'Entrevista: "I used to play with Portuguese subtitles, and now I am used to watching movies with English ones." Qual é a situação atual?',
    ['Ele ainda usa legendas em português', 'Ele está acostumado hoje a assistir com legendas em inglês (antes usava português)', 'Ele nunca assistiu a filmes', 'Ele odeia legendas em inglês'],
    1,
    '"Used to + verbo" = hábito passado; "be used to + -ing" = estar acostumado atualmente.',
    'verb_tense'
  ],
  [
    'asmt-m05-r1', 'month-5', 'Leitura e interpretação', 'B1', 'b1-cause-effect', 'Análise de causa e efeito',
    'Texto: "Because the studio released modding tools alongside the expansion, community maps kept player numbers high throughout the year." O que manteve o número de jogadores alto?',
    ['O lançamento de ferramentas de mod permitiu mapas da comunidade', 'Um desconto de fim de ano', 'O encerramento do modo campanha', 'A remoção do multiplayer'],
    0,
    '"Because..." liga diretamente a liberação das ferramentas de mod à longevidade do jogo.',
    'interpretation'
  ],
  [
    'asmt-m05-r2', 'month-5', 'Leitura e interpretação', 'B1', 'b1-conditionals', 'Segunda condicional',
    'Blog: "If the engine supported native offline saves, handheld players would finish longer campaigns on trips." O motor suporta saves offline nativos hoje?',
    ['Sim, já suporta totalmente', 'Não — trata-se de uma hipótese presente/irreal ("If + passado ... would")', 'Suportou apenas na versão beta', 'Os jogadores não viajam'],
    1,
    '2ª condicional ("If + Simple Past ... would + verbo") descreve situação hipotética não real agora.',
    'condition_exception'
  ],
  [
    'asmt-m05-j1', 'month-5', 'Jogos e diálogos', 'B1', 'b1-passive-voice', 'Descrição de item',
    'Patch note: "Shield durability is no longer drained by blocking arrow fire." O que mudou após o patch?',
    ['Flechas agora quebram o escudo em um golpe', 'Bloquear flechas deixou de gastar a durabilidade do escudo', 'O escudo não bloqueia mais flechas', 'A durabilidade caiu para zero'],
    1,
    '"Is no longer drained" = não é mais drenada/consumida.',
    'interpretation'
  ],
  [
    'asmt-m05-j2', 'month-5', 'Jogos e diálogos', 'B1', 'b1-modals', 'Diálogo investigativo',
    'Detetive: "The lock wasn\'t forced — whoever took the ledger must have had a spare key." Qual dedução o detetive faz?',
    ['A fechadura foi arrombada à força', 'Quem levou o livro-razão certamente tinha uma chave reserva', 'Ninguém levou o livro', 'A chave ainda está na porta'],
    1,
    '"Must have + particípio" expressa dedução lógica forte sobre o passado.',
    'interpretation'
  ],

  // -------------------- MÊS 6 (B1) --------------------
  [
    'asmt-m06-g1', 'month-6', 'Gramática receptiva', 'B1', 'b1-cause-effect', 'So...that vs. Such...that',
    'Review: "The boss arena was so foggy that archers could barely spot the pillars." Qual foi a consequência da neblina?',
    ['Os arqueiros ganharam precisão extra', 'Os arqueiros mal conseguiam enxergar os pilares', 'A luta foi pulada automaticamente', 'A neblina desapareceu rápido'],
    1,
    '"So + adjetivo + that" introduz consequência; "barely" = mal / quase não.',
    'interpretation'
  ],
  [
    'asmt-m06-g2', 'month-6', 'Gramática receptiva', 'B1', 'b1-relative-clauses', 'Oração reduzida',
    'Doc SQL: "Rows matching the archived flag are excluded from live dashboards." Quais linhas são excluídas?',
    ['Todas as linhas do banco', 'As linhas que correspondem ao marcador "archived"', 'Apenas linhas sem marcador', 'As linhas criadas hoje'],
    1,
    '"Rows matching..." é forma reduzida de "Rows that match..." (orações participiais comuns em docs técnicas).',
    'grammar'
  ],
  [
    'asmt-m06-v1', 'month-6', 'Vocabulário', 'B1', 'b1-phrasal-verbs', 'Falso cognato',
    'Artigo: "Backing up your config file before editing is a sensible precaution." O que "sensible" significa?',
    ['Sensível / frágil', 'Sensato / prudente', 'Desnecessário', 'Arriscado'],
    1,
    '"Sensible" = sensato/razoável (sensível = sensitive).',
    'false_cognate'
  ],
  [
    'asmt-m06-v2', 'month-6', 'Vocabulário', 'B1', 'b1-contrast-connectors', 'Conectores',
    'Tutorial: "Validate input fields early; otherwise, silent errors will corrupt the export." O que ocorre se você NÃO validar cedo?',
    ['A exportação fica duas vezes mais rápida', 'Erros silenciosos vão corromper a exportação', 'Os campos se corrigem sozinhos', 'Nada muda'],
    1,
    '"Otherwise" = caso contrário / senão.',
    'condition_exception'
  ],
  [
    'asmt-m06-r1', 'month-6', 'Leitura e interpretação', 'B1', 'b1-present-perfect', 'Leitura técnica',
    'Postmortem: "Latency climbed steadily over three days until an engineer noticed an unindexed join query running every minute." O que causou o aumento de latência?',
    ['Falta de espaço em disco', 'Uma consulta com JOIN sem índice executando a cada minuto', 'Queda de energia no datacenter', 'Um ataque externo'],
    1,
    '"An unindexed join query running every minute" é a causa raiz apontada no texto.',
    'detail_attention'
  ],
  [
    'asmt-m06-r2', 'month-6', 'Leitura e interpretação', 'B1', 'b1-contrast-connectors', 'Ideia principal',
    'Texto: "Although synthetic audio helps train ear recognition, reading full dialogues without pausing builds the speed needed for live series subtitles." Qual é a ideia central?',
    ['Áudio sintético substitui filmes reais', 'Treinar leitura fluida de diálogos sem pausar é o que cria velocidade para legendas reais', 'Pausar em cada palavra acelera a leitura', 'Legendas em inglês devem ser evitadas'],
    1,
    'A oração principal após "Although..." destaca o papel da leitura fluida para acompanhar legendas.',
    'interpretation'
  ],
  [
    'asmt-m06-j1', 'month-6', 'Jogos e diálogos', 'B1', 'b1-conditionals', 'Regra de missão',
    'Quest log: "Escort the supply wagon to Oakridge. You may abandon the road, provided that the cargo stays intact." É obrigatório ficar na estrada?',
    ['Sim, sair da estrada falha a missão', 'Não — você pode sair da estrada, contanto que a carga permaneça intacta', 'Você deve abandonar a carga', 'A missão termina antes de Oakridge'],
    1,
    '"May abandon" = permissão; "provided that" = contanto que / desde que.',
    'condition_exception'
  ],
  [
    'asmt-m06-j2', 'month-6', 'Jogos e diálogos', 'B1', 'b1-modals', 'Diálogo de filme',
    'Cena: "Could you look over my pitch deck before noon?" — "Sure, I\'ll get right on it." O que o colega respondeu?',
    ['Recusou por falta de tempo', 'Aceitou e disse que vai começar imediatamente', 'Pediu para adiar para amanhã', 'Disse que não sabe usar o programa'],
    1,
    '"Look over" = dar uma olhada/revisar; "get right on it" = cuidar disso imediatamente.',
    'idiom'
  ]
];

export const ASSESSMENT_MONTHS_1_TO_6: ReservedAssessmentItem[] = hydrateAssessmentItems(MONTHS_1_TO_6_SPECS);
