import type {
  AppState,
  ArchivedDailyEffort,
  ArchivedRecordDelta,
  ArchivedSkillSummary,
  ExerciseAttempt,
  HistoricalRollup,
  ListeningHistoryEntry,
  QuickInboxItem,
  ReadingHistoryEntry,
  ReviewRecord,
  StudyActivityEvent,
  SubtitleHistoryEntry
} from '../types';
import type { ArchiveBucket } from './localDb';
import { computeDailyEffortSeconds, syncActivityWithEvents } from './activityLedger';
import { isoToSaoPauloDay } from './timezone';

export interface ArchivalLimits {
  activityEvents: number;
  exerciseAttempts: number;
  reviewLogs: number;
  readingHistory: number;
  subtitleHistory: number;
  listeningHistory: number;
  quickInbox: number;
}

export const DEFAULT_ARCHIVAL_LIMITS: ArchivalLimits = {
  activityEvents: 4000,
  exerciseAttempts: 5000,
  reviewLogs: 5000,
  readingHistory: 500,
  subtitleHistory: 500,
  listeningHistory: 500,
  quickInbox: 300
};

export function extendArchivedSkillSummary(
  previous: ArchivedSkillSummary | undefined,
  attempts: ExerciseAttempt[]
): ArchivedSkillSummary {
  const validAttempts = attempts.filter((attempt) =>
    typeof attempt.id === 'string' && typeof attempt.questionId === 'string' && typeof attempt.skillId === 'string' &&
    typeof attempt.at === 'string' && Number.isFinite(new Date(attempt.at).getTime())
  );
  const summary: ArchivedSkillSummary = {
    attempts: previous?.attempts || 0,
    validAttempts: previous?.validAttempts || 0,
    correct: previous?.correct || 0,
    firstTryCorrect: previous?.firstTryCorrect || 0,
    unseenCorrect: previous?.unseenCorrect || 0,
    lastValidAt: previous?.lastValidAt,
    lastInteractionAt: previous?.lastInteractionAt,
    lastIndependentCorrectAt: previous?.lastIndependentCorrectAt,
    firstRetentionEvidenceAt: previous?.firstRetentionEvidenceAt,
    lastRetentionEvidenceAt: previous?.lastRetentionEvidenceAt,
    distinctValidDays: [...(previous?.distinctValidDays || [])],
    distinctPassDays: [...(previous?.distinctPassDays || [])],
    unseenCorrectQuestionIds: [...(previous?.unseenCorrectQuestionIds || [])],
    lastQuestionDayById: { ...(previous?.lastQuestionDayById || {}) },
    recentValidAttempts: (previous?.recentValidAttempts || []).filter((attempt) =>
      typeof attempt?.id === 'string' && typeof attempt.at === 'string' && Number.isFinite(new Date(attempt.at).getTime())
    )
  };
  const validDays = new Set(summary.distinctValidDays);
  const passDays = new Set(summary.distinctPassDays);
  const unseenIds = new Set(summary.unseenCorrectQuestionIds);
  const legacyUnseen = Math.max(0, summary.unseenCorrect - unseenIds.size);
  const questionDays = summary.lastQuestionDayById!;
  const recentById = new Map(summary.recentValidAttempts!.map((attempt) => [attempt.id, attempt]));

  const sorted = [...validAttempts].sort((a, b) => a.at.localeCompare(b.at));
  for (const attempt of sorted) {
    const day = isoToSaoPauloDay(attempt.at);
    const previousDay = questionDays[attempt.questionId];
    const unseen = previousDay === undefined;
    summary.attempts++;
    if (!summary.lastInteractionAt || attempt.at > summary.lastInteractionAt) summary.lastInteractionAt = attempt.at;
    if (!attempt.revealedBeforeAnswer) {
      summary.validAttempts++;
      validDays.add(day);
      if (!summary.lastValidAt || attempt.at > summary.lastValidAt) summary.lastValidAt = attempt.at;
      if (attempt.correct) {
        summary.correct++;
        if (attempt.firstAttempt) summary.firstTryCorrect = (summary.firstTryCorrect || 0) + 1;
        const independent = !attempt.usedHint && !attempt.usedTranslation;
        if (independent && unseen) unseenIds.add(attempt.questionId);
        if (independent) {
          if (!summary.lastIndependentCorrectAt || attempt.at > summary.lastIndependentCorrectAt) {
            summary.lastIndependentCorrectAt = attempt.at;
          }
          if (unseen || (previousDay !== undefined && day > previousDay)) {
            passDays.add(day);
            if (!summary.firstRetentionEvidenceAt || attempt.at < summary.firstRetentionEvidenceAt) {
              summary.firstRetentionEvidenceAt = attempt.at;
            }
            if (!summary.lastRetentionEvidenceAt || attempt.at > summary.lastRetentionEvidenceAt) {
              summary.lastRetentionEvidenceAt = attempt.at;
            }
          }
        }
      }
      recentById.set(attempt.id, attempt);
    }
    // Archival batches can arrive out of order from offline devices. Never move
    // the per-question chronology backwards when merging a late older batch.
    if (previousDay === undefined || day > previousDay) questionDays[attempt.questionId] = day;
  }

  summary.unseenCorrect = legacyUnseen + unseenIds.size;
  summary.distinctValidDays = Array.from(validDays).sort();
  summary.distinctPassDays = Array.from(passDays).sort();
  summary.unseenCorrectQuestionIds = Array.from(unseenIds);
  summary.lastQuestionDayById = questionDays;
  summary.recentValidAttempts = Array.from(recentById.values())
    .sort((a, b) => a.at.localeCompare(b.at))
    .slice(-12);
  return summary;
}

export interface ArchivalPlanBatch<T = Record<string, unknown>> {
  bucket: ArchiveBucket;
  records: T[];
  recordIds: string[];
  recordKeys: string[]; // `${bucket}::${recordId}`
}

export function stableArchiveRecordId(
  bucket: ArchiveBucket,
  rec: { id?: string; at?: string; endedAt?: string; createdAt?: string; cardId?: string; questionId?: string; date?: string }
): string {
  if (rec.id && String(rec.id).trim()) return String(rec.id).trim();
  const base = rec.at || rec.endedAt || rec.createdAt || rec.date || 'unknown';
  const extra = rec.cardId || rec.questionId || '';
  return `${bucket}-${base}-${extra}`;
}

export function archiveRecordKey(bucket: ArchiveBucket, recordId: string): string {
  return `${bucket}::${recordId}`;
}

function compactArchivedRecord(bucket: ArchiveBucket, record: Record<string, unknown>): Record<string, unknown> {
  const fields: Record<ArchiveBucket, string[]> = {
    activityEvents: ['id', 'kind', 'date', 'startedAt', 'endedAt', 'durationSec', 'durationMin', 'plannedMin', 'deleted', 'version', 'updatedAt', 'contentId', 'sessionId'],
    exerciseAttempts: ['id', 'questionId', 'skillId', 'level', 'at', 'correct', 'pickedIndex', 'firstAttempt', 'revealedBeforeAnswer', 'usedHint', 'usedTranslation', 'responseSec'],
    reviewLogs: ['id', 'cardId', 'at', 'rating'],
    readingHistory: ['id', 'at', 'wordCount'],
    subtitleHistory: ['id', 'at'],
    listeningHistory: ['id', 'at'],
    quickInbox: ['id', 'createdAt', 'processed'],
    savedTexts: ['id', 'createdAt']
  };
  return Object.fromEntries(fields[bucket].filter((key) => record[key] !== undefined).map((key) => [key, record[key]]));
}

/**
 * 100% PURA: identifica quais registros excedem os limites ativos e ainda NÃO foram arquivados.
 * Nunca muta o estado, nunca descarta dados e nunca dispara efeitos colaterais de IndexedDB.
 */
export function planHistoryArchival(
  state: AppState,
  limits: Partial<ArchivalLimits> = {}
): ArchivalPlanBatch[] {
  const cfg: ArchivalLimits = { ...DEFAULT_ARCHIVAL_LIMITS, ...limits };
  const alreadyArchived = state.historicalRollup?.archivedRecordIds || {};
  const batches: ArchivalPlanBatch[] = [];

  const addBatch = <T extends { id?: string; at?: string; endedAt?: string; createdAt?: string; cardId?: string; questionId?: string; date?: string }>(
    bucket: ArchiveBucket,
    overflow: T[]
  ) => {
    const records: T[] = [];
    const recordIds: string[] = [];
    const recordKeys: string[] = [];
    const seen = new Set<string>();

    for (const r of overflow) {
      const id = stableArchiveRecordId(bucket, r);
      const key = archiveRecordKey(bucket, id);
      if (alreadyArchived[key] || seen.has(key)) continue;
      seen.add(key);
      records.push(r);
      recordIds.push(id);
      recordKeys.push(key);
    }

    if (records.length > 0) {
      batches.push({ bucket, records: records as unknown as Record<string, unknown>[], recordIds, recordKeys });
    }
  };

  const eventHighWater = cfg.activityEvents + Math.max(1, Math.min(200, Math.ceil(cfg.activityEvents * 0.05)));
  if ((state.activityEvents?.length || 0) > eventHighWater) {
    // Mantém os registros mais recentes em memória ativa; arquiva o excedente mais antigo
    const sorted = [...(state.activityEvents || [])].sort((a, b) =>
      (b.endedAt || b.date).localeCompare(a.endedAt || a.date)
    );
    addBatch('activityEvents', sorted.slice(cfg.activityEvents));
  }

  if ((state.exerciseAttempts?.length || 0) > cfg.exerciseAttempts) {
    const sorted = [...state.exerciseAttempts].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    addBatch('exerciseAttempts', sorted.slice(cfg.exerciseAttempts));
  }

  if ((state.reviewLogs?.length || 0) > cfg.reviewLogs) {
    const sorted = [...state.reviewLogs].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    addBatch('reviewLogs', sorted.slice(cfg.reviewLogs));
  }

  if ((state.readingHistory?.length || 0) > cfg.readingHistory) {
    const sorted = [...state.readingHistory].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    addBatch('readingHistory', sorted.slice(cfg.readingHistory));
  }

  if ((state.subtitleHistory?.length || 0) > cfg.subtitleHistory) {
    const sorted = [...state.subtitleHistory].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    addBatch('subtitleHistory', sorted.slice(cfg.subtitleHistory));
  }

  if ((state.listeningHistory?.length || 0) > cfg.listeningHistory) {
    const sorted = [...(state.listeningHistory || [])].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    addBatch('listeningHistory', sorted.slice(cfg.listeningHistory));
  }

  if ((state.quickInbox?.length || 0) > cfg.quickInbox) {
    const pending = (state.quickInbox || []).filter((i) => !i.processed);
    const processed = (state.quickInbox || [])
      .filter((i) => i.processed)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    const keepProcessedCount = Math.max(0, cfg.quickInbox - pending.length);
    addBatch('quickInbox', processed.slice(keepProcessedCount));
  }

  return batches;
}

/**
 * 100% PURA E IDEMPOTENTE: aplica APENAS lotes cuja persistência no IndexedDB já foi confirmada.
 * - Remove exatamente os IDs confirmados (preservando registros novos inseridos durante a gravação assíncrona).
 * - Preserva totais por data (`archivedDailyByDate`) e por habilidade (`archivedBySkill`) sem dupla contagem.
 * - Respeita `ev.deleted === true` (eventos excluídos são removidos sem inflar estatísticas).
 */
export function applyConfirmedArchival(
  state: AppState,
  confirmedBatches: ArchivalPlanBatch[],
  nowIso = new Date().toISOString()
): { state: AppState; archivedCount: number } {
  if (!confirmedBatches.length) return { state, archivedCount: 0 };

  const prev = state.historicalRollup;
  const archivedRecordIds: Record<string, true> = { ...(prev?.archivedRecordIds || {}) };
  const archivedRecordDeltas: Record<string, ArchivedRecordDelta> = { ...(prev?.archivedRecordDeltas || {}) };
  const archivedDailyByDate: Record<string, ArchivedDailyEffort> = {};
  for (const [d, v] of Object.entries(prev?.archivedDailyByDate || {})) {
    archivedDailyByDate[d] = { ...v };
  }
  const archivedBySkill: Record<string, ArchivedSkillSummary> = {};
  for (const [sk, v] of Object.entries(prev?.archivedBySkill || {})) {
    archivedBySkill[sk] = { ...v };
  }

  const rollup: HistoricalRollup = {
    archivedEvents: prev?.archivedEvents || 0,
    archivedStudyMin: prev?.archivedStudyMin || 0,
    archivedImmersionMin: prev?.archivedImmersionMin || 0,
    archivedAttempts: prev?.archivedAttempts || 0,
    archivedAttemptsCorrect: prev?.archivedAttemptsCorrect || 0,
    archivedReviews: prev?.archivedReviews || 0,
    archivedReviewsPass: prev?.archivedReviewsPass || 0,
    archivedReadings: prev?.archivedReadings || 0,
    archivedWordsRead: prev?.archivedWordsRead || 0,
    archivedSubtitles: prev?.archivedSubtitles || 0,
    archivedListening: prev?.archivedListening || 0,
    archivedRecordIds,
    archivedRecordDeltas,
    archivedDailyByDate,
    archivedBySkill,
    lastArchivedAt: prev?.lastArchivedAt
  };

  let next = state;
  let newlyArchived = 0;

  for (const batch of confirmedBatches) {
    const freshIds = new Set<string>();
    const freshRecords: Record<string, unknown>[] = [];

    for (let i = 0; i < batch.records.length; i++) {
      const id = batch.recordIds[i];
      const key = batch.recordKeys[i];
      if (archivedRecordIds[key]) continue; // idempotente!
      archivedRecordIds[key] = true;
      // These buckets only need the union count from archivedRecordIds. Keeping
      // per-item payloads for them duplicates IndexedDB data in every cloud push.
      if (
        batch.bucket === 'activityEvents' || batch.bucket === 'exerciseAttempts' ||
        batch.bucket === 'reviewLogs' || batch.bucket === 'readingHistory'
      ) {
        // This is still an unbounded per-record ledger for correctness-critical
        // contributions. Pruning it safely requires a checkpoint protocol that
        // proves every device has observed the same deterministic batch frontier;
        // until then, use immutable bucket/day/skill batch IDs plus per-device
        // acknowledgements rather than dropping deltas on a size threshold.
        archivedRecordDeltas[key] = {
          bucket: batch.bucket,
          record: compactArchivedRecord(batch.bucket, batch.records[i])
        };
      }
      freshIds.add(id);
      freshRecords.push(batch.records[i]);
      newlyArchived++;
    }

    if (!freshIds.size) continue;

    switch (batch.bucket) {
      case 'activityEvents': {
        const archivedEvs = freshRecords as unknown as StudyActivityEvent[];
        const dailySeconds = computeDailyEffortSeconds(archivedEvs);
        for (const [day, effort] of Object.entries(dailySeconds)) {
          const brk = {
            timedMin: Math.round(effort.timedSec / 60),
            manualMin: Math.round(effort.manualSec / 60),
            independentMin: Math.round(effort.independentSec / 60),
            immersionMin: Math.round(effort.immersionSec / 60),
            plannedMin: effort.plannedMin,
            studyMin: Math.round(effort.studySec / 60)
          };
          const cur = archivedDailyByDate[day] || {
            timedMin: 0,
            manualMin: 0,
            independentMin: 0,
            immersionMin: 0,
            plannedMin: 0,
            studyMin: 0
          };
          const curTimedSec = cur.timedSec ?? cur.timedMin * 60;
          const curManualSec = cur.manualSec ?? cur.manualMin * 60;
          const curIndependentSec = cur.independentSec ?? cur.independentMin * 60;
          const curImmersionSec = cur.immersionSec ?? cur.immersionMin * 60;
          const curStudySec = cur.studySec ?? cur.studyMin * 60;
          const nextTimedSec = curTimedSec + effort.timedSec;
          const nextManualSec = curManualSec + effort.manualSec;
          const nextIndependentSec = curIndependentSec + effort.independentSec;
          const nextImmersionSec = curImmersionSec + effort.immersionSec;
          const nextStudySec = curStudySec + effort.studySec;
          archivedDailyByDate[day] = {
            timedMin: Math.round(nextTimedSec / 60),
            manualMin: Math.round(nextManualSec / 60),
            independentMin: Math.round(nextIndependentSec / 60),
            immersionMin: Math.round(nextImmersionSec / 60),
            plannedMin: cur.plannedMin + brk.plannedMin,
            studyMin: Math.round(nextStudySec / 60),
            timedSec: nextTimedSec,
            manualSec: nextManualSec,
            independentSec: nextIndependentSec,
            immersionSec: nextImmersionSec,
            studySec: nextStudySec
          };
          rollup.archivedStudyMin += Math.round(nextStudySec / 60) - Math.round(curStudySec / 60);
          rollup.archivedImmersionMin += Math.round(nextImmersionSec / 60) - Math.round(curImmersionSec / 60);
        }
        for (const ev of archivedEvs) {
          if (!ev.deleted) rollup.archivedEvents++;
        }
        const remainingEvents = (next.activityEvents || []).filter(
          (ev) => !freshIds.has(stableArchiveRecordId('activityEvents', ev))
        );
        next = {
          ...next,
          activityEvents: remainingEvents,
          activity: syncActivityWithEvents(next.activity, remainingEvents, archivedDailyByDate)
        };
        break;
      }

      case 'exerciseAttempts': {
        const archivedAtts = freshRecords as unknown as ExerciseAttempt[];
        const bySkill: Record<string, ExerciseAttempt[]> = {};
        for (const attempt of archivedAtts) {
          rollup.archivedAttempts++;
          if (attempt.correct && !attempt.revealedBeforeAnswer) rollup.archivedAttemptsCorrect++;
          (bySkill[attempt.skillId] ||= []).push(attempt);
        }
        for (const [skillId, skillAttempts] of Object.entries(bySkill)) {
          archivedBySkill[skillId] = extendArchivedSkillSummary(archivedBySkill[skillId], skillAttempts);
        }
        next = {
          ...next,
          exerciseAttempts: next.exerciseAttempts.filter(
            (a) => !freshIds.has(stableArchiveRecordId('exerciseAttempts', a))
          )
        };
        break;
      }

      case 'reviewLogs': {
        const archivedLogs = freshRecords as unknown as ReviewRecord[];
        for (const log of archivedLogs) {
          rollup.archivedReviews++;
          if (log.rating >= 2) rollup.archivedReviewsPass++;
        }
        next = {
          ...next,
          reviewLogs: next.reviewLogs.filter(
            (l) => !freshIds.has(stableArchiveRecordId('reviewLogs', l))
          )
        };
        break;
      }

      case 'readingHistory': {
        const archivedReads = freshRecords as unknown as ReadingHistoryEntry[];
        for (const r of archivedReads) {
          rollup.archivedReadings++;
          rollup.archivedWordsRead += r.wordCount || 0;
        }
        next = {
          ...next,
          readingHistory: next.readingHistory.filter(
            (r) => !freshIds.has(stableArchiveRecordId('readingHistory', r))
          )
        };
        break;
      }

      case 'subtitleHistory': {
        const archivedSubs = freshRecords as unknown as SubtitleHistoryEntry[];
        rollup.archivedSubtitles += archivedSubs.length;
        next = {
          ...next,
          subtitleHistory: next.subtitleHistory.filter(
            (s) => !freshIds.has(stableArchiveRecordId('subtitleHistory', s))
          )
        };
        break;
      }

      case 'listeningHistory': {
        const archivedLst = freshRecords as unknown as ListeningHistoryEntry[];
        rollup.archivedListening += archivedLst.length;
        next = {
          ...next,
          listeningHistory: (next.listeningHistory || []).filter(
            (l) => !freshIds.has(stableArchiveRecordId('listeningHistory', l))
          )
        };
        break;
      }

      case 'quickInbox': {
        const archivedInbox = freshRecords as unknown as QuickInboxItem[];
        const idSet = new Set(archivedInbox.map((i) => stableArchiveRecordId('quickInbox', i)));
        next = {
          ...next,
          quickInbox: (next.quickInbox || []).filter(
            (i) => !idSet.has(stableArchiveRecordId('quickInbox', i))
          )
        };
        break;
      }

      default:
        break;
    }
  }

  if (newlyArchived > 0) {
    rollup.lastArchivedAt = nowIso;
    next = { ...next, historicalRollup: rollup };
  }

  return { state: next, archivedCount: newlyArchived };
}

export type PersistArchiveBatchFn = (
  bucket: ArchiveBucket,
  records: { id?: string; at?: string; endedAt?: string; createdAt?: string; date?: string }[]
) => Promise<number>;

type ArchiveRecordLike = {
  id?: string;
  at?: string;
  endedAt?: string;
  createdAt?: string;
  date?: string;
  cardId?: string;
  questionId?: string;
};

function activeRecordsForBucket(state: AppState, bucket: ArchiveBucket): ArchiveRecordLike[] {
  switch (bucket) {
    case 'activityEvents': return state.activityEvents || [];
    case 'exerciseAttempts': return state.exerciseAttempts || [];
    case 'reviewLogs': return state.reviewLogs || [];
    case 'readingHistory': return state.readingHistory || [];
    case 'subtitleHistory': return state.subtitleHistory || [];
    case 'listeningHistory': return state.listeningHistory || [];
    case 'quickInbox': return state.quickInbox || [];
    case 'savedTexts': return state.savedTexts || [];
  }
}

export function rebaseBatchToLatestState(batch: ArchivalPlanBatch, latest: AppState): ArchivalPlanBatch {
  const currentById = new Map<string, ArchiveRecordLike>();
  for (const record of activeRecordsForBucket(latest, batch.bucket)) {
    currentById.set(stableArchiveRecordId(batch.bucket, record), record);
  }

  const records: ArchiveRecordLike[] = [];
  const recordIds: string[] = [];
  const recordKeys: string[] = [];
  for (const id of batch.recordIds) {
    const key = archiveRecordKey(batch.bucket, id);
    if (latest.historicalRollup?.archivedRecordIds?.[key]) continue;
    const current = currentById.get(id);
    if (!current) continue;
    if (batch.bucket === 'quickInbox' && !(current as QuickInboxItem).processed) continue;
    records.push(current);
    recordIds.push(id);
    recordKeys.push(key);
  }
  return { ...batch, records, recordIds, recordKeys };
}

/**
 * Executa o arquivamento SOMENTE removendo do estado ativo os lotes cuja gravação
 * no IndexedDB foi confirmada (`written === batch.records.length`).
 * Se o IndexedDB falhar ou indisponível, nenhum registro é descartado!
 */
export async function runConfirmedArchival(
  state: AppState,
  persistBatch: PersistArchiveBatchFn,
  limits?: Partial<ArchivalLimits>,
  getLatestState?: () => AppState
): Promise<{
  confirmedBatches: ArchivalPlanBatch[];
  failedBuckets: ArchiveBucket[];
  archivedCount: number;
}> {
  const plan = planHistoryArchival(state, limits);
  if (!plan.length) {
    return { confirmedBatches: [], failedBuckets: [], archivedCount: 0 };
  }

  const confirmedBatches: ArchivalPlanBatch[] = [];
  const failedBuckets: ArchiveBucket[] = [];
  let archivedCount = 0;

  for (const batch of plan) {
    try {
      const written = await persistBatch(
        batch.bucket,
        batch.records as { id?: string; at?: string; endedAt?: string; createdAt?: string; date?: string }[]
      );
      if (written === batch.records.length) {
        let confirmedBatch = batch;
        let stableSnapshotFound = !getLatestState;
        if (getLatestState) {
          // IDB writes are async. A user may edit a record while the original
          // snapshot is being persisted; rebase and persist the newest snapshot
          // before allowing applyConfirmedArchival to remove it from active state.
          for (let retry = 0; retry < 4; retry++) {
            const rebased = rebaseBatchToLatestState(confirmedBatch, getLatestState());
            if (!rebased.records.length) {
              confirmedBatch = rebased;
              stableSnapshotFound = true;
              break;
            }
            const changed =
              rebased.records.length !== confirmedBatch.records.length ||
              rebased.records.some((record, index) => JSON.stringify(record) !== JSON.stringify(confirmedBatch.records[index]));
            if (!changed) {
              confirmedBatch = rebased;
              stableSnapshotFound = true;
              break;
            }
            const rebasedWritten = await persistBatch(
              batch.bucket,
              rebased.records as { id?: string; at?: string; endedAt?: string; createdAt?: string; date?: string }[]
            );
            if (rebasedWritten !== rebased.records.length) break;
            confirmedBatch = rebased;
          }
        }
        if (stableSnapshotFound && confirmedBatch.records.length > 0) {
          confirmedBatches.push(confirmedBatch);
          archivedCount += confirmedBatch.records.length;
        } else if (!stableSnapshotFound) {
          failedBuckets.push(batch.bucket);
        }
      } else {
        failedBuckets.push(batch.bucket);
      }
    } catch {
      failedBuckets.push(batch.bucket);
    }
  }

  return { confirmedBatches, failedBuckets, archivedCount };
}
