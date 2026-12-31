import { describe, expect, it } from 'vitest';
import { WEEKS } from '../data/curriculum';
import {
  buildStructuredAssessment,
  EXERCISE_BANK,
  FORM_B_RESERVED_BANK,
  RESERVED_ASSESSMENT_BANK
} from '../data/exercises/bank';
import { DIAGNOSTIC_QUESTIONS } from '../data/exercises/diagnostic';
import { INTERACTIVE_EXERCISES } from '../data/exercises/interactiveLab';
import { GAME_LAB_SCENARIOS } from '../data/gameLab';
import { GRAMMAR_COMPARISONS } from '../data/grammarComparisons';
import { getDeepLessonForWeek } from '../data/lessons';
import { LISTENING_ACTIVITIES } from '../data/listeningLab';
import { NO_TRANSLATION_DRILLS } from '../data/noTranslationDrills';
import { SUBTITLE_SCENES } from '../data/readerLibrary';
import { GRADED_READINGS } from '../data/readings';
import { CURATED_DECODED_SENTENCES } from '../data/sentenceDecoder';
import { SKILL_BY_ID, SKILL_TREE } from '../data/skills';
import { buildStarterCards } from '../data/starterDecks';
import { STORY_CAMPAIGN } from '../data/storyCampaign';
import { TECH_DATA_TRACK } from '../data/techDataTrack';
import { EXPANDED_VOCAB_PACKS } from '../data/vocab/expandedPacks';

function wordSet(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9à-ÿ\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3)
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const w of a) {
    if (b.has(w)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

describe('Seção 41 & 7.6 — Validador Editorial Automatizado e Garantia de Formulário B 100% Único', () => {
  it('Seção 7.6: garante 140 questões exclusivas no Formulário B (12 mensais + 4 trimestrais + 1 final) com 0% de repetição entre meses e 0% de sobreposição com Forma A ou prática', () => {
    expect(FORM_B_RESERVED_BANK.length).toBe(140);
    expect(RESERVED_ASSESSMENT_BANK.length).toBe(280);

    const practiceIds = new Set(EXERCISE_BANK.map((q) => q.id));
    const practicePrompts = new Set(EXERCISE_BANK.map((q) => q.prompt.trim().toLowerCase()));

    // 1. Todas as 12 provas mensais Forma B = 96 questões únicas (8 por mês, 4 áreas)
    const seenMonthlyB = new Set<string>();
    const allFormAIds = new Set<string>();
    for (let m = 1; m <= 12; m++) {
      const formA = buildStructuredAssessment('monthly', m, 'A');
      const formB = buildStructuredAssessment('monthly', m, 'B');
      expect(formA.items.length).toBe(8);
      expect(formB.items.length).toBe(8);
      expect(new Set(formB.items.map((x) => x.area)).size, `Form B mês ${m} com menos de 4 áreas`).toBe(4);
      for (const a of formA.items) allFormAIds.add(a.id);
      for (const b of formB.items) {
        expect(seenMonthlyB.has(b.id), `Questão Form B ${b.id} repetida no mês ${m}`).toBe(false);
        expect(allFormAIds.has(b.id), `Questão Form B ${b.id} vazou da Forma A`).toBe(false);
        expect(practiceIds.has(b.id), `Questão Form B ${b.id} vazou para prática`).toBe(false);
        expect(practicePrompts.has(b.prompt.trim().toLowerCase()), `Prompt Form B ${b.id} repetido na prática`).toBe(false);
        seenMonthlyB.add(b.id);
      }
    }
    expect(seenMonthlyB.size).toBe(96);

    // 2. Todas as 4 trimestrais Forma B = 32 questões únicas (8 por trimestre, 4 áreas)
    const seenQuarterlyB = new Set<string>();
    for (let q = 1; q <= 4; q++) {
      const formA = buildStructuredAssessment('quarterly', q, 'A');
      const formB = buildStructuredAssessment('quarterly', q, 'B');
      expect(formA.items.length).toBe(8);
      expect(formB.items.length).toBe(8);
      expect(new Set(formB.items.map((x) => x.area)).size, `Form B Q${q} com menos de 4 áreas`).toBe(4);
      for (const a of formA.items) allFormAIds.add(a.id);
      for (const b of formB.items) {
        expect(seenQuarterlyB.has(b.id), `Questão Form B ${b.id} repetida em Q${q}`).toBe(false);
        expect(seenMonthlyB.has(b.id), `Questão Form B ${b.id} repetida entre mensal e trimestral`).toBe(false);
        seenQuarterlyB.add(b.id);
      }
    }
    expect(seenQuarterlyB.size).toBe(32);

    // 3. Final Anual Forma B = 12 questões únicas (4 áreas, níveis B1/B2/C1)
    const finalA = buildStructuredAssessment('final', 1, 'A');
    const finalB = buildStructuredAssessment('final', 1, 'B');
    expect(finalA.items.length).toBe(12);
    expect(finalB.items.length).toBe(12);
    expect(new Set(finalB.items.map((x) => x.area)).size).toBe(4);
    for (const a of finalA.items) allFormAIds.add(a.id);
    for (const b of finalB.items) {
      expect(allFormAIds.has(b.id)).toBe(false);
      expect(seenMonthlyB.has(b.id)).toBe(false);
      expect(seenQuarterlyB.has(b.id)).toBe(false);
    }
  });

  it('valida qualidade editorial dos novos módulos P2: Escuta (32 / 64q), Sem Tradução (30), Jogos (52) e Tech & Dados (20)', () => {
    // 1. Listening Lab (32 atividades, 64 questões)
    expect(LISTENING_ACTIVITIES.length).toBe(32);
    const lstIds = new Set<string>();
    let lstQuestions = 0;
    for (const act of LISTENING_ACTIVITIES) {
      expect(lstIds.has(act.id), `ID duplicado em Listening: ${act.id}`).toBe(false);
      lstIds.add(act.id);
      expect(SKILL_BY_ID[act.skillId], `skillId inválido em Listening ${act.id}`).toBeDefined();
      expect(act.transcriptEn.trim().length).toBeGreaterThan(25);
      expect(act.translationPt.trim().length).toBeGreaterThan(20);
      expect(act.questions.length).toBe(2);
      for (const q of act.questions) {
        lstQuestions++;
        expect(q.options.length).toBe(4);
        expect(new Set(q.options.map((o) => o.trim().toLowerCase())).size).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.explanation.trim().length).toBeGreaterThan(12);
      }
    }
    expect(lstQuestions).toBe(64);

    // 2. No-Translation Drills (30 drills, 5 tipos x 6)
    expect(NO_TRANSLATION_DRILLS.length).toBe(30);
    const ntIds = new Set<string>();
    const byKind: Record<string, number> = {};
    for (const d of NO_TRANSLATION_DRILLS) {
      expect(ntIds.has(d.id), `ID duplicado em NoTranslation: ${d.id}`).toBe(false);
      ntIds.add(d.id);
      byKind[d.kind] = (byKind[d.kind] || 0) + 1;
      expect(SKILL_BY_ID[d.skillId], `skillId inválido em NoTranslation ${d.id}`).toBeDefined();
      expect(d.optionsEn.length).toBe(4);
      expect(new Set(d.optionsEn.map((o) => o.trim().toLowerCase())).size).toBe(4);
      expect(d.explanationEn.trim().length).toBeGreaterThan(12);
      expect(d.explanationPt.trim().length).toBeGreaterThan(12);
    }
    expect(Object.keys(byKind).length).toBe(5);
    for (const count of Object.values(byKind)) {
      expect(count).toBe(6);
    }

    // 3. Game Lab expandido para 52 cenários únicos
    expect(GAME_LAB_SCENARIOS.length).toBe(52);
    expect(new Set(GAME_LAB_SCENARIOS.map((g) => g.id)).size).toBe(52);
    for (const g of GAME_LAB_SCENARIOS) {
      expect(SKILL_BY_ID[g.skillId], `skillId inválido em GameLab ${g.id}`).toBeDefined();
      expect(g.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(g.options.map((o) => o.trim().toLowerCase())).size).toBe(g.options.length);
    }

    // 4. Tech & Data Track expandido para 20 módulos únicos
    expect(TECH_DATA_TRACK.length).toBe(20);
    expect(new Set(TECH_DATA_TRACK.map((t) => t.id)).size).toBe(20);
    for (const t of TECH_DATA_TRACK) {
      expect(SKILL_BY_ID[t.skillId], `skillId inválido em Tech ${t.id}`).toBeDefined();
      expect(t.checkQuestion.options.length).toBe(4);
      expect(new Set(t.checkQuestion.options.map((o) => o.trim().toLowerCase())).size).toBe(4);
    }
  });

  it('detecta viés de gabarito, quase-duplicatas em avaliações reservadas e valida inventário editorial real', () => {
    // 1. Sem viés grosseiro de posição no Formulário B (nenhum índice > 35%)
    const fbCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
    for (const item of FORM_B_RESERVED_BANK) {
      fbCounts[item.correctIndex] = (fbCounts[item.correctIndex] || 0) + 1;
    }
    for (const idx of [0, 1, 2, 3]) {
      expect(fbCounts[idx], `Índice ${idx} com viés alto no Form B`).toBeGreaterThanOrEqual(20);
      expect(fbCounts[idx], `Índice ${idx} com viés alto no Form B`).toBeLessThanOrEqual(50);
    }

    // 2. Sem cópias rasas (Jaccard >= 0.88) entre enunciados do Banco Reservado
    const sets = RESERVED_ASSESSMENT_BANK.map((q) => ({ id: q.id, words: wordSet(q.prompt) }));
    const nearDupes: string[] = [];
    for (let i = 0; i < sets.length; i++) {
      for (let j = i + 1; j < sets.length; j++) {
        if (jaccard(sets[i].words, sets[j].words) >= 0.88) {
          nearDupes.push(`${sets[i].id} ~ ${sets[j].id}`);
        }
      }
    }
    expect(nearDupes, `Quase-duplicatas detectadas no Banco Reservado: ${nearDupes.join(', ')}`).toEqual([]);

    // 3. Zero emojis e zero marca "Lexis" nos novos bancos P2 + Form B
    const emojiRe = /\p{Extended_Pictographic}/u;
    const lexisRe = /\bLEXIS\b|Lexis\s+2027/i;
    const newTexts = [
      ...FORM_B_RESERVED_BANK.map((q) => `${q.prompt} ${q.explanation} ${q.options.join(' ')}`),
      ...LISTENING_ACTIVITIES.map((a) => `${a.title} ${a.transcriptEn} ${a.translationPt} ${a.questions.map((q) => `${q.prompt} ${q.explanation}`).join(' ')}`),
      ...NO_TRANSLATION_DRILLS.map((d) => `${d.contextEn} ${d.promptEn} ${d.explanationEn} ${d.explanationPt}`),
      ...GAME_LAB_SCENARIOS.map((g) => `${g.title} ${g.gameText} ${g.question} ${g.explanation}`),
      ...TECH_DATA_TRACK.map((t) => `${t.title} ${t.excerptEn} ${t.readingTipPt} ${t.checkQuestion.prompt}`)
    ];
    for (const chunk of newTexts) {
      expect(emojiRe.test(chunk), `Emoji encontrado: ${chunk.slice(0, 60)}`).toBe(false);
      expect(lexisRe.test(chunk), `Marca Lexis encontrada: ${chunk.slice(0, 60)}`).toBe(false);
    }

    // 4. Sanidade do inventário editorial real (para relatório honesto)
    const allVocab = [...buildStarterCards(), ...EXPANDED_VOCAB_PACKS.flatMap((p) => p.cards)];
    expect(Object.keys(WEEKS).length).toBe(53);
    expect(SKILL_TREE.length).toBe(48);
    expect(EXERCISE_BANK.length).toBeGreaterThanOrEqual(357);
    expect(INTERACTIVE_EXERCISES.length).toBeGreaterThanOrEqual(24);
    expect(DIAGNOSTIC_QUESTIONS.length).toBe(30);
    expect(allVocab.length).toBeGreaterThanOrEqual(272);
    expect(GRADED_READINGS.length).toBeGreaterThanOrEqual(36);
    expect(SUBTITLE_SCENES.length).toBeGreaterThanOrEqual(34);
    expect(STORY_CAMPAIGN.length).toBe(12);
    expect(CURATED_DECODED_SENTENCES.length).toBeGreaterThanOrEqual(12);
    expect(GRAMMAR_COMPARISONS.length).toBeGreaterThanOrEqual(17);
    expect(getDeepLessonForWeek(52).explanationPt.length).toBeGreaterThan(20);
  });
});
