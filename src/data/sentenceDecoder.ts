import type { CefrLevel, ErrorCause } from '../types';

export interface SemanticChunk {
  text: string;
  role: string;
  ptGloss: string;
  category: 'subject' | 'action' | 'object' | 'time_limit' | 'condition' | 'exception' | 'contrast' | 'purpose' | 'modifier';
}

export interface CuratedDecodedSentence {
  id: string;
  level: CefrLevel;
  sourceKind: 'Jogo' | 'Legenda' | 'Tecnologia' | 'Leitura';
  skillId: string;
  sentence: string;
  naturalPt: string;
  grammarPattern: string;
  chunks: SemanticChunk[];
  trapNote: string;
  radar?: {
    action: string;
    target: string;
    quantity?: string;
    conditionOrDeadline?: string;
    exception?: string;
    consequence?: string;
    reward?: string;
  };
}

export interface GameRadarDrill {
  id: string;
  level: CefrLevel;
  skillId: string;
  title: string;
  gameText: string;
  askField: 'Ação' | 'Alvo' | 'Quantidade' | 'Prazo / Condição' | 'Exceção' | 'Consequência' | 'Recompensa';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  errorCause: ErrorCause;
}

export const CURATED_DECODED_SENTENCES: CuratedDecodedSentence[] = [
  {
    id: 'dec-1',
    level: 'A1',
    sourceKind: 'Jogo',
    skillId: 'a1-simple-present',
    sentence: 'This amulet grants fire resistance and reduces poison duration by 50%.',
    naturalPt: 'Este amuleto concede resistência a fogo e reduz a duração de veneno em 50%.',
    grammarPattern: 'Simple Present (-s) para efeitos permanentes de item + variação numérica (by)',
    chunks: [
      { text: 'This amulet', role: 'Sujeito (o item)', ptGloss: 'Este amuleto', category: 'subject' },
      { text: 'grants', role: 'Ação permanente (-s)', ptGloss: 'concede', category: 'action' },
      { text: 'fire resistance', role: 'Alvo / efeito 1', ptGloss: 'resistência a fogo', category: 'object' },
      { text: 'and reduces poison duration', role: 'Ação + efeito 2', ptGloss: 'e reduz a duração de veneno', category: 'action' },
      { text: 'by 50%.', role: 'Quantidade (delta)', ptGloss: 'em 50% (cai pela metade)', category: 'modifier' }
    ],
    trapNote: 'O "-s" em "grants" e "reduces" NÃO é plural — indica verbo no presente simples descrevendo efeito fixo.',
    radar: {
      action: 'Concede resistência + reduz duração',
      target: 'Fogo e veneno',
      quantity: 'Redução de 50%'
    }
  },
  {
    id: 'dec-2',
    level: 'A2',
    sourceKind: 'Jogo',
    skillId: 'a2-connectors',
    sentence: 'You must deliver the supplies before sunset unless the bridge is closed.',
    naturalPt: 'Você precisa entregar os suprimentos antes do pôr do sol, a menos que a ponte esteja fechada.',
    grammarPattern: 'Modal de obrigação (must) + prazo (before) + exceção negativa (unless)',
    chunks: [
      { text: 'You', role: 'Sujeito', ptGloss: 'Você', category: 'subject' },
      { text: 'must deliver', role: 'Obrigação + ação', ptGloss: 'precisa entregar', category: 'action' },
      { text: 'the supplies', role: 'Alvo / objeto', ptGloss: 'os suprimentos', category: 'object' },
      { text: 'before sunset', role: 'Prazo limite', ptGloss: 'antes do pôr do sol', category: 'time_limit' },
      { text: 'unless', role: 'Marcador de exceção', ptGloss: 'a menos que / se não', category: 'exception' },
      { text: 'the bridge is closed.', role: 'Condição que suspende a regra', ptGloss: 'a ponte esteja fechada', category: 'condition' }
    ],
    trapNote: 'Troque "unless" mentalmente por "se não / exceto se": se a ponte estiver fechada, a obrigação muda.',
    radar: {
      action: 'Entregar (obrigatório)',
      target: 'Os suprimentos',
      conditionOrDeadline: 'Antes do pôr do sol',
      exception: 'Ponte fechada'
    }
  },
  {
    id: 'dec-3',
    level: 'A2',
    sourceKind: 'Tecnologia',
    skillId: 'a2-connectors',
    sentence: 'We delayed the release until Friday because of a memory leak, to guarantee stable frames.',
    naturalPt: 'Adiamos o lançamento até sexta por causa de um vazamento de memória, para garantir quadros estáveis.',
    grammarPattern: 'Duração/limite (until) + causa nominal (because of) + finalidade (to + verbo)',
    chunks: [
      { text: 'We delayed the release', role: 'Sujeito + ação no passado', ptGloss: 'Adiamos o lançamento', category: 'action' },
      { text: 'until Friday', role: 'Limite temporal', ptGloss: 'até sexta-feira', category: 'time_limit' },
      { text: 'because of a memory leak,', role: 'Motivo (substantivo)', ptGloss: 'por causa de um vazamento de memória', category: 'condition' },
      { text: 'to guarantee stable frames.', role: 'Finalidade / objetivo', ptGloss: 'para garantir quadros estáveis', category: 'purpose' }
    ],
    trapNote: 'Separe sempre motivo ("because of...") de objetivo ("to guarantee...").',
    radar: {
      action: 'Adiar lançamento',
      target: 'Nova versão',
      conditionOrDeadline: 'Até sexta-feira',
      consequence: 'Garantir estabilidade de FPS'
    }
  },
  {
    id: 'dec-4',
    level: 'B1',
    sourceKind: 'Jogo',
    skillId: 'b1-modals',
    sentence: "You don't have to defeat the boss, but you mustn't leave the arena.",
    naturalPt: 'Você não precisa derrotar o chefe, mas é proibido sair da arena.',
    grammarPattern: "Ausência de obrigação (don't have to) + contraste (but) + proibição (mustn't)",
    chunks: [
      { text: "You don't have to defeat", role: 'Ação OPCIONAL', ptGloss: 'Você não precisa derrotar', category: 'action' },
      { text: 'the boss,', role: 'Alvo opcional', ptGloss: 'o chefe', category: 'object' },
      { text: 'but', role: 'Virada de contraste', ptGloss: 'mas / porém', category: 'contrast' },
      { text: "you mustn't leave", role: 'PROIBIÇÃO estrita', ptGloss: 'você não pode sair', category: 'exception' },
      { text: 'the arena.', role: 'Local restrito', ptGloss: 'da arena', category: 'object' }
    ],
    trapNote: "Brasileiros costumam ler \"don't have to\" como proibido — na verdade significa OPCIONAL!",
    radar: {
      action: 'Permanecer na arena (derrotar chefe é opcional)',
      target: 'Arena / Chefe',
      exception: 'Proibido sair da arena'
    }
  },
  {
    id: 'dec-5',
    level: 'B1',
    sourceKind: 'Legenda',
    skillId: 'b2-past-perfect',
    sentence: 'By the time the patrol reached the docks, the smuggler had already vanished.',
    naturalPt: 'Quando a patrulha chegou às docas, o contrabandista já tinha desaparecido.',
    grammarPattern: 'Linha do tempo dupla: By the time + Past Simple → Past Perfect (had + particípio)',
    chunks: [
      { text: 'By the time', role: 'Marco temporal (chegada tardia)', ptGloss: 'Quando / na hora em que', category: 'time_limit' },
      { text: 'the patrol reached the docks,', role: 'Evento 2 (aconteceu DEPOIS)', ptGloss: 'a patrulha chegou às docas', category: 'action' },
      { text: 'the smuggler', role: 'Sujeito principal', ptGloss: 'o contrabandista', category: 'subject' },
      { text: 'had already vanished.', role: 'Evento 1 (JÁ tinha ocorrido ANTES)', ptGloss: 'já tinha desaparecido', category: 'action' }
    ],
    trapNote: 'A ordem das palavras não é a ordem cronológica: "had vanished" ocorreu antes da chegada da patrulha.',
    radar: {
      action: 'Contrabandista desapareceu antes da patrulha chegar',
      target: 'Docas',
      consequence: 'Patrulha chegou tarde demais'
    }
  },
  {
    id: 'dec-6',
    level: 'B1',
    sourceKind: 'Tecnologia',
    skillId: 'b1-passive-voice',
    sentence: 'Cached tokens are automatically revoked whenever a password reset is completed.',
    naturalPt: 'Tokens em cache são revogados automaticamente sempre que uma redefinição de senha é concluída.',
    grammarPattern: 'Voz passiva dupla (are revoked / is completed) + gatilho condicional (whenever)',
    chunks: [
      { text: 'Cached tokens', role: 'Sujeito que SOFRE a ação', ptGloss: 'Tokens em cache', category: 'subject' },
      { text: 'are automatically revoked', role: 'Passiva no presente', ptGloss: 'são revogados automaticamente', category: 'action' },
      { text: 'whenever', role: 'Gatilho recorrente', ptGloss: 'sempre que', category: 'condition' },
      { text: 'a password reset is completed.', role: 'Evento disparador (passiva)', ptGloss: 'uma troca de senha é concluída', category: 'action' }
    ],
    trapNote: 'Em documentação técnica, o agente ("pelo servidor") é omitido com voz passiva para focar no comportamento do sistema.'
  },
  {
    id: 'dec-7',
    level: 'B2',
    sourceKind: 'Jogo',
    skillId: 'b2-semantic-nuances',
    sentence: 'Shield cooldown was reduced by 4 seconds to 10 seconds, whereas mana cost increased by 15%.',
    naturalPt: 'A recarga do escudo foi reduzida em 4 segundos (para 10s), ao passo que o custo de mana aumentou em 15%.',
    grammarPattern: 'Variação numérica (by = delta, to = final) + contraste direto (whereas)',
    chunks: [
      { text: 'Shield cooldown', role: 'Atributo 1', ptGloss: 'Recarga do escudo', category: 'subject' },
      { text: 'was reduced by 4 seconds', role: 'Delta (−4s)', ptGloss: 'caiu 4 segundos (era 14s)', category: 'modifier' },
      { text: 'to 10 seconds,', role: 'Valor final (= 10s)', ptGloss: 'para 10 segundos', category: 'modifier' },
      { text: 'whereas', role: 'Contraste direto entre A e B', ptGloss: 'enquanto / ao passo que', category: 'contrast' },
      { text: 'mana cost increased by 15%.', role: 'Contrapartida (+15%)', ptGloss: 'o custo de mana subiu 15%', category: 'modifier' }
    ],
    trapNote: 'Nunca confunda BY (tamanho da mudança) com TO (valor final resultante).',
    radar: {
      action: 'Rebalanceamento de escudo',
      target: 'Cooldown e mana',
      quantity: '−4s (final 10s) · mana +15%'
    }
  },
  {
    id: 'dec-8',
    level: 'B2',
    sourceKind: 'Tecnologia',
    skillId: 'b2-complex-structures',
    sentence: 'We benchmarked SQLite and Postgres; the latter handles concurrent writes smoothly, thereby preventing queue stalls.',
    naturalPt: 'Comparamos SQLite e Postgres; o último lida bem com escritas concorrentes, evitando assim travamentos na fila.',
    grammarPattern: 'Referência (the latter = 2º citado) + consequência condensada (thereby + -ing)',
    chunks: [
      { text: 'We benchmarked SQLite and Postgres;', role: 'Contexto comparativo (A e B)', ptGloss: 'Testamos SQLite e Postgres', category: 'action' },
      { text: 'the latter', role: 'Referência ao último (= Postgres)', ptGloss: 'o segundo/último', category: 'subject' },
      { text: 'handles concurrent writes smoothly,', role: 'Vantagem técnica', ptGloss: 'lida suavemente com escritas simultâneas', category: 'action' },
      { text: 'thereby preventing queue stalls.', role: 'Resultado direto', ptGloss: 'evitando, com isso, travamentos na fila', category: 'purpose' }
    ],
    trapNote: 'Macete: Former = First (1º); Latter = Last (último).'
  },
  {
    id: 'dec-9',
    level: 'B2',
    sourceKind: 'Legenda',
    skillId: 'b2-advanced-conditionals',
    sentence: "She can't have leaked the code — she wasn't even on shift, though someone must've copied her badge.",
    naturalPt: 'Ela não pode ter vazado o código — nem estava de plantão, embora alguém deva ter copiado o crachá dela.',
    grammarPattern: "Dedução negativa (can't have) + contraste (though) + dedução positiva (must've)",
    chunks: [
      { text: "She can't have leaked", role: 'Impossibilidade lógica no passado', ptGloss: 'É impossível ela ter vazado', category: 'action' },
      { text: 'the code —', role: 'Objeto', ptGloss: 'o código', category: 'object' },
      { text: "she wasn't even on shift,", role: 'Evidência que sustenta a dedução', ptGloss: 'ela nem estava de turno', category: 'condition' },
      { text: 'though', role: 'Ressalva / hipótese alternativa', ptGloss: 'embora / mas', category: 'contrast' },
      { text: "someone must've copied her badge.", role: 'Dedução forte no passado', ptGloss: 'alguém deve ter clonado o crachá dela', category: 'action' }
    ],
    trapNote: 'O oposto lógico de "must have" (certeza que aconteceu) é "can\'t have" (certeza que NÃO aconteceu).'
  },
  {
    id: 'dec-10',
    level: 'C1',
    sourceKind: 'Leitura',
    skillId: 'c1-inversions',
    sentence: 'Not only did the remaster preserve the original atmosphere, but it also overhauled inventory clutter.',
    naturalPt: 'O remaster não só preservou a atmosfera original, como também reformulou a bagunça do inventário.',
    grammarPattern: 'Inversão enfática negativa (Not only + did + sujeito + verbo base) — NÃO é pergunta!',
    chunks: [
      { text: 'Not only did', role: 'Gatilho de inversão enfática', ptGloss: 'Não só (ênfase — sem sentido de pergunta)', category: 'contrast' },
      { text: 'the remaster preserve', role: 'Sujeito + verbo base', ptGloss: 'o remaster preservou', category: 'action' },
      { text: 'the original atmosphere,', role: 'Ponto positivo 1', ptGloss: 'a atmosfera original', category: 'object' },
      { text: 'but it also overhauled', role: 'Soma enfática', ptGloss: 'como também reformulou por completo', category: 'action' },
      { text: 'inventory clutter.', role: 'Ponto positivo 2', ptGloss: 'a desordem do inventário', category: 'object' }
    ],
    trapNote: 'Sempre que "Not only", "Rarely", "Never" ou "Little" abre a frase seguido de auxiliar (did/had/does), trata-se de ênfase literária, nunca de pergunta.'
  },
  {
    id: 'dec-11',
    level: 'C1',
    sourceKind: 'Tecnologia',
    skillId: 'c1-technical-academic',
    sentence: 'Had the monitoring alert fired five minutes earlier, the cascading failure would not have reached production.',
    naturalPt: 'Se o alerta de monitoramento tivesse disparado cinco minutos antes, a falha em cascata não teria atingido a produção.',
    grammarPattern: 'Condicional formal invertida sem "if": Had + sujeito + particípio = If + sujeito + had + particípio',
    chunks: [
      { text: 'Had the monitoring alert fired', role: 'Condição passada invertida ("If ... had fired")', ptGloss: 'Se o alerta tivesse disparado', category: 'condition' },
      { text: 'five minutes earlier,', role: 'Janela temporal crítica', ptGloss: 'cinco minutos antes', category: 'time_limit' },
      { text: 'the cascading failure', role: 'Sujeito do resultado', ptGloss: 'a falha em cascata', category: 'subject' },
      { text: 'would not have reached production.', role: 'Consequência evitada', ptGloss: 'não teria chegado à produção', category: 'action' }
    ],
    trapNote: 'Fique atento a frases sem ponto de interrogação começando com "Had...", "Were..." ou "Should...": elas escondem um "IF" formal.'
  },
  {
    id: 'dec-12',
    level: 'C1',
    sourceKind: 'Legenda',
    skillId: 'c1-irony-sarcasm',
    sentence: 'Calling a six-hour server meltdown "a minor scheduling hiccup" is generous, to put it mildly.',
    naturalPt: 'Chamar um colapso de seis horas de "pequeno contratempo de agenda" é generoso, para dizer o mínimo.',
    grammarPattern: 'Suavização irônica (understatement): "calling X generous" + "to put it mildly"',
    chunks: [
      { text: 'Calling a six-hour server meltdown', role: 'Fato real grave (sujeito -ing)', ptGloss: 'Chamar um colapso de 6 horas', category: 'subject' },
      { text: '"a minor scheduling hiccup"', role: 'Eufemismo criticado', ptGloss: 'de "pequeno soluço de agenda"', category: 'object' },
      { text: 'is generous,', role: 'Discordância polida (ironia)', ptGloss: 'é bondade demais / eufemismo', category: 'contrast' },
      { text: 'to put it mildly.', role: 'Marcador de understatement', ptGloss: 'para pegar bem leve / dizer o mínimo', category: 'modifier' }
    ],
    trapNote: '"To put it mildly" sinaliza que o autor está sendo educado diante de algo bem mais grave do que as palavras literais sugerem.'
  }
];

export const GAME_RADAR_DRILLS: GameRadarDrill[] = [
  {
    id: 'rad-1',
    level: 'A2',
    skillId: 'a2-connectors',
    title: 'Escolta na Fronteira',
    gameText: 'QUEST: Escort at least 3 supply wagons to Highbridge by dusk. The mission fails if more than 1 wagon is destroyed. Reward: 450 Gold.',
    askField: 'Quantidade',
    prompt: 'Quantas carroças precisam chegar a Highbridge para cumprir a missão?',
    options: [
      'Exatamente 1 carroça',
      'No mínimo 3 carroças ("at least 3")',
      'No máximo 3 carroças',
      'Todas as 450 carroças'
    ],
    correctIndex: 1,
    explanation: '"At least 3" define o mínimo obrigatório (3 ou mais).',
    errorCause: 'detail_attention'
  },
  {
    id: 'rad-2',
    level: 'B1',
    skillId: 'b1-conditionals',
    title: 'Selo do Santuário',
    gameText: 'MECHANIC: The seal restores 10% mana every 2 seconds while standing inside the circle, unless you take lightning damage. Casting fire spells is optional.',
    askField: 'Exceção',
    prompt: 'O que interrompe ou impede a restauração de mana do selo?',
    options: [
      'Ficar dentro do círculo',
      'Lançar magias de fogo',
      'Receber dano elétrico ("unless you take lightning damage")',
      'Esperar 2 segundos'
    ],
    correctIndex: 2,
    explanation: '"Unless" marca a exceção: levar dano de raio anula o benefício.',
    errorCause: 'condition_exception'
  },
  {
    id: 'rad-3',
    level: 'B1',
    skillId: 'b1-modals',
    title: 'Infiltração na Torre',
    gameText: 'OBJECTIVE: Recover the cipher from the archive. You don\'t have to neutralize the patrols, but you mustn\'t break the glass display before disabling the sensor.',
    askField: 'Prazo / Condição',
    prompt: 'Qual é a condição obrigatória antes de quebrar a vitrine de vidro?',
    options: [
      'Neutralizar todas as patrulhas',
      'Desativar o sensor primeiro ("before disabling the sensor")',
      'Nunca tocar na vitrine em hipótese alguma',
      'Esperar as patrulhas chegarem'
    ],
    correctIndex: 1,
    explanation: '"Mustn\'t break ... before disabling" exige desativar o sensor antes; patrulhas são opcionais ("don\'t have to").',
    errorCause: 'condition_exception'
  },
  {
    id: 'rad-4',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    title: 'Patch Note — Balanceamento de Arco',
    gameText: 'PATCH 4.2: Longbow draw time increased by 0.2s (from 1.0s), while critical damage was increased to 220%. Armor penetration remains unchanged.',
    askField: 'Consequência',
    prompt: 'Qual é o novo tempo de puxada do arco e o novo multiplicador de crítico?',
    options: [
      'Tempo de puxada foi para 0.2s e crítico subiu em 220%',
      'Tempo de puxada foi para 1.2s (+0.2s) e crítico passou a ser 220% (valor final)',
      'Ambos caíram pela metade',
      'A penetração de armadura dobrou'
    ],
    correctIndex: 1,
    explanation: '"Increased by 0.2s" soma 0.2s a 1.0s = 1.2s; "increased to 220%" define o valor final em 220%.',
    errorCause: 'detail_attention'
  },
  {
    id: 'rad-5',
    level: 'B2',
    skillId: 'b2-abstract-vocab',
    title: 'Criação de Relíquia (Crafting)',
    gameText: 'RECIPE: Requires 2 Frost Cores and up to 4 Silver Ingots (each extra ingot adds +5% durability). Yields 1 Runic Blade. Non-refundable once forged.',
    askField: 'Recompensa',
    prompt: 'Quantos lingotes de prata são permitidos no máximo e o que é produzido?',
    options: [
      'No mínimo 4 lingotes; produz 2 Frost Cores',
      'Até 4 lingotes ("up to 4"); produz 1 Runic Blade (não reembolsável após forjar)',
      'Exatamente 5 lingotes; pode ser devolvido depois',
      'Nenhum lingote é aceito'
    ],
    correctIndex: 1,
    explanation: '"Up to 4" = teto máximo de 4; "Yields 1 Runic Blade" = produz/gera 1 lâmina rúnica.',
    errorCause: 'vocabulary'
  },
  {
    id: 'rad-6',
    level: 'C1',
    skillId: 'c1-inversions',
    title: 'Pacto de Facção C1',
    gameText: 'CODEX: Should the garrison yield before reinforcements arrive, trade routes will be severed for the rest of the act — provided that the harbor remains unfortified.',
    askField: 'Consequência',
    prompt: 'Sob quais condições as rotas comerciais são cortadas pelo resto do ato?',
    options: [
      'Se a guarnição ceder antes dos reforços E o porto continuar sem fortificação',
      'Mesmo que o porto esteja fortificado e os reforços cheguem',
      'Apenas se a guarnição vencer a batalha',
      'Rotas comerciais nunca são afetadas'
    ],
    correctIndex: 0,
    explanation: '"Should the garrison yield..." = "If the garrison yields..." (inversão C1) combinada com "provided that" (= contanto que o porto siga sem fortificação).',
    errorCause: 'condition_exception'
  }
];

export interface CustomSentenceSignal {
  token: string;
  category: string;
  explanation: string;
}

const RULE_SIGNALS: { re: RegExp; category: string; explanation: string }[] = [
  { re: /\bunless\b/gi, category: 'Exceção', explanation: 'Significa "a menos que / se não" — inverte a condição seguinte.' },
  { re: /\b(?:even if|even though|although|though)\b/gi, category: 'Contraste / Concessão', explanation: 'Introduz ressalva ou virada de direção na frase (atenção a "though" no final!).' },
  { re: /\b(?:however|whereas|nonetheless|nevertheless|despite|in spite of|albeit)\b/gi, category: 'Contraste B2', explanation: 'Sinaliza oposição ou ressalva importante; a conclusão do autor costuma vir logo depois.' },
  { re: /\b(?:mustn't|must not|cannot|can't)\b/gi, category: 'Proibição / Impossibilidade', explanation: 'Bloqueio ou negação forte — nunca ignore esse controlador.' },
  { re: /\b(?:don't have to|doesn't have to|don't need to|optional)\b/gi, category: 'Opcionalidade', explanation: 'Remove obrigação (NÃO é proibição — significa que você pode escolher fazer ou não).' },
  { re: /\b(?:should|ought to|had better|'d better)\b/gi, category: 'Recomendação / Alerta', explanation: 'Indica conselho, expectativa ou aviso com consequência ("had better").' },
  { re: /\b(?:by the time|before|after|until|till|within|prior to)\b/gi, category: 'Prazo / Ordem Temporal', explanation: 'Define sequência cronológica ou limite de tempo ("by" = prazo máximo; "until" = duração contínua).' },
  { re: /\b(?:because of|because|since|therefore|thus|thereby|otherwise)\b/gi, category: 'Causa / Consequência', explanation: 'Conecta motivo, resultado ou alternativa ("otherwise" = caso contrário; "thereby" = desse modo).' },
  { re: /\b(?:in case|provided that|as long as|whenever|if)\b/gi, category: 'Condição / Prevenção', explanation: 'Estabelece gatilho ou precaução ("in case" = por precaução antecipada).' },
  { re: /\b(?:at least|at most|up to|reduced by|reduced to|increased by|increased to|few|a few|little|a little|most|hardly ever|seldom)\b/gi, category: 'Quantidade / Precisão', explanation: 'Controla limites numéricos ou proporção ("by" = delta; "to" = final; "few" sem "a" = quase nenhum).' },
  { re: /\b(?:the former|the latter)\b/gi, category: 'Referência', explanation: '"The former" retoma o 1º item citado; "the latter" retoma o último.' },
  { re: /\b(?:actually|pretend|eventually|comprehensive|resume|sensible|sympathetic|attend|assume)\b/gi, category: 'Falso Cognato', explanation: 'Palavra parecida com português cujo significado real em inglês é diferente — verifique o contexto!' }
];

/**
 * Analisador transparente baseado em regras para frases arbitrárias coladas pelo usuário.
 * Nunca inventa parsing sintático falso: identifica blocos de pontuação e marcadores reais de controle.
 */
export function analyzeCustomSentence(raw: string): {
  clauses: string[];
  signals: CustomSentenceSignal[];
  honestNote: string;
} {
  const clean = raw.trim();
  if (!clean) {
    return { clauses: [], signals: [], honestNote: 'Cole uma frase em inglês para destacar marcadores de controle.' };
  }

  const clauses = clean
    .split(/(?<=[,;:.!?—])\s+|\s+(?=\b(?:but|however|although|though|unless|whereas|because|while|yet)\b)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const signals: CustomSentenceSignal[] = [];
  const seen = new Set<string>();
  for (const rule of RULE_SIGNALS) {
    const matches = clean.match(rule.re);
    if (!matches) continue;
    for (const m of matches) {
      const key = `${m.toLowerCase()}::${rule.category}`;
      if (seen.has(key)) continue;
      seen.add(key);
      signals.push({ token: m, category: rule.category, explanation: rule.explanation });
    }
  }

  const honestNote =
    signals.length > 0
      ? `Análise local determinística: detectamos ${signals.length} marcador(es) de controle e ${clauses.length} bloco(s) de leitura. Para tradução palavra por palavra, abra a frase no Leitor Interativo.`
      : 'Nenhum conector de armadilha padrão foi detectado automaticamente nesta frase. Divida mentalmente em [Quem faz] + [Ação] + [Complemento] ou abra no Leitor Interativo para consultar vocabulário.';

  return { clauses, signals, honestNote };
}
