import { useCallback, useEffect, useRef, useState } from 'react';
import type {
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
  MonthEval,
  PlacementResult,
  QuickInboxItem,
  Rating,
  RecFeedbackRating,
  ReadingHistoryEntry,
  SRSCard,
  SessionStageId,
  StructuredAssessmentResult,
  StudyActivityEvent,
  SubtitleHistoryEntry,
  SyncStatus,
  UserSettings
} from '../types';
import type { ParsedEpubBook } from '../lib/epubParser';
import { buildStarterCards } from '../data/starterDecks';
import { scheduleCard } from '../lib/fsrs';
import { DEFAULT_MASTERY_THRESHOLDS } from '../lib/adaptive';
import { getSessionTimedSeconds, syncActivityWithEvents } from '../lib/activityLedger';
import { saveEpubBook } from '../lib/localDb';
import {
  loadPreRestoreSafetyBackup,
  mergeAppStates,
  savePreRestoreSafetyBackup
} from '../lib/syncMerge';
import { getSupabaseClient, pullPersonalCloud, pushPersonalCloud } from '../lib/supabase';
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

export function createDefaultState(): AppState {
  return {
    version: 6,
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
    evals: {},
    cards: buildStarterCards(),
    deletedCardIds: [],
    deletedLexiconWords: [],
    deletedImmersionIds: [],
    deletedReviewLogIds: [],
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

export function hydrateState(parsed: Partial<AppState>): AppState {
  const base = createDefaultState();
  const hasCardsArray = Array.isArray(parsed.cards);
  const cardsInitialized =
    parsed.cardsInitialized === true ||
    (hasCardsArray &&
      ((parsed.cards?.length || 0) > 0 || (parsed.deletedCardIds?.length || 0) > 0));

  // Diferencia estado inexistente/legado de um baralho esvaziado intencionalmente pelo usuário!
  const cards = hasCardsArray
    ? parsed.cards!.length > 0
      ? reconcileStarterCards(parsed.cards!)
      : cardsInitialized
        ? []
        : base.cards
    : base.cards;
  const knownWords = Array.isArray(parsed.knownWords) ? parsed.knownWords : [];

  // Migração transparente: garante que knownWords antigos entrem no dicionário pessoal unificado
  const lexicon: Record<string, LexiconEntry> = { ...(parsed.lexicon || {}) };
  const deletedLexSet = new Set(parsed.deletedLexiconWords || []);
  const nowIso = new Date().toISOString();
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
  const placementHistory = Array.isArray(parsed.placementHistory) ? [...parsed.placementHistory] : [];
  if (parsed.placement && !placementHistory.some((p) => p.at === parsed.placement?.at)) {
    placementHistory.unshift(parsed.placement);
  }

  const settings: UserSettings = {
    ...base.settings,
    ...(parsed.settings || {}),
    standardDurations: { ...base.settings.standardDurations, ...(parsed.settings?.standardDurations || {}) },
    expressDurations: { ...base.settings.expressDurations, ...(parsed.settings?.expressDurations || {}) },
    masteryThresholds: { ...base.settings.masteryThresholds, ...(parsed.settings?.masteryThresholds || {}) }
  };

  const activityEvents = Array.isArray(parsed.activityEvents) ? parsed.activityEvents : [];
  const activity = syncActivityWithEvents(parsed.activity || {}, activityEvents);

  return {
    ...base,
    ...parsed,
    version: Math.max(base.version, parsed.version || 0),
    rev: parsed.rev || 1,
    cardsInitialized: true,
    cards,
    deletedCardIds: Array.isArray(parsed.deletedCardIds) ? parsed.deletedCardIds : [],
    deletedLexiconWords: Array.isArray(parsed.deletedLexiconWords) ? parsed.deletedLexiconWords : [],
    deletedImmersionIds: Array.isArray(parsed.deletedImmersionIds) ? parsed.deletedImmersionIds : [],
    deletedReviewLogIds: Array.isArray(parsed.deletedReviewLogIds) ? parsed.deletedReviewLogIds : [],
    sessionDoneTombstones: parsed.sessionDoneTombstones || {},
    sessionTrackedSec: parsed.sessionTrackedSec || {},
    activityEvents,
    activity,
    knownWords,
    lexicon,
    sessionRecords: parsed.sessionRecords || {},
    placementHistory,
    assessments: Array.isArray(parsed.assessments) ? parsed.assessments : [],
    exerciseAttempts: Array.isArray(parsed.exerciseAttempts) ? parsed.exerciseAttempts : [],
    errorNotebook: parsed.errorNotebook || {},
    readingHistory: Array.isArray(parsed.readingHistory) ? parsed.readingHistory : [],
    subtitleHistory: Array.isArray(parsed.subtitleHistory) ? parsed.subtitleHistory : [],
    readingBookmarks: parsed.readingBookmarks || {},
    immersionLog: Array.isArray(parsed.immersionLog) ? parsed.immersionLog : [],
    mediaPositions: parsed.mediaPositions || {},
    recommendationFeedback: parsed.recommendationFeedback || {},
    quickInbox: Array.isArray(parsed.quickInbox) ? parsed.quickInbox : [],
    autonomyChallenges: Array.isArray(parsed.autonomyChallenges) ? parsed.autonomyChallenges : [],
    storyProgress: parsed.storyProgress || {},
    pausePeriods: Array.isArray(parsed.pausePeriods) ? parsed.pausePeriods : [],
    activeTimer: parsed.activeTimer || null,
    settings,
    savedTexts: Array.isArray(parsed.savedTexts) ? parsed.savedTexts : []
  };
}

function loadLocalStateWithRecovery(): { state: AppState; corruptedRaw: string | null } {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return { state: createDefaultState(), corruptedRaw: null };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Estrutura local inválida');
    }
    return { state: hydrateState(parsed as Partial<AppState>), corruptedRaw: null };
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
 * Converte o segmento ativo do cronômetro em um evento imutável no livro-razão,
 * preservando cada segundo real estudado sem dupla contagem.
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
    const ev: StudyActivityEvent = {
      id: `ev-timer-${cur.sessionId}-${cur.stageId}-${startMs}`,
      kind: 'timed_stage',
      date: saoPauloTodayISO(now),
      startedAt: cur.startedAt,
      endedAt: nowIso,
      durationSec: segSec,
      durationMin: Math.max(0, Math.round(segSec / 60)),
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
    trackedSec[cur.sessionId] = (trackedSec[cur.sessionId] || 0) + segSec;
  }

  return {
    events: events.slice(0, 4000),
    activity: syncActivityWithEvents(s.activity, events),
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

interface ReviewUndoSnapshot {
  card: SRSCard;
  logId: string;
  day: string;
}

export function useLexisStore() {
  const initialBootRef = useRef<{ state: AppState; corruptedRaw: string | null } | null>(null);
  if (!initialBootRef.current) initialBootRef.current = loadLocalStateWithRecovery();

  const [state, setState] = useState<AppState>(() => initialBootRef.current!.state);
  const [corruptedBackupAvailable, setCorruptedBackupAvailable] = useState<boolean>(
    () => Boolean(initialBootRef.current!.corruptedRaw)
  );
  const [hasSafetyBackup, setHasSafetyBackup] = useState<boolean>(() => Boolean(loadPreRestoreSafetyBackup()));
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
    return getSupabaseClient() ? 'connecting' : 'local';
  });
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [lastReviewUndo, setLastReviewUndo] = useState<ReviewUndoSnapshot | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  const pushTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);
  const lastRemoteUpdatedAtRef = useRef<string | null>(null);
  const skipNextPush = useRef(true);
  const readyForPush = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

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

  // Reconciliação segura multi-dispositivo (merge por campo e por registro, sem sobrescrita destrutiva)
  const syncFromCloud = useCallback(async (silent = true) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline');
      readyForPush.current = true;
      return;
    }
    const ctx = getSupabaseClient();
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
    try {
      const { payload: cloud, updatedAt: remoteTs } = await pullPersonalCloud();
      const local = stateRef.current;

      if (cloud) {
        const hydratedRemote = hydrateState(cloud);
        const merged = mergeAppStates(local, hydratedRemote);
        const hasPendingOffline = localStorage.getItem(PENDING_SYNC_KEY) === '1';
        const localDiffersFromRemote = JSON.stringify(merged) !== JSON.stringify(hydratedRemote);

        skipNextPush.current = true;
        setState(merged);
        stateRef.current = merged;

        if (localDiffersFromRemote || hasPendingOffline) {
          await pushPersonalCloud(merged);
          lastRemoteUpdatedAtRef.current = merged.updatedAt;
          localStorage.removeItem(PENDING_SYNC_KEY);
          if (!silent) notify('Alterações reconciliadas e salvas na nuvem.');
        } else {
          lastRemoteUpdatedAtRef.current = remoteTs || hydratedRemote.updatedAt;
          if (!silent) notify('Progresso atualizado da nuvem.');
        }
      } else {
        const initial: AppState = { ...local, updatedAt: new Date().toISOString() };
        skipNextPush.current = true;
        setState(initial);
        await pushPersonalCloud(initial);
        lastRemoteUpdatedAtRef.current = initial.updatedAt;
        localStorage.removeItem(PENDING_SYNC_KEY);
      }

      readyForPush.current = true;
      setSyncStatus('synced');
      setLastSyncAt(new Date().toISOString());
    } catch {
      readyForPush.current = true;
      setSyncStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error');
      if (!silent) notify('Não foi possível sincronizar agora. Suas alterações continuam salvas localmente.');
    }
  }, [notify]);

  useEffect(() => {
    syncFromCloud(true);
    const onVis = () => {
      if (document.visibilityState === 'visible') syncFromCloud(true);
    };
    const onOnline = () => {
      setIsOnline(true);
      syncFromCloud(true);
    };
    const onOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (pushTimer.current) window.clearTimeout(pushTimer.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [syncFromCloud]);

  // Salva local + fila persistente offline + auto-push debounced
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }

    if (skipNextPush.current) {
      skipNextPush.current = false;
      return;
    }
    if (!readyForPush.current || !getSupabaseClient()) return;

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
      try {
        let toPush = stateRef.current;
        // Verificação otimista de concorrência: se outro dispositivo gravou no intervalo, reconcilia antes de gravar
        const remoteSnap = await pullPersonalCloud();
        if (
          remoteSnap.payload &&
          remoteSnap.updatedAt &&
          lastRemoteUpdatedAtRef.current &&
          remoteSnap.updatedAt > lastRemoteUpdatedAtRef.current
        ) {
          const reconciled = mergeAppStates(toPush, hydrateState(remoteSnap.payload));
          skipNextPush.current = true;
          setState(reconciled);
          stateRef.current = reconciled;
          toPush = reconciled;
        }
        await pushPersonalCloud(toPush);
        lastRemoteUpdatedAtRef.current = toPush.updatedAt;
        localStorage.removeItem(PENDING_SYNC_KEY);
        setSyncStatus('synced');
        setLastSyncAt(new Date().toISOString());
      } catch {
        try {
          localStorage.setItem(PENDING_SYNC_KEY, '1');
        } catch {
          // ignore
        }
        setSyncStatus('error');
      }
    }, 750);
  }, [state]);

  const mutate = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      return {
        ...next,
        rev: (prev.rev || 0) + 1,
        updatedAt: new Date().toISOString()
      };
    });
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
          delete nextDone[sessionId];
          nextTombstones[sessionId] = nowIso;
          delete nextRecords[sessionId];
          // Marca eventos manuais dessa sessão como removidos (preservando segmentos cronometrados reais)
          const nextEvents = (s.activityEvents || []).map((ev) =>
            ev.sessionId === sessionId && ev.kind === 'manual_session' && !ev.deleted
              ? { ...ev, deleted: true, version: (ev.version || 1) + 1, updatedAt: nowIso }
              : ev
          );
          return {
            ...s,
            done: nextDone,
            sessionDoneTombstones: nextTombstones,
            sessionRecords: nextRecords,
            activityEvents: nextEvents,
            activity: syncActivityWithEvents(s.activity, nextEvents)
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
          nextEvents
        );
        return {
          ...s,
          done: nextDone,
          sessionDoneTombstones: nextTombstones,
          sessionRecords: nextRecords,
          sessionTrackedSec: flushed.trackedSec,
          activityEvents: nextEvents.slice(0, 4000),
          activeTimer: s.activeTimer?.sessionId === sessionId ? null : s.activeTimer,
          activity: syncedActivity
        };
      });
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
          const nextMin =
            patch.durationMin !== undefined && Number.isFinite(patch.durationMin)
              ? Math.max(0, Math.round(patch.durationMin))
              : ev.durationMin;
          const nextSec = nextMin * 60;
          const endMs = new Date(ev.endedAt).getTime();
          const newStartedAt =
            ev.kind === 'timed_stage' && Number.isFinite(endMs)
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
          activity: syncActivityWithEvents(s.activity, nextEvents)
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
          activity: syncActivityWithEvents(s.activity, nextEvents)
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
        const nextEvents = [ev, ...(s.activityEvents || [])].slice(0, 4000);
        return {
          ...s,
          activityEvents: nextEvents,
          activity: syncActivityWithEvents(s.activity, nextEvents)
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
    mutate((s) => {
      const k = `${sessionId}:${stepKey}`;
      return { ...s, stepDone: { ...s.stepDone, [k]: !s.stepDone[k] } };
    });
  }, [mutate]);

  const setStepDoneValue = useCallback((sessionId: string, stepKey: number | string, value: boolean) => {
    mutate((s) => {
      const k = `${sessionId}:${stepKey}`;
      if (!!s.stepDone[k] === value) return s;
      return { ...s, stepDone: { ...s.stepDone, [k]: value } };
    });
  }, [mutate]);

  const saveSessionNote = useCallback((sessionId: string, note: string) => {
    mutate((s) => ({ ...s, notes: { ...s.notes, [sessionId]: note } }));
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
      const nextEvents = [ev, ...(s.activityEvents || [])].slice(0, 4000);
      return {
        ...s,
        activityEvents: nextEvents,
        activity: syncActivityWithEvents(s.activity, nextEvents)
      };
    });
    notify(`+${minutes} min de imersão (${label}) registrados.`);
  }, [mutate, notify]);

  const answerQuiz = useCallback((key: string, picked: number) => {
    mutate((s) => ({ ...s, quiz: { ...s.quiz, [key]: picked } }));
  }, [mutate]);

  const resetQuizKeys = useCallback((keys: string[]) => {
    mutate((s) => {
      const nextQuiz = { ...s.quiz };
      for (const k of keys) delete nextQuiz[k];
      return { ...s, quiz: nextQuiz };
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
        const alreadyTried = s.exerciseAttempts.some((a) => a.questionId === payload.questionId);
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
          exerciseAttempts: [attempt, ...s.exerciseAttempts].slice(0, 5000),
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

  // ================= ANKI FSRS + UNDO + SUSPEND + BATCH + UNLOCK =================
  const reviewCard = useCallback((cardId: string, rating: Rating) => {
    const now = new Date();
    const logId = `rev-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`;
    const day = saoPauloTodayISO(now);
    const prevTarget = stateRef.current.cards.find((c) => c.id === cardId);
    if (!prevTarget) return;

    setLastReviewUndo({ card: { ...prevTarget }, logId, day });
    mutate((s) => {
      const target = s.cards.find((c) => c.id === cardId);
      if (!target) return s;
      const wasNew = target.state === 0;
      const nextCards = s.cards.map((c) => (c.id === cardId ? scheduleCard(c, rating, now).card : c));
      const nextLogs = [
        { id: logId, cardId, rating, at: now.toISOString(), wasNew, prevState: target.state },
        ...s.reviewLogs
      ].slice(0, 5000);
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
    mutate((s) => ({
      ...s,
      cards: s.cards.map((c) => (c.id === snap.card.id ? snap.card : c)),
      reviewLogs: s.reviewLogs.filter((l) => l.id !== snap.logId),
      deletedReviewLogIds: Array.from(new Set([...(s.deletedReviewLogIds || []), snap.logId])).slice(-500),
      activity: bumpActivity(s.activity, { reviews: -1 }, snap.day)
    }));
    setLastReviewUndo(null);
    notify('Última revisão desfeita.');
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
      deletedCardIds: Array.from(new Set([...(s.deletedCardIds || []), cardId])).slice(-500)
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
            deletedCardIds: Array.from(new Set([...(s.deletedCardIds || []), ...cardIds])).slice(-500)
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
              updatedAt: nowIso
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
          deletedLexiconWords: Array.from(new Set([...(s.deletedLexiconWords || []), w])).slice(-1000)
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
            word: w,
            display: prev?.display || w,
            status,
            meaning: prev?.meaning || '',
            partOfSpeech: prev?.partOfSpeech,
            phonetic: prev?.phonetic,
            exposures: (prev?.exposures || 0) + 1,
            examples: prev?.examples || [],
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

  // ================= LEITURA, LEGENDAS (COM WPM VERIFICADO!), MÍDIA & IMERSÃO =================
  const recordReadingSession = useCallback(
    (payload: Omit<ReadingHistoryEntry, 'id' | 'at' | 'verifiedWpm'>) => {
      const now = new Date();
      const nowIso = now.toISOString();
      const verifiedWpm =
        payload.comprehensionPct !== null && payload.comprehensionPct >= 75 && payload.presentationWpm >= 30 && payload.presentationWpm <= 500
          ? Math.round(payload.presentationWpm)
          : null;
      const entry: ReadingHistoryEntry = {
        ...payload,
        id: `rd-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
        verifiedWpm,
        at: nowIso
      };
      const durSec = Math.max(15, Math.round(payload.elapsedSec));
      const readEvent: StudyActivityEvent = {
        id: `ev-read-${entry.id}`,
        kind: 'independent_reading',
        date: saoPauloTodayISO(now),
        startedAt: new Date(now.getTime() - durSec * 1000).toISOString(),
        endedAt: nowIso,
        durationSec: durSec,
        durationMin: Math.max(1, Math.round(durSec / 60)),
        contentId: payload.textId,
        label: `Leitura: ${payload.title}`,
        source: 'reader',
        version: 1,
        updatedAt: nowIso
      };
      mutate((s) => {
        // Se o cronômetro global está rodando agora, o intervalo se sobrepõe e syncActivityWithEvents impede dupla contagem!
        const nextEvents = [readEvent, ...(s.activityEvents || [])].slice(0, 4000);
        const withWords = bumpActivity(s.activity, { wordsRead: payload.wordCount }, saoPauloTodayISO(now));
        return {
          ...s,
          wordsReadTotal: s.wordsReadTotal + payload.wordCount,
          bestReadingWpm: verifiedWpm ? Math.max(s.bestReadingWpm || 0, verifiedWpm) : s.bestReadingWpm,
          readingHistory: [entry, ...(s.readingHistory || [])].slice(0, 500),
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
          activity: syncActivityWithEvents(withWords, nextEvents)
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
      const entry: SubtitleHistoryEntry = {
        ...payload,
        id: `sub-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
        verifiedWpm,
        at: nowIso
      };
      const subEvent: StudyActivityEvent = {
        id: `ev-sub-${entry.id}`,
        kind: 'immersion',
        date: saoPauloTodayISO(now),
        startedAt: new Date(now.getTime() - 300000).toISOString(),
        endedAt: nowIso,
        durationSec: 300,
        durationMin: 5,
        contentId: payload.sceneId,
        label: `Legendas: ${payload.title} (Passada ${payload.passNumber})`,
        source: 'subtitle',
        version: 1,
        updatedAt: nowIso
      };
      mutate((s) => {
        const nextEvents = [subEvent, ...(s.activityEvents || [])].slice(0, 4000);
        return {
          ...s,
          bestWpm: verifiedWpm ? Math.max(s.bestWpm || 0, verifiedWpm) : s.bestWpm,
          subtitleHistory: [entry, ...(s.subtitleHistory || [])].slice(0, 500),
          activityEvents: nextEvents,
          activity: syncActivityWithEvents(s.activity, nextEvents)
        };
      });
    },
    [mutate]
  );

  const saveCustomText = useCallback((title: string, level: string, content: string): string => {
    const id = `txt-${Date.now()}`;
    mutate((s) => ({
      ...s,
      savedTexts: [{ id, title, level, content, createdAt: new Date().toISOString() }, ...s.savedTexts].slice(0, 50)
    }));
    notify('Texto salvo na sua biblioteca.');
    return id;
  }, [mutate, notify]);

  const upsertImmersionRecord = useCallback(
    (rec: Omit<ImmersionRecord, 'id' | 'updatedAt'> & { id?: string }) => {
      const nowIso = new Date().toISOString();
      const id = rec.id || `imm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const full: ImmersionRecord = { ...rec, id, updatedAt: nowIso };
      mutate((s) => {
        const exists = s.immersionLog.some((x) => x.id === id);
        const prevMin = s.immersionLog.find((x) => x.id === id)?.minutesLogged || 0;
        const deltaMin = Math.max(0, full.minutesLogged - prevMin);
        const nextLog = exists
          ? s.immersionLog.map((x) => (x.id === id ? full : x))
          : [full, ...s.immersionLog];
        const nextEvents = [...(s.activityEvents || [])];
        if (deltaMin > 0) {
          nextEvents.unshift({
            id: `ev-myimm-${id}-${Date.now()}`,
            kind: 'immersion',
            date: saoPauloTodayISO(),
            startedAt: nowIso,
            endedAt: nowIso,
            durationSec: deltaMin * 60,
            durationMin: deltaMin,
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
          activityEvents: nextEvents.slice(0, 4000),
          activity: deltaMin > 0 ? syncActivityWithEvents(s.activity, nextEvents) : s.activity
        };
      });
      notify(`"${full.title}" salvo em Minha Imersão.`);
    },
    [mutate, notify]
  );

  const deleteImmersionRecord = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    mutate((s) => {
      const nextEvents = (s.activityEvents || []).map((ev) =>
        ev.contentId === id && ev.kind === 'immersion' && !ev.deleted
          ? { ...ev, deleted: true, version: (ev.version || 1) + 1, updatedAt: nowIso }
          : ev
      );
      return {
        ...s,
        immersionLog: s.immersionLog.filter((x) => x.id !== id),
        deletedImmersionIds: Array.from(new Set([...(s.deletedImmersionIds || []), id])).slice(-500),
        activityEvents: nextEvents,
        activity: syncActivityWithEvents(s.activity, nextEvents)
      };
    });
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
          word: norm,
          display: prev?.display || rawWord.trim(),
          status: anyKnown ? 'familiar' : prev?.status || 'learning',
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
        processed: false
      };
      if (!item.text) return;
      mutate((s) => ({
        ...s,
        quickInbox: [item, ...(s.quickInbox || [])].slice(0, 300)
      }));
      notify('Capturado na Caixa de Entrada de Vocabulário.');
    },
    [mutate, notify]
  );

  const toggleQuickInboxProcessed = useCallback((id: string) => {
    mutate((s) => ({
      ...s,
      quickInbox: (s.quickInbox || []).map((x) => (x.id === id ? { ...x, processed: !x.processed } : x))
    }));
  }, [mutate]);

  const deleteQuickInboxItem = useCallback((id: string) => {
    mutate((s) => ({
      ...s,
      quickInbox: (s.quickInbox || []).filter((x) => x.id !== id)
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
      pausePeriods: (s.pausePeriods || []).filter((p) => p.id !== id)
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
      notify(`Avaliação salva: ${res.pct}% (estimativa ${res.estimatedLevel}).`);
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
    (parsedState: Partial<AppState>, mode: 'merge' | 'replace', epubBooks?: ParsedEpubBook[]) => {
      // Salva cópia automática de segurança antes de qualquer restauração
      savePreRestoreSafetyBackup(stateRef.current);
      setHasSafetyBackup(true);
      const hydrated = hydrateState(parsedState);
      mutate((current) => (mode === 'replace' ? hydrated : mergeAppStates(current, hydrated)));
      if (epubBooks && epubBooks.length > 0) {
        void Promise.all(epubBooks.map((b) => saveEpubBook(b)));
      }
      notify(
        mode === 'replace'
          ? `Backup restaurado completamente${epubBooks?.length ? ` (+${epubBooks.length} EPUBs)` : ''}.`
          : `Backup mesclado preservando dados locais${epubBooks?.length ? ` (+${epubBooks.length} EPUBs)` : ''}.`
      );
    },
    [mutate, notify]
  );

  const restorePreviousBackup = useCallback(() => {
    const prev = loadPreRestoreSafetyBackup();
    if (!prev) {
      notify('Nenhum backup automático anterior encontrado.');
      return;
    }
    const hydrated = hydrateState(prev.state);
    mutate(() => hydrated);
    notify('Estado anterior à última importação restaurado com sucesso.');
  }, [mutate, notify]);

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

  return {
    state,
    syncStatus,
    lastSyncAt,
    isOnline,
    toast,
    canUndoReview: !!lastReviewUndo,
    corruptedBackupAvailable,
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
    saveCustomText,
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
    syncFromCloud
  };
}
