import { expect, it } from 'vitest';
import { syncActivityWithEvents } from '../lib/activityLedger';
import { applyConfirmedArchival, planHistoryArchival } from '../lib/archival';
import { buildBackupJson, mergeAppStates, parseAndPreviewBackup } from '../lib/syncMerge';
import { isoToSaoPauloDay } from '../lib/timezone';
import { createDefaultState, hydrateState } from '../store/useLexisStore';
import type { AppState, StudyActivityEvent } from '../types';

function event(id: string, minute: number, seconds: number, timed = false): StudyActivityEvent {
  const start = Date.UTC(2027, 0, 1, 10, minute);
  const startedAt = new Date(start).toISOString();
  const endedAt = new Date(start + seconds * 1000).toISOString();
  return { id, startedAt, endedAt, updatedAt: endedAt, date: isoToSaoPauloDay(startedAt),
    kind: timed ? 'timed_stage' : 'independent_reading', source: timed ? 'timer' : 'reader',
    durationSec: seconds, durationMin: Math.round(seconds / 60), label: id, version: 1 };
}

function stateWith(activityEvents: StudyActivityEvent[]) {
  return { ...createDefaultState(), activityEvents, activity: syncActivityWithEvents({}, activityEvents) };
}

const total = (s: AppState) => Object.values(s.activity).reduce((sum, d) => sum + d.studyMin, 0);
const restore = (s: AppState) => hydrateState(parseAndPreviewBackup(buildBackupJson(s)).parsedState);
const day = '2027-01-01';

it('preserva 4209 minutos com o limite real, backup e sincronizações repetidas', () => {
  const events = Array.from({ length: 4199 }, (_, i) => event(String(i), i < 200 ? i : i + 10, 60));
  const initial = stateWith([...events, event('reader', 200, 540), event('timer', 200, 600, true)]);
  expect(total(initial)).toBe(4209);
  const result = applyConfirmedArchival(initial, planHistoryArchival(initial));
  expect(result.archivedCount).toBe(201);
  expect(total(result.state)).toBe(4209);
  let current = restore(result.state);
  expect(total(current)).toBe(4209);
  for (let i = 0; i < 3; i++) {
    current = mergeAppStates(current, initial);
    expect(total(current)).toBe(4209);
  }
});

it.each([true, false])('prioriza o timer mesmo com lotes separados (timer ativo = %s)', (timerActive) => {
  const events = [event('one', 0, 600, timerActive), event('two', 0, 600, !timerActive),
    { ...event('deleted', -1, 60), deleted: true }];
  const initial = stateWith(events);
  const partial = applyConfirmedArchival(initial, planHistoryArchival(initial, { activityEvents: 1 })).state;
  expect(partial.activity[day]).toMatchObject({ studyMin: 10, timedMin: 10, independentMin: 0 });
  const edited = hydrateState({ ...partial, activityEvents: [event('one', 5, 600, timerActive)] });
  expect(edited.activity[day]).toMatchObject({ studyMin: 15, timedMin: 10, independentMin: 5 });
  expect(total(restore({ ...edited, activityEvents: [{ ...edited.activityEvents![0], deleted: true }] }))).toBe(10);
  const more = { ...partial, activityEvents: [...partial.activityEvents!, { ...event('extra', 12, 60), deleted: true }] };
  const full = applyConfirmedArchival(more, planHistoryArchival(more, { activityEvents: 0 })).state;
  expect(full.historicalRollup?.archivedStudyMin).toBe(10);
  expect(total(mergeAppStates(full, partial))).toBe(10);
});

it('arredonda após a união e mantém o saldo legado sem intervalos', () => {
  const initial = stateWith([event('a', 0, 20), event('b', 0, 20), { ...event('x', -1, 60), deleted: true }]);
  const partial = applyConfirmedArchival(initial, planHistoryArchival(initial, { activityEvents: 1 })).state;
  expect(total(partial)).toBe(0);
  const daily = partial.historicalRollup!.archivedDailyByDate![day];
  daily.studySec! += 300;
  daily.manualSec! += 300;
  daily.studyMin = daily.manualMin = 5;
  expect(total(restore(partial))).toBe(5);
});

it('mantém minutos legados sem deltas e respeita edições e exclusões após sincronizar', () => {
  const timer = event('timer', 0, 600, true);
  const reading = event('reader', 0, 540);
  const initial = stateWith([timer, reading, { ...event('x', -1, 60), deleted: true }]);
  const partial = applyConfirmedArchival(initial, planHistoryArchival(initial, { activityEvents: 1 })).state;
  const changed = { ...event('reader', 5, 540), version: 2 };
  const edited = mergeAppStates(partial, stateWith([changed]));
  expect(restore(edited).activity[day]).toMatchObject({ timedMin: 10, independentMin: 4, studyMin: 14 });
  const removed = mergeAppStates(edited, stateWith([{ ...changed, deleted: true, version: 3 }]));
  expect(total(restore(mergeAppStates(initial, removed)))).toBe(10);

  const legacy = { timedMin: 0, independentMin: 0, manualMin: 7, studyMin: 7, plannedMin: 0, immersionMin: 0 };
  expect(syncActivityWithEvents({}, [timer, reading], { [day]: legacy })[day])
    .toMatchObject({ timedMin: 10, independentMin: 0, manualMin: 7, studyMin: 17 });
});
