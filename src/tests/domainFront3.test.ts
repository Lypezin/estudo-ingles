import { describe, expect, it } from 'vitest';
import type { SRSCard } from '../types';
import { getOverduePriority, isCardDue } from '../lib/fsrs';
import { computeIndependentAccuracyPct } from '../lib/adaptive';

const makeCard = (due: string): SRSCard => ({
  id: 'card', deck: 'Jogos, RPG & Interfaces', term: 'word', context: 'context', meaning: 'meaning', notes: '', tags: [],
  source: 'Jogo', lastReview: '2027-05-01T12:00:00.000Z', state: 2, due, stability: 5,
  difficulty: 5, elapsedDays: 0, scheduledDays: 30, reps: 1, lapses: 0,
  createdAt: '2027-01-01T00:00:00.000Z', updatedAt: '2027-05-01T12:00:00.000Z'
});

describe('FSRS regression audit', () => {
  it('prioriza cartão vencido inválido para reparo antes de cartões com vencimento conhecido', () => {
    const now = new Date('2027-06-01T12:00:00.000Z');
    const malformedDue = makeCard('bad-date');
    const knownDue = makeCard('2027-05-01T12:00:00.000Z');

    expect(isCardDue(malformedDue, now)).toBe(true);
    expect(getOverduePriority(malformedDue, now)).toBeGreaterThan(getOverduePriority(knownDue, now));
  });

  it('accuracy pedagógica não trata respostas reveladas como tentativas incorretas', () => {
    const attempts: { correct: boolean; revealedBeforeAnswer: boolean }[] = [
      { correct: true, revealedBeforeAnswer: false },
      { correct: false, revealedBeforeAnswer: true }
    ];
    expect(computeIndependentAccuracyPct(attempts)).toBe(100);
    expect(computeIndependentAccuracyPct([{ correct: false, revealedBeforeAnswer: true }])).toBeNull();
  });
});
