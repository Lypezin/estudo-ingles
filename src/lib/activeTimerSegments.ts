import type { ActiveTimeSegment } from '../types';
import { isoToSaoPauloDay } from './timezone';

export interface SplitDaySegment {
  date: string; // YYYY-MM-DD em America/Sao_Paulo
  startedAt: string;
  endedAt: string;
  durationSec: number;
}

/**
 * Converte YYYY-MM-DD (America/Sao_Paulo = UTC-03:00 sem horário de verão desde 2019)
 * para o timestamp UTC exato da meia-noite seguinte em São Paulo (03:00:00Z do dia seguinte).
 */
function nextSaoPauloMidnightMs(spDayIso: string): number {
  const [y, m, d] = spDayIso.split('-').map(Number);
  // 00:00 BRT = 03:00 UTC; somando 1 dia em UTC dá o início exato do próximo dia em SP
  return Date.UTC(y, m - 1, d + 1, 3, 0, 0, 0);
}

/**
 * Sanitiza e une segmentos ativos sobrepostos ou fora de ordem, garantindo que
 * apenas intervalos realmente ativos sejam contabilizados (nunca inclui tempo pausado/oculto).
 */
export function sanitizeActiveSegments(segments: ActiveTimeSegment[] = []): ActiveTimeSegment[] {
  const valid = (Array.isArray(segments) ? segments : [])
    .flatMap((segment) => {
      if (!segment || typeof segment !== 'object' ||
          typeof segment.startedAt !== 'string' || typeof segment.endedAt !== 'string') return [];
      return [{
        startMs: new Date(segment.startedAt).getTime(),
        endMs: new Date(segment.endedAt).getTime()
      }];
    })
    .filter((iv) => Number.isFinite(iv.startMs) && Number.isFinite(iv.endMs) && iv.endMs > iv.startMs)
    .sort((a, b) => a.startMs - b.startMs);

  if (!valid.length) return [];

  const merged: { startMs: number; endMs: number }[] = [valid[0]];
  for (let i = 1; i < valid.length; i++) {
    const prev = merged[merged.length - 1];
    const cur = valid[i];
    if (cur.startMs <= prev.endMs) {
      if (cur.endMs > prev.endMs) prev.endMs = cur.endMs;
    } else {
      merged.push(cur);
    }
  }

  return merged.map((iv) => ({
    startedAt: new Date(iv.startMs).toISOString(),
    endedAt: new Date(iv.endMs).toISOString()
  }));
}

/**
 * Divide um segmento ativo contínuo caso atravesse a meia-noite em America/Sao_Paulo,
 * creditando exatamente os segundos reais de cada dia.
 */
export function splitSegmentBySaoPauloDay(seg: ActiveTimeSegment): SplitDaySegment[] {
  const startMs = new Date(seg.startedAt).getTime();
  const endMs = new Date(seg.endedAt).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return [];

  const out: SplitDaySegment[] = [];
  let cursor = startMs;

  while (cursor < endMs) {
    const dayKey = isoToSaoPauloDay(new Date(cursor).toISOString());
    const nextMidnightMs = nextSaoPauloMidnightMs(dayKey);
    // Keep advancing even if an out-of-range timezone/date conversion fails;
    // no elapsed time should disappear behind a fixed iteration cap.
    const midnightMs = Number.isFinite(nextMidnightMs) && nextMidnightMs > cursor ? nextMidnightMs : endMs;
    const sliceEnd = Math.min(endMs, midnightMs);
    const durSec = Math.max(0, Math.round((sliceEnd - cursor) / 1000));
    if (durSec > 0) {
      out.push({
        date: dayKey,
        startedAt: new Date(cursor).toISOString(),
        endedAt: new Date(sliceEnd).toISOString(),
        durationSec: durSec
      });
    }
    if (sliceEnd <= cursor) {
      const durationSec = Math.max(0, Math.round((endMs - cursor) / 1000));
      if (durationSec > 0) {
        out.push({
          date: dayKey,
          startedAt: new Date(cursor).toISOString(),
          endedAt: new Date(endMs).toISOString(),
          durationSec
        });
      }
      break;
    }
    cursor = sliceEnd;
  }

  return out;
}

export function splitActiveSegmentsBySaoPauloDay(segments: ActiveTimeSegment[] = []): SplitDaySegment[] {
  const clean = sanitizeActiveSegments(segments);
  return clean.flatMap((s) => splitSegmentBySaoPauloDay(s));
}

export function sumActiveSegmentsSec(segments: ActiveTimeSegment[] = []): number {
  const clean = sanitizeActiveSegments(segments);
  let totalMs = 0;
  for (const s of clean) {
    totalMs += new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime();
  }
  return Math.round(totalMs / 1000);
}
