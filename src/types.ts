export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type CardState = 0 | 1 | 2 | 3; // 0=New, 1=Learning, 2=Review, 3=Relearning
export type Rating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export type DeckName =
  | 'Diagnóstico & Armadilhas'
  | 'Jogos, RPG & Interfaces'
  | 'Filmes & Legendas EN'
  | 'Alta Frequência B1→C1'
  | 'Tecnologia & Programação'
  | 'Multi-Sentidos & Phrasal Verbs'
  | 'Minhas Minerações';

export interface SRSCard {
  id: string;
  deck: DeckName;
  term: string;
  context: string;
  meaning: string;
  altMeanings?: string[];
  partOfSpeech?: string;
  notes?: string;
  tags?: string[];
  level?: CefrLevel;
  relatedExpressions?: string[];
  synonyms?: string[];
  antonyms?: string[];
  collocations?: string[];
  source: 'Diagnóstico' | 'Jogo' | 'Legenda' | 'Texto' | 'Mineração' | 'Tecnologia' | 'Aula';
  suspended?: boolean;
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
  updatedAt?: string;
  userEdited?: boolean;
  cardRev?: number; // revisão monotônica por cartão (garante que Desfazer sobreviva ao sync)
  lastLogId?: string | null; // ID do log da última revisão aplicada ao cartão
  lastUndoneLogId?: string | null;
  lastUndoneAt?: string | null;
}

export interface ReviewRecord {
  id?: string;
  cardId: string;
  rating: Rating;
  at: string; // ISO timestamp
  wasNew?: boolean;
  prevState?: CardState;
}

export interface QuizQuestion {
  p: string;
  o: string[];
  a: number;
  e: string;
}

// =============================================================================
// EXERCÍCIOS MODULARES & BANCO DE QUESTÕES
// =============================================================================
export type ExerciseType =
  | 'multiple_choice'
  | 'true_false'
  | 'word_match'
  | 'meaning_match'
  | 'sentence_cloze'
  | 'context_interpretation'
  | 'main_idea'
  | 'detail'
  | 'inference'
  | 'condition'
  | 'exception'
  | 'chronological_order'
  | 'dialogue'
  | 'instruction_analysis'
  | 'idiom_recognition'
  | 'menu_description'
  | 'paraphrase'
  | 'non_literal';

export type ErrorCause =
  | 'vocabulary'
  | 'grammar'
  | 'interpretation'
  | 'false_cognate'
  | 'condition_exception'
  | 'verb_tense'
  | 'literal_translation'
  | 'detail_attention'
  | 'idiom'
  | 'negation'
  | 'quantity'
  | 'pronoun_ref'
  | 'sarcasm'
  | 'inference'
  | 'phrasal_verb'
  | 'listening';

export interface ExerciseItem {
  id: string;
  level: CefrLevel;
  week?: number;
  skillId: string;
  topic: string;
  type: ExerciseType;
  prompt: string;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  wrongReasons?: string[];
  defaultErrorCause: ErrorCause;
  difficulty: 1 | 2 | 3 | 4 | 5;
  recommendedSec: number;
  sourceNote?: string;
}

export interface ExerciseAttempt {
  id: string;
  questionId: string;
  skillId: string;
  level: CefrLevel;
  sessionId?: string;
  pickedIndex: number;
  correct: boolean;
  firstAttempt: boolean;
  usedHint: boolean;
  usedTranslation: boolean;
  revealedBeforeAnswer?: boolean;
  responseSec: number;
  at: string;
}

export interface ErrorNotebookEntry {
  id: string;
  questionId: string;
  skillId: string;
  topic: string;
  level: CefrLevel;
  prompt: string;
  pickedText: string;
  correctText: string;
  probableCause: ErrorCause;
  causeManuallyEdited?: boolean;
  explanation: string;
  count: number;
  resolved: boolean;
  createdAt: string;
  lastSeenAt: string;
  lastReviewedAt?: string;
}

// =============================================================================
// ÁRVORE DE CONHECIMENTOS & DOMÍNIO
// =============================================================================
export type SkillStatus =
  | 'not_started'
  | 'introduced'
  | 'learning'
  | 'consolidating'
  | 'mastered'
  | 'needs_review'
  | 'insufficient_evidence';

export type RetentionStage = 'none' | 'immediate' | 'recognition' | 'retention' | 'transfer' | 'sustained';

export interface SkillNode {
  id: string;
  name: string;
  category: string;
  level: CefrLevel;
  week: number;
  prerequisites: string[];
  explanation: string;
  relatedContent: string[];
}

export interface SkillProgress {
  skillId: string;
  status: SkillStatus;
  attempts: number;
  correct: number;
  firstTryCorrect: number;
  distinctDays: number;
  unseenCorrect: number;
  accuracyPct: number;
  lastReviewedAt: string | null; // última tentativa válida (nunca atualizada por resposta revelada!)
  lastInteractionAt?: string | null; // qualquer interação, inclusive resposta revelada
  lastValidAttemptAt?: string | null; // última tentativa sem revelar gabarito
  lastIndependentCorrectAt?: string | null; // último acerto sem dica, sem tradução e sem revelar
  lastRetentionEvidenceAt?: string | null; // última evidência real de retenção/transferência
  nextRecommendedAt: string | null;
  retentionStage?: RetentionStage;
  retentionIntervalDays?: number;
  dueForRetentionCheck?: boolean;
}

// =============================================================================
// DICIONÁRIO PESSOAL UNIFICADO
// =============================================================================
export type LexiconStatus =
  | 'unknown'
  | 'encountered'
  | 'learning'
  | 'familiar'
  | 'consolidated'
  | 'needs_review'
  | 'ignored';

export interface LexiconSense {
  id: string;
  meaning: string;
  context?: string;
  partOfSpeech?: string;
  status: LexiconStatus;
  updatedAt: string;
}

export interface LexiconEntry {
  word: string; // normalizada
  display: string;
  status: LexiconStatus;
  meaning: string;
  senses?: string[];
  structuredSenses?: LexiconSense[];
  partOfSpeech?: string;
  phonetic?: string;
  exposures: number;
  examples: { en: string; pt?: string; source: string }[];
  family?: string[];
  firstSeenAt: string;
  updatedAt: string;
}

// =============================================================================
// IMERSÃO EXTERNA, HISTÓRICO DE LEITURA, LEGENDAS & MÍDIA
// =============================================================================
export type ImmersionCategory =
  | 'Jogo'
  | 'Filme'
  | 'Série'
  | 'Livro'
  | 'Artigo'
  | 'Canal'
  | 'Documentação';

export type ImmersionShelf = 'want' | 'consuming' | 'completed' | 'favorite' | 'dropped';

export interface ImmersionRecord {
  id: string;
  title: string;
  category: ImmersionCategory;
  level: CefrLevel;
  shelf: ImmersionShelf;
  progressText: string; // ex: "Ep 4/10", "Cap 3", "12h jogadas"
  minutesLogged: number;
  languageUsed: string; // ex: "EN", "EN + Legenda EN"
  subtitlesUsed: string;
  selfComprehension: 1 | 2 | 3 | 4 | 5;
  wordsFound: string[];
  notes: string;
  startedAt: string;
  completedAt?: string;
  updatedAt: string;
}

export interface ActiveTimeSegment {
  startedAt: string; // ISO timestamp
  endedAt: string; // ISO timestamp
}

export interface ReadingHistoryEntry {
  id: string;
  textId: string;
  title: string;
  level: string;
  wordCount: number;
  elapsedSec: number;
  activeSegments?: ActiveTimeSegment[];
  presentationWpm: number;
  comprehensionPct: number | null; // null se não havia quiz ou não respondeu
  verifiedWpm: number | null; // somente quando comprehensionPct >= 75
  lookupsCount: number;
  mode: 'intensive' | 'extensive' | 'no_translation' | 'focus';
  usedTranslationSupport?: boolean;
  at: string;
}

export interface SubtitleHistoryEntry {
  id: string;
  sceneId: string;
  title: string;
  level: string;
  passNumber: 1 | 2 | 3;
  presentationWpm: number;
  comprehensionPct: number | null;
  verifiedWpm: number | null;
  lookupsCount: number;
  elapsedSec?: number;
  startedAt?: string;
  activeSegments?: ActiveTimeSegment[];
  usedTranslationSupport?: boolean; // sticky: true se PT foi exibido/espiado em qualquer momento da rodada
  at: string;
}

export type AudioPlaybackState = 'not_started' | 'started' | 'partial' | 'completed' | 'failed';
export type ListeningEvidenceClassification =
  | 'independent'
  | 'assisted'
  | 'no_audio'
  | 'partial_audio'
  | 'audio_failed'
  | 'repeat';

export interface ListeningHistoryEntry {
  id: string;
  activityId: string;
  title: string;
  level: CefrLevel;
  passNumber: 1 | 2 | 3;
  elapsedSec: number;
  activeSegments?: ActiveTimeSegment[];
  comprehensionPct: number | null;
  independentListening: boolean; // true APENAS se áudio foi concluído, sem transcrição, sem tradução e não for repetição
  usedTranscript: boolean;
  usedTranslation: boolean;
  audioState?: AudioPlaybackState;
  audioProgressPct?: number;
  audioPlayedSec?: number;
  isRepeat?: boolean;
  evidenceClassification?: ListeningEvidenceClassification;
  lookupsCount: number;
  audioSource: 'synthetic' | 'local_file';
  at: string;
}

export interface ArchivedDailyEffort {
  timedMin: number;
  manualMin: number;
  independentMin: number;
  immersionMin: number;
  plannedMin: number;
  studyMin: number;
  timedSec?: number;
  manualSec?: number;
  independentSec?: number;
  immersionSec?: number;
  studySec?: number;
}

export interface ArchivedSkillSummary {
  attempts: number;
  validAttempts: number;
  correct: number;
  firstTryCorrect?: number;
  unseenCorrect: number;
  lastValidAt?: string;
  lastInteractionAt?: string;
  lastIndependentCorrectAt?: string;
  firstRetentionEvidenceAt?: string;
  lastRetentionEvidenceAt?: string;
  distinctValidDays?: string[];
  distinctPassDays?: string[];
  unseenCorrectQuestionIds?: string[];
  lastQuestionDayById?: Record<string, string>;
  recentValidAttempts?: ExerciseAttempt[];
}

export interface ArchivedRecordDelta {
  bucket: 'activityEvents' | 'exerciseAttempts' | 'reviewLogs' | 'readingHistory' | 'subtitleHistory' | 'listeningHistory' | 'quickInbox' | 'savedTexts';
  record: Record<string, unknown>;
}

export interface HistoricalRollup {
  archivedEvents: number;
  archivedStudyMin: number;
  archivedImmersionMin: number;
  archivedAttempts: number;
  archivedAttemptsCorrect: number;
  archivedReviews: number;
  archivedReviewsPass: number;
  archivedReadings: number;
  archivedWordsRead: number;
  archivedSubtitles: number;
  archivedListening: number;
  archivedRecordIds?: Record<string, true>; // `${bucket}::${recordId}` confirmados no IndexedDB (idempotência e merge!)
  archivedRecordDeltas?: Record<string, ArchivedRecordDelta>; // dados compactos para mesclar arquivos concorrentes sem perder deltas
  archivedDailyByDate?: Record<string, ArchivedDailyEffort>; // totais preservados por data sem dupla contagem
  archivedBySkill?: Record<string, ArchivedSkillSummary>; // totais preservados por competência
  lastArchivedAt?: string;
}

// =============================================================================
// SESSÕES, CRONÔMETRO GLOBAL, AVALIAÇÕES & CONFIGURAÇÕES
// =============================================================================
export interface WeekCurriculum {
  w: number;
  title: string;
  focus: string;
  tier: CefrLevel;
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

export type DailyStageRole =
  | 'Calibragem'
  | 'Introdução'
  | 'Reconhecimento'
  | 'Aplicação contextual'
  | 'Compreensão prática'
  | 'Transferência inédita'
  | 'Consolidação'
  | 'Avaliação Mensal';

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
  dailyStageRole?: DailyStageRole;
  dailyObjective?: string;
  primarySkillId?: string;
  completionCriteria?: string;
}

export type SessionStageId = 'vocab' | 'lesson' | 'exercises' | 'comprehension' | 'review';

export interface SessionRecord {
  sessionId: string;
  completedAt: string;
  plannedMin: number;
  actualMin: number;
  timedMin?: number;
  manualMin?: number;
  completionMode?: 'timed' | 'manual' | 'check_only';
  pace: '60' | '25';
  creditedDay: string; // YYYY-MM-DD (America/Sao_Paulo)
}

export type StudyEventKind =
  | 'timed_stage'
  | 'manual_session'
  | 'immersion'
  | 'independent_reading'
  | 'independent_subtitle'
  | 'independent_listening'
  | 'anki_review'
  | 'exercise_block';

export interface StudyActivityEvent {
  id: string;
  kind: StudyEventKind;
  date: string; // YYYY-MM-DD (America/Sao_Paulo)
  startedAt: string; // ISO timestamp
  endedAt: string; // ISO timestamp
  durationSec: number;
  durationMin: number;
  plannedMin?: number;
  sessionId?: string;
  stageId?: SessionStageId;
  contentId?: string;
  label?: string;
  source: 'timer' | 'manual' | 'reader' | 'subtitle' | 'listening' | 'immersion' | 'anki' | 'exercise';
  version: number;
  deleted?: boolean;
  updatedAt: string;
}

export interface GlobalTimerState {
  sessionId: string;
  stageId: SessionStageId;
  label: string;
  durationSec: number;
  accumulatedSec: number;
  startedAt: string | null; // ISO timestamp quando rodando
  segmentStartedAt?: string | null; // início do segmento contínuo atual para registrar intervalo sem sobreposição
}

export interface MonthEval {
  read?: string;
  game?: string;
  movie?: string;
  gram?: string;
  note?: string;
}

export type AssessmentEvidenceStatus = 'sufficient' | 'insufficient' | 'irregular';

export interface StructuredAssessmentResult {
  id: string;
  kind: 'diagnostic' | 'monthly' | 'quarterly' | 'final';
  periodKey: string; // ex: "diag-2027-01-01", "month-1", "q-1", "final-2027"
  form?: 'A' | 'B';
  score: number;
  total: number;
  answeredCount?: number;
  pct: number;
  estimatedLevel: CefrLevel | null; // null quando evidência insuficiente
  demonstratedLevel?: CefrLevel | null;
  consolidatingLevel?: CefrLevel | null;
  recommendedNextLevel?: CefrLevel;
  evidenceStatus?: AssessmentEvidenceStatus;
  isRetest?: boolean;
  limitationNote?: string;
  byCategory: Record<string, { correct: number; total: number }>;
  weakSkills: string[];
  strongSkills: string[];
  suggestedWeek: number;
  at: string;
}

export interface DailyActivity {
  studyMin: number;
  timedMin?: number;
  manualMin?: number;
  independentMin?: number;
  plannedMin?: number;
  immersionMin: number;
  reviews: number;
  wordsRead: number;
  exercisesDone?: number;
}

export interface PlacementResult {
  level: CefrLevel; // alias compatível de demonstratedLevel
  demonstratedLevel?: CefrLevel;
  consolidatingLevel?: CefrLevel;
  recommendedNextLevel?: CefrLevel;
  score: number;
  total: number;
  byCategory?: Record<string, { correct: number; total: number }>;
  weakAreas?: string[];
  strongAreas?: string[];
  suggestedWeek?: number;
  at: string;
}

export type InterfaceLanguageLevel = 'pt_full' | 'pt_reduced' | 'en_prompts' | 'en_mostly';
export type RecFeedbackRating = 'too_easy' | 'adequate' | 'too_hard' | 'uninteresting' | 'useful';

export interface UserSettings {
  fontScale: number; // 15..22
  audioVoiceName: string; // '' = auto
  audioRate: number; // 0.75..1.25
  standardDurations: Record<SessionStageId, number>; // soma 60
  expressDurations: Record<SessionStageId, number>; // soma 25
  dailyNewCardLimit: number; // padrão 10
  vocabGoal: number; // padrão 1500
  restDays: number[]; // [0] = domingo
  interfaceLang: InterfaceLanguageLevel;
  translationSupport: 'full' | 'blur' | 'minimal';
  difficultyBias: -1 | 0 | 1; // -1 mais leve, 0 adaptativo, +1 mais desafiador
  notificationsEnabled: boolean;
  masteryThresholds: {
    reviewBelow: number; // 60
    masteryFrom: number; // 85
    minDistinctDays: number; // 2
    minUnseenAttempts: number; // 3
  };
}

export interface QuickInboxItem {
  id: string;
  text: string;
  context?: string;
  meaning?: string;
  source?: string;
  category?: 'Palavra' | 'Expressão' | 'Fala' | 'Jogo' | 'Documentação' | 'Parágrafo';
  createdAt: string;
  updatedAt?: string;
  processed?: boolean;
}

export interface PausePeriod {
  id: string;
  startDate: string;
  endDate: string;
  label: string;
}

export interface AutonomyChallengeRecord {
  id: string;
  challengeId: string;
  month: number;
  perceivedDifficulty: 1 | 2 | 3 | 4 | 5;
  lookupsCount: number;
  supportUsed: 'none' | 'en_only' | 'pt_blur' | 'pt_full';
  durationMin: number;
  objectiveScorePct: number | null;
  selfAssessmentPct: number;
  passed: boolean;
  notes?: string;
  at: string;
}

export interface AppState {
  version: number;
  rev?: number;
  updatedAt: string;
  cardsInitialized?: boolean;
  pace: '60' | '25';
  theme: 'day' | 'night';
  autoSpeak: boolean;
  done: Record<string, boolean>;
  sessionDoneTombstones?: Record<string, string>;
  sessionRecords: Record<string, SessionRecord>;
  stepDone: Record<string, boolean>;
  stepDoneUpdatedAt?: Record<string, string>;
  notes: Record<string, string>;
  notesUpdatedAt?: Record<string, string>;
  quiz: Record<string, number>;
  quizUpdatedAt?: Record<string, string>;
  quizTombstones?: Record<string, string>;
  evals: Record<number, MonthEval>;
  cards: SRSCard[];
  deletedCardIds: string[];
  deletedLexiconWords?: string[];
  deletedImmersionIds?: string[];
  deletedReviewLogIds?: string[];
  deletedPauseIds?: string[];
  deletedQuickInboxIds?: string[];
  deletedSavedTextIds?: string[];
  sessionTrackedSec?: Record<string, number>;
  activityEvents?: StudyActivityEvent[];
  reviewLogs: ReviewRecord[];
  activity: Record<string, DailyActivity>; // key = YYYY-MM-DD (America/Sao_Paulo)
  bestWpm: number;
  bestReadingWpm?: number;
  wordsReadTotal: number;
  knownWords: string[]; // legado preservado + sincronizado com lexicon
  lexicon: Record<string, LexiconEntry>;
  placement?: PlacementResult;
  placementHistory: PlacementResult[];
  assessments: StructuredAssessmentResult[];
  exerciseAttempts: ExerciseAttempt[];
  errorNotebook: Record<string, ErrorNotebookEntry>;
  readingHistory: ReadingHistoryEntry[];
  subtitleHistory: SubtitleHistoryEntry[];
  listeningHistory?: ListeningHistoryEntry[];
  historicalRollup?: HistoricalRollup;
  readingBookmarks: Record<string, { scrollPct: number; paragraphIndex?: number; favorite: boolean; completed: boolean; updatedAt: string }>;
  immersionLog: ImmersionRecord[];
  mediaPositions: Record<string, { timeSec: number; delaySec: number; ptDelaySec?: number; bookmarks: { timeSec: number; label: string }[]; updatedAt: string }>;
  recommendationFeedback: Record<string, { rating: RecFeedbackRating; at: string }>;
  quickInbox?: QuickInboxItem[];
  autonomyChallenges?: AutonomyChallengeRecord[];
  storyProgress?: Record<string, { completed: boolean; choiceId?: string; paragraphIndex?: number; completedAt: string }>;
  pausePeriods?: PausePeriod[];
  activeTimer: GlobalTimerState | null;
  settings: UserSettings;
  savedTexts: { id: string; title: string; level: string; content: string; createdAt: string }[];
  onboardingCompleted?: boolean;
}

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'syncing' | 'offline' | 'error';

export type NavTab = 'today' | 'learn' | 'practice' | 'vocab' | 'immersion' | 'progress';
