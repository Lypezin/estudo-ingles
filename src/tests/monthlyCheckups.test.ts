import { expect, it } from 'vitest';
import { createDefaultState, hydrateState } from '../store/useLexisStore';
import { monthlyCheckups } from '../lib/monthlyCheckups';
import { applyConfirmedArchival, planHistoryArchival } from '../lib/archival';
import { mergeAppStates } from '../lib/syncMerge';
import type { ExerciseAttempt, ReadingHistoryEntry, SubtitleHistoryEntry, StructuredAssessmentResult } from '../types';

const at = '2027-02-01T02:00:00Z'; // ainda janeiro em São Paulo

it('usa a prova completa mais recente do mês da prova, inclusive com nota zero', () => {
  const state = createDefaultState();
  const exam: StructuredAssessmentResult = {
    id: 'exam', score: 5, pct: 50, estimatedLevel: null, weakSkills: [], strongSkills: [], suggestedWeek: 8,
    kind: 'monthly', periodKey: 'monthly-3', at, total: 10, answeredCount: 10,
    evidenceStatus: 'insufficient',
    byCategory: {
      'Leitura e interpretação': { correct: 0, total: 4 },
      'Jogos e diálogos': { correct: 2, total: 3 },
      'Gramática receptiva': { correct: 3, total: 3 }
    }
  };
  const other = { ...exam, byCategory: { 'Leitura e interpretação': { correct: 4, total: 4 } } };
  state.assessments = [{ ...other, answeredCount: 4, at: '2027-04-01' }, exam,
    { ...other, periodKey: 'month-3', at: '2027-01-01' }];
  state.evals[3] = { read: '91', note: 'Minha nota' };
  const march = monthlyCheckups(state)[2];
  expect(march.scores).toMatchObject({ read: { pct: 0 }, gram: { pct: 100 }, movie: null });
  expect(march.scores.game?.pct).toBeCloseTo(200 / 3);
  expect(march.focus).toContain('Leitura');
  expect(state.evals[3].note).toBe('Minha nota');
});

it('separa meses e anos, exclui ajuda e não transforma ausência em zero', () => {
  const state = createDefaultState();
  const q = { id: '1', at, questionId: 'gl-q-a', correct: true } as ExerciseAttempt;
  state.exerciseAttempts = [q, { ...q, id: '2', correct: false },
    { ...q, id: '3', usedHint: true }, { ...q, id: '4', usedTranslation: true },
    { ...q, id: '5', revealedBeforeAnswer: true }, { ...q, id: '6', at: '2026-01-02' },
    { ...q, id: '7', questionId: 'cmp-q-b', at: '2027-02-01T03:00:00Z' }];
  const [jan, feb, march] = monthlyCheckups(state);
  expect(jan.scores.game?.pct).toBe(50);
  expect(jan.scores.gram).toBeNull();
  expect(feb.scores.gram?.pct).toBe(100);
  expect(march.scores).toEqual({ read: null, game: null, movie: null, gram: null });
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
    expect(monthlyCheckups(snapshot)[0].scores).toMatchObject({ read: { pct: 80 }, movie: { pct: 50 } });
  }
});
