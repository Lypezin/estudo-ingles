import { describe, expect, it } from 'vitest';
import { syncActivityWithEvents } from '../lib/activityLedger';
import { createDefaultState, hasSeenExerciseQuestion, hydrateState, softDeleteArchivedActivityEvents } from '../store/useLexisStore';
import type { AppState, StudyActivityEvent } from '../types';

describe('Store regressions: arquivo histórico e hidratação', () => {
  it('remove do rollup os minutos de imersão arquivados quando o registro é excluído', () => {
    const base = createDefaultState();
    const archivedEvent: StudyActivityEvent = {
      id: 'ev-imm-archived',
      kind: 'immersion',
      date: '2027-04-10',
      startedAt: '2027-04-10T12:00:00.000Z',
      endedAt: '2027-04-10T17:00:00.000Z',
      durationSec: 18_000,
      durationMin: 300,
      contentId: 'imm-book-1',
      label: 'Livro: The Example',
      source: 'immersion',
      version: 1,
      updatedAt: '2027-04-10T17:00:00.000Z'
    };
    const state: AppState = {
      ...base,
      historicalRollup: {
        ...base.historicalRollup!,
        archivedEvents: 1,
        archivedImmersionMin: 300,
        archivedRecordIds: { 'activityEvents::ev-imm-archived': true },
        archivedRecordDeltas: {
          'activityEvents::ev-imm-archived': {
            bucket: 'activityEvents',
            record: archivedEvent as unknown as Record<string, unknown>
          }
        },
        archivedDailyByDate: {
          '2027-04-10': {
            timedMin: 0, manualMin: 0, independentMin: 0, immersionMin: 300,
            plannedMin: 0, studyMin: 0, immersionSec: 18_000, studySec: 0
          }
        }
      },
      activity: {
        '2027-04-10': { studyMin: 0, plannedMin: 0, immersionMin: 300, reviews: 0, wordsRead: 0, exercisesDone: 0 }
      }
    };

    const result = softDeleteArchivedActivityEvents(
      state,
      (event) => event.kind === 'immersion' && event.contentId === 'imm-book-1',
      '2027-04-11T08:00:00.000Z'
    );
    const activity = syncActivityWithEvents(state.activity, [], result.historicalRollup?.archivedDailyByDate);

    expect(result.deletedCount).toBe(1);
    expect(result.historicalRollup?.archivedEvents).toBe(0);
    expect(result.historicalRollup?.archivedImmersionMin).toBe(0);
    expect(result.historicalRollup?.archivedDailyByDate?.['2027-04-10']?.immersionSec).toBe(0);
    expect(activity['2027-04-10']?.immersionMin).toBe(0);
    expect(result.patches[0]?.payload.deleted).toBe(true);
  });

  it('desfaz somente o manual_session arquivado e mantém o tempo cronometrado do mesmo dia', () => {
    const base = createDefaultState();
    const timed: StudyActivityEvent = {
      id: 'ev-timed-kept', kind: 'timed_stage', date: '2027-04-11',
      startedAt: '2027-04-11T12:00:00.000Z', endedAt: '2027-04-11T12:10:00.000Z',
      durationSec: 600, durationMin: 10, sessionId: '2027-04-11', label: 'Estudo cronometrado',
      source: 'timer', version: 1, updatedAt: '2027-04-11T12:10:00.000Z'
    };
    const manual: StudyActivityEvent = {
      id: 'ev-manual-undone', kind: 'manual_session', date: '2027-04-11',
      startedAt: '2027-04-11T13:00:00.000Z', endedAt: '2027-04-11T13:30:00.000Z',
      durationSec: 1_800, durationMin: 30, plannedMin: 60, sessionId: '2027-04-11',
      label: 'Sessão informada manualmente', source: 'manual', version: 1,
      updatedAt: '2027-04-11T13:30:00.000Z'
    };
    const state: AppState = {
      ...base,
      historicalRollup: {
        ...base.historicalRollup!, archivedEvents: 2, archivedStudyMin: 40,
        archivedRecordIds: {
          'activityEvents::ev-timed-kept': true,
          'activityEvents::ev-manual-undone': true
        },
        archivedRecordDeltas: {
          'activityEvents::ev-timed-kept': { bucket: 'activityEvents', record: timed as unknown as Record<string, unknown> },
          'activityEvents::ev-manual-undone': { bucket: 'activityEvents', record: manual as unknown as Record<string, unknown> }
        },
        archivedDailyByDate: {
          '2027-04-11': {
            timedMin: 10, manualMin: 30, independentMin: 0, immersionMin: 0,
            plannedMin: 60, studyMin: 40, timedSec: 600, manualSec: 1_800,
            independentSec: 0, immersionSec: 0, studySec: 2_400
          }
        }
      }
    };

    const result = softDeleteArchivedActivityEvents(
      state,
      (event) => event.kind === 'manual_session' && event.sessionId === '2027-04-11',
      '2027-04-12T08:00:00.000Z'
    );
    const day = result.historicalRollup?.archivedDailyByDate?.['2027-04-11'];

    expect(result.deletedCount).toBe(1);
    expect(result.historicalRollup?.archivedEvents).toBe(1);
    expect(day?.manualMin).toBe(0);
    expect(day?.plannedMin).toBe(0);
    expect(day?.studyMin).toBe(10);
    expect(day?.timedMin).toBe(10);
    expect(result.patches.map((patch) => patch.recordId)).toEqual(['ev-manual-undone']);
  });

  it('reconhece questão já arquivada ao determinar se uma tentativa é inédita', () => {
    const base = createDefaultState();
    const state = {
      ...base,
      historicalRollup: {
        ...base.historicalRollup!,
        archivedBySkill: {
          'a1-be': {
            attempts: 1, validAttempts: 1, correct: 0, unseenCorrect: 0,
            lastQuestionDayById: { 'q-archived': '2027-04-10' }
          }
        }
      }
    };
    expect(hasSeenExerciseQuestion(state, 'q-archived')).toBe(true);
    expect(hasSeenExerciseQuestion(state, 'q-new')).toBe(false);
  });

  it('elimina nulls e valores de tipo incorreto em mapas e arrays durante a hidratação', () => {
    const malformed = {
      settings: { restDays: {}, dailyNewCardLimit: -10 },
      deletedCardIds: [null, 'card-deleted'],
      sessionRecords: { '2027-04-10': null },
      errorNotebook: { 'q-1': null },
      storyProgress: { 'chapter-1': null },
      readingBookmarks: { 'book-1': null },
      pausePeriods: [null, { id: 'pause-1', startDate: '2027-04-10', endDate: '2027-04-12', label: 'Pausa' }],
      immersionLog: [null, { id: 'imm-1', title: 'Livro', minutesLogged: '300' }],
      autonomyChallenges: [null, { id: 'challenge-1', challengeId: 'c1' }],
      quickInbox: [null, { id: 'qcap-1', text: 'hello', createdAt: '2027-04-10T12:00:00.000Z' }],
      savedTexts: [null, { id: 'text-1', title: 'Texto', content: 'Conteúdo' }],
      activity: {
        '2027-04-10': null,
        '2027-04-11': { studyMin: '30', plannedMin: 0, immersionMin: 0, reviews: 0, wordsRead: 0 }
      },
      activityEvents: [{ id: 'ev-1', date: '2027-04-10', kind: 'manual_session', durationMin: 2, durationSec: '120' }]
    } as unknown as Partial<AppState>;

    const state = hydrateState(malformed);

    expect(state.sessionRecords).toEqual({});
    expect(state.settings.restDays).toEqual([0]);
    expect(state.settings.dailyNewCardLimit).toBe(0);
    expect(state.deletedCardIds).toEqual(['card-deleted']);
    expect(state.errorNotebook).toEqual({});
    expect(state.storyProgress).toEqual({});
    expect(state.readingBookmarks).toEqual({});
    expect(state.pausePeriods).toHaveLength(1);
    expect(state.immersionLog).toEqual([{ id: 'imm-1', title: 'Livro', minutesLogged: 0 }]);
    expect(state.autonomyChallenges).toHaveLength(1);
    expect(state.quickInbox).toHaveLength(1);
    expect(state.savedTexts).toHaveLength(1);
    expect(state.activity['2027-04-11']?.studyMin).toBe(0);
    expect(state.activityEvents?.[0]?.durationSec).toBe(120);
    expect(state.activityEvents?.[0]?.durationMin).toBe(2);
  });
});
