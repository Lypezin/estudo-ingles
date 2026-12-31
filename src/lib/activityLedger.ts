import type { AppState, ArchivedDailyEffort, DailyActivity, StudyActivityEvent } from '../types';
import { isCardMastered } from './fsrs';
import { normalizeWord } from './utils';

interface TimeInterval {
  startMs: number;
  endMs: number;
}

/**
 * Une intervalos temporais sobrepostos para impedir dupla contagem
 * (ex.: cronômetro global rodando ao mesmo tempo em que o leitor cronometra a leitura).
 */
export function mergeOverlappingIntervalsSec(intervals: TimeInterval[]): number {
  const valid = intervals
    .filter((iv) => Number.isFinite(iv.startMs) && Number.isFinite(iv.endMs) && iv.endMs > iv.startMs)
    .sort((a, b) => a.startMs - b.startMs);
  if (!valid.length) return 0;

  let totalMs = 0;
  let curStart = valid[0].startMs;
  let curEnd = valid[0].endMs;

  for (let i = 1; i < valid.length; i++) {
    const next = valid[i];
    if (next.startMs <= curEnd) {
      if (next.endMs > curEnd) curEnd = next.endMs;
    } else {
      totalMs += curEnd - curStart;
      curStart = next.startMs;
      curEnd = next.endMs;
    }
  }
  totalMs += curEnd - curStart;
  return Math.round(totalMs / 1000);
}

/**
 * Reconcilia duas listas de eventos de atividade por ID de forma idempotente:
 * - Eventos distintos de dispositivos diferentes (PC 20m + Celular 30m) são SOMADOS (50m).
 * - Sincronizar o mesmo evento várias vezes nunca duplica o resultado.
 * - Exclusões (deleted: true) e edições com version/updatedAt maior prevalecem.
 */
export function mergeActivityEvents(
  localEvents: StudyActivityEvent[] = [],
  remoteEvents: StudyActivityEvent[] = [],
  maxLen = Number.POSITIVE_INFINITY
): StudyActivityEvent[] {
  const byId = new Map<string, StudyActivityEvent>();

  const pickWinner = (a: StudyActivityEvent, b: StudyActivityEvent): StudyActivityEvent => {
    const va = a.version || 1;
    const vb = b.version || 1;
    if (vb !== va) return vb > va ? b : a;
    const ta = new Date(a.updatedAt || a.endedAt).getTime() || 0;
    const tb = new Date(b.updatedAt || b.endedAt).getTime() || 0;
    if (tb !== ta) return tb > ta ? b : a;
    if (b.deleted && !a.deleted) return b;
    return a;
  };

  for (const ev of [...localEvents, ...remoteEvents]) {
    if (!ev || !ev.id) continue;
    const prev = byId.get(ev.id);
    byId.set(ev.id, prev ? pickWinner(prev, ev) : ev);
  }

  const sorted = Array.from(byId.values()).sort((a, b) =>
    (b.endedAt || b.date).localeCompare(a.endedAt || a.date)
  );
  return Number.isFinite(maxLen) ? sorted.slice(0, maxLen) : sorted;
}

/**
 * Agrega os minutos reais por dia a partir do livro-razão de eventos (sem dupla contagem
 * em intervalos sobrepostos e separando tempo cronometrado, manual, independente e imersão).
 */
export function computeDailyBreakdownFromEvents(
  events: StudyActivityEvent[] = []
): Record<
  string,
  {
    timedMin: number;
    manualMin: number;
    independentMin: number;
    immersionMin: number;
    plannedMin: number;
    studyMin: number;
  }
> {
  const active = events.filter((e) => !e.deleted && (e.durationSec > 0 || e.durationMin > 0 || (e.plannedMin || 0) > 0));
  const byDate = new Map<string, StudyActivityEvent[]>();
  for (const ev of active) {
    if (!ev.date) continue;
    const list = byDate.get(ev.date) || [];
    list.push(ev);
    byDate.set(ev.date, list);
  }

  const out: Record<
    string,
    {
      timedMin: number;
      manualMin: number;
      independentMin: number;
      immersionMin: number;
      plannedMin: number;
      studyMin: number;
    }
  > = {};

  for (const [date, dayEvents] of byDate.entries()) {
    const timedIntervals: TimeInterval[] = [];
    const independentIntervals: TimeInterval[] = [];
    let timedFallbackSec = 0;
    let independentFallbackSec = 0;
    let manualMin = 0;
    let immersionMin = 0;
    let plannedMin = 0;

    for (const ev of dayEvents) {
      if (ev.plannedMin) plannedMin += ev.plannedMin;

      if (ev.kind === 'immersion') {
        immersionMin += ev.durationMin || Math.round(ev.durationSec / 60);
        continue;
      }
      if (ev.kind === 'manual_session') {
        manualMin += ev.durationMin || Math.round(ev.durationSec / 60);
        continue;
      }

      const startMs = new Date(ev.startedAt).getTime();
      const endMs = new Date(ev.endedAt).getTime();
      const hasValidSpan = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs;

      if (ev.kind === 'timed_stage') {
        if (hasValidSpan) timedIntervals.push({ startMs, endMs });
        else timedFallbackSec += ev.durationSec || ev.durationMin * 60;
      } else {
        // independent_reading, independent_subtitle, anki_review, exercise_block
        if (hasValidSpan) independentIntervals.push({ startMs, endMs });
        else independentFallbackSec += ev.durationSec || ev.durationMin * 60;
      }
    }

    const timedSec = mergeOverlappingIntervalsSec(timedIntervals) + timedFallbackSec;
    const combinedStudySec =
      mergeOverlappingIntervalsSec([...timedIntervals, ...independentIntervals]) +
      timedFallbackSec +
      independentFallbackSec;
    const nonOverlappingIndepSec = Math.max(0, combinedStudySec - timedSec);

    const timedMin = Math.round(timedSec / 60);
    const independentMin = Math.round(nonOverlappingIndepSec / 60);
    const studyMin = Math.round(combinedStudySec / 60) + manualMin;

    out[date] = {
      timedMin,
      manualMin,
      independentMin,
      immersionMin,
      plannedMin,
      studyMin
    };
  }

  return out;
}

/**
 * Reconcilia mapa `activity` com os eventos idempotentes, preservando contadores legados
 * (reviews, wordsRead, exercisesDone) e dias anteriores à migração v6 sem duplicação.
 */
export function syncActivityWithEvents(
  baseActivity: Record<string, DailyActivity>,
  events: StudyActivityEvent[] = [],
  archivedDailyByDate?: Record<string, ArchivedDailyEffort>
): Record<string, DailyActivity> {
  const fromEvents = computeDailyBreakdownFromEvents(events);
  // Qualquer data que possua evento ativo/deletado ou agregado arquivado deve refletir o livro-razão exato
  const daysTouchedByEvents = new Set<string>(events.map((e) => e.date).filter(Boolean));
  const archivedDays = Object.keys(archivedDailyByDate || {});
  const allDays = new Set<string>([
    ...Object.keys(baseActivity || {}),
    ...Object.keys(fromEvents),
    ...daysTouchedByEvents,
    ...archivedDays
  ]);
  const next: Record<string, DailyActivity> = {};

  for (const day of allDays) {
    const prev = baseActivity?.[day] || {
      studyMin: 0,
      plannedMin: 0,
      immersionMin: 0,
      reviews: 0,
      wordsRead: 0,
      exercisesDone: 0
    };
    const ev = fromEvents[day];
    const arch = archivedDailyByDate?.[day];
    if (ev || arch) {
      next[day] = {
        ...prev,
        studyMin: (ev?.studyMin || 0) + (arch?.studyMin || 0),
        timedMin: (ev?.timedMin || 0) + (arch?.timedMin || 0),
        manualMin: (ev?.manualMin || 0) + (arch?.manualMin || 0),
        independentMin: (ev?.independentMin || 0) + (arch?.independentMin || 0),
        immersionMin: (ev?.immersionMin || 0) + (arch?.immersionMin || 0),
        plannedMin: Math.max(prev.plannedMin || 0, (ev?.plannedMin || 0) + (arch?.plannedMin || 0))
      };
    } else if (daysTouchedByEvents.has(day)) {
      next[day] = {
        ...prev,
        studyMin: 0,
        timedMin: 0,
        manualMin: 0,
        independentMin: 0,
        immersionMin: 0
      };
    } else {
      next[day] = prev;
    }
  }

  return next;
}

/**
 * Retorna os segundos cronometrados reais acumulados para uma sessão a partir dos eventos ativos.
 */
export function getSessionTimedSeconds(events: StudyActivityEvent[] = [], sessionId: string): number {
  const matching = events.filter(
    (e) => !e.deleted && e.sessionId === sessionId && e.kind === 'timed_stage'
  );
  const intervals: TimeInterval[] = [];
  let fallbackSec = 0;
  for (const ev of matching) {
    const startMs = new Date(ev.startedAt).getTime();
    const endMs = new Date(ev.endedAt).getTime();
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs) {
      intervals.push({ startMs, endMs });
    } else {
      fallbackSec += ev.durationSec || ev.durationMin * 60;
    }
  }
  return mergeOverlappingIntervalsSec(intervals) + fallbackSec;
}

// =============================================================================
// DEDUPLICAÇÃO LEXICAL REAL (Seção 6.8 & Seção 20)
// =============================================================================
export interface LexicalMetricsSummary {
  uniqueConsolidatedWords: number; // palavras/expressões únicas consolidadas (SEM soma dupla)
  knownSensesCount: number; // sentidos conhecidos distintos
  masteredAnkiCards: number; // cartões Anki com intervalo >= 14d
  lexiconKnownEntries: number; // entradas do dicionário em familiar/consolidated
  overlapCount: number; // quantas chaves aparecem tanto no Anki dominado quanto no dicionário
}

function normalizeLexKey(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeLexicalMetrics(state: AppState): LexicalMetricsSummary {
  const lexiconKeys = new Set<string>();
  const senseKeys = new Set<string>();

  for (const [rawKey, entry] of Object.entries(state.lexicon || {})) {
    const key = normalizeLexKey(entry.word || rawKey);
    if (!key || key.length < 2) continue;

    if (entry.structuredSenses && entry.structuredSenses.length > 0) {
      let hasKnownSense = false;
      for (const s of entry.structuredSenses) {
        if (s.status === 'familiar' || s.status === 'consolidated') {
          hasKnownSense = true;
          senseKeys.add(`${key}::${normalizeLexKey(s.meaning || s.id)}`);
        }
      }
      if (hasKnownSense) lexiconKeys.add(key);
    } else if (entry.status === 'familiar' || entry.status === 'consolidated') {
      lexiconKeys.add(key);
      senseKeys.add(`${key}::${normalizeLexKey(entry.meaning || 'default')}`);
    }
  }

  for (const raw of state.knownWords || []) {
    const norm = normalizeWord(raw);
    if (!norm || norm.length < 2) continue;
    // Só usa knownWords legado se a palavra não foi explicitamente rebaixada no lexicon
    const lex = state.lexicon?.[norm];
    if (!lex || lex.status === 'familiar' || lex.status === 'consolidated') {
      lexiconKeys.add(norm);
      if (!lex) senseKeys.add(`${norm}::default`);
    }
  }

  const masteredCards = (state.cards || []).filter((c) => !c.suspended && isCardMastered(c));
  const ankiKeys = new Set<string>();
  for (const c of masteredCards) {
    const primaryTerm = c.term.split(/\/|\bvs\.?\b|\(/i)[0] || c.term;
    const key = normalizeLexKey(primaryTerm);
    if (key.length >= 2) {
      ankiKeys.add(key);
      senseKeys.add(`${key}::${normalizeLexKey(c.meaning.slice(0, 48) || c.id)}`);
    }
  }

  const union = new Set<string>([...lexiconKeys, ...ankiKeys]);
  let overlapCount = 0;
  for (const k of ankiKeys) {
    if (lexiconKeys.has(k)) overlapCount++;
  }

  return {
    uniqueConsolidatedWords: union.size,
    knownSensesCount: Math.max(senseKeys.size, union.size),
    masteredAnkiCards: masteredCards.length,
    lexiconKnownEntries: lexiconKeys.size,
    overlapCount
  };
}
