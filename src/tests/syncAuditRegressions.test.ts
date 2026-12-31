import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyConfirmedArchival, extendArchivedSkillSummary, planHistoryArchival, runConfirmedArchival } from '../lib/archival';
import { archiveRecordsBatch, listArchivedRecords, patchArchivedRecords } from '../lib/localDb';
import { mergeAppStates, parseAndPreviewBackup } from '../lib/syncMerge';
import { createDefaultState } from '../store/useLexisStore';
import type { ExerciseAttempt, StudyActivityEvent } from '../types';

function makeAttempt(id: string, questionId: string, at: string): ExerciseAttempt {
  return {
    id,
    questionId,
    skillId: 'a1-be',
    level: 'A1',
    pickedIndex: 0,
    correct: true,
    firstAttempt: true,
    usedHint: false,
    usedTranslation: false,
    responseSec: 8,
    at
  };
}

function makeEvent(id: string, durationSec: number, version: number, updatedAt: string): StudyActivityEvent {
  const startedAt = '2027-01-05T10:00:00.000Z';
  const endedAt = new Date(Date.parse(startedAt) + durationSec * 1000).toISOString();
  return {
    id,
    kind: 'timed_stage',
    date: '2027-01-05',
    startedAt,
    endedAt,
    durationSec,
    durationMin: Math.round(durationSec / 60),
    sessionId: '2027-01-05',
    label: id,
    source: 'timer',
    version,
    updatedAt
  };
}

function installMemoryIndexedDb() {
  const rows = new Map<string, unknown>();
  const db = {
    objectStoreNames: { contains: () => true },
    transaction: () => {
      const tx: Record<string, unknown> = {};
      const store = {
        get: (id: string) => {
          const request: { result?: unknown; onsuccess?: () => void } = { result: rows.get(id) };
          queueMicrotask(() => request.onsuccess?.());
          return request;
        },
        getAll: () => {
          const request: { result?: unknown[]; onsuccess?: () => void } = { result: Array.from(rows.values()) };
          queueMicrotask(() => request.onsuccess?.());
          return request;
        },
        index: () => ({
          getAll: (bucket: string) => {
            const request: { result?: unknown[]; onsuccess?: () => void } = {
              result: Array.from(rows.values()).filter((row) => (row as { bucket?: string }).bucket === bucket)
            };
            queueMicrotask(() => request.onsuccess?.());
            return request;
          }
        }),
        put: (row: { id: string }) => {
          rows.set(row.id, row);
          return {};
        }
      };
      tx.objectStore = () => store;
      setTimeout(() => (tx.oncomplete as (() => void) | undefined)?.(), 0);
      return tx;
    },
    close: () => undefined
  };
  const factory = {
    open: () => {
      const request: { result?: unknown; onsuccess?: () => void } = { result: db };
      queueMicrotask(() => request.onsuccess?.());
      return request;
    }
  };
  vi.stubGlobal('indexedDB', factory);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Regressões da auditoria de sincronização e arquivo', () => {
  it('prefere o delta arquivado mais novo ao registro ativo obsoleto em qualquer direção de merge', () => {
    const base = createDefaultState();
    const oldEvent = makeEvent('ev-race', 600, 1, '2027-01-05T10:10:00.000Z');
    const newEvent = makeEvent('ev-race', 1800, 2, '2027-01-05T10:30:00.000Z');
    const archived = {
      ...base,
      historicalRollup: {
        ...base.historicalRollup!,
        archivedEvents: 1,
        archivedStudyMin: 30,
        archivedRecordIds: { 'activityEvents::ev-race': true as const },
        archivedRecordDeltas: {
          'activityEvents::ev-race': { bucket: 'activityEvents' as const, record: newEvent as unknown as Record<string, unknown> }
        },
        archivedDailyByDate: {
          '2027-01-05': {
            timedMin: 30, manualMin: 0, independentMin: 0, immersionMin: 0,
            plannedMin: 0, studyMin: 30, timedSec: 1800, manualSec: 0,
            independentSec: 0, immersionSec: 0, studySec: 1800
          }
        }
      }
    };
    const staleActive = { ...base, activityEvents: [oldEvent] };

    for (const merged of [mergeAppStates(archived, staleActive), mergeAppStates(staleActive, archived)]) {
      expect(merged.historicalRollup?.archivedDailyByDate?.['2027-01-05']?.studySec).toBe(1800);
      expect(merged.historicalRollup?.archivedEvents).toBe(1);
      expect(merged.historicalRollup?.archivedRecordDeltas?.['activityEvents::ev-race']?.record.durationSec).toBe(1800);
      expect(merged.historicalRollup?.archivedRecordDeltas?.['activityEvents::ev-race']?.record.sessionId).toBe('2027-01-05');
      expect(merged.activityEvents).toEqual([]);
    }
  });

  it('não duplica rollups legados sem IDs nem zera contagem legada ao desfazer um log', () => {
    const base = createDefaultState();
    const deletedReview = {
      id: 'legacy-undo-review',
      cardId: 'card-legacy',
      rating: 3 as const,
      at: '2027-01-07T12:00:00.000Z'
    };
    const legacy = {
      ...base,
      historicalRollup: {
        ...base.historicalRollup!,
        archivedAttempts: 5,
        archivedAttemptsCorrect: 4,
        archivedStudyMin: 60,
        archivedDailyByDate: {
          '2027-01-07': {
            timedMin: 60,
            manualMin: 0,
            independentMin: 0,
            immersionMin: 0,
            plannedMin: 0,
            studyMin: 60,
            timedSec: 3600,
            manualSec: 0,
            independentSec: 0,
            immersionSec: 0,
            studySec: 3600
          }
        },
        archivedBySkill: {
          'a1-be': { attempts: 5, validAttempts: 5, correct: 4, unseenCorrect: 3, lastValidAt: '2027-01-07T12:00:00.000Z' }
        }
      },
      activity: {
        '2027-01-07': { studyMin: 60, timedMin: 60, plannedMin: 0, immersionMin: 0, reviews: 4, wordsRead: 0, exercisesDone: 0 }
      },
      reviewLogs: [deletedReview],
      deletedReviewLogIds: [deletedReview.id]
    };

    const merged = mergeAppStates(legacy, legacy);

    expect(merged.historicalRollup?.archivedAttempts).toBe(5);
    expect(merged.historicalRollup?.archivedAttemptsCorrect).toBe(4);
    expect(merged.historicalRollup?.archivedBySkill?.['a1-be']?.attempts).toBe(5);
    expect(merged.historicalRollup?.archivedDailyByDate?.['2027-01-07']?.studyMin).toBe(60);
    expect(merged.activity['2027-01-07']?.studyMin).toBe(60);
    expect(merged.activity['2027-01-07']?.reviews).toBe(3);
  });

  it('não recua a cronologia por questão ao integrar resumo arquivado fora de ordem', () => {
    const later = makeAttempt('later', 'q-same', '2027-01-05T12:00:00.000Z');
    const earlier = makeAttempt('earlier', 'q-same', '2027-01-03T12:00:00.000Z');
    const previous = extendArchivedSkillSummary(undefined, [later]);
    const merged = extendArchivedSkillSummary(previous, [earlier]);

    expect(merged.lastQuestionDayById?.['q-same']).toBe('2027-01-05');
    expect(merged.distinctPassDays).toEqual(['2027-01-05']);
    expect(merged.attempts).toBe(2);
    expect(merged.correct).toBe(2);
  });

  it('reconstrói dias de retenção na ordem real quando dois dispositivos arquivam tentativas intercaladas', () => {
    const base = createDefaultState();
    const earlier = makeAttempt('attempt-earlier', 'q-same', '2027-01-03T12:00:00.000Z');
    const later = makeAttempt('attempt-later', 'q-same', '2027-01-05T12:00:00.000Z');
    const archiveOne = (attempt: ExerciseAttempt) => {
      const state = { ...base, exerciseAttempts: [attempt] };
      return applyConfirmedArchival(
        state,
        planHistoryArchival(state, { exerciseAttempts: 0 })
      ).state;
    };

    const merged = mergeAppStates(archiveOne(later), archiveOne(earlier));
    const summary = merged.historicalRollup?.archivedBySkill?.['a1-be'];

    expect(summary?.lastQuestionDayById?.['q-same']).toBe('2027-01-05');
    expect(summary?.distinctPassDays).toEqual(['2027-01-03', '2027-01-05']);
    expect(summary?.attempts).toBe(2);
  });

  it('mantém contagens e âncoras de resumo legado sem inventar dias de retenção', () => {
    const legacy = {
      attempts: 5000,
      validAttempts: 4200,
      correct: 3600,
      unseenCorrect: 6,
      lastValidAt: '2027-01-04T12:00:00.000Z'
    };
    const summary = extendArchivedSkillSummary(legacy, []);

    expect(summary.attempts).toBe(5000);
    expect(summary.validAttempts).toBe(4200);
    expect(summary.correct).toBe(3600);
    expect(summary.unseenCorrect).toBe(6);
    expect(summary.unseenCorrectQuestionIds).toEqual([]);
    const partial = extendArchivedSkillSummary({ ...legacy, unseenCorrectQuestionIds: ['legacy-unseen-1'] }, []);
    expect(partial.unseenCorrect).toBe(6);
    expect(partial.unseenCorrectQuestionIds).toEqual(['legacy-unseen-1']);
    expect(summary.lastValidAt).toBe(legacy.lastValidAt);
    expect(summary.distinctPassDays).toEqual([]);
  });

  it('rebaseia a batch arquivada e persiste a última edição antes de compactar', async () => {
    const base = createDefaultState();
    const initialEvents = [
      makeEvent('ev-old-1', 60, 1, '2027-01-05T10:01:00.000Z'),
      makeEvent('ev-old-2', 60, 1, '2027-01-05T10:02:00.000Z'),
      makeEvent('ev-old-3', 60, 1, '2027-01-05T10:03:00.000Z'),
      makeEvent('ev-keep', 60, 1, '2027-01-05T10:04:00.000Z')
    ];
    const initial = { ...base, activityEvents: initialEvents };
    const firstPlan = planHistoryArchival(initial, { activityEvents: 1 })[0];
    const editId = firstPlan.recordIds[0];
    const updated = makeEvent(editId, 900, 2, '2027-01-05T10:20:00.000Z');
    let latest = initial;
    let writes = 0;
    let lastPersisted: StudyActivityEvent[] = [];
    const persist = async (_bucket: string, records: { id?: string }[]) => {
      writes++;
      lastPersisted = records as StudyActivityEvent[];
      if (writes === 1) {
        latest = {
          ...latest,
          activityEvents: latest.activityEvents?.map((event) => event.id === editId ? updated : event)
        };
      }
      return records.length;
    };

    const result = await runConfirmedArchival(initial, persist, { activityEvents: 1 }, () => latest);
    const compacted = applyConfirmedArchival(latest, result.confirmedBatches);

    expect(writes).toBeGreaterThan(1);
    expect(lastPersisted.find((event) => event.id === editId)?.durationSec).toBe(900);
    expect(compacted.state.historicalRollup?.archivedDailyByDate?.['2027-01-05']?.studySec).toBeGreaterThanOrEqual(900);
    expect(compacted.state.activityEvents?.some((event) => event.id === editId)).toBe(false);
    expect(compacted.state.historicalRollup?.archivedRecordDeltas?.[`activityEvents::${editId}`]?.record.sessionId)
      .toBe('2027-01-05');
  });

  it('patchArchivedRecords mescla payload parcial sem apagar os campos arquivados existentes', async () => {
    installMemoryIndexedDb();
    const original = {
      id: 'archived-event',
      kind: 'immersion',
      date: '2027-01-05',
      startedAt: '2027-01-05T10:00:00.000Z',
      endedAt: '2027-01-05T10:30:00.000Z',
      durationSec: 1800,
      durationMin: 30,
      sessionId: 'session-1',
      label: 'Vídeo',
      version: 1,
      updatedAt: '2027-01-05T10:30:00.000Z'
    };
    await archiveRecordsBatch('activityEvents', [original]);

    const patched = await patchArchivedRecords('activityEvents', [{
      recordId: original.id,
      payload: { durationSec: 900, durationMin: 15, version: 2, label: 'Vídeo editado' },
      at: '2027-01-05T10:40:00.000Z'
    }]);
    const rows = await listArchivedRecords('activityEvents');

    expect(patched).toBe(1);
    expect(rows[0].payload).toMatchObject({
      id: original.id,
      kind: 'immersion',
      sessionId: 'session-1',
      durationSec: 900,
      durationMin: 15,
      version: 2,
      label: 'Vídeo editado'
    });
  });

  it('rejeita maps de backup que contêm registros nulos', () => {
    expect(() => parseAndPreviewBackup(JSON.stringify({
      format: 'ingles27_v7',
      state: { done: {}, cards: [], lexicon: {}, sessionRecords: { '2027-01-05': null } }
    }))).toThrow(/Registro "2027-01-05" inválido em "sessionRecords"/);
  });
});
