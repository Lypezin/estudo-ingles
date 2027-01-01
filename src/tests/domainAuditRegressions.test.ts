import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AppState, ExerciseAttempt, SRSCard, StudyActivityEvent } from '../types';

import { evaluateSkillProgress } from '../lib/adaptive';
import { computeDailyEffortSeconds } from '../lib/activityLedger';
import { splitActiveSegmentsBySaoPauloDay, sumActiveSegmentsSec } from '../lib/activeTimerSegments';
import { isCardDue, getOverduePriority } from '../lib/fsrs';
import { lookupEnglishWord, translateEnglishText } from '../lib/utils';
import { SKILL_TREE } from '../data/skills';

class MemoryStorage {
  private values = new Map<string, string>();

  get length(): number { return this.values.size; }
  clear(): void { this.values.clear(); }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  key(index: number): string | null { return Array.from(this.values.keys())[index] ?? null; }
  removeItem(key: string): void { this.values.delete(key); }
  setItem(key: string, value: string): void { this.values.set(key, String(value)); }
}

const CONFIG_KEY = 'lexis2027_sb_personal_cfg';
const LOOKUP_CACHE_KEY = 'ingles2027_lookup_cache_v1';
const TRANSLATE_CACHE_KEY = 'ingles2027_translate_cache_v1';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('Domain audit regressions', () => {
  it('resposta revelada marca a questão como vista sem ganhar crédito de tentativa válida', () => {
    const skill = SKILL_TREE[0];
    const makeAttempt = (
      id: string,
      questionId: string,
      at: string,
      revealedBeforeAnswer: boolean,
      firstAttempt: boolean
    ): ExerciseAttempt => ({
      id,
      questionId,
      skillId: skill.id,
      level: skill.level,
      at,
      pickedIndex: 0,
      correct: true,
      firstAttempt,
      usedHint: false,
      usedTranslation: false,
      revealedBeforeAnswer,
      responseSec: 8
    });
    const attempts = [
      ...['q1', 'q2', 'q3'].map((questionId, index) =>
        makeAttempt(`reveal-${index}`, questionId, `2027-06-01T10:0${index}:00.000Z`, true, true)
      ),
      ...['q1', 'q2', 'q3'].map((questionId, index) =>
        makeAttempt(`recall-${index}`, questionId, `2027-06-02T10:0${index}:00.000Z`, false, true)
      )
    ];

    const progress = evaluateSkillProgress(skill, attempts, undefined, new Date('2027-06-02T12:00:00.000Z'));

    expect(progress.correct).toBe(3);
    expect(progress.unseenCorrect).toBe(0);
    expect(progress.status).toBe('insufficient_evidence');
  });

  it('tentativa ativa atrasada não regride o último dia de exposição arquivado', () => {
    const skill = SKILL_TREE[0];
    const staleAttempt: ExerciseAttempt = {
      id: 'stale-q1', questionId: 'q1', skillId: skill.id, level: skill.level,
      at: '2027-06-03T10:00:00.000Z', correct: true, pickedIndex: 0,
      firstAttempt: false, usedHint: false, usedTranslation: false, responseSec: 9
    };
    const archived = {
      attempts: 1,
      validAttempts: 1,
      correct: 1,
      firstTryCorrect: 1,
      unseenCorrect: 1,
      distinctValidDays: ['2027-06-10'],
      distinctPassDays: ['2027-06-10'],
      unseenCorrectQuestionIds: ['archived-new-question'],
      lastQuestionDayById: { q1: '2027-06-10' },
      lastValidAt: '2027-06-10T10:00:00.000Z',
      lastIndependentCorrectAt: '2027-06-10T10:00:00.000Z',
      firstRetentionEvidenceAt: '2027-06-10T10:00:00.000Z',
      lastRetentionEvidenceAt: '2027-06-10T10:00:00.000Z',
      recentValidAttempts: []
    };

    const progress = evaluateSkillProgress(skill, [staleAttempt], undefined, new Date('2027-06-11T12:00:00.000Z'), archived);

    expect(progress.unseenCorrect).toBe(1);
    expect(progress.lastIndependentCorrectAt).toBe('2027-06-10T10:00:00.000Z');
    expect(progress.lastRetentionEvidenceAt).toBe('2027-06-10T10:00:00.000Z');
  });

  it('rollup legado sem amostras recentes preserva tentativas, accuracy e âncora sem inventar dias de retenção', () => {
    const skill = SKILL_TREE[0];
    const archived = {
      attempts: 10,
      validAttempts: 10,
      correct: 9,
      unseenCorrect: 3,
      lastValidAt: '2027-06-10T10:00:00.000Z',
      recentValidAttempts: []
    };

    const progress = evaluateSkillProgress(skill, [], undefined, new Date('2027-06-11T12:00:00.000Z'), archived);

    expect(progress.attempts).toBe(10);
    expect(progress.accuracyPct).toBe(90);
    expect(progress.lastValidAttemptAt).toBe('2027-06-10T10:00:00.000Z');
    expect(progress.distinctDays).toBe(0);
    expect(progress.retentionStage).toBe('none');
    expect(progress.status).toBe('consolidating');
  });

  it('cache inválido e warnings MyMemory antigos são removidos antes de reutilizar traduções', async () => {
    const storage = new MemoryStorage();
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const body = url.includes('dictionaryapi.dev')
        ? []
        : { responseStatus: 200, responseData: { translatedText: 'tradução atualizada' } };
      return { ok: true, json: async () => body } as Response;
    }));

    storage.setItem(LOOKUP_CACHE_KEY, JSON.stringify({
      hello: { word: 'hello', translationPt: 'MYMEMORY WARNING: quota excedida' }
    }));
    storage.setItem(TRANSLATE_CACHE_KEY, 'null');

    const lookup = await lookupEnglishWord('hello');
    const translation = await translateEnglishText('phrase from the old cache');

    expect(lookup.translationPt).toBe('tradução atualizada');
    expect(translation).toBe('tradução atualizada');
    expect(JSON.parse(storage.getItem(LOOKUP_CACHE_KEY) || '{}').hello.translationPt).toBe('tradução atualizada');
    expect(JSON.parse(storage.getItem(TRANSLATE_CACHE_KEY) || '{}')['phrase from the old cache']).toBe('tradução atualizada');
  });

  it('duração inválida usa fallback válido ou é ignorada; nunca subtrai tempo do ledger', () => {
    const events: StudyActivityEvent[] = [
      {
        id: 'negative-seconds', kind: 'manual_session', date: '2027-06-01', startedAt: '', endedAt: '',
        durationSec: -900, durationMin: 2, label: 'manual', source: 'manual', version: 1, updatedAt: ''
      },
      {
        id: 'nan-seconds', kind: 'immersion', date: '2027-06-01', startedAt: '', endedAt: '',
        durationSec: Number.NaN, durationMin: 1, label: 'immersion', source: 'immersion', version: 1, updatedAt: ''
      },
      {
        id: 'negative-minutes', kind: 'manual_session', date: '2027-06-01', startedAt: '', endedAt: '',
        durationSec: -1, durationMin: -8, label: 'invalid', source: 'manual', version: 1, updatedAt: ''
      }
    ];

    const totals = computeDailyEffortSeconds(events)['2027-06-01'];

    expect(totals.manualSec).toBe(120);
    expect(totals.immersionSec).toBe(60);
    expect(totals.studySec).toBe(120);
  });

  it('cartão com vencimento inválido aparece como vencido e recebe prioridade finita', () => {
    const card: SRSCard = {
      id: 'bad-due', deck: 'Diagnóstico & Armadilhas', term: 'word', context: 'context', meaning: 'meaning',
      notes: '', tags: [], source: 'Diagnóstico', lastReview: null,
      state: 2, due: 'not-a-date', stability: 2, difficulty: 5, elapsedDays: 0, scheduledDays: 2,
      reps: 1, lapses: 0, createdAt: '2027-01-01T00:00:00.000Z', updatedAt: '2027-01-01T00:00:00.000Z'
    };

    expect(isCardDue(card, new Date('2027-06-01T12:00:00.000Z'))).toBe(true);
    expect(Number.isFinite(getOverduePriority(card, new Date('2027-06-01T12:00:00.000Z')))).toBe(true);
  });

  it('segmentos ativos inválidos são ignorados e períodos acima de 14 dias não são truncados', () => {
    const start = '2027-01-01T03:00:00.000Z';
    const end = '2027-01-21T03:00:00.000Z';
    const segments = splitActiveSegmentsBySaoPauloDay([
      null,
      { startedAt: 1, endedAt: 'bad' },
      { startedAt: start, endedAt: end }
    ] as unknown as { startedAt: string; endedAt: string }[]);

    expect(segments).toHaveLength(20);
    expect(sumActiveSegmentsSec([{ startedAt: start, endedAt: end }])).toBe(20 * 86400);
    expect(segments.reduce((sum, segment) => sum + segment.durationSec, 0)).toBe(20 * 86400);
  });

  async function device() {
    vi.resetModules();
    const storage = new MemoryStorage();
    storage.setItem(CONFIG_KEY, 'old-secret');
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('window', { location: { hash: '#sync=test-link' }, addEventListener: vi.fn() });
    vi.stubGlobal('location', { pathname: '/', search: '' });
    vi.stubGlobal('history', { replaceState: vi.fn() });
    const post = vi.fn().mockResolvedValueOnce(Response.json({ connected: true }))
      .mockResolvedValueOnce(Response.json({ connected: true }));
    vi.stubGlobal('fetch', post);
    const api = await import('../lib/supabase');
    await new Promise<void>(resolve => api.subscribeSyncAuth(value => { if (value) resolve(); }));
    return { api, post, storage };
  }

  it('ativa pelo fragmento e limpa a URL e o segredo antigo', async () => {
    const { post, storage } = await device();
    expect(JSON.parse(post.mock.calls[0][1].body)).toEqual({ action: 'connect', token: 'test-link' });
    expect(history.replaceState).toHaveBeenCalledWith(undefined, '', '/');
    expect(storage.getItem(CONFIG_KEY)).toBeNull();
  });

  it('envia snapshot e revisão sem o segredo nem o link', async () => {
    const { post, api } = await device();
    post.mockResolvedValueOnce(Response.json({ ok: true, rev: 4 }));
    await api.pushPersonalCloud({ rev: 4 } as AppState, 3);
    expect(post.mock.calls[2][0]).toBe('/api/sync');
    expect(JSON.parse(post.mock.calls[2][1].body)).toEqual({ action: 'push', expectedRev: 3, state: { rev: 4 } });
  });

  it('desconecta ao expirar o cookie', async () => {
    const { post, api } = await device();
    post.mockResolvedValueOnce(Response.json({}, { status: 401 }));
    await expect(api.pullPersonalCloud()).rejects.toThrow();
    expect(api.hasSyncSession()).toBe(false);
  });

  it('bloqueia novos envios depois de sair', async () => {
    const { post, api } = await device();
    post.mockResolvedValueOnce(Response.json({ connected: false }));
    await api.signOutSync();
    await expect(api.pullPersonalCloud()).rejects.toThrow();
    expect(post).toHaveBeenCalledTimes(3);
  });

  it('rejeita resposta inválida e preserva conflitos CAS', async () => {
    const { post, api } = await device();
    post.mockResolvedValueOnce(Response.json('bad'));
    await expect(api.pullPersonalCloud()).rejects.toThrow();
    post.mockResolvedValueOnce(Response.json({ ok: false, conflict: true, rev: 5 }));
    expect(await api.pushPersonalCloud({ rev: 4 } as AppState, 3)).toMatchObject({ conflict: true, rev: 5 });
  });

  it('não interpreta uma resposta sem snapshot como nuvem vazia', async () => {
    const { post, api } = await device();
    post.mockResolvedValueOnce(Response.json({ rev: 3, error: 'unavailable' }));
    await expect(api.pullPersonalCloud()).rejects.toThrow();
  });

  it('exige a revisão confirmada pelo servidor antes de concluir a gravação', async () => {
    const { post, api } = await device();
    post.mockResolvedValueOnce(Response.json({ ok: true }));
    await expect(api.pushPersonalCloud({ rev: 4 } as AppState, 3)).rejects.toThrow();
  });
});
