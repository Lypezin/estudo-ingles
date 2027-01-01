import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Volume2,
  Plus,
  Download,
  Upload,
  Trash2,
  Layers,
  CheckCircle2,
  Sparkles,
  EyeOff,
  Eye,
  Info,
  AlertCircle,
  Zap,
  Pencil,
  Check,
  X,
  ArrowRight,
  Headphones,
  LayoutGrid,
  RotateCcw
} from 'lucide-react';
import type { AppState, DeckName, Rating, SRSCard } from '../types';
import { ALL_DECKS } from '../data/starterDecks';
import {
  computeEffectiveDailyNewLimit,
  getOverduePriority,
  isCardDue,
  isCardMastered,
  previewCardRatings
} from '../lib/fsrs';
import { isoToSaoPauloDay, saoPauloTodayISO } from '../lib/timezone';
import { downloadTextFile, plural, speakEnglish } from '../lib/utils';

const DECK_SHORT_LABEL: Record<DeckName, string> = {
  'Diagnóstico & Armadilhas': 'Armadilhas',
  'Jogos, RPG & Interfaces': 'Jogos & RPG',
  'Filmes & Legendas EN': 'Filmes',
  'Alta Frequência B1→C1': 'B1→C1',
  'Tecnologia & Programação': 'Tech & Dev',
  'Multi-Sentidos & Phrasal Verbs': 'Phrasal Verbs',
  'Minhas Minerações': 'Minerações'
};

interface Props {
  state: AppState;
  initialSearch?: string;
  onReview: (cardId: string, rating: Rating) => void;
  onAddCard: (p: { deck: DeckName; term: string; context: string; meaning: string; notes?: string; source: SRSCard['source'] }) => void;
  onAddCardsBatch?: (cards: SRSCard[]) => number;
  onUpdateCard: (cardId: string, patch: { deck: DeckName; term: string; context: string; meaning: string; notes: string }) => void;
  onDeleteCard: (cardId: string) => void;
  onToggleAutoSpeak: () => void;
  onNotify: (msg: string) => void;
}

const DAILY_NEW_BASE = 10;

function extractTargetPattern(term: string): RegExp | null {
  const candidate = term
    .split(/\/|\bvs\.?\b|\(|→/i)[0]
    .replace(/\[.*?\]/g, '')
    .trim();
  if (candidate.length < 2) return null;
  const escaped = candidate.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(\\b${escaped}[a-z']*)`, 'gi');
}

function extractMatchedWord(context: string, term: string): string | null {
  if (!context || !term) return null;
  const re = extractTargetPattern(term);
  if (!re) return null;
  const match = context.match(re);
  return match && match[0] ? match[0] : null;
}

function maskTermInContext(context: string, term: string): string {
  if (!context || !term) return context;
  const re = extractTargetPattern(term);
  if (!re) return context;
  return re.test(context) ? context.replace(re, '[ _____ ]') : context;
}

function highlightTermInContext(context: string, term: string): ReactNode {
  if (!context || !term) return context;
  const re = extractTargetPattern(term);
  if (!re) return context;
  const parts = context.split(re);
  if (parts.length === 1) return context;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="anki-hl">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

interface ClozeRound {
  card: SRSCard;
  masked: string;
  answer: string;
  options: string[];
}

function buildClozeRound(pool: SRSCard[], allCards: SRSCard[], seedIdx: number): ClozeRound | null {
  const eligible = pool.filter((c) => !!extractMatchedWord(c.context, c.term));
  if (!eligible.length) return null;
  const card = eligible[seedIdx % eligible.length];
  const answer = extractMatchedWord(card.context, card.term) || card.term;
  const masked = maskTermInContext(card.context, card.term);

  // Seleciona 3 distratores distintos do mesmo baralho ou banco geral
  const candidates = [...pool, ...allCards]
    .filter((c) => c.id !== card.id)
    .map((c) => extractMatchedWord(c.context, c.term) || c.term.split(/\/|\bvs\.?\b|\(|→/i)[0].trim())
    .filter((w) => w.length >= 2 && w.toLowerCase() !== answer.toLowerCase());

  const distractors: string[] = [];
  const seen = new Set<string>([answer.toLowerCase()]);
  // Embaralhamento determinístico leve baseado no índice da rodada
  const step = Math.max(1, (seedIdx * 7 + 3) % Math.max(1, candidates.length));
  for (let i = 0; i < candidates.length && distractors.length < 3; i++) {
    const pick = candidates[(seedIdx * 5 + i * step) % candidates.length];
    if (!seen.has(pick.toLowerCase())) {
      seen.add(pick.toLowerCase());
      distractors.push(pick);
    }
  }
  const options = [answer, ...distractors].sort((a, b) => {
    const ha = (a.charCodeAt(0) * 17 + seedIdx * 13) % 97;
    const hb = (b.charCodeAt(0) * 17 + seedIdx * 13) % 97;
    return ha - hb;
  });

  return { card, masked, answer, options };
}

export function AnkiModule({
  state,
  initialSearch = '',
  onReview,
  onAddCard,
  onAddCardsBatch,
  onUpdateCard,
  onDeleteCard,
  onToggleAutoSpeak,
  onNotify
}: Props) {
  const [selectedDeck, setSelectedDeck] = useState<'ALL' | DeckName>('ALL');
  const [subView, setSubView] = useState<'study' | 'cloze' | 'match' | 'browse' | 'add'>(
    initialSearch ? 'browse' : 'study'
  );
  const [flipped, setFlipped] = useState(false);
  const [clozeMode, setClozeMode] = useState(false);
  const [recoveryHardMode, setRecoveryHardMode] = useState(false);
  const [extraNewAllowance, setExtraNewAllowance] = useState(0);
  const [onlyLeeches, setOnlyLeeches] = useState(false);
  const [forecastDays, setForecastDays] = useState<7 | 14 | 30>(7);
  const [search, setSearch] = useState(initialSearch);

  // Clozemaster Pro state
  const [clozeIdx, setClozeIdx] = useState(0);
  const [clozePicked, setClozePicked] = useState<string | null>(null);
  const [clozeListeningFirst, setClozeListeningFirst] = useState(false);
  const [clozeStats, setClozeStats] = useState({ hits: 0, total: 0, combo: 0 });

  // Duolingo Match Madness ("Pares Rápidos") state
  const [matchRound, setMatchRound] = useState(0);
  const [matchLeftId, setMatchLeftId] = useState<string | null>(null);
  const [matchRightId, setMatchRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [matchStats, setMatchStats] = useState({ pairs: 0, combo: 0, rounds: 0 });

  // Inline card editing state (Anki Pro)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{ deck: DeckName; term: string; context: string; meaning: string; notes: string }>({
    deck: 'Minhas Minerações',
    term: '',
    context: '',
    meaning: '',
    notes: ''
  });

  // Form para novo cartão
  const [term, setTerm] = useState('');
  const [context, setContext] = useState('');
  const [meaning, setMeaning] = useState('');
  const [notes, setNotes] = useState('');
  const [deck, setDeck] = useState<DeckName>('Minhas Minerações');
  const [source, setSource] = useState<SRSCard['source']>('Jogo');

  const now = new Date();
  const today = saoPauloTodayISO(now);
  const dailyNewBase = state.settings?.dailyNewCardLimit ?? DAILY_NEW_BASE;
  const audioRate = state.settings?.audioRate || 0.94;
  const audioVoice = state.settings?.audioVoiceName || '';
  const sayEn = (txt: string) => speakEnglish(txt, audioRate, audioVoice);

  const deckFiltered = useMemo(
    () => (selectedDeck === 'ALL' ? state.cards : state.cards.filter((c) => c.deck === selectedDeck)),
    [state.cards, selectedDeck]
  );

  const activeDeckCards = useMemo(
    () => deckFiltered.filter((c) => !c.suspended),
    [deckFiltered]
  );

  const newStartedToday = useMemo(() => {
    const startedIds = new Set<string>();
    const cardById = new Map(state.cards.map((c) => [c.id, c]));
    for (const log of state.reviewLogs) {
      if (isoToSaoPauloDay(log.at) !== today) continue;
      if (log.wasNew === true) {
        startedIds.add(log.cardId);
      } else if (log.wasNew === undefined) {
        const c = cardById.get(log.cardId);
        if (c && c.reps === 1) startedIds.add(log.cardId);
      }
    }
    return startedIds.size;
  }, [state.cards, state.reviewLogs, today]);

  const overdueAllCount = useMemo(
    () => state.cards.filter((c) => !c.suspended && c.state !== 0 && isCardDue(c, now)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.cards, state.reviewLogs.length]
  );

  const loadControl = useMemo(
    () => computeEffectiveDailyNewLimit(dailyNewBase, overdueAllCount),
    [dailyNewBase, overdueAllCount]
  );

  const remainingNewToday = Math.max(0, loadControl.effectiveLimit + extraNewAllowance - newStartedToday);

  const { queue, dueInDeck, newInQueue } = useMemo(() => {
    if (recoveryHardMode) {
      const hardCards = activeDeckCards
        .filter((c) => c.lapses >= 2)
        .sort((a, b) => b.lapses - a.lapses);
      return { queue: hardCards, dueInDeck: hardCards.length, newInQueue: 0 };
    }
    const dueLearning = activeDeckCards
      .filter((c) => (c.state === 1 || c.state === 3) && isCardDue(c, now))
      .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
    const dueReview = activeDeckCards
      .filter((c) => c.state === 2 && isCardDue(c, now))
      .sort((a, b) => getOverduePriority(b, now) - getOverduePriority(a, now));
    const newCards = activeDeckCards.filter((c) => c.state === 0).slice(0, remainingNewToday);

    let list = [...dueLearning, ...dueReview, ...newCards];
    if (list.length === 0) {
      const soonCutoff = now.getTime() + 25 * 60000;
      const soonLearning = activeDeckCards
        .filter((c) => (c.state === 1 || c.state === 3) && new Date(c.due).getTime() <= soonCutoff)
        .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
      list = soonLearning;
    }

    return {
      queue: list,
      dueInDeck: dueLearning.length + dueReview.length,
      newInQueue: newCards.length
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDeckCards, state.reviewLogs.length, remainingNewToday, recoveryHardMode]);

  const totalNewAvailable = activeDeckCards.filter((c) => c.state === 0).length;
  const leechCount = deckFiltered.filter((c) => c.lapses >= 2).length;
  const wrongPairTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (wrongPairTimerRef.current) window.clearTimeout(wrongPairTimerRef.current);
    };
  }, []);
  const currentCard = queue[0] || null;
  const previews = useMemo(() => (currentCard ? previewCardRatings(currentCard) : null), [currentCard]);

  // Rodada atual do modo Clozemaster
  const clozeRound = useMemo(
    () => buildClozeRound(activeDeckCards, state.cards.filter((c) => !c.suspended), clozeIdx),
    [activeDeckCards, state.cards, clozeIdx]
  );

  // Rodada atual de Pares Rápidos (5 pares EN <-> PT)
  const matchData = useMemo(() => {
    const activeAll = state.cards.filter((c) => !c.suspended);
    const sourcePool = activeDeckCards.length >= 5 ? activeDeckCards : activeAll;
    if (sourcePool.length < 4) return null;
    const size = Math.min(5, sourcePool.length);
    const offset = (matchRound * size) % sourcePool.length;
    const picked: SRSCard[] = [];
    for (let i = 0; i < size; i++) {
      picked.push(sourcePool[(offset + i) % sourcePool.length]);
    }
    const shortPt = (m: string) => {
      const clean = m.split(/[.(]/)[0].trim();
      return clean.length > 46 ? `${clean.slice(0, 45)}…` : clean;
    };
    const left = picked.map((c) => ({ id: c.id, label: c.term }));
    const right = picked
      .map((c) => ({ id: c.id, label: shortPt(c.meaning) }))
      .sort((a, b) => {
        const ha = (a.id.charCodeAt(a.id.length - 1) * 31 + matchRound * 17) % 89;
        const hb = (b.id.charCodeAt(b.id.length - 1) * 31 + matchRound * 17) % 89;
        return ha - hb;
      });
    return { left, right, total: size };
  }, [deckFiltered, state.cards, matchRound]);

  const resetMatchRound = (nextRound = matchRound) => {
    if (wrongPairTimerRef.current) {
      window.clearTimeout(wrongPairTimerRef.current);
      wrongPairTimerRef.current = null;
    }
    setMatchRound(nextRound);
    setMatchLeftId(null);
    setMatchRightId(null);
    setMatchedIds({});
    setWrongPair(null);
  };

  const evaluateMatchPair = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      if (matchedIds[leftId]) return;
      const card = state.cards.find((c) => c.id === leftId);
      if (state.autoSpeak && card) sayEn(card.term);
      const nextSolved = Object.keys(matchedIds).length + 1;
      const finishedRound = !!(matchData && nextSolved >= matchData.total);
      setMatchedIds((prev) => ({ ...prev, [leftId]: true }));
      setMatchStats((st) => ({
        pairs: st.pairs + 1,
        combo: st.combo + 1,
        rounds: st.rounds + (finishedRound ? 1 : 0)
      }));
      setMatchLeftId(null);
      setMatchRightId(null);
      setWrongPair(null);
    } else {
      setWrongPair({ left: leftId, right: rightId });
      setMatchStats((st) => ({ ...st, combo: 0 }));
      if (wrongPairTimerRef.current) window.clearTimeout(wrongPairTimerRef.current);
      wrongPairTimerRef.current = window.setTimeout(() => {
        wrongPairTimerRef.current = null;
        setWrongPair(null);
        setMatchLeftId(null);
        setMatchRightId(null);
      }, 420);
    }
  };

  const handleMatchLeft = (id: string) => {
    if (matchedIds[id] || wrongPair) return;
    if (matchRightId) {
      evaluateMatchPair(id, matchRightId);
    } else {
      setMatchLeftId((cur) => (cur === id ? null : id));
    }
  };

  const handleMatchRight = (id: string) => {
    if (matchedIds[id] || wrongPair) return;
    if (matchLeftId) {
      evaluateMatchPair(matchLeftId, id);
    } else {
      setMatchRightId((cur) => (cur === id ? null : id));
    }
  };

  // Toca áudio automaticamente no Clozemaster quando Modo Escuta estiver ligado
  useEffect(() => {
    if (subView === 'cloze' && clozeListeningFirst && clozeRound && !clozePicked) {
      sayEn(clozeRound.card.context);
    }
  }, [subView, clozeListeningFirst, clozeIdx, clozeRound, clozePicked]);

  const deckMastery = useMemo(() => {
    return ALL_DECKS.map((d) => {
      const list = state.cards.filter((c) => c.deck === d);
      const done = list.filter(isCardMastered).length;
      const pct = list.length ? Math.round((done / list.length) * 100) : 0;
      return { deck: d, total: list.length, done, pct };
    });
  }, [state.cards]);

  const reviewsToday = state.activity[today]?.reviews || 0;
  const masteredCount = state.cards.filter(isCardMastered).length;
  const recentLogs = state.reviewLogs.slice(0, 100);
  const retentionPct = recentLogs.length
    ? Math.round((recentLogs.filter((l) => l.rating >= 2).length / recentLogs.length) * 100)
    : 0;

  const forecast = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const activeScheduled = state.cards.filter((c) => !c.suspended && c.state !== 0);
    return Array.from({ length: forecastDays }, (_, i) => {
      const d = new Date(startOfToday.getTime() + i * 86400000);
      const next = new Date(d.getTime() + 86400000);
      const count = activeScheduled.filter((c) => {
        const t = new Date(c.due).getTime();
        return i === 0 ? t < next.getTime() : t >= d.getTime() && t < next.getTime();
      }).length;
      const lbl =
        i === 0
          ? 'Hoje'
          : forecastDays === 7
            ? new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(d).slice(0, 3)
            : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      return { lbl, count };
    });
  }, [state.cards, forecastDays]);

  const forecastSummary = useMemo(() => {
    const total = forecast.reduce((s, f) => s + f.count, 0);
    const peak = Math.max(0, ...forecast.map((f) => f.count));
    const avg = Math.round((total / Math.max(1, forecast.length)) * 10) / 10;
    return { total, peak, avg };
  }, [forecast]);

  const handleClozePick = (opt: string) => {
    if (!clozeRound || clozePicked) return;
    setClozePicked(opt);
    const correct = opt.toLowerCase() === clozeRound.answer.toLowerCase();
    setClozeStats((prev) => ({
      hits: prev.hits + (correct ? 1 : 0),
      total: prev.total + 1,
      combo: correct ? prev.combo + 1 : 0
    }));
    if (state.autoSpeak || clozeListeningFirst) {
      sayEn(clozeRound.card.context);
    }
  };

  const nextClozeRound = () => {
    setClozePicked(null);
    setClozeIdx((i) => i + 1);
  };

  // Atalhos de teclado: Estudar FSRS (Espaço / 1-4) e Clozemaster (1-4 / Enter)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (document.querySelector('.modal-backdrop')) return;

      if (subView === 'study' && currentCard) {
        if (e.code === 'Space') {
          e.preventDefault();
          setFlipped((f) => {
            const next = !f;
            if (next && state.autoSpeak) sayEn(currentCard.context || currentCard.term);
            return next;
          });
        } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          handleRate(Number(e.key) as Rating);
        }
      } else if (subView === 'cloze' && clozeRound) {
        if (!clozePicked && ['1', '2', '3', '4'].includes(e.key)) {
          const opt = clozeRound.options[Number(e.key) - 1];
          if (opt) {
            e.preventDefault();
            handleClozePick(opt);
          }
        } else if (clozePicked && (e.key === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          nextClozeRound();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subView, currentCard, flipped, state.autoSpeak, clozeRound, clozePicked, clozeListeningFirst, audioRate, audioVoice]);

  const handleRate = (r: Rating) => {
    if (!currentCard) return;
    onReview(currentCard.id, r);
    setFlipped(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !meaning.trim()) return;
    onAddCard({ deck, term, context, meaning, notes, source });
    setTerm('');
    setContext('');
    setMeaning('');
    setNotes('');
    setSubView('browse');
  };

  const startEditing = (c: SRSCard) => {
    setEditingId(c.id);
    setEditDraft({
      deck: c.deck,
      term: c.term,
      context: c.context,
      meaning: c.meaning,
      notes: c.notes || ''
    });
  };

  const saveEdit = () => {
    if (!editingId || !editDraft.term.trim() || !editDraft.meaning.trim()) return;
    onUpdateCard(editingId, editDraft);
    setEditingId(null);
  };

  const handleExportTSV = () => {
    const clean = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim();
    const lines = state.cards.map((c) => {
      const front = c.context ? `${clean(c.term)} — "${clean(c.context)}"` : clean(c.term);
      const back = `${clean(c.meaning)}${c.notes ? ` (${clean(c.notes)})` : ''} [${clean(c.deck)}]`;
      return `${front}\t${back}`;
    });
    downloadTextFile(lines.join('\n'), 'ingles-2027-anki.tsv', 'text/tab-separated-values;charset=utf-8');
    onNotify('Baralhos exportados em formato .tsv.');
  };

  const handleImportTSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = text.split(/\r?\n/).filter((l) => l.includes('\t'));
    const nowIso = new Date().toISOString();
    const imported: SRSCard[] = [];
    rows.forEach((row, idx) => {
      const [front, back] = row.split('\t');
      if (front?.trim() && back?.trim()) {
        imported.push({
          id: `tsv-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
          deck: 'Minhas Minerações',
          term: front.trim().slice(0, 90),
          context: front.trim().length > 90 ? front.trim() : '',
          meaning: back.trim(),
          notes: '',
          source: 'Mineração',
          state: 0,
          due: nowIso,
          stability: 0,
          difficulty: 0,
          elapsedDays: 0,
          scheduledDays: 0,
          reps: 0,
          lapses: 0,
          lastReview: null,
          createdAt: nowIso,
          updatedAt: nowIso
        });
      }
    });
    if (imported.length > 0 && onAddCardsBatch) {
      onAddCardsBatch(imported);
    } else if (imported.length > 0) {
      imported.forEach((c) =>
        onAddCard({
          deck: c.deck,
          term: c.term,
          context: c.context,
          meaning: c.meaning,
          source: c.source
        })
      );
      onNotify(`${plural(imported.length, 'cartão importado', 'cartões importados')}.`);
    } else {
      onNotify('Nenhum par separado por TAB encontrado.');
    }
    e.target.value = '';
  };

  const browseList = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('pt-BR');
    return deckFiltered.filter((c) => {
      if (onlyLeeches && c.lapses < 2) return false;
      return !q || `${c.term} ${c.context} ${c.meaning} ${c.deck}`.toLocaleLowerCase('pt-BR').includes(q);
    });
  }, [deckFiltered, search, onlyLeeches]);

  const maxForecast = Math.max(1, ...forecast.map((f) => f.count));

  return (
    <div>
      {loadControl.throttled && (
        <div className="card-soft" style={{ marginBottom: 14, borderColor: 'var(--gold)' }}>
          <div className="row-between">
            <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
              <b>Controlador automático de carga:</b> {loadControl.reason}
            </span>
            <button
              className="btn btn-soft btn-sm"
              onClick={() => setExtraNewAllowance((v) => v + 5)}
              title="Liberar manualmente +5 novos cartões hoje"
            >
              +5 novos mesmo assim
            </button>
          </div>
        </div>
      )}

      <div className="topbar-metrics">
        <div className="kpi-card">
          <div className="kpi-label">Na fila de hoje</div>
          <div className="kpi-val" style={{ color: queue.length > 0 ? 'var(--accent)' : 'var(--ok)' }}>
            {queue.length}
          </div>
          <div className="kpi-sub">
            {dueInDeck} vencidos · {newInQueue} novos
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Feitas hoje</div>
          <div className="kpi-val">{reviewsToday}</div>
          <div className="kpi-sub">Total no banco: {state.cards.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Dominados (14d+)</div>
          <div className="kpi-val" style={{ color: 'var(--brand)' }}>
            {masteredCount}
          </div>
          <div className="kpi-sub">Meta anual FSRS: {(state.settings?.vocabGoal || 1500).toLocaleString('pt-BR')} cartões</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Retenção</div>
          <div className="kpi-val">{recentLogs.length ? `${retentionPct}%` : '—'}</div>
          <div className="kpi-sub">Últimas {recentLogs.length} revisões</div>
        </div>
      </div>

      <div className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div className="row-gap">
            <button className={`btn btn-sm ${subView === 'study' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('study')}>
              <Sparkles size={14} /> Estudar ({queue.length})
            </button>
            <button
              className={`btn btn-sm ${subView === 'cloze' ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => {
                setClozePicked(null);
                setSubView('cloze');
              }}
            >
              <Zap size={14} /> Clozemaster
            </button>
            <button
              className={`btn btn-sm ${subView === 'match' ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => {
                resetMatchRound(matchRound);
                setSubView('match');
              }}
            >
              <LayoutGrid size={14} /> Pares Rápidos
            </button>
            <button className={`btn btn-sm ${subView === 'browse' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('browse')}>
              <Layers size={14} /> Biblioteca ({deckFiltered.length})
            </button>
            <button className={`btn btn-sm ${subView === 'add' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSubView('add')}>
              <Plus size={14} /> Novo cartão
            </button>
          </div>
          <div className="row-gap">
            {subView === 'study' && (
              <>
                {(leechCount > 0 || recoveryHardMode) && (
                  <button
                    className={`btn btn-sm ${recoveryHardMode ? 'btn-accent' : 'btn-soft'}`}
                    onClick={() => {
                      setRecoveryHardMode((v) => !v);
                      setFlipped(false);
                    }}
                    title="Foca exclusivamente em cartões com erros recorrentes (2+ lapsos)"
                  >
                    <AlertCircle size={14} /> {recoveryHardMode ? `Sair difíceis (${leechCount})` : `Recuperar difíceis (${leechCount})`}
                  </button>
                )}
                <button
                  className={`btn btn-sm ${clozeMode ? 'btn-primary' : 'btn-soft'}`}
                  onClick={() => setClozeMode((v) => !v)}
                  title="Oculta a expressão dentro da frase de contexto"
                >
                  {clozeMode ? <><EyeOff size={14} /> Lacuna: Ativa</> : <><Eye size={14} /> Lacuna: Inativa</>}
                </button>
              </>
            )}
            <button className={`btn btn-sm ${state.autoSpeak ? 'btn-primary' : 'btn-soft'}`} onClick={onToggleAutoSpeak}>
              <Volume2 size={14} /> Auto-áudio: {state.autoSpeak ? 'Ativo' : 'Inativo'}
            </button>
            <button className="btn btn-soft btn-sm" onClick={handleExportTSV} title="Exportar .tsv">
              <Download size={14} /> .TSV
            </button>
            <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Importar
              <input type="file" accept=".tsv,.txt" hidden onChange={handleImportTSV} />
            </label>
          </div>
        </div>

        <div className="row-gap" style={{ marginBottom: 18 }}>
          <button
            className={`chip ${selectedDeck === 'ALL' ? 'active' : ''}`}
            onClick={() => {
              setSelectedDeck('ALL');
              setRecoveryHardMode(false);
              setFlipped(false);
              setClozePicked(null);
              resetMatchRound(0);
            }}
          >
            Todos ({state.cards.length})
          </button>
          {ALL_DECKS.map((d) => {
            const cnt = state.cards.filter((c) => c.deck === d).length;
            if (cnt === 0 && selectedDeck !== d) return null;
            return (
              <button
                key={d}
                className={`chip ${selectedDeck === d ? 'active' : ''}`}
                onClick={() => {
                  setSelectedDeck(d);
                  setRecoveryHardMode(false);
                  setFlipped(false);
                  setClozePicked(null);
                  resetMatchRound(0);
                }}
              >
                {DECK_SHORT_LABEL[d] || d} ({cnt})
              </button>
            );
          })}
        </div>

        {/* SUBVIEW 1: ESTUDO FSRS CLÁSSICO */}
        {subView === 'study' && (
          <div>
            {currentCard && previews ? (
              <div className="anki-stage">
                <div className="row-between" style={{ width: '100%' }}>
                  <span className="badge b-neutral">{currentCard.deck}</span>
                  <div className="row-gap">
                    {currentCard.lapses >= 2 && (
                      <span className="badge b-exam" title="Cartão com erros recorrentes">
                        <AlertCircle size={12} /> Difícil ({currentCard.lapses})
                      </span>
                    )}
                    <span className="badge b-game">
                      {currentCard.state === 0 ? 'Novo' : currentCard.state === 2 ? `Revisão (${currentCard.scheduledDays}d)` : 'Aprendendo'}
                    </span>
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => sayEn(currentCard.context || currentCard.term)}
                      title="Ouvir frase"
                    >
                      <Volume2 size={14} /> Ouvir
                    </button>
                  </div>
                </div>

                <div style={{ margin: '18px 0' }}>
                  {!clozeMode || flipped ? (
                    <>
                      <div className="anki-term">{currentCard.term}</div>
                      {currentCard.context && (
                        <div className="anki-context">“{highlightTermInContext(currentCard.context, currentCard.term)}”</div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="anki-context" style={{ fontSize: 22, color: 'var(--ink)', fontWeight: 600 }}>
                        “{maskTermInContext(currentCard.context || currentCard.term, currentCard.term)}”
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 8 }}>Complete mentalmente a expressão oculta</p>
                    </>
                  )}
                </div>

                {!flipped ? (
                  <div style={{ width: '100%', maxWidth: 380 }}>
                    <button
                      className="btn btn-primary btn-lg"
                      style={{ width: '100%' }}
                      onClick={() => {
                        setFlipped(true);
                        if (state.autoSpeak) sayEn(currentCard.context || currentCard.term);
                      }}
                    >
                      Mostrar resposta (Espaço)
                    </button>
                  </div>
                ) : (
                  <div className="anki-answer">
                    <div className="anki-meaning">{currentCard.meaning}</div>
                    {currentCard.notes && (
                      <p style={{ fontSize: 13.5, color: 'var(--gold)', marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Info size={14} /> {currentCard.notes}
                      </p>
                    )}
                    <div className="anki-ratings">
                      <button className="rate-btn rate-1" onClick={() => handleRate(1)}>
                        1 · Errei <span>{previews[1]}</span>
                      </button>
                      <button className="rate-btn rate-2" onClick={() => handleRate(2)}>
                        2 · Difícil <span>{previews[2]}</span>
                      </button>
                      <button className="rate-btn rate-3" onClick={() => handleRate(3)}>
                        3 · Bom <span>{previews[3]}</span>
                      </button>
                      <button className="rate-btn rate-4" onClick={() => handleRate(4)}>
                        4 · Fácil <span>{previews[4]}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="card-soft" style={{ textAlign: 'center', padding: 36 }}>
                <CheckCircle2 size={36} color="var(--ok)" style={{ marginBottom: 8 }} />
                <h3>Meta diária concluída</h3>
                <p style={{ color: 'var(--ink-soft)', marginTop: 6, maxWidth: 460, marginInline: 'auto' }}>
                  Você concluiu as revisões vencidas e sua cota de novos cartões de hoje.
                </p>
                {totalNewAvailable > 0 && (
                  <button
                    className="btn btn-soft btn-sm"
                    style={{ marginTop: 14 }}
                    onClick={() => setExtraNewAllowance((n) => n + 5)}
                  >
                    <Plus size={14} /> Estudar mais 5 cartões novos ({totalNewAvailable} disponíveis)
                  </button>
                )}
              </div>
            )}

            {/* PROGRESSSO DE DOMÍNIO POR BARALHO (ANKI PRO) */}
            <div className="card-soft" style={{ marginTop: 18 }}>
              <div className="row-between" style={{ marginBottom: 10 }}>
                <strong style={{ fontSize: 13.5 }}>Domínio por baralho</strong>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>14+ dias = dominado</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
                {deckMastery.map((dm) => (
                  <div key={dm.deck} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }} title={dm.deck}>
                    <div className="row-between" style={{ fontSize: 12, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{DECK_SHORT_LABEL[dm.deck] || dm.deck}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-muted)' }}>
                        {dm.done}/{dm.total}
                      </span>
                    </div>
                    <div className="mini-progress" style={{ height: 5, marginTop: 0 }}>
                      <div className="mini-progress-fill" style={{ width: `${dm.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-soft" style={{ marginTop: 14 }}>
              <div className="row-between" style={{ marginBottom: 10 }}>
                <div>
                  <strong style={{ fontSize: 13.5 }}>Previsão de carga (próximos {forecastDays} dias)</strong>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                    Total agendado: <b>{forecastSummary.total}</b> · Média: <b>{forecastSummary.avg}/dia</b> · Pico: <b>{forecastSummary.peak}</b>
                  </div>
                </div>
                <div className="row-gap" style={{ gap: 5 }}>
                  {([7, 14, 30] as const).map((days) => (
                    <button
                      key={days}
                      className={`chip ${forecastDays === days ? 'active' : ''}`}
                      style={{ padding: '3px 9px', fontSize: 11.5 }}
                      onClick={() => setForecastDays(days)}
                    >
                      {days}d
                    </button>
                  ))}
                </div>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${forecast.length}, minmax(0, 1fr))`,
                  gap: forecastDays === 30 ? 3 : 6,
                  alignItems: 'end',
                  height: 92
                }}
              >
                {forecast.map((f, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }} title={`${f.lbl}: ${f.count} revisão(ões)`}>
                    {(forecastDays <= 14 || f.count > 0 || idx === 0) && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: forecastDays === 30 ? 9.5 : 11.5, color: 'var(--ink-soft)' }}>
                        {f.count > 0 || forecastDays <= 14 ? f.count : ''}
                      </span>
                    )}
                    <div
                      style={{
                        width: '100%',
                        maxWidth: forecastDays === 30 ? 14 : 32,
                        height: `${Math.max(6, Math.round((f.count / maxForecast) * 56))}px`,
                        borderRadius: 6,
                        background: idx === 0 ? 'var(--accent)' : 'var(--brand)'
                      }}
                    />
                    <span style={{ fontSize: forecastDays === 30 ? 9.5 : 11, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                      {forecastDays === 7 || idx === 0 || (forecastDays === 14 && idx % 2 === 0) || (forecastDays === 30 && idx % 5 === 0)
                        ? f.lbl
                        : ''}
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 8 }}>
                Previsão baseada apenas nos cartões já agendados (FSRS-5); novos cartões e revisões futuras alteram esta curva.
              </div>
            </div>
          </div>
        )}

        {/* SUBVIEW 2: MODO CLOZEMASTER (LACUNAS EM MÚLTIPLA ESCOLHA + ESCUTA) */}
        {subView === 'cloze' && (
          <div>
            {clozeRound ? (
              <div className="anki-stage">
                <div className="row-between" style={{ width: '100%' }}>
                  <div className="row-gap">
                    <span className="badge b-game">Clozemaster · {clozeRound.card.deck}</span>
                    <span className="badge b-neutral">
                      Acertos: {clozeStats.hits}/{clozeStats.total} · Combo: {clozeStats.combo}
                    </span>
                  </div>
                  <div className="row-gap">
                    <button
                      className={`btn btn-sm ${clozeListeningFirst ? 'btn-accent' : 'btn-soft'}`}
                      onClick={() => setClozeListeningFirst((v) => !v)}
                      title="Esconde a dica em português e toca a frase em inglês primeiro (Cloze-Listening)"
                    >
                      <Headphones size={14} /> Escuta: {clozeListeningFirst ? 'Ativa' : 'Inativa'}
                    </button>
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => sayEn(clozeRound.card.context)}
                    >
                      <Volume2 size={14} /> Ouvir frase
                    </button>
                  </div>
                </div>

                <div style={{ margin: '22px 0 14px', maxWidth: 620 }}>
                  <div style={{ fontSize: 'clamp(19px, 2.5vw, 25px)', fontWeight: 700, lineHeight: 1.45, color: 'var(--ink)' }}>
                    {clozePicked
                      ? <>“{highlightTermInContext(clozeRound.card.context, clozeRound.card.term)}”</>
                      : <>“{clozeRound.masked}”</>}
                  </div>
                  {(!clozeListeningFirst || clozePicked) && (
                    <p style={{ fontSize: 14.5, color: 'var(--ink-soft)', marginTop: 10 }}>
                      <b>Sentido da lacuna:</b> {clozeRound.card.meaning}
                    </p>
                  )}
                  {clozeListeningFirst && !clozePicked && (
                    <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 8 }}>
                      Ouça a frase completa e selecione qual expressão preenche a lacuna (teclas 1–4).
                    </p>
                  )}
                </div>

                <div className="cloze-options-grid">
                  {clozeRound.options.map((opt, oi) => {
                    const isRight = opt.toLowerCase() === clozeRound.answer.toLowerCase();
                    let cls = '';
                    if (clozePicked) {
                      if (isRight) cls = 'correct';
                      else if (opt === clozePicked) cls = 'wrong';
                    }
                    return (
                      <button
                        key={opt}
                        className={`quiz-opt ${cls}`}
                        style={{ marginTop: 0, textAlign: 'center', fontWeight: 600 }}
                        disabled={!!clozePicked}
                        onClick={() => handleClozePick(opt)}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', opacity: 0.65, marginRight: 6 }}>{oi + 1}.</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {clozePicked && (
                  <div className="row-between" style={{ width: '100%', marginTop: 18, paddingTop: 14, borderTop: '1px dashed var(--border-strong)' }}>
                    <span style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
                      <b>{clozePicked.toLowerCase() === clozeRound.answer.toLowerCase() ? 'Correto!' : `Resposta: ${clozeRound.answer}`}</b>{' '}
                      · Expressão: {clozeRound.card.term}
                    </span>
                    <div className="row-gap">
                      <button
                        className="btn btn-soft btn-sm"
                        onClick={() => {
                          const ok = clozePicked.toLowerCase() === clozeRound.answer.toLowerCase();
                          onReview(clozeRound.card.id, ok ? 3 : 1);
                          nextClozeRound();
                        }}
                        title="Registra esta resposta no algoritmo FSRS e avança"
                      >
                        Registrar no FSRS e avançar
                      </button>
                      <button className="btn btn-primary btn-sm" onClick={nextClozeRound}>
                        Próxima (Enter) <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="card-soft" style={{ textAlign: 'center', padding: 30, color: 'var(--ink-soft)' }}>
                Nenhum cartão com frase de contexto neste baralho ainda. Selecione “Todos” ou adicione frases aos seus cartões.
              </div>
            )}
          </div>
        )}

        {/* SUBVIEW 3: PARES RÁPIDOS (ESTILO DUOLINGO MATCH MADNESS) */}
        {subView === 'match' && (
          <div>
            {matchData ? (
              <div className="anki-stage">
                <div className="row-between" style={{ width: '100%' }}>
                  <div className="row-gap">
                    <span className="badge b-game">Pares Rápidos · Reflexo Visual</span>
                    <span className="badge b-neutral">
                      Pares: {matchStats.pairs} · Combo: {matchStats.combo} · Rodadas: {matchStats.rounds}
                    </span>
                  </div>
                  <button className="btn btn-soft btn-sm" onClick={() => resetMatchRound(matchRound + 1)}>
                    <RotateCcw size={13} /> Nova rodada
                  </button>
                </div>

                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 10 }}>
                  Combine cada expressão em inglês (esquerda) com o sentido em português (direita) o mais rápido que conseguir.
                </p>

                <div className="match-grid">
                  <div className="match-col">
                    {matchData.left.map((item) => {
                      const isMatched = !!matchedIds[item.id];
                      const isWrong = wrongPair?.left === item.id;
                      const isSel = matchLeftId === item.id;
                      return (
                        <button
                          key={item.id}
                          className={`match-tile ${isMatched ? 'matched' : isWrong ? 'wrong' : isSel ? 'selected' : ''}`}
                          disabled={isMatched}
                          onClick={() => handleMatchLeft(item.id)}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="match-col">
                    {matchData.right.map((item) => {
                      const isMatched = !!matchedIds[item.id];
                      const isWrong = wrongPair?.right === item.id;
                      const isSel = matchRightId === item.id;
                      return (
                        <button
                          key={item.id}
                          className={`match-tile ${isMatched ? 'matched' : isWrong ? 'wrong' : isSel ? 'selected' : ''}`}
                          disabled={isMatched}
                          onClick={() => handleMatchRight(item.id)}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {Object.keys(matchedIds).length >= matchData.total && (
                  <div className="row-between" style={{ width: '100%', marginTop: 18, paddingTop: 14, borderTop: '1px dashed var(--border-strong)' }}>
                    <span style={{ fontWeight: 700, color: 'var(--ok)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle2 size={16} /> Rodada concluída!
                    </span>
                    <button className="btn btn-primary btn-sm" onClick={() => resetMatchRound(matchRound + 1)}>
                      Próxima rodada (5 novos pares) <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="card-soft" style={{ textAlign: 'center', padding: 30, color: 'var(--ink-soft)' }}>
                São necessários ao menos 4 cartões para jogar Pares Rápidos.
              </div>
            )}
          </div>
        )}

        {/* SUBVIEW 4: BIBLIOTECA + EDITOR INLINE (ANKI PRO) */}
        {subView === 'browse' && (
          <div>
            <div className="row-gap" style={{ marginBottom: 14 }}>
              <input
                type="search"
                className="input"
                style={{ flex: '1 1 260px' }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar termo em inglês, frase ou tradução…"
              />
              <button
                className={`chip ${onlyLeeches ? 'active' : ''}`}
                onClick={() => setOnlyLeeches((v) => !v)}
              >
                Difíceis ({leechCount})
              </button>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {browseList.map((c) => {
                const isEditing = editingId === c.id;
                return (
                  <div key={c.id} className="card-soft">
                    {isEditing ? (
                      <div style={{ display: 'grid', gap: 8 }}>
                        <div className="grid-even">
                          <input
                            className="input"
                            value={editDraft.term}
                            onChange={(e) => setEditDraft((d) => ({ ...d, term: e.target.value }))}
                            placeholder="Expressão em inglês"
                          />
                          <select
                            className="select"
                            value={editDraft.deck}
                            onChange={(e) => setEditDraft((d) => ({ ...d, deck: e.target.value as DeckName }))}
                          >
                            {ALL_DECKS.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>
                        <input
                          className="input"
                          value={editDraft.context}
                          onChange={(e) => setEditDraft((d) => ({ ...d, context: e.target.value }))}
                          placeholder="Frase de contexto"
                        />
                        <input
                          className="input"
                          value={editDraft.meaning}
                          onChange={(e) => setEditDraft((d) => ({ ...d, meaning: e.target.value }))}
                          placeholder="Significado em português"
                        />
                        <input
                          className="input"
                          value={editDraft.notes}
                          onChange={(e) => setEditDraft((d) => ({ ...d, notes: e.target.value }))}
                          placeholder="Observação (opcional)"
                        />
                        <div className="row-gap">
                          <button className="btn btn-primary btn-sm" onClick={saveEdit}>
                            <Check size={14} /> Salvar alterações
                          </button>
                          <button className="btn btn-soft btn-sm" onClick={() => setEditingId(null)}>
                            <X size={14} /> Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="row-between">
                          <div className="row-gap">
                            <strong style={{ fontSize: 15.5, color: 'var(--brand-ink)' }}>{c.term}</strong>
                            <span className="badge b-neutral">{c.deck}</span>
                            {c.suspended && <span className="badge b-neutral">Suspenso</span>}
                            {c.lapses >= 2 && <span className="badge b-exam">Difícil ({c.lapses})</span>}
                            {isCardMastered(c) && <span className="badge b-ok">Dominado ({c.scheduledDays}d)</span>}
                          </div>
                          <div className="row-gap">
                            <button className="btn btn-ghost btn-sm" onClick={() => sayEn(c.context || c.term)} title="Ouvir" aria-label={`Ouvir ${c.term}`}>
                              <Volume2 size={14} />
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => startEditing(c)} title="Editar cartão" aria-label={`Editar ${c.term}`}>
                              <Pencil size={14} />
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => onDeleteCard(c.id)} title="Excluir" aria-label={`Excluir ${c.term}`}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        {c.context && (
                          <p style={{ fontStyle: 'italic', margin: '5px 0', fontSize: 14 }}>
                            “{highlightTermInContext(c.context, c.term)}”
                          </p>
                        )}
                        <p style={{ color: 'var(--ink-soft)', fontSize: 14 }}>{c.meaning}</p>
                      </>
                    )}
                  </div>
                );
              })}
              {!browseList.length && <p style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 24 }}>Nenhum cartão encontrado.</p>}
            </div>
          </div>
        )}

        {/* SUBVIEW 4: NOVO CARTÃO */}
        {subView === 'add' && (
          <form onSubmit={handleAddSubmit} style={{ maxWidth: 620 }}>
            <div className="field">
              <label>Expressão ou palavra em inglês *</label>
              <input className="input" required value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Ex: pull off / stagger / however" />
            </div>
            <div className="field">
              <label>Frase de contexto (jogo, filme ou texto)</label>
              <input className="input" value={context} onChange={(e) => setContext(e.target.value)} placeholder="Ex: I can't believe we pulled that off!" />
            </div>
            <div className="field">
              <label>Significado em português *</label>
              <input className="input" required value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="Ex: Conseguir realizar algo difícil com sucesso" />
            </div>
            <div className="grid-even">
              <div className="field">
                <label>Baralho</label>
                <select className="select" value={deck} onChange={(e) => setDeck(e.target.value as DeckName)}>
                  {ALL_DECKS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Origem</label>
                <select className="select" value={source} onChange={(e) => setSource(e.target.value as SRSCard['source'])}>
                  <option value="Jogo">Jogo</option>
                  <option value="Legenda">Filme / Legenda</option>
                  <option value="Texto">Texto / Artigo</option>
                  <option value="Mineração">Mineração</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Observação (opcional)</label>
              <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex: Não confundir com..." />
            </div>
            <button className="btn btn-primary" type="submit">
              <Plus size={15} /> Criar cartão
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
