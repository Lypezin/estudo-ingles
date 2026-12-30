import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppState, DeckName, MonthEval, PlacementResult, Rating, SRSCard, SyncStatus } from '../types';
import { buildStarterCards } from '../data/starterDecks';
import { scheduleCard } from '../lib/fsrs';
import { getSupabaseClient, pullPersonalCloud, pushPersonalCloud } from '../lib/supabase';
import { normalizeWord, todayISO } from '../lib/utils';

const LOCAL_KEY = 'lexis2027_cloud_state_v1';

/**
 * Atualiza textos corrigidos nos cartões iniciais (seed-*) sem perder
 * o histórico FSRS (due, stability, reps, lapses) já sincronizado.
 */
function reconcileStarterCards(existing: SRSCard[]): SRSCard[] {
  const freshSeeds = new Map(buildStarterCards().map((c) => [c.id, c]));
  return existing.map((card) => {
    const fresh = freshSeeds.get(card.id);
    if (!fresh) return card;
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
    version: 4,
    updatedAt: '1970-01-01T00:00:00.000Z',
    pace: '60',
    theme: 'day',
    autoSpeak: false,
    done: {},
    stepDone: {},
    notes: {},
    quiz: {},
    evals: {},
    cards: buildStarterCards(),
    reviewLogs: [],
    activity: {},
    bestWpm: 0,
    bestReadingWpm: 0,
    wordsReadTotal: 0,
    knownWords: [],
    savedTexts: []
  };
}

function hydrateState(parsed: Partial<AppState>): AppState {
  const base = createDefaultState();
  const cards =
    Array.isArray(parsed.cards) && parsed.cards.length > 0
      ? reconcileStarterCards(parsed.cards)
      : base.cards;
  const knownWords = Array.isArray(parsed.knownWords) ? parsed.knownWords : [];
  return {
    ...base,
    ...parsed,
    version: Math.max(base.version, parsed.version || 0),
    cards,
    knownWords
  };
}

function loadLocalState(): AppState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      return hydrateState(JSON.parse(raw) as Partial<AppState>);
    }
  } catch {
    // ignore
  }
  return createDefaultState();
}

function bumpActivity(
  activity: AppState['activity'],
  delta: Partial<{ studyMin: number; immersionMin: number; reviews: number; wordsRead: number }>
): AppState['activity'] {
  const day = todayISO();
  const prev = activity[day] || { studyMin: 0, immersionMin: 0, reviews: 0, wordsRead: 0 };
  return {
    ...activity,
    [day]: {
      studyMin: prev.studyMin + (delta.studyMin || 0),
      immersionMin: prev.immersionMin + (delta.immersionMin || 0),
      reviews: prev.reviews + (delta.reviews || 0),
      wordsRead: prev.wordsRead + (delta.wordsRead || 0)
    }
  };
}

export function useLexisStore() {
  const [state, setState] = useState<AppState>(() => loadLocalState());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => (getSupabaseClient() ? 'connecting' : 'local'));
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const pushTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);
  const skipNextPush = useRef(true); // evita sobrescrever a nuvem antes do primeiro pull
  const readyForPush = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    const isNight = state.theme === 'night';
    document.body.classList.toggle('night', isNight);
    document.documentElement.classList.toggle('night', isNight);
  }, [state.theme]);

  // Pull inicial e sincronização inteligente (mais recente vence)
  const syncFromCloud = useCallback(async (silent = true) => {
    const ctx = getSupabaseClient();
    if (!ctx) {
      setSyncStatus('local');
      readyForPush.current = true;
      return;
    }
    setSyncStatus('connecting');
    try {
      const { payload: cloud, updatedAt: cloudUpdatedAt } = await pullPersonalCloud();
      const local = stateRef.current;
      const cloudTime = cloudUpdatedAt ? new Date(cloudUpdatedAt).getTime() : 0;
      const localTime = local.updatedAt ? new Date(local.updatedAt).getTime() : 0;

      if (cloud && cloudTime > localTime) {
        skipNextPush.current = true;
        setState(hydrateState(cloud));
        if (!silent) notify('Progresso atualizado da nuvem.');
      } else if (localTime > 0 && localTime > cloudTime) {
        await pushPersonalCloud(local);
        if (!silent) notify('Progresso local salvo na nuvem.');
      } else if (!cloud) {
        // Primeira vez no banco: grava estado inicial com timestamp atual
        const initial: AppState = { ...local, updatedAt: new Date().toISOString() };
        skipNextPush.current = true;
        setState(initial);
        await pushPersonalCloud(initial);
      }

      readyForPush.current = true;
      setSyncStatus('synced');
      setLastSyncAt(new Date().toISOString());
    } catch {
      readyForPush.current = true;
      setSyncStatus('error');
      if (!silent) notify('Erro ao sincronizar com o Supabase. Verifique sua conexão.');
    }
  }, [notify]);

  // Roda automaticamente ao abrir e quando volta para a aba (ex: trocou do celular pro PC)
  useEffect(() => {
    syncFromCloud(true);
    const onVis = () => {
      if (document.visibilityState === 'visible') syncFromCloud(true);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [syncFromCloud]);

  // Salva local + auto-push debounced para a nuvem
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

    setSyncStatus('syncing');
    if (pushTimer.current) window.clearTimeout(pushTimer.current);
    pushTimer.current = window.setTimeout(async () => {
      try {
        await pushPersonalCloud(stateRef.current);
        setSyncStatus('synced');
        setLastSyncAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 750);
  }, [state]);

  const mutate = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      return { ...next, updatedAt: new Date().toISOString() };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    mutate((s) => ({ ...s, theme: s.theme === 'night' ? 'day' : 'night' }));
  }, [mutate]);

  const setPace = useCallback((pace: '60' | '25') => {
    mutate((s) => ({ ...s, pace }));
  }, [mutate]);

  const toggleAutoSpeak = useCallback(() => {
    mutate((s) => ({ ...s, autoSpeak: !s.autoSpeak }));
  }, [mutate]);

  const toggleSessionDone = useCallback((sessionId: string) => {
    mutate((s) => {
      const nextDone = { ...s.done };
      const willBeDone = !nextDone[sessionId];
      if (willBeDone) nextDone[sessionId] = true;
      else delete nextDone[sessionId];
      const studyDelta = willBeDone ? (s.pace === '25' ? 25 : 60) : 0;
      return {
        ...s,
        done: nextDone,
        activity: studyDelta ? bumpActivity(s.activity, { studyMin: studyDelta }) : s.activity
      };
    });
  }, [mutate]);

  const toggleStepDone = useCallback((sessionId: string, stepIdx: number) => {
    mutate((s) => {
      const k = `${sessionId}:${stepIdx}`;
      return { ...s, stepDone: { ...s.stepDone, [k]: !s.stepDone[k] } };
    });
  }, [mutate]);

  const saveSessionNote = useCallback((sessionId: string, note: string) => {
    mutate((s) => ({ ...s, notes: { ...s.notes, [sessionId]: note } }));
  }, [mutate]);

  const logImmersion = useCallback((minutes: number, label: string) => {
    mutate((s) => ({
      ...s,
      activity: bumpActivity(s.activity, { immersionMin: minutes })
    }));
    notify(`+${minutes} min de imersão (${label}) registrados.`);
  }, [mutate, notify]);

  const answerQuiz = useCallback((week: number, qIndex: number, picked: number) => {
    mutate((s) => ({ ...s, quiz: { ...s.quiz, [`${week}-${qIndex}`]: picked } }));
  }, [mutate]);

  const resetWeekQuiz = useCallback((week: number, count: number) => {
    mutate((s) => {
      const nextQuiz = { ...s.quiz };
      for (let i = 0; i < count; i++) delete nextQuiz[`${week}-${i}`];
      return { ...s, quiz: nextQuiz };
    });
  }, [mutate]);

  const updateEval = useCallback((month: number, field: keyof MonthEval, val: string) => {
    mutate((s) => ({
      ...s,
      evals: { ...s.evals, [month]: { ...(s.evals[month] || {}), [field]: val } }
    }));
  }, [mutate]);

  const reviewCard = useCallback((cardId: string, rating: Rating) => {
    const now = new Date();
    mutate((s) => {
      const target = s.cards.find((c) => c.id === cardId);
      const wasNew = target?.state === 0;
      const nextCards = s.cards.map((c) => (c.id === cardId ? scheduleCard(c, rating, now).card : c));
      const nextLogs = [{ cardId, rating, at: now.toISOString(), wasNew }, ...s.reviewLogs].slice(0, 1500);
      return {
        ...s,
        cards: nextCards,
        reviewLogs: nextLogs,
        activity: bumpActivity(s.activity, { reviews: 1 })
      };
    });
  }, [mutate]);

  const addCard = useCallback(
    (payload: { deck: DeckName; term: string; context: string; meaning: string; notes?: string; source: SRSCard['source'] }) => {
      const now = new Date().toISOString();
      const card: SRSCard = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        deck: payload.deck,
        term: payload.term.trim(),
        context: payload.context.trim(),
        meaning: payload.meaning.trim(),
        notes: payload.notes?.trim() || '',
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
        createdAt: now
      };
      mutate((s) => ({ ...s, cards: [card, ...s.cards] }));
      notify(`"${card.term}" salvo no Anki.`);
    },
    [mutate, notify]
  );

  const deleteCard = useCallback((cardId: string) => {
    mutate((s) => ({ ...s, cards: s.cards.filter((c) => c.id !== cardId) }));
    notify('Cartão removido.');
  }, [mutate, notify]);

  const updateCard = useCallback(
    (
      cardId: string,
      patch: { deck: DeckName; term: string; context: string; meaning: string; notes: string }
    ) => {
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
                notes: patch.notes.trim()
              }
            : c
        )
      }));
      notify('Cartão atualizado.');
    },
    [mutate, notify]
  );

  const recordReadingWpm = useCallback((wpm: number) => {
    if (!Number.isFinite(wpm) || wpm < 30 || wpm > 600) return;
    mutate((s) => ({
      ...s,
      bestReadingWpm: Math.max(s.bestReadingWpm || 0, Math.round(wpm))
    }));
  }, [mutate]);

  const addWordsRead = useCallback((count: number) => {
    if (count <= 0) return;
    mutate((s) => ({
      ...s,
      wordsReadTotal: s.wordsReadTotal + count,
      activity: bumpActivity(s.activity, { wordsRead: count })
    }));
    notify(`+${count.toLocaleString('pt-BR')} palavras somadas à meta anual.`);
  }, [mutate, notify]);

  const saveCustomText = useCallback((title: string, level: string, content: string) => {
    mutate((s) => ({
      ...s,
      savedTexts: [{ id: `txt-${Date.now()}`, title, level, content, createdAt: new Date().toISOString() }, ...s.savedTexts].slice(0, 30)
    }));
    notify('Texto salvo na sua biblioteca.');
  }, [mutate, notify]);

  const recordWpm = useCallback((wpm: number) => {
    mutate((s) => ({
      ...s,
      bestWpm: Math.max(s.bestWpm, wpm),
      activity: bumpActivity(s.activity, { immersionMin: 5 })
    }));
  }, [mutate]);

  const toggleKnownWord = useCallback((rawWord: string) => {
    const w = normalizeWord(rawWord);
    if (!w || w.length < 2) return;
    let added = false;
    mutate((s) => {
      const set = new Set(s.knownWords || []);
      if (set.has(w)) {
        set.delete(w);
        added = false;
      } else {
        set.add(w);
        added = true;
      }
      return { ...s, knownWords: Array.from(set) };
    });
    notify(added ? `"${w}" marcada como conhecida.` : `"${w}" removida das conhecidas.`);
  }, [mutate, notify]);

  const markWordsKnown = useCallback((rawWords: string[]) => {
    let addedCount = 0;
    mutate((s) => {
      const set = new Set(s.knownWords || []);
      const before = set.size;
      for (const raw of rawWords) {
        const w = normalizeWord(raw);
        if (w.length >= 2) set.add(w);
      }
      addedCount = set.size - before;
      return { ...s, knownWords: Array.from(set) };
    });
    if (addedCount > 0) notify(`+${addedCount} palavras marcadas como conhecidas.`);
  }, [mutate, notify]);

  const savePlacement = useCallback((result: Omit<PlacementResult, 'at'>) => {
    mutate((s) => ({
      ...s,
      placement: { ...result, at: new Date().toISOString() }
    }));
    notify(`Nível de leitura diagnosticado: ${result.level} (${result.score}/${result.total}).`);
  }, [mutate, notify]);

  const importJsonBackup = useCallback(
    (rawJson: string) => {
      const data = JSON.parse(rawJson);
      if (data.format === 'lexis27_v3' && data.state) {
        mutate(() => ({ ...createDefaultState(), ...data.state }));
        notify('Backup restaurado.');
        return;
      }
      if (data.format === 'ingles27_v2' && data.state) {
        mutate((s) => ({
          ...s,
          done: { ...s.done, ...(data.state.done || {}) },
          notes: { ...s.notes, ...(data.state.notes || {}) },
          evals: { ...s.evals, ...(data.state.evals || {}) }
        }));
        notify('Progresso da versão anterior migrado!');
        return;
      }
      if (data.format === 'ingles27rev' && data.items) {
        mutate((s) => {
          const done = { ...s.done };
          const evals = { ...s.evals };
          Object.entries(data.items as Record<string, unknown>).forEach(([id, val]) => {
            if (id.startsWith('d2027-') && val) done[id.slice(1)] = true;
            else if (/^n(\d+)$/.test(id) && val) {
              const m = Number(id.slice(1));
              evals[m] = { ...(evals[m] || {}), note: String(val) };
            } else if (/^r(\d+)-(\d+)$/.test(id) && val !== '') {
              const match = id.match(/^r(\d+)-(\d+)$/);
              if (match) {
                const m = Number(match[1]);
                const map: (keyof MonthEval)[] = ['read', 'game', 'gram', 'movie'];
                evals[m] = { ...(evals[m] || {}), [map[Number(match[2])]]: String(val) };
              }
            }
          });
          return { ...s, done, evals };
        });
        notify('Backup original (ingles27rev) importado com sucesso!');
        return;
      }
      throw new Error('Formato não reconhecido');
    },
    [mutate, notify]
  );

  const forcePushCloud = useCallback(async () => {
    if (!getSupabaseClient()) {
      notify('Sincronização em nuvem indisponível neste ambiente (modo local).');
      return;
    }
    setSyncStatus('syncing');
    try {
      const stamped: AppState = { ...stateRef.current, updatedAt: new Date().toISOString() };
      skipNextPush.current = true;
      setState(stamped);
      await pushPersonalCloud(stamped);
      setSyncStatus('synced');
      setLastSyncAt(new Date().toISOString());
      notify('Dados sincronizados na nuvem.');
    } catch {
      setSyncStatus('error');
      notify('Erro ao enviar para a nuvem.');
    }
  }, [notify]);

  const forcePullCloud = useCallback(async () => {
    if (!getSupabaseClient()) {
      notify('Sincronização em nuvem indisponível neste ambiente (modo local).');
      return;
    }
    setSyncStatus('connecting');
    try {
      const { payload } = await pullPersonalCloud();
      if (payload) {
        skipNextPush.current = true;
        setState(hydrateState(payload));
        notify('Dados mais recentes carregados da nuvem.');
      } else {
        notify('Nuvem ainda vazia.');
      }
      setSyncStatus('synced');
      setLastSyncAt(new Date().toISOString());
    } catch {
      setSyncStatus('error');
      notify('Erro ao puxar da nuvem.');
    }
  }, [notify]);

  const resetAll = useCallback(() => {
    mutate(() => createDefaultState());
    notify('Progresso reiniciado.');
  }, [mutate, notify]);

  return {
    state,
    syncStatus,
    lastSyncAt,
    toast,
    notify,
    toggleTheme,
    setPace,
    toggleAutoSpeak,
    toggleSessionDone,
    toggleStepDone,
    saveSessionNote,
    logImmersion,
    answerQuiz,
    resetWeekQuiz,
    updateEval,
    reviewCard,
    addCard,
    updateCard,
    deleteCard,
    addWordsRead,
    recordReadingWpm,
    saveCustomText,
    recordWpm,
    toggleKnownWord,
    markWordsKnown,
    savePlacement,
    importJsonBackup,
    forcePushCloud,
    forcePullCloud,
    syncFromCloud,
    resetAll
  };
}
