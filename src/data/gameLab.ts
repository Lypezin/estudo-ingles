import type { CefrLevel, ErrorCause } from '../types';
import { GAME_LAB_EXTRA_SCENARIOS } from './gameLabExtra';

export type GameScenarioKind =
  | 'Missão (Radar 5 Detalhes)'
  | 'Descrição de Item / Equipamento'
  | 'Habilidade & Buff / Debuff'
  | 'Diálogo de NPC'
  | 'Patch Notes & Regras'
  | 'Crafting & Inventário';

export interface GameLabScenario {
  id: string;
  level: CefrLevel;
  skillId: string;
  kind: GameScenarioKind;
  title: string;
  contextBanner: string;
  gameText: string;
  glossary: { term: string; pt: string }[];
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  errorCause: ErrorCause;
}

const GAME_LAB_BASE_SCENARIOS: GameLabScenario[] = [
  // ===================== A1 (5) =====================
  {
    id: 'gl-a1-1',
    level: 'A1',
    skillId: 'a1-simple-present',
    kind: 'Descrição de Item / Equipamento',
    title: 'Anel de Brasa (Ember Ring)',
    contextBanner: 'EQUIPAMENTO · SLOT: ANEL · RARIDADE: COMUM',
    gameText: 'Ember Ring\n• Restores 5 health every ten seconds.\n• Reduces frost damage by 20%.\n• Does not work in water.',
    glossary: [
      { term: 'restores', pt: 'restaura' },
      { term: 'frost damage', pt: 'dano de gelo' }
    ],
    question: 'Em qual situação o Ember Ring deixa de funcionar?',
    options: ['Quando o jogador está dentro da água', 'Quando o jogador sofre dano de gelo', 'Depois de dez segundos de uso'],
    correctIndex: 0,
    explanation: '"Does not work in water" indica a exceção explícita do item.'
    ,
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-a1-2',
    level: 'A1',
    skillId: 'a1-negatives',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Coleta antes do Anoitecer',
    contextBanner: 'QUEST LOG · VILA VERDE',
    gameText: 'Quest: Winter Supplies\nObjective: Collect 6 pine logs from the west forest before sunset.\nWarning: Do not wake the sleeping wolves near the old bridge.',
    glossary: [
      { term: 'pine logs', pt: 'troncos de pinheiro' },
      { term: 'before sunset', pt: 'antes do pôr do sol' }
    ],
    question: 'Aplicando o Radar dos 5 Detalhes, qual é a combinação correta de QUANTIDADE, PRAZO e EXCEÇÃO?',
    options: [
      '6 troncos · depois do pôr do sol · derrotar os lobos',
      '6 troncos · antes do pôr do sol · não acordar os lobos perto da ponte',
      '10 troncos · antes do amanhecer · construir uma ponte'
    ],
    correctIndex: 1,
    explanation: 'Quantidade: 6 pine logs; prazo: before sunset; aviso/exceção: do not wake the sleeping wolves.'
    ,
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-a1-3',
    level: 'A1',
    skillId: 'a1-prepositions',
    kind: 'Crafting & Inventário',
    title: 'Menu de Configurações de Combate',
    contextBanner: 'SETTINGS · GAMEPLAY',
    gameText: 'Auto-Save: ON (every 5 minutes)\nEnemy Health Bars: Always Visible\nFriendly Fire: OFF\nHold [Shift] to sprint. Tap [Space] to dodge.',
    glossary: [
      { term: 'Friendly Fire', pt: 'fogo amigo (dano em aliados)' },
      { term: 'Hold / Tap', pt: 'segurar / dar um toque rápido' }
    ],
    question: 'Com essas configurações ativas, o que acontece se você acertar um aliado sem querer e como você corre?',
    options: [
      'O aliado sofre dano; aperte [Space] para correr',
      'O aliado não sofre dano (Friendly Fire OFF); segure [Shift] para correr',
      'O jogo fecha automaticamente; segure [Space]'
    ],
    correctIndex: 1,
    explanation: '"Friendly Fire: OFF" desativa dano em aliados; "Hold [Shift] to sprint" exige segurar Shift.'
    ,
    errorCause: 'vocabulary'
  },
  {
    id: 'gl-a1-4',
    level: 'A1',
    skillId: 'a1-quantities',
    kind: 'Crafting & Inventário',
    title: 'Bancada de Alquimia: Poção de Vigor',
    contextBanner: 'CRAFTING · BANCADA DE ALQUIMIA · RECEITA',
    gameText: 'Recipe: Stamina Tonic\n• Needs: 4 red herbs, 2 glass flasks, and 1 coal dust.\n• Your bag: 6 red herbs, 2 glass flasks, 0 coal dust.\n• Note: A few herbs grow near the east well, but coal dust is only sold by the blacksmith.',
    glossary: [
      { term: 'glass flasks', pt: 'frascos de vidro' },
      { term: 'a few', pt: 'algumas (poucas, porém suficientes)' }
    ],
    question: 'Por que você ainda não consegue fabricar a Poção de Vigor e onde consegue o item que falta?',
    options: [
      'Faltam ervas vermelhas; precisa coletar no poço leste',
      'Faltam frascos de vidro; precisa comprar no ferreiro',
      'Falta pó de carvão (coal dust); somente o ferreiro vende esse ingrediente',
      'Você já tem todos os ingredientes necessários na mochila'
    ],
    correctIndex: 2,
    explanation: 'A mochila tem 6 ervas (precisa de 4) e 2 frascos (precisa de 2), mas 0 coal dust — que é vendido apenas pelo ferreiro.',
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-a1-5',
    level: 'A1',
    skillId: 'a1-plurals',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Mapa de Patrulha: Torres da Fronteira',
    contextBanner: 'MAPA & OBJETIVOS · VALE DE PEDRA',
    gameText: 'Map Notes — Stone Valley:\n• North Path: Three thieves hide behind the fallen trees.\n• South Bridge: Safe route with two friendly scouts.\n• East Cave: Five bats and one locked iron box.\nObjective: Reach the camp safely without fighting enemies.',
    glossary: [
      { term: 'thieves', pt: 'ladrões (plural de thief)' },
      { term: 'scouts', pt: 'batedores / exploradores' }
    ],
    question: 'Qual rota do mapa permite chegar ao acampamento sem entrar em combate?',
    options: [
      'North Path, pois há apenas árvores caídas',
      'East Cave, pois há apenas uma caixa trancada',
      'Qualquer caminho, pois todos os inimigos são amigáveis',
      'South Bridge, pois é a rota segura com dois batedores aliados'
    ],
    correctIndex: 3,
    explanation: 'No norte há três ladrões ("thieves") e no leste há cinco morcegos ("bats"); somente a ponte sul ("South Bridge") é segura.',
    errorCause: 'vocabulary'
  },

  // ===================== A2 (5) =====================
  {
    id: 'gl-a2-1',
    level: 'A2',
    skillId: 'a2-comparatives',
    kind: 'Descrição de Item / Equipamento',
    title: 'Comparação de Dois Arcos',
    contextBanner: 'FERREIRO · COMPARAR EQUIPAMENTOS',
    gameText: 'Item A — Oak Longbow: 45 damage · Draw speed: Slow · Weight: Heavy · Bonus: +15% range.\nItem B — Swift Shortbow: 34 damage · Draw speed: Twice as fast as Oak Longbow · Weight: Light · Bonus: +20% dodge speed.',
    glossary: [
      { term: 'Draw speed', pt: 'velocidade para puxar a corda' },
      { term: 'Twice as fast as', pt: 'duas vezes mais rápido que' }
    ],
    question: 'Um jogador quer atacar com maior cadência e esquivar mais rápido, mesmo abrindo mão de dano por flecha. Qual arco atende às condições?',
    options: [
      'Item A (Oak Longbow), pois tem alcance maior',
      'Item B (Swift Shortbow), pois dispara duas vezes mais rápido e dá +20% de velocidade de esquiva',
      'Nenhum dos dois arcos altera a esquiva'
    ],
    correctIndex: 1,
    explanation: '"Twice as fast as" + "+20% dodge speed" atendem exatamente às duas condições pedidas.'
    ,
    errorCause: 'interpretation'
  },
  {
    id: 'gl-a2-2',
    level: 'A2',
    skillId: 'a2-connectors',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Escolta até o Portão Norte',
    contextBanner: 'QUEST · ESCORT MISSION',
    gameText: 'Escort the merchant cart until it reaches the north gate. You must deliver the sealed letter to the captain by midnight. Bandits usually ambush travelers near the river, so carry extra torches.',
    glossary: [
      { term: 'until / by', pt: 'continuamente até / prazo limite até' },
      { term: 'ambush', pt: 'emboscar' }
    ],
    question: 'Quando você pode parar de escoltar a carroça e qual é o prazo limite da carta?',
    options: [
      'Pode largar a carroça no rio; entregar a carta depois da meia-noite',
      'Somente quando a carroça chegar ao portão norte; entregar a carta no máximo até meia-noite',
      'Escolta opcional; os bandidos sempre atacam na cidade'
    ],
    correctIndex: 1,
    explanation: '"Until it reaches" exige acompanhamento contínuo; "by midnight" estabelece o prazo máximo; "usually" indica frequência habitual.'
    ,
    errorCause: 'condition_exception'
  },
  {
    id: 'gl-a2-3',
    level: 'A2',
    skillId: 'a2-irregular-verbs',
    kind: 'Diálogo de NPC',
    title: 'O Mercador Desconfiado',
    contextBanner: 'NPC · TAVERNA DO PORTO',
    gameText: 'GARETH: "A stranger came in last night and bought every antidote I had. He left in a hurry because the city watch was looking for him. If you find him, tell him he forgot his compass."',
    glossary: [
      { term: 'in a hurry', pt: 'com pressa' },
      { term: 'city watch', pt: 'guarda da cidade' }
    ],
    question: 'Por que o estranho saiu apressado da taverna?',
    options: [
      'Porque não tinha dinheiro para pagar',
      'Porque a guarda da cidade estava procurando por ele',
      'Porque perdeu a bússola na floresta'
    ],
    correctIndex: 1,
    explanation: '"Left in a hurry because the city watch was looking for him" explica diretamente o motivo.'
    ,
    errorCause: 'verb_tense'
  },
  {
    id: 'gl-a2-4',
    level: 'A2',
    skillId: 'a2-superlatives',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Árvore de Magias: Escolha do Nível 10',
    contextBanner: 'SKILL TREE · MAGE TIER 2',
    gameText: 'Choose one spell upgrade:\n• Flame Dart: Lowest mana cost (8 MP) · Fastest cast (0.4s) · Single target.\n• Frost Ring: Widest area · Slows all nearby foes · Longest cooldown (18s).\n• Storm Lance: Highest single-hit damage · Costs 28 MP · Slowest cast (2.0s).',
    glossary: [
      { term: 'cooldown', pt: 'tempo de recarga' },
      { term: 'single target', pt: 'alvo único' }
    ],
    question: 'Qual magia um jogador com pouca mana deve escolher para lançar ataques rápidos sem ficar sem MP?',
    options: [
      'Flame Dart, porque tem o menor custo de mana e o lançamento mais rápido',
      'Frost Ring, porque tem o menor tempo de recarga entre as três',
      'Storm Lance, porque custa menos mana que Flame Dart',
      'Nenhuma das três consome mana'
    ],
    correctIndex: 0,
    explanation: '"Lowest mana cost" (menor custo de mana) e "Fastest cast" (lançamento mais rápido) descrevem Flame Dart.',
    errorCause: 'vocabulary'
  },
  {
    id: 'gl-a2-5',
    level: 'A2',
    skillId: 'a2-future',
    kind: 'Diálogo de NPC',
    title: 'Encruzilhada da Mina Inundada',
    contextBanner: 'DIÁLOGO COM CONSEQUÊNCIA · CAPITÃ MARA',
    gameText: 'CAPTAIN MARA: "If you give that valve key to the guild brokers, they\'re going to drain the upper lake and flood the old tunnels. The miners won\'t get out in time — the lower shaft is already about to collapse."',
    glossary: [
      { term: 'drain', pt: 'drenar / esvaziar' },
      { term: 'about to collapse', pt: 'prestes a desabar' }
    ],
    question: 'Qual será a consequência se você entregar a chave da válvula aos corretores da guilda?',
    options: [
      'Os mineiros serão resgatados imediatamente com segurança',
      'Os corretores vão esvaziar o lago superior, inundar os túneis antigos e os mineiros não conseguirão sair a tempo',
      'O poço inferior já desabou na semana passada',
      'A Capitã Mara vai pagar o dobro pela chave'
    ],
    correctIndex: 1,
    explanation: '"They\'re going to drain... and flood" mostra o plano iminente; "won\'t get out in time" indica que os mineiros não sairão a tempo.',
    errorCause: 'verb_tense'
  },

  // ===================== B1 (5) =====================
  {
    id: 'gl-b1-1',
    level: 'B1',
    skillId: 'b1-modals',
    kind: 'Missão (Radar 5 Detalhes)',
    title: 'Infiltração Silenciosa no Cofre',
    contextBanner: 'STEALTH MISSION · CITADEL VAULT',
    gameText: "Steal the ledger from the upper office. You don't have to neutralize the patrolling guards, though you mustn't trigger any floor pressure plates. The vault stays sealed unless both wall switches are flipped within 10 seconds.",
    glossary: [
      { term: 'neutralize', pt: 'neutralizar / derrubar' },
      { term: 'pressure plates', pt: 'placas de pressão no chão' }
    ],
    question: 'Qual afirmação descreve CORRETAMENTE as regras da missão?',
    options: [
      'É proibido enfrentar guardas e basta acionar um interruptor na parede',
      'Derrubar guardas é opcional, pisar nas placas é proibido e os dois interruptores precisam ser acionados em até 10 segundos',
      'É obrigatório derrotar todos os guardas antes de abrir o cofre'
    ],
    correctIndex: 1,
    explanation: '"Don\'t have to" = opcional; "mustn\'t" = proibido; "stays sealed unless both... within 10 seconds" = ambos dentro de 10s.'
    ,
    errorCause: 'condition_exception'
  },
  {
    id: 'gl-b1-2',
    level: 'B1',
    skillId: 'b1-conditionals',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Passiva: Sangue Frio (Cold Focus)',
    contextBanner: 'SKILL TREE · ARCHER TIER 3',
    gameText: 'Cold Focus (Passive):\nCritical chance increases by 8% for every second you stand still, stacking up to 5 times. Moving resets all stacks immediately, unless you use Shadow Step. Does not trigger while poisoned.',
    glossary: [
      { term: 'stand still', pt: 'ficar parado' },
      { term: 'stacking up to', pt: 'acumulando até o máximo de' }
    ],
    question: 'Qual é o bônus máximo possível dessa passiva e como se mover sem perder os acúmulos?',
    options: [
      '40% (5 acúmulos × 8%) · usando Shadow Step (desde que não esteja envenenado)',
      '8% máximo · correndo normalmente',
      '80% máximo · tomando veneno antes de atirar'
    ],
    correctIndex: 0,
    explanation: '8% × 5 stacks = 40% teto; "unless you use Shadow Step" cria a única exceção para se mover sem zerar.'
    ,
    errorCause: 'condition_exception'
  },
  {
    id: 'gl-b1-3',
    level: 'B1',
    skillId: 'b1-passive-voice',
    kind: 'Patch Notes & Regras',
    title: 'Patch 3.1 — Balanceamento e Itens',
    contextBanner: 'PATCH NOTES · VERSION 3.1.2',
    gameText: '• Quest relics can no longer be sold or dismantled by accident.\n• Fixed an issue where frost traps were triggered by allied pets.\n• Legacy saves from v2.0 are still supported, though custom keybinds may be reset.',
    glossary: [
      { term: 'dismantled', pt: 'desmontados / reciclados' },
      { term: 'keybinds', pt: 'atalhos de tecla configurados' }
    ],
    question: 'Se um jogador atualizar da v2.0 para a v3.1, o que é garantido acontecer com seu save e suas relíquias?',
    options: [
      'O save antigo será apagado e as relíquias serão vendidas',
      'O save da v2.0 continua funcionando (atalhos podem resetar) e relíquias não podem mais ser vendidas nem desmontadas',
      'Armadilhas de gelo agora atingem mascotes aliados'
    ],
    correctIndex: 1,
    explanation: '"Can no longer be sold" = não podem mais; "are still supported" = continuam funcionando; "may be reset" = possibilidade.'
    ,
    errorCause: 'grammar'
  },
  {
    id: 'gl-b1-4',
    level: 'B1',
    skillId: 'b1-cause-effect',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Mecânica de Chefe: Golem de Obsidiana (Fase 2)',
    contextBanner: 'BOSS MECHANIC · OBSIDIAN CITADEL',
    gameText: 'Boss Codex — Molten Core:\n• Once the Golem\'s chest glows violet, players have 4 seconds to hide behind a granite pillar prior to the shockwave.\n• As soon as the shockwave hits, cracked pillars shatter permanently.\n• Destroy the cooling vents quickly; otherwise, the arena floor turns to magma.',
    glossary: [
      { term: 'prior to', pt: 'antes de' },
      { term: 'otherwise', pt: 'caso contrário' }
    ],
    question: 'Qual sequência de ações evita morrer na Fase 2 do chefe?',
    options: [
      'Esperar a onda de choque passar antes de procurar um pilar',
      'Ignorar as saídas de resfriamento para focar apenas nos pilares',
      'Usar o mesmo pilar rachado repetidamente após a onda de choque',
      'Esconder-se atrás de um pilar nos 4 segundos após o brilho violeta e destruir os dutos de resfriamento para o chão não virar magma'
    ],
    correctIndex: 3,
    explanation: '"Once... glows violet" dispara o prazo de 4s "prior to the shockwave"; "otherwise" alerta que não destruir os dutos transforma o chão em magma.',
    errorCause: 'condition_exception'
  },
  {
    id: 'gl-b1-5',
    level: 'B1',
    skillId: 'b1-present-perfect',
    kind: 'Crafting & Inventário',
    title: 'Forja de Aprimoramento e Status de Relíquia',
    contextBanner: 'WORKSHOP · SALVAGE & TEMPERING',
    gameText: 'Forge Log — Stormblade:\n• Blueprint Status: Already unlocked (Tier III).\n• Tempering: Has not been reinforced with silver dust yet.\n• Repair History: Intact since your last dungeon run.\n• Salvage Warning: Items you have equipped in another loadout cannot be dismantled.',
    glossary: [
      { term: 'loadout', pt: 'conjunto salvo de equipamentos' },
      { term: 'reinforced', pt: 'reforçada' }
    ],
    question: 'De acordo com o registro da forja, qual afirmação é verdadeira sobre a Stormblade?',
    options: [
      'O projeto Tier III já foi desbloqueado, mas a espada ainda não recebeu reforço com pó de prata',
      'A espada já foi reforçada com pó de prata e quebrou na última masmorra',
      'Você pode desmontar itens mesmo quando estão equipados em outro loadout',
      'O projeto Tier III ainda não foi liberado'
    ],
    correctIndex: 0,
    explanation: '"Already unlocked" confirma desbloqueio; "Has not been reinforced... yet" indica reforço pendente; "cannot be dismantled" bloqueia desmonte de itens em outro loadout.',
    errorCause: 'verb_tense'
  },

  // ===================== B2 (5) =====================
  {
    id: 'gl-b2-1',
    level: 'B2',
    skillId: 'b2-semantic-nuances',
    kind: 'Patch Notes & Regras',
    title: 'Ajuste Numérico de Dano e Recarga',
    contextBanner: 'BALANCE PATCH · COMBAT OVERHAUL',
    gameText: 'Heavy Greataxe:\n• Base damage (240) was reduced by 40, whereas bleed damage rose to 60 per second.\n• Stamina cost dropped from 35 by 10.\n• Parry stagger window was extended from 1.5s to 2.2s.',
    glossary: [
      { term: 'whereas', pt: 'ao passo que' },
      { term: 'stagger window', pt: 'janela de atordoamento' }
    ],
    question: 'Após o patch, quais são os valores exatos de dano base e custo de estamina do machado?',
    options: [
      'Dano base: 40 · Estamina: 10',
      'Dano base: 200 · Estamina: 25',
      'Dano base: 280 · Estamina: 45'
    ],
    correctIndex: 1,
    explanation: '240 reduced by 40 = 200; 35 dropped by 10 = 25 ("by" = variação, não valor final).'
    ,
    errorCause: 'detail_attention'
  },
  {
    id: 'gl-b2-2',
    level: 'B2',
    skillId: 'b2-abstract-vocab',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Escudo do Guardião vs. Manto Sombrio',
    contextBanner: 'ARMORY · BUILD DECISION',
    gameText: 'Aegis Plate: Mitigates 35% of incoming physical damage, albeit reducing dodge distance by half. Shield durability is quickly depleted by acid.\nShadow Cloak: Offers negligible armor, yet grants brief invulnerability whenever stamina falls below the 20% threshold.',
    glossary: [
      { term: 'albeit', pt: 'embora' },
      { term: 'negligible', pt: 'insignificante / quase nula' },
      { term: 'threshold', pt: 'limiar / limite' }
    ],
    question: 'Contra um chefe que aplica dano de ácido e exige esquivas longas, qual equipamento é mais arriscado e por quê?',
    options: [
      'Shadow Cloak, porque ativa invulnerabilidade em 20% de estamina',
      'Aegis Plate, porque corta a distância de esquiva pela metade e o ácido esgota sua durabilidade rapidamente',
      'Ambos têm exatamente a mesma defesa contra ácido'
    ],
    correctIndex: 1,
    explanation: '"Reducing dodge distance by half" + "durability is quickly depleted by acid" tornam a Aegis Plate desvantajosa nesse cenário.'
    ,
    errorCause: 'vocabulary'
  },
  {
    id: 'gl-b2-3',
    level: 'B2',
    skillId: 'b2-advanced-conditionals',
    kind: 'Diálogo de NPC',
    title: 'Investigação no Acampamento Queimado',
    contextBanner: 'RPG DIALOGUE · ASHEN RIDGE',
    gameText: 'INSPECTOR VERA: "The watchtower burned from the inside, so raiders can\'t have started the fire from the ridge. Whoever did this must\'ve had a master key — and given that the quartermaster vanished before dawn, I wouldn\'t rule out sabotage."',
    glossary: [
      { term: 'quartermaster', pt: 'intendente / chefe de suprimentos' },
      { term: 'rule out', pt: 'descartar (uma hipótese)' }
    ],
    question: 'Qual é a conclusão lógica da Inspetora Vera?',
    options: [
      'Os invasores certamente incendiaram a torre de fora',
      'É impossível ter sido ataque externo; alguém com chave mestra causou o fogo e ela não descarta sabotagem do intendente',
      'Ela descartou completamente qualquer possibilidade de sabotagem'
    ],
    correctIndex: 1,
    explanation: '"Can\'t have started" = impossível; "must\'ve had" = certeza lógica; "wouldn\'t rule out" = não descarta.'
    ,
    errorCause: 'grammar'
  },
  {
    id: 'gl-b2-4',
    level: 'B2',
    skillId: 'b2-complex-structures',
    kind: 'Habilidade & Buff / Debuff',
    title: 'Mecânica de Raid: Guardião do Arquivo',
    contextBanner: 'RAID BOSS · THE ARCHIVIST WARDEN',
    gameText: 'Phase 3 — Mirror Sigils:\n• Triggered whenever three glyphs align, the Warden casts Arcane Reflection, thereby redirecting 100% of ranged spells back at the party.\n• Equipped with a silencing aura, the summoned clones drain mana over time, whereas melee strikes merely stagger them briefly without interrupting the ritual.',
    glossary: [
      { term: 'thereby', pt: 'com isso / desse modo' },
      { term: 'stagger', pt: 'atordoar brevemente' }
    ],
    question: 'O que acontece quando três glifos se alinham e qual é o limite dos ataques corpo a corpo contra os clones?',
    options: [
      'Os ataques à distância passam a causar o dobro de dano e golpes corpo a corpo cancelam o ritual',
      'Os clones regeneram a mana do grupo quando atacados à distância',
      'O chefe reflete 100% das magias à distância de volta ao grupo, e golpes corpo a corpo só atordoam brevemente os clones sem interromper o ritual',
      'Os glifos removem automaticamente a aura silenciadora dos clones'
    ],
    correctIndex: 2,
    explanation: '"Triggered whenever..." + "thereby redirecting 100%" define o reflexo total; "whereas melee strikes merely stagger... without interrupting" mostra que golpes corpo a corpo não cancelam o ritual.',
    errorCause: 'grammar'
  },
  {
    id: 'gl-b2-5',
    level: 'B2',
    skillId: 'b2-idioms',
    kind: 'Diálogo de NPC',
    title: 'Acordo Arriscado no Mercado Subterrâneo',
    contextBanner: 'DIÁLOGO COM CONSEQUÊNCIA · SETOR NEON',
    gameText: 'BROKER KANE: "Look, I\'ll take your word for it that the firmware is clean, so I won\'t pull the plug on our deal tonight. Still, if your crew tries to cut corners and this heist blows up in our faces, you\'re on your own."',
    glossary: [
      { term: 'pull the plug', pt: 'cancelar / encerrar abruptamente' },
      { term: 'blow up in our faces', pt: 'dar totalmente errado / sair pela culatra' }
    ],
    question: 'Qual é a posição do corretor Kane sobre o acordo desta noite?',
    options: [
      'Ele vai confiar na sua palavra e manter o acordo ativo, mas abandonará sua equipe se um atalho fizer o plano dar errado',
      'Ele cancelou o acordo imediatamente por desconfiar do firmware',
      'Ele garantiu que vai proteger sua equipe mesmo se o roubo fracassar',
      'Ele exigiu que a equipe corte caminhos para terminar mais rápido'
    ],
    correctIndex: 0,
    explanation: '"Take your word for it" = confiar na palavra; "won\'t pull the plug" = não vai cancelar; "blows up in our faces, you\'re on your own" = se der errado, você fica por conta própria.',
    errorCause: 'idiom'
  },

  // ===================== C1 (5) =====================
  {
    id: 'gl-c1-1',
    level: 'C1',
    skillId: 'c1-subtext',
    kind: 'Diálogo de NPC',
    title: 'Conselho da Coroa (Subtexto Político)',
    contextBanner: 'RPG NARRATIVO · SALÃO DO CONSELHO',
    gameText: 'LORD ALDRIC: "A bold proposal, Commander — truly. Had the northern garrison held the pass last winter, I might have found your assurances rather more compelling. As it stands, however, perhaps our coin is better spent elsewhere."',
    glossary: [
      { term: 'compelling', pt: 'convincente' },
      { term: 'As it stands', pt: 'do jeito que as coisas estão' }
    ],
    question: 'Por trás da cortesia formal, o que Lord Aldric está realmente comunicando?',
    options: [
      'Ele está elogiando a proposta e vai aprovar financiamento imediato',
      'Ele está recusando financiamento e usando a derrota do inverno passado para desacreditar o Comandante com ironia educada',
      'Ele quer enviar mais moedas para a guarnição do norte'
    ],
    correctIndex: 1,
    explanation: '"Had the garrison held... I might have found... compelling" + "coin is better spent elsewhere" = recusa polida carregada de crítica.'
    ,
    errorCause: 'interpretation'
  },
  {
    id: 'gl-c1-2',
    level: 'C1',
    skillId: 'c1-inversions',
    kind: 'Patch Notes & Regras',
    title: 'Regra de Contrato Arcano (Inversões Formais)',
    contextBanner: 'CODEX · PACT OF THE OBSIDIAN BELL',
    gameText: 'Pact Terms:\n• Should the bearer break silence inside the sanctum, all blessings shall be revoked at once.\n• Not only does the bell amplify hexes, but it also draws relentless wraiths whenever mana is depleted.\n• Rarely have initiates survived wearing it past the third chamber.',
    glossary: [
      { term: 'revoked at once', pt: 'revogadas imediatamente' },
      { term: 'relentless', pt: 'implacáveis / incansáveis' }
    ],
    question: 'O que acontece se o portador quebrar o silêncio no santuário e ficar sem mana?',
    options: [
      'Ele ganha novas bênçãos e afasta os espectros',
      'Todas as bênçãos são revogadas na hora e a falta de mana atrai espectros implacáveis',
      'A regra faz apenas uma pergunta retórica sem efeito prático'
    ],
    correctIndex: 1,
    explanation: '"Should the bearer break..." = If the bearer breaks; "Not only does... but also..." acumula benefício e risco severo.'
    ,
    errorCause: 'grammar'
  },
  {
    id: 'gl-c1-3',
    level: 'C1',
    skillId: 'c1-register',
    kind: 'Crafting & Inventário',
    title: 'Relatório de Incidente em Estação Orbital',
    contextBanner: 'TERMINAL LOG · SECTOR 9',
    gameText: 'LOG #409: "Management glossed over the coolant hairline crack to hit the launch window. Turns out cutting corners backfired spectacularly — the override jammed, backup power is knackered, and we are past the point of no return."',
    glossary: [
      { term: 'glossed over', pt: 'passou por cima / minimizou' },
      { term: 'cutting corners', pt: 'cortar caminho / fazer nas coxas' },
      { term: 'knackered', pt: 'acabado / pifado (UK)' }
    ],
    question: 'Segundo o registro do terminal, qual foi a origem da falha e qual é a gravidade atual?',
    options: [
      'A gerência resolveu a rachadura antes do lançamento e a energia reserva está perfeita',
      'A gerência minimizou uma rachadura para cumprir o prazo; o atalho saiu pela culatra, a energia reserva falhou e não há mais volta',
      'Foi apenas um alarme falso de teste de rotina'
    ],
    correctIndex: 1,
    explanation: '"Glossed over" + "cutting corners backfired" + "knackered" + "point of no return" compõem o diagnóstico completo.'
    ,
    errorCause: 'idiom'
  },
  {
    id: 'gl-c1-4',
    level: 'C1',
    skillId: 'c1-implicit-meaning',
    kind: 'Diálogo de NPC',
    title: 'Tratado das Rotas Orientais (Diplomacia C1)',
    contextBanner: 'DIÁLOGO COM CONSEQUÊNCIA · GUILDA DOS MERCADORES',
    gameText: 'GUILDMASTER SERA: "By signing the Eastern Charter, your province keeps its banners flying and spares its farmers a winter levy. Naturally, our ships would oversee port tariffs — a purely administrative burden you hardly need on your plate right now."',
    glossary: [
      { term: 'levy', pt: 'tributo / imposto extraordinário' },
      { term: 'on your plate', pt: 'como responsabilidade adicional' }
    ],
    question: 'Lendo nas entrelinhas, o que a Guildmaster realmente ganha caso você assine o tratado?',
    options: [
      'Apenas trabalho burocrático sem nenhum ganho financeiro ou político',
      'O compromisso de entregar os navios da guilda para a província',
      'A eliminação permanente de todas as tarifas portuárias da região',
      'O controle financeiro real das tarifas do porto, disfarçado de favor administrativo enquanto a província mantém apenas símbolos'
    ],
    correctIndex: 3,
    explanation: 'Enquanto oferece manter bandeiras ("keeps its banners flying") e aliviar um imposto temporário, ela toma controle das tarifas portuárias minimizando o fato como "purely administrative burden".',
    errorCause: 'interpretation'
  },
  {
    id: 'gl-c1-5',
    level: 'C1',
    skillId: 'c1-technical-academic',
    kind: 'Patch Notes & Regras',
    title: 'Patch Diff v4.2 — Motor de Combate & Escalonamento',
    contextBanner: 'PATCH DIFF · ENGINE & BALANCE v4.2',
    gameText: 'Combat Diff (v4.1 -> v4.2):\n- Old: Bleed ticks scaled multiplicatively with critical damage; armor penetration uncapped.\n+ New: Bleed ticks now scale additively and no longer inherit critical multipliers; armor penetration is capped at 60%, with diminishing returns on consecutive crowd-control effects within 12 seconds.',
    glossary: [
      { term: 'capped at', pt: 'limitado ao teto de' },
      { term: 'diminishing returns', pt: 'retornos decrescentes (efeito cada vez menor)' }
    ],
    question: 'De acordo com o diff do patch v4.2, qual mudança impacta builds focadas em sangramento crítico e controle de grupo repetido?',
    options: [
      'Sangramento passou a escalar de forma multiplicativa com dano crítico e penetração de armadura deixou de ter teto',
      'Efeitos consecutivos de controle de grupo dentro de 12 segundos agora duram o dobro',
      'Sangramento não herda mais multiplicadores críticos, a penetração de armadura tem teto de 60% e controles repetidos em 12s perdem eficiência progressivamente',
      'Apenas habilidades de cura foram alteradas nesta versão'
    ],
    correctIndex: 2,
    explanation: '"No longer inherit critical multipliers" remove o crítico no sangramento; "capped at 60%" fixa o teto; "diminishing returns within 12 seconds" reduz o impacto de CC consecutivo.',
    errorCause: 'vocabulary'
  }
];

export const GAME_LAB_SCENARIOS: GameLabScenario[] = [
  ...GAME_LAB_BASE_SCENARIOS,
  ...GAME_LAB_EXTRA_SCENARIOS
];
