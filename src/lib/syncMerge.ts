import type {
  AppState,
  ArchivedRecordDelta,
  ArchivedDailyEffort,
  ArchivedSkillSummary,
  DailyActivity,
  ErrorNotebookEntry,
  ExerciseAttempt,
  HistoricalRollup,
  ImmersionRecord,
  LexiconEntry,
  SRSCard,
  StudyActivityEvent
} from '../types';
import type { ParsedEpubBook } from './epubParser';
import type { ArchiveBucket, ArchivedRecordRow } from './localDb';
import { computeDailyEffortSeconds, mergeActivityEvents, syncActivityWithEvents } from './activityLedger';
import { archiveRecordKey, extendArchivedSkillSummary, stableArchiveRecordId } from './archival';
import { isoToSaoPauloDay } from './timezone';

const PRE_RESTORE_BACKUP_KEY = 'ingles2027_pre_restore_backup_v1';
const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function newerTime(a?: string | null, b?: string | null): number {
  const ta = a ? new Date(a).getTime() : 0;
  const tb = b ? new Date(b).getTime() : 0;
  return (Number.isNaN(ta) ? 0 : ta) - (Number.isNaN(tb) ? 0 : tb);
}

function recordsForArchiveKeySet<T extends {
  id?: string;
  at?: string;
  endedAt?: string;
  createdAt?: string;
  cardId?: string;
  questionId?: string;
  date?: string;
  version?: number;
  updatedAt?: string;
}>(
  bucket: ArchiveBucket,
  keys: string[],
  deltas: Record<string, ArchivedRecordDelta> | undefined,
  activeRecords: T[] = []
): T[] {
  const keySet = new Set(keys);
  const recordsByKey = new Map<string, T>();
  const setNewest = (key: string, candidate: T) => {
    const current = recordsByKey.get(key);
    if (!current || isNewerArchivedRecord(candidate, current)) recordsByKey.set(key, candidate);
  };
  for (const record of activeRecords) {
    const key = archiveRecordKey(bucket, stableArchiveRecordId(bucket, record));
    if (keySet.has(key)) setNewest(key, record);
  }
  for (const [key, delta] of Object.entries(deltas || {})) {
    if (delta.bucket !== bucket || !keySet.has(key)) continue;
    const candidate = delta.record as T;
    if (archiveRecordKey(bucket, stableArchiveRecordId(bucket, candidate)) === key) setNewest(key, candidate);
  }
  return Array.from(recordsByKey.values());
}

function isNewerArchivedRecord<T extends { version?: number; updatedAt?: string; at?: string; endedAt?: string; createdAt?: string }>(
  candidate: T,
  current: T
): boolean {
  const candidateVersion = typeof candidate.version === 'number' && Number.isFinite(candidate.version) ? candidate.version : null;
  const currentVersion = typeof current.version === 'number' && Number.isFinite(current.version) ? current.version : null;
  if (candidateVersion !== null && currentVersion !== null && candidateVersion !== currentVersion) {
    return candidateVersion > currentVersion;
  }

  const candidateAt = candidate.updatedAt || candidate.at || candidate.endedAt || candidate.createdAt || '';
  const currentAt = current.updatedAt || current.at || current.endedAt || current.createdAt || '';
  const timeOrder = newerTime(candidateAt, currentAt);
  if (timeOrder !== 0) return timeOrder > 0;

  // Use a stable tie-breaker so opposite merge directions choose the same
  // payload when two edits carry equal timestamps and versions.
  return JSON.stringify(candidate) > JSON.stringify(current);
}

function compactArchivedRecordForMerge(bucket: ArchiveBucket, record: Record<string, unknown>): Record<string, unknown> {
  const fields: Partial<Record<ArchiveBucket, string[]>> = {
    activityEvents: ['id', 'kind', 'date', 'startedAt', 'endedAt', 'durationSec', 'durationMin', 'plannedMin', 'deleted', 'version', 'updatedAt', 'contentId', 'sessionId'],
    exerciseAttempts: ['id', 'questionId', 'skillId', 'level', 'at', 'correct', 'pickedIndex', 'firstAttempt', 'revealedBeforeAnswer', 'usedHint', 'usedTranslation', 'responseSec'],
    reviewLogs: ['id', 'cardId', 'at', 'rating'],
    readingHistory: ['id', 'at', 'wordCount']
  };
  return Object.fromEntries((fields[bucket] || []).filter((key) => record[key] !== undefined).map((key) => [key, record[key]]));
}

function mergeUnattributedArchiveBase(left: number, right: number, relation: { overlap: number }): number {
  // When both legacy summaries contain values without item IDs, their overlap is
  // unknowable. Keep the larger known base instead of doubling or erasing it.
  return relation.overlap > 0 || (left > 0 && right > 0) ? Math.max(left, right) : left + right;
}

function dedupeById<T extends { id?: string; at?: string }>(
  a: T[] = [],
  b: T[] = [],
  maxLen = Number.POSITIVE_INFINITY
): T[] {
  const map = new Map<string, T>();
  for (const item of [...a, ...b]) {
    const key = item.id || `${item.at || ''}-${JSON.stringify(item).slice(0, 64)}`;
    if (!map.has(key)) map.set(key, item);
  }
  const sorted = Array.from(map.values()).sort((x, y) => newerTime(y.at, x.at));
  return Number.isFinite(maxLen) ? sorted.slice(0, maxLen) : sorted;
}

/**
 * Reconcilia dois estados (local e nuvem) por evento, por campo e por registro:
 * - Eventos de tempo/imersão de dispositivos diferentes são SOMADOS de forma idempotente (PC 20m + Celular 30m = 50m).
 * - Sessões desmarcadas (sessionDoneTombstones) e revisões desfeitas (deletedReviewLogIds) nunca ressuscitam.
 * - Exclusões de cartões, palavras do dicionário e registros de imersão são preservadas via tombstones.
 */
export function mergeAppStates(local: AppState, remote: AppState): AppState {
  const remoteIsNewer = newerTime(remote.updatedAt, local.updatedAt) > 0;
  const primary = remoteIsNewer ? remote : local;

  // 1. Tombstones de sessões desmarcadas + sessionRecords + done
  const sessionDoneTombstones: Record<string, string> = { ...(local.sessionDoneTombstones || {}) };
  for (const [sid, ts] of Object.entries(remote.sessionDoneTombstones || {})) {
    if (!sessionDoneTombstones[sid] || newerTime(ts, sessionDoneTombstones[sid]) > 0) {
      sessionDoneTombstones[sid] = ts;
    }
  }

  const sessionRecords = { ...(local.sessionRecords || {}) };
  for (const [sid, rec] of Object.entries(remote.sessionRecords || {})) {
    const cur = sessionRecords[sid];
    if (!cur || newerTime(rec.completedAt, cur.completedAt) > 0) {
      sessionRecords[sid] = rec;
    }
  }

  const done: Record<string, boolean> = {};
  const candidateSessionIds = new Set<string>([
    ...Object.keys(local.done || {}).filter((k) => local.done[k]),
    ...Object.keys(remote.done || {}).filter((k) => remote.done[k]),
    ...Object.keys(sessionRecords)
  ]);

  for (const sid of candidateSessionIds) {
    const tomb = sessionDoneTombstones[sid];
    const rec = sessionRecords[sid];
    if (tomb) {
      // Se foi desmarcada depois (ou no mesmo instante) da última conclusão conhecida, permanece desmarcada!
      const completedAt = rec?.completedAt || null;
      if (!completedAt || newerTime(tomb, completedAt) >= 0) {
        delete sessionRecords[sid];
        continue;
      }
    }
    done[sid] = true;
  }

  // 2. Passos, notas e quiz com reconciliação LWW por chave + tombstones (exclusões nunca ressuscitam!)
  const stepDoneUpdatedAt: Record<string, string> = { ...(local.stepDoneUpdatedAt || {}) };
  const stepDone: Record<string, boolean> = { ...(local.stepDone || {}) };
  const allStepKeys = new Set<string>([
    ...Object.keys(local.stepDone || {}),
    ...Object.keys(remote.stepDone || {}),
    ...Object.keys(local.stepDoneUpdatedAt || {}),
    ...Object.keys(remote.stepDoneUpdatedAt || {})
  ]);
  for (const k of allStepKeys) {
    const lTs = local.stepDoneUpdatedAt?.[k];
    const rTs = remote.stepDoneUpdatedAt?.[k];
    if (lTs && rTs) {
      if (newerTime(rTs, lTs) > 0) {
        stepDone[k] = !!remote.stepDone?.[k];
        stepDoneUpdatedAt[k] = rTs;
      } else {
        stepDone[k] = !!local.stepDone?.[k];
        stepDoneUpdatedAt[k] = lTs;
      }
    } else if (rTs && !lTs) {
      stepDone[k] = !!remote.stepDone?.[k];
      stepDoneUpdatedAt[k] = rTs;
    } else if (lTs && !rTs) {
      stepDone[k] = !!local.stepDone?.[k];
      stepDoneUpdatedAt[k] = lTs;
    } else {
      stepDone[k] = Boolean(local.stepDone?.[k] || remote.stepDone?.[k]);
    }
  }

  const notesUpdatedAt: Record<string, string> = { ...(local.notesUpdatedAt || {}) };
  const notes: Record<string, string> = { ...(local.notes || {}) };
  const allNoteKeys = new Set<string>([
    ...Object.keys(local.notes || {}),
    ...Object.keys(remote.notes || {}),
    ...Object.keys(local.notesUpdatedAt || {}),
    ...Object.keys(remote.notesUpdatedAt || {})
  ]);
  for (const k of allNoteKeys) {
    const lTs = local.notesUpdatedAt?.[k];
    const rTs = remote.notesUpdatedAt?.[k];
    if (lTs && rTs) {
      if (newerTime(rTs, lTs) > 0) {
        notes[k] = remote.notes?.[k] ?? '';
        notesUpdatedAt[k] = rTs;
      } else {
        notes[k] = local.notes?.[k] ?? '';
        notesUpdatedAt[k] = lTs;
      }
    } else if (rTs && !lTs) {
      notes[k] = remote.notes?.[k] ?? '';
      notesUpdatedAt[k] = rTs;
    } else if (lTs && !rTs) {
      notes[k] = local.notes?.[k] ?? '';
      notesUpdatedAt[k] = lTs;
    } else if (!notes[k] && remote.notes?.[k]) {
      notes[k] = remote.notes[k];
    } else if (remote.notes?.[k] && remoteIsNewer) {
      notes[k] = remote.notes[k];
    }
  }

  const quizTombstones: Record<string, string> = { ...(local.quizTombstones || {}) };
  for (const [k, ts] of Object.entries(remote.quizTombstones || {})) {
    if (!quizTombstones[k] || newerTime(ts, quizTombstones[k]) > 0) quizTombstones[k] = ts;
  }
  const quiz: Record<string, number> = {};
  const quizUpdatedAt: Record<string, string> = {};
  const allQuizKeys = new Set<string>([
    ...Object.keys(local.quiz || {}),
    ...Object.keys(remote.quiz || {}),
    ...Object.keys(local.quizUpdatedAt || {}),
    ...Object.keys(remote.quizUpdatedAt || {}),
    ...Object.keys(quizTombstones)
  ]);
  for (const k of allQuizKeys) {
    const tomb = quizTombstones[k];
    const hasLocal = local.quiz?.[k] !== undefined;
    const hasRemote = remote.quiz?.[k] !== undefined;
    // Legacy answers have no per-key timestamp, so a tombstone wins until the
    // answer is explicitly written again by a version that tracks quizUpdatedAt.
    const localAt = local.quizUpdatedAt?.[k] || (tomb ? '' : hasLocal ? local.updatedAt : '');
    const remoteAt = remote.quizUpdatedAt?.[k] || (tomb ? '' : hasRemote ? remote.updatedAt : '');
    const latestAnswerAt = newerTime(remoteAt, localAt) > 0 ? remoteAt : localAt;
    if (tomb && newerTime(tomb, latestAnswerAt) >= 0) continue;
    if (tomb && latestAnswerAt) delete quizTombstones[k];

    if (hasLocal && hasRemote) {
      const useRemote = newerTime(remoteAt, localAt) > 0 || (newerTime(remoteAt, localAt) === 0 && remoteIsNewer);
      quiz[k] = useRemote ? remote.quiz[k] : local.quiz[k];
      const winnerAt = useRemote ? remoteAt : localAt;
      if (winnerAt) quizUpdatedAt[k] = winnerAt;
    } else if (hasLocal) {
      quiz[k] = local.quiz[k];
      if (localAt) quizUpdatedAt[k] = localAt;
    } else if (hasRemote) {
      quiz[k] = remote.quiz[k];
      if (remoteAt) quizUpdatedAt[k] = remoteAt;
    }
  }

  // 3. Revisões desfeitas (deletedReviewLogIds) + Cartões SRS com revisão monotônica cardRev (Seção 7.2)
  const deletedReviewSet = new Set<string>([
    ...(local.deletedReviewLogIds || []),
    ...(remote.deletedReviewLogIds || [])
  ]);

  const deletedSet = new Set<string>([...(local.deletedCardIds || []), ...(remote.deletedCardIds || [])]);
  const cardMap = new Map<string, SRSCard>();
  for (const c of local.cards || []) {
    if (!deletedSet.has(c.id)) cardMap.set(c.id, c);
  }
  for (const rc of remote.cards || []) {
    if (deletedSet.has(rc.id)) continue;
    const lc = cardMap.get(rc.id);
    if (!lc) {
      cardMap.set(rc.id, rc);
    } else {
      const lPointsToUndone = Boolean(lc.lastLogId && deletedReviewSet.has(lc.lastLogId));
      const rPointsToUndone = Boolean(rc.lastLogId && deletedReviewSet.has(rc.lastLogId));
      if (rPointsToUndone && !lPointsToUndone) {
        // Estado remoto ainda carrega uma revisão que foi explicitamente desfeita — preserva local!
        continue;
      }
      if (lPointsToUndone && !rPointsToUndone) {
        cardMap.set(rc.id, rc);
        continue;
      }
      const lRev = lc.cardRev || 0;
      const rRev = rc.cardRev || 0;
      if (rRev !== lRev) {
        if (rRev > lRev) cardMap.set(rc.id, rc);
        continue;
      }
      const rTime = Math.max(
        rc.lastReview ? new Date(rc.lastReview).getTime() || 0 : 0,
        rc.updatedAt ? new Date(rc.updatedAt).getTime() || 0 : 0,
        rc.lastUndoneAt ? new Date(rc.lastUndoneAt).getTime() || 0 : 0
      );
      const lTime = Math.max(
        lc.lastReview ? new Date(lc.lastReview).getTime() || 0 : 0,
        lc.updatedAt ? new Date(lc.updatedAt).getTime() || 0 : 0,
        lc.lastUndoneAt ? new Date(lc.lastUndoneAt).getTime() || 0 : 0
      );
      if (rTime > lTime || (rTime === lTime && rc.reps > lc.reps)) {
        cardMap.set(rc.id, rc);
      }
    }
  }

  // 3b. Histórico de revisões respeitando deletedReviewLogIds (SEM truncar antes do arquivamento!)
  const mergedReviewLogsAll = dedupeById(local.reviewLogs, remote.reviewLogs).filter(
    (log) => !log.id || !deletedReviewSet.has(log.id)
  );

  // 4. Eventos de atividade (modelo idempotente por ID, SEM truncamento prévio!) + reconciliação de contadores diários
  const mergedEventsAll = mergeActivityEvents(local.activityEvents || [], remote.activityEvents || []);

  // Reconcilia rollup histórico (idempotente por archivedRecordIds + soma quando dispositivos arquivam conjuntos disjuntos)
  const lr = local.historicalRollup;
  const rr = remote.historicalRollup;
  const lIds = lr?.archivedRecordIds || {};
  const rIds = rr?.archivedRecordIds || {};
  const mergedArchivedIds: Record<string, true> = { ...lIds, ...rIds };

  const bucketRelation = (prefix: string) => {
    let onlyL = 0;
    let onlyR = 0;
    let overlap = 0;
    const onlyLKeys: string[] = [];
    const onlyRKeys: string[] = [];
    for (const k of Object.keys(mergedArchivedIds)) {
      if (!k.startsWith(prefix)) continue;
      const inL = Boolean(lIds[k]);
      const inR = Boolean(rIds[k]);
      if (inL && inR) overlap++;
      else if (inL) {
        onlyL++;
        onlyLKeys.push(k);
      } else if (inR) {
        onlyR++;
        onlyRKeys.push(k);
      }
    }
    return {
      onlyL,
      onlyR,
      overlap,
      union: onlyL + onlyR + overlap,
      onlyLKeys,
      onlyRKeys
    };
  };

  const relEv = bucketRelation('activityEvents::');
  const relAtt = bucketRelation('exerciseAttempts::');
  const relRev = bucketRelation('reviewLogs::');
  const relRead = bucketRelation('readingHistory::');
  const relSub = bucketRelation('subtitleHistory::');
  const relList = bucketRelation('listeningHistory::');

  const mergedRecordDeltas: Record<string, ArchivedRecordDelta> = { ...(lr?.archivedRecordDeltas || {}) };
  for (const [key, incoming] of Object.entries(rr?.archivedRecordDeltas || {})) {
    const current = mergedRecordDeltas[key];
    if (!current) {
      mergedRecordDeltas[key] = incoming;
      continue;
    }
    if (isNewerArchivedRecord(incoming.record, current.record)) {
      mergedRecordDeltas[key] = incoming;
    }
  }
  const allEventArchiveKeys = Array.from(new Set([
    ...Object.keys(lIds).filter((key) => key.startsWith('activityEvents::')),
    ...Object.keys(rIds).filter((key) => key.startsWith('activityEvents::'))
  ]));
  const allAttemptArchiveKeys = Array.from(new Set([
    ...Object.keys(lIds).filter((key) => key.startsWith('exerciseAttempts::')),
    ...Object.keys(rIds).filter((key) => key.startsWith('exerciseAttempts::'))
  ]));
  const allReviewArchiveKeys = Array.from(new Set([
    ...Object.keys(lIds).filter((key) => key.startsWith('reviewLogs::')),
    ...Object.keys(rIds).filter((key) => key.startsWith('reviewLogs::'))
  ]));
  const allActiveEvents = [...(local.activityEvents || []), ...(remote.activityEvents || [])];
  const allActiveAttempts = [...(local.exerciseAttempts || []), ...(remote.exerciseAttempts || [])];
  const allActiveReviews = [...(local.reviewLogs || []), ...(remote.reviewLogs || [])];
  const allActiveReadings = [...(local.readingHistory || []), ...(remote.readingHistory || [])];
  for (const [bucket, records] of [
    ['activityEvents', allActiveEvents],
    ['exerciseAttempts', allActiveAttempts],
    ['reviewLogs', allActiveReviews],
    ['readingHistory', allActiveReadings]
  ] as const) {
    for (const record of records) {
      const recordLike = record as unknown as {
        id?: string; at?: string; endedAt?: string; createdAt?: string; cardId?: string; questionId?: string;
        version?: number; updatedAt?: string;
      };
      const key = archiveRecordKey(bucket, stableArchiveRecordId(bucket, recordLike));
      if (!mergedArchivedIds[key]) continue;
      const current = mergedRecordDeltas[key];
      if (!current || isNewerArchivedRecord(recordLike, current.record)) {
        mergedRecordDeltas[key] = {
          bucket,
          record: compactArchivedRecordForMerge(bucket, record as unknown as Record<string, unknown>)
        };
      }
    }
  }
  const archivedReviews = recordsForArchiveKeySet('reviewLogs', allReviewArchiveKeys, mergedRecordDeltas, allActiveReviews);
  const localArchivedEvents = recordsForArchiveKeySet(
    'activityEvents', Object.keys(lIds).filter((key) => key.startsWith('activityEvents::')),
    lr?.archivedRecordDeltas, local.activityEvents || []
  );
  const remoteArchivedEvents = recordsForArchiveKeySet(
    'activityEvents', Object.keys(rIds).filter((key) => key.startsWith('activityEvents::')),
    rr?.archivedRecordDeltas, remote.activityEvents || []
  );
  const localOnlyArchivedAttempts = recordsForArchiveKeySet(
    'exerciseAttempts', relAtt.onlyRKeys, mergedRecordDeltas, allActiveAttempts
  );
  const remoteOnlyArchivedAttempts = recordsForArchiveKeySet(
    'exerciseAttempts', relAtt.onlyLKeys, mergedRecordDeltas, allActiveAttempts
  );
  const uniqueArchivedEvents = recordsForArchiveKeySet(
    'activityEvents', allEventArchiveKeys, mergedRecordDeltas, allActiveEvents
  );
  const localEventSeconds = computeDailyEffortSeconds(localArchivedEvents);
  const remoteEventSeconds = computeDailyEffortSeconds(remoteArchivedEvents);
  const uniqueEventSeconds = computeDailyEffortSeconds(uniqueArchivedEvents);
  const metricForBucket = (bucket: ArchiveBucket, records: object[], metric: string, excludeDeletedReviews = true): number => {
    return records.reduce((sum, rawRecord) => {
      const record = rawRecord as Record<string, unknown>;
      if (bucket === 'activityEvents') return sum + (record.deleted ? 0 : 1);
      if (bucket === 'exerciseAttempts') {
        if (metric === 'correct') return sum + (record.correct && !record.revealedBeforeAnswer ? 1 : 0);
        return sum + 1;
      }
      if (bucket === 'reviewLogs') {
        if (excludeDeletedReviews && typeof record.id === 'string' && deletedReviewSet.has(record.id)) return sum;
        if (metric === 'pass') return sum + (Number(record.rating) >= 2 ? 1 : 0);
        return sum + 1;
      }
      if (bucket === 'readingHistory') {
        if (metric === 'words') return sum + (Number(record.wordCount) || 0);
        return sum + 1;
      }
      return sum + 1;
    }, 0);
  };
  const mergeArchivedMetric = (
    leftValue: number | undefined,
    rightValue: number | undefined,
    relation: ReturnType<typeof bucketRelation>,
    bucket: ArchiveBucket,
    metric = 'count'
  ) => {
    // Subtitle/listening rollups only count records. Their exact union is already
    // represented by archivedRecordIds, so avoid persisting one delta per item.
    if (bucket === 'subtitleHistory' || bucket === 'listeningHistory') {
      const countKeys = (ids: Record<string, true>) =>
        Object.keys(ids).filter((key) => key.startsWith(`${bucket}::`)).length;
      const leftCount = countKeys(lIds);
      const rightCount = countKeys(rIds);
      const unionCount = countKeys(mergedArchivedIds);
      const leftBase = Math.max(0, (leftValue || 0) - leftCount);
      const rightBase = Math.max(0, (rightValue || 0) - rightCount);
      const sharedBase = mergeUnattributedArchiveBase(leftBase, rightBase, relation);
      return sharedBase + unionCount;
    }
    const leftDelta = metricForBucket(bucket, localArchivedRecords(bucket), metric, false);
    const rightDelta = metricForBucket(bucket, remoteArchivedRecords(bucket), metric, false);
    const uniqueKeys = Object.keys(mergedArchivedIds).filter((key) => key.startsWith(`${bucket}::`));
    const uniqueRecords = recordsForArchiveKeySet(bucket, uniqueKeys, mergedRecordDeltas, activeRecordsFor(bucket));
    const leftBase = Math.max(0, (leftValue || 0) - leftDelta);
    const rightBase = Math.max(0, (rightValue || 0) - rightDelta);
    const sharedBase = mergeUnattributedArchiveBase(leftBase, rightBase, relation);
    let uniqueDelta = metricForBucket(bucket, uniqueRecords, metric);
    if (bucket === 'exerciseAttempts' && (leftBase > 0 || rightBase > 0)) {
      // A legacy counter has no IDs, so a newly identified record may already be
      // inside that counter. Preserve the larger base and add only records whose
      // timestamps are provably beyond the base summary's last valid attempt.
      const useLocalBase = leftBase >= rightBase;
      const baseRollup = useLocalBase ? lr : rr;
      const baseIds = useLocalBase ? lIds : rIds;
      const baseKeys = Object.keys(baseIds).filter((key) => key.startsWith('exerciseAttempts::'));
      const baseRecords = recordsForArchiveKeySet(
        'exerciseAttempts', baseKeys, baseRollup?.archivedRecordDeltas,
        useLocalBase ? (local.exerciseAttempts || []) : (remote.exerciseAttempts || [])
      ) as ExerciseAttempt[];
      const baseKnownBySkill = new Map<string, number>();
      for (const attempt of baseRecords) baseKnownBySkill.set(attempt.skillId, (baseKnownBySkill.get(attempt.skillId) || 0) + 1);
      const summarized = Object.values(baseRollup?.archivedBySkill || {})
        .reduce((sum, skill) => sum + skill.attempts, 0);
      const completeSkills = summarized === baseRollup?.archivedAttempts;
      const safeRecords = uniqueRecords.filter((rawRecord) => {
        const attempt = rawRecord as ExerciseAttempt;
        if (baseIds[archiveRecordKey('exerciseAttempts', stableArchiveRecordId('exerciseAttempts', attempt))]) return true;
        const summary = baseRollup?.archivedBySkill?.[attempt.skillId];
        const skillResidual = Math.max(0, (summary?.attempts || 0) - (baseKnownBySkill.get(attempt.skillId) || 0));
        if (completeSkills && skillResidual === 0) return true;
        const lastValidMs = summary?.lastValidAt ? new Date(summary.lastValidAt).getTime() : Number.NaN;
        const attemptMs = new Date(attempt.at).getTime();
        return Number.isFinite(lastValidMs) && Number.isFinite(attemptMs) && attemptMs > lastValidMs;
      });
      uniqueDelta = metricForBucket(bucket, safeRecords, metric);
    }
    return sharedBase + uniqueDelta;
  };
  const activeRecordsFor = (bucket: ArchiveBucket): object[] => {
    switch (bucket) {
      case 'activityEvents': return allActiveEvents;
      case 'exerciseAttempts': return allActiveAttempts;
      case 'reviewLogs': return allActiveReviews;
      case 'readingHistory': return allActiveReadings;
      case 'subtitleHistory': return [...(local.subtitleHistory || []), ...(remote.subtitleHistory || [])];
      case 'listeningHistory': return [...(local.listeningHistory || []), ...(remote.listeningHistory || [])];
      case 'quickInbox': return [...(local.quickInbox || []), ...(remote.quickInbox || [])];
      case 'savedTexts': return [];
    }
  };
  const localArchivedRecords = (bucket: ArchiveBucket): object[] =>
    recordsForArchiveKeySet(bucket, Object.keys(lIds).filter((key) => key.startsWith(`${bucket}::`)), lr?.archivedRecordDeltas, activeRecordsForLocal(bucket));
  const remoteArchivedRecords = (bucket: ArchiveBucket): object[] =>
    recordsForArchiveKeySet(bucket, Object.keys(rIds).filter((key) => key.startsWith(`${bucket}::`)), rr?.archivedRecordDeltas, activeRecordsForRemote(bucket));
  const activeRecordsForLocal = (bucket: ArchiveBucket): object[] => {
    switch (bucket) {
      case 'activityEvents': return local.activityEvents || [];
      case 'exerciseAttempts': return local.exerciseAttempts || [];
      case 'reviewLogs': return local.reviewLogs || [];
      case 'readingHistory': return local.readingHistory || [];
      case 'subtitleHistory': return local.subtitleHistory || [];
      case 'listeningHistory': return local.listeningHistory || [];
      case 'quickInbox': return local.quickInbox || [];
      case 'savedTexts': return [];
    }
  };
  const activeRecordsForRemote = (bucket: ArchiveBucket): object[] => {
    switch (bucket) {
      case 'activityEvents': return remote.activityEvents || [];
      case 'exerciseAttempts': return remote.exerciseAttempts || [];
      case 'reviewLogs': return remote.reviewLogs || [];
      case 'readingHistory': return remote.readingHistory || [];
      case 'subtitleHistory': return remote.subtitleHistory || [];
      case 'listeningHistory': return remote.listeningHistory || [];
      case 'quickInbox': return remote.quickInbox || [];
      case 'savedTexts': return [];
    }
  };
  const metricForDay = (daily: ReturnType<typeof computeDailyEffortSeconds>[string] | undefined, metric: keyof NonNullable<ReturnType<typeof computeDailyEffortSeconds>[string]>) => daily?.[metric] || 0;
  const mergedArchivedDaily: Record<string, ArchivedDailyEffort> = {};
  for (const day of new Set([
    ...Object.keys(lr?.archivedDailyByDate || {}),
    ...Object.keys(rr?.archivedDailyByDate || {}),
    ...Object.keys(localEventSeconds),
    ...Object.keys(remoteEventSeconds),
    ...Object.keys(uniqueEventSeconds)
  ])) {
    const ld = lr?.archivedDailyByDate?.[day];
    const rd = rr?.archivedDailyByDate?.[day];
    const mergeDayValue = (minKey: keyof ArchivedDailyEffort, secKey: 'timedSec' | 'manualSec' | 'independentSec' | 'immersionSec' | 'studySec' | 'plannedMin') => {
      const isSeconds = secKey !== 'plannedMin';
      const toValue = (item: ArchivedDailyEffort | undefined) => isSeconds
        ? ((item?.[secKey as keyof ArchivedDailyEffort] as number | undefined) ?? ((item?.[minKey] || 0) * 60))
        : (item?.plannedMin || 0);
      const leftDelta = metricForDay(localEventSeconds[day], secKey as keyof NonNullable<ReturnType<typeof computeDailyEffortSeconds>[string]>);
      const rightDelta = metricForDay(remoteEventSeconds[day], secKey as keyof NonNullable<ReturnType<typeof computeDailyEffortSeconds>[string]>);
      const uniqueDelta = metricForDay(uniqueEventSeconds[day], secKey as keyof NonNullable<ReturnType<typeof computeDailyEffortSeconds>[string]>);
      const leftBase = Math.max(0, toValue(ld) - leftDelta);
      const rightBase = Math.max(0, toValue(rd) - rightDelta);
      const base = mergeUnattributedArchiveBase(leftBase, rightBase, relEv);
      const total = base + uniqueDelta;
      return total;
    };
    const timedSec = mergeDayValue('timedMin', 'timedSec');
    const manualSec = mergeDayValue('manualMin', 'manualSec');
    const independentSec = mergeDayValue('independentMin', 'independentSec');
    const immersionSec = mergeDayValue('immersionMin', 'immersionSec');
    const studySec = mergeDayValue('studyMin', 'studySec');
    mergedArchivedDaily[day] = {
      timedSec,
      manualSec,
      independentSec,
      immersionSec,
      studySec,
      timedMin: Math.round(timedSec / 60),
      manualMin: Math.round(manualSec / 60),
      independentMin: Math.round(independentSec / 60),
      immersionMin: Math.round(immersionSec / 60),
      plannedMin: mergeDayValue('plannedMin', 'plannedMin'),
      studyMin: Math.round(studySec / 60)
    };
  }
  const allArchivedAttempts = recordsForArchiveKeySet('exerciseAttempts', allAttemptArchiveKeys, mergedRecordDeltas, allActiveAttempts);
  const localArchivedAttempts = recordsForArchiveKeySet(
    'exerciseAttempts', Object.keys(lIds).filter((key) => key.startsWith('exerciseAttempts::')),
    lr?.archivedRecordDeltas, local.exerciseAttempts || []
  ) as ExerciseAttempt[];
  const remoteArchivedAttempts = recordsForArchiveKeySet(
    'exerciseAttempts', Object.keys(rIds).filter((key) => key.startsWith('exerciseAttempts::')),
    rr?.archivedRecordDeltas, remote.exerciseAttempts || []
  ) as ExerciseAttempt[];
  const hasLegacyAttemptBase = (rollup: HistoricalRollup | undefined, records: ExerciseAttempt[]) => {
    const counts = new Map<string, number>();
    for (const attempt of records) counts.set(attempt.skillId, (counts.get(attempt.skillId) || 0) + 1);
    return (rollup?.archivedAttempts || 0) > records.length ||
      Object.entries(rollup?.archivedBySkill || {}).some(([skillId, summary]) =>
        (summary.attempts || 0) > (counts.get(skillId) || 0)
      );
  };
  const archivedAttemptsAreComplete = allAttemptArchiveKeys.length > 0 &&
    allArchivedAttempts.length === allAttemptArchiveKeys.length &&
    !hasLegacyAttemptBase(lr, localArchivedAttempts) &&
    !hasLegacyAttemptBase(rr, remoteArchivedAttempts);
  const allArchivedAttemptsBySkill: Record<string, ExerciseAttempt[]> = {};
  for (const attempt of allArchivedAttempts) (allArchivedAttemptsBySkill[attempt.skillId] ||= []).push(attempt);
  const mergedArchivedSkills: Record<string, ArchivedSkillSummary> = {};
  for (const skillId of new Set([
    ...Object.keys(lr?.archivedBySkill || {}),
    ...Object.keys(rr?.archivedBySkill || {}),
    ...Object.keys(allArchivedAttemptsBySkill)
  ])) {
    if (archivedAttemptsAreComplete) {
      // Rebuild from the union timeline whenever record deltas are complete. This
      // handles interleaved/offline batches without applying older attempts after
      // a newer summary and preserves both first-seen and later-recall days.
      mergedArchivedSkills[skillId] = extendArchivedSkillSummary(undefined, allArchivedAttemptsBySkill[skillId] || []);
    } else {
      // Legacy rollups may have no per-record deltas. Preserve their counters and
      // add only records proven unique by archivedRecordIds; missing chronology
      // remains unknown instead of being guessed into a mastery signal.
      const localSummary = lr?.archivedBySkill?.[skillId];
      const remoteSummary = rr?.archivedBySkill?.[skillId];
      const localScore = (localSummary?.attempts || 0) * 1_000_000 + (localSummary?.validAttempts || 0) * 1_000 + (localSummary?.correct || 0);
      const remoteScore = (remoteSummary?.attempts || 0) * 1_000_000 + (remoteSummary?.validAttempts || 0) * 1_000 + (remoteSummary?.correct || 0);
      const localIsBase = localScore >= remoteScore;
      const baseSummary = localIsBase ? localSummary : remoteSummary;
      const candidateAdditions = localIsBase
        ? localOnlyArchivedAttempts.filter((attempt) => attempt.skillId === skillId)
        : remoteOnlyArchivedAttempts.filter((attempt) => attempt.skillId === skillId);
      const baseRecordsForSkill = (localIsBase ? localArchivedAttempts : remoteArchivedAttempts)
        .filter((attempt) => attempt.skillId === skillId).length;
      const hasLegacySkillBase = (baseSummary?.attempts || 0) > baseRecordsForSkill;
      const baseLastValidMs = baseSummary?.lastValidAt ? new Date(baseSummary.lastValidAt).getTime() : Number.NaN;
      const additions = hasLegacySkillBase
        ? candidateAdditions.filter((attempt) => {
            const attemptMs = new Date(attempt.at).getTime();
            return Number.isFinite(baseLastValidMs) && Number.isFinite(attemptMs) && attemptMs > baseLastValidMs;
          })
        : candidateAdditions;
      mergedArchivedSkills[skillId] = additions.length || baseSummary
        ? extendArchivedSkillSummary(baseSummary, additions)
        : extendArchivedSkillSummary(undefined, allArchivedAttemptsBySkill[skillId] || []);
    }
  }

  const mergedArchivedStudyMin = Object.values(mergedArchivedDaily).reduce((sum, day) => sum + day.studyMin, 0);
  const mergedArchivedImmersionMin = Object.values(mergedArchivedDaily).reduce((sum, day) => sum + day.immersionMin, 0);
  const mergedArchivedAttemptsCorrect = mergeArchivedMetric(
    lr?.archivedAttemptsCorrect, rr?.archivedAttemptsCorrect, relAtt, 'exerciseAttempts', 'correct'
  );

  const historicalRollup: HistoricalRollup | undefined =
    lr || rr
      ? {
          archivedEvents: mergeArchivedMetric(lr?.archivedEvents, rr?.archivedEvents, relEv, 'activityEvents'),
          archivedStudyMin: mergedArchivedStudyMin,
          archivedImmersionMin: mergedArchivedImmersionMin,
          archivedAttempts: mergeArchivedMetric(lr?.archivedAttempts, rr?.archivedAttempts, relAtt, 'exerciseAttempts'),
          archivedAttemptsCorrect: mergedArchivedAttemptsCorrect,
          archivedReviews: mergeArchivedMetric(lr?.archivedReviews, rr?.archivedReviews, relRev, 'reviewLogs'),
          archivedReviewsPass: mergeArchivedMetric(lr?.archivedReviewsPass, rr?.archivedReviewsPass, relRev, 'reviewLogs', 'pass'),
          archivedReadings: mergeArchivedMetric(lr?.archivedReadings, rr?.archivedReadings, relRead, 'readingHistory'),
          archivedWordsRead: mergeArchivedMetric(lr?.archivedWordsRead, rr?.archivedWordsRead, relRead, 'readingHistory', 'words'),
          archivedSubtitles: mergeArchivedMetric(lr?.archivedSubtitles, rr?.archivedSubtitles, relSub, 'subtitleHistory'),
          archivedListening: mergeArchivedMetric(lr?.archivedListening, rr?.archivedListening, relList, 'listeningHistory'),
          archivedRecordIds: Object.keys(mergedArchivedIds).length ? mergedArchivedIds : undefined,
          archivedRecordDeltas: Object.keys(mergedRecordDeltas).length ? mergedRecordDeltas : undefined,
          archivedDailyByDate: Object.keys(mergedArchivedDaily).length ? mergedArchivedDaily : undefined,
          archivedBySkill: Object.keys(mergedArchivedSkills).length ? mergedArchivedSkills : undefined,
          lastArchivedAt:
            newerTime(lr?.lastArchivedAt, rr?.lastArchivedAt) >= 0 ? lr?.lastArchivedAt : rr?.lastArchivedAt
        }
      : undefined;

  // Remove dos arrays ativos somente registros que JÁ foram confirmadamente arquivados (evita dupla contagem entre dispositivos)
  const mergedReviewLogs = mergedReviewLogsAll.filter(
    (l) => !mergedArchivedIds[archiveRecordKey('reviewLogs', stableArchiveRecordId('reviewLogs', l))]
  );
  const mergedEvents = mergedEventsAll.filter(
    (ev) => !mergedArchivedIds[archiveRecordKey('activityEvents', stableArchiveRecordId('activityEvents', ev))]
  );

  // Reconcilia contagem diária de revisões com base nos logs válidos quando houve undo/exclusão
  const activeReviewsByDay: Record<string, number> = {};
  const archivedReviewsByDay: Record<string, number> = {};
  const touchedReviewDays = new Set<string>();
  for (const log of [...(local.reviewLogs || []), ...(remote.reviewLogs || [])]) {
    if (log.id && deletedReviewSet.has(log.id) && log.at) {
      touchedReviewDays.add(isoToSaoPauloDay(log.at));
    }
  }
  for (const log of archivedReviews) {
    if (log.id && deletedReviewSet.has(log.id) && log.at) touchedReviewDays.add(isoToSaoPauloDay(log.at));
  }
  for (const log of mergedReviewLogs) {
    if (!log.at) continue;
    const d = isoToSaoPauloDay(log.at);
    activeReviewsByDay[d] = (activeReviewsByDay[d] || 0) + 1;
  }
  for (const log of archivedReviews) {
    if (!log.at || (log.id && deletedReviewSet.has(log.id))) continue;
    const day = isoToSaoPauloDay(log.at);
    archivedReviewsByDay[day] = (archivedReviewsByDay[day] || 0) + 1;
  }
  const representedReviewsByDay = (state: AppState): Record<string, number> => {
    const recordsById = new Map<string, { id?: string; at?: string; cardId?: string; updatedAt?: string }>();
    const addRecord = (record: { id?: string; at?: string; cardId?: string; updatedAt?: string }) => {
      const id = stableArchiveRecordId('reviewLogs', record);
      const previous = recordsById.get(id);
      if (!previous || isNewerArchivedRecord(record, previous)) recordsById.set(id, record);
    };
    for (const record of state.reviewLogs || []) addRecord(record);
    for (const delta of Object.values(state.historicalRollup?.archivedRecordDeltas || {})) {
      if (delta.bucket === 'reviewLogs') addRecord(delta.record as { id?: string; at?: string; cardId?: string; updatedAt?: string });
    }
    const counts: Record<string, number> = {};
    for (const record of recordsById.values()) {
      if (!record.at) continue;
      const day = isoToSaoPauloDay(record.at);
      counts[day] = (counts[day] || 0) + 1;
    }
    return counts;
  };
  const localRepresentedReviewsByDay = representedReviewsByDay(local);
  const remoteRepresentedReviewsByDay = representedReviewsByDay(remote);

  const baseActivity: Record<string, DailyActivity> = { ...(local.activity || {}) };
  for (const [day, ra] of Object.entries(remote.activity || {})) {
    const la = baseActivity[day];
    if (!la) {
      baseActivity[day] = { ...ra };
    } else {
      baseActivity[day] = {
        studyMin: Math.max(la.studyMin || 0, ra.studyMin || 0),
        timedMin: Math.max(la.timedMin || 0, ra.timedMin || 0),
        manualMin: Math.max(la.manualMin || 0, ra.manualMin || 0),
        independentMin: Math.max(la.independentMin || 0, ra.independentMin || 0),
        plannedMin: Math.max(la.plannedMin || 0, ra.plannedMin || 0),
        immersionMin: Math.max(la.immersionMin || 0, ra.immersionMin || 0),
        reviews: Math.max(la.reviews || 0, ra.reviews || 0),
        wordsRead: Math.max(la.wordsRead || 0, ra.wordsRead || 0),
        exercisesDone: Math.max(la.exercisesDone || 0, ra.exercisesDone || 0)
      };
    }
  }
  // Para dias tocados por deletedReviewLogIds, usa exatamente o total de logs ativos do dia (sem ressuscitar contagem desfeita)
  if (deletedReviewSet.size > 0) {
    for (const day of touchedReviewDays) {
      const prev = baseActivity[day];
      if (prev) {
        const localLegacyReviews = Math.max(
          0,
          (local.activity?.[day]?.reviews || 0) - (localRepresentedReviewsByDay[day] || 0)
        );
        const remoteLegacyReviews = Math.max(
          0,
          (remote.activity?.[day]?.reviews || 0) - (remoteRepresentedReviewsByDay[day] || 0)
        );
        baseActivity[day] = {
          ...prev,
          reviews: Math.max(localLegacyReviews, remoteLegacyReviews) +
            (archivedReviewsByDay[day] || 0) + (activeReviewsByDay[day] || 0)
        };
      }
    }
  }
  const activity = syncActivityWithEvents(baseActivity, mergedEvents, historicalRollup?.archivedDailyByDate, historicalRollup?.archivedRecordDeltas);

  // 5. Dicionário pessoal unificado (respeitando tombstones deletedLexiconWords + vence mais recente)
  const deletedLexSet = new Set<string>([
    ...(local.deletedLexiconWords || []),
    ...(remote.deletedLexiconWords || [])
  ]);
  const lexicon: Record<string, LexiconEntry> = {};
  for (const [word, le] of Object.entries(local.lexicon || {})) {
    if (!deletedLexSet.has(word)) lexicon[word] = le;
  }
  for (const [word, re] of Object.entries(remote.lexicon || {})) {
    if (deletedLexSet.has(word)) continue;
    const le = lexicon[word];
    if (!le) {
      lexicon[word] = re;
    } else {
      const winner = newerTime(re.updatedAt, le.updatedAt) >= 0 ? re : le;
      const examples = [...le.examples, ...re.examples]
        .filter((ex, i, arr) => arr.findIndex((o) => o.en === ex.en) === i)
        .slice(0, 8);
      // Reconcilia sentidos estruturados por id
      const senseMap = new Map<string, NonNullable<LexiconEntry['structuredSenses']>[number]>();
      for (const s of [...(le.structuredSenses || []), ...(re.structuredSenses || [])]) {
        const cur = senseMap.get(s.id);
        if (!cur || newerTime(s.updatedAt, cur.updatedAt) > 0) senseMap.set(s.id, s);
      }
      lexicon[word] = {
        ...winner,
        exposures: Math.max(le.exposures, re.exposures),
        examples,
        structuredSenses: senseMap.size ? Array.from(senseMap.values()) : winner.structuredSenses
      };
    }
  }

  // 6. Caderno de erros (por questionId, considerando tanto lastSeenAt quanto lastReviewedAt!)
  const errorActivityTime = (e: ErrorNotebookEntry) =>
    Math.max(
      e.lastSeenAt ? new Date(e.lastSeenAt).getTime() || 0 : 0,
      e.lastReviewedAt ? new Date(e.lastReviewedAt).getTime() || 0 : 0
    );
  const errorNotebook: Record<string, ErrorNotebookEntry> = { ...(local.errorNotebook || {}) };
  for (const [qid, re] of Object.entries(remote.errorNotebook || {})) {
    const le = errorNotebook[qid];
    if (!le || errorActivityTime(re) > errorActivityTime(le)) {
      errorNotebook[qid] = le ? { ...re, count: Math.max(le.count, re.count) } : re;
    } else {
      errorNotebook[qid] = { ...le, count: Math.max(le.count, re.count) };
    }
  }

  // 7. Minha Imersão (por id, respeitando tombstones deletedImmersionIds)
  const deletedImmSet = new Set<string>([
    ...(local.deletedImmersionIds || []),
    ...(remote.deletedImmersionIds || [])
  ]);
  const immMap = new Map<string, ImmersionRecord>();
  for (const it of local.immersionLog || []) {
    if (!deletedImmSet.has(it.id)) immMap.set(it.id, it);
  }
  for (const it of remote.immersionLog || []) {
    if (deletedImmSet.has(it.id)) continue;
    const cur = immMap.get(it.id);
    if (!cur || newerTime(it.updatedAt, cur.updatedAt) > 0) immMap.set(it.id, it);
  }

  // 8. Textos salvos, bookmarks, posições de mídia, feedback, caixa de captura, pausas e campanha (com tombstones — Seção 7.3)
  const deletedSavedTextSet = new Set<string>([
    ...(local.deletedSavedTextIds || []),
    ...(remote.deletedSavedTextIds || [])
  ]);
  const textMap = new Map<string, AppState['savedTexts'][number]>();
  for (const t of local.savedTexts || []) {
    if (!deletedSavedTextSet.has(t.id)) textMap.set(t.id, t);
  }
  for (const t of remote.savedTexts || []) {
    if (!deletedSavedTextSet.has(t.id) && !textMap.has(t.id)) textMap.set(t.id, t);
  }

  const evals = { ...(local.evals || {}) };
  for (const [mKey, ev] of Object.entries(remote.evals || {})) {
    const m = Number(mKey);
    evals[m] = remoteIsNewer ? { ...(evals[m] || {}), ...ev } : { ...ev, ...(evals[m] || {}) };
  }

  const readingBookmarks: AppState['readingBookmarks'] = { ...(local.readingBookmarks || {}) };
  for (const [tid, rb] of Object.entries(remote.readingBookmarks || {})) {
    const lb = readingBookmarks[tid];
    if (!lb || newerTime(rb.updatedAt, lb.updatedAt) > 0) {
      readingBookmarks[tid] = rb;
    }
  }

  const mediaPositions: AppState['mediaPositions'] = { ...(local.mediaPositions || {}) };
  for (const [mk, rp] of Object.entries(remote.mediaPositions || {})) {
    const lp = mediaPositions[mk];
    if (!lp || newerTime(rp.updatedAt, lp.updatedAt) > 0) {
      mediaPositions[mk] = rp;
    }
  }

  const recommendationFeedback: AppState['recommendationFeedback'] = { ...(local.recommendationFeedback || {}) };
  for (const [rk, rf] of Object.entries(remote.recommendationFeedback || {})) {
    const lf = recommendationFeedback[rk];
    if (!lf || newerTime(rf.at, lf.at) > 0) {
      recommendationFeedback[rk] = rf;
    }
  }

  const sessionTrackedSec: Record<string, number> = { ...(local.sessionTrackedSec || {}) };
  for (const [sid, sec] of Object.entries(remote.sessionTrackedSec || {})) {
    sessionTrackedSec[sid] = Math.max(sessionTrackedSec[sid] || 0, sec || 0);
  }

  const storyProgress: NonNullable<AppState['storyProgress']> = { ...(local.storyProgress || {}) };
  for (const [chId, sp] of Object.entries(remote.storyProgress || {})) {
    const cur = storyProgress[chId];
    if (!cur || newerTime(sp.completedAt, cur.completedAt) > 0) storyProgress[chId] = sp;
  }

  const deletedQuickInboxSet = new Set<string>([
    ...(local.deletedQuickInboxIds || []),
    ...(remote.deletedQuickInboxIds || [])
  ]);
  const inboxMap = new Map<string, NonNullable<AppState['quickInbox']>[number]>();
  for (const item of local.quickInbox || []) {
    if (!deletedQuickInboxSet.has(item.id)) inboxMap.set(item.id, item);
  }
  for (const item of remote.quickInbox || []) {
    if (deletedQuickInboxSet.has(item.id)) continue;
    const cur = inboxMap.get(item.id);
    if (!cur || newerTime(item.updatedAt || item.createdAt, cur.updatedAt || cur.createdAt) > 0) {
      inboxMap.set(item.id, item);
    }
  }

  const deletedPauseSet = new Set<string>([
    ...(local.deletedPauseIds || []),
    ...(remote.deletedPauseIds || [])
  ]);
  const pauseMap = new Map<string, NonNullable<AppState['pausePeriods']>[number]>();
  for (const p of local.pausePeriods || []) {
    if (!deletedPauseSet.has(p.id)) pauseMap.set(p.id, p);
  }
  for (const p of remote.pausePeriods || []) {
    if (!deletedPauseSet.has(p.id)) pauseMap.set(p.id, p);
  }

  // Deriva knownWords do lexicon reconciliado
  const knownSet = new Set<string>();
  for (const [word, entry] of Object.entries(lexicon)) {
    if (entry.status === 'familiar' || entry.status === 'consolidated') {
      knownSet.add(word);
    }
  }
  for (const raw of [...(local.knownWords || []), ...(remote.knownWords || [])]) {
    const w = raw.trim().toLowerCase();
    if (!w || deletedLexSet.has(w)) continue;
    if (!lexicon[w]) knownSet.add(w);
  }
  const knownWords = Array.from(knownSet);
  const placementHistory = dedupeById(local.placementHistory, remote.placementHistory, 100);
  const latestPlacement = placementHistory[0] || primary.placement || local.placement || remote.placement;

  return {
    ...primary,
    version: Math.max(local.version || 0, remote.version || 0, 7),
    rev: Math.max(local.rev || 0, remote.rev || 0),
    cardsInitialized: Boolean(
      local.cardsInitialized ||
        remote.cardsInitialized ||
        cardMap.size > 0 ||
        deletedSet.size > 0
    ),
    updatedAt: newerTime(local.updatedAt, remote.updatedAt) >= 0 ? local.updatedAt : remote.updatedAt,
    done,
    sessionDoneTombstones,
    sessionRecords,
    stepDone,
    stepDoneUpdatedAt,
    notes,
    notesUpdatedAt,
    quiz,
    quizUpdatedAt,
    quizTombstones,
    evals,
    cards: Array.from(cardMap.values()),
    deletedCardIds: Array.from(deletedSet),
    deletedLexiconWords: Array.from(deletedLexSet),
    deletedImmersionIds: Array.from(deletedImmSet),
    deletedReviewLogIds: Array.from(deletedReviewSet),
    deletedPauseIds: Array.from(deletedPauseSet),
    deletedQuickInboxIds: Array.from(deletedQuickInboxSet),
    deletedSavedTextIds: Array.from(deletedSavedTextSet),
    sessionTrackedSec,
    activityEvents: mergedEvents,
    reviewLogs: mergedReviewLogs,
    activity,
    bestWpm: Math.max(local.bestWpm || 0, remote.bestWpm || 0),
    bestReadingWpm: Math.max(local.bestReadingWpm || 0, remote.bestReadingWpm || 0),
    wordsReadTotal: Math.max(local.wordsReadTotal || 0, remote.wordsReadTotal || 0),
    knownWords,
    lexicon,
    placement: latestPlacement,
    placementHistory,
    assessments: dedupeById(local.assessments, remote.assessments),
    exerciseAttempts: dedupeById(local.exerciseAttempts, remote.exerciseAttempts).filter(
      (a) => !mergedArchivedIds[archiveRecordKey('exerciseAttempts', stableArchiveRecordId('exerciseAttempts', a))]
    ),
    errorNotebook,
    readingHistory: dedupeById(local.readingHistory, remote.readingHistory).filter(
      (r) => !mergedArchivedIds[archiveRecordKey('readingHistory', stableArchiveRecordId('readingHistory', r))]
    ),
    subtitleHistory: dedupeById(local.subtitleHistory, remote.subtitleHistory).filter(
      (s) => !mergedArchivedIds[archiveRecordKey('subtitleHistory', stableArchiveRecordId('subtitleHistory', s))]
    ),
    listeningHistory: dedupeById(local.listeningHistory || [], remote.listeningHistory || []).filter(
      (l) => !mergedArchivedIds[archiveRecordKey('listeningHistory', stableArchiveRecordId('listeningHistory', l))]
    ),
    historicalRollup,
    readingBookmarks,
    immersionLog: Array.from(immMap.values()).sort((a, b) => newerTime(b.updatedAt, a.updatedAt)),
    mediaPositions,
    recommendationFeedback,
    quickInbox: Array.from(inboxMap.values())
      .filter((i) => !mergedArchivedIds[archiveRecordKey('quickInbox', stableArchiveRecordId('quickInbox', i))])
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
    autonomyChallenges: dedupeById(local.autonomyChallenges, remote.autonomyChallenges),
    storyProgress,
    pausePeriods: Array.from(pauseMap.values()),
    activeTimer: local.activeTimer?.startedAt
      ? local.activeTimer
      : remoteIsNewer
        ? remote.activeTimer
        : local.activeTimer,
    savedTexts: Array.from(textMap.values())
  };
}

// =============================================================================
// VALIDAÇÃO ESTRITA DE BACKUP JSON + AUTO-BACKUP PRÉ-RESTAURAÇÃO + EPUBs + CSV
// =============================================================================
export interface BackupPreview {
  format: string;
  exportedAt?: string;
  sessionsDone: number;
  cardsCount: number;
  lexiconCount: number;
  attemptsCount: number;
  errorsCount: number;
  immersionCount: number;
  savedTextsCount: number;
  eventsCount: number;
  epubBooksCount: number;
  archivedCount: number;
  warnings: string[];
  parsedState: Partial<AppState>;
  epubBooks?: ParsedEpubBook[];
  archivedRecords?: ArchivedRecordRow[];
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function isValidIsoDateStr(v: unknown): boolean {
  if (typeof v !== 'string' || v.length < 10) return false;
  return !Number.isNaN(new Date(v).getTime());
}

function validateBackupState(raw: Record<string, unknown>): string[] {
  const warnings: string[] = [];

  if (raw.done !== undefined) {
    if (!isPlainObject(raw.done)) throw new Error('Campo "done" inválido: esperado objeto de sessões.');
    for (const [k, v] of Object.entries(raw.done)) {
      if (!ISO_DAY_RE.test(k)) warnings.push(`Chave de sessão fora do padrão YYYY-MM-DD ignorável: ${k}`);
      if (typeof v !== 'boolean') throw new Error(`Valor inválido em "done.${k}": esperado booleano.`);
    }
  }

  if (raw.cards !== undefined) {
    if (!Array.isArray(raw.cards)) throw new Error('Campo "cards" inválido: esperada lista de cartões.');
    const seenIds = new Set<string>();
    for (let i = 0; i < raw.cards.length; i++) {
      const c = raw.cards[i];
      if (!isPlainObject(c)) throw new Error(`Cartão #${i + 1} corrompido (não é objeto).`);
      if (typeof c.id !== 'string' || !c.id.trim()) throw new Error(`Cartão #${i + 1} sem "id" válido.`);
      if (seenIds.has(c.id)) throw new Error(`ID de cartão duplicado no backup: "${c.id}".`);
      seenIds.add(c.id);
      if (typeof c.term !== 'string' || !c.term.trim()) throw new Error(`Cartão "${c.id}" sem "term".`);
      if (typeof c.meaning !== 'string') throw new Error(`Cartão "${c.id}" com "meaning" inválido.`);
      if (typeof c.state !== 'number' || ![0, 1, 2, 3].includes(c.state)) {
        throw new Error(`Cartão "${c.id}" com "state" FSRS inválido (${String(c.state)}).`);
      }
      if (c.due !== undefined && !isValidIsoDateStr(c.due)) {
        throw new Error(`Cartão "${c.id}" com data "due" inválida.`);
      }
      if (c.lastReview !== undefined && c.lastReview !== null && !isValidIsoDateStr(c.lastReview)) {
        throw new Error(`Cartão "${c.id}" com data "lastReview" inválida.`);
      }
      for (const numField of ['stability', 'difficulty', 'reps', 'lapses'] as const) {
        if (c[numField] !== undefined && (typeof c[numField] !== 'number' || !Number.isFinite(c[numField] as number) || (c[numField] as number) < 0)) {
          throw new Error(`Cartão "${c.id}" com campo numérico "${numField}" inválido.`);
        }
      }
    }
  }

  if (raw.activity !== undefined) {
    if (!isPlainObject(raw.activity)) throw new Error('Campo "activity" inválido: esperado mapa por data.');
    for (const [day, val] of Object.entries(raw.activity)) {
      if (!ISO_DAY_RE.test(day)) throw new Error(`Chave de data inválida em "activity": "${day}".`);
      if (!isPlainObject(val)) throw new Error(`Registro de atividade corrompido no dia ${day}.`);
      for (const numKey of ['studyMin', 'immersionMin', 'reviews', 'wordsRead'] as const) {
        if (val[numKey] !== undefined && (typeof val[numKey] !== 'number' || !Number.isFinite(val[numKey] as number) || (val[numKey] as number) < 0)) {
          throw new Error(`Valor numérico inválido em activity.${day}.${numKey}.`);
        }
      }
    }
  }

  if (raw.activityEvents !== undefined) {
    if (!Array.isArray(raw.activityEvents)) throw new Error('Campo "activityEvents" inválido: esperada lista.');
    for (let i = 0; i < raw.activityEvents.length; i++) {
      const ev = raw.activityEvents[i];
      if (!isPlainObject(ev) || typeof ev.id !== 'string' || !ev.id.trim()) {
        throw new Error(`Evento de atividade #${i + 1} sem identificador válido.`);
      }
      if (typeof ev.date !== 'string' || !ISO_DAY_RE.test(ev.date)) {
        throw new Error(`Evento "${ev.id}" com data inválida.`);
      }
      if (typeof ev.durationMin !== 'number' || !Number.isFinite(ev.durationMin) || ev.durationMin < 0) {
        throw new Error(`Evento "${ev.id}" com duração inválida.`);
      }
      if (ev.durationSec !== undefined && (typeof ev.durationSec !== 'number' || !Number.isFinite(ev.durationSec) || ev.durationSec < 0)) {
        throw new Error(`Evento "${ev.id}" com duração em segundos inválida.`);
      }
    }
  }

  if (raw.settings !== undefined) {
    if (!isPlainObject(raw.settings)) throw new Error('Campo "settings" inválido.');
    const s = raw.settings;
    if (s.fontScale !== undefined && (typeof s.fontScale !== 'number' || s.fontScale < 12 || s.fontScale > 32)) {
      throw new Error('Configuração "fontScale" fora dos limites válidos (12–32).');
    }
    if (s.audioRate !== undefined && (typeof s.audioRate !== 'number' || s.audioRate < 0.5 || s.audioRate > 2.0)) {
      throw new Error('Configuração "audioRate" fora dos limites válidos (0.5–2.0).');
    }
    if (s.dailyNewCardLimit !== undefined && (typeof s.dailyNewCardLimit !== 'number' || s.dailyNewCardLimit < 0 || s.dailyNewCardLimit > 200)) {
      throw new Error('Configuração "dailyNewCardLimit" inválida.');
    }
    for (const mapField of ['standardDurations', 'expressDurations', 'masteryThresholds'] as const) {
      if (s[mapField] !== undefined && !isPlainObject(s[mapField])) {
        throw new Error(`Configuração "${mapField}" inválida: esperado objeto.`);
      }
    }
  }

  const recordFields = [
    'stepDone', 'notes', 'quiz', 'evals', 'stepDoneUpdatedAt', 'notesUpdatedAt', 'quizUpdatedAt',
    'quizTombstones', 'sessionDoneTombstones', 'sessionRecords', 'sessionTrackedSec', 'errorNotebook',
    'readingBookmarks', 'mediaPositions', 'recommendationFeedback', 'storyProgress', 'historicalRollup'
  ] as const;
  for (const field of recordFields) {
    if (raw[field] !== undefined && raw[field] !== null && !isPlainObject(raw[field])) {
      throw new Error(`Campo "${field}" inválido: esperado objeto.`);
    }
  }

  for (const field of [
    'sessionRecords', 'errorNotebook', 'readingBookmarks', 'mediaPositions',
    'recommendationFeedback', 'storyProgress'
  ] as const) {
    const map = raw[field];
    if (!isPlainObject(map)) continue;
    for (const [key, value] of Object.entries(map)) {
      if (!isPlainObject(value)) {
        throw new Error(`Registro "${key}" inválido em "${field}": esperado objeto.`);
      }
    }
  }

  const arrayFields = [
    'deletedCardIds', 'deletedLexiconWords', 'deletedImmersionIds', 'deletedReviewLogIds', 'deletedPauseIds',
    'deletedQuickInboxIds', 'deletedSavedTextIds', 'exerciseAttempts', 'reviewLogs', 'readingHistory',
    'subtitleHistory', 'listeningHistory', 'savedTexts', 'quickInbox', 'pausePeriods', 'autonomyChallenges',
    'placementHistory', 'assessments', 'immersionLog'
  ] as const;
  for (const field of arrayFields) {
    if (raw[field] !== undefined && !Array.isArray(raw[field])) {
      throw new Error(`Campo "${field}" inválido: esperada lista.`);
    }
  }

  for (const field of [
    'exerciseAttempts', 'reviewLogs', 'readingHistory', 'subtitleHistory', 'listeningHistory',
    'savedTexts', 'quickInbox', 'pausePeriods', 'autonomyChallenges', 'placementHistory', 'assessments', 'immersionLog'
  ] as const) {
    const values = raw[field];
    if (!Array.isArray(values)) continue;
    values.forEach((value, index) => {
      if (!isPlainObject(value)) throw new Error(`Registro #${index + 1} em "${field}" inválido: esperado objeto.`);
      if (field === 'exerciseAttempts' && !isValidIsoDateStr(value.at)) {
        throw new Error(`Tentativa #${index + 1} com data inválida.`);
      }
      if (field === 'reviewLogs' && (!isValidIsoDateStr(value.at) || typeof value.cardId !== 'string' || typeof value.rating !== 'number')) {
        throw new Error(`Revisão #${index + 1} inválida.`);
      }
    });
  }

  if (raw.activeTimer !== undefined && raw.activeTimer !== null && !isPlainObject(raw.activeTimer)) {
    throw new Error('Campo "activeTimer" inválido: esperado objeto ou null.');
  }

  if (raw.lexicon !== undefined) {
    if (!isPlainObject(raw.lexicon)) throw new Error('Campo "lexicon" inválido: esperado dicionário de palavras.');
    for (const [word, entry] of Object.entries(raw.lexicon)) {
      if (!isPlainObject(entry)) throw new Error(`Entrada do dicionário "${word}" inválida: esperado objeto.`);
      if (entry.word !== undefined && typeof entry.word !== 'string') {
        throw new Error(`Campo "word" da entrada "${word}" inválido.`);
      }
      if (entry.senses !== undefined && !Array.isArray(entry.senses)) {
        throw new Error(`Sentidos legados da entrada "${word}" inválidos: esperada lista.`);
      }
      if (entry.examples !== undefined && !Array.isArray(entry.examples)) {
        throw new Error(`Exemplos da entrada "${word}" inválidos: esperada lista.`);
      }
      if (entry.structuredSenses !== undefined && !Array.isArray(entry.structuredSenses)) {
        throw new Error(`Sentidos da entrada "${word}" inválidos: esperada lista.`);
      }
    }
  }

  const rollup = raw.historicalRollup;
  if (isPlainObject(rollup)) {
    for (const field of ['archivedRecordIds', 'archivedRecordDeltas', 'archivedDailyByDate', 'archivedBySkill'] as const) {
      if (rollup[field] !== undefined && rollup[field] !== null && !isPlainObject(rollup[field])) {
        throw new Error(`Campo "historicalRollup.${field}" inválido: esperado objeto.`);
      }
    }
    if (isPlainObject(rollup.archivedDailyByDate)) {
      for (const [day, daily] of Object.entries(rollup.archivedDailyByDate)) {
        if (!ISO_DAY_RE.test(day) || !isPlainObject(daily)) throw new Error(`Resumo histórico inválido para ${day}.`);
        for (const key of ['timedMin', 'manualMin', 'independentMin', 'immersionMin', 'plannedMin', 'studyMin', 'timedSec', 'manualSec', 'independentSec', 'immersionSec', 'studySec']) {
          const value = daily[key];
          if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)) {
            throw new Error(`Valor inválido em historicalRollup.archivedDailyByDate.${day}.${key}.`);
          }
        }
      }
    }
    if (isPlainObject(rollup.archivedBySkill)) {
      for (const [skillId, summary] of Object.entries(rollup.archivedBySkill)) {
        if (!isPlainObject(summary)) throw new Error(`Resumo histórico inválido para habilidade ${skillId}.`);
        for (const key of ['distinctValidDays', 'distinctPassDays', 'unseenCorrectQuestionIds', 'recentValidAttempts'] as const) {
          if (summary[key] !== undefined && !Array.isArray(summary[key])) {
            throw new Error(`Campo historicalRollup.archivedBySkill.${skillId}.${key} inválido.`);
          }
        }
        if (summary.lastQuestionDayById !== undefined && !isPlainObject(summary.lastQuestionDayById)) {
          throw new Error(`Campo historicalRollup.archivedBySkill.${skillId}.lastQuestionDayById inválido.`);
        }
        for (const key of ['lastValidAt', 'lastInteractionAt', 'lastIndependentCorrectAt', 'firstRetentionEvidenceAt', 'lastRetentionEvidenceAt'] as const) {
          if (summary[key] !== undefined && !isValidIsoDateStr(summary[key])) {
            throw new Error(`Data inválida em historicalRollup.archivedBySkill.${skillId}.${key}.`);
          }
        }
        if (Array.isArray(summary.recentValidAttempts)) {
          for (const attempt of summary.recentValidAttempts) {
            if (!isPlainObject(attempt) || !isValidIsoDateStr(attempt.at)) {
              throw new Error(`Tentativa arquivada inválida em historicalRollup.archivedBySkill.${skillId}.`);
            }
          }
        }
      }
    }
    if (isPlainObject(rollup.archivedRecordIds)) {
      for (const [key, value] of Object.entries(rollup.archivedRecordIds)) {
        if (value !== true || !key.includes('::')) throw new Error(`Identificador arquivado inválido: ${key}.`);
      }
    }
    if (isPlainObject(rollup.archivedRecordDeltas)) {
      const buckets = new Set(['activityEvents', 'exerciseAttempts', 'reviewLogs', 'readingHistory', 'subtitleHistory', 'listeningHistory', 'quickInbox', 'savedTexts']);
      for (const [key, delta] of Object.entries(rollup.archivedRecordDeltas)) {
        if (!key.includes('::') || !isPlainObject(delta) || typeof delta.bucket !== 'string' || !buckets.has(delta.bucket) || !isPlainObject(delta.record)) {
          throw new Error(`Delta de arquivo histórico inválido: ${key}.`);
        }
        if (delta.bucket === 'activityEvents') {
          const record = delta.record;
          if (typeof record.id !== 'string' || typeof record.date !== 'string' || !ISO_DAY_RE.test(record.date) ||
              (record.durationSec !== undefined && (typeof record.durationSec !== 'number' || !Number.isFinite(record.durationSec) || record.durationSec < 0))) {
            throw new Error(`Evento inválido em historicalRollup.archivedRecordDeltas.${key}.`);
          }
        }
        if (delta.bucket === 'exerciseAttempts' &&
            (typeof delta.record.id !== 'string' || typeof delta.record.skillId !== 'string' ||
             typeof delta.record.questionId !== 'string' || !isValidIsoDateStr(delta.record.at))) {
          throw new Error(`Tentativa inválida em historicalRollup.archivedRecordDeltas.${key}.`);
        }
        if (delta.bucket === 'reviewLogs' &&
            (typeof delta.record.id !== 'string' || typeof delta.record.cardId !== 'string' || !isValidIsoDateStr(delta.record.at))) {
          throw new Error(`Revisão inválida em historicalRollup.archivedRecordDeltas.${key}.`);
        }
      }
    }
  }

  return warnings;
}

function validateEpubBooks(rawBooks: unknown): ParsedEpubBook[] {
  if (!Array.isArray(rawBooks)) throw new Error('Campo "epubBooks" inválido no backup.');
  const out: ParsedEpubBook[] = [];
  for (let i = 0; i < rawBooks.length; i++) {
    const b = rawBooks[i];
    if (!isPlainObject(b) || typeof b.id !== 'string' || typeof b.title !== 'string' || !Array.isArray(b.chapters)) {
      throw new Error(`Livro EPUB #${i + 1} corrompido no arquivo de backup.`);
    }
    out.push(b as unknown as ParsedEpubBook);
  }
  return out;
}

export function parseAndPreviewBackup(rawJson: string): BackupPreview {
  let data: unknown;
  try {
    data = JSON.parse(rawJson);
  } catch {
    throw new Error('Arquivo JSON corrompido ou com sintaxe inválida.');
  }
  if (!isPlainObject(data)) {
    throw new Error('Arquivo JSON inválido: esperado objeto na raiz.');
  }

  let parsedState: Record<string, unknown> | null = null;
  let format = String(data.format || 'desconhecido');
  let epubBooks: ParsedEpubBook[] | undefined;
  let archivedRecords: ArchivedRecordRow[] | undefined;

  if (
    (data.format === 'ingles27_v7' || data.format === 'ingles27_v6' || data.format === 'ingles27_v5' || data.format === 'lexis27_v3') &&
    isPlainObject(data.state)
  ) {
    parsedState = data.state;
    if (data.epubBooks !== undefined) {
      epubBooks = validateEpubBooks(data.epubBooks);
    }
    if (Array.isArray(data.archivedRecords)) {
      archivedRecords = data.archivedRecords.filter(
        (r: unknown): r is ArchivedRecordRow =>
          isPlainObject(r) &&
          typeof r.id === 'string' &&
          typeof r.bucket === 'string' &&
          typeof r.recordId === 'string' &&
          typeof r.at === 'string'
      );
    }
  } else if (data.format === 'ingles27_v2' && isPlainObject(data.state)) {
    parsedState = {
      done: isPlainObject(data.state.done) ? data.state.done : {},
      notes: isPlainObject(data.state.notes) ? data.state.notes : {},
      evals: isPlainObject(data.state.evals) ? data.state.evals : {}
    };
  } else if (isPlainObject(data.done) && Array.isArray(data.cards)) {
    format = 'raw_state';
    parsedState = data;
  }

  if (!parsedState) {
    throw new Error('Formato de backup não reconhecido. Use um arquivo .json exportado pelo Inglês 2027.');
  }

  const warnings = validateBackupState(parsedState);
  const typed = parsedState as Partial<AppState>;
  const eventsCount = Array.isArray(typed.activityEvents)
    ? typed.activityEvents.filter((e: StudyActivityEvent) => !e.deleted).length
    : 0;

  return {
    format,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : typed.updatedAt,
    sessionsDone: Object.values(typed.done || {}).filter(Boolean).length,
    cardsCount: Array.isArray(typed.cards) ? typed.cards.length : 0,
    lexiconCount: Object.keys(typed.lexicon || {}).length || (typed.knownWords || []).length,
    attemptsCount: Array.isArray(typed.exerciseAttempts) ? typed.exerciseAttempts.length : 0,
    errorsCount: Object.keys(typed.errorNotebook || {}).length,
    immersionCount: Array.isArray(typed.immersionLog) ? typed.immersionLog.length : 0,
    savedTextsCount: Array.isArray(typed.savedTexts) ? typed.savedTexts.length : 0,
    eventsCount,
    epubBooksCount: epubBooks?.length || 0,
    archivedCount: archivedRecords?.length || 0,
    warnings,
    parsedState: typed,
    epubBooks,
    archivedRecords
  };
}

export function buildBackupJson(
  state: AppState,
  epubBooks?: ParsedEpubBook[],
  archivedRecords?: ArchivedRecordRow[]
): string {
  const payload: Record<string, unknown> = {
    format: 'ingles27_v7',
    exportedAt: new Date().toISOString(),
    state
  };
  if (epubBooks && epubBooks.length > 0) {
    payload.epubBooks = epubBooks;
  }
  if (archivedRecords && archivedRecords.length > 0) {
    payload.archivedRecords = archivedRecords;
  }
  return JSON.stringify(payload, null, 2);
}

export function savePreRestoreSafetyBackup(state: AppState): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(
      PRE_RESTORE_BACKUP_KEY,
      JSON.stringify({
        savedAt: new Date().toISOString(),
        state
      })
    );
  } catch {
    return false;
  }
  return true;
}

export function loadPreRestoreSafetyBackup(): { savedAt: string; state: Partial<AppState> } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(PRE_RESTORE_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (isPlainObject(parsed) && typeof parsed.savedAt === 'string' && isPlainObject(parsed.state)) {
      return { savedAt: parsed.savedAt, state: parsed.state as Partial<AppState> };
    }
    return null;
  } catch {
    return null;
  }
}

export function buildStatsCsv(state: AppState): string {
  const header =
    'data,estudo_real_min,cronometrado_min,manual_min,independente_min,planejado_min,imersao_min,revisoes_anki,palavras_lidas,exercicios';
  const days = Object.keys(state.activity || {}).sort();
  const rows = days.map((day) => {
    const a = state.activity[day];
    return [
      day,
      a?.studyMin || 0,
      a?.timedMin || 0,
      a?.manualMin || 0,
      a?.independentMin || 0,
      a?.plannedMin || 0,
      a?.immersionMin || 0,
      a?.reviews || 0,
      a?.wordsRead || 0,
      a?.exercisesDone || 0
    ].join(',');
  });
  return [header, ...rows].join('\n');
}
