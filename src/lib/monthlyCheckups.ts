import type { AppState, StructuredAssessmentResult } from '../types';
import { EXERCISE_BY_ID } from '../data/exercises/bank';
import { isoToSaoPauloDay } from './timezone';

export const areas = ['read', 'game', 'movie', 'gram'] as const;
type Area = typeof areas[number];
export const labels = { read: 'Leitura', game: 'Jogos', movie: 'Legendas', gram: 'Gramática' };
const practice = {
  read: 'Leia um texto e responda ao teste de compreensão.',
  game: 'Pratique uma missão em Jogos e confira as instruções que errou.',
  movie: 'Reveja uma cena sem tradução e responda ao teste de Legendas.',
  gram: 'Refaça exercícios de gramática e confira as explicações dos erros.'
};
type Score = { pct: number; source: string };
type History = Pick<AppState, 'assessments' | 'readingHistory' | 'subtitleHistory' | 'exerciseAttempts' | 'historicalRollup'>;

export function monthlyCheckups(state: History) {
  const months = Array.from({ length: 12 }, () => ({
    read: [] as number[], game: [] as number[], movie: [] as number[], gram: [] as number[]
  }));
  const seen = new Set<string>();
  type Evidence = { id?: unknown; at?: unknown; comprehensionPct?: unknown; questionId?: unknown;
    correct?: unknown; revealedBeforeAnswer?: unknown; usedHint?: unknown; usedTranslation?: unknown };
  function collect(bucket: string, row: Evidence) {
    if (typeof row?.at !== 'string' || !Number.isFinite(Date.parse(row.at))) return;
    const day = isoToSaoPauloDay(row.at);
    if (!day.startsWith('2027-')) return;
    const month = months[Number(day.slice(5, 7)) - 1];
    const key = bucket + ':' + row.id;
    if (!month || (row.id && seen.has(key))) return;
    if (row.id) seen.add(key);
    if (bucket === 'exerciseAttempts') {
      if (row.revealedBeforeAnswer || row.usedTranslation || row.usedHint ||
          typeof row.correct !== 'boolean' || typeof row.questionId !== 'string') return;
      const id = row.questionId;
      const cause = EXERCISE_BY_ID[id]?.defaultErrorCause;
      if (id.startsWith('gl-q-')) month.game.push(Number(row.correct) * 100);
      else if (id.startsWith('cmp-q-') || cause === 'grammar' || cause === 'verb_tense')
        month.gram.push(Number(row.correct) * 100);
    } else {
      const pct = row.comprehensionPct;
      if (typeof pct !== 'number' || !(pct >= 0 && pct <= 100)) return;
      if (bucket === 'readingHistory') month.read.push(pct);
      if (bucket === 'subtitleHistory') month.movie.push(pct);
    }
  }
  for (const bucket of ['exerciseAttempts', 'readingHistory', 'subtitleHistory'] as const)
    for (const row of state[bucket] || []) collect(bucket, row);
  for (const delta of Object.values(state.historicalRollup?.archivedRecordDeltas || {})) {
    if (delta.bucket === 'exerciseAttempts' || delta.bucket === 'readingHistory' || delta.bucket === 'subtitleHistory')
      collect(delta.bucket, delta.record);
  }

  const latest = new Map<number, StructuredAssessmentResult>();
  for (const exam of state.assessments || []) {
    const match = /^month(?:ly)?-(\d+)$/.exec(exam.periodKey);
    if (!match || exam.kind !== 'monthly' || !Number.isFinite(Date.parse(exam.at)) ||
        !(exam.total > 0) || (exam.answeredCount ?? exam.total) !== exam.total) continue;
    const m = Number(match[1]);
    const prev = latest.get(m);
    if (!prev || Date.parse(exam.at) > Date.parse(prev.at)) latest.set(m, exam);
  }
  return months.map((month, index) => {
    function examScore(category: string): Score | null {
      const part = latest.get(index + 1)?.byCategory?.[category];
      if (!part || !Number.isInteger(part.total) || !Number.isInteger(part.correct) ||
          part.total <= 0 || part.correct < 0 || part.correct > part.total) return null;
      return { pct: 100 * part.correct / part.total, source: 'Prova · ' + part.correct + '/' + part.total };
    }
    function average(values: number[], source: string): Score | null {
      if (!values.length) return null;
      return { pct: values.reduce((a, b) => a + b, 0) / values.length, source: source + ' · ' + values.length };
    }
    const scores = {
      read: examScore('Leitura e interpretação') ?? average(month.read, 'Testes de leitura'),
      game: average(month.game, 'Respostas') ?? examScore('Jogos e diálogos'),
      movie: average(month.movie, 'Testes de cenas'),
      gram: average(month.gram, 'Respostas') ?? examScore('Gramática receptiva')
    };
    let weakest: Area | undefined;
    let min = 100;
    for (const area of areas) {
      const score = scores[area];
      if (score && score.pct < min) { min = score.pct; weakest = area; }
    }
    const missing = areas.find(area => !scores[area]);
    const focus = areas.every(area => !scores[area]) ? 'Faça a prova mensal ou conclua uma atividade com teste.'
      : weakest ? labels[weakest] + ' · ' + practice[weakest]
      : missing ? 'Complete a área de ' + labels[missing] + ' para obter sua nota.'
      : 'Você acertou tudo. Experimente atividades mais difíceis.';
    return { scores, focus };
  });
}
