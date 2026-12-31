import type {
  AppState,
  ArchivedDailyEffort,
  ArchivedSkillSummary,
  DailyActivity,
  ErrorNotebookEntry,
  HistoricalRollup,
  ImmersionRecord,
  LexiconEntry,
  SRSCard,
  StudyActivityEvent
} from '../types';
import type { ParsedEpubBook } from './epubParser';
import type { ArchivedRecordRow } from './localDb';
import { mergeActivityEvents, syncActivityWithEvents } from './activityLedger';
import { archiveRecordKey, stableArchiveRecordId } from './archival';
import { isoToSaoPauloDay } from './timezone';

const PRE_RESTORE_BACKUP_KEY = 'ingles2027_pre_restore_backup_v1';
const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function newerTime(a?: string | null, b?: string | null): number {
  const ta = a ? new Date(a).getTime() : 0;
  const tb = b ? new Date(b).getTime() : 0;
  return (Number.isNaN(ta) ? 0 : ta) - (Number.isNaN(tb) ? 0 : tb);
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
  const allQuizKeys = new Set<string>([...Object.keys(local.quiz || {}), ...Object.keys(remote.quiz || {})]);
  for (const k of allQuizKeys) {
    const tomb = quizTombstones[k];
    const hasLocal = local.quiz?.[k] !== undefined;
    const hasRemote = remote.quiz?.[k] !== undefined;
    if (tomb) {
      // Se um lado removeu via tombstone e o outro ainda tinha resposta antiga antes do tombstone, mantém removido
      if (!hasLocal && hasRemote && newerTime(tomb, remote.updatedAt) >= 0) continue;
      if (!hasRemote && hasLocal && newerTime(tomb, local.updatedAt) >= 0) continue;
    }
    if (hasLocal && hasRemote) {
      quiz[k] = remoteIsNewer ? remote.quiz[k] : local.quiz[k];
    } else if (hasLocal) {
      quiz[k] = local.quiz[k];
    } else if (hasRemote) {
      quiz[k] = remote.quiz[k];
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
        rc.lastReview ? new Date(rc.lastReview).getTime() : 0,
        rc.updatedAt ? new Date(rc.updatedAt).getTime() : 0,
        rc.lastUndoneAt ? new Date(rc.lastUndoneAt).getTime() : 0
      );
      const lTime = Math.max(
        lc.lastReview ? new Date(lc.lastReview).getTime() : 0,
        lc.updatedAt ? new Date(lc.updatedAt).getTime() : 0,
        lc.lastUndoneAt ? new Date(lc.lastUndoneAt).getTime() : 0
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
    for (const k of Object.keys(mergedArchivedIds)) {
      if (!k.startsWith(prefix)) continue;
      const inL = Boolean(lIds[k]);
      const inR = Boolean(rIds[k]);
      if (inL && inR) overlap++;
      else if (inL) onlyL++;
      else if (inR) onlyR++;
    }
    return {
      onlyL,
      onlyR,
      overlap,
      union: onlyL + onlyR + overlap,
      disjoint: overlap === 0 && onlyL > 0 && onlyR > 0
    };
  };

  const relEv = bucketRelation('activityEvents::');
  const relAtt = bucketRelation('exerciseAttempts::');
  const relRev = bucketRelation('reviewLogs::');
  const relRead = bucketRelation('readingHistory::');
  const relSub = bucketRelation('subtitleHistory::');
  const relList = bucketRelation('listeningHistory::');

  const combineBucketNum = (a = 0, b = 0, disjoint: boolean, minFloor = 0) =>
    Math.max(minFloor, disjoint ? a + b : Math.max(a, b));

  const mergedArchivedDaily: Record<string, ArchivedDailyEffort> = {};
  for (const d of new Set([...Object.keys(lr?.archivedDailyByDate || {}), ...Object.keys(rr?.archivedDailyByDate || {})])) {
    const ld = lr?.archivedDailyByDate?.[d];
    const rd = rr?.archivedDailyByDate?.[d];
    if (ld && rd) {
      mergedArchivedDaily[d] = {
        timedMin: combineBucketNum(ld.timedMin, rd.timedMin, relEv.disjoint),
        manualMin: combineBucketNum(ld.manualMin, rd.manualMin, relEv.disjoint),
        independentMin: combineBucketNum(ld.independentMin, rd.independentMin, relEv.disjoint),
        immersionMin: combineBucketNum(ld.immersionMin, rd.immersionMin, relEv.disjoint),
        plannedMin: combineBucketNum(ld.plannedMin, rd.plannedMin, relEv.disjoint),
        studyMin: combineBucketNum(ld.studyMin, rd.studyMin, relEv.disjoint)
      };
    } else {
      mergedArchivedDaily[d] = { ...(ld || rd)! };
    }
  }
  const mergedArchivedSkills: Record<string, ArchivedSkillSummary> = {};
  for (const sk of new Set([...Object.keys(lr?.archivedBySkill || {}), ...Object.keys(rr?.archivedBySkill || {})])) {
    const ls = lr?.archivedBySkill?.[sk];
    const rs = rr?.archivedBySkill?.[sk];
    if (ls && rs) {
      mergedArchivedSkills[sk] = {
        attempts: combineBucketNum(ls.attempts, rs.attempts, relAtt.disjoint),
        validAttempts: combineBucketNum(ls.validAttempts, rs.validAttempts, relAtt.disjoint),
        correct: combineBucketNum(ls.correct, rs.correct, relAtt.disjoint),
        unseenCorrect: combineBucketNum(ls.unseenCorrect, rs.unseenCorrect, relAtt.disjoint),
        lastValidAt: newerTime(ls.lastValidAt, rs.lastValidAt) >= 0 ? ls.lastValidAt : rs.lastValidAt
      };
    } else {
      mergedArchivedSkills[sk] = { ...(ls || rs)! };
    }
  }

  const historicalRollup: HistoricalRollup | undefined =
    lr || rr
      ? {
          archivedEvents: combineBucketNum(lr?.archivedEvents, rr?.archivedEvents, relEv.disjoint, relEv.union),
          archivedStudyMin: combineBucketNum(lr?.archivedStudyMin, rr?.archivedStudyMin, relEv.disjoint),
          archivedImmersionMin: combineBucketNum(lr?.archivedImmersionMin, rr?.archivedImmersionMin, relEv.disjoint),
          archivedAttempts: combineBucketNum(lr?.archivedAttempts, rr?.archivedAttempts, relAtt.disjoint, relAtt.union),
          archivedAttemptsCorrect: combineBucketNum(lr?.archivedAttemptsCorrect, rr?.archivedAttemptsCorrect, relAtt.disjoint),
          archivedReviews: combineBucketNum(lr?.archivedReviews, rr?.archivedReviews, relRev.disjoint, relRev.union),
          archivedReviewsPass: combineBucketNum(lr?.archivedReviewsPass, rr?.archivedReviewsPass, relRev.disjoint),
          archivedReadings: combineBucketNum(lr?.archivedReadings, rr?.archivedReadings, relRead.disjoint, relRead.union),
          archivedWordsRead: combineBucketNum(lr?.archivedWordsRead, rr?.archivedWordsRead, relRead.disjoint),
          archivedSubtitles: combineBucketNum(lr?.archivedSubtitles, rr?.archivedSubtitles, relSub.disjoint, relSub.union),
          archivedListening: combineBucketNum(lr?.archivedListening, rr?.archivedListening, relList.disjoint, relList.union),
          archivedRecordIds: Object.keys(mergedArchivedIds).length ? mergedArchivedIds : undefined,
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
  const touchedReviewDays = new Set<string>();
  for (const log of [...(local.reviewLogs || []), ...(remote.reviewLogs || [])]) {
    if (log.at) touchedReviewDays.add(isoToSaoPauloDay(log.at));
  }
  for (const log of mergedReviewLogs) {
    if (!log.at) continue;
    const d = isoToSaoPauloDay(log.at);
    activeReviewsByDay[d] = (activeReviewsByDay[d] || 0) + 1;
  }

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
        baseActivity[day] = { ...prev, reviews: activeReviewsByDay[day] || 0 };
      }
    }
  }
  const activity = syncActivityWithEvents(baseActivity, mergedEvents, historicalRollup?.archivedDailyByDate);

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
    if (!cur || (item.processed && !cur.processed)) inboxMap.set(item.id, item);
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
    quizTombstones,
    evals,
    cards: Array.from(cardMap.values()),
    deletedCardIds: Array.from(deletedSet).slice(-1000),
    deletedLexiconWords: Array.from(deletedLexSet).slice(-2000),
    deletedImmersionIds: Array.from(deletedImmSet).slice(-1000),
    deletedReviewLogIds: Array.from(deletedReviewSet).slice(-1000),
    deletedPauseIds: Array.from(deletedPauseSet).slice(-500),
    deletedQuickInboxIds: Array.from(deletedQuickInboxSet).slice(-1000),
    deletedSavedTextIds: Array.from(deletedSavedTextSet).slice(-500),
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
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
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
  }

  if (raw.lexicon !== undefined && !isPlainObject(raw.lexicon)) {
    throw new Error('Campo "lexicon" inválido: esperado dicionário de palavras.');
  }
  if (raw.exerciseAttempts !== undefined && !Array.isArray(raw.exerciseAttempts)) {
    throw new Error('Campo "exerciseAttempts" inválido: esperada lista.');
  }
  if (raw.immersionLog !== undefined && !Array.isArray(raw.immersionLog)) {
    throw new Error('Campo "immersionLog" inválido: esperada lista.');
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

export function savePreRestoreSafetyBackup(state: AppState): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      PRE_RESTORE_BACKUP_KEY,
      JSON.stringify({
        savedAt: new Date().toISOString(),
        state
      })
    );
  } catch {
    // ignore quota errors
  }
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
