import type { CardState, Rating, SRSCard } from '../types';

/**
 * Motor FSRS (Free Spaced Repetition Scheduler — parâmetros oficiais FSRS-4.5/5)
 * Otimizado para retenção alvo de 90% com ~25% menos revisões que o SM-2 clássico.
 */
const W = [
  0.40255, 1.18385, 3.173, 15.69105,
  7.1949, 0.5345, 1.4604, 0.0046,
  1.54575, 0.1192, 1.01925, 1.9395,
  0.11, 0.29605, 2.2698, 0.2315,
  2.9898, 0.51655, 0.6621
];

const DESIRED_RETENTION = 0.9;
const DECAY = -0.5;
const FACTOR = Math.pow(0.9, 1 / DECAY) - 1; // 19/81
const MAX_INTERVAL = 365;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function initStability(r: Rating): number {
  return Math.max(0.1, W[r - 1]);
}

function initDifficulty(r: Rating): number {
  return clamp(W[4] - Math.exp(W[5] * (r - 1)) + 1, 1, 10);
}

export function computeRetrievability(elapsedDays: number, stability: number): number {
  if (!Number.isFinite(stability) || stability <= 0) return 0;
  const safeElapsedDays = Number.isFinite(elapsedDays) ? Math.max(0, elapsedDays) : 0;
  return Math.pow(1 + FACTOR * (safeElapsedDays / stability), DECAY);
}

function nextInterval(stability: number): number {
  const ivl = (stability / FACTOR) * (Math.pow(DESIRED_RETENTION, 1 / DECAY) - 1);
  return clamp(Math.round(ivl), 1, MAX_INTERVAL);
}

function nextDifficulty(d: number, r: Rating): number {
  const delta = -W[6] * (r - 3);
  const meanReversion = W[7] * (initDifficulty(4) - d);
  return clamp(d + delta + meanReversion, 1, 10);
}

function nextRecallStability(d: number, s: number, rVal: number, rating: Rating): number {
  s = Number.isFinite(s) ? Math.max(0.1, s) : 0.1;
  rVal = Number.isFinite(rVal) ? clamp(rVal, 0, 1) : 0;
  const hardPenalty = rating === 2 ? W[15] : 1;
  const easyBonus = rating === 4 ? W[16] : 1;
  const inc =
    Math.exp(W[8]) *
    (11 - d) *
    Math.pow(s, -W[9]) *
    (Math.exp((1 - rVal) * W[10]) - 1) *
    hardPenalty *
    easyBonus;
  return Math.max(0.1, s * (1 + inc));
}

function nextForgetStability(d: number, s: number, rVal: number): number {
  s = Number.isFinite(s) ? Math.max(0.1, s) : 0.1;
  rVal = Number.isFinite(rVal) ? clamp(rVal, 0, 1) : 0;
  const sNew =
    W[11] *
    Math.pow(d, -W[12]) *
    (Math.pow(s + 1, W[13]) - 1) *
    Math.exp((1 - rVal) * W[14]);
  return Math.min(s, Math.max(0.1, sNew));
}

export interface ScheduledOutcome {
  card: SRSCard;
  label: string;
}

export function formatIntervalLabel(minutes: number): string {
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} min`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} h`;
  const days = hours / 24;
  if (days < 30) return `${Math.round(days)} ${Math.round(days) === 1 ? 'dia' : 'dias'}`;
  const months = days / 30;
  if (months < 12) {
    const mVal = Number(months.toFixed(1));
    const mStr = mVal.toFixed(1).replace('.0', '');
    return `${mStr} ${mVal === 1 ? 'mês' : 'meses'}`;
  }
  const yVal = Number((days / 365).toFixed(1));
  const yStr = yVal.toFixed(1).replace('.0', '');
  return `${yStr} ${yVal === 1 ? 'ano' : 'anos'}`;
}

export function scheduleCard(card: SRSCard, rating: Rating, now = new Date()): ScheduledOutcome {
  const nowMs = now.getTime();
  const lastMs = card.lastReview ? new Date(card.lastReview).getTime() : nowMs;
  const elapsedDays =
    card.lastReview && Number.isFinite(lastMs) && Number.isFinite(nowMs)
      ? Math.max(0, Math.floor((nowMs - lastMs) / 86400000))
      : 0;

  let nextState: CardState = card.state;
  let stability = Number.isFinite(card.stability) && card.stability > 0 ? Math.max(0.1, card.stability) : initStability(3);
  let difficulty = Number.isFinite(card.difficulty) && card.difficulty > 0 ? clamp(card.difficulty, 1, 10) : initDifficulty(3);
  let lapses = Number.isFinite(card.lapses) && card.lapses >= 0 ? card.lapses : 0;
  let scheduledDays = 0;
  let minutesUntilDue = 10;

  if (card.state === 0) {
    stability = initStability(rating);
    difficulty = initDifficulty(rating);
    if (rating === 1) {
      nextState = 1;
      minutesUntilDue = 5;
      scheduledDays = 0;
    } else if (rating === 2) {
      nextState = 1;
      minutesUntilDue = 15;
      scheduledDays = 0;
    } else if (rating === 3) {
      nextState = 2;
      scheduledDays = Math.max(1, nextInterval(stability));
      minutesUntilDue = scheduledDays * 1440;
    } else {
      nextState = 2;
      scheduledDays = Math.max(3, nextInterval(stability));
      minutesUntilDue = scheduledDays * 1440;
    }
  } else if (card.state === 1 || card.state === 3) {
    difficulty = nextDifficulty(difficulty || initDifficulty(3), rating);
    if (rating === 1) {
      nextState = card.state;
      minutesUntilDue = 5;
      scheduledDays = 0;
    } else if (rating === 2) {
      nextState = card.state;
      minutesUntilDue = 20;
      scheduledDays = 0;
    } else if (rating === 3) {
      nextState = 2;
      stability = Math.max(1, stability || initStability(3));
      scheduledDays = Math.max(1, nextInterval(stability));
      minutesUntilDue = scheduledDays * 1440;
    } else {
      nextState = 2;
      stability = Math.max(3, (stability || initStability(3)) * 1.4);
      scheduledDays = Math.max(3, nextInterval(stability));
      minutesUntilDue = scheduledDays * 1440;
    }
  } else {
    const rVal = computeRetrievability(Math.max(1, elapsedDays), stability);
    difficulty = nextDifficulty(difficulty, rating);
    if (rating === 1) {
      nextState = 3;
      lapses += 1;
      stability = nextForgetStability(difficulty, stability, rVal);
      minutesUntilDue = 10;
      scheduledDays = 0;
    } else {
      nextState = 2;
      stability = nextRecallStability(difficulty, stability, rVal, rating);
      let ivl = nextInterval(stability);
      if (rating === 2) ivl = Math.max(1, Math.min(ivl, Math.round((card.scheduledDays || 1) * 1.2)));
      if (rating === 4) ivl = Math.max(ivl, (card.scheduledDays || 1) + 2);
      scheduledDays = clamp(ivl, 1, MAX_INTERVAL);
      minutesUntilDue = scheduledDays * 1440;
    }
  }

  const dueDate = new Date(nowMs + minutesUntilDue * 60000);
  return {
    label: formatIntervalLabel(minutesUntilDue),
    card: {
      ...card,
      state: nextState,
      due: dueDate.toISOString(),
      stability: Number(stability.toFixed(3)),
      difficulty: Number(difficulty.toFixed(3)),
      elapsedDays,
      scheduledDays,
      reps: (Number.isFinite(card.reps) && card.reps >= 0 ? card.reps : 0) + 1,
      lapses,
      lastReview: now.toISOString(),
      updatedAt: now.toISOString()
    }
  };
}

export function previewCardRatings(card: SRSCard, now = new Date()): Record<Rating, string> {
  return {
    1: scheduleCard(card, 1, now).label,
    2: scheduleCard(card, 2, now).label,
    3: scheduleCard(card, 3, now).label,
    4: scheduleCard(card, 4, now).label
  };
}

export function isCardDue(card: SRSCard, now = new Date()): boolean {
  if (card.suspended) return false;
  const dueMs = new Date(card.due).getTime();
  const nowMs = now.getTime();
  // A malformed due date must surface for repair instead of hiding the card
  // from every review queue indefinitely.
  return !Number.isFinite(dueMs) || !Number.isFinite(nowMs) || dueMs <= nowMs;
}

export function isCardMastered(card: SRSCard): boolean {
  return !card.suspended && card.state === 2 && card.scheduledDays >= 14;
}

export function computeEffectiveDailyNewLimit(
  baseLimit: number,
  overdueReviewCount: number
): { effectiveLimit: number; throttled: boolean; reason: string } {
  const safeBase = Number.isFinite(baseLimit) ? Math.max(0, Math.round(baseLimit)) : 0;
  const overdueCount = Number.isFinite(overdueReviewCount) ? Math.max(0, Math.round(overdueReviewCount)) : 0;
  if (safeBase === 0) {
    return {
      effectiveLimit: 0,
      throttled: false,
      reason: 'Limite diário configurado em 0 novos cartões.'
    };
  }
  if (overdueCount >= 40) {
    return {
      effectiveLimit: 0,
      throttled: true,
      reason: `Fila atrasada alta (${overdueCount} vencidos): novos cartões pausados hoje para proteger sua retenção.`
    };
  }
  if (overdueCount >= 25) {
    const reduced = Math.min(safeBase, Math.max(1, Math.round(safeBase * 0.3)));
    return {
      effectiveLimit: reduced,
      throttled: true,
      reason: `Controlador de carga ativo (${overdueCount} vencidos): novos reduzidos de ${safeBase} para ${reduced} hoje.`
    };
  }
  if (overdueCount >= 15) {
    const reduced = Math.min(safeBase, Math.max(1, Math.round(safeBase * 0.6)));
    return {
      effectiveLimit: reduced,
      throttled: true,
      reason: `Controlador de carga leve (${overdueCount} vencidos): novos ajustados de ${safeBase} para ${reduced} hoje.`
    };
  }
  return {
    effectiveLimit: safeBase,
    throttled: false,
    reason: 'Carga equilibrada.'
  };
}

/**
 * Pontuação de prioridade para revisões atrasadas (quanto menor a retenção estimada, maior a urgência).
 */
export function getOverduePriority(card: SRSCard, now = new Date()): number {
  const nowMs = Number.isFinite(now.getTime()) ? now.getTime() : Date.now();
  const dueMs = new Date(card.due).getTime();
  // Invalid due dates are surfaced by isCardDue for repair. Rank them first so
  // a malformed scheduled card cannot stay buried behind the normal review queue.
  if (!Number.isFinite(dueMs)) return 1_000_000;
  const overdueMs = Number.isFinite(dueMs) ? Math.max(0, nowMs - dueMs) : 0;
  const overdueDays = overdueMs / 86400000;
  const lastReviewMs = card.lastReview ? new Date(card.lastReview).getTime() : nowMs;
  const elapsed = Number.isFinite(lastReviewMs) ? Math.max(0, (nowMs - lastReviewMs) / 86400000) : 0;
  const stability = Number.isFinite(card.stability) && card.stability > 0 ? card.stability : 0.1;
  const r = computeRetrievability(elapsed, stability);
  const lapses = Number.isFinite(card.lapses) && card.lapses >= 0 ? card.lapses : 0;
  const priority = overdueDays * 2 + (1 - r) * 10 + lapses * 0.5;
  return Number.isFinite(priority) ? priority : 0;
}
