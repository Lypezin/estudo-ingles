import { expect, it } from 'vitest';
import { createDefaultState, hydrateState } from '../store/useLexisStore';
import { monthlyCheckups } from '../lib/monthlyCheckups';
import { applyConfirmedArchival, planHistoryArchival } from '../lib/archival';
import { mergeAppStates } from '../lib/syncMerge';
import type { ReadingHistoryEntry, SubtitleHistoryEntry, StructuredAssessmentResult } from '../types';

const at = '2027-02-01T02:00:00Z'; // ainda janeiro em São Paulo

it('usa a prova completa mais recente do mês da prova, inclusive com nota zero', () => {
  const state = createDefaultState();
  const exam: StructuredAssessmentResult = {
    id: 'exam', score: 6, pct: 50, estimatedLevel: null, weakSkills: [], strongSkills: [], suggestedWeek: 8,
    kind: 'monthly', periodKey: 'monthly-3', at, total: 12, answeredCount: 12,
    evidenceStatus: 'insufficient',
    byCategory: {
      'Leitura e interpretação': { correct: 0, total: 4 },
      'Jogos e diálogos': { correct: 2, total: 3 },
      'Vocabulário': { correct: 1, total: 2 },
      'Gramática receptiva': { correct: 3, total: 3 }
    }
  };
  const other = { ...exam, byCategory: { 'Leitura e interpretação': { correct: 4, total: 4 } } };
  state.assessments = [{ ...other, answeredCount: 4, at: '2027-04-01' }, exam,
    { ...other, periodKey: 'month-3', at: '2027-01-01' }];
  state.evals[3] = { read: '91', note: 'Minha nota' };
  const march = monthlyCheckups(state.assessments)[2];
  expect(march.scores).toMatchObject({ read: { pct: 0 }, gram: { pct: 100 }, vocab: { pct: 50 } });
  expect(march.scores.game?.pct).toBeCloseTo(200 / 3);
  expect(march.focus).toContain('Leitura');
  expect(state.evals[3].note).toBe('Minha nota');
});

it('usa o mês da prova e atualiza o foco após uma nova tentativa completa', () => {
  const exam: StructuredAssessmentResult = {
    id: 'a', kind: 'monthly', periodKey: 'month-1', at, total: 4, answeredCount: 4,
    score: 3, pct: 75, estimatedLevel: null, weakSkills: [], strongSkills: [], suggestedWeek: 1,
    byCategory: {
      'Leitura e interpretação': { correct: 1, total: 1 },
      'Jogos e diálogos': { correct: 1, total: 1 },
      'Gramática receptiva': { correct: 1, total: 1 },
      'Vocabulário': { correct: 0, total: 1 }
    }
  };
  expect(monthlyCheckups([exam])[0].focus).toContain('Vocabulário');
  const next = { ...exam, id: 'b', at: '2027-05-01', periodKey: 'monthly-1',
    byCategory: { ...exam.byCategory, 'Vocabulário': { correct: 1, total: 1 }, 'Jogos e diálogos': { correct: 0, total: 1 } } };
  const [jan, feb] = monthlyCheckups([next, exam]);
  expect(jan.scores.vocab?.pct).toBe(100);
  expect(jan.focus).toContain('Jogos');
  expect(feb.scores).toEqual({ read: null, game: null, vocab: null, gram: null });
});

it('preserva compreensão ao arquivar, restaurar e sincronizar repetidamente', () => {
  const state = createDefaultState();
  state.readingHistory = [{ id: 'r', at, comprehensionPct: 80, wordCount: 45 } as ReadingHistoryEntry];
  state.subtitleHistory = [0, 100, null].map((comprehensionPct, i) =>
    ({ id: 's' + i, at, comprehensionPct } as SubtitleHistoryEntry));
  const batches = planHistoryArchival(state, { readingHistory: 0, subtitleHistory: 0 });
  const result = applyConfirmedArchival(state, batches);
  expect(result.archivedCount).toBe(4);
  const restored = hydrateState(JSON.parse(JSON.stringify(result.state)));
  const legacy = structuredClone(restored);
  delete legacy.historicalRollup!.archivedRecordDeltas!['subtitleHistory::s0'].record.comprehensionPct;
  const merged = mergeAppStates(mergeAppStates(legacy, restored), legacy);
  for (const snapshot of [state, restored, merged, mergeAppStates(merged, state)]) {
    expect(monthlyCheckups(snapshot.assessments)[0].scores).toEqual({ read: null, game: null, vocab: null, gram: null });
    if (snapshot !== state) {
      const deltas = snapshot.historicalRollup!.archivedRecordDeltas!;
      expect(deltas['readingHistory::r'].record.comprehensionPct).toBe(80);
      expect(deltas['subtitleHistory::s0'].record.comprehensionPct).toBe(0);
    }
  }
});
