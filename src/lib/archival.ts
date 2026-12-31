import type {
  AppState,
  ArchivedDailyEffort,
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
import { computeDailyBreakdownFromEvents, syncActivityWithEvents } from './activityLedger';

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

  if ((state.activityEvents?.length || 0) > cfg.activityEvents) {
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
      freshIds.add(id);
      freshRecords.push(batch.records[i]);
      newlyArchived++;
    }

    if (!freshIds.size) continue;

    switch (batch.bucket) {
      case 'activityEvents': {
        const archivedEvs = freshRecords as unknown as StudyActivityEvent[];
        const daily = computeDailyBreakdownFromEvents(archivedEvs);
        for (const [day, brk] of Object.entries(daily)) {
          const cur = archivedDailyByDate[day] || {
            timedMin: 0,
            manualMin: 0,
            independentMin: 0,
            immersionMin: 0,
            plannedMin: 0,
            studyMin: 0
          };
          archivedDailyByDate[day] = {
            timedMin: cur.timedMin + brk.timedMin,
            manualMin: cur.manualMin + brk.manualMin,
            independentMin: cur.independentMin + brk.independentMin,
            immersionMin: cur.immersionMin + brk.immersionMin,
            plannedMin: cur.plannedMin + brk.plannedMin,
            studyMin: cur.studyMin + brk.studyMin
          };
          rollup.archivedStudyMin += brk.studyMin;
          rollup.archivedImmersionMin += brk.immersionMin;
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
        for (const att of archivedAtts) {
          rollup.archivedAttempts++;
          const isValid = !att.revealedBeforeAnswer;
          const isCorrectValid = att.correct && isValid;
          if (isCorrectValid) rollup.archivedAttemptsCorrect++;

          const sk = archivedBySkill[att.skillId] || {
            attempts: 0,
            validAttempts: 0,
            correct: 0,
            unseenCorrect: 0
          };
          sk.attempts++;
          if (isValid) {
            sk.validAttempts++;
            if (!sk.lastValidAt || att.at > sk.lastValidAt) sk.lastValidAt = att.at;
          }
          if (isCorrectValid) {
            sk.correct++;
            if (att.firstAttempt && !att.usedHint && !att.usedTranslation) sk.unseenCorrect++;
          }
          archivedBySkill[att.skillId] = sk;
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

/**
 * Executa o arquivamento SOMENTE removendo do estado ativo os lotes cuja gravação
 * no IndexedDB foi confirmada (`written === batch.records.length`).
 * Se o IndexedDB falhar ou indisponível, nenhum registro é descartado!
 */
export async function runConfirmedArchival(
  state: AppState,
  persistBatch: PersistArchiveBatchFn,
  limits?: Partial<ArchivalLimits>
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
        confirmedBatches.push(batch);
        archivedCount += written;
      } else {
        failedBuckets.push(batch.bucket);
      }
    } catch {
      failedBuckets.push(batch.bucket);
    }
  }

  return { confirmedBatches, failedBuckets, archivedCount };
}
