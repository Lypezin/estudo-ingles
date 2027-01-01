import type {
  AppState,
  ArchivedSkillSummary,
  CefrLevel,
  ExerciseAttempt,
  ExerciseItem,
  RetentionStage,
  SkillNode,
  SkillProgress,
  SkillStatus,
  UserSettings
} from '../types';
import { isoToSaoPauloDay } from './timezone';

export const DEFAULT_MASTERY_THRESHOLDS: UserSettings['masteryThresholds'] = {
  reviewBelow: 60,
  masteryFrom: 85,
  minDistinctDays: 2,
  minUnseenAttempts: 3
};

/** Escada de retenção espaçada para habilidades (Seção 11: 1d → 3d → 7d → 14d → 30d → 60d → 90d). */
export const RETENTION_LADDER_DAYS = [1, 3, 7, 14, 30, 60, 90] as const;

/** Accuracy based on genuine answers; revealing a solution is exposure, not a wrong attempt. */
export function computeIndependentAccuracyPct(
  attempts: readonly Pick<ExerciseAttempt, 'correct' | 'revealedBeforeAnswer'>[]
): number | null {
  const valid = attempts.filter((attempt) => !attempt.revealedBeforeAnswer);
  return valid.length
    ? Math.round((valid.filter((attempt) => attempt.correct).length / valid.length) * 100)
    : null;
}

/**
 * Avalia o domínio de uma habilidade de forma determinística e transparente.
 * Critérios:
 * - Nunca considera dominada após 1 único acerto ou após visualizar a resposta antes de responder.
 * - Exige >= masteryFrom (85%), >= minUnseenAttempts questões inéditas e >= minDistinctDays dias distintos.
 * - Aciona 'needs_review' se desempenho < reviewBelow (60%) ou se passou mais de 21 dias desde a última revisão.
 */
export function evaluateSkillProgress(
  skill: SkillNode,
  attempts: ExerciseAttempt[],
  thresholds: UserSettings['masteryThresholds'] = DEFAULT_MASTERY_THRESHOLDS,
  now = new Date(),
  archived?: ArchivedSkillSummary
): SkillProgress {
  const safeNowMs = Number.isFinite(now.getTime()) ? now.getTime() : Date.now();
  const isValidAttemptDate = (value: unknown): value is string =>
    typeof value === 'string' && Number.isFinite(new Date(value).getTime());
  const safeCount = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
  const archivedAttemptCount = Math.max(safeCount(archived?.attempts), safeCount(archived?.validAttempts));
  const archivedValidAttemptCount = safeCount(archived?.validAttempts);
  const archivedCorrectCount = safeCount(archived?.correct);
  const rel = attempts
    .filter((a) => a.skillId === skill.id)
    .sort((a, b) => {
      const ta = isValidAttemptDate(a.at) ? new Date(a.at).getTime() : 0;
      const tb = isValidAttemptDate(b.at) ? new Date(b.at).getTime() : 0;
      return ta - tb;
    });

  if (rel.length === 0 && archivedAttemptCount === 0) {
    return {
      skillId: skill.id,
      status: 'not_started',
      attempts: 0,
      correct: 0,
      firstTryCorrect: 0,
      distinctDays: 0,
      unseenCorrect: 0,
      accuracyPct: 0,
      lastReviewedAt: null,
      lastInteractionAt: null,
      lastValidAttemptAt: null,
      lastIndependentCorrectAt: null,
      lastRetentionEvidenceAt: null,
      nextRecommendedAt: null,
      retentionStage: 'none',
      retentionIntervalDays: 0,
      dueForRetentionCheck: false
    };
  }

  // Separa explicitamente: interação qualquer vs. tentativa válida vs. acerto independente vs. evidência de retenção (Seção 5)
  const valid = rel.filter((a) => !a.revealedBeforeAnswer && isValidAttemptDate(a.at));
  const validAttemptCount = archivedValidAttemptCount + valid.length;
  const lastInteractionAt = [archived?.lastInteractionAt, rel[rel.length - 1]?.at]
    .filter(isValidAttemptDate)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] || null;
  const lastValidAttemptAt = [archived?.lastValidAt, valid[valid.length - 1]?.at]
    .filter(isValidAttemptDate)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] || null;

  // Se só existem interações com resposta revelada, nunca renova domínio nem consolidação!
  if (validAttemptCount === 0) {
    return {
      skillId: skill.id,
      status: 'needs_review',
      attempts: archivedAttemptCount + rel.length,
      correct: 0,
      firstTryCorrect: 0,
      distinctDays: 0,
      unseenCorrect: 0,
      accuracyPct: 0,
      lastReviewedAt: null,
      lastInteractionAt,
      lastValidAttemptAt: null,
      lastIndependentCorrectAt: null,
      lastRetentionEvidenceAt: null,
      nextRecommendedAt: lastInteractionAt,
      retentionStage: 'none',
      retentionIntervalDays: RETENTION_LADDER_DAYS[0],
      dueForRetentionCheck: true
    };
  }

  // Pondera tentativas válidas recentes (últimas 12) + penaliza uso de dica/tradução/repetição
  const recentById = new Map<string, ExerciseAttempt>();
  for (const attempt of [...(archived?.recentValidAttempts || []), ...valid]) {
    if (isValidAttemptDate(attempt.at)) recentById.set(attempt.id, attempt);
  }
  const recent = Array.from(recentById.values())
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
    .slice(-12);
  let weightedHits = 0;
  let totalWeight = 0;
  const distinctDaysSet = new Set<string>(archived?.distinctValidDays || []);
  const distinctPassDaysSet = new Set<string>(archived?.distinctPassDays || []);
  const unseenCorrectQIds = new Set<string>(archived?.unseenCorrectQuestionIds || []);
  const legacyUnseen = Math.max(0, safeCount(archived?.unseenCorrect) - unseenCorrectQIds.size);
  const priorQuestionDays = archived?.lastQuestionDayById || {};
  const seenQIds = new Set<string>(Object.keys(priorQuestionDays));
  const questionLastDay = new Map<string, string>(Object.entries(priorQuestionDays));
  let correctCount = archivedCorrectCount;
  let firstTryCorrect = safeCount(archived?.firstTryCorrect);
  let firstValidPassMs = archived?.firstRetentionEvidenceAt
    ? new Date(archived.firstRetentionEvidenceAt).getTime()
    : null;
  let lastValidPassMs = archived?.lastRetentionEvidenceAt
    ? new Date(archived.lastRetentionEvidenceAt).getTime()
    : null;
  if (firstValidPassMs !== null && !Number.isFinite(firstValidPassMs)) firstValidPassMs = null;
  if (lastValidPassMs !== null && !Number.isFinite(lastValidPassMs)) lastValidPassMs = null;
  let lastIndependentCorrectAt: string | null = isValidAttemptDate(archived?.lastIndependentCorrectAt)
    ? archived.lastIndependentCorrectAt
    : null;
  let lastRetentionEvidenceAt: string | null = isValidAttemptDate(archived?.lastRetentionEvidenceAt)
    ? archived.lastRetentionEvidenceAt
    : null;

  // Every dated attempt is an exposure, including attempts answered after the
  // answer was revealed. Reveals do not earn accuracy or mastery credit, but a
  // later answer to that same question is not a genuinely unseen question.
  for (const a of rel) {
    if (!isValidAttemptDate(a.at)) continue;
    const isValid = !a.revealedBeforeAnswer;
    const isUnseen = !seenQIds.has(a.questionId);
    const prevDayForQ = questionLastDay.get(a.questionId);
    const dayKey = isoToSaoPauloDay(a.at);
    const isLaterDayRecall = prevDayForQ !== undefined && dayKey > prevDayForQ;

    if (isValid) {
      distinctDaysSet.add(dayKey);
      if (a.correct) {
        correctCount++;
        const isIndependent = !a.usedHint && !a.usedTranslation;

        if (isIndependent) {
          if (!lastIndependentCorrectAt || new Date(a.at).getTime() > new Date(lastIndependentCorrectAt).getTime()) {
            lastIndependentCorrectAt = a.at;
          }
          // Evidência real de retenção/transferência: questão inédita independente OU recuperação em dia posterior
          if (isUnseen || isLaterDayRecall) {
            if (!lastRetentionEvidenceAt || new Date(a.at).getTime() > new Date(lastRetentionEvidenceAt).getTime()) {
              lastRetentionEvidenceAt = a.at;
            }
            distinctPassDaysSet.add(dayKey);
            const ts = new Date(a.at).getTime();
            if (firstValidPassMs === null || ts < firstValidPassMs) firstValidPassMs = ts;
            if (lastValidPassMs === null || ts > lastValidPassMs) lastValidPassMs = ts;
          }
        }
        if (a.firstAttempt) firstTryCorrect++;
        if (isUnseen && isIndependent) unseenCorrectQIds.add(a.questionId);
      }
    }

    // An older active event can arrive after a device already archived a newer
    // exposure. Keep the latest day per question and never let stale history
    // move the evidence anchor backwards.
    if (prevDayForQ === undefined || dayKey > prevDayForQ) {
      questionLastDay.set(a.questionId, dayKey);
    }
    seenQIds.add(a.questionId);
  }

  for (const a of recent) {
    totalWeight += 1;
    if (a.correct && !a.revealedBeforeAnswer) {
      let credit = 1;
      if (a.usedHint) credit -= 0.25;
      if (a.usedTranslation) credit -= 0.2;
      if (!a.firstAttempt) credit -= 0.2;
      weightedHits += Math.max(0.25, credit);
    }
  }

  const accuracyPct = totalWeight > 0
    ? Math.round((weightedHits / totalWeight) * 100)
    : archivedValidAttemptCount > 0
      ? Math.min(100, Math.max(0, Math.round((archivedCorrectCount / archivedValidAttemptCount) * 100)))
      : 0;
  const distinctDays = distinctDaysSet.size;
  const distinctPassDays = distinctPassDaysSet.size;
  const unseenCorrect = legacyUnseen + unseenCorrectQIds.size;

  // Data de referência para decaimento: SEMPRE baseada em evidência válida (JAMAIS em resposta revelada!)
  const evidenceAnchorAt = lastRetentionEvidenceAt || lastIndependentCorrectAt || lastValidAttemptAt || new Date(safeNowMs).toISOString();
  const daysSince = Math.max(0, Math.floor((safeNowMs - new Date(evidenceAnchorAt).getTime()) / 86400000));
  const passSpanDays =
    firstValidPassMs !== null && lastValidPassMs !== null
      ? Math.max(0, Math.floor((lastValidPassMs - firstValidPassMs) / 86400000))
      : 0;

  // Estágio de retenção (Seção 11 & Seção 5)
  let retentionStage: RetentionStage = 'none';
  if (correctCount === 0 || !lastIndependentCorrectAt) {
    retentionStage = 'none';
  } else if (
    accuracyPct >= thresholds.masteryFrom &&
    unseenCorrect >= thresholds.minUnseenAttempts &&
    distinctPassDays >= 4 &&
    passSpanDays >= 14
  ) {
    retentionStage = 'sustained';
  } else if (
    accuracyPct >= thresholds.masteryFrom &&
    unseenCorrect >= thresholds.minUnseenAttempts &&
    distinctPassDays >= thresholds.minDistinctDays
  ) {
    retentionStage = 'transfer';
  } else if (accuracyPct >= 75 && distinctPassDays >= 2) {
    retentionStage = 'retention';
  } else if (correctCount >= 2 || unseenCorrect >= 2) {
    retentionStage = 'recognition';
  } else {
    retentionStage = 'immediate';
  }

  // Intervalo na escada progressiva [1, 3, 7, 14, 30, 60, 90] dias
  let retentionIntervalDays: number;
  if (accuracyPct < thresholds.reviewBelow) {
    retentionIntervalDays = RETENTION_LADDER_DAYS[0]; // 1 dia
  } else if (retentionStage === 'sustained') {
    retentionIntervalDays = passSpanDays >= 45 && distinctPassDays >= 5 ? RETENTION_LADDER_DAYS[6] : RETENTION_LADDER_DAYS[5]; // 90d ou 60d
  } else if (retentionStage === 'transfer') {
    retentionIntervalDays = passSpanDays >= 21 && distinctPassDays >= 3 ? RETENTION_LADDER_DAYS[5] : RETENTION_LADDER_DAYS[4]; // 60d ou 30d
  } else if (retentionStage === 'retention') {
    retentionIntervalDays = passSpanDays >= 7 && distinctPassDays >= 3 ? RETENTION_LADDER_DAYS[3] : RETENTION_LADDER_DAYS[2]; // 14d ou 7d
  } else if (retentionStage === 'recognition') {
    retentionIntervalDays = RETENTION_LADDER_DAYS[1]; // 3 dias
  } else {
    retentionIntervalDays = RETENTION_LADDER_DAYS[0]; // 1 dia
  }

  // Harmoniza expiração de domínio com os intervalos reais de retenção (30d/60d/90d não expiram antes do prazo!)
  const decayGraceDays = Math.max(7, Math.round(retentionIntervalDays * 0.5));
  const overdueLimitDays = retentionIntervalDays + decayGraceDays;

  let status: SkillStatus;
  if (validAttemptCount === 1 && accuracyPct >= thresholds.reviewBelow) {
    status = 'introduced';
  } else if (accuracyPct < thresholds.reviewBelow) {
    status = 'needs_review';
  } else if (unseenCorrect === 0 && validAttemptCount >= 2) {
    // Acertou apenas repetindo questão já vista ou com dica/tradução: evidência independente insuficiente!
    status = 'insufficient_evidence';
  } else if (
    accuracyPct >= thresholds.masteryFrom &&
    distinctPassDays >= thresholds.minDistinctDays &&
    unseenCorrect >= thresholds.minUnseenAttempts
  ) {
    status = daysSince >= overdueLimitDays ? 'needs_review' : 'mastered';
  } else if (accuracyPct >= 75 && validAttemptCount >= 3 && unseenCorrect >= 2) {
    status = daysSince >= Math.max(18, overdueLimitDays) ? 'needs_review' : 'consolidating';
  } else {
    status = daysSince >= 14 ? 'needs_review' : 'learning';
  }

  const dueForRetentionCheck =
    status === 'needs_review' ||
    (retentionIntervalDays > 0 && daysSince >= retentionIntervalDays);

  const nextRecommendedAt = new Date(
    (Number.isFinite(new Date(evidenceAnchorAt).getTime()) ? new Date(evidenceAnchorAt).getTime() : safeNowMs) +
      (status === 'needs_review' ? 0 : retentionIntervalDays) * 86400000
  ).toISOString();

  return {
    skillId: skill.id,
    status,
    attempts: archivedAttemptCount + rel.length,
    correct: correctCount,
    firstTryCorrect,
    distinctDays,
    unseenCorrect,
    accuracyPct,
    lastReviewedAt: lastValidAttemptAt,
    lastInteractionAt,
    lastValidAttemptAt,
    lastIndependentCorrectAt,
    lastRetentionEvidenceAt,
    nextRecommendedAt,
    retentionStage,
    retentionIntervalDays,
    dueForRetentionCheck
  };
}

export function evaluateAllSkills(
  skills: SkillNode[],
  attempts: ExerciseAttempt[],
  thresholds: UserSettings['masteryThresholds'] = DEFAULT_MASTERY_THRESHOLDS,
  now = new Date(),
  archivedBySkill: Record<string, ArchivedSkillSummary> = {}
): Record<string, SkillProgress> {
  const bySkill = new Map<string, ExerciseAttempt[]>();
  for (const a of attempts) {
    let bucket = bySkill.get(a.skillId);
    if (!bucket) {
      bucket = [];
      bySkill.set(a.skillId, bucket);
    }
    bucket.push(a);
  }
  const out: Record<string, SkillProgress> = {};
  for (const sk of skills) {
    out[sk.id] = evaluateSkillProgress(sk, bySkill.get(sk.id) || [], thresholds, now, archivedBySkill[sk.id]);
  }
  return out;
}

/**
 * Identifica pré-requisitos fracos quando o estudante tem desempenho baixo em uma habilidade.
 */
export function findWeakPrerequisites(
  skill: SkillNode,
  skillMap: Record<string, SkillNode>,
  progressMap: Record<string, SkillProgress>
): SkillNode[] {
  const weak: SkillNode[] = [];
  for (const preId of skill.prerequisites) {
    const pre = skillMap[preId];
    const prog = progressMap[preId];
    if (!pre) continue;
    if (!prog || prog.status === 'not_started' || prog.status === 'needs_review' || prog.accuracyPct < 70) {
      weak.push(pre);
    }
  }
  return weak;
}

/**
 * Gera fila de revisão cumulativa adaptativa:
 * Referência: 50% assunto atual, 30% assuntos anteriores já vistos, 20% dificuldades/erros recorrentes.
 * Prioriza questões inéditas ou menos vistas recentemente para evitar decoreba.
 */
export function buildCumulativeExerciseQueue(params: {
  bank: ExerciseItem[];
  currentWeek: number;
  currentLevel: CefrLevel;
  attempts: ExerciseAttempt[];
  errorSkillIds: string[];
  skillProgress: Record<string, SkillProgress>;
  count?: number;
  seed?: number;
}): ExerciseItem[] {
  const { bank, currentWeek, currentLevel, attempts, errorSkillIds, skillProgress, count = 6, seed = 1 } = params;
  if (!bank.length) return [];

  const attemptCountByQ = new Map<string, number>();
  const lastCorrectAt = new Map<string, number>();
  for (const a of attempts) {
    attemptCountByQ.set(a.questionId, (attemptCountByQ.get(a.questionId) || 0) + 1);
    if (a.correct) {
      const t = new Date(a.at).getTime();
      if (t > (lastCorrectAt.get(a.questionId) || 0)) lastCorrectAt.set(a.questionId, t);
    }
  }

  // Ordena priorizando questões inéditas (0 tentativas) ou que foram erradas/não vistas há mais tempo
  const rankPool = (items: ExerciseItem[]) =>
    [...items].sort((a, b) => {
      const ca = attemptCountByQ.get(a.id) || 0;
      const cb = attemptCountByQ.get(b.id) || 0;
      if (ca !== cb) return ca - cb;
      const la = lastCorrectAt.get(a.id) || 0;
      const lb = lastCorrectAt.get(b.id) || 0;
      if (la !== lb) return la - lb;
      const ha = (a.id.charCodeAt(a.id.length - 1) * 19 + seed * 7) % 97;
      const hb = (b.id.charCodeAt(b.id.length - 1) * 19 + seed * 7) % 97;
      return ha - hb;
    });

  const weakSkillsSet = new Set<string>([
    ...errorSkillIds,
    ...Object.values(skillProgress)
      .filter((p) => p.status === 'needs_review' || p.status === 'insufficient_evidence')
      .map((p) => p.skillId)
  ]);

  // Seção 11: habilidades com checagem espaçada vencida entram na fila com questões INÉDITAS (transferência)
  const retentionDueSkillsSet = new Set<string>(
    Object.values(skillProgress)
      .filter((p) => p.dueForRetentionCheck && p.status !== 'not_started')
      .map((p) => p.skillId)
  );

  const currentPool = rankPool(
    bank.filter((q) => q.week === currentWeek || (q.week === undefined && q.level === currentLevel))
  );
  const retentionUnseenPool = rankPool(
    bank.filter((q) => retentionDueSkillsSet.has(q.skillId) && !attemptCountByQ.has(q.id))
  );
  const previousPool = [
    ...retentionUnseenPool,
    ...rankPool(
      bank.filter((q) => q.week !== undefined && q.week < currentWeek && q.week >= Math.max(0, currentWeek - 10))
    )
  ];
  const weaknessPool = rankPool(bank.filter((q) => weakSkillsSet.has(q.skillId)));

  let targetCurrent = Math.max(1, Math.round(count * 0.5));
  let targetPrev = Math.round(count * 0.3);
  let targetWeak = Math.max(0, count - targetCurrent - targetPrev);

  // Seção 6.7: em sessões pequenas (2–3 questões), evita que dificuldades fiquem sempre zeradas usando rotação semanal
  if (weaknessPool.length > 0 && targetWeak === 0 && count >= 2) {
    if (count === 3) {
      // 1 atual, 1 anterior, 1 dificuldade (ou 2 atual + 1 dificuldade em dias pares)
      targetWeak = 1;
      if (seed % 2 === 0) {
        targetCurrent = 2;
        targetPrev = 0;
      } else {
        targetCurrent = 1;
        targetPrev = 1;
      }
    } else if (count === 2 && seed % 2 === 0) {
      targetCurrent = 1;
      targetPrev = 0;
      targetWeak = 1;
    }
  }

  const selected: ExerciseItem[] = [];
  const usedIds = new Set<string>();

  const take = (pool: ExerciseItem[], limit: number) => {
    for (const q of pool) {
      if (selected.length >= count || limit <= 0) break;
      if (usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      selected.push(q);
      limit--;
    }
  };

  take(currentPool, targetCurrent);
  take(weaknessPool, targetWeak);
  take(previousPool, targetPrev);

  // Completa com questões do nível atual ou geral se faltar
  if (selected.length < count) {
    take(rankPool(bank.filter((q) => q.level === currentLevel)), count - selected.length);
  }
  if (selected.length < count) {
    take(rankPool(bank), count - selected.length);
  }

  return selected;
}

export interface AdaptiveRecommendation {
  id: string;
  kind: 'skill_review' | 'reading' | 'subtitle' | 'game_lab' | 'assessment';
  title: string;
  reason: string;
  targetLevel: CefrLevel;
  actionTab: AppState['activeTimer'] extends never ? never : 'learn' | 'practice' | 'vocab' | 'immersion' | 'progress';
  targetId?: string;
}

/**
 * Gera recomendações transparentes baseadas em dados reais (erros, leitura, domínio e feedbacks anteriores).
 */
export function buildAdaptiveRecommendations(params: {
  state: AppState;
  skills: SkillNode[];
  skillProgress: Record<string, SkillProgress>;
  currentLevel: CefrLevel;
}): AdaptiveRecommendation[] {
  const { state, skills, skillProgress, currentLevel } = params;
  const recs: AdaptiveRecommendation[] = [];
  const fb = state.recommendationFeedback || {};
  const isDismissed = (id: string) => fb[id]?.rating === 'uninteresting';

  const levelOrder: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const curIdx = levelOrder.indexOf(currentLevel);

  // Ajusta nível sugerido com base no viés configurado, feedbacks recentes (too_easy/too_hard) e desempenho de leitura
  const recentReads = (state.readingHistory || []).slice(0, 3).filter((r) => r.comprehensionPct !== null);
  const avgReadPct = recentReads.length
    ? Math.round(recentReads.reduce((a, b) => a + (b.comprehensionPct || 0), 0) / recentReads.length)
    : null;
  let feedbackShift = 0;
  for (const [recId, entry] of Object.entries(fb)) {
    if (!recId.startsWith('rec-read-')) continue;
    if (entry.rating === 'too_easy') feedbackShift += 1;
    else if (entry.rating === 'too_hard') feedbackShift -= 1;
  }
  const clampedFbShift = Math.max(-1, Math.min(1, feedbackShift));
  let suggestedReadIdx = curIdx + (state.settings?.difficultyBias || 0) + clampedFbShift;
  if (avgReadPct !== null && avgReadPct >= 90 && recentReads.length >= 2) suggestedReadIdx += 1;
  if (avgReadPct !== null && avgReadPct < 60) suggestedReadIdx -= 1;
  const suggestedReadLevel = levelOrder[Math.max(0, Math.min(levelOrder.length - 1, suggestedReadIdx))];

  // Ajusta também o nível do Laboratório de Jogos com base no feedback + viés de dificuldade
  let gameShift = state.settings?.difficultyBias || 0;
  for (const [recId, entry] of Object.entries(fb)) {
    if (!recId.startsWith('rec-game-')) continue;
    if (entry.rating === 'too_easy') gameShift += 1;
    else if (entry.rating === 'too_hard') gameShift -= 1;
  }
  const suggestedGameLevel = levelOrder[Math.max(0, Math.min(levelOrder.length - 1, curIdx + Math.max(-1, Math.min(1, gameShift))))];

  // 1. Habilidades com necessidade de revisão prioritária
  const needsReview = skills
    .filter((s) => skillProgress[s.id]?.status === 'needs_review')
    .sort((a, b) => (skillProgress[a.id]?.accuracyPct || 0) - (skillProgress[b.id]?.accuracyPct || 0));

  if (needsReview[0] && !isDismissed(`rec-skill-${needsReview[0].id}`)) {
    const sk = needsReview[0];
    const p = skillProgress[sk.id];
    recs.push({
      id: `rec-skill-${sk.id}`,
      kind: 'skill_review',
      title: `Recuperar: ${sk.name}`,
      reason: `Desempenho atual de ${p.accuracyPct}% (${p.correct}/${p.attempts}). Refaça com questões inéditas para consolidar.`,
      targetLevel: sk.level,
      actionTab: 'practice',
      targetId: sk.id
    });
  }

  // 1b. Checagem de retenção espaçada vencida (Seção 11: 1d/3d/7d/14d/30d/60d/90d)
  const dueRetention = skills.find(
    (s) =>
      skillProgress[s.id]?.dueForRetentionCheck &&
      skillProgress[s.id]?.status !== 'needs_review' &&
      skillProgress[s.id]?.status !== 'not_started' &&
      !isDismissed(`rec-ret-${s.id}`)
  );
  if (dueRetention) {
    const p = skillProgress[dueRetention.id];
    const ivl = p.retentionIntervalDays || 7;
    recs.push({
      id: `rec-ret-${dueRetention.id}`,
      kind: 'skill_review',
      title: `Retenção (${ivl}d): ${dueRetention.name}`,
      reason: `Esta habilidade atingiu o intervalo de ${ivl} dia(s) sem checagem em contexto inédito. Resolva questões novas para confirmar transferência.`,
      targetLevel: dueRetention.level,
      actionTab: 'practice',
      targetId: dueRetention.id
    });
  }

  // 2. Diagnóstico inicial se nunca realizado
  if (!state.placement && !isDismissed('rec-diagnostic')) {
    recs.push({
      id: 'rec-diagnostic',
      kind: 'assessment',
      title: 'Fazer Diagnóstico Inicial (A1→C1)',
      reason: 'Mapeia seus pontos fortes e lacunas em 12 habilidades sem adivinhar seu nível de partida.',
      targetLevel: currentLevel,
      actionTab: 'practice',
      targetId: 'diagnostic'
    });
  }

  // 3. Leitura adaptada ao desempenho real
  const readRecId = `rec-read-${suggestedReadLevel}`;
  if (!isDismissed(readRecId)) {
    recs.push({
      id: readRecId,
      kind: 'reading',
      title: `Leitura recomendada · Nível ${suggestedReadLevel}`,
      reason:
        avgReadPct !== null && avgReadPct >= 90
          ? `Você atingiu ${avgReadPct}% nas últimas leituras — hora de subir um degrau.`
          : `Texto graduado com perguntas de compreensão para validar sua velocidade real.`,
      targetLevel: suggestedReadLevel,
      actionTab: 'immersion',
      targetId: 'reader'
    });
  }

  // 4. Laboratório de jogos adaptado ao nível e feedback
  const gameRecId = `rec-game-${suggestedGameLevel}`;
  if (!isDismissed(gameRecId)) {
    recs.push({
      id: gameRecId,
      kind: 'game_lab',
      title: `Laboratório de Jogos · Cenários ${suggestedGameLevel}`,
      reason: 'Treine interpretação de missões, itens, buffs e diálogos de RPG com o Radar dos 5 Detalhes.',
      targetLevel: suggestedGameLevel,
      actionTab: 'practice',
      targetId: 'gamelab'
    });
  }

  return recs.slice(0, 3);
}
