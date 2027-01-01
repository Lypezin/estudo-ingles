import type { AppState, ArchivedRecordDelta, ArchivedDailyEffort, DailyActivity, StudyActivityEvent } from '../types';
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
export interface DailyEffortSeconds {
  timedSec: number;
  manualSec: number;
  independentSec: number;
  immersionSec: number;
  plannedMin: number;
  studySec: number;
}

function safePositive(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

function eventDurationSeconds(event: StudyActivityEvent): number {
  const durationSec = safePositive(event.durationSec);
  if (durationSec > 0) return durationSec;
  return safePositive(event.durationMin) * 60;
}

function eventPlannedMinutes(event: StudyActivityEvent): number {
  return safePositive(event.plannedMin);
}

export function computeDailyEffortSeconds(events: StudyActivityEvent[] = []): Record<string, DailyEffortSeconds> {
  const active = (Array.isArray(events) ? events : []).filter((event): event is StudyActivityEvent => {
    if (!event || typeof event !== 'object') return false;
    return !event.deleted && (eventDurationSeconds(event) > 0 || eventPlannedMinutes(event) > 0);
  });
  const byDate = new Map<string, StudyActivityEvent[]>();
  for (const ev of active) {
    if (!ev.date) continue;
    const list = byDate.get(ev.date) || [];
    list.push(ev);
    byDate.set(ev.date, list);
  }

  const out: Record<string, DailyEffortSeconds> = {};

  for (const [date, dayEvents] of byDate.entries()) {
    const timedIntervals: TimeInterval[] = [];
    const independentIntervals: TimeInterval[] = [];
    let timedFallbackSec = 0;
    let independentFallbackSec = 0;
    let manualSec = 0;
    let immersionSec = 0;
    let plannedMin = 0;

    for (const ev of dayEvents) {
      plannedMin += eventPlannedMinutes(ev);

      if (ev.kind === 'immersion') {
        immersionSec += eventDurationSeconds(ev);
        continue;
      }
      if (ev.kind === 'manual_session') {
        manualSec += eventDurationSeconds(ev);
        continue;
      }

      const startMs = new Date(ev.startedAt).getTime();
      const endMs = new Date(ev.endedAt).getTime();
      const hasValidSpan = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs;

      if (ev.kind === 'timed_stage') {
        if (hasValidSpan) timedIntervals.push({ startMs, endMs });
        else timedFallbackSec += eventDurationSeconds(ev);
      } else {
        // independent_reading, independent_subtitle, anki_review, exercise_block
        if (hasValidSpan) independentIntervals.push({ startMs, endMs });
        else independentFallbackSec += eventDurationSeconds(ev);
      }
    }

    const timedSec = mergeOverlappingIntervalsSec(timedIntervals) + timedFallbackSec;
    const combinedStudySec =
      mergeOverlappingIntervalsSec([...timedIntervals, ...independentIntervals]) +
      timedFallbackSec +
      independentFallbackSec;
    const nonOverlappingIndepSec = Math.max(0, combinedStudySec - timedSec);

    out[date] = {
      timedSec,
      manualSec,
      independentSec: nonOverlappingIndepSec,
      immersionSec,
      plannedMin,
      studySec: combinedStudySec + manualSec
    };
  }

  return out;
}

export function computeDailyBreakdownFromEvents(
  events: StudyActivityEvent[] = []
): Record<string, {
  timedMin: number;
  manualMin: number;
  independentMin: number;
  immersionMin: number;
  plannedMin: number;
  studyMin: number;
}> {
  const seconds = computeDailyEffortSeconds(events);
  return Object.fromEntries(Object.entries(seconds).map(([day, effort]) => [day, {
    timedMin: Math.round(effort.timedSec / 60),
    manualMin: Math.round(effort.manualSec / 60),
    independentMin: Math.round(effort.independentSec / 60),
    immersionMin: Math.round(effort.immersionSec / 60),
    plannedMin: effort.plannedMin,
    studyMin: Math.round(effort.studySec / 60)
  }]));
}

// Recompute the interval union for both sets. Only the part of the old
// summary that cannot be explained by archived records is additive.
export function combineDailyEffort(
  events: StudyActivityEvent[],
  daily: Record<string, ArchivedDailyEffort> = {},
  deltas: Record<string, ArchivedRecordDelta> = {},
  newArchiveIds?: Set<string>
): Record<string, DailyEffortSeconds> {
  const archived: StudyActivityEvent[] = [];
  for (const delta of Object.values(deltas)) {
    if (delta.bucket !== 'activityEvents') continue;
    const event = delta.record as unknown as StudyActivityEvent;
    if (!newArchiveIds?.has(event.id)) archived.push(event);
  }
  const known = computeDailyEffortSeconds(archived);
  const union = computeDailyEffortSeconds([...archived, ...events]);
  for (const [day, summary] of Object.entries(daily)) {
    const old = known[day];
    const combined = union[day];
    const seconds = (key: 'timedSec' | 'manualSec' | 'independentSec' | 'immersionSec' | 'studySec', minutes: number) =>
      (combined?.[key] ?? 0) + Math.max(0, (summary[key] ?? minutes * 60) - (old?.[key] ?? 0));
    union[day] = {
      timedSec: seconds('timedSec', summary.timedMin),
      manualSec: seconds('manualSec', summary.manualMin),
      independentSec: seconds('independentSec', summary.independentMin),
      immersionSec: seconds('immersionSec', summary.immersionMin),
      studySec: seconds('studySec', summary.studyMin),
      plannedMin: (combined?.plannedMin ?? 0) + Math.max(0, summary.plannedMin - (old?.plannedMin ?? 0))
    };
  }
  return union;
}

/**
 * Reconcilia mapa `activity` com os eventos idempotentes, preservando contadores legados
 * (reviews, wordsRead, exercisesDone) e dias anteriores à migração v6 sem duplicação.
 */
export function syncActivityWithEvents(
  baseActivity: Record<string, DailyActivity>,
  events: StudyActivityEvent[] = [],
  archivedDailyByDate?: Record<string, ArchivedDailyEffort>,
  archivedRecordDeltas?: Record<string, ArchivedRecordDelta>
): Record<string, DailyActivity> {
  const safeEvents = (Array.isArray(events) ? events : []).filter(
    (event): event is StudyActivityEvent => !!event && typeof event === 'object'
  );
  const fromEvents = combineDailyEffort(safeEvents, archivedDailyByDate, archivedRecordDeltas);
  // Qualquer data que possua evento ativo/deletado ou agregado arquivado deve refletir o livro-razão exato
  const daysTouchedByEvents = new Set<string>(safeEvents.map((e) => e.date).filter(Boolean));
  const daysWithSessionEvents = new Set<string>(
    safeEvents.filter((event) => event.kind === 'manual_session' && eventPlannedMinutes(event) > 0).map((event) => event.date)
  );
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
    if (ev) {
      next[day] = {
        ...prev,
        studyMin: Math.round(ev.studySec / 60),
        timedMin: Math.round(ev.timedSec / 60),
        manualMin: Math.round(ev.manualSec / 60),
        independentMin: Math.round(ev.independentSec / 60),
        immersionMin: Math.round(ev.immersionSec / 60),
        plannedMin: daysWithSessionEvents.has(day) ? ev.plannedMin : Math.max(prev.plannedMin || 0, ev.plannedMin)
      };
    } else if (daysTouchedByEvents.has(day)) {
      next[day] = {
        ...prev,
        studyMin: 0,
        timedMin: 0,
        manualMin: 0,
        independentMin: 0,
        immersionMin: 0,
        plannedMin: daysWithSessionEvents.has(day) ? 0 : (prev.plannedMin || 0)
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
  const matching = (Array.isArray(events) ? events : []).filter(
    (e): e is StudyActivityEvent => !!e && typeof e === 'object' && !e.deleted && e.sessionId === sessionId && e.kind === 'timed_stage'
  );
  const intervals: TimeInterval[] = [];
  let fallbackSec = 0;
  for (const ev of matching) {
    const startMs = new Date(ev.startedAt).getTime();
    const endMs = new Date(ev.endedAt).getTime();
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs) {
      intervals.push({ startMs, endMs });
    } else {
      fallbackSec += eventDurationSeconds(ev);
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
