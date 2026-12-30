export type CardState = 0 | 1 | 2 | 3; // 0=New, 1=Learning, 2=Review, 3=Relearning
export type Rating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export type DeckName =
  | 'Diagnóstico & Armadilhas'
  | 'Jogos, RPG & Interfaces'
  | 'Filmes & Legendas EN'
  | 'Alta Frequência B1→C1'
  | 'Minhas Minerações';

export interface SRSCard {
  id: string;
  deck: DeckName;
  term: string;
  context: string;
  meaning: string;
  notes?: string;
  source: 'Diagnóstico' | 'Jogo' | 'Legenda' | 'Texto' | 'Mineração';
  // FSRS Scheduling State
  state: CardState;
  due: string; // ISO timestamp
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  lastReview: string | null;
  createdAt: string;
}

export interface ReviewRecord {
  cardId: string;
  rating: Rating;
  at: string; // ISO timestamp
  wasNew?: boolean;
}

export interface QuizQuestion {
  p: string;
  o: string[];
  a: number;
  e: string;
}

export interface WeekCurriculum {
  w: number;
  title: string;
  focus: string;
  tier: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  guide: string;
  trap: string;
  ex: {
    t: [string, string];
    g: [string, string];
    m: [string, string];
  };
  mission: string;
  q: QuizQuestion[];
}

export interface MonthMeta {
  m: number;
  name: string;
  short: string;
  semester: 1 | 2;
  phase: 1 | 2 | 3 | 4;
  level: string;
  exam: string; // YYYY-MM-DD
  goal: string;
}

export interface StudySession {
  id: string; // YYYY-MM-DD
  y: number;
  m: number;
  day: number;
  dow: number;
  dowName: string;
  week: number;
  phase: 1 | 2 | 3 | 4;
  level: string;
  monthName: string;
  isExam: boolean;
  kind: 'text' | 'gram' | 'game' | 'movie' | 'free' | 'exam';
  label: string;
}

export interface MonthEval {
  read?: string;
  game?: string;
  movie?: string;
  gram?: string;
  note?: string;
}

export interface DailyActivity {
  studyMin: number;
  immersionMin: number;
  reviews: number;
  wordsRead: number;
}

export interface PlacementResult {
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  score: number;
  total: number;
  at: string;
}

export interface AppState {
  version: number;
  updatedAt: string;
  pace: '60' | '25';
  theme: 'day' | 'night';
  autoSpeak: boolean;
  done: Record<string, boolean>;
  stepDone: Record<string, boolean>;
  notes: Record<string, string>;
  quiz: Record<string, number>;
  evals: Record<number, MonthEval>;
  cards: SRSCard[];
  reviewLogs: ReviewRecord[];
  activity: Record<string, DailyActivity>; // key = YYYY-MM-DD (real calendar day)
  bestWpm: number;
  bestReadingWpm?: number;
  wordsReadTotal: number;
  knownWords: string[];
  placement?: PlacementResult;
  savedTexts: { id: string; title: string; level: string; content: string; createdAt: string }[];
}

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'syncing' | 'error';

export type NavTab = 'today' | 'anki' | 'reader' | 'subtitles' | 'schedule' | 'progress';
