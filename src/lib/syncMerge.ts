import type { AppState, DailyActivity, ErrorNotebookEntry, ImmersionRecord, LexiconEntry, SRSCard } from '../types';

function newerTime(a?: string | null, b?: string | null): number {
  const ta = a ? new Date(a).getTime() : 0;
  const tb = b ? new Date(b).getTime() : 0;
  return (Number.isNaN(ta) ? 0 : ta) - (Number.isNaN(tb) ? 0 : tb);
}

function dedupeById<T extends { id?: string; at?: string }>(a: T[] = [], b: T[] = [], maxLen = 4000): T[] {
  const map = new Map<string, T>();
  for (const item of [...a, ...b]) {
    const key = item.id || `${item.at || ''}-${JSON.stringify(item).slice(0, 64)}`;
    if (!map.has(key)) map.set(key, item);
  }
  return Array.from(map.values())
    .sort((x, y) => newerTime(y.at, x.at))
    .slice(0, maxLen);
}

/**
 * Reconcilia dois estados (local e nuvem) por campo e por registro,
 * evitando que um dispositivo sobrescreva revisões, sessões ou notas de outro.
 */
export function mergeAppStates(local: AppState, remote: AppState): AppState {
  const remoteIsNewer = newerTime(remote.updatedAt, local.updatedAt) > 0;
  const primary = remoteIsNewer ? remote : local;

  // 1. Sessões concluídas e sessionRecords (união não destrutiva)
  const sessionRecords = { ...(local.sessionRecords || {}) };
  for (const [sid, rec] of Object.entries(remote.sessionRecords || {})) {
    const cur = sessionRecords[sid];
    if (!cur || newerTime(rec.completedAt, cur.completedAt) > 0) {
      sessionRecords[sid] = rec;
    }
  }
  const done: Record<string, boolean> = { ...(local.done || {}), ...(remote.done || {}) };
  Object.keys(sessionRecords).forEach((sid) => {
    done[sid] = true;
  });

  // 2. Passos e notas (união; para notas não vazias, mantém a mais recente)
  const stepDone = { ...(local.stepDone || {}), ...(remote.stepDone || {}) };
  const notes: Record<string, string> = { ...(local.notes || {}) };
  for (const [k, v] of Object.entries(remote.notes || {})) {
    if (!notes[k] || (v && remoteIsNewer)) notes[k] = v;
  }

  // 3. Cartões SRS (respeitando tombstones deletedCardIds e mantendo maior histórico/última revisão)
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
      const rTime = Math.max(
        rc.lastReview ? new Date(rc.lastReview).getTime() : 0,
        rc.updatedAt ? new Date(rc.updatedAt).getTime() : 0
      );
      const lTime = Math.max(
        lc.lastReview ? new Date(lc.lastReview).getTime() : 0,
        lc.updatedAt ? new Date(lc.updatedAt).getTime() : 0
      );
      if (rc.reps > lc.reps || (rc.reps === lc.reps && rTime > lTime)) {
        cardMap.set(rc.id, rc);
      }
    }
  }

  // 4. Atividades diárias (por dia, preserva o maior valor real de cada contador)
  const activity: Record<string, DailyActivity> = { ...(local.activity || {}) };
  for (const [day, ra] of Object.entries(remote.activity || {})) {
    const la = activity[day];
    if (!la) {
      activity[day] = ra;
    } else {
      activity[day] = {
        studyMin: Math.max(la.studyMin || 0, ra.studyMin || 0),
        plannedMin: Math.max(la.plannedMin || 0, ra.plannedMin || 0),
        immersionMin: Math.max(la.immersionMin || 0, ra.immersionMin || 0),
        reviews: Math.max(la.reviews || 0, ra.reviews || 0),
        wordsRead: Math.max(la.wordsRead || 0, ra.wordsRead || 0),
        exercisesDone: Math.max(la.exercisesDone || 0, ra.exercisesDone || 0)
      };
    }
  }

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
      const examples = [...le.examples, ...re.examples].filter(
        (ex, i, arr) => arr.findIndex((o) => o.en === ex.en) === i
      ).slice(0, 8);
      lexicon[word] = {
        ...winner,
        exposures: Math.max(le.exposures, re.exposures),
        examples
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
      errorNotebook[qid] = le
        ? { ...re, count: Math.max(le.count, re.count) }
        : re;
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

  // 8. Textos salvos, bookmarks, posições de mídia, feedback e tempo por sessão (merge por timestamp!)
  const textMap = new Map(local.savedTexts.map((t) => [t.id, t]));
  for (const t of remote.savedTexts || []) if (!textMap.has(t.id)) textMap.set(t.id, t);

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

  // Deriva knownWords do lexicon reconciliado para que rebaixamentos ('familiar' -> 'learning') sincronizem!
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
    version: Math.max(local.version || 0, remote.version || 0, 5),
    updatedAt: newerTime(local.updatedAt, remote.updatedAt) >= 0 ? local.updatedAt : remote.updatedAt,
    done,
    sessionRecords,
    stepDone,
    notes,
    quiz: { ...(local.quiz || {}), ...(remote.quiz || {}) },
    evals,
    cards: Array.from(cardMap.values()),
    deletedCardIds: Array.from(deletedSet).slice(-500),
    deletedLexiconWords: Array.from(deletedLexSet).slice(-1000),
    deletedImmersionIds: Array.from(deletedImmSet).slice(-500),
    sessionTrackedSec,
    reviewLogs: dedupeById(local.reviewLogs, remote.reviewLogs, 5000),
    activity,
    bestWpm: Math.max(local.bestWpm || 0, remote.bestWpm || 0),
    bestReadingWpm: Math.max(local.bestReadingWpm || 0, remote.bestReadingWpm || 0),
    wordsReadTotal: Math.max(local.wordsReadTotal || 0, remote.wordsReadTotal || 0),
    knownWords,
    lexicon,
    placement: latestPlacement,
    placementHistory,
    assessments: dedupeById(local.assessments, remote.assessments, 200),
    exerciseAttempts: dedupeById(local.exerciseAttempts, remote.exerciseAttempts, 5000),
    errorNotebook,
    readingHistory: dedupeById(local.readingHistory, remote.readingHistory, 500),
    subtitleHistory: dedupeById(local.subtitleHistory, remote.subtitleHistory, 500),
    readingBookmarks,
    immersionLog: Array.from(immMap.values()).sort((a, b) => newerTime(b.updatedAt, a.updatedAt)),
    mediaPositions,
    recommendationFeedback,
    // Cronômetro ativo: se local está rodando, mantém local; se local é mais recente (incl. zerado/null), respeita local
    activeTimer: local.activeTimer?.startedAt
      ? local.activeTimer
      : remoteIsNewer
        ? remote.activeTimer
        : local.activeTimer,
    savedTexts: Array.from(textMap.values()).slice(0, 50)
  };
}

// =============================================================================
// VALIDAÇÃO, PREVIEW DE BACKUP JSON & EXPORTAÇÃO CSV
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
  parsedState: Partial<AppState>;
}

export function parseAndPreviewBackup(rawJson: string): BackupPreview {
  const data = JSON.parse(rawJson);
  if (!data || typeof data !== 'object') {
    throw new Error('Arquivo JSON inválido.');
  }

  let parsedState: Partial<AppState> | null = null;
  let format = String(data.format || 'desconhecido');

  if ((data.format === 'ingles27_v5' || data.format === 'lexis27_v3') && data.state && typeof data.state === 'object') {
    parsedState = data.state as Partial<AppState>;
  } else if (data.format === 'ingles27_v2' && data.state) {
    parsedState = {
      done: data.state.done || {},
      notes: data.state.notes || {},
      evals: data.state.evals || {}
    };
  } else if (data.done && Array.isArray(data.cards)) {
    format = 'raw_state';
    parsedState = data as Partial<AppState>;
  }

  if (!parsedState) {
    throw new Error('Formato de backup não reconhecido. Use um arquivo .json exportado pelo Inglês 2027.');
  }

  return {
    format,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : parsedState.updatedAt,
    sessionsDone: Object.values(parsedState.done || {}).filter(Boolean).length,
    cardsCount: Array.isArray(parsedState.cards) ? parsedState.cards.length : 0,
    lexiconCount: Object.keys(parsedState.lexicon || {}).length || (parsedState.knownWords || []).length,
    attemptsCount: Array.isArray(parsedState.exerciseAttempts) ? parsedState.exerciseAttempts.length : 0,
    errorsCount: Object.keys(parsedState.errorNotebook || {}).length,
    immersionCount: Array.isArray(parsedState.immersionLog) ? parsedState.immersionLog.length : 0,
    savedTextsCount: Array.isArray(parsedState.savedTexts) ? parsedState.savedTexts.length : 0,
    parsedState
  };
}

export function buildBackupJson(state: AppState): string {
  return JSON.stringify(
    {
      format: 'ingles27_v5',
      exportedAt: new Date().toISOString(),
      state
    },
    null,
    2
  );
}

export function buildStatsCsv(state: AppState): string {
  const header = 'data,estudo_min,imersao_min,revisoes_anki,palavras_lidas,exercicios';
  const days = Object.keys(state.activity || {}).sort();
  const rows = days.map((day) => {
    const a = state.activity[day];
    return [
      day,
      a?.studyMin || 0,
      a?.immersionMin || 0,
      a?.reviews || 0,
      a?.wordsRead || 0,
      a?.exercisesDone || 0
    ].join(',');
  });
  return [header, ...rows].join('\n');
}
