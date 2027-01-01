import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveTimeSegment,
  AppState,
  AutonomyChallengeRecord,
  DeckName,
  ErrorCause,
  ErrorNotebookEntry,
  ExerciseAttempt,
  GlobalTimerState,
  ImmersionRecord,
  LexiconEntry,
  LexiconSense,
  LexiconStatus,
  ListeningHistoryEntry,
  MonthEval,
  PlacementResult,
  QuickInboxItem,
  Rating,
  RecFeedbackRating,
  ReadingHistoryEntry,
  ReviewRecord,
  SRSCard,
  SessionStageId,
  StructuredAssessmentResult,
  StudyActivityEvent,
  SubtitleHistoryEntry,
  PausePeriod,
  SyncStatus,
  UserSettings
} from '../types';
import type { ParsedEpubBook } from '../lib/epubParser';
import { buildStarterCards } from '../data/starterDecks';
import { scheduleCard } from '../lib/fsrs';
import { DEFAULT_MASTERY_THRESHOLDS } from '../lib/adaptive';
import { computeDailyEffortSeconds, getSessionTimedSeconds, syncActivityWithEvents } from '../lib/activityLedger';
import { splitActiveSegmentsBySaoPauloDay, splitSegmentBySaoPauloDay, sumActiveSegmentsSec } from '../lib/activeTimerSegments';
import { applyConfirmedArchival, planHistoryArchival, rebaseBatchToLatestState, runConfirmedArchival } from '../lib/archival';
import { archiveRecordsBatch, patchArchivedRecords, restoreArchivedRows, saveEpubBook, type ArchivedRecordRow } from '../lib/localDb';
import { SyncCoordinator } from '../lib/syncController';
import {
  loadPreRestoreSafetyBackup,
  mergeAppStates,
  savePreRestoreSafetyBackup
} from '../lib/syncMerge';
import { syncProjectUrl, hasSyncSession, subscribeSyncAuth, pullPersonalCloud, pushPersonalCloud } from '../lib/supabase';
import { isoToSaoPauloDay, saoPauloTodayISO } from '../lib/timezone';
import { downloadTextFile, normalizeWord, plural } from '../lib/utils';

const LOCAL_KEY = 'lexis2027_cloud_state_v1';
const PENDING_SYNC_KEY = 'ingles2027_pending_sync_v1';
const CORRUPTED_BACKUP_KEY = 'ingles2027_corrupted_state_backup_v1';

export function createDefaultSettings(): UserSettings {
  return {
    fontScale: 18,
    audioVoiceName: '',
    audioRate: 0.94,
    standardDurations: {
      vocab: 10,
      lesson: 10,
      exercises: 15,
      comprehension: 20,
      review: 5
    },
    expressDurations: {
      vocab: 5,
      lesson: 5,
      exercises: 5,
      comprehension: 8,
      review: 2
    },
    dailyNewCardLimit: 10,
    vocabGoal: 1500,
    restDays: [0],
    interfaceLang: 'pt_full',
    translationSupport: 'full',
    difficultyBias: 0,
    notificationsEnabled: false,
    masteryThresholds: { ...DEFAULT_MASTERY_THRESHOLDS }
  };
}

/**
 * Atualiza textos corrigidos nos cartões iniciais (seed-*) sem perder
 * o histórico FSRS (due, stability, reps, lapses) já sincronizado.
 */
function reconcileStarterCards(existing: SRSCard[]): SRSCard[] {
  const freshSeeds = new Map(buildStarterCards().map((c) => [c.id, c]));
  return existing.map((card) => {
    const fresh = freshSeeds.get(card.id);
    if (!fresh) return card;
    // Se o usuário editou manualmente o conteúdo do cartão, preserva integralmente
    if (card.userEdited || (card.updatedAt && card.updatedAt !== card.lastReview && card.updatedAt !== card.createdAt)) {
      return card;
    }
    return {
      ...card,
      deck: fresh.deck,
      term: fresh.term,
      context: fresh.context,
      meaning: fresh.meaning,
      notes: fresh.notes,
      source: fresh.source
    };
  });
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function recordOrEmpty<T>(value: unknown): Record<string, T> {
  return isPlainRecord(value) ? (value as Record<string, T>) : {};
}

function objectArrayOrEmpty<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value.filter(isPlainRecord) as T[]) : [];
}

function objectRecordOrEmpty<T>(value: unknown): Record<string, T> {
  return Object.fromEntries(
    Object.entries(recordOrEmpty<unknown>(value)).filter(([, item]) => isPlainRecord(item))
  ) as Record<string, T>;
}

function stringRecordOrEmpty(value: unknown): Record<string, string> {
  return Object.fromEntries(
    Object.entries(recordOrEmpty<unknown>(value)).filter(([, item]) => typeof item === 'string')
  ) as Record<string, string>;
}

function booleanRecordOrEmpty(value: unknown): Record<string, boolean> {
  return Object.fromEntries(
    Object.entries(recordOrEmpty<unknown>(value)).filter(([, item]) => typeof item === 'boolean')
  ) as Record<string, boolean>;
}

function finiteNumberRecordOrEmpty(value: unknown): Record<string, number> {
  return Object.fromEntries(
    Object.entries(recordOrEmpty<unknown>(value)).filter(
      ([, item]) => typeof item === 'number' && Number.isFinite(item) && item >= 0
    )
  ) as Record<string, number>;
}

interface ArchivedEventPatch {
  recordId: string;
  payload: Record<string, unknown>;
  at?: string;
}

export function softDeleteArchivedActivityEvents(
  state: AppState,
  shouldDelete: (event: StudyActivityEvent) => boolean,
  nowIso = new Date().toISOString()
): { historicalRollup: AppState['historicalRollup']; patches: ArchivedEventPatch[]; deletedCount: number } {
  const rollup = state.historicalRollup;
  const currentDeltas = rollup?.archivedRecordDeltas;
  if (!rollup || !currentDeltas) return { historicalRollup: rollup, patches: [], deletedCount: 0 };

  const archivedEvents = Object.values(currentDeltas)
    .filter((delta) => delta.bucket === 'activityEvents' && isPlainRecord(delta.record) && typeof delta.record.id === 'string')
    .map((delta) => delta.record as unknown as StudyActivityEvent);
  const beforeByDay = computeDailyEffortSeconds(archivedEvents);
  const archivedRecordDeltas = { ...currentDeltas };
  const patches: ArchivedEventPatch[] = [];
  let deletedCount = 0;

  for (const [key, delta] of Object.entries(currentDeltas)) {
    if (delta.bucket !== 'activityEvents' || !isPlainRecord(delta.record) || typeof delta.record.id !== 'string') continue;
    const event = delta.record as unknown as StudyActivityEvent;
    if (event.deleted || !shouldDelete(event)) continue;
    const deletedEvent: Record<string, unknown> = {
      ...delta.record,
      deleted: true,
      version: (Number(delta.record.version) || 1) + 1,
      updatedAt: nowIso
    };
    archivedRecordDeltas[key] = { ...delta, record: deletedEvent };
    patches.push({
      recordId: String(deletedEvent.id),
      payload: deletedEvent,
      at: typeof deletedEvent.endedAt === 'string' ? deletedEvent.endedAt : String(deletedEvent.date || '')
    });
    deletedCount++;
  }

  if (!deletedCount) return { historicalRollup: rollup, patches, deletedCount };
  const updatedEvents = Object.values(archivedRecordDeltas)
    .filter((delta) => delta.bucket === 'activityEvents' && isPlainRecord(delta.record) && typeof delta.record.id === 'string')
    .map((delta) => delta.record as unknown as StudyActivityEvent);
  const afterByDay = computeDailyEffortSeconds(updatedEvents);
  const archivedDailyByDate = { ...(rollup.archivedDailyByDate || {}) };
  const touchedDays = new Set([...Object.keys(beforeByDay), ...Object.keys(afterByDay)]);
  let archivedStudyMin = rollup.archivedStudyMin;
  let archivedImmersionMin = rollup.archivedImmersionMin;
  for (const day of touchedDays) {
    const before = beforeByDay[day];
    const after = afterByDay[day];
    archivedStudyMin += Math.round((after?.studySec || 0) / 60) - Math.round((before?.studySec || 0) / 60);
    archivedImmersionMin += Math.round((after?.immersionSec || 0) / 60) - Math.round((before?.immersionSec || 0) / 60);
    const current = archivedDailyByDate[day];
    if (!current) continue;
    const nextSeconds = (key: 'timedSec' | 'manualSec' | 'independentSec' | 'immersionSec' | 'studySec', minKey: 'timedMin' | 'manualMin' | 'independentMin' | 'immersionMin' | 'studyMin') => {
      const baseSec = current[key] ?? (current[minKey] || 0) * 60;
      return Math.max(0, baseSec - (before?.[key] || 0) + (after?.[key] || 0));
    };
    const timedSec = nextSeconds('timedSec', 'timedMin');
    const manualSec = nextSeconds('manualSec', 'manualMin');
    const independentSec = nextSeconds('independentSec', 'independentMin');
    const immersionSec = nextSeconds('immersionSec', 'immersionMin');
    const studySec = nextSeconds('studySec', 'studyMin');
    archivedDailyByDate[day] = {
      timedSec,
      manualSec,
      independentSec,
      immersionSec,
      studySec,
      timedMin: Math.round(timedSec / 60),
      manualMin: Math.round(manualSec / 60),
      independentMin: Math.round(independentSec / 60),
      immersionMin: Math.round(immersionSec / 60),
      studyMin: Math.round(studySec / 60),
      plannedMin: Math.max(0, current.plannedMin - (before?.plannedMin || 0) + (after?.plannedMin || 0))
    };
  }

  const nextRollup = {
    ...rollup,
    archivedRecordDeltas,
    archivedDailyByDate,
    archivedEvents: Math.max(0, rollup.archivedEvents - deletedCount),
    archivedStudyMin: Math.max(0, archivedStudyMin),
    archivedImmersionMin: Math.max(0, archivedImmersionMin),
    lastArchivedAt: nowIso
  };
  return { historicalRollup: nextRollup, patches, deletedCount };
}

export function hasSeenExerciseQuestion(state: AppState, questionId: string): boolean {
  return (
    state.exerciseAttempts.some((attempt) => attempt.questionId === questionId) ||
    Object.values(state.historicalRollup?.archivedBySkill || {}).some(
      (summary) => summary.lastQuestionDayById?.[questionId] !== undefined
    ) ||
    Object.values(state.historicalRollup?.archivedRecordDeltas || {}).some(
      (delta) => delta.bucket === 'exerciseAttempts' && delta.record.questionId === questionId
    )
  );
}

function isValidTimestamp(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(new Date(value).getTime());
}

export function createDefaultState(): AppState {
  return {
    version: 7,
    rev: 1,
    updatedAt: '1970-01-01T00:00:00.000Z',
    cardsInitialized: true,
    pace: '60',
    theme: 'day',
    autoSpeak: false,
    done: {},
    sessionDoneTombstones: {},
    sessionRecords: {},
    stepDone: {},
    notes: {},
    quiz: {},
    quizUpdatedAt: {},
    evals: {},
    cards: buildStarterCards(),
    deletedCardIds: [],
    deletedLexiconWords: [],
    deletedImmersionIds: [],
    deletedReviewLogIds: [],
    deletedPauseIds: [],
    deletedQuickInboxIds: [],
    deletedSavedTextIds: [],
    stepDoneUpdatedAt: {},
    notesUpdatedAt: {},
    quizTombstones: {},
    sessionTrackedSec: {},
    activityEvents: [],
    reviewLogs: [],
    activity: {},
    bestWpm: 0,
    bestReadingWpm: 0,
    wordsReadTotal: 0,
    knownWords: [],
    lexicon: {},
    placementHistory: [],
    assessments: [],
    exerciseAttempts: [],
    errorNotebook: {},
    readingHistory: [],
    subtitleHistory: [],
    listeningHistory: [],
    readingBookmarks: {},
    immersionLog: [],
    mediaPositions: {},
    recommendationFeedback: {},
    quickInbox: [],
    autonomyChallenges: [],
    storyProgress: {},
    pausePeriods: [],
    activeTimer: null,
    settings: createDefaultSettings(),
    savedTexts: [],
    onboardingCompleted: false
  };
}

export function hydrateState(input: Partial<AppState>): AppState {
  const parsed = (isPlainRecord(input) ? input : {}) as Partial<AppState>;
  const base = createDefaultState();
  const parsedCards = objectArrayOrEmpty<SRSCard>(parsed.cards).filter(
    (card) => typeof card.id === 'string' && typeof card.term === 'string'
  );
  const hasCardsArray = Array.isArray(parsed.cards);
  const cardsInitialized =
    parsed.cardsInitialized === true ||
    (hasCardsArray &&
      (parsedCards.length > 0 || (Array.isArray(parsed.deletedCardIds) && parsed.deletedCardIds.length > 0)));

  // Diferencia estado inexistente/legado de um baralho esvaziado intencionalmente pelo usuário!
  const cards = hasCardsArray
    ? parsedCards.length > 0
      ? reconcileStarterCards(parsedCards)
      : cardsInitialized
        ? []
        : base.cards
    : base.cards;
  const knownWords = Array.isArray(parsed.knownWords)
    ? parsed.knownWords.filter((word): word is string => typeof word === 'string')
    : [];
  const nowIso = new Date().toISOString();

  // Migração transparente: garante que knownWords antigos entrem no dicionário pessoal unificado
  const lexicon: Record<string, LexiconEntry> = {};
  for (const [key, value] of Object.entries(recordOrEmpty<LexiconEntry>(parsed.lexicon))) {
    if (!isPlainRecord(value) || typeof value.word !== 'string') continue;
    const validStatuses = new Set(['learning', 'familiar', 'consolidated', 'needs_review', 'ignored']);
    lexicon[key] = {
      ...(value as unknown as LexiconEntry),
      word: value.word,
      display: typeof value.display === 'string' ? value.display : value.word,
      status: validStatuses.has(String(value.status)) ? value.status as LexiconEntry['status'] : 'learning',
      meaning: typeof value.meaning === 'string' ? value.meaning : '',
      exposures: Number.isFinite(value.exposures) && Number(value.exposures) >= 0 ? Number(value.exposures) : 0,
      examples: objectArrayOrEmpty<LexiconEntry['examples'][number]>(value.examples),
      senses: Array.isArray(value.senses) ? value.senses.filter((sense): sense is string => typeof sense === 'string') : undefined,
      structuredSenses: objectArrayOrEmpty<NonNullable<LexiconEntry['structuredSenses']>[number]>(value.structuredSenses)
        .filter((sense) => typeof sense.id === 'string' && typeof sense.meaning === 'string'),
      family: Array.isArray(value.family) ? value.family.filter((member): member is string => typeof member === 'string') : undefined,
      firstSeenAt: typeof value.firstSeenAt === 'string' ? value.firstSeenAt : nowIso,
      updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : nowIso
    };
  }
  const deletedLexSet = new Set(
    Array.isArray(parsed.deletedLexiconWords) ? parsed.deletedLexiconWords.filter((word) => typeof word === 'string') : []
  );
  for (const raw of knownWords) {
    const w = normalizeWord(raw);
    if (w.length >= 2 && !lexicon[w] && !deletedLexSet.has(w)) {
      lexicon[w] = {
        word: w,
        display: w,
        status: 'familiar',
        meaning: '',
        exposures: 1,
        examples: [],
        firstSeenAt: nowIso,
        updatedAt: nowIso
      };
    }
  }

  // Migração transparente: preserva placement único dentro de placementHistory
  const placementHistory = objectArrayOrEmpty<PlacementResult>(parsed.placementHistory).filter((entry) => typeof entry.at === 'string');
  const placement = isPlainRecord(parsed.placement) && typeof parsed.placement.at === 'string'
    ? parsed.placement as unknown as PlacementResult
    : undefined;
  if (placement && !placementHistory.some((entry) => entry.at === placement.at)) {
    placementHistory.unshift(placement);
  }

  const parsedSettings = recordOrEmpty<unknown>(parsed.settings);
  const settings: UserSettings = {
    ...base.settings,
    ...parsedSettings,
    restDays: Array.isArray(parsedSettings.restDays)
      ? [...new Set(parsedSettings.restDays.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))]
      : base.settings.restDays,
    dailyNewCardLimit: typeof parsedSettings.dailyNewCardLimit === 'number' && Number.isFinite(parsedSettings.dailyNewCardLimit)
      ? Math.min(200, Math.max(0, Math.round(parsedSettings.dailyNewCardLimit)))
      : base.settings.dailyNewCardLimit,
    standardDurations: { ...base.settings.standardDurations, ...finiteNumberRecordOrEmpty(parsedSettings.standardDurations) },
    expressDurations: { ...base.settings.expressDurations, ...finiteNumberRecordOrEmpty(parsedSettings.expressDurations) },
    masteryThresholds: { ...base.settings.masteryThresholds, ...finiteNumberRecordOrEmpty(parsedSettings.masteryThresholds) }
  };

  const activityEvents = objectArrayOrEmpty<StudyActivityEvent>(parsed.activityEvents).filter(
    (event) =>
      typeof event.id === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(String(event.date || '')) &&
      ['timed_stage', 'manual_session', 'immersion', 'independent_reading', 'independent_subtitle', 'independent_listening', 'anki_review', 'exercise_block'].includes(event.kind)
  ).map((event) => ({
    ...event,
    durationMin: typeof event.durationMin === 'number' && Number.isFinite(event.durationMin) && event.durationMin >= 0
      ? event.durationMin
      : 0,
    durationSec: typeof event.durationSec === 'number' && Number.isFinite(event.durationSec) && event.durationSec >= 0
      ? event.durationSec
      : (typeof event.durationMin === 'number' && Number.isFinite(event.durationMin) && event.durationMin >= 0
          ? event.durationMin * 60
          : 0),
    plannedMin: typeof event.plannedMin === 'number' && Number.isFinite(event.plannedMin) && event.plannedMin >= 0
      ? event.plannedMin
      : undefined,
    startedAt: typeof event.startedAt === 'string' ? event.startedAt : '',
    endedAt: typeof event.endedAt === 'string' ? event.endedAt : '',
    updatedAt: typeof event.updatedAt === 'string' ? event.updatedAt : nowIso,
    deleted: event.deleted === true,
    version: typeof event.version === 'number' && Number.isFinite(event.version) && event.version > 0
      ? event.version
      : 1
  }));
  const activityBase: Record<string, AppState['activity'][string]> = {};
  for (const [day, value] of Object.entries(recordOrEmpty<AppState['activity'][string]>(parsed.activity))) {
    if (!isPlainRecord(value)) continue;
    const safeCount = (raw: unknown) => typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? raw : 0;
    activityBase[day] = {
      studyMin: safeCount(value.studyMin),
      timedMin: safeCount(value.timedMin),
      manualMin: safeCount(value.manualMin),
      independentMin: safeCount(value.independentMin),
      plannedMin: safeCount(value.plannedMin),
      immersionMin: safeCount(value.immersionMin),
      reviews: safeCount(value.reviews),
      wordsRead: safeCount(value.wordsRead),
      exercisesDone: safeCount(value.exercisesDone)
    };
  }
  const rawRollup = recordOrEmpty<Record<string, unknown>>(parsed.historicalRollup);
  const rawDeltas = recordOrEmpty<Record<string, unknown>>(rawRollup.archivedRecordDeltas);
  const validArchiveBuckets = new Set(['activityEvents', 'exerciseAttempts', 'reviewLogs', 'readingHistory', 'subtitleHistory', 'listeningHistory', 'quickInbox', 'savedTexts']);
  const archivedRecordDeltas = Object.fromEntries(
    Object.entries(rawDeltas).flatMap(([key, value]) => {
      if (!isPlainRecord(value) || typeof value.bucket !== 'string' || !validArchiveBuckets.has(value.bucket) ||
          !isPlainRecord(value.record) || typeof value.record.id !== 'string') return [];
      const record = value.record;
      if (value.bucket === 'activityEvents') {
        if (typeof record.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.date)) return [];
        if (record.durationSec !== undefined && (typeof record.durationSec !== 'number' || !Number.isFinite(record.durationSec) || record.durationSec < 0)) return [];
        if (record.durationMin !== undefined && (typeof record.durationMin !== 'number' || !Number.isFinite(record.durationMin) || record.durationMin < 0)) return [];
        const durationMin = typeof record.durationMin === 'number' ? record.durationMin : 0;
        const safeEvent = {
          ...record,
          kind: typeof record.kind === 'string' ? record.kind : 'manual_session',
          durationMin,
          durationSec: typeof record.durationSec === 'number' ? record.durationSec : durationMin * 60,
          plannedMin: typeof record.plannedMin === 'number' && Number.isFinite(record.plannedMin) && record.plannedMin >= 0
            ? record.plannedMin
            : undefined,
          startedAt: typeof record.startedAt === 'string' ? record.startedAt : '',
          endedAt: typeof record.endedAt === 'string' ? record.endedAt : '',
          source: typeof record.source === 'string' ? record.source : 'manual',
          deleted: record.deleted === true,
          version: typeof record.version === 'number' && Number.isFinite(record.version) && record.version > 0 ? record.version : 1,
          updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : nowIso
        };
        return [[key, { bucket: value.bucket, record: safeEvent }]];
      }
      if (value.bucket === 'exerciseAttempts') {
        return typeof record.skillId === 'string' && typeof record.questionId === 'string' && isValidTimestamp(record.at)
          ? [[key, value]]
          : [];
      }
      if (value.bucket === 'reviewLogs') {
        return typeof record.cardId === 'string' && isValidTimestamp(record.at) ? [[key, value]] : [];
      }
      return [[key, value]];
    })
  ) as unknown as NonNullable<AppState['historicalRollup']>['archivedRecordDeltas'];
  const safeArchiveNumber = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
  const rawDaily = recordOrEmpty<unknown>(rawRollup.archivedDailyByDate);
  const archivedDailyByDate = Object.fromEntries(
    Object.entries(rawDaily).flatMap(([day, rawValue]) => {
      if (!isPlainRecord(rawValue)) return [];
      const value = rawValue as Record<string, unknown>;
      return [[day, {
        timedMin: safeArchiveNumber(value.timedMin),
        manualMin: safeArchiveNumber(value.manualMin),
        independentMin: safeArchiveNumber(value.independentMin),
        immersionMin: safeArchiveNumber(value.immersionMin),
        plannedMin: safeArchiveNumber(value.plannedMin),
        studyMin: safeArchiveNumber(value.studyMin),
        timedSec: typeof value.timedSec === 'number' ? safeArchiveNumber(value.timedSec) : undefined,
        manualSec: typeof value.manualSec === 'number' ? safeArchiveNumber(value.manualSec) : undefined,
        independentSec: typeof value.independentSec === 'number' ? safeArchiveNumber(value.independentSec) : undefined,
        immersionSec: typeof value.immersionSec === 'number' ? safeArchiveNumber(value.immersionSec) : undefined,
        studySec: typeof value.studySec === 'number' ? safeArchiveNumber(value.studySec) : undefined
      }] as const];
    })
  ) as NonNullable<AppState['historicalRollup']>['archivedDailyByDate'];
  const rawSkills = recordOrEmpty<unknown>(rawRollup.archivedBySkill);
  const archivedBySkill = Object.fromEntries(
    Object.entries(rawSkills).flatMap(([skillId, rawValue]) => {
      if (!isPlainRecord(rawValue)) return [];
      const value = rawValue as Record<string, unknown>;
      return [[skillId, {
        ...value,
        attempts: safeArchiveNumber(value.attempts),
        validAttempts: safeArchiveNumber(value.validAttempts),
        correct: safeArchiveNumber(value.correct),
        firstTryCorrect: safeArchiveNumber(value.firstTryCorrect),
        unseenCorrect: safeArchiveNumber(value.unseenCorrect),
        distinctValidDays: Array.isArray(value.distinctValidDays) ? value.distinctValidDays.filter((day): day is string => typeof day === 'string') : [],
        distinctPassDays: Array.isArray(value.distinctPassDays) ? value.distinctPassDays.filter((day): day is string => typeof day === 'string') : [],
        unseenCorrectQuestionIds: Array.isArray(value.unseenCorrectQuestionIds) ? value.unseenCorrectQuestionIds.filter((id): id is string => typeof id === 'string') : [],
        lastQuestionDayById: recordOrEmpty<string>(value.lastQuestionDayById),
        recentValidAttempts: objectArrayOrEmpty<ExerciseAttempt>(value.recentValidAttempts).filter((attempt) => typeof attempt.at === 'string' && typeof attempt.id === 'string')
      }] as const];
    })
  ) as NonNullable<AppState['historicalRollup']>['archivedBySkill'];
  const parsedRollup = isPlainRecord(parsed.historicalRollup)
    ? {
        ...rawRollup,
        archivedEvents: safeArchiveNumber(rawRollup.archivedEvents),
        archivedStudyMin: safeArchiveNumber(rawRollup.archivedStudyMin),
        archivedImmersionMin: safeArchiveNumber(rawRollup.archivedImmersionMin),
        archivedAttempts: safeArchiveNumber(rawRollup.archivedAttempts),
        archivedAttemptsCorrect: safeArchiveNumber(rawRollup.archivedAttemptsCorrect),
        archivedReviews: safeArchiveNumber(rawRollup.archivedReviews),
        archivedReviewsPass: safeArchiveNumber(rawRollup.archivedReviewsPass),
        archivedReadings: safeArchiveNumber(rawRollup.archivedReadings),
        archivedWordsRead: safeArchiveNumber(rawRollup.archivedWordsRead),
        archivedSubtitles: safeArchiveNumber(rawRollup.archivedSubtitles),
        archivedListening: safeArchiveNumber(rawRollup.archivedListening),
        archivedRecordIds: Object.fromEntries(
          Object.entries(recordOrEmpty<boolean>(rawRollup.archivedRecordIds)).filter(([, value]) => value === true)
        ),
        archivedRecordDeltas,
        archivedDailyByDate,
        archivedBySkill
      } as NonNullable<AppState['historicalRollup']>
    : undefined;
  const activity = syncActivityWithEvents(
    activityBase,
    activityEvents,
    parsedRollup?.archivedDailyByDate, parsedRollup?.archivedRecordDeltas
  );

  return {
    ...base,
    ...parsed,
    version: Math.max(base.version, parsed.version || 0),
    rev: parsed.rev || 1,
    cardsInitialized: true,
    done: booleanRecordOrEmpty(parsed.done),
    stepDone: booleanRecordOrEmpty(parsed.stepDone),
    notes: stringRecordOrEmpty(parsed.notes),
    quiz: finiteNumberRecordOrEmpty(parsed.quiz),
    evals: objectRecordOrEmpty<MonthEval>(parsed.evals),
    cards,
    deletedCardIds: Array.isArray(parsed.deletedCardIds) ? parsed.deletedCardIds.filter((id): id is string => typeof id === 'string') : [],
    deletedLexiconWords: Array.isArray(parsed.deletedLexiconWords) ? parsed.deletedLexiconWords.filter((id): id is string => typeof id === 'string') : [],
    deletedImmersionIds: Array.isArray(parsed.deletedImmersionIds) ? parsed.deletedImmersionIds.filter((id): id is string => typeof id === 'string') : [],
    deletedReviewLogIds: Array.isArray(parsed.deletedReviewLogIds) ? parsed.deletedReviewLogIds.filter((id): id is string => typeof id === 'string') : [],
    deletedPauseIds: Array.isArray(parsed.deletedPauseIds) ? parsed.deletedPauseIds.filter((id): id is string => typeof id === 'string') : [],
    deletedQuickInboxIds: Array.isArray(parsed.deletedQuickInboxIds) ? parsed.deletedQuickInboxIds.filter((id): id is string => typeof id === 'string') : [],
    deletedSavedTextIds: Array.isArray(parsed.deletedSavedTextIds) ? parsed.deletedSavedTextIds.filter((id): id is string => typeof id === 'string') : [],
    stepDoneUpdatedAt: stringRecordOrEmpty(parsed.stepDoneUpdatedAt),
    notesUpdatedAt: stringRecordOrEmpty(parsed.notesUpdatedAt),
    quizUpdatedAt: stringRecordOrEmpty(parsed.quizUpdatedAt),
    quizTombstones: stringRecordOrEmpty(parsed.quizTombstones),
    sessionDoneTombstones: stringRecordOrEmpty(parsed.sessionDoneTombstones),
    sessionTrackedSec: finiteNumberRecordOrEmpty(parsed.sessionTrackedSec),
    activityEvents,
    activity,
    knownWords,
    lexicon,
    sessionRecords: objectRecordOrEmpty<NonNullable<AppState['sessionRecords']>[string]>(parsed.sessionRecords),
    placementHistory,
    placement,
    assessments: objectArrayOrEmpty<StructuredAssessmentResult>(parsed.assessments),
    exerciseAttempts: objectArrayOrEmpty<ExerciseAttempt>(parsed.exerciseAttempts).filter((attempt) =>
      typeof attempt.id === 'string' && typeof attempt.questionId === 'string' && typeof attempt.skillId === 'string' &&
      isValidTimestamp(attempt.at) && typeof attempt.correct === 'boolean'
    ),
    errorNotebook: objectRecordOrEmpty<ErrorNotebookEntry>(parsed.errorNotebook),
    readingHistory: objectArrayOrEmpty<ReadingHistoryEntry>(parsed.readingHistory).filter((entry) => typeof entry.id === 'string' && isValidTimestamp(entry.at)),
    subtitleHistory: objectArrayOrEmpty<SubtitleHistoryEntry>(parsed.subtitleHistory).filter((entry) => typeof entry.id === 'string' && isValidTimestamp(entry.at)),
    listeningHistory: objectArrayOrEmpty<ListeningHistoryEntry>(parsed.listeningHistory).filter((entry) => typeof entry.id === 'string' && isValidTimestamp(entry.at)),
    reviewLogs: objectArrayOrEmpty<ReviewRecord>(parsed.reviewLogs).filter((log) =>
      typeof log.cardId === 'string' && isValidTimestamp(log.at) && Number.isFinite(log.rating)
    ),
    historicalRollup: parsedRollup,
    readingBookmarks: objectRecordOrEmpty<NonNullable<AppState['readingBookmarks']>[string]>(parsed.readingBookmarks),
    immersionLog: objectArrayOrEmpty<ImmersionRecord>(parsed.immersionLog)
      .filter((record) => typeof record.id === 'string' && typeof record.title === 'string')
      .map((record) => ({
        ...record,
        minutesLogged: typeof record.minutesLogged === 'number' && Number.isFinite(record.minutesLogged) && record.minutesLogged >= 0
          ? record.minutesLogged
          : 0
      })),
    mediaPositions: objectRecordOrEmpty<NonNullable<AppState['mediaPositions']>[string]>(parsed.mediaPositions),
    recommendationFeedback: objectRecordOrEmpty<NonNullable<AppState['recommendationFeedback']>[string]>(parsed.recommendationFeedback),
    quickInbox: objectArrayOrEmpty<QuickInboxItem>(parsed.quickInbox).filter(
      (item) => typeof item.id === 'string' && typeof item.text === 'string'
    ),
    autonomyChallenges: objectArrayOrEmpty<AutonomyChallengeRecord>(parsed.autonomyChallenges)
      .filter((challenge) => typeof challenge.id === 'string' && typeof challenge.challengeId === 'string'),
    storyProgress: objectRecordOrEmpty<NonNullable<AppState['storyProgress']>[string]>(parsed.storyProgress),
    pausePeriods: objectArrayOrEmpty<PausePeriod>(parsed.pausePeriods)
      .filter((period) => typeof period.id === 'string' && typeof period.startDate === 'string' && typeof period.endDate === 'string'),
    activeTimer: isPlainRecord(parsed.activeTimer) ? parsed.activeTimer as unknown as GlobalTimerState : null,
    settings,
    savedTexts: objectArrayOrEmpty<AppState['savedTexts'][number]>(parsed.savedTexts).filter(
      (item) => typeof item.id === 'string' && typeof item.title === 'string' && typeof item.content === 'string'
    )
  };
}

function loadLocalStateWithRecovery(): { state: AppState; corruptedRaw: string | null; replaceUrl?: string } {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return { state: createDefaultState(), corruptedRaw: null };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Estrutura local inválida');
    }
    const { _localReplaceUrl, ...snapshot } = parsed;
    const replaceUrl = _localReplaceUrl === syncProjectUrl() ? _localReplaceUrl : undefined;
    return { state: hydrateState(snapshot), corruptedRaw: null, replaceUrl };
  } catch {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) localStorage.setItem(CORRUPTED_BACKUP_KEY, raw);
      return { state: createDefaultState(), corruptedRaw: raw || 'invalid' };
    } catch {
      return { state: createDefaultState(), corruptedRaw: 'invalid' };
    }
  }
}

/**
 * Converte o segmento ativo do cronômetro em eventos imutáveis no livro-razão,
 * dividindo exatamente na meia-noite de America/Sao_Paulo sem dupla contagem.
 */
function flushActiveTimerSegment(s: AppState, now = new Date()): { events: StudyActivityEvent[]; activity: AppState['activity']; trackedSec: Record<string, number> } {
  const events = [...(s.activityEvents || [])];
  const trackedSec = { ...(s.sessionTrackedSec || {}) };
  const cur = s.activeTimer;
  if (!cur || !cur.startedAt) {
    return { events, activity: s.activity, trackedSec };
  }

  const startMs = new Date(cur.startedAt).getTime();
  const endMs = now.getTime();
  const segSec = Number.isNaN(startMs) ? 0 : Math.max(0, Math.floor((endMs - startMs) / 1000));
  if (segSec >= 5) {
    const nowIso = now.toISOString();
    const daySlices = splitSegmentBySaoPauloDay({ startedAt: cur.startedAt, endedAt: nowIso });
    for (let i = 0; i < daySlices.length; i++) {
      const slice = daySlices[i];
      if (slice.durationSec < 1) continue;
      const ev: StudyActivityEvent = {
        id: `ev-timer-${cur.sessionId}-${cur.stageId}-${startMs}${i > 0 ? `-d${i}` : ''}`,
        kind: 'timed_stage',
        date: slice.date,
        startedAt: slice.startedAt,
        endedAt: slice.endedAt,
        durationSec: slice.durationSec,
        durationMin: Math.max(0, Math.round(slice.durationSec / 60)),
        sessionId: cur.sessionId,
        stageId: cur.stageId,
        label: cur.label,
        source: 'timer',
        version: 1,
        updatedAt: nowIso
      };
      const idx = events.findIndex((e) => e.id === ev.id);
      if (idx >= 0) events[idx] = { ...ev, version: (events[idx].version || 1) + 1 };
      else events.unshift(ev);
    }
    trackedSec[cur.sessionId] = (trackedSec[cur.sessionId] || 0) + segSec;
  }

  return {
    events,
    activity: syncActivityWithEvents(s.activity, events, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas),
    trackedSec
  };
}

export function getTimerElapsedSec(timer: GlobalTimerState | null, nowMs = Date.now()): number {
  if (!timer) return 0;
  if (!timer.startedAt) return timer.accumulatedSec;
  const startedMs = new Date(timer.startedAt).getTime();
  if (Number.isNaN(startedMs)) return timer.accumulatedSec;
  return timer.accumulatedSec + Math.max(0, Math.floor((nowMs - startedMs) / 1000));
}

function bumpActivity(
  activity: AppState['activity'],
  delta: Partial<{ studyMin: number; plannedMin: number; immersionMin: number; reviews: number; wordsRead: number; exercisesDone: number }>,
  dayOverride?: string
): AppState['activity'] {
  const day = dayOverride || saoPauloTodayISO();
  const prev = activity[day] || { studyMin: 0, plannedMin: 0, immersionMin: 0, reviews: 0, wordsRead: 0, exercisesDone: 0 };
  return {
    ...activity,
    [day]: {
      ...prev,
      studyMin: Math.max(0, (prev.studyMin || 0) + (delta.studyMin || 0)),
      plannedMin: Math.max(0, (prev.plannedMin || 0) + (delta.plannedMin || 0)),
      immersionMin: Math.max(0, (prev.immersionMin || 0) + (delta.immersionMin || 0)),
      reviews: Math.max(0, (prev.reviews || 0) + (delta.reviews || 0)),
      wordsRead: Math.max(0, (prev.wordsRead || 0) + (delta.wordsRead || 0)),
      exercisesDone: Math.max(0, (prev.exercisesDone || 0) + (delta.exercisesDone || 0))
    }
  };
}

/**
 * Função 100% PURA de compactação após persistência confirmada (sem efeitos colaterais em IndexedDB).
 * Em runtime, o arquivamento é sempre executado fora do updater do React via `runConfirmedArchival`.
 */
export function compactHistoryWithRollup(s: AppState): { state: AppState; archivedCount: number } {
  const plan = planHistoryArchival(s);
  return applyConfirmedArchival(s, plan);
}

interface ReviewUndoSnapshot {
  card: SRSCard;
  logId: string;
  day: string;
}

export function useLexisStore() {
  const initialBootRef = useRef<ReturnType<typeof loadLocalStateWithRecovery> | null>(null);
  if (!initialBootRef.current) initialBootRef.current = loadLocalStateWithRecovery();

  const [state, setState] = useState<AppState>(() => initialBootRef.current!.state);
  const [corruptedBackupAvailable, setCorruptedBackupAvailable] = useState<boolean>(
    () => Boolean(initialBootRef.current!.corruptedRaw)
  );
  const [storageError, setStorageError] = useState<string | null>(null);
  const [hasSafetyBackup, setHasSafetyBackup] = useState<boolean>(() => Boolean(loadPreRestoreSafetyBackup()));
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
    return hasSyncSession() ? 'connecting' : 'local';
  });
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [lastReviewUndo, setLastReviewUndo] = useState<ReviewUndoSnapshot | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  const pushTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);
  const skipPushForStateRef = useRef<AppState | null>(state);
  const readyForPush = useRef(false);
  const storageErrorRef = useRef<string | null>(null);
  const stateRef = useRef(state);
  const replaceUrl = useRef(initialBootRef.current.replaceUrl);
  const persistLocal = useCallback((snapshot: AppState) => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...snapshot, _localReplaceUrl: replaceUrl.current }));
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    const isNight = state.theme === 'night';
    document.body.classList.toggle('night', isNight);
    document.documentElement.classList.toggle('night', isNight);
  }, [state.theme]);

  // Coordenador serializado single-flight de sincronização (Seção 7.4)
  const syncCoordRef = useRef<SyncCoordinator | null>(null);
  if (!syncCoordRef.current) {
    syncCoordRef.current = new SyncCoordinator({
      resumeReplacement: Boolean(replaceUrl.current),
      onReplacementConfirmed: () => {
        replaceUrl.current = undefined;
        try { persistLocal(stateRef.current); } catch {
          storageErrorRef.current = 'Não foi possível salvar a confirmação da restauração. Exporte um backup.';
          setStorageError(storageErrorRef.current);
        }
      },
      adapter: {
        pull: pullPersonalCloud,
        push: pushPersonalCloud
      },
      hydrate: hydrateState,
      getLocalState: () => stateRef.current,
      commitMergedState: (merged) => {
        skipPushForStateRef.current = merged;
        stateRef.current = merged;
        setState(merged);
      },
      hasPendingOfflineFlag: () => {
        try {
          return localStorage.getItem(PENDING_SYNC_KEY) === '1';
        } catch {
          return false;
        }
      },
      setPendingOfflineFlag: (pending) => {
        try {
          if (pending) localStorage.setItem(PENDING_SYNC_KEY, '1');
          else localStorage.removeItem(PENDING_SYNC_KEY);
        } catch {
          // ignore
        }
      },
      isOnline: () => (typeof navigator === 'undefined' ? true : navigator.onLine),
      hasLocalStorageError: () => Boolean(storageErrorRef.current)
    });
  }

  // Reconciliação segura multi-dispositivo (serializada, sem perder edições locais durante rede)
  const syncFromCloud = useCallback(async (silent = true) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline');
      readyForPush.current = true;
      return;
    }
    const ctx = hasSyncSession();
    if (!ctx) {
      setSyncStatus('local');
      readyForPush.current = true;
      return;
    }
    setSyncStatus('connecting');
    if (pushTimer.current) {
      window.clearTimeout(pushTimer.current);
      pushTimer.current = null;
    }
    const outcome = await syncCoordRef.current!.pullAndReconcile();
    readyForPush.current = true;
    if (outcome.status === 'synced') {
      setSyncStatus('synced');
      setLastSyncAt(new Date().toISOString());
      if (!silent) {
        notify(outcome.pushed ? 'Alterações reconciliadas e salvas na nuvem.' : 'Progresso atualizado da nuvem.');
      }
    } else if (outcome.status === 'offline') {
      setSyncStatus('offline');
    } else if (outcome.status === 'storage_error') {
      setSyncStatus('error');
      if (!silent) notify('Armazenamento local cheio — libere espaço ou exporte backup antes de sincronizar.');
    } else {
      setSyncStatus('error');
      if (!silent) {
        notify(outcome.errorMessage || 'Não foi possível sincronizar agora. Suas alterações continuam salvas localmente.');
      }
    }
  }, [notify]);

  useEffect(() => {
    let previous: boolean | undefined;
    const unsubscribe = subscribeSyncAuth((connected) => {
      if (connected === previous) return;
      previous = connected;
      if (pushTimer.current) window.clearTimeout(pushTimer.current);
      if (connected) void syncFromCloud(false);
      else setSyncStatus('local');
    });
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        void syncFromCloud(true);
      } else if (stateRef.current.activeTimer?.startedAt) {
        // Garante gravação imediata do timestamp local ao trocar de aba
        try {
          persistLocal(stateRef.current);
        } catch {
          // ignore
        }
      }
    };
    const onPageHide = () => {
      // Seção 7.5: preserva o segmento cronometrado em curso antes do fechamento inesperado da aba
      const cur = stateRef.current;
      if (cur.activeTimer?.startedAt) {
        const now = new Date();
        const elapsed = getTimerElapsedSec(cur.activeTimer, now.getTime());
        const flushed = flushActiveTimerSegment(cur, now);
        const snapshot: AppState = {
          ...cur,
          activityEvents: flushed.events,
          activity: flushed.activity,
          sessionTrackedSec: flushed.trackedSec,
          activeTimer: {
            ...cur.activeTimer,
            accumulatedSec: elapsed,
            startedAt: null,
            segmentStartedAt: null
          },
          updatedAt: now.toISOString()
        };
        stateRef.current = snapshot;
        syncCoordRef.current?.markLocalMutation();
        setState(snapshot);
        try {
          persistLocal(snapshot);
          if (hasSyncSession()) localStorage.setItem(PENDING_SYNC_KEY, '1');
        } catch {
          // ignore
        }
      }
    };
    const onOnline = () => {
      setIsOnline(true);
      void syncFromCloud(true);
    };
    const onOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('beforeunload', onPageHide);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      unsubscribe();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('beforeunload', onPageHide);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (pushTimer.current) window.clearTimeout(pushTimer.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [syncFromCloud]);

  // Salva local com detecção explícita de QuotaExceededError + fila persistente offline + auto-push serializado
  useEffect(() => {
    let writeFailed = false;
    try {
      if (state !== stateRef.current) return;
      persistLocal(state);
      if (storageErrorRef.current) {
        storageErrorRef.current = null;
        setStorageError(null);
      }
    } catch (err) {
      writeFailed = true;
      const msg =
        err instanceof Error && /quota/i.test(`${err.name} ${err.message}`)
          ? 'Armazenamento local cheio (QuotaExceededError). Exporte um backup .JSON e limpe o cache de dicionário nas Configurações.'
          : 'Não foi possível salvar no armazenamento local do navegador. Exporte um backup .JSON imediatamente.';
      storageErrorRef.current = msg;
      setStorageError(msg);
      setSyncStatus('error');
    }

    if (writeFailed) {
      if (skipPushForStateRef.current === state) skipPushForStateRef.current = null;
      return;
    }

    if (skipPushForStateRef.current === state) {
      skipPushForStateRef.current = null;
      return;
    }
    if (!readyForPush.current || !hasSyncSession()) return;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      try {
        localStorage.setItem(PENDING_SYNC_KEY, '1');
      } catch {
        // ignore
      }
      setSyncStatus('offline');
      return;
    }

    setSyncStatus('syncing');
    if (pushTimer.current) window.clearTimeout(pushTimer.current);
    pushTimer.current = window.setTimeout(async () => {
      const outcome = await syncCoordRef.current!.pushDirty();
      if (outcome.status === 'synced') {
        setSyncStatus('synced');
        setLastSyncAt(new Date().toISOString());
      } else if (outcome.status === 'offline') {
        setSyncStatus('offline');
      } else {
        setSyncStatus('error');
      }
    }, 750);
  }, [state]);

  const archivalInFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const [archivalRetryTick, setArchivalRetryTick] = useState(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Arquivamento assíncrono controlado (Seção 2): persiste no IndexedDB e confirma escrita ANTES de compactar o estado ativo!
  useEffect(() => {
    if (archivalInFlightRef.current) return;
    const plan = planHistoryArchival(state);
    if (!plan.length) return;
    archivalInFlightRef.current = true;
    let hadConfirmedBatches = false;
    void runConfirmedArchival(state, archiveRecordsBatch, undefined, () => stateRef.current)
      .then(({ confirmedBatches }) => {
        if (!mountedRef.current || !confirmedBatches.length) return;
        const latest = stateRef.current;
        // Another bucket may have been writing while an earlier one was edited.
        const stable = confirmedBatches.filter((batch) => {
          const current = rebaseBatchToLatestState(batch, latest);
          return JSON.stringify(current.records) === JSON.stringify(batch.records);
        });
        hadConfirmedBatches = stable.length !== confirmedBatches.length;
        const { state: compacted, archivedCount } = applyConfirmedArchival(latest, stable);
        if (!archivedCount) return;
        const next: AppState = {
          ...compacted,
          rev: (latest.rev || 0) + 1,
          updatedAt: new Date().toISOString()
        };
        hadConfirmedBatches = true;
        syncCoordRef.current?.markLocalMutation();
        stateRef.current = next;
        setState(next);
      })
      .finally(() => {
        archivalInFlightRef.current = false;
        if (mountedRef.current && hadConfirmedBatches && planHistoryArchival(stateRef.current).length > 0) {
          setArchivalRetryTick((tick) => tick + 1);
        }
      });
  }, [
    archivalRetryTick,
    state.activityEvents?.length,
    state.exerciseAttempts.length,
    state.reviewLogs.length,
    state.readingHistory.length,
    state.subtitleHistory.length,
    state.listeningHistory?.length,
    state.quickInbox
  ]);

  const mutate = useCallback((updater: (prev: AppState) => AppState) => {
    const prev = stateRef.current;
    const updated = updater(prev);
    if (updated === prev) return;
    const next: AppState = {
      ...updated,
      rev: (prev.rev || 0) + 1,
      updatedAt: new Date().toISOString()
    };
    stateRef.current = next;
    syncCoordRef.current?.markLocalMutation();
    setState(next);
  }, []);

  const replaceCloudSnapshot = useCallback(async () => {
    if (!hasSyncSession()) return;
    replaceUrl.current = syncProjectUrl() ?? undefined;
    if (pushTimer.current) window.clearTimeout(pushTimer.current);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline');
      await syncCoordRef.current!.replaceSnapshot();
      return;
    }
    setSyncStatus('syncing');
    const outcome = await syncCoordRef.current!.replaceSnapshot();
    if (outcome.status === 'synced') {
      setSyncStatus('synced');
      setLastSyncAt(new Date().toISOString());
    } else {
      setSyncStatus(outcome.status === 'offline' ? 'offline' : 'error');
    }
  }, []);

  // ================= CRONÔMETRO GLOBAL PERSISTENTE + EVENTOS DE TEMPO =================
  const startGlobalTimer = useCallback(
    (sessionId: string, stageId: SessionStageId, label: string, durationSec: number) => {
      mutate((s) => {
        const now = new Date();
        const nowIso = now.toISOString();
        const cur = s.activeTimer;
        if (cur && cur.sessionId === sessionId && cur.stageId === stageId && cur.durationSec === durationSec) {
          if (cur.startedAt) return s;
          return { ...s, activeTimer: { ...cur, startedAt: nowIso, segmentStartedAt: nowIso } };
        }
        // Grava o segmento anterior como evento imutável antes de trocar de etapa
        const flushed = flushActiveTimerSegment(s, now);
        return {
          ...s,
          activityEvents: flushed.events,
          activity: flushed.activity,
          sessionTrackedSec: flushed.trackedSec,
          activeTimer: {
            sessionId,
            stageId,
            label,
            durationSec,
            accumulatedSec: 0,
            startedAt: nowIso,
            segmentStartedAt: nowIso
          }
        };
      });
    },
    [mutate]
  );

  const pauseGlobalTimer = useCallback(() => {
    mutate((s) => {
      if (!s.activeTimer || !s.activeTimer.startedAt) return s;
      const now = new Date();
      const elapsed = getTimerElapsedSec(s.activeTimer, now.getTime());
      const flushed = flushActiveTimerSegment(s, now);
      return {
        ...s,
        activityEvents: flushed.events,
        activity: flushed.activity,
        sessionTrackedSec: flushed.trackedSec,
        activeTimer: {
          ...s.activeTimer,
          accumulatedSec: elapsed,
          startedAt: null,
          segmentStartedAt: null
        }
      };
    });
  }, [mutate]);

  const resumeGlobalTimer = useCallback(() => {
    mutate((s) => {
      if (!s.activeTimer || s.activeTimer.startedAt) return s;
      const nowIso = new Date().toISOString();
      return {
        ...s,
        activeTimer: {
          ...s.activeTimer,
          startedAt: nowIso,
          segmentStartedAt: nowIso
        }
      };
    });
  }, [mutate]);

  const resetGlobalTimer = useCallback(() => {
    mutate((s) => {
      const flushed = flushActiveTimerSegment(s, new Date());
      return {
        ...s,
        activityEvents: flushed.events,
        activity: flushed.activity,
        sessionTrackedSec: flushed.trackedSec,
        activeTimer: null
      };
    });
  }, [mutate]);

  // ================= SESSÕES (HONESTIDADE TOTAL: PLANEJADO != REAL + TOMBSTONE) =================
  const toggleSessionDone = useCallback(
    (sessionId: string, actualMinOverride?: number) => {
      let archivedPatches: ArchivedEventPatch[] = [];
      mutate((s) => {
        const now = new Date();
        const nowIso = now.toISOString();
        const nextDone = { ...s.done };
        const nextTombstones = { ...(s.sessionDoneTombstones || {}) };
        const nextRecords = { ...(s.sessionRecords || {}) };
        const wasDone = !!nextDone[sessionId];
        const durations = s.pace === '25' ? s.settings.expressDurations : s.settings.standardDurations;
        const plannedMin = Object.values(durations).reduce((a, b) => a + b, 0);

        if (wasDone) {
          const archivedMutation = softDeleteArchivedActivityEvents(
            s,
            (event) => event.kind === 'manual_session' && event.sessionId === sessionId,
            nowIso
          );
          archivedPatches = archivedMutation.patches;
          const previousRecord = nextRecords[sessionId];
          delete nextDone[sessionId];
          nextTombstones[sessionId] = nowIso;
          delete nextRecords[sessionId];
          // Marca eventos manuais dessa sessão como removidos (preservando segmentos cronometrados reais)
          const nextEvents = (s.activityEvents || []).map((ev) =>
            ev.sessionId === sessionId && ev.kind === 'manual_session' && !ev.deleted
              ? { ...ev, deleted: true, version: (ev.version || 1) + 1, updatedAt: nowIso }
              : ev
          );
          const nextActivity = { ...s.activity };
          if (previousRecord?.creditedDay && previousRecord.plannedMin > 0) {
            const dayActivity = nextActivity[previousRecord.creditedDay];
            if (dayActivity) {
              nextActivity[previousRecord.creditedDay] = {
                ...dayActivity,
                plannedMin: Math.max(0, (dayActivity.plannedMin || 0) - previousRecord.plannedMin)
              };
            }
          }
          return {
            ...s,
            done: nextDone,
            sessionDoneTombstones: nextTombstones,
            sessionRecords: nextRecords,
            activityEvents: nextEvents,
            historicalRollup: archivedMutation.historicalRollup,
            activity: syncActivityWithEvents(nextActivity, nextEvents, archivedMutation.historicalRollup?.archivedDailyByDate, archivedMutation.historicalRollup?.archivedRecordDeltas)
          };
        }

        // Fecha segmento ativo do timer caso pertença a esta sessão
        const flushed =
          s.activeTimer?.sessionId === sessionId
            ? flushActiveTimerSegment(s, now)
            : { events: [...(s.activityEvents || [])], activity: s.activity, trackedSec: { ...(s.sessionTrackedSec || {}) } };

        const hasTimedLedgerForSession = flushed.events.some(
          (e) => e.sessionId === sessionId && e.kind === 'timed_stage'
        );
        const timedSec = hasTimedLedgerForSession
          ? getSessionTimedSeconds(flushed.events, sessionId)
          : Math.max(
              getSessionTimedSeconds(flushed.events, sessionId),
              flushed.trackedSec[sessionId] || 0
            );
        const timedMin = Math.round(timedSec / 60);
        const creditedDay = saoPauloTodayISO(now);
        const hasManualOverride =
          typeof actualMinOverride === 'number' && Number.isFinite(actualMinOverride) && actualMinOverride >= 0;

        let manualMin = 0;
        let actualMin = timedMin;
        let completionMode: 'timed' | 'manual' | 'check_only' = timedMin > 0 ? 'timed' : 'check_only';
        const nextEvents = [...flushed.events];

        if (hasManualOverride) {
          actualMin = Math.round(actualMinOverride);
          manualMin = Math.max(0, actualMin - timedMin);
          completionMode = 'manual';
          if (manualMin > 0) {
            nextEvents.unshift({
              id: `ev-manual-${sessionId}-${now.getTime()}`,
              kind: 'manual_session',
              date: creditedDay,
              startedAt: nowIso,
              endedAt: nowIso,
              durationSec: manualMin * 60,
              durationMin: manualMin,
              plannedMin,
              sessionId,
              label: `Sessão ${sessionId} (tempo informado manualmente)`,
              source: 'manual',
              version: 1,
              updatedAt: nowIso
            });
          }
        }

        delete nextTombstones[sessionId];
        nextDone[sessionId] = true;
        nextRecords[sessionId] = {
          sessionId,
          completedAt: nowIso,
          plannedMin,
          actualMin,
          timedMin,
          manualMin,
          completionMode,
          pace: s.pace,
          creditedDay
        };
        const syncedActivity = syncActivityWithEvents(
          bumpActivity(flushed.activity, { plannedMin }, creditedDay),
          nextEvents,
          s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas
        );
        return {
          ...s,
          done: nextDone,
          sessionDoneTombstones: nextTombstones,
          sessionRecords: nextRecords,
          sessionTrackedSec: flushed.trackedSec,
          activityEvents: nextEvents,
          activeTimer: s.activeTimer?.sessionId === sessionId ? null : s.activeTimer,
          activity: syncedActivity
        };
      });
      if (archivedPatches.length) void patchArchivedRecords('activityEvents', archivedPatches);
    },
    [mutate]
  );

  // ================= HISTÓRICO EDITÁVEL DE EVENTOS DE ESTUDO =================
  const updateActivityEvent = useCallback(
    (eventId: string, patch: { durationMin?: number; label?: string }) => {
      const nowIso = new Date().toISOString();
      mutate((s) => {
        let affectedSessionId: string | undefined;
        const nextEvents = (s.activityEvents || []).map((ev) => {
          if (ev.id !== eventId) return ev;
          affectedSessionId = ev.sessionId;
          const hasDurationPatch = patch.durationMin !== undefined && Number.isFinite(patch.durationMin);
          const nextMin = hasDurationPatch ? Math.max(0, Math.round(patch.durationMin!)) : ev.durationMin;
          const nextSec = hasDurationPatch ? nextMin * 60 : ev.durationSec;
          const endMs = new Date(ev.endedAt).getTime();
          const isSpanBased = ev.kind !== 'manual_session' && ev.kind !== 'immersion';
          const newStartedAt =
            hasDurationPatch && isSpanBased && Number.isFinite(endMs)
              ? new Date(endMs - nextSec * 1000).toISOString()
              : ev.startedAt;
          return {
            ...ev,
            durationMin: nextMin,
            durationSec: nextSec,
            startedAt: newStartedAt,
            label: patch.label !== undefined ? patch.label.trim() : ev.label,
            version: (ev.version || 1) + 1,
            updatedAt: nowIso
          };
        });
        const nextTrackedSec = { ...(s.sessionTrackedSec || {}) };
        if (affectedSessionId) {
          nextTrackedSec[affectedSessionId] = getSessionTimedSeconds(nextEvents, affectedSessionId);
        }
        return {
          ...s,
          activityEvents: nextEvents,
          sessionTrackedSec: nextTrackedSec,
          activity: syncActivityWithEvents(s.activity, nextEvents, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas)
        };
      });
      notify('Registro de estudo atualizado.');
    },
    [mutate, notify]
  );

  const deleteActivityEvent = useCallback(
    (eventId: string) => {
      const nowIso = new Date().toISOString();
      mutate((s) => {
        let affectedSessionId: string | undefined;
        const nextEvents = (s.activityEvents || []).map((ev) => {
          if (ev.id !== eventId) return ev;
          affectedSessionId = ev.sessionId;
          return { ...ev, deleted: true, version: (ev.version || 1) + 1, updatedAt: nowIso };
        });
        const nextTrackedSec = { ...(s.sessionTrackedSec || {}) };
        if (affectedSessionId) {
          nextTrackedSec[affectedSessionId] = getSessionTimedSeconds(nextEvents, affectedSessionId);
        }
        return {
          ...s,
          activityEvents: nextEvents,
          sessionTrackedSec: nextTrackedSec,
          activity: syncActivityWithEvents(s.activity, nextEvents, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas)
        };
      });
      notify('Registro removido do histórico.');
    },
    [mutate, notify]
  );

  const addManualStudyEvent = useCallback(
    (payload: { date?: string; durationMin: number; kind: 'manual_session' | 'immersion'; label: string; sessionId?: string }) => {
      const min = Math.max(1, Math.round(payload.durationMin));
      const now = new Date();
      const nowIso = now.toISOString();
      const day = payload.date || saoPauloTodayISO(now);
      const ev: StudyActivityEvent = {
        id: `ev-${payload.kind}-${now.getTime()}-${Math.random().toString(36).slice(2, 5)}`,
        kind: payload.kind,
        date: day,
        startedAt: nowIso,
        endedAt: nowIso,
        durationSec: min * 60,
        durationMin: min,
        sessionId: payload.sessionId,
        label: payload.label.trim() || (payload.kind === 'immersion' ? 'Imersão livre' : 'Estudo manual'),
        source: payload.kind === 'immersion' ? 'immersion' : 'manual',
        version: 1,
        updatedAt: nowIso
      };
      mutate((s) => {
        const nextEvents = [ev, ...(s.activityEvents || [])];
        return {
          ...s,
          activityEvents: nextEvents,
          activity: syncActivityWithEvents(s.activity, nextEvents, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas)
        };
      });
      notify(`+${min} min registrados (${ev.label}).`);
    },
    [mutate, notify]
  );

  const toggleTheme = useCallback(() => {
    mutate((s) => ({ ...s, theme: s.theme === 'night' ? 'day' : 'night' }));
  }, [mutate]);

  const setPace = useCallback((pace: '60' | '25') => {
    mutate((s) => ({ ...s, pace }));
  }, [mutate]);

  const toggleAutoSpeak = useCallback(() => {
    mutate((s) => ({ ...s, autoSpeak: !s.autoSpeak }));
  }, [mutate]);

  const toggleStepDone = useCallback((sessionId: string, stepKey: number | string) => {
    const nowIso = new Date().toISOString();
    mutate((s) => {
      const k = `${sessionId}:${stepKey}`;
      return {
        ...s,
        stepDone: { ...s.stepDone, [k]: !s.stepDone[k] },
        stepDoneUpdatedAt: { ...(s.stepDoneUpdatedAt || {}), [k]: nowIso }
      };
    });
  }, [mutate]);

  const setStepDoneValue = useCallback((sessionId: string, stepKey: number | string, value: boolean) => {
    const nowIso = new Date().toISOString();
    mutate((s) => {
      const k = `${sessionId}:${stepKey}`;
      if (!!s.stepDone[k] === value) return s;
      return {
        ...s,
        stepDone: { ...s.stepDone, [k]: value },
        stepDoneUpdatedAt: { ...(s.stepDoneUpdatedAt || {}), [k]: nowIso }
      };
    });
  }, [mutate]);

  const saveSessionNote = useCallback((sessionId: string, note: string) => {
    const nowIso = new Date().toISOString();
    mutate((s) => ({
      ...s,
      notes: { ...s.notes, [sessionId]: note },
      notesUpdatedAt: { ...(s.notesUpdatedAt || {}), [sessionId]: nowIso }
    }));
  }, [mutate]);

  const logImmersion = useCallback((minutes: number, label: string) => {
    const now = new Date();
    const nowIso = now.toISOString();
    const day = saoPauloTodayISO(now);
    const ev: StudyActivityEvent = {
      id: `ev-imm-${now.getTime()}-${Math.random().toString(36).slice(2, 5)}`,
      kind: 'immersion',
      date: day,
      startedAt: nowIso,
      endedAt: nowIso,
      durationSec: minutes * 60,
      durationMin: minutes,
      label,
      source: 'immersion',
      version: 1,
      updatedAt: nowIso
    };
    mutate((s) => {
      const nextEvents = [ev, ...(s.activityEvents || [])];
      return {
        ...s,
        activityEvents: nextEvents,
        activity: syncActivityWithEvents(s.activity, nextEvents, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas)
      };
    });
    notify(`+${minutes} min de imersão (${label}) registrados.`);
  }, [mutate, notify]);

  const answerQuiz = useCallback((key: string, picked: number) => {
    const nowIso = new Date().toISOString();
    mutate((s) => {
      const nextTombs = { ...(s.quizTombstones || {}) };
      delete nextTombs[key];
      return {
        ...s,
        quiz: { ...s.quiz, [key]: picked },
        quizUpdatedAt: { ...(s.quizUpdatedAt || {}), [key]: nowIso },
        quizTombstones: nextTombs
      };
    });
  }, [mutate]);

  const resetQuizKeys = useCallback((keys: string[]) => {
    const nowIso = new Date().toISOString();
    mutate((s) => {
      const nextQuiz = { ...s.quiz };
      const nextUpdatedAt = { ...(s.quizUpdatedAt || {}) };
      const nextTombs = { ...(s.quizTombstones || {}) };
      for (const k of keys) {
        delete nextQuiz[k];
        delete nextUpdatedAt[k];
        nextTombs[k] = nowIso;
      }
      return { ...s, quiz: nextQuiz, quizUpdatedAt: nextUpdatedAt, quizTombstones: nextTombs };
    });
  }, [mutate]);

  const updateEval = useCallback((month: number, field: keyof MonthEval, val: string) => {
    mutate((s) => ({
      ...s,
      evals: { ...s.evals, [month]: { ...(s.evals[month] || {}), [field]: val } }
    }));
  }, [mutate]);

  // ================= EXERCÍCIOS & CADERNO INTELIGENTE DE ERROS =================
  const recordExerciseAttempt = useCallback(
    (payload: {
      questionId: string;
      skillId: string;
      topic: string;
      level: ExerciseAttempt['level'];
      sessionId?: string;
      prompt: string;
      pickedIndex: number;
      pickedText: string;
      correctText: string;
      correct: boolean;
      usedHint: boolean;
      usedTranslation: boolean;
      revealedBeforeAnswer?: boolean;
      responseSec: number;
      probableCause: ErrorCause;
      explanation: string;
    }) => {
      const nowIso = new Date().toISOString();
      mutate((s) => {
        const alreadyTried = hasSeenExerciseQuestion(s, payload.questionId);
        const attempt: ExerciseAttempt = {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          questionId: payload.questionId,
          skillId: payload.skillId,
          level: payload.level,
          sessionId: payload.sessionId,
          pickedIndex: payload.pickedIndex,
          correct: payload.correct,
          firstAttempt: !alreadyTried,
          usedHint: payload.usedHint,
          usedTranslation: payload.usedTranslation,
          revealedBeforeAnswer: payload.revealedBeforeAnswer,
          responseSec: Math.max(1, Math.round(payload.responseSec)),
          at: nowIso
        };

        const nextErrors = { ...(s.errorNotebook || {}) };
        if (!payload.correct) {
          const prev = nextErrors[payload.questionId];
          const entry: ErrorNotebookEntry = {
            id: prev?.id || `err-${payload.questionId}`,
            questionId: payload.questionId,
            skillId: payload.skillId,
            topic: payload.topic,
            level: payload.level,
            prompt: payload.prompt,
            pickedText: payload.pickedText,
            correctText: payload.correctText,
            probableCause: payload.probableCause,
            explanation: payload.explanation,
            count: (prev?.count || 0) + 1,
            resolved: false,
            createdAt: prev?.createdAt || nowIso,
            lastSeenAt: nowIso
          };
          nextErrors[payload.questionId] = entry;
        } else if (!payload.usedHint && !payload.revealedBeforeAnswer) {
          // Seção 16: um erro NÃO é resolvido apenas repetindo a mesma questão no mesmo dia.
          // Ele é resolvido quando você comprova transferência em OUTRA questão equivalente da mesma habilidade
          // OU acerta novamente a mesma questão em um dia distinto.
          const todaySp = isoToSaoPauloDay(nowIso);
          for (const [errKey, entry] of Object.entries(nextErrors)) {
            if (entry.resolved || entry.skillId !== payload.skillId) continue;
            const isEquivalentTransfer = entry.questionId !== payload.questionId;
            const isLaterDayRecall =
              entry.questionId === payload.questionId && isoToSaoPauloDay(entry.lastSeenAt) !== todaySp;
            if (isEquivalentTransfer || isLaterDayRecall) {
              nextErrors[errKey] = {
                ...entry,
                resolved: true,
                lastReviewedAt: nowIso
              };
            }
          }
        }

        return {
          ...s,
          exerciseAttempts: [attempt, ...s.exerciseAttempts],
          errorNotebook: nextErrors,
          activity: bumpActivity(s.activity, { exercisesDone: 1 })
        };
      });
    },
    [mutate]
  );

  const toggleErrorResolved = useCallback((questionId: string) => {
    mutate((s) => {
      const entry = s.errorNotebook[questionId];
      if (!entry) return s;
      return {
        ...s,
        errorNotebook: {
          ...s.errorNotebook,
          [questionId]: { ...entry, resolved: !entry.resolved, lastReviewedAt: new Date().toISOString() }
        }
      };
    });
  }, [mutate]);

  const updateErrorCause = useCallback((questionId: string, probableCause: ErrorCause) => {
    mutate((s) => {
      const entry = s.errorNotebook[questionId];
      if (!entry) return s;
      return {
        ...s,
        errorNotebook: {
          ...s.errorNotebook,
          [questionId]: {
            ...entry,
            probableCause,
            causeManuallyEdited: true,
            lastReviewedAt: new Date().toISOString()
          }
        }
      };
    });
    notify('Classificação do erro atualizada.');
  }, [mutate, notify]);

  // ================= ANKI FSRS + UNDO (SYNC-SAFE) + SUSPEND + BATCH + UNLOCK =================
  const reviewCard = useCallback((cardId: string, rating: Rating) => {
    const now = new Date();
    const nowIso = now.toISOString();
    const logId = `rev-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`;
    const day = saoPauloTodayISO(now);
    const prevTarget = stateRef.current.cards.find((c) => c.id === cardId);
    if (!prevTarget) return;

    setLastReviewUndo({ card: { ...prevTarget }, logId, day });
    mutate((s) => {
      const target = s.cards.find((c) => c.id === cardId);
      if (!target) return s;
      const wasNew = target.state === 0;
      const scheduled = scheduleCard(target, rating, now).card;
      const nextCard: SRSCard = {
        ...scheduled,
        cardRev: (target.cardRev || target.reps || 0) + 1,
        lastLogId: logId,
        updatedAt: nowIso
      };
      const nextCards = s.cards.map((c) => (c.id === cardId ? nextCard : c));
      const nextLogs = [
        { id: logId, cardId, rating, at: nowIso, wasNew, prevState: target.state },
        ...s.reviewLogs
      ];
      return {
        ...s,
        cards: nextCards,
        reviewLogs: nextLogs,
        activity: bumpActivity(s.activity, { reviews: 1 }, day)
      };
    });
  }, [mutate]);

  const undoLastReview = useCallback(() => {
    if (!lastReviewUndo) return;
    const snap = lastReviewUndo;
    const nowIso = new Date().toISOString();
    mutate((s) => {
      const current = s.cards.find((c) => c.id === snap.card.id);
      const nextRev = Math.max(current?.cardRev || 0, snap.card.cardRev || 0, snap.card.reps + 1) + 1;
      const restoredCard: SRSCard = {
        ...snap.card,
        cardRev: nextRev,
        lastLogId: snap.card.lastLogId ?? null,
        lastUndoneLogId: snap.logId,
        lastUndoneAt: nowIso,
        updatedAt: nowIso
      };
      return {
        ...s,
        cards: s.cards.map((c) => (c.id === snap.card.id ? restoredCard : c)),
        reviewLogs: s.reviewLogs.filter((l) => l.id !== snap.logId),
        deletedReviewLogIds: Array.from(new Set([...(s.deletedReviewLogIds || []), snap.logId])),
        activity: bumpActivity(s.activity, { reviews: -1 }, snap.day)
      };
    });
    setLastReviewUndo(null);
    notify('Última revisão desfeita (sincronização protegida).');
  }, [lastReviewUndo, mutate, notify]);

  const addCard = useCallback(
    (payload: {
      deck: DeckName;
      term: string;
      context: string;
      meaning: string;
      notes?: string;
      tags?: string[];
      level?: SRSCard['level'];
      partOfSpeech?: string;
      source: SRSCard['source'];
    }) => {
      const now = new Date().toISOString();
      const card: SRSCard = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        deck: payload.deck,
        term: payload.term.trim(),
        context: payload.context.trim(),
        meaning: payload.meaning.trim(),
        notes: payload.notes?.trim() || '',
        tags: payload.tags || [],
        level: payload.level,
        partOfSpeech: payload.partOfSpeech,
        source: payload.source,
        state: 0,
        due: now,
        stability: 0,
        difficulty: 0,
        elapsedDays: 0,
        scheduledDays: 0,
        reps: 0,
        lapses: 0,
        lastReview: null,
        createdAt: now,
        updatedAt: now
      };
      mutate((s) => ({ ...s, cards: [card, ...s.cards] }));
      notify(`"${card.term}" salvo no Anki.`);
    },
    [mutate, notify]
  );

  const addCardsBatch = useCallback(
    (newCards: SRSCard[]) => {
      const cur = stateRef.current;
      const existingIds = new Set(cur.cards.map((c) => c.id));
      const deletedSet = new Set(cur.deletedCardIds || []);
      const filtered = newCards.filter((c) => !existingIds.has(c.id) && !deletedSet.has(c.id));
      if (!filtered.length) return 0;

      mutate((s) => {
        const sExisting = new Set(s.cards.map((c) => c.id));
        const sDeleted = new Set(s.deletedCardIds || []);
        const toAdd = filtered.filter((c) => !sExisting.has(c.id) && !sDeleted.has(c.id));
        if (!toAdd.length) return s;
        return { ...s, cards: [...s.cards, ...toAdd] };
      });
      notify(`+${plural(filtered.length, 'cartão adicionado', 'cartões adicionados')} à biblioteca.`);
      return filtered.length;
    },
    [mutate, notify]
  );

  const deleteCard = useCallback((cardId: string) => {
    mutate((s) => ({
      ...s,
      cards: s.cards.filter((c) => c.id !== cardId),
      deletedCardIds: Array.from(new Set([...(s.deletedCardIds || []), cardId]))
    }));
    notify('Cartão removido.');
  }, [mutate, notify]);

  const updateCard = useCallback(
    (
      cardId: string,
      patch: { deck: DeckName; term: string; context: string; meaning: string; notes: string; tags?: string[] }
    ) => {
      const nowIso = new Date().toISOString();
      mutate((s) => ({
        ...s,
        cards: s.cards.map((c) =>
          c.id === cardId
            ? {
                ...c,
                deck: patch.deck,
                term: patch.term.trim(),
                context: patch.context.trim(),
                meaning: patch.meaning.trim(),
                notes: patch.notes.trim(),
                tags: patch.tags ?? c.tags,
                updatedAt: nowIso,
                userEdited: true
              }
            : c
        )
      }));
      notify('Cartão atualizado.');
    },
    [mutate, notify]
  );

  const toggleSuspendCard = useCallback((cardId: string) => {
    mutate((s) => ({
      ...s,
      cards: s.cards.map((c) =>
        c.id === cardId ? { ...c, suspended: !c.suspended, updatedAt: new Date().toISOString() } : c
      )
    }));
  }, [mutate]);

  const batchUpdateCards = useCallback(
    (cardIds: string[], action: { deck?: DeckName; suspended?: boolean; addTag?: string; remove?: boolean }) => {
      const idSet = new Set(cardIds);
      const nowIso = new Date().toISOString();
      mutate((s) => {
        if (action.remove) {
          return {
            ...s,
            cards: s.cards.filter((c) => !idSet.has(c.id)),
            deletedCardIds: Array.from(new Set([...(s.deletedCardIds || []), ...cardIds]))
          };
        }
        return {
          ...s,
          cards: s.cards.map((c) => {
            if (!idSet.has(c.id)) return c;
            const tags = action.addTag
              ? Array.from(new Set([...(c.tags || []), action.addTag.trim()]))
              : c.tags;
            return {
              ...c,
              deck: action.deck ?? c.deck,
              suspended: action.suspended ?? c.suspended,
              tags,
              updatedAt: nowIso,
              userEdited: action.deck !== undefined ? true : c.userEdited
            };
          })
        };
      });
      notify(
        action.remove
          ? `${plural(cardIds.length, 'cartão removido', 'cartões removidos')} em lote.`
          : `${plural(cardIds.length, 'cartão atualizado', 'cartões atualizados')} em lote.`
      );
    },
    [mutate, notify]
  );

  // ================= DICIONÁRIO PESSOAL UNIFICADO =================
  const upsertLexiconWord = useCallback(
    (payload: {
      word: string;
      status?: LexiconStatus;
      meaning?: string;
      partOfSpeech?: string;
      phonetic?: string;
      example?: { en: string; pt?: string; source: string };
      incrementExposure?: boolean;
      silent?: boolean;
    }) => {
      const norm = normalizeWord(payload.word);
      if (!norm || norm.length < 2) return;
      const nowIso = new Date().toISOString();
      mutate((s) => {
        const prev = s.lexicon[norm];
        const nextStatus: LexiconStatus = payload.status || prev?.status || 'encountered';
        const examples = prev?.examples ? [...prev.examples] : [];
        if (payload.example && !examples.some((e) => e.en === payload.example?.en)) {
          examples.unshift(payload.example);
        }
        const entry: LexiconEntry = {
          ...(prev || {}),
          word: norm,
          display: prev?.display || payload.word.trim(),
          status: nextStatus,
          meaning: payload.meaning !== undefined ? payload.meaning : prev?.meaning || '',
          partOfSpeech: payload.partOfSpeech || prev?.partOfSpeech,
          phonetic: payload.phonetic || prev?.phonetic,
          exposures: (prev?.exposures || 0) + (payload.incrementExposure ? 1 : 0) || 1,
          examples: examples.slice(0, 8),
          family: prev?.family || [],
          firstSeenAt: prev?.firstSeenAt || nowIso,
          updatedAt: nowIso
        };

        const knownSet = new Set(s.knownWords || []);
        if (nextStatus === 'familiar' || nextStatus === 'consolidated') knownSet.add(norm);
        else knownSet.delete(norm);

        return {
          ...s,
          lexicon: { ...s.lexicon, [norm]: entry },
          knownWords: Array.from(knownSet),
          deletedLexiconWords: (s.deletedLexiconWords || []).filter((w) => w !== norm)
        };
      });
      if (!payload.silent && payload.status) {
        const labels: Record<LexiconStatus, string> = {
          unknown: 'Desconhecida',
          encountered: 'Encontrada',
          learning: 'Em aprendizado',
          familiar: 'Familiar',
          consolidated: 'Consolidada',
          needs_review: 'Precisa revisar',
          ignored: 'Ignorada'
        };
        notify(`"${norm}" marcada como ${labels[payload.status]}.`);
      }
    },
    [mutate, notify]
  );

  const deleteLexiconWord = useCallback(
    (rawWord: string) => {
      const w = normalizeWord(rawWord);
      if (!w) return;
      mutate((s) => {
        const nextLex = { ...(s.lexicon || {}) };
        delete nextLex[w];
        return {
          ...s,
          lexicon: nextLex,
          knownWords: (s.knownWords || []).filter((x) => normalizeWord(x) !== w),
          deletedLexiconWords: Array.from(new Set([...(s.deletedLexiconWords || []), w]))
        };
      });
      notify(`"${w}" removida do dicionário pessoal.`);
    },
    [mutate, notify]
  );

  const toggleKnownWord = useCallback(
    (rawWord: string) => {
      const w = normalizeWord(rawWord);
      if (!w || w.length < 2) return;
      const cur = stateRef.current.lexicon[w]?.status;
      const nextStatus: LexiconStatus = cur === 'familiar' || cur === 'consolidated' ? 'learning' : 'familiar';
      upsertLexiconWord({ word: w, status: nextStatus });
    },
    [upsertLexiconWord]
  );

  const markWordsBatchStatus = useCallback(
    (rawWords: string[], status: LexiconStatus) => {
      const normalized = Array.from(
        new Set(rawWords.map((raw) => normalizeWord(raw)).filter((w) => w.length >= 2))
      );
      if (!normalized.length) return;
      const nowIso = new Date().toISOString();
      const restoredSet = new Set(normalized);
      mutate((s) => {
        const nextLex = { ...(s.lexicon || {}) };
        const knownSet = new Set(s.knownWords || []);
        for (const w of normalized) {
          const prev = nextLex[w];
          nextLex[w] = {
            ...(prev || {}),
            word: w,
            display: prev?.display || w,
            status,
            meaning: prev?.meaning || '',
            partOfSpeech: prev?.partOfSpeech,
            phonetic: prev?.phonetic,
            exposures: (prev?.exposures || 0) + 1,
            examples: prev?.examples || [],
            family: prev?.family || [],
            firstSeenAt: prev?.firstSeenAt || nowIso,
            updatedAt: nowIso
          };
          if (status === 'familiar' || status === 'consolidated') knownSet.add(w);
          else knownSet.delete(w);
        }
        return {
          ...s,
          lexicon: nextLex,
          knownWords: Array.from(knownSet),
          deletedLexiconWords: (s.deletedLexiconWords || []).filter((w) => !restoredSet.has(w))
        };
      });
      notify(`${plural(normalized.length, 'palavra atualizada', 'palavras atualizadas')} no dicionário pessoal.`);
    },
    [mutate, notify]
  );

  // ================= LEITURA, LEGENDAS (COM SEGMENTOS REAIS!), ESCUTA & IMERSÃO =================
  const recordReadingSession = useCallback(
    (payload: Omit<ReadingHistoryEntry, 'id' | 'at' | 'verifiedWpm'>) => {
      const now = new Date();
      const nowIso = now.toISOString();
      const rawSegments: ActiveTimeSegment[] =
        payload.activeSegments && payload.activeSegments.length > 0
          ? payload.activeSegments
          : payload.elapsedSec > 0
            ? [{ startedAt: new Date(now.getTime() - Math.round(payload.elapsedSec) * 1000).toISOString(), endedAt: nowIso }]
            : [];
      const daySlices = splitActiveSegmentsBySaoPauloDay(rawSegments);
      const realSec =
        rawSegments.length > 0 ? sumActiveSegmentsSec(rawSegments) : Math.max(0, Math.round(payload.elapsedSec || 0));

      const verifiedWpm =
        payload.comprehensionPct !== null && payload.comprehensionPct >= 75 && payload.presentationWpm >= 30 && payload.presentationWpm <= 500
          ? Math.round(payload.presentationWpm)
          : null;
      const entry: ReadingHistoryEntry = {
        ...payload,
        elapsedSec: realSec,
        activeSegments: rawSegments.length ? rawSegments : undefined,
        id: `rd-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
        verifiedWpm,
        at: nowIso
      };

      const newEvents: StudyActivityEvent[] = [];
      if (realSec >= 5) {
        daySlices.forEach((slice, idx) => {
          if (slice.durationSec < 1) return;
          newEvents.push({
            id: `ev-read-${entry.id}${idx > 0 ? `-s${idx}` : ''}`,
            kind: 'independent_reading',
            date: slice.date,
            startedAt: slice.startedAt,
            endedAt: slice.endedAt,
            durationSec: slice.durationSec,
            durationMin: Math.round(slice.durationSec / 60),
            contentId: payload.textId,
            label: `Leitura: ${payload.title}`,
            source: 'reader',
            version: 1,
            updatedAt: nowIso
          });
        });
      }

      mutate((s) => {
        const nextEvents = [...newEvents, ...(s.activityEvents || [])];
        const withWords = bumpActivity(s.activity, { wordsRead: payload.wordCount }, saoPauloTodayISO(now));
        return {
          ...s,
          wordsReadTotal: s.wordsReadTotal + payload.wordCount,
          bestReadingWpm: verifiedWpm ? Math.max(s.bestReadingWpm || 0, verifiedWpm) : s.bestReadingWpm,
          readingHistory: [entry, ...(s.readingHistory || [])],
          readingBookmarks: {
            ...(s.readingBookmarks || {}),
            [payload.textId]: {
              scrollPct: 100,
              paragraphIndex: s.readingBookmarks?.[payload.textId]?.paragraphIndex,
              favorite: s.readingBookmarks?.[payload.textId]?.favorite || false,
              completed: true,
              updatedAt: entry.at
            }
          },
          activityEvents: nextEvents,
          activity: newEvents.length
            ? syncActivityWithEvents(withWords, nextEvents, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas)
            : withWords
        };
      });
      notify(
        verifiedWpm
          ? `Leitura concluída com compreensão validada (${payload.comprehensionPct}% · ${verifiedWpm} WPM).`
          : payload.comprehensionPct !== null && payload.comprehensionPct >= 75
            ? `Leitura concluída (${payload.comprehensionPct}% no quiz · ${payload.wordCount.toLocaleString('pt-BR')} palavras). Use o cronômetro durante a leitura para registrar WPM.`
            : `+${payload.wordCount.toLocaleString('pt-BR')} palavras lidas registradas (acerte 75%+ no quiz com cronômetro ativo para validar WPM).`
      );
    },
    [mutate, notify]
  );

  const saveReadingPosition = useCallback((textId: string, paragraphIndex: number, scrollPct: number) => {
    mutate((s) => {
      const prev = s.readingBookmarks?.[textId];
      return {
        ...s,
        readingBookmarks: {
          ...(s.readingBookmarks || {}),
          [textId]: {
            scrollPct: Math.max(0, Math.min(100, Math.round(scrollPct))),
            paragraphIndex: Math.max(0, paragraphIndex),
            favorite: prev?.favorite || false,
            completed: prev?.completed || false,
            updatedAt: new Date().toISOString()
          }
        }
      };
    });
  }, [mutate]);

  const toggleReadingFavorite = useCallback((textId: string) => {
    mutate((s) => {
      const prev = s.readingBookmarks?.[textId];
      return {
        ...s,
        readingBookmarks: {
          ...(s.readingBookmarks || {}),
          [textId]: {
            scrollPct: prev?.scrollPct || 0,
            paragraphIndex: prev?.paragraphIndex,
            completed: prev?.completed || false,
            favorite: !prev?.favorite,
            updatedAt: new Date().toISOString()
          }
        }
      };
    });
  }, [mutate]);

  const recordSubtitleSession = useCallback(
    (payload: Omit<SubtitleHistoryEntry, 'id' | 'at' | 'verifiedWpm'>) => {
      const now = new Date();
      const nowIso = now.toISOString();
      const verifiedWpm =
        payload.comprehensionPct !== null && payload.comprehensionPct >= 75
          ? payload.presentationWpm
          : null;

      // Seção 3: registra EXCLUSIVAMENTE os segmentos realmente ativos (nunca engloba pausas no intervalo!)
      const rawSegments: ActiveTimeSegment[] =
        payload.activeSegments && payload.activeSegments.length > 0
          ? payload.activeSegments
          : typeof payload.elapsedSec === 'number' && Number.isFinite(payload.elapsedSec) && payload.elapsedSec > 0
            ? [{ startedAt: new Date(now.getTime() - Math.round(payload.elapsedSec) * 1000).toISOString(), endedAt: nowIso }]
            : [];
      const daySlices = splitActiveSegmentsBySaoPauloDay(rawSegments);
      const realSec =
        rawSegments.length > 0
          ? sumActiveSegmentsSec(rawSegments)
          : typeof payload.elapsedSec === 'number' && Number.isFinite(payload.elapsedSec)
            ? Math.max(0, Math.round(payload.elapsedSec))
            : 0;
      const startedAtIso = daySlices[0]?.startedAt || payload.startedAt || nowIso;

      const entry: SubtitleHistoryEntry = {
        ...payload,
        elapsedSec: realSec,
        startedAt: startedAtIso,
        activeSegments: rawSegments.length ? rawSegments : undefined,
        id: `sub-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
        verifiedWpm,
        at: nowIso
      };

      const newEvents: StudyActivityEvent[] = [];
      if (realSec >= 5) {
        daySlices.forEach((slice, idx) => {
          if (slice.durationSec < 1) return;
          newEvents.push({
            id: `ev-sub-${entry.id}${idx > 0 ? `-s${idx}` : ''}`,
            kind: 'independent_subtitle',
            date: slice.date,
            startedAt: slice.startedAt,
            endedAt: slice.endedAt,
            durationSec: slice.durationSec,
            durationMin: Math.round(slice.durationSec / 60),
            contentId: payload.sceneId,
            label: `Legendas: ${payload.title} (Passada ${payload.passNumber})`,
            source: 'subtitle',
            version: 1,
            updatedAt: nowIso
          });
        });
      }

      mutate((s) => {
        const nextEvents = [...newEvents, ...(s.activityEvents || [])];
        return {
          ...s,
          bestWpm: verifiedWpm ? Math.max(s.bestWpm || 0, verifiedWpm) : s.bestWpm,
          subtitleHistory: [entry, ...(s.subtitleHistory || [])],
          activityEvents: nextEvents,
          activity: newEvents.length
            ? syncActivityWithEvents(s.activity, nextEvents, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas)
            : s.activity
        };
      });
    },
    [mutate]
  );

  const recordListeningSession = useCallback(
    (payload: Omit<ListeningHistoryEntry, 'id' | 'at'>) => {
      const now = new Date();
      const nowIso = now.toISOString();
      const rawSegments: ActiveTimeSegment[] =
        payload.activeSegments && payload.activeSegments.length > 0
          ? payload.activeSegments
          : payload.elapsedSec > 0
            ? [{ startedAt: new Date(now.getTime() - Math.round(payload.elapsedSec) * 1000).toISOString(), endedAt: nowIso }]
            : [];
      const daySlices = splitActiveSegmentsBySaoPauloDay(rawSegments);
      const realSec =
        rawSegments.length > 0 ? sumActiveSegmentsSec(rawSegments) : Math.max(0, Math.round(payload.elapsedSec || 0));

      const entry: ListeningHistoryEntry = {
        ...payload,
        elapsedSec: realSec,
        activeSegments: rawSegments.length ? rawSegments : undefined,
        id: `lst-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
        at: nowIso
      };

      const newEvents: StudyActivityEvent[] = [];
      if (realSec >= 5) {
        daySlices.forEach((slice, idx) => {
          if (slice.durationSec < 1) return;
          newEvents.push({
            id: `ev-lst-${entry.id}${idx > 0 ? `-s${idx}` : ''}`,
            kind: 'independent_listening',
            date: slice.date,
            startedAt: slice.startedAt,
            endedAt: slice.endedAt,
            durationSec: slice.durationSec,
            durationMin: Math.round(slice.durationSec / 60),
            contentId: payload.activityId,
            label: `Escuta: ${payload.title} (Passada ${payload.passNumber})`,
            source: 'listening',
            version: 1,
            updatedAt: nowIso
          });
        });
      }

      mutate((s) => {
        const nextEvents = [...newEvents, ...(s.activityEvents || [])];
        return {
          ...s,
          listeningHistory: [entry, ...(s.listeningHistory || [])],
          activityEvents: nextEvents,
          activity: newEvents.length
            ? syncActivityWithEvents(s.activity, nextEvents, s.historicalRollup?.archivedDailyByDate, s.historicalRollup?.archivedRecordDeltas)
            : s.activity
        };
      });

      const msg =
        payload.evidenceClassification === 'no_audio'
          ? `Respostas salvas (${payload.comprehensionPct ?? 0}%) — sem áudio reproduzido (não conta como evidência auditiva independente).`
          : payload.evidenceClassification === 'partial_audio'
            ? `Sessão salva (${payload.comprehensionPct ?? 0}%) — reprodução parcial de áudio (não conta como escuta independente completa).`
            : payload.evidenceClassification === 'audio_failed'
              ? `Sessão salva (${payload.comprehensionPct ?? 0}%) — houve falha na reprodução de áudio.`
              : payload.evidenceClassification === 'repeat'
                ? `Repetição auditiva registrada (${payload.comprehensionPct ?? 0}%) — atividade já conhecida anteriormente.`
                : payload.independentListening
                  ? `Escuta independente validada (${payload.comprehensionPct ?? 0}% após áudio completo sem texto).`
                  : `Sessão de compreensão auditiva salva (${payload.comprehensionPct ?? 0}% com apoio textual).`;
      notify(msg);
    },
    [mutate, notify]
  );

  const saveCustomText = useCallback((title: string, level: string, content: string): string => {
    const id = `txt-${Date.now()}`;
    mutate((s) => ({
      ...s,
      savedTexts: [{ id, title, level, content, createdAt: new Date().toISOString() }, ...s.savedTexts],
      deletedSavedTextIds: (s.deletedSavedTextIds || []).filter((x) => x !== id)
    }));
    notify('Texto salvo na sua biblioteca.');
    return id;
  }, [mutate, notify]);

  const deleteCustomText = useCallback((id: string) => {
    mutate((s) => ({
      ...s,
      savedTexts: s.savedTexts.filter((t) => t.id !== id),
      deletedSavedTextIds: Array.from(new Set([...(s.deletedSavedTextIds || []), id]))
    }));
    notify('Texto removido da biblioteca.');
  }, [mutate, notify]);

  const upsertImmersionRecord = useCallback(
    (rec: Omit<ImmersionRecord, 'id' | 'updatedAt'> & { id?: string }) => {
      const nowIso = new Date().toISOString();
      const id = rec.id || `imm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const full: ImmersionRecord = {
        ...rec,
        minutesLogged: Number.isFinite(rec.minutesLogged) ? Math.max(0, rec.minutesLogged) : 0,
        id,
        updatedAt: nowIso
      };
      let archivedPatches: ArchivedEventPatch[] = [];
      mutate((s) => {
        const exists = s.immersionLog.some((x) => x.id === id);
        const nextLog = exists
          ? s.immersionLog.map((x) => (x.id === id ? full : x))
          : [full, ...s.immersionLog];
        const nextEvents = [...(s.activityEvents || [])];
        let nextRollup = s.historicalRollup;
        const historicalEntries = Object.entries(s.historicalRollup?.archivedRecordDeltas || {})
          .filter(([, delta]) => delta.bucket === 'activityEvents' && delta.record.kind === 'immersion' && delta.record.contentId === id && !delta.record.deleted)
          .sort(([, a], [, b]) => String(b.record.endedAt || '').localeCompare(String(a.record.endedAt || '')));
        const historicalSec = historicalEntries.reduce((sum, [, delta]) =>
          sum + (Number(delta.record.durationSec) || Number(delta.record.durationMin || 0) * 60), 0);
        let historicalToRemoveSec = Math.max(0, historicalSec - full.minutesLogged * 60);
        if (historicalToRemoveSec > 0 && nextRollup) {
          const archivedRecordDeltas = { ...(nextRollup.archivedRecordDeltas || {}) };
          const archivedDailyByDate = { ...(nextRollup.archivedDailyByDate || {}) };
          let deletedHistoricalEvents = 0;
          for (const [key, delta] of historicalEntries) {
            if (historicalToRemoveSec <= 0) break;
            const eventSec = Number(delta.record.durationSec) || Number(delta.record.durationMin || 0) * 60;
            const removedSec = Math.min(eventSec, historicalToRemoveSec);
            const remainingSec = eventSec - removedSec;
            historicalToRemoveSec -= removedSec;
            const deleted = remainingSec === 0;
            if (deleted) deletedHistoricalEvents++;
            const updatedRecord: Record<string, unknown> = {
              ...delta.record,
              durationSec: remainingSec,
              durationMin: Math.round(remainingSec / 60),
              deleted,
              version: (Number(delta.record.version) || 1) + 1,
              updatedAt: nowIso
            };
            archivedRecordDeltas[key] = {
              ...delta,
              record: updatedRecord
            };
            archivedPatches.push({
              recordId: String(updatedRecord.id),
              payload: updatedRecord,
              at: typeof updatedRecord.endedAt === 'string' ? updatedRecord.endedAt : String(updatedRecord.date || '')
            });
            const day = typeof delta.record.date === 'string' ? delta.record.date : '';
            if (day && archivedDailyByDate[day]) {
              const daily = archivedDailyByDate[day];
              const beforeSec = daily.immersionSec ?? daily.immersionMin * 60;
              const afterSec = Math.max(0, beforeSec - removedSec);
              archivedDailyByDate[day] = {
                ...daily,
                immersionSec: afterSec,
                immersionMin: Math.round(afterSec / 60)
              };
            }
          }
          nextRollup = {
            ...nextRollup,
            archivedRecordDeltas,
            archivedDailyByDate,
            archivedEvents: Math.max(0, nextRollup.archivedEvents - deletedHistoricalEvents),
            archivedImmersionMin: Object.values(archivedDailyByDate).reduce((sum, day) => sum + day.immersionMin, 0),
            lastArchivedAt: nowIso
          };
        }
        const adjustedHistoricalSec = Math.min(historicalSec, full.minutesLogged * 60);
        const targetActiveSec = Math.max(0, full.minutesLogged * 60 - adjustedHistoricalSec);
        const activeEvents = nextEvents
          .filter((event) => event.kind === 'immersion' && event.contentId === id && !event.deleted)
          .sort((a, b) => (a.endedAt || '').localeCompare(b.endedAt || ''));
        let activeTotalSec = activeEvents.reduce((sum, event) => sum + (event.durationSec || event.durationMin * 60), 0);
        if (activeTotalSec > targetActiveSec) {
          let remainingToRemove = activeTotalSec - targetActiveSec;
          for (const event of [...activeEvents].reverse()) {
            if (remainingToRemove <= 0) break;
            const eventSec = event.durationSec || event.durationMin * 60;
            const removedSec = Math.min(eventSec, remainingToRemove);
            const remainingSec = eventSec - removedSec;
            remainingToRemove -= removedSec;
            const index = nextEvents.findIndex((candidate) => candidate.id === event.id);
            if (index >= 0) {
              nextEvents[index] = {
                ...event,
                durationSec: remainingSec,
                durationMin: Math.round(remainingSec / 60),
                deleted: remainingSec === 0,
                version: (event.version || 1) + 1,
                updatedAt: nowIso
              };
            }
          }
        } else if (targetActiveSec > activeTotalSec) {
          const deltaSec = targetActiveSec - activeTotalSec;
          nextEvents.unshift({
            id: `ev-myimm-${id}-${Date.now()}`,
            kind: 'immersion',
            date: saoPauloTodayISO(),
            startedAt: nowIso,
            endedAt: nowIso,
            durationSec: deltaSec,
            durationMin: Math.round(deltaSec / 60),
            contentId: id,
            label: `${full.category}: ${full.title}`,
            source: 'immersion',
            version: 1,
            updatedAt: nowIso
          });
        }
        return {
          ...s,
          immersionLog: nextLog,
          activityEvents: nextEvents,
          historicalRollup: nextRollup,
          activity: syncActivityWithEvents(s.activity, nextEvents, nextRollup?.archivedDailyByDate, nextRollup?.archivedRecordDeltas)
        };
      });
      if (archivedPatches.length) void patchArchivedRecords('activityEvents', archivedPatches);
      notify(`"${full.title}" salvo em Minha Imersão.`);
    },
    [mutate, notify]
  );

  const deleteImmersionRecord = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    let archivedPatches: ArchivedEventPatch[] = [];
    mutate((s) => {
      const archivedMutation = softDeleteArchivedActivityEvents(
        s,
        (event) => event.kind === 'immersion' && event.contentId === id,
        nowIso
      );
      archivedPatches = archivedMutation.patches;
      const nextEvents = (s.activityEvents || []).map((ev) =>
        ev.contentId === id && ev.kind === 'immersion' && !ev.deleted
          ? { ...ev, deleted: true, version: (ev.version || 1) + 1, updatedAt: nowIso }
          : ev
      );
      return {
        ...s,
        immersionLog: s.immersionLog.filter((x) => x.id !== id),
        deletedImmersionIds: Array.from(new Set([...(s.deletedImmersionIds || []), id])),
        activityEvents: nextEvents,
        historicalRollup: archivedMutation.historicalRollup,
        activity: syncActivityWithEvents(s.activity, nextEvents, archivedMutation.historicalRollup?.archivedDailyByDate, archivedMutation.historicalRollup?.archivedRecordDeltas)
      };
    });
    if (archivedPatches.length) void patchArchivedRecords('activityEvents', archivedPatches);
    notify('Registro removido.');
  }, [mutate, notify]);

  const saveMediaPosition = useCallback(
    (mediaKey: string, data: { timeSec: number; delaySec: number; ptDelaySec?: number; bookmarks: { timeSec: number; label: string }[] }) => {
      mutate((s) => ({
        ...s,
        mediaPositions: {
          ...(s.mediaPositions || {}),
          [mediaKey]: { ...data, updatedAt: new Date().toISOString() }
        }
      }));
    },
    [mutate]
  );

  // ================= SENTIDOS LEXICAIS, CAPTURA RÁPIDA, HISTÓRIA, AUTONOMIA & PAUSAS =================
  const upsertLexiconSense = useCallback(
    (rawWord: string, sense: Omit<LexiconSense, 'updatedAt'>) => {
      const norm = normalizeWord(rawWord);
      if (!norm || norm.length < 2) return;
      const nowIso = new Date().toISOString();
      mutate((s) => {
        const prev = s.lexicon[norm];
        const prevSenses = prev?.structuredSenses || [];
        const exists = prevSenses.some((x) => x.id === sense.id);
        const nextSenses: LexiconSense[] = exists
          ? prevSenses.map((x) => (x.id === sense.id ? { ...sense, updatedAt: nowIso } : x))
          : [...prevSenses, { ...sense, updatedAt: nowIso }];
        const anyKnown = nextSenses.some((x) => x.status === 'familiar' || x.status === 'consolidated');
        const entry: LexiconEntry = {
          ...(prev || {}),
          word: norm,
          display: prev?.display || rawWord.trim(),
          status: anyKnown ? (prev?.status === 'consolidated' ? 'consolidated' : 'familiar') : 'learning',
          meaning: prev?.meaning || nextSenses.map((x) => x.meaning).join(' / '),
          structuredSenses: nextSenses,
          exposures: (prev?.exposures || 0) + 1,
          examples: prev?.examples || [],
          firstSeenAt: prev?.firstSeenAt || nowIso,
          updatedAt: nowIso
        };
        const knownSet = new Set(s.knownWords || []);
        if (anyKnown) knownSet.add(norm);
        else knownSet.delete(norm);
        return {
          ...s,
          lexicon: { ...s.lexicon, [norm]: entry },
          knownWords: Array.from(knownSet),
          deletedLexiconWords: (s.deletedLexiconWords || []).filter((w) => w !== norm)
        };
      });
    },
    [mutate]
  );

  const addQuickInboxItem = useCallback(
    (payload: Omit<QuickInboxItem, 'id' | 'createdAt' | 'processed'>) => {
      const item: QuickInboxItem = {
        ...payload,
        id: `qcap-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        text: payload.text.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        processed: false
      };
      if (!item.text) return;
      mutate((s) => ({
        ...s,
        quickInbox: [item, ...(s.quickInbox || [])]
      }));
      notify('Capturado na Caixa de Entrada de Vocabulário.');
    },
    [mutate, notify]
  );

  const toggleQuickInboxProcessed = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    mutate((s) => ({
      ...s,
      quickInbox: (s.quickInbox || []).map((x) =>
        x.id === id ? { ...x, processed: !x.processed, updatedAt: nowIso } : x
      )
    }));
  }, [mutate]);

  const deleteQuickInboxItem = useCallback((id: string) => {
    mutate((s) => ({
      ...s,
      quickInbox: (s.quickInbox || []).filter((x) => x.id !== id),
      deletedQuickInboxIds: Array.from(new Set([...(s.deletedQuickInboxIds || []), id]))
    }));
  }, [mutate]);

  const recordStoryChapter = useCallback(
    (chapterId: string, payload: { paragraphIndex?: number; choiceId?: string; completed?: boolean }) => {
      mutate((s) => {
        const prev = s.storyProgress?.[chapterId];
        return {
          ...s,
          storyProgress: {
            ...(s.storyProgress || {}),
            [chapterId]: {
              completed: payload.completed ?? prev?.completed ?? false,
              choiceId: payload.choiceId ?? prev?.choiceId,
              paragraphIndex: payload.paragraphIndex ?? prev?.paragraphIndex,
              completedAt: new Date().toISOString()
            }
          }
        };
      });
      notify(payload.completed ? 'Capítulo concluído na História Contínua!' : 'Posição/escolha salva na História Contínua.');
    },
    [mutate, notify]
  );

  const recordAutonomyChallenge = useCallback(
    (rec: Omit<AutonomyChallengeRecord, 'id' | 'at'>) => {
      const full: AutonomyChallengeRecord = {
        ...rec,
        id: `auto-${Date.now()}`,
        at: new Date().toISOString()
      };
      mutate((s) => ({
        ...s,
        autonomyChallenges: [full, ...(s.autonomyChallenges || [])].slice(0, 200)
      }));
      notify(`Desafio de Autonomia registrado (${rec.passed ? 'Aprovado' : 'Em evolução'}).`);
    },
    [mutate, notify]
  );

  const addPausePeriod = useCallback((startDate: string, endDate: string, label: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      notify('Informe datas válidas para o período de pausa.');
      return;
    }
    const [normStart, normEnd] = startDate <= endDate ? [startDate, endDate] : [endDate, startDate];
    mutate((s) => ({
      ...s,
      pausePeriods: [
        ...(s.pausePeriods || []),
        { id: `pause-${Date.now()}`, startDate: normStart, endDate: normEnd, label: label.trim() || 'Pausa programada' }
      ]
    }));
    notify('Período de pausa/férias registrado no cronograma.');
  }, [mutate, notify]);

  const deletePausePeriod = useCallback((id: string) => {
    mutate((s) => ({
      ...s,
      pausePeriods: (s.pausePeriods || []).filter((p) => p.id !== id),
      deletedPauseIds: Array.from(new Set([...(s.deletedPauseIds || []), id]))
    }));
  }, [mutate]);

  // ================= DIAGNÓSTICO, AVALIAÇÕES, FEEDBACK & CONFIGURAÇÕES =================
  const savePlacement = useCallback((result: Omit<PlacementResult, 'at'>) => {
    const stamped: PlacementResult = { ...result, at: new Date().toISOString() };
    mutate((s) => ({
      ...s,
      placement: stamped,
      placementHistory: [stamped, ...(s.placementHistory || [])].slice(0, 50)
    }));
    notify(`Diagnóstico salvo: Nível ${result.level} (${result.score}/${result.total}).`);
  }, [mutate, notify]);

  const saveAssessmentResult = useCallback(
    (res: Omit<StructuredAssessmentResult, 'id' | 'at'>) => {
      const full: StructuredAssessmentResult = {
        ...res,
        id: `asmt-${Date.now()}`,
        at: new Date().toISOString()
      };
      mutate((s) => ({
        ...s,
        assessments: [full, ...(s.assessments || [])].slice(0, 100)
      }));
      notify(
        `Avaliação salva: ${res.pct}% (${res.estimatedLevel ? `demonstrado ${res.estimatedLevel}` : 'evidência insuficiente'}).`
      );
    },
    [mutate, notify]
  );

  const setRecommendationFeedback = useCallback(
    (recId: string, rating: RecFeedbackRating) => {
      mutate((s) => ({
        ...s,
        recommendationFeedback: {
          ...(s.recommendationFeedback || {}),
          [recId]: { rating, at: new Date().toISOString() }
        }
      }));
      notify('Feedback registrado para ajustar próximas recomendações.');
    },
    [mutate, notify]
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    mutate((s) => ({
      ...s,
      settings: {
        ...s.settings,
        ...patch,
        standardDurations: { ...s.settings.standardDurations, ...(patch.standardDurations || {}) },
        expressDurations: { ...s.settings.expressDurations, ...(patch.expressDurations || {}) },
        masteryThresholds: { ...s.settings.masteryThresholds, ...(patch.masteryThresholds || {}) }
      }
    }));
  }, [mutate]);

  const completeOnboarding = useCallback(() => {
    mutate((s) => ({ ...s, onboardingCompleted: true }));
  }, [mutate]);

  const applyBackupImport = useCallback(
    (
      parsedState: Partial<AppState>,
      mode: 'merge' | 'replace',
      epubBooks?: ParsedEpubBook[],
      archivedRecords?: ArchivedRecordRow[]
    ) => {
      // Salva cópia automática de segurança antes de qualquer restauração
      if (!savePreRestoreSafetyBackup(stateRef.current)) {
        notify('Importação cancelada. Libere espaço para salvar a cópia de segurança e tente novamente.');
        return;
      }
      setLastReviewUndo(null);
      setHasSafetyBackup(true);
      const hydrated = hydrateState(parsedState);
      mutate((current) => (mode === 'replace' ? hydrated : mergeAppStates(current, hydrated)));
      if (mode === 'replace') void replaceCloudSnapshot();
      if (epubBooks && epubBooks.length > 0) {
        void Promise.all(epubBooks.map((b) => saveEpubBook(b)));
      }
      if (archivedRecords && archivedRecords.length > 0) {
        void restoreArchivedRows(archivedRecords);
      }
      notify(
        mode === 'replace'
          ? `Backup restaurado completamente${epubBooks?.length ? ` (+${epubBooks.length} EPUBs)` : ''}${archivedRecords?.length ? ` (+${archivedRecords.length} arquivados)` : ''}.`
          : `Backup mesclado preservando dados locais${epubBooks?.length ? ` (+${epubBooks.length} EPUBs)` : ''}${archivedRecords?.length ? ` (+${archivedRecords.length} arquivados)` : ''}.`
      );
    },
    [mutate, notify, replaceCloudSnapshot]
  );

  const restorePreviousBackup = useCallback(() => {
    const prev = loadPreRestoreSafetyBackup();
    if (!prev) {
      notify('Nenhum backup automático anterior encontrado.');
      return;
    }
    const hydrated = hydrateState(prev.state);
    setLastReviewUndo(null);
    mutate(() => hydrated);
    void replaceCloudSnapshot();
    notify('Estado anterior à última importação restaurado com sucesso.');
  }, [mutate, notify, replaceCloudSnapshot]);

  const downloadCorruptedBackup = useCallback(() => {
    try {
      const raw = localStorage.getItem(CORRUPTED_BACKUP_KEY);
      if (!raw) {
        notify('Nenhuma cópia corrompida disponível.');
        return;
      }
      downloadTextFile(raw, `ingles-2027-estado-recuperavel-${saoPauloTodayISO()}.json`, 'application/json;charset=utf-8');
      notify('Cópia do arquivo local anterior baixada para inspeção.');
    } catch {
      notify('Não foi possível exportar a cópia anterior.');
    }
  }, [notify]);

  const dismissCorruptedWarning = useCallback(() => {
    setCorruptedBackupAvailable(false);
    try {
      localStorage.removeItem(CORRUPTED_BACKUP_KEY);
    } catch {
      // ignore
    }
  }, []);

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  return {
    state,
    syncStatus,
    lastSyncAt,
    isOnline,
    toast,
    canUndoReview: !!lastReviewUndo,
    corruptedBackupAvailable,
    storageError,
    hasSafetyBackup,
    notify,
    toggleTheme,
    setPace,
    toggleAutoSpeak,
    startGlobalTimer,
    pauseGlobalTimer,
    resumeGlobalTimer,
    resetGlobalTimer,
    toggleSessionDone,
    updateActivityEvent,
    deleteActivityEvent,
    addManualStudyEvent,
    toggleStepDone,
    setStepDoneValue,
    saveSessionNote,
    logImmersion,
    answerQuiz,
    resetQuizKeys,
    updateEval,
    recordExerciseAttempt,
    toggleErrorResolved,
    updateErrorCause,
    reviewCard,
    undoLastReview,
    addCard,
    addCardsBatch,
    updateCard,
    deleteCard,
    toggleSuspendCard,
    batchUpdateCards,
    upsertLexiconWord,
    upsertLexiconSense,
    deleteLexiconWord,
    toggleKnownWord,
    markWordsBatchStatus,
    recordReadingSession,
    saveReadingPosition,
    toggleReadingFavorite,
    recordSubtitleSession,
    recordListeningSession,
    saveCustomText,
    deleteCustomText,
    upsertImmersionRecord,
    deleteImmersionRecord,
    saveMediaPosition,
    addQuickInboxItem,
    toggleQuickInboxProcessed,
    deleteQuickInboxItem,
    recordStoryChapter,
    recordAutonomyChallenge,
    addPausePeriod,
    deletePausePeriod,
    savePlacement,
    saveAssessmentResult,
    setRecommendationFeedback,
    updateSettings,
    completeOnboarding,
    applyBackupImport,
    restorePreviousBackup,
    downloadCorruptedBackup,
    dismissCorruptedWarning,
    dismissStorageError,
    syncFromCloud
  };
}
