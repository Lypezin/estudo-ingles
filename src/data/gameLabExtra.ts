import type { GameLabScenario } from './gameLab';

export const GAME_LAB_EXTRA_SCENARIOS: GameLabScenario[] = [
  // ===================== A1 (5) =====================
  {
    id: 'gl-ex-01',
    level: 'A1',
    skillId: 'a1-quantities',
    kind: 'Crafting & Inventário',
    title: 'Limite de Peso da Mochila',
    contextBanner: 'INVENTÁRIO · CAPACIDADE & SOBRECARGA',
    gameText:
      'Backpack Status: 42 / 50 kg · Free slots: 1\nRule: Above 50 kg, you are too heavy to sprint.\nLoot on the ground:\n• Iron Helmet (9 kg · 1 slot)\n• Leather Boots (4 kg · 1 slot)\n• Silver Key (0 kg · Quest Tab, uses 0 slots)',
    glossary: [
      { term: 'too heavy to', pt: 'pesado demais para' },
      { term: 'sprint', pt: 'correr em velocidade máxima' },
      { term: 'loot', pt: 'itens deixados no chão / saque' }
    ],
    question: 'O que acontece se você pegar o Iron Helmet, e qual equipamento permite continuar correndo?',
    options: [
      'O Iron Helmet deixa você com 49 kg e permite correr normalmente com qualquer item',
      'Nenhum item cabe na mochila porque não há espaço suficiente para a Silver Key',
      'O Iron Helmet passa de 50 kg (51 kg) e impede você de correr; as Leather Boots (46 kg) mantêm a corrida ativa',
      'As Leather Boots usam dois espaços e bloqueiam o uso da Silver Key'
    ],
    correctIndex: 2,
    explanation: '42 + 9 = 51 kg, acima do limite de 50 kg ("too heavy to sprint"). Já as Leather Boots somam 46 kg e usam o 1 slot livre.',
    errorCause: 'quantity'
  },
  {
    id: 'gl-ex-02',
    level: 'A1',
    skillId: 'a1-negatives',
    kind: 'Descrição de Item / Equipamento',
    title: 'Regras de Desconto e Reembolso da Loja',
    contextBanner: 'LOJA DA PRAÇA · PROMOÇÃO & TROCA',
    gameText:
      'Town Merchant Sign:\n• Today only: All wooden shields are 20% off.\n• Used potions are not refundable.\n• We buy old armor, but we do not buy broken weapons.',
    glossary: [
      { term: '20% off', pt: '20% de desconto' },
      { term: 'refundable', pt: 'reembolsável' },
      { term: 'broken weapons', pt: 'armas quebradas' }
    ],
    question: 'De acordo com a placa da loja, qual operação NÃO é aceita pelo mercador?',
    options: [
      'Pedir reembolso de poções já usadas ou vender armas quebradas',
      'Comprar escudos de madeira com 20% de desconto hoje',
      'Vender armaduras antigas que estejam inteiras',
      'Comprar itens novos usando moedas comuns'
    ],
    correctIndex: 0,
    explanation: '"Not refundable" bloqueia reembolso de poções usadas e "do not buy broken weapons" proíbe vender armas quebradas.',
    errorCause: 'negation'
  },
  {
    id: 'gl-ex-03',
    level: 'A1',
    skillId: 'a1-frequency',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Entrega de Correio no Farol Norte',
    contextBanner: 'QUEST LOG · COSTA DE CINZAS',
    gameText:
      'Quest: Lighthouse Mail\n• Deliver 3 sealed parcels to Keeper Tomas at the North Lighthouse before noon.\n• The high tide always covers the low road at 11:00, so take the cliff stairs.\n• Warning: Never open the blue parcel.',
    glossary: [
      { term: 'sealed parcels', pt: 'pacotes lacrados' },
      { term: 'high tide', pt: 'maré alta' },
      { term: 'cliff stairs', pt: 'escadaria do penhasco' }
    ],
    question: 'Aplicando o Radar dos 5 Detalhes, qual opção resume corretamente alvo, quantidade, prazo e restrição?',
    options: [
      'Entregar 3 pacotes abertos ao Keeper Tomas depois do meio-dia pela estrada baixa',
      'Coletar 11 pacotes na escadaria do penhasco antes da maré baixar',
      'Abrir o pacote azul às 11:00 para conferir o endereço antes da entrega',
      'Entregar 3 pacotes lacrados a Keeper Tomas antes do meio-dia, usando a escadaria e sem nunca abrir o pacote azul'
    ],
    correctIndex: 3,
    explanation: 'Quantidade: 3 sealed parcels; alvo: Keeper Tomas; prazo: before noon; alerta fixo: "always covers" às 11:00 e "Never open the blue parcel".',
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-ex-04',
    level: 'A1',
    skillId: 'a1-to-be',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Aura de Companheiro: Lobo de Neve',
    contextBanner: 'HABILIDADE · MASCOTE & BUFF',
    gameText:
      'Snow Wolf (Companion Skill):\n• While the wolf is active, its howl gives allies +10% attack speed for 8 seconds.\n• It\'s weak to fire attacks, so call it back when enemies throw torches.\n• Cooldown: 20 seconds after recall.',
    glossary: [
      { term: 'howl', pt: 'uivo' },
      { term: 'call it back', pt: 'chamar de volta / recolher' },
      { term: 'recall', pt: 'recolhimento do mascote' }
    ],
    question: 'Qual é o efeito do uivo do lobo e quando você deve recolhê-lo?',
    options: [
      'O uivo reduz o dano de fogo em 20%; você deve mantê-lo ativo perto de tochas',
      'O uivo concede +10% de velocidade de ataque aos aliados por 8 segundos; você deve recolhê-lo quando inimigos jogarem tochas',
      'O uivo dura 20 segundos sem recarga; o lobo é imune a ataques de fogo',
      'O uivo acelera apenas o lobo e funciona somente depois que ele é recolhido'
    ],
    correctIndex: 1,
    explanation: '"Its howl" (dele) dá +10% de velocidade de ataque por 8s; "It\'s weak to fire" (= It is weak) indica vulnerabilidade a tochas.',
    errorCause: 'pronoun_ref'
  },
  {
    id: 'gl-ex-05',
    level: 'A1',
    skillId: 'a1-pronouns',
    kind: 'Diálogo de NPC',
    title: 'Aviso na Portaria da Arena',
    contextBanner: 'NPC · GUARDA DO PORTÃO SUL',
    gameText:
      'GUARD DARIO: "Don\'t enter the pit without a lantern! The trainers lock the iron gate at dusk, and they leave the hounds inside. Talk to Mira at the red tent — she lends torches to new fighters for free."',
    glossary: [
      { term: 'pit', pt: 'arena / fosso de treino' },
      { term: 'dusk', pt: 'anoitecer / crepúsculo' },
      { term: 'lends', pt: 'empresta' }
    ],
    question: 'Segundo o Guarda Dario, quem tranca o portão de ferro e quem empresta tochas de graça?',
    options: [
      'O Guarda Dario tranca o portão e vende lanternas na tenda vermelha',
      'Os cães de caça guardam as tochas e Mira tranca o portão ao anoitecer',
      'Os treinadores ("they") trancam o portão ao anoitecer e Mira ("she") empresta tochas gratuitamente',
      'Novos lutadores precisam trancar o portão antes de falar com Dario'
    ],
    correctIndex: 2,
    explanation: '"They" retoma "the trainers" (quem tranca e deixa os cães lá dentro) e "she" retoma "Mira" (quem empresta tochas grátis).',
    errorCause: 'pronoun_ref'
  },

  // ===================== A2 (5) =====================
  {
    id: 'gl-ex-06',
    level: 'A2',
    skillId: 'a2-basic-modals',
    kind: 'Descrição de Item / Equipamento',
    title: 'Comparação de Botas e Regra de Vínculo',
    contextBanner: 'MERCADO DE EQUIPAMENTOS · TROCA & REQUISITO',
    gameText:
      'Item A — Trail Boots: +12% run speed · +5 armor · Bind on Equip (can be traded until you wear them).\nItem B — Iron Greaves: +25 armor · -10% run speed · Soulbound (cannot be traded or dropped).\nRequirement: You have to reach Level 8 to wear Iron Greaves.',
    glossary: [
      { term: 'Bind on Equip', pt: 'vincula ao personagem ao equipar' },
      { term: 'Soulbound', pt: 'vinculado permanentemente à alma / conta' },
      { term: 'greaves', pt: 'grevas (proteção de pernas)' }
    ],
    question: 'Se você pretende trocar as botas com um amigo depois e manter mobilidade, o que precisa saber sobre a escolha?',
    options: [
      'Escolher Trail Boots e não equipá-las antes da troca, pois elas podem ser negociadas somente até você vesti-las',
      'Escolher Iron Greaves porque podem ser trocadas livremente assim que você atingir o Nível 8',
      'Equipar Trail Boots primeiro para liberar o bônus de velocidade antes de passá-las ao amigo',
      'Dropar Iron Greaves no chão para o amigo pegar, já que apenas a troca direta é bloqueada'
    ],
    correctIndex: 0,
    explanation: '"Can be traded until you wear them" significa que equipar as Trail Boots trava a troca; já Iron Greaves são Soulbound e reduzem a corrida.',
    errorCause: 'condition_exception'
  },
  {
    id: 'gl-ex-07',
    level: 'A2',
    skillId: 'a2-wh-questions',
    kind: 'Crafting & Inventário',
    title: 'Limite de Pilha no Baú do Acampamento',
    contextBanner: 'BAÚ DO ACAMPAMENTO · SLOTS & STACKS',
    gameText:
      'Stash Guide:\n• How much space is left? Your stash has only 2 empty slots (no Salves or Ingots stored yet).\n• How many items fit per stack? Healing Salves stack up to 10 per slot; Iron Ingots stack up to 5 per slot.\n• Items you want to deposit: 12 Healing Salves and 4 Iron Ingots.',
    glossary: [
      { term: 'stash', pt: 'baú de armazenamento' },
      { term: 'stack up to', pt: 'empilham até o limite de' },
      { term: 'ingots', pt: 'lingotes de metal' }
    ],
    question: 'Quantos espaços livres esses itens exigem no total e o que acontece se você tentar guardar tudo agora?',
    options: [
      'Exigem 2 espaços no total (1 para pomadas e 1 para lingotes), cabendo exatamente no baú',
      'Exigem 16 espaços individuais, pois itens de cura nunca empilham no baú',
      'Exigem 2 espaços porque os lingotes sobram em uma pilha compartilhada com as pomadas',
      'Exigem 3 espaços (2 para 12 Healing Salves e 1 para 4 Iron Ingots), então falta 1 espaço livre para guardar tudo'
    ],
    correctIndex: 3,
    explanation: '12 Healing Salves ultrapassam o limite de 10 por pilha, exigindo 2 slots (10 + 2); 4 Iron Ingots usam 1 slot. Total: 3 slots para apenas 2 livres.',
    errorCause: 'quantity'
  },
  {
    id: 'gl-ex-08',
    level: 'A2',
    skillId: 'a2-simple-past',
    kind: 'Patch Notes & Regras',
    title: 'Hotfix 1.4.1 — Reparos e Viagem Rápida',
    contextBanner: 'HOTFIX NOTES · VERSION 1.4.1',
    gameText:
      'Hotfix 1.4.1 Summary:\n• Decreased armor repair prices at town smiths by 30%.\n• Removed the coin fee for fast travel between safe zones.\n• Fixed a bug that erased custom inventory tabs.\n• Note: We did not change boss loot tables in this hotfix.',
    glossary: [
      { term: 'coin fee', pt: 'taxa em moedas' },
      { term: 'fast travel', pt: 'viagem rápida' },
      { term: 'loot tables', pt: 'tabelas de recompensas / drops' }
    ],
    question: 'De acordo com as notas do Hotfix 1.4.1, o que mudou e o que permaneceu igual?',
    options: [
      'A viagem rápida foi removida do jogo e os drops de chefes aumentaram em 30%',
      'Reparos ficaram 30% mais baratos, a taxa de viagem rápida entre zonas seguras acabou e as tabelas de loot de chefes não mudaram',
      'As abas personalizadas do inventário foram apagadas para reduzir os preços dos ferreiros',
      'Os ferreiros passaram a cobrar 30% a mais pelo reparo de armaduras danificadas'
    ],
    correctIndex: 1,
    explanation: '"Decreased... by 30%" (reduziu em 30%), "Removed the coin fee" (tirou a taxa) e "did not change boss loot tables" (loot de chefes intacto).',
    errorCause: 'verb_tense'
  },
  {
    id: 'gl-ex-09',
    level: 'A2',
    skillId: 'a2-present-continuous',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Resgate Durante a Tempestade de Areia',
    contextBanner: 'QUEST LOG · POSTO DO DESERTO',
    gameText:
      'Emergency Dispatch:\nA heavy sandstorm is hitting the south dunes right now, and two relay towers are losing power. Recover 2 solar batteries from the crashed rover within 15 minutes. Do not carry metal crates while crossing the lightning ridge.',
    glossary: [
      { term: 'crashed rover', pt: 'veículo explorador acidentado' },
      { term: 'within', pt: 'dentro do prazo de' },
      { term: 'lightning ridge', pt: 'crista / cordilheira de raios' }
    ],
    question: 'Qual é o objetivo exato da missão de emergência, o prazo e a regra de segurança?',
    options: [
      'Recuperar 2 baterias solares do veículo acidentado em até 15 minutos, sem carregar caixas de metal ao cruzar a crista de raios',
      'Consertar duas torres depois de 15 minutos usando caixas de metal encontradas nas dunas',
      'Esperar a tempestade de areia passar por 15 minutos antes de buscar as baterias solares',
      'Destruir o veículo acidentado antes que a tempestade chegue às dunas do norte'
    ],
    correctIndex: 0,
    explanation: 'Alvo e quantidade: 2 solar batteries do crashed rover; prazo: within 15 minutes; exceção: não carregar metal crates na lightning ridge.',
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-ex-10',
    level: 'A2',
    skillId: 'a2-connectors',
    kind: 'Diálogo de NPC',
    title: 'Escolha de Rota com o Barqueiro',
    contextBanner: 'DIÁLOGO COM ESCOLHA · CAIS NEBULOSO',
    gameText:
      'FERRYMAN ORIN: "I can row you across the Marsh Channel right now for 30 silver, so you\'ll skip the toll bridge. However, my lantern is broken, and swamp leeches attack noisy boats after dark. If you want a safe crossing, wait until sunrise or pay 50 silver for the paved bridge."',
    glossary: [
      { term: 'toll bridge', pt: 'ponte com pedágio' },
      { term: 'swamp leeches', pt: 'sanguessugas do pântano' },
      { term: 'paved', pt: 'pavimentada' }
    ],
    question: 'Qual risco você assume se escolher pagar 30 moedas de prata para atravessar agora à noite?',
    options: [
      'Você pagará mais caro do que na ponte pavimentada e precisará esperar até o amanhecer',
      'O barqueiro só aceita atravessar o canal depois do nascer do sol por causa da lanterna',
      'Você evitará o pedágio e garantirá a travessia mais silenciosa e segura do pântano',
      'Você economiza em relação à ponte (30 vs. 50), mas atravessa no escuro com risco de ataque de sanguessugas'
    ],
    correctIndex: 3,
    explanation: 'A travessia imediata custa 30 pratas (evitando o pedágio de 50), porém a lanterna quebrada à noite expõe o barco às sanguessugas.',
    errorCause: 'condition_exception'
  },

  // ===================== B1 (6) =====================
  {
    id: 'gl-ex-11',
    level: 'B1',
    skillId: 'b1-conditionals',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Árvore de Talentos: Postura de Contra-Ataque',
    contextBanner: 'SKILL TREE · VANGUARD TIER 2',
    gameText:
      'Iron Counter (Active · 14s cooldown):\n• Grants 1 Parry Stack for 3 seconds.\n• Blocking a melee hit consumes the stack, restores 15% HP, and reduces this skill\'s cooldown by 6 seconds.\n• Even if you block ranged arrows, the heal will not trigger.\n• Tip: Carry a smoke bomb in case the boss uses an unblockable slam.',
    glossary: [
      { term: 'melee hit', pt: 'golpe corpo a corpo' },
      { term: 'unblockable', pt: 'impossível de bloquear' },
      { term: 'in case', pt: 'para o caso de (prevenção)' }
    ],
    question: 'Se você bloquear um ataque corpo a corpo durante os 3 segundos ativos, o que acontece — e por que flechas não servem?',
    options: [
      'A habilidade cura 15% de HP e reduz a recarga para 6 segundos; flechas ativam metade da cura',
      'O acúmulo nunca é consumido e a recarga cai a zero contra qualquer tipo de projétil',
      'O acúmulo é consumido, você recupera 15% de HP e a recarga cai em 6 segundos (para 8s); flechas à distância não ativam a cura',
      'A bomba de fumaça é obrigatória para ativar a cura ao bloquear ataques corpo a corpo'
    ],
    correctIndex: 2,
    explanation: '"Reduces... by 6 seconds" baixa 14s para 8s (não para 6s), "Even if you block ranged arrows, the heal will not trigger" exclui flechas.',
    errorCause: 'condition_exception'
  },
  {
    id: 'gl-ex-12',
    level: 'B1',
    skillId: 'b1-contrast-connectors',
    kind: 'Descrição de Item / Equipamento',
    title: 'Política de Desconto e Reembolso da Guilda',
    contextBanner: 'LOJA DA GUILDA · REGRAS COMERCIAIS',
    gameText:
      'Guild Armory Policy:\n• Rank 3 members receive a 25% discount on crafted weapons; however, seasonal bundles are excluded from this bonus.\n• You may claim a full coin refund within 10 minutes of purchase, provided the item has not been upgraded.\n• Cosmetic cloaks are non-refundable, though.',
    glossary: [
      { term: 'bundles', pt: 'pacotes promocionais' },
      { term: 'provided', pt: 'desde que / contanto que' },
      { term: 'non-refundable', pt: 'sem direito a reembolso' }
    ],
    question: 'Qual situação dá direito ao reembolso integral e qual item fica fora do desconto de 25%?',
    options: [
      'Qualquer capa cosmética devolvida em 10 minutos tem reembolso; armas forjadas ficam fora do desconto',
      'Um item não aprimorado devolvido em até 10 minutos tem reembolso integral; pacotes sazonais ficam fora do desconto de 25%',
      'Armas aprimoradas podem ser reembolsadas por membros Rank 3; capas cosméticas entram nos pacotes sazonais',
      'Somente pacotes sazonais têm desconto de 25% e reembolso garantido sem limite de tempo'
    ],
    correctIndex: 1,
    explanation: '"However, seasonal bundles are excluded" tira os pacotes do desconto; "provided the item has not been upgraded" exige item sem upgrade em até 10 min; "though" final excetua cosméticos.',
    errorCause: 'interpretation'
  },
  {
    id: 'gl-ex-13',
    level: 'B1',
    skillId: 'b1-phrasal-verbs',
    kind: 'Crafting & Inventário',
    title: 'Sobrecarga no Porão da Nave de Mineração',
    contextBanner: 'INVENTÁRIO · CARGO BAY & TAKEOFF',
    gameText:
      'Cargo Warning:\nYour ship is about to run out of bay space (19 / 20 slots; weight 96 / 100 tons). If cargo stays above 85 tons at takeoff, the thrusters will burn double fuel. Hold on to the encrypted core — sell the 12 tons of scrap plates at the outpost to free up weight instead of throwing them away.',
    glossary: [
      { term: 'run out of', pt: 'ficar sem / esgotar' },
      { term: 'hold on to', pt: 'guardar / não abrir mão de' },
      { term: 'free up', pt: 'liberar (espaço ou peso)' },
      { term: 'thrusters', pt: 'propulsores' }
    ],
    question: 'Qual decisão evita gastar o dobro de combustível na decolagem sem perder o núcleo criptografado?',
    options: [
      'Manter o núcleo criptografado e vender as 12 toneladas de placas de sucata no posto avançado, baixando o peso para 84 toneladas',
      'Jogar fora o núcleo criptografado para liberar o último espaço vazio do porão',
      'Decolar com 96 toneladas porque o limite estrutural máximo da nave é 100 toneladas',
      'Descartar as placas de sucata no espaço para economizar tempo, já que o posto avançado não as compra'
    ],
    correctIndex: 0,
    explanation: '"Hold on to" = manter o núcleo; vender 12 toneladas de sucata reduz 96 para 84 toneladas (abaixo de 85t) sem desperdiçar o item ("instead of throwing them away").',
    errorCause: 'phrasal_verb'
  },
  {
    id: 'gl-ex-14',
    level: 'B1',
    skillId: 'b1-passive-voice',
    kind: 'Patch Notes & Regras',
    title: 'Patch 2.7 — Nerf de Cura e Ajuste de Arena',
    contextBanner: 'PATCH NOTES · BALANCE & RANKED 2.7',
    gameText:
      'Patch 2.7 Highlights:\n• Sanctuary Pulse: Cooldown was increased from 12s to 18s, while healing output was reduced to 80 HP (previously 110 HP).\n• Poison Darts: Effect duration was reduced by 2 seconds (down from 8s).\n• Ranked matches are now paused automatically if a player disconnects during the first 60 seconds.',
    glossary: [
      { term: 'healing output', pt: 'quantidade de cura gerada' },
      { term: 'reduced to / reduced by', pt: 'reduzido para / reduzido em' },
      { term: 'ranked matches', pt: 'partidas ranqueadas' }
    ],
    question: 'Após o Patch 2.7, quais são os valores finais da cura de Sanctuary Pulse e da duração de Poison Darts?',
    options: [
      'Sanctuary Pulse cura 30 HP (110 - 80) e Poison Darts dura 2 segundos',
      'Sanctuary Pulse cura 80 HP e Poison Darts dura 2 segundos',
      'Sanctuary Pulse cura 190 HP e Poison Darts dura 10 segundos',
      'Sanctuary Pulse cura 80 HP e Poison Darts dura 6 segundos'
    ],
    correctIndex: 3,
    explanation: '"Reduced to 80 HP" define 80 HP como valor final; "reduced by 2 seconds (down from 8s)" subtrai 2 de 8, resultando em 6 segundos.',
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-ex-15',
    level: 'B1',
    skillId: 'b1-relative-clauses',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Contrato de Caça: Drones de Sinal',
    contextBanner: 'BOUNTY BOARD · SETOR INDUSTRIAL',
    gameText:
      'Bounty Contract:\nDisable 4 signal drones patrolling the roof the syndicate guards after midnight. The tech team needs the memory chips they carry before the cargo train departs at 03:00. Do not damage the central antenna, which powers the district hospital.',
    glossary: [
      { term: 'disable', pt: 'desativar / neutralizar' },
      { term: 'syndicate', pt: 'sindicato / facção criminosa' },
      { term: 'departs', pt: 'parte / sai (trem, voo)' }
    ],
    question: 'Qual combinação traz corretamente o alvo, a quantidade, o prazo e o elemento protegido pela restrição?',
    options: [
      'Destruir a antena central do hospital antes da meia-noite e entregar 4 trens de carga',
      'Desativar 4 drones de sinal no telhado vigiado pelo sindicato, entregar os chips antes das 03:00 e não danificar a antena central',
      'Desativar 3 drones após as 03:00 usando o sinal da antena central para despistar os guardas',
      'Capturar 4 guardas do sindicato no trem de carga antes da meia-noite'
    ],
    correctIndex: 1,
    explanation: 'Note o "that" omitido em "the roof [that] the syndicate guards" e "the memory chips [that] they carry": alvo = 4 drones, prazo = antes das 03:00, exceção = não danificar a antena.',
    errorCause: 'grammar'
  },
  {
    id: 'gl-ex-16',
    level: 'B1',
    skillId: 'b1-past-continuous',
    kind: 'Crafting & Inventário',
    title: 'Registro da Refinaria: Queda de Energia',
    contextBanner: 'CRAFTING LOG · REFINERY UNIT 4',
    gameText:
      'Refinery Incident Log:\nWhile the furnace was smelting 8 titanium bars, a power surge cut the main circuit. All 8 raw titanium ores were sent safely to your overflow mailbox, but the catalyst crystal you inserted was consumed. Claim overflow items within 48 hours or they expire.',
    glossary: [
      { term: 'smelting', pt: 'fundindo (minério em barra)' },
      { term: 'power surge', pt: 'pico de energia' },
      { term: 'overflow mailbox', pt: 'caixa de correio de excedentes' }
    ],
    question: 'Quando o pico de energia interrompeu a fundição, o que aconteceu com os minérios e com o cristal catalisador?',
    options: [
      'As 8 barras de titânio ficaram prontas na mochila e o cristal catalisador voltou para a caixa de correio',
      'Tanto os 8 minérios quanto o cristal catalisador foram perdidos permanentemente na falha',
      'Os 8 minérios brutos foram devolvidos à caixa de excedentes (resgate em até 48h), mas o cristal catalisador foi consumido',
      'A refinaria retomou o processo automaticamente sem gastar nenhum ingrediente'
    ],
    correctIndex: 2,
    explanation: '"Was smelting... cut" mostra a interrupção antes de finalizar as barras: os 8 minérios brutos foram para o overflow (prazo de 48h), enquanto o cristal foi consumido.',
    errorCause: 'verb_tense'
  },

  // ===================== B2 (6) =====================
  {
    id: 'gl-ex-17',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    kind: 'Patch Notes & Regras',
    title: 'Hotfix 5.0b — Escudo, Recarga e Former vs. Latter',
    contextBanner: 'HOTFIX 5.0b · COMPETITIVE BALANCE',
    gameText:
      'Competitive Hotfix 5.0b:\n• Aegis Barrier: Shield absorption (500 HP) was reduced to 320 HP, whereas its recharge delay was lowered by 3 seconds (previously 11s).\n• Frost Nova vs. Ember Wave: The former received a 15% radius buff, while the latter had its mana cost raised by 12 (up from 48).',
    glossary: [
      { term: 'the former / the latter', pt: 'o primeiro citado / o segundo citado' },
      { term: 'absorption', pt: 'absorção de dano' },
      { term: 'recharge delay', pt: 'atraso para iniciar a recarga' }
    ],
    question: 'Após o Hotfix 5.0b, quais são os novos números da Aegis Barrier e qual magia recebeu buff de raio?',
    options: [
      'Aegis Barrier passa para 320 HP com atraso de 8s; Frost Nova recebeu o buff de raio e Ember Wave agora custa 60 de mana',
      'Aegis Barrier cai para 180 HP com atraso de 3s; Ember Wave recebeu o buff de raio e custa 36 de mana',
      'Aegis Barrier passa para 320 HP com atraso de 3s; Ember Wave recebeu o buff de raio e Frost Nova custa 60 de mana',
      'Aegis Barrier cai para 180 HP com atraso de 8s; ambas as magias tiveram o custo de mana reduzido para 12'
    ],
    correctIndex: 0,
    explanation: '"Reduced to 320" = valor final 320; "lowered by 3 (previously 11s)" = 8s; "the former" = Frost Nova (+15% raio); "the latter" = Ember Wave (48 + 12 = 60 MP).',
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-ex-18',
    level: 'B2',
    skillId: 'b2-reported-speech',
    kind: 'Diálogo de NPC',
    title: 'A Oferta da Conselheira (Intenção Oculta)',
    contextBanner: 'RPG DIALOGUE · PALÁCIO DE MÁRMORE',
    gameText:
      'COUNCILOR LYRA: "The harbor captain claimed the rebels stole our grain crates, and he allegedly caught two dockhands unlocking the warehouse. Still, I\'d rather you hand the arrest warrant to my private guards instead of the magistrate — the courts drag on for weeks, and I\'d hate for your sole witness to vanish before trial."',
    glossary: [
      { term: 'allegedly', pt: 'supostamente (fato não comprovado)' },
      { term: 'arrest warrant', pt: 'mandado de prisão' },
      { term: 'magistrate', pt: 'magistrado / juiz' },
      { term: 'drag on', pt: 'se arrastar por muito tempo' }
    ],
    question: 'Qual pista no discurso de Lyra levanta suspeita sobre suas verdadeiras intenções e sobre a versão do capitão?',
    options: [
      'Ela confirma com provas oficiais que os rebeldes roubaram o trigo e pede proteção judicial imediata',
      'Ela tenta encerrar o caso entregando os guardas privados ao tribunal para acelerar o julgamento público',
      'O relato do capitão ainda não é fato confirmado ("claimed / allegedly") e ela pressiona para tirar o mandado do juiz, insinuando que a única testemunha pode sumir',
      'Ela acusa o magistrado de ter destrancado o armazém pessoalmente junto aos estivadores'
    ],
    correctIndex: 2,
    explanation: '"Claimed" e "allegedly" sinalizam versão não verificada; pedir que o mandado vá aos seus guardas privados com o recado velado sobre a testemunha "sumir" revela interesse oculto.',
    errorCause: 'inference'
  },
  {
    id: 'gl-ex-19',
    level: 'B2',
    skillId: 'b2-ambiguity',
    kind: 'Descrição de Item / Equipamento',
    title: 'Leilão Arcano: Charges, Yield e Draw',
    contextBanner: 'AUCTION HOUSE · COMPARAÇÃO & REGRAS',
    gameText:
      'Auction Rules: A 5% buyer fee applies to all trades; bid items are non-refundable.\n• Staff of Tides: Holds 3 charges; each spell kill yields 15 mana, yet draws aggro from nearby foes.\n• Rod of Cinders: Zero charges required; slower spell draw, but grants +25% fire damage to bosses without drawing extra aggro.',
    glossary: [
      { term: 'yields', pt: 'rende / gera como retorno' },
      { term: 'aggro', pt: 'atenção hostil / foco dos inimigos' },
      { term: 'bid items', pt: 'itens arrematados por lance' }
    ],
    question: 'Qual opção interpreta corretamente os termos e indica o cajado adequado para um mago frágil que evita atrair inimigos?',
    options: [
      'Staff of Tides, pois "charges" significa taxa de leilão gratuita e "draws aggro" reduz o ataque dos inimigos',
      'Rod of Cinders, pois dispensa cargas ("charges") e aumenta o dano em chefes sem atrair foco inimigo ("without drawing extra aggro"), lembrando que lances não têm reembolso',
      'Staff of Tides, pois "yields 15 mana" significa ceder 15 de mana para o inimigo em troca de invisibilidade',
      'Qualquer um dos dois, já que a casa de leilões reembolsa 95% do valor caso o mago morra'
    ],
    correctIndex: 1,
    explanation: '"Charges" = cargas de uso; "yields" = gera mana; "spell draw" = saque/preparo da magia; "draws aggro" = atrai inimigos. Logo, Rod of Cinders protege o mago frágil, e lances não são reembolsáveis.',
    errorCause: 'vocabulary'
  },
  {
    id: 'gl-ex-20',
    level: 'B2',
    skillId: 'b2-past-perfect',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Análise de Combate: Purificação Atrasada',
    contextBanner: 'COMBAT LOG · INTERAÇÃO DE DEBUFFS',
    gameText:
      'Arena Replay Breakdown:\nBy the time the cleric cast Purify, the assassin\'s Bleed had already reached 4 stacks, triggering Hemorrhage (blocks all healing for 5 seconds). If the cleric\'d used Cleanse a second earlier, she\'d have prevented the heal-block and kept the tank alive.',
    glossary: [
      { term: 'by the time', pt: 'quando / no momento em que (tarde demais)' },
      { term: 'hemorrhage', pt: 'hemorragia (debuff que bloqueia cura)' },
      { term: 'prevented', pt: 'impedido / evitado' }
    ],
    question: 'Por que a habilidade Purify falhou em salvar o tanque, e o que significam as duas contrações "\'d" na última frase?',
    options: [
      'Porque o tanque curou antes do sangramento; ambas as contrações "\'d" significam "would"',
      'Porque Cleanse bloqueia curas por 5 segundos; ambas as contrações "\'d" significam "had"',
      'Porque Purify cancelou o efeito antes do 4º acúmulo; o primeiro "\'d" é "would" e o segundo é "had"',
      'Porque o sangramento já tinha atingido 4 acúmulos e ativado o bloqueio de cura antes de Purify; o primeiro "\'d" é "had" e o segundo é "would"'
    ],
    correctIndex: 3,
    explanation: '"Had already reached" marca ação anterior ao Purify. Na condicional passada, "cleric\'d used" = had used, e "she\'d have prevented" = would have prevented.',
    errorCause: 'verb_tense'
  },
  {
    id: 'gl-ex-21',
    level: 'B2',
    skillId: 'b2-critical-reading',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Contrato de Contrabando: Cláusula de Falha',
    contextBanner: 'FACTION CONTRACT · DRYDOCK SECTOR',
    gameText:
      'Contract Brief:\nRetrieve 3 encrypted drives from the drydock office before the tide seals the tunnel at 04:00. Guards near Gate B often pretend to ignore smugglers, though they actually lock the perimeter as soon as any crate is moved. Returning fewer than 3 drives forfeits the cash bonus; letting security compromise the office terminal fails the mission at once.',
    glossary: [
      { term: 'forfeits', pt: 'perde o direito a' },
      { term: 'compromise', pt: 'comprometer / violar a segurança de' },
      { term: 'perimeter', pt: 'perímetro / área cercada' }
    ],
    question: 'O que causa falha imediata da missão e qual é a armadilha dos guardas perto do Portão B?',
    options: [
      'Entregar 2 discos causa falha imediata; os guardas pretendem ajudar os contrabandistas se você mover caixas',
      'Deixar a segurança comprometer o terminal do escritório falha a missão na hora; os guardas fingem ignorar ("pretend"), mas na verdade ("actually") trancam o perímetro ao mover qualquer caixa',
      'Cruzar o túnel antes das 04:00 falha a missão; os guardas atualmente ("actually") abandonaram o Portão B',
      'Mover uma caixa apenas tira o bônus em dinheiro, sem alterar o estado do perímetro'
    ],
    correctIndex: 1,
    explanation: 'Atenção aos falsos cognatos: "pretend" = fingir (não pretender) e "actually" = na verdade (não atualmente). Menos de 3 discos perde o bônus; comprometer o terminal falha de imediato.',
    errorCause: 'false_cognate'
  },
  {
    id: 'gl-ex-22',
    level: 'B2',
    skillId: 'b2-inference',
    kind: 'Crafting & Inventário',
    title: 'Restrições de Inventário no Modo Sobrevivência',
    contextBanner: 'HARDCORE MODE · WEIGHT & DECAY RULES',
    gameText:
      'Survival Inventory Mechanics:\n• Perishable rations spoil after two in-game days unless stowed inside a cryo-pouch (occupies 2 grid slots).\n• Hauling bulky armor plates pushes stamina drain up steeply, so keeping carry weight under 65% is the sensible move prior to climbing.\n• Gear dropped beside temporary campfires is wiped on area reload.',
    glossary: [
      { term: 'perishable', pt: 'perecível' },
      { term: 'stowed', pt: 'guardado / acomodado' },
      { term: 'bulky', pt: 'volumoso / pesado de carregar' },
      { term: 'wiped', pt: 'apagado / removido permanentemente' }
    ],
    question: 'De acordo com as regras, qual decisão é a mais sensata ("sensible") antes de escalar e como evitar que as rações estraguem?',
    options: [
      'Manter o peso abaixo de 65% para não drenar estamina rapidamente e guardar rações perecíveis numa cryo-pouch (que ocupa 2 espaços)',
      'Deixar placas de armadura ao lado de uma fogueira temporária para buscá-las após recarregar o mapa',
      'Usar armadura volumosa para proteger as rações sensíveis ("sensible") contra o frio durante dois dias',
      'Guardar a cryo-pouch vazia na mochila, pois rações perecíveis só estragam durante escaladas'
    ],
    correctIndex: 0,
    explanation: '"Sensible" é falso cognato = sensato (não sensível). "Unless stowed inside a cryo-pouch" é a única forma de evitar deterioração após 2 dias, e itens em fogueiras temporárias somem ao recarregar.',
    errorCause: 'false_cognate'
  },

  // ===================== C1 (5) =====================
  {
    id: 'gl-ex-23',
    level: 'C1',
    skillId: 'c1-irony-sarcasm',
    kind: 'Diálogo de NPC',
    title: 'O Estrategista Sarcástico (Escolha de Tática)',
    contextBanner: 'RPG DIALOGUE · SALA DE GUERRA',
    gameText:
      'COMMANDER VEX: "Oh, brilliant — by all means, let\'s march our lightest scouts straight into a fortified artillery trench without air cover. What could possibly go wrong? Should you still fancy keeping your squad in one piece, we\'d be far better off flanking the supply ridge while their radar is offline."',
    glossary: [
      { term: 'by all means', pt: 'com certeza / vá em frente (aqui, irônico)' },
      { term: 'fancy', pt: 'ter interesse em / desejar (UK)' },
      { term: 'in one piece', pt: 'inteiro / são e salvo' }
    ],
    question: 'Qual é o tom da primeira frase de Vex e qual escolha tática ele está realmente recomendando?',
    options: [
      'Ele apoia entusiasticamente o avanço frontal dos batedores leves para surpreender a artilharia inimiga',
      'Ele sugere esperar o radar inimigo voltar ao ar antes de movimentar qualquer unidade',
      'Ele afirma que batedores leves não precisam de cobertura aérea em trincheiras fortificadas',
      'Ele usa sarcasmo pesado para condenar o ataque frontal e recomenda flanquear a crista de suprimentos enquanto o radar está fora do ar'
    ],
    correctIndex: 3,
    explanation: '"Oh, brilliant — by all means... What could possibly go wrong?" é sarcasmo explícito. A recomendação real aparece em "we\'d be far better off flanking the supply ridge".',
    errorCause: 'sarcasm'
  },
  {
    id: 'gl-ex-24',
    level: 'C1',
    skillId: 'c1-collocations',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Árvore Suprema: Pacto da Ampulheta',
    contextBanner: 'ENDGAME SKILL TREE · CHRONOMANCER KEYSTONE',
    gameText:
      'Hourglass Pact (Keystone Passive):\nCasting time spells builds Temporal Debt (max 6 stacks), boosting spell haste by 12% per stack at the expense of 8% max resistance per stack. Reaching 6 stacks triggers Collapse, leaving the caster on the verge of instant defeat unless Temporal Anchor is cast within 2 seconds. Devastating in short bursts, yet punishing in the long run.',
    glossary: [
      { term: 'at the expense of', pt: 'à custa de / sacrificando' },
      { term: 'spell haste', pt: 'aceleração de lançamento de magias' },
      { term: 'on the verge of', pt: 'à beira de' },
      { term: 'in the long run', pt: 'a longo prazo' }
    ],
    question: 'Qual é o custo exato de acumular Temporal Debt e o que acontece ao atingir o limite de 6 acúmulos?',
    options: [
      'Cada acúmulo aumenta resistência e velocidade em 12%, e atingir 6 acúmulos ativa Temporal Anchor automaticamente',
      'A passiva só compensa em lutas longas porque reduz a derrota instantânea depois de 2 segundos',
      'Cada acúmulo dá +12% de aceleração sacrificando 8% de resistência máxima; no 6º acúmulo dispara Collapse, exigindo Temporal Anchor em até 2s para evitar derrota iminente',
      'Atingir 6 acúmulos remove permanentemente todas as penalidades de resistência durante o combate'
    ],
    correctIndex: 2,
    explanation: '"At the expense of 8% max resistance" marca a contrapartida por stack; no 6º stack, Collapse deixa o conjurador "on the verge of instant defeat unless Temporal Anchor is cast within 2 seconds".',
    errorCause: 'interpretation'
  },
  {
    id: 'gl-ex-25',
    level: 'C1',
    skillId: 'c1-figurative',
    kind: 'Patch Notes & Regras',
    title: 'Notas do Desenvolvedor v6.3 — Nerf de Economia',
    contextBanner: 'DEV BLOG & PATCH 6.3 · ECONOMY OVERHAUL',
    gameText:
      'Developer Note — Economy Tuning:\nInfinite gold loops in Raid Wing 4 were beginning to undermine the auction economy and allow veterans to snowball past seasonal caps. Rather than gutting boss drop rates altogether, we reined in vendor sell values: rare cores were reduced by 35% (from 200g to 130g), while repeatable bounty payouts were reduced to 40g flat (down from 75g).',
    glossary: [
      { term: 'undermine', pt: 'minar / corroer a base de' },
      { term: 'snowball', pt: 'acumular vantagem em efeito bola de neve' },
      { term: 'gutting', pt: 'esvaziar / destruir quase por completo' },
      { term: 'reined in', pt: 'contivemos / puxamos o freio de' }
    ],
    question: 'O que motivou a mudança da versão 6.3 e como os desenvolvedores ajustaram os valores sem zerar os drops de chefe?',
    options: [
      'Eles eliminaram totalmente os drops dos chefes da Ala 4 e reduziram as recompensas repetíveis em 40g (para 35g)',
      'Para conter loops de ouro que corroíam a economia e geravam efeito bola de neve, preservaram os drops dos chefes, cortaram núcleos raros em 35% (para 130g) e fixaram recompensas repetíveis em 40g',
      'Para incentivar veteranos a ultrapassar o teto sazonal, aumentaram o valor de venda dos núcleos raros em 35%',
      'Apenas os preços da casa de leilões foram bloqueados, mantendo 75g nas missões repetíveis'
    ],
    correctIndex: 1,
    explanation: '"Rather than gutting boss drop rates" preserva os drops; "reined in" controla os valores de venda (200g -> 130g, corte de 35%) e "reduced to 40g flat" fixa o novo pagamento em 40g.',
    errorCause: 'literal_translation'
  },
  {
    id: 'gl-ex-26',
    level: 'C1',
    skillId: 'c1-emphatic',
    kind: 'Descrição de Item / Equipamento',
    title: 'Regulamento da Casa de Consignação',
    contextBanner: 'HIGH-TIER MARKET · ESCROW & UNBINDING',
    gameText:
      'High-Tier Trade Charter:\n• It is only after both parties lock the trade window that the 15-second escrow timer begins.\n• Do verify enchantment tags before buying — once unbound with a Seal Cutter, a relic\'s original runes are stripped permanently.\n• Listing canceled prior to sale? Deposit forfeited (4%) — no exceptions, no appeals.',
    glossary: [
      { term: 'escrow timer', pt: 'temporizador de garantia da transação' },
      { term: 'stripped', pt: 'removidas / arrancadas' },
      { term: 'forfeited', pt: 'perdido em definitivo (caução)' }
    ],
    question: 'Quando começa o temporizador de garantia e o que ocorre imediatamente se uma relíquia for desvinculada com um Seal Cutter?',
    options: [
      'O temporizador só começa depois que ambas as partes travam a janela de troca; desvincular com Seal Cutter remove permanentemente as runas originais, e cancelar anúncio perde o depósito de 4%',
      'O temporizador começa assim que o vendedor abre o anúncio; o Seal Cutter transfere todas as runas originais para o comprador',
      'O comprador pode recorrer para recuperar o depósito de 4% se cancelar antes da venda',
      'A frase "Do verify" indica que o sistema verifica automaticamente as runas e reembolsa trocas erradas'
    ],
    correctIndex: 0,
    explanation: 'A estrutura enfática "It is only after... that..." condiciona o timer às duas partes; "Do verify" é imperativo enfático de alerta; a elipse final confirma perda irreversível do depósito de 4%.',
    errorCause: 'grammar'
  },
  {
    id: 'gl-ex-27',
    level: 'C1',
    skillId: 'c1-complex-narratives',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Dossiê Contraditório: Extração no Arquivo Submerso',
    contextBanner: 'HIGH-STAKES QUEST · BRIEFING vs. INTERCEPT',
    gameText:
      'Handler\'s Brief: Extract 2 biometric keys from Vault C before the floodgates seal at 22:30. Under no circumstances are you to trip the automated turrets.\nScout Intercept (22:05): "The Handler left out one crucial wrinkle — Vault C holds just one key; the second was moved to the medbay an hour ago, and pulling it trips the west bulkhead alarm unless you cut auxiliary power first."',
    glossary: [
      { term: 'floodgates', pt: 'comportas de contenção' },
      { term: 'wrinkle', pt: 'complicação / detalhe inesperado' },
      { term: 'trips the alarm', pt: 'dispara o alarme' },
      { term: 'bulkhead', pt: 'antepara / porta estanque' }
    ],
    question: 'Cruzando o briefing oficial com a interceptação do batedor, qual plano executa a extração completa sem falha antes das 22:30?',
    options: [
      'Ignorar o batedor e buscar ambas as chaves no Cofre C, pois o briefing oficial já garante que estão juntas lá',
      'Retirar primeiro a chave da enfermaria e cortar a energia auxiliar apenas depois que as comportas fecharem às 22:30',
      'Pegar 1 chave no Cofre C, cortar a energia auxiliar antes de retirar a 2ª chave na enfermaria para não disparar o alarme e sair antes das 22:30 sem ativar as torres',
      'Acionar deliberadamente as torres automáticas para destravar a antepara oeste da enfermaria'
    ],
    correctIndex: 2,
    explanation: 'O batedor corrige a omissão do Handler ("left out one crucial wrinkle"): só há 1 chave no Vault C; a 2ª está no medbay e exige cortar a energia auxiliar antes ("unless you cut auxiliary power first") para não disparar o alarme, tudo antes de 22:30.',
    errorCause: 'inference'
  }
];
