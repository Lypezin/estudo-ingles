import type { StructuredAssessmentResult } from '../types';
import type { AssessmentArea } from '../data/exercises/assessmentMonthlyPart1';

export const areas = ['read', 'game', 'vocab', 'gram'] as const;
type Area = typeof areas[number];
export const labels = { read: 'Leitura', game: 'Jogos', vocab: 'Vocabulário', gram: 'Gramática' };
const practice = {
  read: 'Leia um texto e responda ao teste de compreensão.',
  game: 'Pratique uma missão em Jogos e confira as instruções que errou.',
  vocab: 'Revise as palavras que errou na prova e pratique com os cartões.',
  gram: 'Refaça exercícios de gramática e confira as explicações dos erros.'
};
type Score = { pct: number; source: string };
export function monthlyCheckups(assessments: StructuredAssessmentResult[]) {
  const latest = new Map<number, StructuredAssessmentResult>();
  for (const exam of assessments) {
    const match = /^month(?:ly)?-(\d+)$/.exec(exam.periodKey);
    if (!match || exam.kind !== 'monthly' || !Number.isFinite(Date.parse(exam.at)) ||
        !(exam.total > 0) || (exam.answeredCount ?? exam.total) !== exam.total) continue;
    const m = Number(match[1]);
    const prev = latest.get(m);
    if (!prev || Date.parse(exam.at) > Date.parse(prev.at)) latest.set(m, exam);
  }
  return Array.from({ length: 12 }, (_, index) => {
    function examScore(category: AssessmentArea): Score | null {
      const part = latest.get(index + 1)?.byCategory?.[category];
      if (!part || !Number.isInteger(part.total) || !Number.isInteger(part.correct) ||
          part.total <= 0 || part.correct < 0 || part.correct > part.total) return null;
      return { pct: 100 * part.correct / part.total, source: 'Prova · ' + part.correct + '/' + part.total };
    }
    const scores = {
      read: examScore('Leitura e interpretação'),
      game: examScore('Jogos e diálogos'),
      vocab: examScore('Vocabulário'),
      gram: examScore('Gramática receptiva')
    };
    let weakest: Area | undefined;
    let min = 100;
    for (const area of areas) {
      const score = scores[area];
      if (score && score.pct < min) { min = score.pct; weakest = area; }
    }
    const missing = areas.find(area => !scores[area]);
    const focus = areas.every(area => !scores[area]) ? 'Conclua a prova do mês para receber sua sugestão.'
      : weakest ? labels[weakest] + ' · ' + practice[weakest]
      : missing ? 'Refaça a prova para obter a nota de ' + labels[missing] + '.'
      : 'Você acertou tudo. Experimente atividades mais difíceis.';
    return { scores, focus };
  });
}
