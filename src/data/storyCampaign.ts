import type { CefrLevel } from '../types';

export interface StoryChapter {
  id: string;
  chapterNum: number;
  month: number;
  level: CefrLevel;
  title: string;
  recapFromPrev?: string;
  introVocab: { term: string; pt: string }[];
  paragraphs: string[];
  choicePrompt?: string;
  choices?: { id: string; label: string; outcomeNote: string }[];
  questions: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  summaryPt: string;
}

// =============================================================================
// HISTÓRIA CONTÍNUA DO ANO — "THE SHATTERED MERIDIAN" (12 CAPÍTULOS A1 → C1)
// Narrativa original de expedição, mistério e tecnologia, 1 capítulo por mês de 2027
// =============================================================================
export const STORY_CAMPAIGN: StoryChapter[] = [
  {
    id: 'story-ch01',
    chapterNum: 1,
    month: 1,
    level: 'A1',
    title: 'Chapter 1: The Brass Compass',
    introVocab: [
      { term: 'harbor', pt: 'porto' },
      { term: 'brass', pt: 'latão' },
      { term: 'needle', pt: 'agulha (de bússola)' },
      { term: 'never points', pt: 'nunca aponta' }
    ],
    paragraphs: [
      'My name is Clara, and I repair old instruments near the harbor. Every morning I open the shop at seven and clean the workbench.',
      'Today an old sailor visits my shop. He carries a heavy leather bag and puts a brass compass on the counter. "This compass is broken," he says. "Its needle never points north."',
      'I look closely at the glass. The needle moves slowly and points straight toward the empty sea in the east. Underneath the case, small letters say: Meridian Zero — Do not open before dusk.'
    ],
    choicePrompt: 'Escolha narrativa opcional para o diário de Clara:',
    choices: [
      { id: 'inspect-now', label: 'Examinar o mecanismo imediatamente sob a lupa', outcomeNote: 'Clara nota marcas recentes na trava — alguém tentou abrir a bússola há poucos dias.' },
      { id: 'wait-dusk', label: 'Respeitar o aviso e aguardar o entardecer', outcomeNote: 'Ao pôr do sol, a agulha brilha levemente e destrava um compartimento oculto.' }
    ],
    questions: [
      {
        prompt: 'Qual é o problema relatado pelo marinheiro sobre a bússola?',
        options: ['O vidro está quebrado em pedaços', 'A agulha nunca aponta para o norte', 'A bússola não tem agulha'],
        correctIndex: 1,
        explanation: '"Its needle never points north" — ela aponta direto para o mar a leste.'
      },
      {
        prompt: 'O que diz a inscrição sob a caixa?',
        options: ['Abrir ao meio-dia', 'Meridian Zero — Não abrir antes do anoitecer', 'Devolver ao porto'],
        correctIndex: 1,
        explanation: '"Do not open before dusk" = não abrir antes do entardecer/anoitecer.'
      }
    ],
    summaryPt: 'Clara recebe uma bússola de latão cuja agulha aponta para o leste com o aviso "Meridian Zero — Não abrir antes do entardecer".'
  },
  {
    id: 'story-ch02',
    chapterNum: 2,
    month: 2,
    level: 'A2',
    title: 'Chapter 2: Footprints at Low Tide',
    recapFromPrev: 'No Cap. 1, Clara descobriu que a bússola Meridian Zero aponta para o leste.',
    introVocab: [
      { term: 'low tide', pt: 'maré baixa' },
      { term: 'left behind', pt: 'deixou para trás' },
      { term: 'pier', pt: 'cais / píer' },
      { term: 'warning', pt: 'aviso' }
    ],
    paragraphs: [
      'The next morning, the sailor did not come back for his compass. I walked down to the old stone pier at low tide to look for him, because he left his notebook behind on my chair.',
      'Near the wooden dock, a fisherman told me the sailor bought a small engine and sailed east before sunrise. "He seemed nervous," the fisherman said. "He didn\'t even wait for calm weather."',
      'Inside the notebook I found a sketch of an island that does not appear on any harbor map. Beside the drawing, one line read: "Bring someone who understands old code."'
    ],
    choicePrompt: 'Quem Clara decide chamar para a expedição?',
    choices: [
      { id: 'call-tomas', label: 'Chamar Tomás, engenheiro de rádio do farol', outcomeNote: 'Tomás aceita na hora: ele captou sinais repetitivos vindos do leste toda semana.' },
      { id: 'check-archives', label: 'Consultar primeiro os arquivos do porto sozinha', outcomeNote: 'Clara descobre que três barcos sumiram na mesma coordenada há vinte anos.' }
    ],
    questions: [
      {
        prompt: 'Por que Clara foi até o píer procurar o marinheiro?',
        options: ['Para vender a bússola', 'Porque ele deixou seu caderno na loja dela', 'Porque o barco dele afundou no porto'],
        correctIndex: 1,
        explanation: '"Because he left his notebook behind on my chair" explica o motivo.'
      },
      {
        prompt: 'O que havia dentro do caderno?',
        options: ['Uma lista de compras', 'Um desenho de uma ilha fora dos mapas e o recado sobre código antigo', 'Uma passagem de trem'],
        correctIndex: 1,
        explanation: 'Um esboço de ilha inexistente nos mapas e a nota "Bring someone who understands old code".'
      }
    ],
    summaryPt: 'O marinheiro partiu antes do amanhecer deixando um caderno com o desenho de uma ilha secreta e a pista sobre "código antigo".'
  },
  {
    id: 'story-ch03',
    chapterNum: 3,
    month: 3,
    level: 'A2',
    title: 'Chapter 3: The Mist Line',
    recapFromPrev: 'Clara encontrou o caderno do marinheiro e recrutou Tomás para investigar a ilha ao leste.',
    introVocab: [
      { term: 'mist', pt: 'névoa / bruma' },
      { term: 'until', pt: 'até (duração contínua)' },
      { term: 'few', pt: 'pouquíssimos / quase nenhum' },
      { term: 'steady', pt: 'firme / estável' }
    ],
    paragraphs: [
      'Tomas and I left port with enough fuel for four days, although few local captains agreed to rent us a sturdy boat. "Stay close to the buoy line until the wind shifts," the dockmaster warned us.',
      'By noon, a thick wall of mist covered the horizon. Normal instruments spun wildly; however, the brass compass stayed completely steady, pulling us straight through the fog.',
      'Suddenly, a low metallic hum echoed across the water. Rising out of the gray mist stood three rusted radio towers carved straight into black volcanic rock.'
    ],
    questions: [
      {
        prompt: 'Muitos capitães locais quiseram alugar um barco para Clara e Tomás?',
        options: ['Sim, quase todos ofereceram barcos', 'Não — pouquíssimos aceitaram ("few local captains")', 'Nenhum barco existia no porto'],
        correctIndex: 1,
        explanation: '"Few" (sem "a") indica escassez ("pouquíssimos / quase nenhum").'
      },
      {
        prompt: 'Como a bússola de latão reagiu na névoa em comparação aos instrumentos normais?',
        options: ['Girava sem controle', 'Permaneceu totalmente firme guiando através da névoa', 'Quebrou ao meio-dia'],
        correctIndex: 1,
        explanation: '"Normal instruments spun wildly; however, the brass compass stayed completely steady."'
      }
    ],
    summaryPt: 'Guiados pela bússola de latão através da névoa onde instrumentos comuns falham, Clara e Tomás chegam a uma ilha vulcânica com três torres de rádio.'
  },
  {
    id: 'story-ch04',
    chapterNum: 4,
    month: 4,
    level: 'B1',
    title: 'Chapter 4: Rules of the Relay Station',
    recapFromPrev: 'Eles desembarcaram na ilha vulcânica diante de três torres de rádio enferrujadas.',
    introVocab: [
      { term: 'hatch', pt: 'escotilha' },
      { term: 'must not', pt: 'não pode (proibido)' },
      { term: "don't have to", pt: 'não precisa (opcional)' },
      { term: 'backup generator', pt: 'gerador reserva' }
    ],
    paragraphs: [
      'Inside the concrete bunker beneath the central tower, a yellow plaque hung beside a heavy steel hatch. It read: "You don\'t have to reset all three relays to boot the terminal, but you must not cut auxiliary power while the archive is syncing."',
      'Tomas dusted off a monochrome keyboard and tapped a diagnostic command. Green text flickered across the glass screen: "LAST LOGIN: 14 HOURS AGO. USER: MARCO_V."',
      '"Marco is the sailor!" I whispered. "He must be somewhere deeper in the tunnels — and judging by the warm coffee mug on the desk, he hasn\'t been gone long."'
    ],
    questions: [
      {
        prompt: 'Pela placa amarela, o que é PROIBIDO fazer na estação?',
        options: ['Reiniciar apenas um relé', 'Cortar a energia auxiliar enquanto o arquivo sincroniza', 'Ligar o terminal'],
        correctIndex: 1,
        explanation: '"Must not cut auxiliary power while the archive is syncing" é proibição estrita; resetar os três relés é opcional.'
      },
      {
        prompt: 'Por que Clara deduz que Marco saiu dali há pouco tempo?',
        options: ['Ele deixou a porta trancada por fora', 'Havia login de 14 horas atrás e uma caneca de café ainda morna', 'Ela ouviu a voz dele no rádio'],
        correctIndex: 1,
        explanation: '"Judging by the warm coffee mug on the desk, he hasn\'t been gone long."'
      }
    ],
    summaryPt: 'No bunker, descobrem as regras da estação e sinais recentes de que Marco, o marinheiro, passou ali há poucas horas.'
  },
  {
    id: 'story-ch05',
    chapterNum: 5,
    month: 5,
    level: 'B1',
    title: 'Chapter 5: Unless the Tide Turns',
    recapFromPrev: 'O terminal confirmou que Marco esteve no bunker poucas horas antes.',
    introVocab: [
      { term: 'unless', pt: 'a menos que / se não' },
      { term: 'flooded', pt: 'inundado' },
      { term: 'sealed', pt: 'selado / vedado' },
      { term: 'even if', pt: 'mesmo que' }
    ],
    paragraphs: [
      'The corridor split into a dry maintenance shaft and a lower vault tunnel. According to the wall schematic, the lower tunnel automatically seals unless the coastal pump stays above 40% pressure.',
      '"Even if we jam the door open, seawater will flood the lower level once high tide hits," Tomas warned, pointing to the falling pressure gauge.',
      'Just then, a steady tapping rhythm echoed through the ventilation pipe above us — three short knocks, three long, three short. Someone was signaling from inside the vault.'
    ],
    questions: [
      {
        prompt: 'Quando o túnel inferior se fecha automaticamente?',
        options: ['Quando a pressão da bomba fica acima de 40%', 'Se a pressão da bomba NÃO ficar acima de 40% ("unless")', 'Apenas na maré baixa'],
        correctIndex: 1,
        explanation: '"Seals unless the pump stays above 40%" = sela automaticamente se a pressão cair abaixo de 40%.'
      },
      {
        prompt: 'O que eles ouvem pelo duto de ventilação?',
        options: ['Água vazando', 'Um sinal em código Morse (SOS: 3 curtas, 3 longas, 3 curtas)', 'Um motor de barco'],
        correctIndex: 1,
        explanation: 'Três batidas curtas, três longas e três curtas — sinal clássico de pedido de socorro vindo do cofre.'
      }
    ],
    summaryPt: 'A pressão da bomba está caindo antes da maré alta, e um sinal de SOS ecoa de dentro do cofre inferior.'
  },
  {
    id: 'story-ch06',
    chapterNum: 6,
    month: 6,
    level: 'B1',
    title: 'Chapter 6: Voices Behind Steel',
    recapFromPrev: 'Um sinal de SOS veio do cofre prestes a ser isolado pela maré.',
    introVocab: [
      { term: 'figure out', pt: 'decifrar / descobrir como resolver' },
      { term: 'turn out', pt: 'acabar se revelando' },
      { term: 'override', pt: 'substituição manual / destravamento' },
      { term: 'end up', pt: 'acabar (fazendo algo)' }
    ],
    paragraphs: [
      'It took twenty tense minutes to figure out the pump override, and Tomas ended up rerouting power straight from the radio tower. When the heavy vault door finally ground open, Marco stepped out clutching a sealed glass cylinder.',
      'It turned out Marco was not just a retired sailor; he had worked as the station\'s archivist thirty years ago. "I came back to retrieve the meridian calibration core before the consortium buys the island," he explained.',
      '"Wait — what consortium?" I asked. Outside, the distant throb of a large diesel vessel cut through the fog. We were no longer alone.'
    ],
    questions: [
      {
        prompt: 'O que se revelou sobre o passado de Marco?',
        options: ['Ele nunca tinha visitado a ilha', 'Ele trabalhou como arquivista da estação trinta anos atrás', 'Ele faz parte do consórcio'],
        correctIndex: 1,
        explanation: '"It turned out Marco ... had worked as the station\'s archivist thirty years ago."'
      },
      {
        prompt: 'Qual nova ameaça surge no fim do capítulo?',
        options: ['A bússola quebrou', 'Um grande navio a diesel se aproxima na névoa', 'O gerador explodiu'],
        correctIndex: 1,
        explanation: '"The distant throb of a large diesel vessel cut through the fog. We were no longer alone."'
      }
    ],
    summaryPt: 'Resgatado do cofre com o núcleo de calibração, Marco revela ter sido o arquivista da estação — justamente quando um navio desconhecido chega à ilha.'
  },
  {
    id: 'story-ch07',
    chapterNum: 7,
    month: 7,
    level: 'B2',
    title: 'Chapter 7: Telemetry in the Dark',
    recapFromPrev: 'Marco recuperou o núcleo de calibração, mas um navio de um consórcio se aproxima na névoa.',
    introVocab: [
      { term: 'threshold', pt: 'limiar / patamar mínimo' },
      { term: 'reduced by', pt: 'reduzido em (variação)' },
      { term: 'whereas', pt: 'enquanto / ao passo que' },
      { term: 'stealth', pt: 'furtividade / sigilo' }
    ],
    paragraphs: [
      'We killed the bunker lights and watched the harbor radar. The incoming vessel carried at least twelve crew members, whereas our dinghy held only three and barely outran heavy swells.',
      '"If we cut the tower beacon, their triangulation accuracy drops by 70%," Tomas whispered. "They won\'t pinpoint the bunker entrance unless they deploy thermal drones."',
      'Marco shook his head. "Shutting down the beacon permanently erases the magnetic log. Instead, we reroute the signal to Tower Three — giving them a false trail while we reach the northern cove."'
    ],
    choicePrompt: 'Qual tática o grupo executa?',
    choices: [
      { id: 'decoy-tower', label: 'Desviar o sinal para a Torre Três como isca', outcomeNote: 'A equipe do navio sobe a encosta sul, liberando a passagem para a enseada norte.' },
      { id: 'silent-dark', label: 'Manter silêncio total de rádio e sair a remo', outcomeNote: 'Sem sinal algum, o barco evita drones mas perde os logs magnéticos da ilha.' }
    ],
    questions: [
      {
        prompt: 'Por que Marco discorda de desligar o farol permanentemente?',
        options: ['Porque gasta mais combustível', 'Porque apagaria definitivamente o registro magnético', 'Porque o rádio já está quebrado'],
        correctIndex: 1,
        explanation: '"Shutting down the beacon permanently erases the magnetic log."'
      },
      {
        prompt: 'O que acontece com a triangulação do navio se o sinal cair?',
        options: ['Cai para 70%', 'Cai em 70% (perde 70% da precisão)', 'Aumenta em 70%'],
        correctIndex: 1,
        explanation: '"Drops by 70%" indica redução de 70% na precisão.'
      }
    ],
    summaryPt: 'Para escapar da tripulação do consórcio sem apagar os registros magnéticos, o grupo cria um sinal-isca na Torre Três.'
  },
  {
    id: 'story-ch08',
    chapterNum: 8,
    month: 8,
    level: 'B2',
    title: 'Chapter 8: The Uncharted Ledger',
    recapFromPrev: 'Usando um sinal-isca na Torre Três, o trio fugiu pela enseada norte com o cilindro.',
    introVocab: [
      { term: 'salvage', pt: 'resgatar / recuperar de destroços' },
      { term: 'outdated', pt: 'desatualizado' },
      { term: 'overhaul', pt: 'reformulação completa' },
      { term: 'the latter', pt: 'o último citado' }
    ],
    paragraphs: [
      'Back aboard our boat, Marco unlocked the glass cylinder. Inside lay two artifacts: a copper punch-tape spool and a handwritten ledger. The former stored raw geomagnetic readings from 1984; the latter revealed why the station had been abandoned overnight.',
      'According to the ledger, the island did not merely distort compasses — it amplified faint undersea seismic waves days before earthquakes struck the mainland. Rather than publishing an open warning network, private investors had lobbied to privatize the forecasts.',
      '"We can\'t keep this hidden," Tomas said, scanning the soggy pages. "If we digitize the calibration formulas, any coastal observatory can reproduce the detector without relying on a single island."'
    ],
    questions: [
      {
        prompt: 'O que "the latter" se refere no primeiro parágrafo?',
        options: ['À fita perfurada de cobre', 'Ao livro-razão manuscrito que explicava o abandono da estação', 'Ao barco de Clara'],
        correctIndex: 1,
        explanation: 'Entre a fita (former) e o livro-razão (latter), "the latter" sempre retoma o último citado.'
      },
      {
        prompt: 'O que a estação realmente conseguia fazer segundo o livro-razão?',
        options: ['Gerar tempestades artificiais', 'Amplificar ondas sísmicas submarinas dias antes de terremotos atingirem o continente', 'Criar ouro vulcânico'],
        correctIndex: 1,
        explanation: '"It amplified faint undersea seismic waves days before earthquakes struck the mainland."'
      }
    ],
    summaryPt: 'O cilindro revela que a estação era um detector precoce de terremotos submarinos mantido em segredo por interesses privados.'
  },
  {
    id: 'story-ch09',
    chapterNum: 9,
    month: 9,
    level: 'B2',
    title: 'Chapter 9: Static on Channel Nine',
    recapFromPrev: 'Eles decidiram digitalizar as fórmulas sísmicas para publicar abertamente a todos os observatórios.',
    introVocab: [
      { term: "must've", pt: 'deve ter (dedução no passado)' },
      { term: 'cut me some slack', pt: 'pegue leve comigo' },
      { term: 'wing it', pt: 'improvisar na hora' },
      { term: 'beats me', pt: 'não faço ideia' }
    ],
    paragraphs: [
      'A harsh voice crackled over marine Channel Nine: "Vessel Meridian, heave to. You must\'ve realized by now that salvaging private property carries steep penalties."',
      '"Beats me how they got our radio frequency," Tomas muttered, hunched over his laptop. "Cut me some slack — I\'m still transcribing the last table! Give me ninety seconds before you cut the engine."',
      '"No chance we outrun them in open water," I replied, staring at the rocky shoals ahead. "Hold tight — we\'re gonna have to wing it through the reef channel where their hull can\'t follow."'
    ],
    questions: [
      {
        prompt: 'Qual é o plano improvisado de Clara para escapar do navio maior?',
        options: ['Desligar o motor e se render', 'Atravessar o canal de recifes onde o casco do navio maior não consegue passar', 'Acelerar em mar aberto'],
        correctIndex: 1,
        explanation: '"We\'re gonna have to wing it through the reef channel where their hull can\'t follow."'
      },
      {
        prompt: 'O que Tomás quer dizer com "Beats me how they got our frequency"?',
        options: ['Ele sabe exatamente como conseguiram', 'Ele não faz a mínima ideia de como conseguiram a frequência', 'O rádio quebrou fisicamente'],
        correctIndex: 1,
        explanation: '"Beats me" é expressão idiomática frequente em legendas para "não faço ideia".'
      }
    ],
    summaryPt: 'Interceptados pelo rádio, Clara navega pelo canal de recifes rasos enquanto Tomás termina de transcrever as tabelas.'
  },
  {
    id: 'story-ch10',
    chapterNum: 10,
    month: 10,
    level: 'B2',
    title: 'Chapter 10: Public Mirror',
    recapFromPrev: 'Eles escaparam pelos recifes e alcançaram o continente com as tabelas transcritas.',
    introVocab: [
      { term: 'not only did', pt: 'não só (inversão enfática)' },
      { term: 'allegedly', pt: 'supostamente / segundo alegações' },
      { term: 'at stake', pt: 'em jogo / em risco' },
      { term: 'backfire', pt: 'sair pela culatra' }
    ],
    paragraphs: [
      'Before dawn, we uploaded the entire dataset, schematics, and open-source parser to four university repositories simultaneously. With coastal safety at stake, hiding the archive on a single server could easily backfire.',
      'Not only did the university seismology lab verify Marco\'s 1984 measurements within hours, but independent researchers also flagged a fresh tremor pattern forming along the southern trench.',
      'By noon, the consortium issued a polite statement claiming the island had allegedly been acquired for "ecological preservation" — yet nobody in the newsroom took the phrasing at face value.'
    ],
    questions: [
      {
        prompt: 'Por que eles publicaram os dados em quatro repositórios universitários ao mesmo tempo?',
        options: ['Por erro de upload', 'Porque depender de um único servidor poderia sair pela culatra com a segurança costeira em jogo', 'Para vender os dados mais caro'],
        correctIndex: 1,
        explanation: '"With coastal safety at stake, hiding the archive on a single server could easily backfire."'
      },
      {
        prompt: 'A imprensa acreditou literalmente na nota do consórcio sobre "preservação ecológica"?',
        options: ['Sim, totalmente', 'Não — ninguém levou a declaração ao pé da letra ("took the phrasing at face value")', 'A nota não foi publicada'],
        correctIndex: 1,
        explanation: '"Yet nobody in the newsroom took the phrasing at face value" indica ceticismo editorial.'
      }
    ],
    summaryPt: 'Os dados são publicados em código aberto em 4 universidades, validados imediatamente e revelam um novo padrão sísmico real.'
  },
  {
    id: 'story-ch11',
    chapterNum: 11,
    month: 11,
    level: 'C1',
    title: 'Chapter 11: Reading Between the Warnings',
    recapFromPrev: 'Os pesquisadores detectaram um novo padrão sísmico na fossa sul graças aos dados abertos.',
    introVocab: [
      { term: 'undermine', pt: 'minar / enfraquecer' },
      { term: 'gloss over', pt: 'passar por cima / disfarçar' },
      { term: 'compelling', pt: 'convincente / irrefutável' },
      { term: 'reckon', pt: 'achar / calcular (UK)' }
    ],
    paragraphs: [
      'At the emergency coastal hearing, a consortium consultant attempted to gloss over thirty years of suppression. "Calling our review process \'secretive\' is somewhat dramatic," he remarked smoothly, hoping to undermine the urgency of the open-source alert.',
      'Marco placed the original brass compass beside the microphone. "Had this station remained silent, the southern ferry terminals would have received zero advance notice," he said evenly. "I reckon the citizens deserve facts, not polished excuses."',
      'The data proved too compelling to dismiss. Within forty-eight hours, three harbor authorities adopted the open calibration protocol and shifted ferry routes away from the fault line — just six hours before a magnitude 6.1 tremor rolled beneath the bay without a single casualty.'
    ],
    questions: [
      {
        prompt: 'Qual estratégia retórica o consultor do consórcio tentou usar na audiência?',
        options: ['Pediu desculpas abertamente pelos 30 anos', 'Tentou minimizar a ocultação usando suavização irônica para enfraquecer a urgência do alerta', 'Confirmou que o alerta era urgente'],
        correctIndex: 1,
        explanation: '"Attempted to gloss over..." + "Calling our review process \'secretive\' is somewhat dramatic" + "undermine the urgency".'
      },
      {
        prompt: 'Qual foi o impacto prático da adoção do protocolo aberto?',
        options: ['Nenhuma autoridade adotou', 'Rotas de balsas foram desviadas seis horas antes de um tremor 6.1, evitando vítimas', 'O tremor não ocorreu'],
        correctIndex: 1,
        explanation: '"Shifted ferry routes ... just six hours before a magnitude 6.1 tremor ... without a single casualty."'
      }
    ],
    summaryPt: 'Apesar das tentativas do consultor de minimizar o caso, os dados abertos levam ao desvio preventivo das balsas horas antes de um tremor 6.1, sem vítimas.'
  },
  {
    id: 'story-ch12',
    chapterNum: 12,
    month: 12,
    level: 'C1',
    title: 'Chapter 12: New Bearings',
    recapFromPrev: 'O protocolo sísmico aberto evitou vítimas no tremor 6.1 e tornou-se padrão portuário.',
    introVocab: [
      { term: 'nothing short of', pt: 'nada menos que' },
      { term: 'in the long run', pt: 'no longo prazo' },
      { term: 'compound', pt: 'acumular / multiplicar efeito' },
      { term: 'heed', pt: 'dar ouvidos / prestar atenção' }
    ],
    paragraphs: [
      'Winter settled quietly over the harbor. My workshop still smelled of machine oil and salt air, yet my workbench now held open-source sensor kits alongside antique barometers.',
      'Marco dropped by on New Year\'s Eve with two mugs of hot tea. "Looking back at where that stubborn needle led us," he smiled, "what you and Tomas pulled off is nothing short of remarkable."',
      'I picked up the brass compass. Now that the relay calibration had been mirrored across twenty coastal stations, its needle no longer pulled east — it rested calmly on true north. Small, steady signals, it turned out, compound in the long run whenever someone chooses to heed them.'
    ],
    questions: [
      {
        prompt: 'O que simboliza a agulha da bússola finalmente apontar para o norte verdadeiro?',
        options: ['A bússola quebrou de vez', 'A anomalia foi compreendida e espelhada em 20 estações abertas, encerrando o ciclo do mistério', 'Marco levou a bússola embora'],
        correctIndex: 1,
        explanation: 'A missão de calibração aberta foi concluída e o instrumento voltou ao equilíbrio.'
      },
      {
        prompt: 'Qual a mensagem final expressa por "Small, steady signals compound in the long run"?',
        options: ['Sinais pequenos nunca fazem diferença', 'Pequenos avanços constantes se acumulam e geram grande impacto no longo prazo', 'É preciso estudar apenas um dia no ano'],
        correctIndex: 1,
        explanation: '"Compound in the long run" reflete exatamente a filosofia de constância de todo o ano de 2027.'
      }
    ],
    summaryPt: 'Fim da campanha! Os sensores abertos operam em 20 estações costeiras, a bússola volta ao norte e o ciclo 2027 fecha com autonomia plena.'
  }
];
