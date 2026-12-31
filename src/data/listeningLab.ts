import type { CefrLevel, ErrorCause } from '../types';

export type ListeningCategory =
  | 'Frases & Instruções'
  | 'Diálogo Cotidiano'
  | 'Narrativa & Mistério'
  | 'Jogos & RPG'
  | 'Tecnologia & Dados'
  | 'Filmes & Ironia';

export interface ListeningActivity {
  id: string;
  level: CefrLevel;
  category: ListeningCategory;
  skillId: string;
  title: string;
  recommendedRate: number; // 0.78 (A1) .. 1.08 (C1)
  speakerNotePt: string; // contexto breve da cena/fala
  transcriptEn: string; // texto natural em inglês que será reproduzido via voz sintética ou acompanhado de áudio local
  translationPt: string; // tradução natural em português (revelada só sob demanda / Passada 3)
  keyPhrases: { expr: string; pt: string }[]; // 2-4 expressões-chave
  questions: {
    id: string;
    prompt: string;
    options: [string, string, string, string];
    correctIndex: 0 | 1 | 2 | 3;
    explanation: string;
    errorCause: ErrorCause;
  }[]; // 2 questões de compreensão auditiva por atividade (total 64 questões)
}

export const LISTENING_ACTIVITIES: ListeningActivity[] = [
  // ===========================================================================
  // NÍVEL A1 (6 atividades · 12 questões · recommendedRate 0.80–0.84)
  // ===========================================================================
  {
    id: 'lst-a1-1',
    level: 'A1',
    category: 'Frases & Instruções',
    skillId: 'a1-prepositions',
    title: 'Acesso ao Laboratório de Redes',
    recommendedRate: 0.80,
    speakerNotePt: 'Aviso gravado da recepção orientando um visitante em um prédio de tecnologia.',
    transcriptEn:
      "Welcome to the tech building. The network lab is on the third floor, next to the coffee room. Please leave your badge at the front desk before six o'clock. The back door is locked after five.",
    translationPt:
      'Bem-vindo ao prédio de tecnologia. O laboratório de redes fica no terceiro andar, ao lado da sala de café. Por favor, deixe seu crachá na recepção antes das seis horas. A porta dos fundos fica trancada depois das cinco.',
    keyPhrases: [
      { expr: 'on the third floor', pt: 'no terceiro andar' },
      { expr: 'next to', pt: 'ao lado de' },
      { expr: 'at the front desk', pt: 'na recepção' },
      { expr: 'is locked after five', pt: 'fica trancada depois das cinco' }
    ],
    questions: [
      {
        id: 'lst-a1-1-q1',
        prompt: 'Onde fica o laboratório de redes segundo o aviso?',
        options: [
          'No quinto andar, em frente à porta dos fundos',
          'No terceiro andar, ao lado da sala de café',
          'No térreo, logo atrás da recepção principal',
          'No sexto andar, dentro da sala de café'
        ],
        correctIndex: 1,
        explanation:
          'O áudio indica claramente a localização: "on the third floor, next to the coffee room" (no terceiro andar, ao lado da sala de café).',
        errorCause: 'listening'
      },
      {
        id: 'lst-a1-1-q2',
        prompt: 'Qual é a combinação correta sobre o crachá e a porta dos fundos?',
        options: [
          'Devolver o crachá antes das cinco; porta dos fundos abre às seis',
          'Guardar o crachá no laboratório; porta dos fundos fecha às seis',
          'Retirar o crachá na porta dos fundos depois das cinco horas',
          'Deixar o crachá na recepção antes das seis; porta dos fundos tranca após as cinco'
        ],
        correctIndex: 3,
        explanation:
          'Há dois horários distintos: "leave your badge at the front desk before six" e "The back door is locked after five".',
        errorCause: 'detail_attention'
      }
    ]
  },
  {
    id: 'lst-a1-2',
    level: 'A1',
    category: 'Jogos & RPG',
    skillId: 'a1-negatives',
    title: 'Aviso do Ferreiro antes da Masmorra',
    recommendedRate: 0.80,
    speakerNotePt: 'Ferreiro NPC de um RPG entrega suprimentos iniciais e dá um alerta ao jogador.',
    transcriptEn:
      'Take this iron shield and two red potions. The fire sword is not ready today, so do not wait for it. Also, never open the silver chest inside the north cave. It has a poison trap.',
    translationPt:
      'Pegue este escudo de ferro e duas poções vermelhas. A espada de fogo não está pronta hoje, então não espere por ela. Além disso, nunca abra o baú de prata dentro da caverna norte. Ele tem uma armadilha de veneno.',
    keyPhrases: [
      { expr: 'is not ready today', pt: 'não está pronta hoje' },
      { expr: 'do not wait for it', pt: 'não espere por ela' },
      { expr: 'never open', pt: 'nunca abra' },
      { expr: 'poison trap', pt: 'armadilha de veneno' }
    ],
    questions: [
      {
        id: 'lst-a1-2-q1',
        prompt: 'Qual item o jogador NÃO consegue levar hoje?',
        options: [
          'A espada de fogo',
          'O escudo de ferro',
          'As duas poções vermelhas',
          'A chave da caverna norte'
        ],
        correctIndex: 0,
        explanation:
          'O ferreiro diz "The fire sword is not ready today, so do not wait for it", deixando claro que ela não será entregue agora.',
        errorCause: 'negation'
      },
      {
        id: 'lst-a1-2-q2',
        prompt: 'Por que o ferreiro orienta a não abrir o baú de prata na caverna norte?',
        options: [
          'Porque ele pertence a outro aventureiro da vila',
          'Porque está vazio e trancado com magia de gelo',
          'Porque contém uma armadilha de veneno',
          'Porque só pode ser aberto com a espada de fogo'
        ],
        correctIndex: 2,
        explanation:
          'A justificativa aparece na frase final: "never open the silver chest inside the north cave. It has a poison trap."',
        errorCause: 'detail_attention'
      }
    ]
  },
  {
    id: 'lst-a1-3',
    level: 'A1',
    category: 'Diálogo Cotidiano',
    skillId: 'a1-frequency',
    title: 'Rotina de Trabalho Remoto',
    recommendedRate: 0.82,
    speakerNotePt: 'Um novo colega descreve sua rotina diária de trabalho em uma chamada rápida.',
    transcriptEn:
      'I usually start work at eight thirty, and I always drink black coffee first. I rarely eat lunch at my desk because I need a short walk. On Fridays, I never schedule meetings after three.',
    translationPt:
      'Eu geralmente começo a trabalhar às oito e meia e sempre tomo café preto primeiro. Eu raramente almoço na minha mesa porque preciso de uma caminhada curta. Às sextas-feiras, eu nunca marco reuniões depois das três.',
    keyPhrases: [
      { expr: 'usually start', pt: 'geralmente começo' },
      { expr: 'rarely eat lunch', pt: 'raramente almoço' },
      { expr: 'a short walk', pt: 'uma caminhada curta' },
      { expr: 'never schedule meetings', pt: 'nunca marco reuniões' }
    ],
    questions: [
      {
        id: 'lst-a1-3-q1',
        prompt: 'Com que frequência o colega almoça na própria mesa de trabalho?',
        options: [
          'Sempre, para terminar o expediente mais cedo',
          'Geralmente, acompanhado de uma xícara de café preto',
          'Raramente, pois prefere fazer uma caminhada curta',
          'Apenas às sextas-feiras antes das três da tarde'
        ],
        correctIndex: 2,
        explanation:
          '"I rarely eat lunch at my desk because I need a short walk" usa "rarely" (raramente) seguido do motivo.',
        errorCause: 'listening'
      },
      {
        id: 'lst-a1-3-q2',
        prompt: 'O que o colega evita fazer às sextas-feiras depois das 15h?',
        options: [
          'Agendar reuniões',
          'Tomar café preto',
          'Sair para caminhar',
          'Responder mensagens do time'
        ],
        correctIndex: 0,
        explanation:
          '"On Fridays, I never schedule meetings after three" estabelece a regra absoluta ("never") para sexta à tarde.',
        errorCause: 'negation'
      }
    ]
  },
  {
    id: 'lst-a1-4',
    level: 'A1',
    category: 'Tecnologia & Dados',
    skillId: 'a1-simple-present',
    title: 'Status do Servidor de Backups',
    recommendedRate: 0.82,
    speakerNotePt: 'Mensagem de voz curta do administrador de sistemas atualizando a equipe.',
    transcriptEn:
      'Quick update on our backup server. It saves all project files every night at midnight. Right now, the main drive is almost full, so the system sends a yellow warning email. It still works fine, but we need more space.',
    translationPt:
      'Atualização rápida sobre o nosso servidor de backup. Ele salva todos os arquivos do projeto toda noite à meia-noite. No momento, o disco principal está quase cheio, então o sistema envia um e-mail de alerta amarelo. Ele ainda funciona bem, mas precisamos de mais espaço.',
    keyPhrases: [
      { expr: 'every night at midnight', pt: 'toda noite à meia-noite' },
      { expr: 'almost full', pt: 'quase cheio' },
      { expr: 'warning email', pt: 'e-mail de alerta' },
      { expr: 'still works fine', pt: 'ainda funciona bem' }
    ],
    questions: [
      {
        id: 'lst-a1-4-q1',
        prompt: 'Quando o servidor salva os arquivos do projeto?',
        options: [
          'Apenas uma vez por semana aos domingos',
          'Todas as manhãs ao meio-dia',
          'Somente quando o disco envia um alerta',
          'Todas as noites à meia-noite'
        ],
        correctIndex: 3,
        explanation:
          'A rotina fixa é informada logo no início: "It saves all project files every night at midnight."',
        errorCause: 'detail_attention'
      },
      {
        id: 'lst-a1-4-q2',
        prompt: 'Qual é o estado real do servidor neste momento?',
        options: [
          'Parou de funcionar porque o disco principal travou',
          'Ainda funciona bem, mas o disco está quase cheio e envia alerta amarelo',
          'Apagou os backups antigos para liberar espaço automaticamente',
          'Está desligado esperando a troca de todos os cabos'
        ],
        correctIndex: 1,
        explanation:
          'O áudio equilibra o problema e o status atual: "the main drive is almost full... sends a yellow warning email. It still works fine."',
        errorCause: 'vocabulary'
      }
    ]
  },
  {
    id: 'lst-a1-5',
    level: 'A1',
    category: 'Narrativa & Mistério',
    skillId: 'a1-quantities',
    title: 'A Chave na Estação Antiga',
    recommendedRate: 0.84,
    speakerNotePt: 'Narração inicial de uma pequena história de mistério em uma estação ferroviária.',
    transcriptEn:
      'Most passengers leave the old station before nine at night. Only a few people stay on platform four. Under the wooden bench, Mara finds a small brass key with a green tag, but there are no trains on the screen.',
    translationPt:
      'A maioria dos passageiros sai da estação antiga antes das nove da noite. Apenas algumas pessoas ficam na plataforma quatro. Embaixo do banco de madeira, Mara encontra uma pequena chave de latão com uma etiqueta verde, mas não há nenhum trem na tela.',
    keyPhrases: [
      { expr: 'most passengers', pt: 'a maioria dos passageiros' },
      { expr: 'only a few people', pt: 'apenas algumas pessoas' },
      { expr: 'under the wooden bench', pt: 'embaixo do banco de madeira' },
      { expr: 'no trains on the screen', pt: 'nenhum trem no painel' }
    ],
    questions: [
      {
        id: 'lst-a1-5-q1',
        prompt: 'O que a narração informa sobre a quantidade de pessoas na plataforma quatro?',
        options: [
          'Todos os passageiros permanecem lá até depois das nove',
          'Apenas algumas pessoas ficam, pois a maioria sai antes das nove',
          'Nenhuma pessoa entra na plataforma quatro à noite',
          'Exatamente quatro passageiros esperam o último trem'
        ],
        correctIndex: 1,
        explanation:
          '"Most passengers leave... before nine" contrasta com "Only a few people stay on platform four".',
        errorCause: 'quantity'
      },
      {
        id: 'lst-a1-5-q2',
        prompt: 'O que Mara encontra embaixo do banco de madeira?',
        options: [
          'Um bilhete de trem verde da plataforma quatro',
          'Uma caixa de madeira com quatro chaves antigas',
          'Uma pequena chave de latão com uma etiqueta verde',
          'Um crachá de funcionário da estação'
        ],
        correctIndex: 2,
        explanation:
          'O detalhe exato dito na frase é "a small brass key with a green tag".',
        errorCause: 'detail_attention'
      }
    ]
  },
  {
    id: 'lst-a1-6',
    level: 'A1',
    category: 'Filmes & Ironia',
    skillId: 'a1-questions',
    title: 'Ingressos para a Sessão de Ficção',
    recommendedRate: 0.84,
    speakerNotePt: 'Áudio de um amigo combinando os detalhes para assistir a um filme à noite.',
    transcriptEn:
      'Hey, are you free tonight? The sci-fi movie starts at nine fifteen, not eight fifteen. I have two tickets for the middle row, so you do not need to pay me today. Does the bus stop near the cinema, or should we walk?',
    translationPt:
      'Ei, você está livre hoje à noite? O filme de ficção científica começa às nove e quinze, não às oito e quinze. Eu tenho dois ingressos na fileira do meio, então você não precisa me pagar hoje. O ônibus para perto do cinema, ou é melhor irmos a pé?',
    keyPhrases: [
      { expr: 'are you free tonight', pt: 'você está livre hoje à noite' },
      { expr: 'nine fifteen', pt: 'nove e quinze' },
      { expr: 'middle row', pt: 'fileira do meio' },
      { expr: 'do not need to pay', pt: 'não precisa pagar' }
    ],
    questions: [
      {
        id: 'lst-a1-6-q1',
        prompt: 'A que horas começa a sessão do filme?',
        options: [
          'Às 21h15',
          'Às 20h15',
          'Às 21h50',
          'Às 19h15'
        ],
        correctIndex: 0,
        explanation:
          'O amigo corrige explicitamente o horário: "starts at nine fifteen, not eight fifteen".',
        errorCause: 'listening'
      },
      {
        id: 'lst-a1-6-q2',
        prompt: 'O que o amigo comunica sobre os ingressos?',
        options: [
          'Cada um precisa comprar o próprio ingresso na entrada',
          'Os assentos ficam na primeira fila e custam mais caro',
          'Só há um ingresso disponível para a fileira do meio',
          'Ele já tem dois ingressos na fileira do meio e dispensa pagamento hoje'
        ],
        correctIndex: 3,
        explanation:
          '"I have two tickets for the middle row, so you do not need to pay me today" confirma que os dois lugares estão garantidos sem cobrança imediata.',
        errorCause: 'negation'
      }
    ]
  },

  // ===========================================================================
  // NÍVEL A2 (6 atividades · 12 questões · recommendedRate 0.86–0.90)
  // ===========================================================================
  {
    id: 'lst-a2-1',
    level: 'A2',
    category: 'Tecnologia & Dados',
    skillId: 'a2-simple-past',
    title: 'Relato do Deploy de Ontem à Noite',
    recommendedRate: 0.86,
    speakerNotePt: 'Engenheiro explica em áudio por que o painel de métricas ficou lento na noite anterior.',
    transcriptEn:
      'Yesterday evening, we deployed a small update to the analytics dashboard. At first, everything looked normal, and the tests passed. Ten minutes later, login requests slowed down because an old cache rule stayed active. We rolled back the release before midnight, so customer data stayed completely safe.',
    translationPt:
      'Ontem à noite, fizemos o deploy de uma pequena atualização no painel de análises. A princípio, tudo parecia normal e os testes passaram. Dez minutos depois, as requisições de login ficaram lentas porque uma regra antiga de cache continuou ativa. Revertemos a versão antes da meia-noite, então os dados dos clientes ficaram totalmente seguros.',
    keyPhrases: [
      { expr: 'at first', pt: 'a princípio / no começo' },
      { expr: 'slowed down', pt: 'ficaram lentas / desaceleraram' },
      { expr: 'stayed active', pt: 'continuou ativa' },
      { expr: 'rolled back the release', pt: 'revertemos a versão publicada' }
    ],
    questions: [
      {
        id: 'lst-a2-1-q1',
        prompt: 'O que provocou a lentidão nos pedidos de login?',
        options: [
          'Os testes automatizados falharam antes do deploy',
          'O banco de dados dos clientes foi corrompido à meia-noite',
          'Uma regra antiga de cache permaneceu ativa após a atualização',
          'Um pico inesperado de acessos dez minutos antes do deploy'
        ],
        correctIndex: 2,
        explanation:
          'A causa é explicitada após "because": "login requests slowed down because an old cache rule stayed active."',
        errorCause: 'listening'
      },
      {
        id: 'lst-a2-1-q2',
        prompt: 'O que aconteceu depois que o time reverteu a versão?',
        options: [
          'Os dados de login dos últimos dez minutos foram perdidos',
          'Os dados dos clientes permaneceram totalmente seguros',
          'O painel continuou fora do ar até a manhã seguinte',
          'O time precisou desativar o login por uma hora inteira'
        ],
        correctIndex: 1,
        explanation:
          '"We rolled back the release before midnight, so customer data stayed completely safe" confirma que não houve dano aos dados.',
        errorCause: 'verb_tense'
      }
    ]
  },
  {
    id: 'lst-a2-2',
    level: 'A2',
    category: 'Jogos & RPG',
    skillId: 'a2-comparatives',
    title: 'Escolha entre Duas Builds de Arqueiro',
    recommendedRate: 0.86,
    speakerNotePt: 'Jogador experiente grava uma dica comparando armas antes de enfrentar um chefe rápido.',
    transcriptEn:
      'For the ice dragon fight, the heavy crossbow deals more damage per shot than the short bow, but it reloads much slower. Because the boss moves quickly across the arena, you are going to miss a lot if you carry heavy gear. The lighter bow is safer, and it costs fewer arrows per minute.',
    translationPt:
      'Para a luta contra o dragão de gelo, a besta pesada causa mais dano por disparo do que o arco curto, mas recarrega muito mais devagar. Como o chefe se move rapidamente pela arena, você vai errar muito se carregar equipamento pesado. O arco mais leve é mais seguro e consome menos flechas por minuto.',
    keyPhrases: [
      { expr: 'deals more damage per shot', pt: 'causa mais dano por disparo' },
      { expr: 'reloads much slower', pt: 'recarrega muito mais devagar' },
      { expr: 'carry heavy gear', pt: 'carregar equipamento pesado' },
      { expr: 'fewer arrows per minute', pt: 'menos flechas por minuto' }
    ],
    questions: [
      {
        id: 'lst-a2-2-q1',
        prompt: 'Qual é o ponto fraco da besta pesada na luta contra o dragão de gelo?',
        options: [
          'Ela causa menos dano por tiro do que o arco curto',
          'Ela não funciona contra inimigos de elemento gelo',
          'Ela exige dois tipos diferentes de flechas raras',
          'Ela recarrega bem mais devagar e aumenta a chance de errar contra um chefe ágil'
        ],
        correctIndex: 3,
        explanation:
          'Apesar de dar mais dano por disparo, "it reloads much slower" e "you are going to miss a lot" por causa da velocidade do chefe.',
        errorCause: 'detail_attention'
      },
      {
        id: 'lst-a2-2-q2',
        prompt: 'Quais vantagens tornam o arco mais leve preferível nessa batalha?',
        options: [
          'É mais seguro e gasta menos flechas por minuto',
          'Causa dano dobrado em ataques à queima-roupa',
          'Congela o chefe quando acerta a cabeça',
          'Dispensa recarga e oferece bônus de armadura'
        ],
        correctIndex: 0,
        explanation:
          'A frase final resume os dois benefícios: "The lighter bow is safer, and it costs fewer arrows per minute."',
        errorCause: 'vocabulary'
      }
    ]
  },
  {
    id: 'lst-a2-3',
    level: 'A2',
    category: 'Diálogo Cotidiano',
    skillId: 'a2-future',
    title: 'Recado sobre a Entrega do Monitor',
    recommendedRate: 0.88,
    speakerNotePt: 'Mensagem de voz da transportadora sobre a janela de entrega de um monitor.',
    transcriptEn:
      "Hello, this is Sam from FastDrop Delivery. Our driver is about to leave the warehouse, and your monitor will arrive between two and four this afternoon. We won't leave the box outside the building, so someone has to sign at the gate. If nobody is home, we'll try again on Thursday morning.",
    translationPt:
      'Olá, aqui é o Sam da FastDrop Delivery. Nosso motorista está prestes a sair do depósito e seu monitor vai chegar entre duas e quatro da tarde de hoje. Não vamos deixar a caixa do lado de fora do prédio, então alguém precisa assinar no portão. Se não houver ninguém em casa, tentaremos novamente na manhã de quinta-feira.',
    keyPhrases: [
      { expr: 'is about to leave', pt: 'está prestes a sair' },
      { expr: "won't leave", pt: 'não vai deixar' },
      { expr: 'sign at the gate', pt: 'assinar no portão' },
      { expr: 'try again on Thursday morning', pt: 'tentar novamente na quinta de manhã' }
    ],
    questions: [
      {
        id: 'lst-a2-3-q1',
        prompt: 'O que a transportadora afirma que NÃO fará ao chegar ao endereço?',
        options: [
          'Entregar o monitor antes das quatro horas da tarde',
          'Deixar a caixa do lado de fora do prédio sem assinatura',
          'Ligar novamente caso o cliente esteja ausente',
          'Fazer uma segunda tentativa na mesma semana'
        ],
        correctIndex: 1,
        explanation:
          'Atenção à contração "won\'t" (will not): "We won\'t leave the box outside the building, so someone has to sign at the gate."',
        errorCause: 'negation'
      },
      {
        id: 'lst-a2-3-q2',
        prompt: 'Quando ocorrerá a próxima tentativa de entrega se não houver ninguém no local?',
        options: [
          'Hoje à noite, depois das seis',
          'Na terça-feira à tarde',
          'Na quinta-feira de manhã',
          'Somente com retirada no depósito'
        ],
        correctIndex: 2,
        explanation:
          'A última frase informa o reagendamento: "If nobody is home, we\'ll try again on Thursday morning." Cuidado para não confundir Thursday (quinta) com Tuesday (terça).',
        errorCause: 'listening'
      }
    ]
  },
  {
    id: 'lst-a2-4',
    level: 'A2',
    category: 'Narrativa & Mistério',
    skillId: 'a2-irregular-verbs',
    title: 'O Cartão-Postal no Livro de Xadrez',
    recommendedRate: 0.88,
    speakerNotePt: 'Investigador amador registra no gravador um achado incomum em um livro usado.',
    transcriptEn:
      'I bought a dusty chess book from the corner shop this morning. When I got home, a folded postcard fell out of chapter four. Someone wrote a map coordinate on the back, then drew three small stars under the date. The shop owner said an older man brought that book in last Tuesday and left without giving his name.',
    translationPt:
      'Comprei um livro de xadrez empoeirado na loja da esquina hoje de manhã. Quando cheguei em casa, um cartão-postal dobrado caiu do capítulo quatro. Alguém escreveu uma coordenada de mapa no verso e desenhou três pequenas estrelas embaixo da data. O dono da loja disse que um homem mais velho trouxe esse livro na terça passada e saiu sem dar o nome.',
    keyPhrases: [
      { expr: 'fell out of', pt: 'caiu de dentro de' },
      { expr: 'wrote a map coordinate', pt: 'escreveu uma coordenada de mapa' },
      { expr: 'drew three small stars', pt: 'desenhou três pequenas estrelas' },
      { expr: 'brought that book in', pt: 'trouxe esse livro' }
    ],
    questions: [
      {
        id: 'lst-a2-4-q1',
        prompt: 'De onde saiu o cartão-postal dobrado?',
        options: [
          'Do capítulo quatro do livro de xadrez comprado na loja da esquina',
          'De um envelope entregue pessoalmente pelo dono da loja',
          'Da capa traseira de um mapa antigo encontrado na rua',
          'Do balcão onde o homem mais velho assinou seu nome'
        ],
        correctIndex: 0,
        explanation:
          'Os verbos irregulares no passado contam a sequência: "bought a dusty chess book... got home, a folded postcard fell out of chapter four."',
        errorCause: 'verb_tense'
      },
      {
        id: 'lst-a2-4-q2',
        prompt: 'O que o dono do sebo informou sobre quem levou o livro até lá?',
        options: [
          'Foi um cliente frequente que deixou telefone e endereço',
          'O livro estava na prateleira havia mais de quatro anos',
          'Uma mulher deixou o livro na quinta-feira junto com um mapa',
          'Um homem mais velho entregou o livro na terça passada sem dizer o nome'
        ],
        correctIndex: 3,
        explanation:
          '"an older man brought that book in last Tuesday and left without giving his name" traz dia, perfil e a ausência de identificação.',
        errorCause: 'detail_attention'
      }
    ]
  },
  {
    id: 'lst-a2-5',
    level: 'A2',
    category: 'Frases & Instruções',
    skillId: 'a2-basic-modals',
    title: 'Regras do Espaço de Coworking',
    recommendedRate: 0.90,
    speakerNotePt: 'Áudio de boas-vindas explicando permissões e obrigações de uma sala de foco.',
    transcriptEn:
      'Members may use the quiet coding room from seven in the morning until ten at night. You can bring covered mugs inside, but you cannot take phone calls at the shared desks. For video meetings, you have to book one of the three glass booths at least fifteen minutes ahead.',
    translationPt:
      'Os membros podem usar a sala silenciosa de programação das sete da manhã até as dez da noite. Você pode levar canecas com tampa para dentro, mas não pode atender ligações telefônicas nas mesas compartilhadas. Para reuniões em vídeo, você precisa reservar uma das três cabines de vidro com pelo menos quinze minutos de antecedência.',
    keyPhrases: [
      { expr: 'covered mugs', pt: 'canecas com tampa' },
      { expr: 'take phone calls', pt: 'atender ligações telefônicas' },
      { expr: 'have to book', pt: 'precisa reservar' },
      { expr: 'at least fifteen minutes ahead', pt: 'com pelo menos quinze minutos de antecedência' }
    ],
    questions: [
      {
        id: 'lst-a2-5-q1',
        prompt: 'Qual ação é PROIBIDA nas mesas compartilhadas da sala silenciosa?',
        options: [
          'Trabalhar depois das sete da noite',
          'Entrar com canecas de café com tampa',
          'Atender chamadas de telefone',
          'Usar fones de ouvido com cancelamento de ruído'
        ],
        correctIndex: 2,
        explanation:
          'O contraste com "can" e "cannot" deixa explícito: "You can bring covered mugs inside, but you cannot take phone calls at the shared desks."',
        errorCause: 'condition_exception'
      },
      {
        id: 'lst-a2-5-q2',
        prompt: 'O que é exigido para usar as cabines de vidro em reuniões de vídeo?',
        options: [
          'Pedir autorização por escrito no dia anterior',
          'Reservar uma das três cabines com ao menos 15 minutos de antecedência',
          'Pagar uma taxa extra por hora após as dez da noite',
          'Limitar a chamada a no máximo 15 minutos de duração'
        ],
        correctIndex: 1,
        explanation:
          '"book one of the three glass booths at least fifteen minutes ahead" refere-se à antecedência da reserva, não ao limite de duração da reunião.',
        errorCause: 'detail_attention'
      }
    ]
  },
  {
    id: 'lst-a2-6',
    level: 'A2',
    category: 'Filmes & Ironia',
    skillId: 'a2-connectors',
    title: 'Opinião Rápida sobre um Thriller Espacial',
    recommendedRate: 0.90,
    speakerNotePt: 'Trecho de um podcast curto avaliando uma estreia de ficção científica.',
    transcriptEn:
      "I wanted to love the new space thriller because the director's previous movie was brilliant. The soundtrack sounded amazing, and the visual effects were top-notch. However, the script felt rushed in the final twenty minutes, so the big twist made almost no sense. Wait for streaming instead of paying full theater price.",
    translationPt:
      'Eu queria adorar o novo suspense espacial porque o filme anterior do diretor foi brilhante. A trilha sonora soou incrível e os efeitos visuais estavam impecáveis. No entanto, o roteiro pareceu apressado nos vinte minutos finais, então a grande reviravolta quase não fez sentido. Espere pelo streaming em vez de pagar preço cheio no cinema.',
    keyPhrases: [
      { expr: 'top-notch', pt: 'de primeira / impecável' },
      { expr: 'felt rushed', pt: 'pareceu apressado' },
      { expr: 'made almost no sense', pt: 'quase não fez sentido' },
      { expr: 'instead of', pt: 'em vez de' }
    ],
    questions: [
      {
        id: 'lst-a2-6-q1',
        prompt: 'Qual aspecto do filme estragou a experiência do apresentador?',
        options: [
          'A trilha sonora repetitiva nas cenas de ação',
          'Os efeitos visuais datados nas sequências espaciais',
          'A falta de conexão com o filme anterior do diretor',
          'O roteiro apressado nos 20 minutos finais, deixando a reviravolta sem sentido'
        ],
        correctIndex: 3,
        explanation:
          'Após o conector de contraste "However", vem a crítica central: "the script felt rushed in the final twenty minutes, so the big twist made almost no sense."',
        errorCause: 'interpretation'
      },
      {
        id: 'lst-a2-6-q2',
        prompt: 'Qual recomendação prática o apresentador faz aos ouvintes?',
        options: [
          'Aguardar o lançamento no streaming em vez de pagar ingresso cheio',
          'Assistir apenas em sala IMAX por causa da trilha sonora',
          'Rever o filme anterior antes de ir ao cinema no fim de semana',
          'Ignorar o filme completamente, mesmo quando chegar ao streaming'
        ],
        correctIndex: 0,
        explanation:
          'A frase final resume o veredito: "Wait for streaming instead of paying full theater price."',
        errorCause: 'listening'
      }
    ]
  },

  // ===========================================================================
  // NÍVEL B1 (7 atividades · 14 questões · recommendedRate 0.92–0.96)
  // ===========================================================================
  {
    id: 'lst-b1-1',
    level: 'B1',
    category: 'Tecnologia & Dados',
    skillId: 'b1-conditionals',
    title: 'Alerta de Migração do Banco de Produção',
    recommendedRate: 0.92,
    speakerNotePt: 'Líder técnico envia um recado de voz ao time antes de iniciar uma migração de banco.',
    transcriptEn:
      'Quick heads-up before we run the Postgres migration at eleven. Do not trigger any bulk import jobs unless you see the green sign-off message in the release channel. We have already taken a full snapshot in case we need to restore the billing tables. Even if the script finishes early, staging will stay frozen for another thirty minutes while automated checks run.',
    translationPt:
      'Aviso rápido antes de rodarmos a migração do Postgres às onze. Não dispare nenhum job de importação em massa a menos que você veja a mensagem verde de liberação no canal de release. Já fizemos um snapshot completo para o caso de precisarmos restaurar as tabelas de cobrança. Mesmo que o script termine cedo, o ambiente de staging ficará congelado por mais trinta minutos enquanto as verificações automáticas rodam.',
    keyPhrases: [
      { expr: 'quick heads-up', pt: 'aviso rápido / alerta prévio' },
      { expr: 'unless you see', pt: 'a menos que você veja' },
      { expr: 'in case we need', pt: 'para o caso de precisarmos' },
      { expr: 'even if', pt: 'mesmo que / ainda que' }
    ],
    questions: [
      {
        id: 'lst-b1-1-q1',
        prompt: 'Em qual condição os engenheiros podem disparar jobs de importação em massa?',
        options: [
          'Assim que o relógio bater onze horas e o snapshot começar',
          'Somente depois de ver a mensagem verde de liberação no canal de release',
          'Imediatamente caso precisem restaurar as tabelas de cobrança',
          'Em qualquer momento, contanto que o script ainda esteja rodando'
        ],
        correctIndex: 1,
        explanation:
          '"Do not trigger... unless you see the green sign-off message" cria condição restritiva: sem a mensagem verde, a importação continua proibida.',
        errorCause: 'condition_exception'
      },
      {
        id: 'lst-b1-1-q2',
        prompt: 'O que acontecerá com o ambiente de staging se o script terminar antes do previsto?',
        options: [
          'Será descongelado imediatamente para o time retomar deploys',
          'Passará por um segundo snapshot completo das tabelas',
          'Permanecerá congelado por mais 30 minutos durante os testes automáticos',
          'Entrará em modo somente leitura até o fim do expediente'
        ],
        correctIndex: 2,
        explanation:
          '"Even if the script finishes early, staging will stay frozen for another thirty minutes while automated checks run."',
        errorCause: 'condition_exception'
      }
    ]
  },
  {
    id: 'lst-b1-2',
    level: 'B1',
    category: 'Jogos & RPG',
    skillId: 'b1-passive-voice',
    title: 'Resumo Falado do Patch 3.2 de Balanceamento',
    recommendedRate: 0.92,
    speakerNotePt: 'Apresentador de um canal de RPG resume as mudanças de uma atualização de temporada.',
    transcriptEn:
      'Welcome back to Patch Breakdown. First, the stealth dagger has been nerfed: its critical bonus was reduced from forty percent to twenty-five. Second, legendary runes can no longer be traded between guild members once they have been equipped. On the bright side, the matchmaking bug in ranked arenas was finally fixed, and extra stamina potions are now dropped by elite guards.',
    translationPt:
      'Bem-vindos de volta ao Patch Breakdown. Primeiro, a adaga furtiva sofreu nerf: o bônus crítico dela foi reduzido de quarenta por cento para vinte e cinco. Segundo, runas lendárias não podem mais ser trocadas entre membros da guilda depois de equipadas. Pelo lado positivo, o bug de pareamento nas arenas ranqueadas foi finalmente corrigido, e poções extras de vigor agora são derrubadas por guardas de elite.',
    keyPhrases: [
      { expr: 'has been nerfed', pt: 'foi enfraquecida (nerfada)' },
      { expr: 'can no longer be traded', pt: 'não podem mais ser trocadas' },
      { expr: 'on the bright side', pt: 'pelo lado positivo' },
      { expr: 'are now dropped by', pt: 'agora são derrubadas por' }
    ],
    questions: [
      {
        id: 'lst-b1-2-q1',
        prompt: 'Qual é a nova regra sobre as runas lendárias?',
        options: [
          'Não podem mais ser trocadas na guilda depois de equipadas',
          'Foram removidas das recompensas de guardas de elite',
          'Só podem ser trocadas dentro de arenas ranqueadas',
          'Perdem 25% do bônus crítico quando transferidas'
        ],
        correctIndex: 0,
        explanation:
          'A voz passiva define a restrição: "legendary runes can no longer be traded between guild members once they have been equipped."',
        errorCause: 'detail_attention'
      },
      {
        id: 'lst-b1-2-q2',
        prompt: 'O que aconteceu com o bônus crítico da adaga furtiva?',
        options: [
          'Aumentou de 25% para 40%',
          'Caiu em 40 pontos percentuais',
          'Foi substituído por regeneração de vigor',
          'Foi reduzido de 40% para 25%'
        ],
        correctIndex: 3,
        explanation:
          '"its critical bonus was reduced from forty percent to twenty-five" traz o valor inicial (40%) e o novo patamar (25%).',
        errorCause: 'listening'
      }
    ]
  },
  {
    id: 'lst-b1-3',
    level: 'B1',
    category: 'Diálogo Cotidiano',
    skillId: 'b1-phrasal-verbs',
    title: 'Imprevisto Antes da Conferência de Tecnologia',
    recommendedRate: 0.94,
    speakerNotePt: 'Colega manda um áudio apressado do aeroporto relatando mudanças na viagem.',
    transcriptEn:
      "Hey, just letting you know my morning flight got called off due to heavy fog. I managed to figure out a backup route through Atlanta, though I'll probably end up arriving two hours after the keynote starts. Could you hold on to my speaker badge at registration? I ran out of battery on my power bank, so I might not pick up if you call before six.",
    translationPt:
      'Ei, só avisando que meu voo da manhã foi cancelado por causa de neblina densa. Consegui descobrir uma rota alternativa passando por Atlanta, embora eu provavelmente acabe chegando duas horas depois que a palestra principal começar. Você poderia guardar meu crachá de palestrante no credenciamento? Acabou a bateria do meu carregador portátil, então talvez eu não atenda se você ligar antes das seis.',
    keyPhrases: [
      { expr: 'got called off', pt: 'foi cancelado' },
      { expr: 'figure out a backup route', pt: 'encontrar uma rota alternativa' },
      { expr: 'hold on to', pt: 'guardar / segurar consigo' },
      { expr: 'ran out of battery', pt: 'ficou sem bateria' }
    ],
    questions: [
      {
        id: 'lst-b1-3-q1',
        prompt: 'O que aconteceu com o voo da manhã e quando o colega prevê chegar?',
        options: [
          'Atrasou seis horas em Atlanta, mas chegará antes da abertura',
          'Foi antecipado por neblina e ele já retirou o crachá',
          'Foi cancelado por neblina e ele deve chegar duas horas após o início da palestra principal',
          'Foi redirecionado sem escalas e ele perderá apenas os primeiros minutos'
        ],
        correctIndex: 2,
        explanation:
          '"called off" significa cancelado; "end up arriving two hours after the keynote starts" mostra o atraso real na chegada.',
        errorCause: 'phrasal_verb'
      },
      {
        id: 'lst-b1-3-q2',
        prompt: 'Por que o colega talvez não atenda o telefone antes das seis horas?',
        options: [
          'Porque estará apresentando sua palestra no palco principal',
          'Porque a bateria do seu carregador portátil acabou',
          'Porque o sinal do aeroporto de Atlanta está fora do ar',
          'Porque deixou o celular despachado na bagagem'
        ],
        correctIndex: 1,
        explanation:
          '"ran out of battery on my power bank, so I might not pick up" combina dois phrasal verbs: ficar sem ("run out of") e atender chamada ("pick up").',
        errorCause: 'phrasal_verb'
      }
    ]
  },
  {
    id: 'lst-b1-4',
    level: 'B1',
    category: 'Narrativa & Mistério',
    skillId: 'b1-past-continuous',
    title: 'O Apagão na Torre do Relógio',
    recommendedRate: 0.94,
    speakerNotePt: 'Depoimento em áudio de uma testemunha sobre a noite em que um manuscrito sumiu.',
    transcriptEn:
      "I was locking the archive hallway when the backup generator suddenly kicked in. At first I thought it was just the storm, because rain was hitting the skylights hard. While I was checking the fuse box downstairs, someone slipped past the courtyard gate wearing a dark raincoat. Strangely, the guard dog didn't bark once, which makes me think the intruder was someone it already knew.",
    translationPt:
      'Eu estava trancando o corredor do arquivo quando o gerador reserva entrou em ação de repente. A princípio pensei que fosse só a tempestade, porque a chuva batia forte nas claraboias. Enquanto eu verificava a caixa de fusíveis lá embaixo, alguém passou sorrateiramente pelo portão do pátio usando uma capa de chuva escura. Estranhamente, o cão de guarda não latiu nenhuma vez, o que me faz achar que o invasor era alguém que ele já conhecia.',
    keyPhrases: [
      { expr: 'kicked in', pt: 'entrou em ação / ligou automaticamente' },
      { expr: 'checking the fuse box', pt: 'verificando a caixa de fusíveis' },
      { expr: 'slipped past', pt: 'passou de fininho / escapuliu por' },
      { expr: "didn't bark once", pt: 'não latiu uma única vez' }
    ],
    questions: [
      {
        id: 'lst-b1-4-q1',
        prompt: 'O que a testemunha estava fazendo no exato momento em que o invasor passou pelo portão?',
        options: [
          'Fechando as claraboias por causa da tempestade',
          'Trancando o corredor principal do arquivo',
          'Ligando manualmente o gerador reserva',
          'Verificando a caixa de fusíveis no andar de baixo'
        ],
        correctIndex: 3,
        explanation:
          'A simultaneidade é marcada por "While": "While I was checking the fuse box downstairs, someone slipped past the courtyard gate."',
        errorCause: 'verb_tense'
      },
      {
        id: 'lst-b1-4-q2',
        prompt: 'O que leva a testemunha a suspeitar que o invasor era alguém conhecido?',
        options: [
          'O cão de guarda não latiu nenhuma vez',
          'O invasor vestia o uniforme oficial do arquivo',
          'O portão do pátio foi destrancado com a chave do zelador',
          'O gerador desligou exatamente após a passagem dele'
        ],
        correctIndex: 0,
        explanation:
          'A pista decisiva é o comportamento do animal: "the guard dog didn\'t bark once, which makes me think the intruder was someone it already knew."',
        errorCause: 'inference'
      }
    ]
  },
  {
    id: 'lst-b1-5',
    level: 'B1',
    category: 'Frases & Instruções',
    skillId: 'b1-modals',
    title: 'Checklist de Segurança em Viagens Corporativas',
    recommendedRate: 0.95,
    speakerNotePt: 'Orientação rápida do time de segurança da informação para desenvolvedores viajando.',
    transcriptEn:
      "Before you travel with a company laptop, keep two rules in mind. You don't have to install the legacy VPN client anymore, since zero-trust login handles authentication automatically. However, you mustn't connect to open airport Wi-Fi without turning on your mobile hotspot first. Also, you'd better back up any local branches tonight, because full-disk encryption resets are scheduled for Monday.",
    translationPt:
      'Antes de viajar com um notebook da empresa, tenha duas regras em mente. Você não precisa mais instalar o cliente VPN legado, já que o login zero-trust cuida da autenticação automaticamente. No entanto, você não deve de forma alguma se conectar a Wi-Fi aberto de aeroporto sem ligar primeiro o ponto de acesso do celular. Além disso, é melhor fazer backup de quaisquer branches locais hoje à noite, porque redefinições de criptografia completa de disco estão agendadas para segunda-feira.',
    keyPhrases: [
      { expr: "don't have to", pt: 'não precisa (não é obrigatório)' },
      { expr: "mustn't connect", pt: 'é proibido conectar' },
      { expr: "you'd better back up", pt: 'é melhor fazer backup (alerta forte)' },
      { expr: 'full-disk encryption resets', pt: 'redefinições de criptografia total de disco' }
    ],
    questions: [
      {
        id: 'lst-b1-5-q1',
        prompt: 'Qual é a orientação atual sobre o cliente VPN antigo?',
        options: [
          'É estritamente proibido desinstalá-lo antes da viagem',
          'Não é mais necessário instalá-lo porque o login zero-trust já autentica automaticamente',
          'Só deve ser ativado dentro de redes abertas de aeroporto',
          'Será substituído apenas após a segunda-feira'
        ],
        correctIndex: 1,
        explanation:
          '"You don\'t have to install" indica ausência de obrigação (não proibição), explicada pelo novo sistema zero-trust.',
        errorCause: 'condition_exception'
      },
      {
        id: 'lst-b1-5-q2',
        prompt: 'Qual comportamento é PROIBIDO pela política descrita no áudio?',
        options: [
          'Fazer backup de branches locais no domingo à noite',
          'Usar o notebook corporativo durante voos internacionais',
          'Usar o ponto de acesso móvel do celular corporativo',
          'Conectar-se a Wi-Fi aberto de aeroporto sem usar primeiro o roteador do celular'
        ],
        correctIndex: 3,
        explanation:
          '"you mustn\'t connect to open airport Wi-Fi without turning on your mobile hotspot first" expressa proibição direta.',
        errorCause: 'negation'
      }
    ]
  },
  {
    id: 'lst-b1-6',
    level: 'B1',
    category: 'Filmes & Ironia',
    skillId: 'b1-contrast-connectors',
    title: 'Bastidores de uma Série Policial',
    recommendedRate: 0.96,
    speakerNotePt: 'Trecho de entrevista com a roteirista principal comentando o desfecho da temporada.',
    transcriptEn:
      "Everyone assumes we mapped out the killer's identity from day one. Although the pilot looks tightly planned, we actually rewrote the entire third act halfway through filming. The lead actor's performance was so unsettling that our original suspect felt too predictable. It stressed the studio executives out, though. Still, once viewers watched the finale, nobody complained about the last-minute detour.",
    translationPt:
      'Todo mundo presume que planejamos a identidade do assassino desde o primeiro dia. Embora o piloto pareça meticulosamente planejado, na verdade reescrevemos todo o terceiro ato no meio das filmagens. A atuação do protagonista ficou tão perturbadora que nosso suspeito original pareceu previsível demais. Isso deixou os executivos do estúdio estressados, porém. Ainda assim, quando os espectadores assistiram ao final, ninguém reclamou do desvio de última hora.',
    keyPhrases: [
      { expr: 'mapped out', pt: 'planejou nos mínimos detalhes' },
      { expr: 'halfway through filming', pt: 'no meio das filmagens' },
      { expr: 'so unsettling', pt: 'tão perturbadora / inquietante' },
      { expr: 'last-minute detour', pt: 'desvio / mudança de última hora' }
    ],
    questions: [
      {
        id: 'lst-b1-6-q1',
        prompt: 'O que a roteirista revela sobre o planejamento do final da série?',
        options: [
          'Apesar da aparência calculada do piloto, todo o terceiro ato foi reescrito no meio das gravações',
          'Os executivos do estúdio escolheram o assassino antes mesmo do episódio piloto',
          'O público percebeu os furos do roteiro e reclamou bastante do episódio final',
          'A identidade do culpado nunca mudou desde o rascunho inicial'
        ],
        correctIndex: 0,
        explanation:
          '"Although the pilot looks tightly planned, we actually rewrote the entire third act halfway through filming" desmonta a suposição comum.',
        errorCause: 'listening'
      },
      {
        id: 'lst-b1-6-q2',
        prompt: 'Por que a equipe decidiu abandonar o suspeito original?',
        options: [
          'Porque o ator principal deixou o elenco antes do terceiro ato',
          'Porque o estúdio pediu um final mais leve para renovar a série',
          'Porque a atuação inquietante do protagonista fez o suspeito inicial parecer óbvio demais',
          'Porque o roteiro vazou na internet antes da exibição do piloto'
        ],
        correctIndex: 2,
        explanation:
          '"The lead actor\'s performance was so unsettling that our original suspect felt too predictable."',
        errorCause: 'interpretation'
      }
    ]
  },
  {
    id: 'lst-b1-7',
    level: 'B1',
    category: 'Tecnologia & Dados',
    skillId: 'b1-present-perfect',
    title: 'Daily Standup: Latência no Checkout',
    recommendedRate: 0.96,
    speakerNotePt: 'Engenheira backend relata o progresso de uma investigação de performance na daily.',
    transcriptEn:
      "Morning everyone. Since yesterday's standup, I've isolated the latency spike on the checkout endpoint. It turns out three microservices have been querying the same unindexed audit table every two seconds. I've already opened a pull request with a composite index, yet QA hasn't signed off on the load test. Once they approve it, I'll roll it out to ten percent of traffic first.",
    translationPt:
      'Bom dia a todos. Desde a daily de ontem, eu isolei o pico de latência no endpoint de checkout. Acontece que três microsserviços estão consultando a mesma tabela de auditoria sem índice a cada dois segundos. Eu já abri um pull request com um índice composto, mas o QA ainda não aprovou o teste de carga. Assim que aprovarem, vou liberar primeiro para dez por cento do tráfego.',
    keyPhrases: [
      { expr: 'latency spike', pt: 'pico de latência' },
      { expr: 'it turns out', pt: 'acontece que / descobriu-se que' },
      { expr: "hasn't signed off on", pt: 'ainda não deu aval / aprovou' },
      { expr: 'roll it out', pt: 'liberar gradualmente em produção' }
    ],
    questions: [
      {
        id: 'lst-b1-7-q1',
        prompt: 'Qual era a origem do pico de latência no endpoint de checkout?',
        options: [
          'Um bug introduzido pelo índice composto criado ontem',
          'Um aumento de dez por cento no tráfego de pagamentos',
          'Dois microsserviços travando durante o teste de carga de QA',
          'Três microsserviços consultando uma tabela de auditoria sem índice a cada dois segundos'
        ],
        correctIndex: 3,
        explanation:
          '"three microservices have been querying the same unindexed audit table every two seconds" descreve a causa exata e contínua.',
        errorCause: 'listening'
      },
      {
        id: 'lst-b1-7-q2',
        prompt: 'O que ainda impede a liberação gradual da correção?',
        options: [
          'A engenheira ainda precisa abrir o pull request com o índice',
          'O time de QA ainda não aprovou o teste de carga',
          'O banco de produção não suporta índices compostos',
          'Falta definir qual porcentagem do tráfego receberá a atualização'
        ],
        correctIndex: 1,
        explanation:
          '"I\'ve already opened a pull request... yet QA hasn\'t signed off on the load test" mostra o que já foi concluído e o único bloqueio pendente.',
        errorCause: 'verb_tense'
      }
    ]
  },

  // ===========================================================================
  // NÍVEL B2 (7 atividades · 14 questões · recommendedRate 0.98–1.02)
  // ===========================================================================
  {
    id: 'lst-b2-1',
    level: 'B2',
    category: 'Tecnologia & Dados',
    skillId: 'b2-semantic-nuances',
    title: 'Postmortem de Pipeline e Falsos Positivos',
    recommendedRate: 0.98,
    speakerNotePt: 'Engenheiro de dados corrige números e responsabilidades durante a revisão de um incidente.',
    transcriptEn:
      "Let's clear up the metrics from Tuesday's pipeline outage. Error rates dropped by twelve percent after the hotfix, not to twelve percent — we're currently sitting at four percent, which is still above our one-percent threshold. Between the ingestion worker and the schema validator, the former kept retrying malformed batches while the latter silently swallowed timeout exceptions. Interestingly, our pager alert looked comprehensive, yet it missed the root bottleneck because it only tracked memory usage rather than queue lag.",
    translationPt:
      'Vamos esclarecer as métricas da queda do pipeline de terça-feira. As taxas de erro caíram doze pontos percentuais após o hotfix, e não para doze por cento — estamos atualmente em quatro por cento, o que ainda fica acima do nosso limite de um por cento. Entre o worker de ingestão e o validador de esquema, o primeiro continuou retentando lotes malformados enquanto o segundo engoliu silenciosamente exceções de timeout. Curiosamente, nosso alerta parecia abrangente, mas deixou passar o gargalo raiz porque monitorava apenas uso de memória em vez do atraso da fila.',
    keyPhrases: [
      { expr: 'dropped by twelve percent', pt: 'caíram 12% (variação, não destino)' },
      { expr: 'the former / the latter', pt: 'o primeiro / o segundo mencionado' },
      { expr: 'silently swallowed', pt: 'engoliu silenciosamente (ignorou sem logar)' },
      { expr: 'looked comprehensive', pt: 'parecia abrangente (falso cognato de compreensivo)' }
    ],
    questions: [
      {
        id: 'lst-b2-1-q1',
        prompt: 'Qual é a taxa de erro atual do pipeline após o hotfix?',
        options: [
          '12%, pois caiu de 16% para 12%',
          '1%, dentro do limite aceitável da equipe',
          '4%, ainda acima do limite estipulado de 1%',
          '0%, pois o alerta deixou de disparar após o ajuste'
        ],
        correctIndex: 2,
        explanation:
          'O falante destaca a nuance "dropped by twelve percent, not to twelve percent — we\'re currently sitting at four percent, which is still above our one-percent threshold."',
        errorCause: 'detail_attention'
      },
      {
        id: 'lst-b2-1-q2',
        prompt: 'Qual componente ocultou silenciosamente as exceções de timeout?',
        options: [
          'O validador de esquema',
          'O worker de ingestão',
          'O sistema de pager de memória',
          'O próprio hotfix de terça-feira'
        ],
        correctIndex: 0,
        explanation:
          'Na dupla "the ingestion worker and the schema validator", "the latter" (o segundo mencionado) refere-se ao schema validator.',
        errorCause: 'pronoun_ref'
      }
    ]
  },
  {
    id: 'lst-b2-2',
    level: 'B2',
    category: 'Jogos & RPG',
    skillId: 'b2-abstract-vocab',
    title: 'Diário de Design: Economia de Itens em MMO',
    recommendedRate: 0.98,
    speakerNotePt: 'Game designer explica em um vídeo de bastidores como conter a inflação na casa de leilões.',
    transcriptEn:
      "Over the last two expansions, high-tier crafting mats have flooded the auction house, undermining the sense of progression for newer guilds. Rather than wiping player inventories — which would alienate loyal veterans — we're introducing a gold sink tied to fortress upgrades. Dismantling surplus armor now yields refinement shards that cannot be resold, thereby curbing market speculation. That won't eliminate inflation overnight, but it should stabilize prices within two patch cycles.",
    translationPt:
      'Nas últimas duas expansões, materiais de criação de alto nível inundaram a casa de leilões, minando o senso de progressão para guildas mais novas. Em vez de zerar os inventários dos jogadores — o que afastaria veteranos leais — estamos introduzindo um dreno de ouro ligado a melhorias de fortaleza. Desmontar armaduras excedentes agora gera fragmentos de refinamento que não podem ser revendidos, freando assim a especulação de mercado. Isso não eliminará a inflação da noite para o dia, mas deve estabilizar os preços em dois ciclos de patch.',
    keyPhrases: [
      { expr: 'undermining progression', pt: 'minando / prejudicando a progressão' },
      { expr: 'alienate loyal veterans', pt: 'afastar / hostilizar veteranos leais' },
      { expr: 'yields refinement shards', pt: 'gera / produz fragmentos de refinamento' },
      { expr: 'curbing market speculation', pt: 'freando a especulação de mercado' }
    ],
    questions: [
      {
        id: 'lst-b2-2-q1',
        prompt: 'Por que os desenvolvedores descartaram apagar os inventários dos jogadores?',
        options: [
          'Porque o banco de dados não permite remover itens de expansões antigas',
          'Porque essa medida afastaria os jogadores veteranos leais',
          'Porque isso aumentaria ainda mais a inflação na casa de leilões',
          'Porque guildas novas perderiam acesso às melhorias de fortaleza'
        ],
        correctIndex: 1,
        explanation:
          'O trecho entre travessões explica o motivo: "Rather than wiping player inventories — which would alienate loyal veterans..."',
        errorCause: 'vocabulary'
      },
      {
        id: 'lst-b2-2-q2',
        prompt: 'Por que desmontar armaduras excedentes ajuda a conter a especulação?',
        options: [
          'Porque devolve metade do ouro gasto diretamente à guilda',
          'Porque bloqueia a casa de leilões durante dois ciclos de patch',
          'Porque reduz instantaneamente o preço das expansões antigas',
          'Porque converte excesso de itens em fragmentos que não podem ser revendidos'
        ],
        correctIndex: 3,
        explanation:
          '"Dismantling surplus armor now yields refinement shards that cannot be resold, thereby curbing market speculation."',
        errorCause: 'inference'
      }
    ]
  },
  {
    id: 'lst-b2-3',
    level: 'B2',
    category: 'Narrativa & Mistério',
    skillId: 'b2-advanced-conditionals',
    title: 'Reconstrução da Cena do Cofre Vazio',
    recommendedRate: 0.99,
    speakerNotePt: 'Detetive analisa com sua parceira as hipóteses sobre o furto de um protótipo de chip.',
    transcriptEn:
      "Think about the timeline. If the thief had forced the magnetic lock from outside, the hallway sensor would have tripped immediately. It didn't, which means whoever opened the vault must've had a valid night-shift keycard. Wait — could the janitor have lent his badge by mistake? Hardly. He'd already left for Oslo two days earlier. Someone inside R and D might've cloned a credential during last week's fire drill, and we shouldn't have ruled out the contractors so quickly.",
    translationPt:
      'Pense na linha do tempo. Se o ladrão tivesse forçado a tranca magnética pelo lado de fora, o sensor do corredor teria disparado imediatamente. Não disparou, o que significa que quem abriu o cofre com certeza tinha um cartão válido do turno da noite. Espera — o zelador poderia ter emprestado o crachá por engano? Dificilmente. Ele já tinha partido para Oslo dois dias antes. Alguém de P&D pode ter clonado uma credencial durante o simulado de incêndio da semana passada, e nós não deveríamos ter descartado os terceirizados tão rápido.',
    keyPhrases: [
      { expr: 'would have tripped', pt: 'teria disparado (sensor/alarme)' },
      { expr: "must've had", pt: 'certamente tinha / deve ter tido' },
      { expr: 'hardly', pt: 'dificilmente / quase impossível' },
      { expr: "shouldn't have ruled out", pt: 'não deveríamos ter descartado' }
    ],
    questions: [
      {
        id: 'lst-b2-3-q1',
        prompt: 'Qual evidência prova que a tranca magnética não foi arrombada por fora?',
        options: [
          'O sensor do corredor não disparou',
          'O cartão do turno da noite foi encontrado intacto no chão',
          'O alarme do simulado de incêndio foi desligado manualmente',
          'Os terceirizados confirmaram que o cofre já estava aberto'
        ],
        correctIndex: 0,
        explanation:
          'A condicional irreal no passado ("If the thief had forced..., the hallway sensor would have tripped. It didn\'t") elimina a hipótese de arrombamento externo.',
        errorCause: 'verb_tense'
      },
      {
        id: 'lst-b2-3-q2',
        prompt: 'Por que o investigador descarta quase de imediato o envolvimento do zelador?',
        options: [
          'Porque o crachá dele não funciona no turno da noite',
          'Porque ele estava na equipe que conduziu o simulado de incêndio',
          'Porque ele já havia viajado para Oslo dois dias antes',
          'Porque o cartão dele havia sido cancelado pelo setor de P&D'
        ],
        correctIndex: 2,
        explanation:
          '"Hardly. He\'d already left for Oslo two days earlier" usa Past Perfect para mostrar que o zelador nem estava na cidade.',
        errorCause: 'inference'
      }
    ]
  },
  {
    id: 'lst-b2-4',
    level: 'B2',
    category: 'Filmes & Ironia',
    skillId: 'b2-idioms',
    title: 'Negociação Tensa nos Bastidores do Pitch',
    recommendedRate: 1.00,
    speakerNotePt: 'CTO conversa de forma urgente com o cofundador minutos antes de uma demo para investidores.',
    transcriptEn:
      "Look, cut me some slack — we found the memory leak forty minutes ago, and the live demo is still held together with duct tape. I know you'd rather play it safe with a prerecorded video, but if the investors smell smoke, we'll lose the bridge round. Let's bite the bullet, stick to the core workflow, and skip the experimental dashboard. If anyone asks about custom exports, we'll wing it with the architecture slide and follow up by Friday.",
    translationPt:
      'Olha, me dá um desconto — encontramos o vazamento de memória há quarenta minutos e a demonstração ao vivo ainda está sendo segurada na base da gambiarra. Sei que você preferiria jogar seguro com um vídeo pré-gravado, mas se os investidores sentirem cheiro de problema, vamos perder a rodada-ponte. Vamos encarar o risco, focar no fluxo principal e pular o painel experimental. Se alguém perguntar sobre exportações personalizadas, vamos improvisar com o slide de arquitetura e dar retorno até sexta.',
    keyPhrases: [
      { expr: 'cut me some slack', pt: 'me dá um desconto / pega leve comigo' },
      { expr: 'held together with duct tape', pt: 'mantido no ar na base da gambiarra' },
      { expr: 'bite the bullet', pt: 'encarar uma decisão difícil de frente' },
      { expr: 'wing it', pt: 'improvisar na hora sem preparo prévio' }
    ],
    questions: [
      {
        id: 'lst-b2-4-q1',
        prompt: 'Qual estratégia o falante propõe adotar para a apresentação?',
        options: [
          'Substituir toda a demonstração por um vídeo pré-gravado para evitar riscos',
          'Adiar a reunião com os investidores até sexta-feira para corrigir o vazamento',
          'Apresentar primeiro o painel experimental para desviar o foco do vazamento',
          'Fazer a demo ao vivo restrita ao fluxo principal, pulando o painel experimental'
        ],
        correctIndex: 3,
        explanation:
          '"Let\'s bite the bullet, stick to the core workflow, and skip the experimental dashboard" define exatamente o plano escolhido.',
        errorCause: 'idiom'
      },
      {
        id: 'lst-b2-4-q2',
        prompt: 'O que a equipe pretende fazer caso os investidores perguntem sobre exportações personalizadas?',
        options: [
          'Admitir que a funcionalidade foi cancelada definitivamente',
          'Improvisar na hora com o slide de arquitetura e enviar detalhes até sexta',
          'Rodar um script de exportação ao vivo mesmo sem testes',
          'Passar a pergunta para o time de engenharia responder no dia seguinte'
        ],
        correctIndex: 1,
        explanation:
          '"we\'ll wing it with the architecture slide and follow up by Friday" usa "wing it" no sentido idiomático de improvisar na hora.',
        errorCause: 'idiom'
      }
    ]
  },
  {
    id: 'lst-b2-5',
    level: 'B2',
    category: 'Diálogo Cotidiano',
    skillId: 'b2-reported-speech',
    title: 'Separando Fatos de Rumores no Escritório',
    recommendedRate: 1.00,
    speakerNotePt: 'Colega sênior manda um áudio acalmando a equipe sobre boatos de reestruturação.',
    transcriptEn:
      "Before you panic about the hallway gossip, let's separate facts from rumor. Several posts in the forum claim that the entire mobile division is being spun off next quarter. However, when I spoke to our VP this morning, she stated that no layoffs were on the table and that budget allocations hadn't even been finalized yet. Allegedly, two external consultants toured the third floor yesterday, which probably sparked the whole rumor mill, though nobody has verified who invited them.",
    translationPt:
      'Antes que você entre em pânico com a fofoca de corredor, vamos separar fatos de boato. Várias postagens no fórum afirmam que toda a divisão mobile será desmembrada no próximo trimestre. Porém, quando falei com a nossa vice-presidente hoje de manhã, ela afirmou que não havia demissões em pauta e que as alocações de orçamento ainda nem tinham sido finalizadas. Supostamente, dois consultores externos visitaram o terceiro andar ontem, o que provavelmente acendeu toda a fábrica de boatos, embora ninguém tenha verificado quem os convidou.',
    keyPhrases: [
      { expr: 'is being spun off', pt: 'está sendo desmembrada em empresa separada' },
      { expr: 'on the table', pt: 'em pauta / sendo considerado' },
      { expr: 'allegedly', pt: 'supostamente / segundo relatos não confirmados' },
      { expr: 'sparked the rumor mill', pt: 'deu início à onda de boatos' }
    ],
    questions: [
      {
        id: 'lst-b2-5-q1',
        prompt: 'O que a vice-presidente confirmou na conversa da manhã?',
        options: [
          'Que a divisão mobile será vendida no próximo trimestre',
          'Que dois consultores externos foram contratados para auditar o orçamento',
          'Que não há demissões em discussão e o orçamento nem foi fechado ainda',
          'Que o fórum interno será desativado por causa das fofocas'
        ],
        correctIndex: 2,
        explanation:
          'O relato direto da VP contraria o fórum: "she stated that no layoffs were on the table and that budget allocations hadn\'t even been finalized yet."',
        errorCause: 'listening'
      },
      {
        id: 'lst-b2-5-q2',
        prompt: 'Como o falante enquadra a história sobre os dois consultores no terceiro andar?',
        options: [
          'Como um relato não verificado que provavelmente disparou os boatos',
          'Como prova oficial de que haverá cortes no próximo trimestre',
          'Como uma visita já desmentida pessoalmente pela vice-presidente',
          'Como um encontro rotineiro com a equipe de recrutamento'
        ],
        correctIndex: 0,
        explanation:
          'Os marcadores de cautela "Allegedly" e "though nobody has verified who invited them" mostram que o falante trata o episódio como não confirmado.',
        errorCause: 'interpretation'
      }
    ]
  },
  {
    id: 'lst-b2-6',
    level: 'B2',
    category: 'Tecnologia & Dados',
    skillId: 'b2-critical-reading',
    title: 'Armadilha de Correlação no Teste A/B',
    recommendedRate: 1.01,
    speakerNotePt: 'Cientista de dados explica em um podcast interno por que uma métrica enganou o time de produto.',
    transcriptEn:
      "On paper, the redesigned onboarding funnel boosted day-one sign-ups by eighteen percent, so leadership was ready to pop the champagne. Yet once we segmented the cohort by traffic source, the lift disappeared for organic users. The jump coincided with a paid campaign targeting coupon hunters who churned within seventy-two hours. Relying purely on top-line averages masked a severe retention drop, proving once again that a prettier funnel can't compensate for misaligned acquisition.",
    translationPt:
      'No papel, o funil de onboarding redesenhado aumentou os cadastros do primeiro dia em dezoito por cento, então a liderança já estava pronta para estourar o champanhe. Contudo, assim que segmentamos a coorte por origem de tráfego, o ganho desapareceu para usuários orgânicos. O salto coincidiu com uma campanha paga voltada a caçadores de cupom que cancelavam em até setenta e duas horas. Confiar apenas em médias gerais do topo mascarou uma queda severa de retenção, provando mais uma vez que um funil mais bonito não compensa aquisição desalinhada.',
    keyPhrases: [
      { expr: 'on paper', pt: 'na teoria / nos números brutos' },
      { expr: 'segmented the cohort', pt: 'segmentamos o grupo/coorte' },
      { expr: 'churned within 72 hours', pt: 'cancelaram / abandonaram em até 72 horas' },
      { expr: 'top-line averages', pt: 'médias gerais agregadas' }
    ],
    questions: [
      {
        id: 'lst-b2-6-q1',
        prompt: 'Por que o aumento de 18% nos cadastros não comprovou o sucesso do novo onboarding?',
        options: [
          'Porque o cálculo estatístico somou os dados de duas semanas por engano',
          'Porque o salto veio de uma campanha paga com caçadores de cupom que saíam em até 72h, sem melhora no tráfego orgânico',
          'Porque a liderança cancelou o teste antes de completar setenta e duas horas',
          'Porque apenas usuários antigos conseguiram visualizar o novo funil'
        ],
        correctIndex: 1,
        explanation:
          'A segmentação revelou que "the lift disappeared for organic users" e que o pico coincidiu com tráfego pago de curtíssima retenção.',
        errorCause: 'interpretation'
      },
      {
        id: 'lst-b2-6-q2',
        prompt: 'Qual falha de análise o cientista de dados aponta como lição principal?',
        options: [
          'Investir em campanhas pagas sempre prejudica usuários orgânicos',
          'Testes A/B não devem ser aplicados a telas de cadastro inicial',
          'O design visual do funil não tem nenhuma relevância em produtos digitais',
          'Olhar apenas médias agregadas escondeu uma queda grave de retenção'
        ],
        correctIndex: 3,
        explanation:
          '"Relying purely on top-line averages masked a severe retention drop" sintetiza o erro analítico criticado no áudio.',
        errorCause: 'listening'
      }
    ]
  },
  {
    id: 'lst-b2-7',
    level: 'B2',
    category: 'Frases & Instruções',
    skillId: 'b2-ambiguity',
    title: 'Política de Plantão e Compensação de Horas',
    recommendedRate: 1.02,
    speakerNotePt: 'Gerente de engenharia esclarece dúvidas sobre a nova regra de sobreaviso (on-call).',
    transcriptEn:
      "A couple of people misread the new on-call policy, so let me clarify. Serving a weekend rotation does not draw extra base pay; rather, it yields two flex days that must be redeemed within sixty days. As the shift starts at six p.m. Friday, you're expected to respond to severity-one pages within fifteen minutes, whereas minor alerts can wait until Monday morning. Also, since last quarter's audit, swapping shifts requires manager sign-off only when it pushes someone past two consecutive weekends.",
    translationPt:
      'Algumas pessoas interpretaram mal a nova política de plantão, então deixe-me esclarecer. Cumprir uma escala de fim de semana não gera salário-base extra; em vez disso, rende dois dias de folga flexível que devem ser usados em até sessenta dias. Como o turno começa às seis da tarde de sexta, espera-se resposta a alertas de severidade um em até quinze minutos, enquanto alertas menores podem esperar até segunda de manhã. Além disso, desde a auditoria do último trimestre, trocar turnos exige aprovação do gerente apenas quando faz alguém passar de dois fins de semana consecutivos.',
    keyPhrases: [
      { expr: 'does not draw extra base pay', pt: 'não gera remuneração-base adicional' },
      { expr: 'yields two flex days', pt: 'rende dois dias de folga flexível' },
      { expr: 'must be redeemed within', pt: 'devem ser utilizados dentro de' },
      { expr: 'requires manager sign-off', pt: 'exige aprovação da gerência' }
    ],
    questions: [
      {
        id: 'lst-b2-7-q1',
        prompt: 'Qual é a compensação prevista para quem cumpre um plantão de fim de semana?',
        options: [
          'Dois dias de folga flexível para usar em até 60 dias, sem acréscimo no salário-base',
          'Aumento direto no salário-base somado a um dia de folga na segunda-feira',
          'Dois dias de folga que podem ser acumulados sem prazo de validade',
          'Pagamento extra por alerta respondido em menos de quinze minutos'
        ],
        correctIndex: 0,
        explanation:
          'Observe os verbos multi-sentido "draw" (obter/gerar pagamento) e "yield" (render): "does not draw extra base pay; rather, it yields two flex days that must be redeemed within sixty days."',
        errorCause: 'vocabulary'
      },
      {
        id: 'lst-b2-7-q2',
        prompt: 'Em qual situação a troca de plantão entre colegas exige aprovação do gerente?',
        options: [
          'Em absolutamente toda troca solicitada após sexta-feira às 18h',
          'Sempre que houver alertas de severidade um em aberto',
          'Apenas quando fizer alguém trabalhar mais de dois fins de semana seguidos',
          'Somente quando a pessoa já tiver usado seus dias flexíveis no trimestre'
        ],
        correctIndex: 2,
        explanation:
          'A condição restritiva vem no final: "requires manager sign-off only when it pushes someone past two consecutive weekends."',
        errorCause: 'condition_exception'
      }
    ]
  },

  // ===========================================================================
  // NÍVEL C1 (6 atividades · 12 questões · recommendedRate 1.02–1.08)
  // ===========================================================================
  {
    id: 'lst-c1-1',
    level: 'C1',
    category: 'Filmes & Ironia',
    skillId: 'c1-irony-sarcasm',
    title: 'Elogio Envenenado na Sala de Reunião',
    recommendedRate: 1.02,
    speakerNotePt: 'Diretor de operações de uma série dramática reage com sarcasmo a um deploy desastroso de sexta-feira.',
    transcriptEn:
      "Oh, brilliant move shipping the autonomous billing engine at four fifty-five on a Friday without a kill switch — truly a masterclass in operational restraint. I'm sure our enterprise clients will find triple-charging rather charming, almost quaint. Look, I'm not saying the architecture is salvageable, nor am I suggesting anyone pack their desk tonight. Still, you might want to treat Monday's postmortem as less of a victory lap and more of a survival exercise.",
    translationPt:
      'Ah, jogada brilhante colocar o motor autônomo de cobrança no ar às quatro e cinquenta e cinco de uma sexta sem interruptor de emergência — realmente uma aula magna de prudência operacional. Tenho certeza de que nossos clientes corporativos acharão a cobrança triplicada bem charmosa, quase pitoresca. Olha, não estou dizendo que a arquitetura tenha salvação, nem sugerindo que alguém arrume a mesa hoje à noite. Ainda assim, talvez seja bom encarar o postmortem de segunda menos como volta olímpica e mais como exercício de sobrevivência.',
    keyPhrases: [
      { expr: 'without a kill switch', pt: 'sem mecanismo de desligamento imediato' },
      { expr: 'masterclass in operational restraint', pt: 'ironia: aula de prudência operacional' },
      { expr: 'pack their desk', pt: 'arrumar as coisas por demissão' },
      { expr: 'victory lap', pt: 'volta da vitória / celebração antecipada' }
    ],
    questions: [
      {
        id: 'lst-c1-1-q1',
        prompt: 'Qual é a avaliação real do diretor sobre o lançamento feito na sexta às 16h55?',
        options: [
          'Ele elogia a agilidade da equipe em entregar antes do fim de semana',
          'Ele acredita que clientes corporativos costumam relevar erros de cobrança',
          'Ele considera a arquitetura fácil de recuperar caso desliguem o motor',
          'Ele julga o lançamento extremamente imprudente por ir ao ar sem trava de segurança e triplicar cobranças'
        ],
        correctIndex: 3,
        explanation:
          'Termos como "brilliant move", "masterclass in operational restraint" e "charming" estão invertidos por sarcasmo puro diante de um erro grave em produção.',
        errorCause: 'sarcasm'
      },
      {
        id: 'lst-c1-1-q2',
        prompt: 'Qual ameaça velada está contida na frase final sobre a segunda-feira?',
        options: [
          'A reunião será cancelada para dar foco à correção emergencial',
          'O postmortem será rigoroso e decisivo para a permanência e credibilidade dos envolvidos',
          'Todos os engenheiros já foram demitidos antes mesmo de segunda-feira',
          'A empresa fará uma celebração discreta assim que o estorno terminar'
        ],
        correctIndex: 1,
        explanation:
          'Suavização típica em inglês ("you might want to treat... as... a survival exercise") sinaliza cobrança duríssima e risco real de consequências profissionais.',
        errorCause: 'inference'
      }
    ]
  },
  {
    id: 'lst-c1-2',
    level: 'C1',
    category: 'Narrativa & Mistério',
    skillId: 'c1-inversions',
    title: 'Confissão no Trem Noturno',
    recommendedRate: 1.04,
    speakerNotePt: 'Monólogo de suspense em que o narrador reconstrói a armadilha em que caiu no porto de Antuérpia.',
    transcriptEn:
      "Not only had the archivist altered the shipping manifests, he had deliberately planted my signature on the customs clearance. Little did I realize back in October that accepting a routine courier job would entangle me in a decade-old forgery ring. Had I bothered to cross-check the vessel's registry before docking in Antwerp, I could have walked away with my reputation intact. Never again will I mistake polite indifference for innocence — in that port, silence is rarely accidental; it's purchased.",
    translationPt:
      'O arquivista não apenas havia alterado os manifestos de carga, como também plantara deliberadamente minha assinatura na liberação alfandegária. Mal sabia eu lá em outubro que aceitar um serviço rotineiro de entregas me envolveria em uma quadrilha de falsificação de uma década. Se eu tivesse me dado ao trabalho de cruzar o registro do navio antes de atracar em Antuérpia, poderia ter saído com minha reputação intacta. Nunca mais confundirei indiferença educada com inocência — naquele porto, o silêncio raramente é acidental; ele é comprado.',
    keyPhrases: [
      { expr: 'Not only had...', pt: 'Não apenas havia... (inversão enfática)' },
      { expr: 'Little did I realize', pt: 'Mal imaginava eu' },
      { expr: 'Had I bothered to', pt: 'Se eu tivesse me dado ao trabalho de' },
      { expr: 'entangle me in', pt: 'me enredar / envolver em' }
    ],
    questions: [
      {
        id: 'lst-c1-2-q1',
        prompt: 'De que maneira o arquivista comprometeu o narrador?',
        options: [
          'Alterou os manifestos de carga e inseriu de propósito a assinatura do narrador na liberação alfandegária',
          'Roubou o registro oficial do navio depois que o narrador chegou a Antuérpia',
          'Subornou o narrador em outubro para silenciar os inspetores do porto',
          'Recusou-se a assinar os documentos de entrega de uma carga legal'
        ],
        correctIndex: 0,
        explanation:
          'A inversão "Not only had the archivist altered..." não é pergunta, mas ênfase somada a "deliberately planted my signature on the customs clearance."',
        errorCause: 'grammar'
      },
      {
        id: 'lst-c1-2-q2',
        prompt: 'Que precaução o narrador lamenta não ter tomado antes de atracar em Antuérpia?',
        options: [
          'Ter recusado qualquer contato com o arquivista desde o início da década',
          'Ter denunciado a indiferença dos funcionários da alfândega',
          'Ter conferido o registro da embarcação antes de atracar',
          'Ter exigido pagamento adiantado pelo serviço de entrega'
        ],
        correctIndex: 2,
        explanation:
          '"Had I bothered to cross-check the vessel\'s registry before docking in Antwerp" equivale a "If I had bothered...", apontando o arrependimento exato.',
        errorCause: 'condition_exception'
      }
    ]
  },
  {
    id: 'lst-c1-3',
    level: 'C1',
    category: 'Tecnologia & Dados',
    skillId: 'c1-technical-academic',
    title: 'Consistência Eventual em Sistemas Distribuídos',
    recommendedRate: 1.05,
    speakerNotePt: 'Trecho de uma palestra técnica sobre trade-offs entre microsserviços assíncronos e monólitos.',
    transcriptEn:
      'Teams routinely adopt event-driven architectures chasing horizontal scalability, only to gloss over the operational tax of eventual consistency. When an order service emits a payment event asynchronously, transient network partitions can compound duplicate deliveries unless downstream consumers are strictly idempotent. Worse still, retrofitting distributed tracing after latency regressions surface rarely pays off; observability has to be baked into the contract from day one. In the long run, boring transactional monoliths often outperform prematurely fractured services that spend half their CPU budget serializing retries.',
    translationPt:
      'Equipes adotam rotineiramente arquiteturas orientadas a eventos em busca de escalabilidade horizontal, apenas para minimizar o custo operacional da consistência eventual. Quando um serviço de pedidos emite um evento de pagamento de forma assíncrona, partições transitórias de rede podem agravar entregas duplicadas, a menos que os consumidores a jusante sejam estritamente idempotentes. Pior ainda, adaptar rastreamento distribuído depois que regressões de latência aparecem raramente compensa; observabilidade precisa estar embutida no contrato desde o primeiro dia. No longo prazo, monólitos transacionais sem glamour frequentemente superam serviços fragmentados prematuramente que gastam metade do orçamento de CPU serializando retentativas.',
    keyPhrases: [
      { expr: 'gloss over', pt: 'passar por cima / minimizar um problema' },
      { expr: 'compound duplicate deliveries', pt: 'agravar / multiplicar entregas duplicadas' },
      { expr: 'retrofitting distributed tracing', pt: 'encaixar rastreamento distribuído tardiamente' },
      { expr: 'baked into the contract', pt: 'embutida no desenho desde o início' }
    ],
    questions: [
      {
        id: 'lst-c1-3-q1',
        prompt: 'Qual falha recorrente o palestrante critica na adoção de arquiteturas orientadas a eventos?',
        options: [
          'Elas impedem qualquer forma de escalabilidade horizontal em sistemas de pedidos',
          'Equipes minimizam o custo operacional da consistência eventual e arriscam duplicidades sem consumidores idempotentes',
          'Partições de rede só afetam sistemas que já possuem rastreamento distribuído',
          'Eventos assíncronos eliminam a necessidade de contratos de observabilidade'
        ],
        correctIndex: 1,
        explanation:
          '"gloss over the operational tax of eventual consistency" e "compound duplicate deliveries unless downstream consumers are strictly idempotent" concentram a crítica técnica.',
        errorCause: 'vocabulary'
      },
      {
        id: 'lst-c1-3-q2',
        prompt: 'Qual tese o palestrante defende na conclusão ao comparar arquiteturas?',
        options: [
          'Rastreamento distribuído deve ser adicionado somente após a primeira regressão de latência',
          'Todo sistema financeiro deve migrar para microsserviços já no primeiro dia',
          'Monólitos transacionais consomem metade da CPU apenas com serialização de eventos',
          'No longo prazo, monólitos simples costumam superar serviços fragmentados cedo demais que desperdiçam CPU com retentativas'
        ],
        correctIndex: 3,
        explanation:
          '"In the long run, boring transactional monoliths often outperform prematurely fractured services that spend half their CPU budget serializing retries."',
        errorCause: 'inference'
      }
    ]
  },
  {
    id: 'lst-c1-4',
    level: 'C1',
    category: 'Jogos & RPG',
    skillId: 'c1-subtext',
    title: 'O Conselheiro Real e a Aliança Frágil',
    recommendedRate: 1.06,
    speakerNotePt: 'Diálogo político cheio de subtexto em um RPG narrativo antes de um conselho de guerra.',
    transcriptEn:
      "Your Grace speaks fondly of Lord Vance's loyalty, and far be it from me to cast doubt on a man who lent the crown three regiments during the siege. Curious, though, that his supply wagons always seem to stall whenever the southern border needs reinforcing, yet arrive a day early when his own silver mines are threatened. By all means, grant him command of the citadel if you wish. Just ensure the treasury keys remain in hands that don't owe half their fortune to the northern syndicate.",
    translationPt:
      'Vossa Graça fala com carinho da lealdade de Lorde Vance, e longe de mim lançar dúvidas sobre um homem que emprestou três regimentos à coroa durante o cerco. Curioso, porém, que suas carroças de suprimentos sempre pareçam atrasar quando a fronteira sul precisa de reforços, mas cheguem um dia antes quando suas próprias minas de prata estão ameaçadas. Sem dúvida, conceda-lhe o comando da cidadela se desejar. Apenas garanta que as chaves do tesouro permaneçam em mãos que não devam metade de sua fortuna ao sindicato do norte.',
    keyPhrases: [
      { expr: 'far be it from me to cast doubt', pt: 'longe de mim lançar dúvidas (falsa modéstia)' },
      { expr: 'always seem to stall', pt: 'sempre parecem travar / atrasar' },
      { expr: 'by all means', pt: 'fique à vontade / sem dúvida (aqui irônico)' },
      { expr: 'owe half their fortune to', pt: 'devem metade de sua fortuna a' }
    ],
    questions: [
      {
        id: 'lst-c1-4-q1',
        prompt: 'O que o conselheiro insinua nas entrelinhas sobre Lorde Vance?',
        options: [
          'Que Vance é incompetente em logística e precisa de ajuda na fronteira sul',
          'Que as minas de prata da coroa deveriam ser entregues ao sindicato do norte',
          'Que Vance age por interesse próprio e possui dívidas suspeitas com o sindicato do norte, não merecendo acesso ao tesouro',
          'Que Vance nunca enviou regimentos para defender a coroa durante o cerco'
        ],
        correctIndex: 2,
        explanation:
          'O contraste entre o atraso seletivo na fronteira e a pontualidade nas próprias minas, somado à referência às chaves do tesouro e ao sindicato do norte, acusa conflito de lealdade.',
        errorCause: 'inference'
      },
      {
        id: 'lst-c1-4-q2',
        prompt: 'Qual é o efeito retórico de "far be it from me to cast doubt" e "By all means, grant him command"?',
        options: [
          'Cortesia diplomática que disfarça uma forte advertência contra dar poder irrestrito a Vance',
          'Apoio genuíno e incondicional à nomeação de Vance como comandante',
          'Pedido formal para o conselheiro assumir pessoalmente os três regimentos',
          'Indiferença completa quanto ao destino da cidadela e do tesouro real'
        ],
        correctIndex: 0,
        explanation:
          'No subtexto cortesão, negar intenção de acusar ("far be it from me") imediatamente antes de apresentar evidências comprometedoras reforça a desconfiança sem desrespeitar abertamente o monarca.',
        errorCause: 'sarcasm'
      }
    ]
  },
  {
    id: 'lst-c1-5',
    level: 'C1',
    category: 'Diálogo Cotidiano',
    skillId: 'c1-register',
    title: 'Desabafo Pós-Hackathon em um Pub de Londres',
    recommendedRate: 1.07,
    speakerNotePt: 'Engenheiro britânico comenta em registro coloquial o desfecho de um hackathon exaustivo.',
    transcriptEn:
      "Honestly mate, I'm utterly knackered. We pulled an all-nighter trying to wire up the real-time graph engine, and our frontend build went pear-shaped twenty minutes before the judges walked over. I reckon we would've nailed second place if the venue Wi-Fi hadn't packed in right during our live query. Bit gutted not to make the podium, mind you, though the feedback from the lead architect was spot-on — turns out our caching layer was proper overkill for a prototype.",
    translationPt:
      'Sinceramente, cara, estou completamente acabado. Viramos a noite tentando conectar o motor de grafos em tempo real, e o build do nosso frontend deu totalmente errado vinte minutos antes de os jurados se aproximarem. Eu acho que teríamos cravado o segundo lugar se o Wi-Fi do local não tivesse parado de funcionar bem na hora da nossa consulta ao vivo. Fiquei meio chateado por não subir ao pódio, confesso, embora o feedback do arquiteto principal tenha sido certeiro — no fim, nossa camada de cache era um exagero completo para um protótipo.',
    keyPhrases: [
      { expr: 'utterly knackered', pt: 'completamente exausto (UK)' },
      { expr: 'went pear-shaped', pt: 'desandou / deu totalmente errado (UK)' },
      { expr: 'packed in', pt: 'pifou / parou de funcionar (UK)' },
      { expr: 'bit gutted / spot-on', pt: 'meio arrasado (UK) / certeiro' }
    ],
    questions: [
      {
        id: 'lst-c1-5-q1',
        prompt: 'Quais dois problemas técnicos atrapalharam a equipe na reta final do hackathon?',
        options: [
          'O motor de grafos não foi concluído e os jurados encerraram o evento 20 minutos mais cedo',
          'O build do frontend falhou 20 minutos antes da banca e o Wi-Fi do local caiu durante a consulta ao vivo',
          'O protótipo perdeu a conexão com o banco por falta de camada de cache',
          'A equipe dormiu demais e esqueceu de configurar o ambiente de apresentação'
        ],
        correctIndex: 1,
        explanation:
          'Expressões britânicas coloquiais marcam os dois incidentes: "went pear-shaped" (deu errado) e "packed in" (pifou/parou de funcionar).',
        errorCause: 'vocabulary'
      },
      {
        id: 'lst-c1-5-q2',
        prompt: 'Qual é a postura do engenheiro diante do resultado e da crítica do arquiteto?',
        options: [
          'Revoltado com os jurados por não reconhecerem o valor do cache avançado',
          'Aliviado por ter garantido o segundo lugar apesar da queda do Wi-Fi',
          'Indiferente ao pódio, mas convencido de que o arquiteto não entendeu o protótipo',
          'Um pouco frustrado por ficar fora do pódio, mas concorda que o arquiteto acertou ao apontar excesso no cache'
        ],
        correctIndex: 3,
        explanation:
          '"Bit gutted" expressa decepção moderada, enquanto "spot-on" (certeiro) e "proper overkill" (exagero total) mostram concordância sincera com a crítica.',
        errorCause: 'idiom'
      }
    ]
  },
  {
    id: 'lst-c1-6',
    level: 'C1',
    category: 'Filmes & Ironia',
    skillId: 'c1-figurative',
    title: 'Por que Adaptações de Jogos Finalmente Funcionam',
    recommendedRate: 1.08,
    speakerNotePt: 'Trecho de um ensaio em vídeo analisando a mudança de qualidade em adaptações de videogames.',
    transcriptEn:
      "For two decades, Hollywood treated video game adaptations as disposable cash grabs, stripping away the interactive tension that made the source material resonate in the first place. What shifted wasn't merely bigger budgets; showrunners finally stopped mimicking cutscenes beat for beat and started translating player agency into dramatic stakes. Yet success carries its own trap: studios are now greenlighting lore-heavy franchises at breakneck speed, risking fatigue before audiences even catch their breath. Fidelity without restraint can backfire just as hard as apathy.",
    translationPt:
      'Por duas décadas, Hollywood tratou adaptações de videogames como caça-níqueis descartáveis, arrancando a tensão interativa que fazia a obra original ressoar em primeiro lugar. O que mudou não foram apenas orçamentos maiores; os showrunners finalmente pararam de imitar cutscenes passo a passo e começaram a traduzir a agência do jogador em riscos dramáticos. Ainda assim, o sucesso traz sua própria armadilha: os estúdios agora estão aprovando franquias carregadas de lore em velocidade alucinante, arriscando cansar o público antes mesmo que respire. Fidelidade sem contenção pode sair pela culatra tão forte quanto a apatia.',
    keyPhrases: [
      { expr: 'disposable cash grabs', pt: 'caça-níqueis descartáveis' },
      { expr: 'translating player agency into dramatic stakes', pt: 'traduzir a agência do jogador em tensão dramática' },
      { expr: 'at breakneck speed', pt: 'em velocidade vertiginosa' },
      { expr: 'can backfire', pt: 'pode sair pela culatra' }
    ],
    questions: [
      {
        id: 'lst-c1-6-q1',
        prompt: 'Segundo o ensaio, qual foi a verdadeira virada que melhorou as adaptações recentes?',
        options: [
          'Roteiristas deixaram de apenas copiar cutscenes e passaram a traduzir a agência do jogador em peso dramático',
          'Os estúdios finalmente passaram a reproduzir cada cutscene do jogo com fidelidade literal',
          'O aumento de orçamento eliminou a necessidade de adaptar o lore das franquias',
          'Hollywood decidiu focar apenas em jogos curtos sem tensão interativa'
        ],
        correctIndex: 0,
        explanation:
          '"What shifted wasn\'t merely bigger budgets; showrunners finally stopped mimicking cutscenes beat for beat and started translating player agency into dramatic stakes."',
        errorCause: 'interpretation'
      },
      {
        id: 'lst-c1-6-q2',
        prompt: 'Que alerta o narrador faz sobre o momento atual da indústria?',
        options: [
          'As adaptações voltaram a perder financiamento por falta de público',
          'Os jogadores passaram a rejeitar séries fiéis ao universo original dos jogos',
          'Aprovar franquias densas em ritmo acelerado pode causar fadiga e fazer o excesso de fidelidade sem medida sair pela culatra',
          'Apenas produções de baixo orçamento conseguem manter a qualidade narrativa'
        ],
        correctIndex: 2,
        explanation:
          'As duas frases finais apresentam a armadilha do sucesso: ritmo acelerado de franquias densas ("at breakneck speed, risking fatigue") e "Fidelity without restraint can backfire".',
        errorCause: 'inference'
      }
    ]
  }
];
