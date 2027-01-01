import { describe, expect, it } from 'vitest';
import { mergeAppStates } from '../lib/syncMerge';
import { createDefaultState } from '../store/useLexisStore';
import type { AppState, ExerciseAttempt } from '../types';

describe('merge de summaries legados de arquivo', () => {
  it('não descarta nem duplica base legada quando o outro dispositivo tem deltas com IDs', () => {
    const base = createDefaultState();
    const attempt: ExerciseAttempt = {
      id: 'known-archived-attempt',
      questionId: 'q-a1-1',
      skillId: 'a1-be',
      level: 'A1',
      pickedIndex: 0,
      correct: true,
      firstAttempt: true,
      usedHint: false,
      usedTranslation: false,
      responseSec: 8,
      at: '2027-01-05T10:00:00.000Z'
    };
    const legacySummary = {
      attempts: 6,
      validAttempts: 6,
      correct: 4,
      unseenCorrect: 4,
      lastValidAt: '2027-01-05T12:00:00.000Z'
    };
    const legacy = {
      ...base,
      historicalRollup: {
        ...base.historicalRollup!,
        archivedAttempts: 6,
        archivedAttemptsCorrect: 4,
        archivedBySkill: { 'a1-be': legacySummary }
      }
    };
    const identified = {
      ...base,
      historicalRollup: {
        ...base.historicalRollup!,
        archivedAttempts: 1,
        archivedAttemptsCorrect: 1,
        archivedRecordIds: { 'exerciseAttempts::known-archived-attempt': true as const },
        archivedRecordDeltas: {
          'exerciseAttempts::known-archived-attempt': {
            bucket: 'exerciseAttempts' as const,
            record: attempt as unknown as Record<string, unknown>
          }
        },
        archivedBySkill: {
          'a1-be': { attempts: 1, validAttempts: 1, correct: 1, unseenCorrect: 1, lastValidAt: attempt.at }
        }
      }
    };

    for (const merged of [mergeAppStates(legacy, identified), mergeAppStates(identified, legacy)]) {
      expect(merged.historicalRollup?.archivedAttempts).toBe(6);
      expect(merged.historicalRollup?.archivedAttemptsCorrect).toBe(4);
      expect(merged.historicalRollup?.archivedBySkill?.['a1-be']?.attempts).toBe(6);
      expect(merged.historicalRollup?.archivedBySkill?.['a1-be']?.correct).toBe(4);
    }

    const genuinelyNew: ExerciseAttempt = { ...attempt, id: 'new-after-legacy', at: '2027-01-06T10:00:00.000Z' };
    const newerIdentified = {
      ...identified,
      historicalRollup: {
        ...identified.historicalRollup,
        archivedAttempts: 2,
        archivedAttemptsCorrect: 2,
        archivedRecordIds: {
          ...identified.historicalRollup.archivedRecordIds,
          'exerciseAttempts::new-after-legacy': true as const
        },
        archivedRecordDeltas: {
          ...identified.historicalRollup.archivedRecordDeltas,
          'exerciseAttempts::new-after-legacy': {
            bucket: 'exerciseAttempts' as const,
            record: genuinelyNew as unknown as Record<string, unknown>
          }
        },
        archivedBySkill: {
          'a1-be': { attempts: 2, validAttempts: 2, correct: 2, unseenCorrect: 2, lastValidAt: genuinelyNew.at }
        }
      }
    };
    const mergedWithNew = mergeAppStates(legacy, newerIdentified);
    expect(mergedWithNew.historicalRollup?.archivedAttempts).toBe(7);
    expect(mergedWithNew.historicalRollup?.archivedAttemptsCorrect).toBe(5);
    expect(mergedWithNew.historicalRollup?.archivedBySkill?.['a1-be']?.attempts).toBe(7);
    expect(mergedWithNew.historicalRollup?.archivedBySkill?.['a1-be']?.correct).toBe(5);
    const other: AppState = structuredClone(identified);
    other.historicalRollup!.archivedRecordDeltas!['exerciseAttempts::known-archived-attempt'].record.skillId = 'a1-other';
    other.historicalRollup!.archivedBySkill = { 'a1-other': identified.historicalRollup.archivedBySkill['a1-be'] };
    let result = mergeAppStates(legacy, other);
    for (let round = 0; round < 3; round++) {
      expect(result.historicalRollup?.archivedAttempts).toBe(7);
      expect(result.historicalRollup?.archivedAttemptsCorrect).toBe(5);
      result = mergeAppStates(result, legacy);
    }
  });
});
