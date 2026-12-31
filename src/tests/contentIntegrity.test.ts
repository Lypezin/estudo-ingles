import { describe, expect, it } from 'vitest';
import { AUTONOMY_CHALLENGES } from '../data/autonomyChallenges';
import { WEEKS } from '../data/curriculum';
import {
  buildStructuredAssessment,
  EXERCISE_BANK,
  RESERVED_ASSESSMENT_BANK
} from '../data/exercises/bank';
import { DIAGNOSTIC_QUESTIONS } from '../data/exercises/diagnostic';
import { INTERACTIVE_EXERCISES } from '../data/exercises/interactiveLab';
import { GAME_LAB_SCENARIOS } from '../data/gameLab';
import { GRAMMAR_COMPARISONS } from '../data/grammarComparisons';
import { MEDIA_CATALOG, PLACEMENT_QUESTIONS } from '../data/immersionGuide';
import { getDeepLessonForWeek, HAND_AUTHORED_WEEK_NUMBERS } from '../data/lessons';
import { CONFUSABLE_CLUSTERS, POLYSEMY_ENTRIES, WORD_FAMILIES } from '../data/lexicalExplorer';
import { SUBTITLE_SCENES } from '../data/readerLibrary';
import { GRADED_READINGS } from '../data/readings';
import { CURATED_DECODED_SENTENCES, GAME_RADAR_DRILLS } from '../data/sentenceDecoder';
import { SKILL_BY_ID, SKILL_TREE } from '../data/skills';
import { buildStarterCards } from '../data/starterDecks';
import { STORY_CAMPAIGN } from '../data/storyCampaign';
import { TECH_DATA_TRACK } from '../data/techDataTrack';
import { EXPANDED_VOCAB_PACKS } from '../data/vocab/expandedPacks';

const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1']);

describe('Validador de Integridade dos Conteúdos Educacionais (Seção 33)', () => {
  it('não possui IDs duplicados em nenhum banco de dados', () => {
    const checkUnique = (ids: string[], label: string) => {
      const seen = new Set<string>();
      const dupes: string[] = [];
      for (const id of ids) {
        if (seen.has(id)) dupes.push(id);
        seen.add(id);
      }
      expect(dupes, `IDs duplicados em ${label}`).toEqual([]);
    };

    checkUnique(SKILL_TREE.map((s) => s.id), 'SKILL_TREE');
    checkUnique(EXERCISE_BANK.map((q) => q.id), 'EXERCISE_BANK');
    checkUnique(INTERACTIVE_EXERCISES.map((q) => q.id), 'INTERACTIVE_EXERCISES');
    checkUnique(RESERVED_ASSESSMENT_BANK.map((q) => q.id), 'RESERVED_ASSESSMENT_BANK');
    checkUnique(DIAGNOSTIC_QUESTIONS.map((q) => q.id), 'DIAGNOSTIC_QUESTIONS');
    checkUnique(GRADED_READINGS.map((r) => r.id), 'GRADED_READINGS');
    checkUnique(SUBTITLE_SCENES.map((s) => s.id), 'SUBTITLE_SCENES');
    checkUnique(GAME_LAB_SCENARIOS.map((g) => g.id), 'GAME_LAB_SCENARIOS');
    checkUnique(GRAMMAR_COMPARISONS.map((c) => c.id), 'GRAMMAR_COMPARISONS');
    checkUnique(CURATED_DECODED_SENTENCES.map((s) => s.id), 'CURATED_DECODED_SENTENCES');
    checkUnique(GAME_RADAR_DRILLS.map((r) => r.id), 'GAME_RADAR_DRILLS');
    checkUnique(TECH_DATA_TRACK.map((t) => t.id), 'TECH_DATA_TRACK');
    checkUnique(STORY_CAMPAIGN.map((c) => c.id), 'STORY_CAMPAIGN');
    checkUnique(AUTONOMY_CHALLENGES.map((a) => a.id), 'AUTONOMY_CHALLENGES');
    checkUnique(WORD_FAMILIES.map((f) => f.id), 'WORD_FAMILIES');
    checkUnique(CONFUSABLE_CLUSTERS.map((c) => c.id), 'CONFUSABLE_CLUSTERS');
    checkUnique(POLYSEMY_ENTRIES.map((p) => p.word), 'POLYSEMY_ENTRIES');

    const allCards = [
      ...buildStarterCards(),
      ...EXPANDED_VOCAB_PACKS.flatMap((p) => p.cards)
    ];
    checkUnique(allCards.map((c) => c.id), 'ALL_VOCAB_CARDS');
  });

  it('não possui referências quebradas de skillId nem pré-requisitos inexistentes', () => {
    expect(SKILL_TREE.length).toBeGreaterThanOrEqual(45);
    for (const sk of SKILL_TREE) {
      expect(VALID_LEVELS.has(sk.level), `Nível inválido em skill ${sk.id}`).toBe(true);
      for (const pre of sk.prerequisites) {
        expect(SKILL_BY_ID[pre], `Pré-requisito quebrado "${pre}" em "${sk.id}"`).toBeDefined();
      }
    }
    for (const q of EXERCISE_BANK) {
      expect(SKILL_BY_ID[q.skillId], `skillId quebrado "${q.skillId}" em questão "${q.id}"`).toBeDefined();
    }
    for (const g of GAME_LAB_SCENARIOS) {
      expect(SKILL_BY_ID[g.skillId], `skillId quebrado "${g.skillId}" em cenário "${g.id}"`).toBeDefined();
    }
    for (const c of GRAMMAR_COMPARISONS) {
      expect(SKILL_BY_ID[c.skillId], `skillId quebrado "${c.skillId}" em comparação "${c.id}"`).toBeDefined();
    }
    for (const d of CURATED_DECODED_SENTENCES) {
      expect(SKILL_BY_ID[d.skillId], `skillId quebrado "${d.skillId}" em decodificador "${d.id}"`).toBeDefined();
    }
    for (const r of GAME_RADAR_DRILLS) {
      expect(SKILL_BY_ID[r.skillId], `skillId quebrado "${r.skillId}" em radar "${r.id}"`).toBeDefined();
    }
    for (const t of TECH_DATA_TRACK) {
      expect(SKILL_BY_ID[t.skillId], `skillId quebrado "${t.skillId}" em tech "${t.id}"`).toBeDefined();
    }
    expect(STORY_CAMPAIGN.length).toBe(12);
    expect(AUTONOMY_CHALLENGES.length).toBe(12);
    expect(POLYSEMY_ENTRIES.find((p) => p.word === 'run')?.senses.length).toBeGreaterThanOrEqual(5);
  });

  it('valida todas as questões: gabarito válido, explicação preenchida e zero alternativas duplicadas', () => {
    for (const q of EXERCISE_BANK) {
      expect(VALID_LEVELS.has(q.level)).toBe(true);
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.explanation.trim().length).toBeGreaterThan(8);
      const normOpts = q.options.map((o) => o.trim().toLowerCase());
      expect(new Set(normOpts).size, `Alternativas duplicadas em ${q.id}`).toBe(normOpts.length);
    }
  });

  it('garante que o Diagnóstico de 30 questões tem distribuição equilibrada de respostas (nunca todas no mesmo índice)', () => {
    expect(DIAGNOSTIC_QUESTIONS.length).toBe(30);
    const counts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
    for (const q of DIAGNOSTIC_QUESTIONS) {
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      counts[q.correctIndex] = (counts[q.correctIndex] || 0) + 1;
    }
    for (const idx of [0, 1, 2, 3]) {
      expect(counts[idx], `Índice ${idx} sub-representado no diagnóstico`).toBeGreaterThanOrEqual(4);
      expect(counts[idx], `Índice ${idx} previsível demais no diagnóstico`).toBeLessThanOrEqual(12);
    }
  });

  it('garante aulas aprofundadas 100% artesanais (53/53) e exercícios para todas as semanas (0..52)', () => {
    expect(HAND_AUTHORED_WEEK_NUMBERS.length).toBe(53);
    expect(GRAMMAR_COMPARISONS.length).toBeGreaterThanOrEqual(17);
    expect(GRAMMAR_COMPARISONS.some((c) => c.id === 'cmp-raise-rise')).toBe(true);
    expect(GRAMMAR_COMPARISONS.some((c) => c.id === 'cmp-affect-effect')).toBe(true);

    // Garante os 6 formatos reais de exercícios interativos multi-formato com skillIds válidos
    const kinds = new Set(INTERACTIVE_EXERCISES.map((x) => x.kind));
    expect(kinds.size).toBe(6);
    for (const ix of INTERACTIVE_EXERCISES) {
      expect(SKILL_BY_ID[ix.skillId], `skillId quebrado em ${ix.id}`).toBeDefined();
      expect(ix.explanation.trim().length).toBeGreaterThan(10);
    }

    for (let w = 0; w <= 52; w++) {
      expect(WEEKS[w], `Semana ${w} ausente`).toBeDefined();
      const lesson = getDeepLessonForWeek(w);
      expect(lesson.explanationPt.trim().length).toBeGreaterThan(20);
      expect(lesson.examples.game[0].length).toBeGreaterThan(5);
      expect(lesson.examples.movie[0].length).toBeGreaterThan(5);
      expect(lesson.examples.tech[0].length).toBeGreaterThan(5);
      const weekExercises = EXERCISE_BANK.filter((q) => q.week === w);
      expect(weekExercises.length, `Semana ${w} sem exercícios`).toBeGreaterThanOrEqual(2);
    }
  });

  it('garante cobertura completa nas 48 habilidades (>= 4 exercícios cada), 25 cenários de jogos e 270+ cartões', () => {
    expect(EXERCISE_BANK.length).toBeGreaterThanOrEqual(350);
    expect(GAME_LAB_SCENARIOS.length).toBeGreaterThanOrEqual(25);
    expect(SUBTITLE_SCENES.length).toBeGreaterThanOrEqual(34);
    expect(EXPANDED_VOCAB_PACKS.length).toBeGreaterThanOrEqual(7);

    const allCards = [
      ...buildStarterCards(),
      ...EXPANDED_VOCAB_PACKS.flatMap((p) => p.cards)
    ];
    expect(allCards.length).toBeGreaterThanOrEqual(270);

    // Garante zero termos duplicados entre starter decks e pacotes extras
    const seenTerms = new Set<string>();
    const dupTerms: string[] = [];
    for (const c of allCards) {
      const key = c.term.trim().toLowerCase();
      if (seenTerms.has(key)) dupTerms.push(c.term);
      seenTerms.add(key);
    }
    expect(dupTerms, `Termos duplicados no vocabulário: ${dupTerms.join(', ')}`).toEqual([]);

    // Garante cobertura de mídia em todos os 5 níveis x 4 formatos e distribuição balanceada em PLACEMENT_QUESTIONS
    for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1'] as const) {
      for (const kind of ['Filme', 'Série', 'Jogo', 'YouTube & Leitura'] as const) {
        expect(
          MEDIA_CATALOG.some((m) => m.level === lv && m.kind === kind),
          `Catálogo sem item de ${kind} para nível ${lv}`
        ).toBe(true);
      }
    }
    expect(new Set(PLACEMENT_QUESTIONS.map((q) => q.a)).size).toBeGreaterThanOrEqual(3);

    const bySkill = new Map<string, number>();
    for (const q of EXERCISE_BANK) {
      bySkill.set(q.skillId, (bySkill.get(q.skillId) || 0) + 1);
    }
    for (const sk of SKILL_TREE) {
      const count = bySkill.get(sk.id) || 0;
      expect(count, `Habilidade "${sk.id}" com poucos exercícios (${count})`).toBeGreaterThanOrEqual(4);
    }
  });

  it('garante que todos os 36 textos graduados possuem perguntas de compreensão e avaliações mensais/trimestrais cobrem 4 áreas', () => {
    expect(GRADED_READINGS.length).toBeGreaterThanOrEqual(36);
    for (const r of GRADED_READINGS) {
      expect(r.content.split(/\s+/).length).toBeGreaterThan(40);
      expect(r.questions.length, `Texto ${r.id} sem perguntas de compreensão`).toBeGreaterThanOrEqual(2);
      for (const q of r.questions) {
        expect(q.a).toBeGreaterThanOrEqual(0);
        expect(q.a).toBeLessThan(q.o.length);
      }
    }

    for (let m = 1; m <= 12; m++) {
      const asmt = buildStructuredAssessment('monthly', m, 'A');
      const areas = new Set(asmt.items.map((it) => it.area));
      expect(areas.size, `Avaliação mês ${m} com menos de 4 áreas`).toBe(4);
      expect(new Set(asmt.items.map((it) => it.id)).size).toBe(asmt.items.length);
    }
    for (let q = 1; q <= 4; q++) {
      const asmt = buildStructuredAssessment('quarterly', q, 'A');
      const areas = new Set(asmt.items.map((it) => it.area));
      expect(areas.size, `Avaliação trimestre ${q} com menos de 4 áreas`).toBe(4);
      expect(new Set(asmt.items.map((it) => it.id)).size).toBe(asmt.items.length);
    }
    const finalAsmt = buildStructuredAssessment('final', 1, 'A');
    expect(finalAsmt.items.length).toBe(12);
    expect(new Set(finalAsmt.items.map((it) => it.area)).size).toBe(4);
  });

  it('Seção 6.5: garante banco reservado de avaliações com 0% de vazamento para prática comum e 96 questões mensais únicas', () => {
    const practiceIds = new Set(EXERCISE_BANK.map((q) => q.id));
    const practicePrompts = new Set(EXERCISE_BANK.map((q) => q.prompt.trim().toLowerCase()));
    const diagIds = new Set(DIAGNOSTIC_QUESTIONS.map((q) => q.id));

    expect(RESERVED_ASSESSMENT_BANK.length).toBeGreaterThanOrEqual(156);
    for (const item of RESERVED_ASSESSMENT_BANK) {
      expect(practiceIds.has(item.id), `Vazamento de ID ${item.id} no banco de prática`).toBe(false);
      expect(diagIds.has(item.id), `Vazamento de ID ${item.id} no diagnóstico`).toBe(false);
      expect(practicePrompts.has(item.prompt.trim().toLowerCase()), `Enunciado repetido com prática em ${item.id}`).toBe(false);
      expect(SKILL_BY_ID[item.skillId], `skillId quebrado ${item.skillId} em ${item.id}`).toBeDefined();
      expect(item.options.length).toBe(4);
      expect(item.correctIndex).toBeGreaterThanOrEqual(0);
      expect(item.correctIndex).toBeLessThan(4);
      expect(item.explanation.trim().length).toBeGreaterThan(10);
    }

    // Todas as 12 provas mensais (Forma A) têm 96 questões 100% únicas sem repetição entre meses!
    const seenMonthly = new Set<string>();
    for (let m = 1; m <= 12; m++) {
      const asmt = buildStructuredAssessment('monthly', m, 'A');
      expect(asmt.items.length).toBe(8);
      for (const it of asmt.items) {
        expect(seenMonthly.has(it.id), `Questão ${it.id} repetida no mês ${m}`).toBe(false);
        seenMonthly.add(it.id);
      }
      // Forma B traz itens alternativos distintos da Forma A
      const formB = buildStructuredAssessment('monthly', m, 'B');
      expect(formB.items.length).toBe(8);
      const aIds = new Set(asmt.items.map((x) => x.id));
      expect(formB.items.some((x) => !aIds.has(x.id))).toBe(true);
    }
    expect(seenMonthly.size).toBe(96);

    // Todas as 4 provas trimestrais (Forma A) têm 32 questões 100% únicas!
    const seenQuarterly = new Set<string>();
    for (let q = 1; q <= 4; q++) {
      const asmt = buildStructuredAssessment('quarterly', q, 'A');
      expect(asmt.items.length).toBe(8);
      for (const it of asmt.items) {
        expect(seenQuarterly.has(it.id), `Questão ${it.id} repetida no trimestre ${q}`).toBe(false);
        seenQuarterly.add(it.id);
      }
    }
    expect(seenQuarterly.size).toBe(32);
  });

  it('garante zero emojis e zero marca visível "Lexis" em todo o conteúdo pedagógico', () => {
    const emojiRe = /\p{Extended_Pictographic}/u;
    const lexisBrandRe = /\bLEXIS\b|Lexis\s+2027/i;
    const corpus: string[] = [
      ...Object.values(WEEKS).map((w) => `${w.title} ${w.focus} ${w.guide} ${w.trap}`),
      ...SKILL_TREE.map((s) => `${s.name} ${s.explanation}`),
      ...EXERCISE_BANK.map((q) => `${q.topic} ${q.prompt} ${q.explanation} ${q.options.join(' ')}`),
      ...DIAGNOSTIC_QUESTIONS.map((q) => `${q.prompt} ${q.explanation}`),
      ...GRADED_READINGS.map((r) => `${r.title} ${r.content}`),
      ...SUBTITLE_SCENES.map((s) => `${s.title} ${s.lines.map((l) => `${l.en} ${l.pt}`).join(' ')}`),
      ...GAME_LAB_SCENARIOS.map((g) => `${g.title} ${g.gameText} ${g.question} ${g.explanation}`),
      ...GRAMMAR_COMPARISONS.map((c) => `${c.title} ${c.keyRule} ${c.brazilianTrap}`)
    ];
    for (const chunk of corpus) {
      expect(emojiRe.test(chunk), `Emoji encontrado em: ${chunk.slice(0, 60)}`).toBe(false);
      expect(lexisBrandRe.test(chunk), `Marca Lexis encontrada em: ${chunk.slice(0, 60)}`).toBe(false);
    }
  });
});
