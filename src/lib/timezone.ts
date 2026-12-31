import type { PausePeriod, StudySession } from '../types';
import { pad } from './utils';

const SP_TIMEZONE = 'America/Sao_Paulo';

const SP_DAY_FORMATTER = (() => {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: SP_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  } catch {
    return null;
  }
})();

const SP_LONG_FORMATTER = (() => {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: SP_TIMEZONE,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return null;
  }
})();

/**
 * Retorna a data atual no formato YYYY-MM-DD exatamente em America/Sao_Paulo.
 */
export function saoPauloTodayISO(now = new Date()): string {
  if (SP_DAY_FORMATTER) {
    try {
      const formatted = SP_DAY_FORMATTER.format(now);
      if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) return formatted;
      const parts = SP_DAY_FORMATTER.formatToParts(now);
      const y = parts.find((p) => p.type === 'year')?.value;
      const m = parts.find((p) => p.type === 'month')?.value;
      const d = parts.find((p) => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    } catch {
      // fallback local
    }
  }
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function isoToSaoPauloDay(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);
  return saoPauloTodayISO(dt);
}

export function formatSaoPauloLongDate(iso: string): string {
  const dt = new Date(`${iso}T12:00:00Z`);
  const text = SP_LONG_FORMATTER ? SP_LONG_FORMATTER.format(dt) : iso;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export type SessionScheduleStatus = 'done' | 'today' | 'delayed' | 'upcoming' | 'ahead' | 'paused';

export function isDateInPausePeriod(iso: string, pausePeriods: PausePeriod[] = []): boolean {
  if (!iso || !pausePeriods || pausePeriods.length === 0) return false;
  return pausePeriods.some((p) => {
    if (!p?.startDate || !p?.endDate) return false;
    const start = p.startDate <= p.endDate ? p.startDate : p.endDate;
    const end = p.startDate <= p.endDate ? p.endDate : p.startDate;
    return iso >= start && iso <= end;
  });
}

export interface ScheduleSnapshot {
  realTodayIso: string;
  isPre2027: boolean;
  isPost2027: boolean;
  isRestDayToday: boolean;
  isPausedToday: boolean;
  todaySession: StudySession | null;
  delayedSessions: StudySession[];
  recommendedSession: StudySession;
  nextPendingSession: StudySession | null;
}

export function analyzeScheduleForToday(
  sessions: StudySession[],
  doneMap: Record<string, boolean>,
  restDays: number[] = [0],
  now = new Date(),
  pausePeriods: PausePeriod[] = []
): ScheduleSnapshot {
  const realTodayIso = saoPauloTodayISO(now);
  const isPre2027 = realTodayIso < '2027-01-01';
  const isPost2027 = realTodayIso > '2027-12-31';

  const todayUtcDate = new Date(`${realTodayIso}T12:00:00Z`);
  const isRestDayToday = restDays.includes(todayUtcDate.getUTCDay());
  const isPausedToday = isDateInPausePeriod(realTodayIso, pausePeriods);

  const todaySession = sessions.find((s) => s.id === realTodayIso) || null;
  const delayedSessions = isPre2027
    ? []
    : sessions.filter((s) => s.id < realTodayIso && !doneMap[s.id] && !isDateInPausePeriod(s.id, pausePeriods));
  const nextPendingSession =
    sessions.find((s) => !doneMap[s.id] && !isDateInPausePeriod(s.id, pausePeriods)) ||
    sessions.find((s) => !doneMap[s.id]) ||
    null;

  let recommendedSession = sessions[0];
  if (todaySession && !doneMap[todaySession.id]) {
    recommendedSession = todaySession;
  } else if (isPre2027) {
    recommendedSession = nextPendingSession || sessions[0];
  } else if (todaySession && doneMap[todaySession.id]) {
    recommendedSession = todaySession;
  } else if (nextPendingSession) {
    recommendedSession = nextPendingSession;
  } else {
    recommendedSession = sessions[sessions.length - 1];
  }

  return {
    realTodayIso,
    isPre2027,
    isPost2027,
    isRestDayToday,
    isPausedToday,
    todaySession,
    delayedSessions,
    recommendedSession,
    nextPendingSession
  };
}

export function getSessionStatus(
  session: StudySession,
  doneMap: Record<string, boolean>,
  realTodayIso: string,
  pausePeriods: PausePeriod[] = []
): SessionScheduleStatus {
  const done = !!doneMap[session.id];
  if (done) {
    return session.id > realTodayIso ? 'ahead' : 'done';
  }
  if (isDateInPausePeriod(session.id, pausePeriods)) return 'paused';
  if (session.id === realTodayIso) return 'today';
  if (session.id < realTodayIso && realTodayIso >= '2027-01-01') return 'delayed';
  return 'upcoming';
}

/**
 * Gera arquivo .ics (RFC 5545) com UIDs estáveis por sessão (evita duplicação ao reimportar).
 */
export function buildScheduleIcs(
  sessions: StudySession[],
  weekTitleFor: (week: number) => string,
  pace: '60' | '25'
): string {
  const durationMin = pace === '25' ? 25 : 60;
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ingles 2027//Cronograma Anual Receptivo//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Inglês 2027 — Trilha A1→C1',
    'X-WR-TIMEZONE:America/Sao_Paulo'
  ];

  const escapeIcs = (s: string) =>
    s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  for (const s of sessions) {
    const ymd = s.id.replace(/-/g, '');
    const startH = '190000';
    const endH = durationMin === 25 ? '192500' : '200000';
    const weekTitle = weekTitleFor(s.week);
    const summary = `Inglês 2027 (${s.level}) — ${s.label}`;
    const desc = `Semana ${s.week}: ${weekTitle} · Modo ${durationMin} min${s.isExam ? ' · Avaliação Mensal' : ''}`;

    lines.push(
      'BEGIN:VEVENT',
      `UID:ingles2027-${ymd}@estudo-ingles.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;TZID=America/Sao_Paulo:${ymd}T${startH}`,
      `DTEND;TZID=America/Sao_Paulo:${ymd}T${endH}`,
      `SUMMARY:${escapeIcs(summary)}`,
      `DESCRIPTION:${escapeIcs(desc)}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
