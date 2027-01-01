import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  BookOpen,
  Dumbbell,
  Layers,
  Film,
  TrendingUp,
  Moon,
  Sun,
  Search,
  Settings,
  Pause,
  Play,
  WifiOff,
  Clock,
  X,
  AlertTriangle,
  Calendar,
  PlusCircle
} from 'lucide-react';
import type { CefrLevel, NavTab } from './types';
import { SESSIONS, SESSION_BY_ID, WEEKS } from './data/curriculum';
import { SKILL_TREE } from './data/skills';
import { evaluateAllSkills } from './lib/adaptive';
import { isCardDue } from './lib/fsrs';
import { getUiCopy } from './lib/i18n';
import { analyzeScheduleForToday, saoPauloTodayISO } from './lib/timezone';
import { formatClock, playGentleChime } from './lib/utils';
import { getTimerElapsedSec, useLexisStore } from './store/useLexisStore';
import { TodayCockpit } from './components/TodayCockpit';
import type { LearnSubView } from './components/LearnHub';
import type { AssessmentMode, PracticeSubView } from './components/PracticeHub';
import type { VocabSubView } from './components/VocabHub';
import type { ImmersionSubView } from './components/ImmersionHub';
import type { SearchJumpTarget } from './components/GlobalSearchModal';

// Carregamento sob demanda dos módulos pesados (code-splitting)
const LearnHub = lazy(() => import('./components/LearnHub').then((m) => ({ default: m.LearnHub })));
const PracticeHub = lazy(() => import('./components/PracticeHub').then((m) => ({ default: m.PracticeHub })));
const VocabHub = lazy(() => import('./components/VocabHub').then((m) => ({ default: m.VocabHub })));
const ImmersionHub = lazy(() => import('./components/ImmersionHub').then((m) => ({ default: m.ImmersionHub })));
const ProgressModule = lazy(() => import('./components/ProgressModule').then((m) => ({ default: m.ProgressModule })));
const GlobalSearchModal = lazy(() =>
  import('./components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));
const QuickCaptureModal = lazy(() =>
  import('./components/QuickCaptureModal').then((m) => ({ default: m.QuickCaptureModal }))
);

interface DeepLinkState {
  tick: number;
  learnSub: LearnSubView;
  learnWeek?: number;
  learnSkillId?: string;
  learnDecoderSentence?: string;
  practiceSub: PracticeSubView;
  practiceSkill?: string;
  practiceWeek?: number;
  practiceAsmtMode?: AssessmentMode;
  practiceAsmtPeriod?: number;
  vocabSub: VocabSubView;
  vocabSearch?: string;
  immersionSub: ImmersionSubView;
  immersionGuideLevel?: CefrLevel;
  immersionTextId?: string;
  immersionSceneId?: string;
  immersionChapterId?: string;
}

export function App() {
  const store = useLexisStore();
  const { state, syncFromCloud } = store;

  // Observa mudança real de dia em America/Sao_Paulo (virada da meia-noite, retorno à aba ou reconexão)
  const [liveTodayIso, setLiveTodayIso] = useState<string>(() => saoPauloTodayISO());
  const [dayChangedBanner, setDayChangedBanner] = useState<string | null>(null);
  const initialTodayRef = useRef(liveTodayIso);

  useEffect(() => {
    const checkDayRollover = () => {
      const nowIso = saoPauloTodayISO();
      if (nowIso !== liveTodayIso) {
        setLiveTodayIso(nowIso);
        if (nowIso !== initialTodayRef.current) {
          setDayChangedBanner(nowIso);
        }
      }
    };
    const intervalId = window.setInterval(checkDayRollover, 60_000);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        checkDayRollover();
        void syncFromCloud(true);
      }
    };
    const onFocus = () => checkDayRollover();
    const onOnline = () => checkDayRollover();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
    };
  }, [liveTodayIso, syncFromCloud]);

  const sched = useMemo(
    () =>
      analyzeScheduleForToday(
        SESSIONS,
        state.done,
        state.settings.restDays,
        new Date(`${liveTodayIso}T12:00:00-03:00`),
        state.pausePeriods || []
      ),
    [state.done, state.settings.restDays, state.pausePeriods, liveTodayIso]
  );

  const [tab, setTab] = useState<NavTab>('today');
  const [selectedSessionId, setSelectedSessionId] = useState<string>(sched.recommendedSession.id);
  const [selectedMonth, setSelectedMonth] = useState<number>(sched.recommendedSession.m);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);

  const [deepLink, setDeepLink] = useState<DeepLinkState>({
    tick: 0,
    learnSub: 'lessons',
    practiceSub: 'exercises',
    vocabSub: 'anki',
    immersionSub: 'reader'
  });

  // Atualiza automaticamente para sessão recomendada ao receber dados sincronizados na abertura
  const userPickedSessionRef = useRef(false);
  useEffect(() => {
    if (!userPickedSessionRef.current && selectedSessionId !== sched.recommendedSession.id) {
      setSelectedSessionId(sched.recommendedSession.id);
      setSelectedMonth(sched.recommendedSession.m);
    }
  }, [sched.recommendedSession.id, sched.recommendedSession.m, selectedSessionId]);

  // Atalhos globais: Ctrl+K (Busca) e Ctrl+Shift+C (Captura Rápida)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setCaptureOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Ticker global + alerta sonoro/notificação local e pausa automática ao zerar (funciona em qualquer aba!)
  const [timerNow, setTimerNow] = useState(() => Date.now());
  const chimeFiredForRef = useRef<string | null>(null);
  useEffect(() => {
    if (!state.activeTimer?.startedAt) return;
    setTimerNow(Date.now());
    const id = window.setInterval(() => setTimerNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.activeTimer?.startedAt]);

  useEffect(() => {
    const t = state.activeTimer;
    if (!t || !t.startedAt) return;
    const elapsed = getTimerElapsedSec(t, timerNow);
    const remaining = t.durationSec - elapsed;
    const key = `${t.sessionId}:${t.stageId}:${t.startedAt}`;
    if (remaining <= 0 && chimeFiredForRef.current !== key) {
      chimeFiredForRef.current = key;
      playGentleChime();
      store.pauseGlobalTimer();
      store.notify(`Etapa concluída: ${t.label}.`);
      if (
        state.settings.notificationsEnabled &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('Inglês 2027 — Etapa concluída', {
            body: `${t.label} finalizada. Pronto para avançar no estudo guiado.`
          });
        } catch {
          // ignore
        }
      }
    }
  }, [state.activeTimer, state.settings.notificationsEnabled, store, timerNow]);

  // Trava scroll da página enquanto modais estão abertos (restaura limpo quando nenhum modal estiver montado)
  useEffect(() => {
    if (!searchOpen && !settingsOpen && !captureOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      if (document.querySelectorAll('.modal-backdrop').length <= 1) {
        document.body.style.overflow = '';
      }
    };
  }, [searchOpen, settingsOpen, captureOpen]);

  const currentSession = SESSION_BY_ID[selectedSessionId] || SESSIONS[0];
  const currentLevel: CefrLevel = WEEKS[currentSession.week]?.tier || 'A1';

  const skillProgress = useMemo(
    () => evaluateAllSkills(
      SKILL_TREE,
      state.exerciseAttempts || [],
      state.settings.masteryThresholds,
      new Date(),
      state.historicalRollup?.archivedBySkill
    ),
    [state.exerciseAttempts, state.settings.masteryThresholds, state.historicalRollup?.archivedBySkill]
  );

  const dueCards = useMemo(
    () => state.cards.filter((c) => !c.suspended && c.state !== 0 && isCardDue(c)).length,
    [state.cards]
  );
  const openErrors = useMemo(
    () => Object.values(state.errorNotebook || {}).filter((e) => !e.resolved).length,
    [state.errorNotebook]
  );

  const goTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  // Limpa todos os filtros transitórios de deep-link ao navegar diretamente pelas abas principais
  const handleSelectMainTab = (nextTab: NavTab) => {
    setDeepLink((d) => {
      const hasTransient =
        Boolean(d.vocabSearch) ||
        Boolean(d.practiceSkill) ||
        d.practiceWeek !== undefined ||
        Boolean(d.practiceAsmtMode) ||
        d.practiceAsmtPeriod !== undefined ||
        d.learnWeek !== undefined ||
        Boolean(d.learnSkillId) ||
        Boolean(d.learnDecoderSentence) ||
        Boolean(d.immersionTextId) ||
        Boolean(d.immersionSceneId) ||
        Boolean(d.immersionChapterId) ||
        Boolean(d.immersionGuideLevel);
      if (!hasTransient) return d;
      return {
        ...d,
        tick: d.tick + 1,
        vocabSearch: undefined,
        practiceSkill: undefined,
        practiceWeek: undefined,
        practiceAsmtMode: undefined,
        practiceAsmtPeriod: undefined,
        learnWeek: undefined,
        learnSkillId: undefined,
        learnDecoderSentence: undefined,
        immersionTextId: undefined,
        immersionSceneId: undefined,
        immersionChapterId: undefined,
        immersionGuideLevel: undefined
      };
    });
    setTab(nextTab);
    goTop();
  };

  const openSession = (id: string) => {
    userPickedSessionRef.current = true;
    setSelectedSessionId(id);
    const s = SESSION_BY_ID[id];
    if (s) setSelectedMonth(s.m);
    setTab('today');
    goTop();
  };

  const openWeekSession = (weekNum: number) => {
    const target = SESSIONS.find((s) => s.week === weekNum) || SESSIONS[0];
    openSession(target.id);
  };

  const openDeepLesson = (weekNum: number) => {
    setDeepLink((d) => ({ ...d, tick: d.tick + 1, learnSub: 'lessons', learnWeek: weekNum }));
    setTab('learn');
    goTop();
  };

  const openSchedule = () => {
    setDeepLink((d) => ({ ...d, tick: d.tick + 1, learnSub: 'schedule' }));
    setTab('learn');
    goTop();
  };

  const openSkillPractice = (skillId: string) => {
    setDeepLink((d) => ({
      ...d,
      tick: d.tick + 1,
      practiceSub: 'exercises',
      practiceSkill: skillId,
      practiceWeek: undefined
    }));
    setTab('practice');
    goTop();
  };

  const openWeekPractice = (weekNum: number) => {
    setDeepLink((d) => ({
      ...d,
      tick: d.tick + 1,
      practiceSub: 'exercises',
      practiceSkill: undefined,
      practiceWeek: weekNum
    }));
    setTab('practice');
    goTop();
  };

  const openErrorNotebook = () => {
    setDeepLink((d) => ({ ...d, tick: d.tick + 1, practiceSub: 'errors' }));
    setTab('practice');
    goTop();
  };

  const openGameLab = () => {
    setDeepLink((d) => ({ ...d, tick: d.tick + 1, practiceSub: 'gamelab' }));
    setTab('practice');
    goTop();
  };

  const openDiagnostic = () => {
    setDeepLink((d) => ({
      ...d,
      tick: d.tick + 1,
      practiceSub: 'assessments',
      practiceAsmtMode: 'diag30',
      practiceAsmtPeriod: 1
    }));
    setTab('practice');
    goTop();
  };

  const openMonthlyAssessment = (monthNum: number) => {
    setDeepLink((d) => ({
      ...d,
      tick: d.tick + 1,
      practiceSub: 'assessments',
      practiceAsmtMode: 'monthly',
      practiceAsmtPeriod: monthNum
    }));
    setTab('practice');
    goTop();
  };

  const openReaderText = (textId: string) => {
    setDeepLink((d) => ({ ...d, tick: d.tick + 1, immersionSub: 'reader', immersionTextId: textId }));
    setTab('immersion');
    goTop();
  };

  const openSubtitles = (sceneId?: string) => {
    setDeepLink((d) => ({ ...d, tick: d.tick + 1, immersionSub: 'subtitles', immersionSceneId: sceneId }));
    setTab('immersion');
    goTop();
  };

  const openImmersionGuide = (level: CefrLevel) => {
    setDeepLink((d) => ({ ...d, tick: d.tick + 1, immersionSub: 'library', immersionGuideLevel: level }));
    setTab('immersion');
    goTop();
  };

  const openInDecoder = (sentence: string) => {
    setDeepLink((d) => ({
      ...d,
      tick: d.tick + 1,
      learnSub: 'decoder',
      learnDecoderSentence: sentence
    }));
    setTab('learn');
    goTop();
  };

  const pendingInboxCount = useMemo(
    () => (state.quickInbox || []).filter((i) => !i.processed).length,
    [state.quickInbox]
  );

  const handleGlobalJump = (target: SearchJumpTarget) => {
    switch (target.kind) {
      case 'lesson':
        openDeepLesson(target.week);
        break;
      case 'skill':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, learnSub: 'tree', learnSkillId: target.skillId }));
        setTab('learn');
        goTop();
        break;
      case 'grammar':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, learnSub: 'grammar' }));
        setTab('learn');
        goTop();
        break;
      case 'decoder':
        openInDecoder(target.sentence);
        break;
      case 'tech':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, learnSub: 'tech' }));
        setTab('learn');
        goTop();
        break;
      case 'gamelab':
        openGameLab();
        break;
      case 'notranslation':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, practiceSub: 'notranslation' }));
        setTab('practice');
        goTop();
        break;
      case 'listening':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, immersionSub: 'listening' }));
        setTab('immersion');
        goTop();
        break;
      case 'story':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, immersionSub: 'story', immersionChapterId: target.chapterId }));
        setTab('immersion');
        goTop();
        break;
      case 'reading':
        openReaderText(target.textId);
        break;
      case 'subtitle':
        openSubtitles(target.sceneId);
        break;
      case 'vocab_anki':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, vocabSub: 'anki', vocabSearch: target.query }));
        setTab('vocab');
        goTop();
        break;
      case 'vocab_dict':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, vocabSub: 'dictionary', vocabSearch: target.query }));
        setTab('vocab');
        goTop();
        break;
      case 'vocab_explorer':
        setDeepLink((d) => ({ ...d, tick: d.tick + 1, vocabSub: 'explorer', vocabSearch: target.query }));
        setTab('vocab');
        goTop();
        break;
      case 'exercise_skill':
        openSkillPractice(target.skillId);
        break;
      case 'immersion_lib':
        openImmersionGuide(currentLevel);
        break;
      case 'session':
        openSession(target.sessionId);
        break;
    }
  };

  // Progressão opcional de idioma da interface (Seção 30 / 6.9)
  const uiCopy = useMemo(() => getUiCopy(state.settings.interfaceLang), [state.settings.interfaceLang]);
  const navLabels = uiCopy.nav;

  const navItems: { id: NavTab; label: string; short: string; icon: typeof Compass; pill?: string; hot?: boolean }[] = [
    { id: 'today', ...navLabels.today, icon: Compass },
    { id: 'learn', ...navLabels.learn, icon: BookOpen },
    { id: 'practice', ...navLabels.practice, icon: Dumbbell, pill: openErrors > 0 ? String(openErrors) : undefined, hot: openErrors > 0 },
    { id: 'vocab', ...navLabels.vocab, icon: Layers, pill: dueCards > 0 ? String(dueCards) : undefined, hot: dueCards > 0 },
    { id: 'immersion', ...navLabels.immersion, icon: Film },
    { id: 'progress', ...navLabels.progress, icon: TrendingUp }
  ];

  const syncTooltip =
    store.syncStatus === 'synced' ? 'Nuvem' :
    store.syncStatus === 'syncing' || store.syncStatus === 'connecting' ? 'Sincr…' :
    store.syncStatus === 'offline' ? 'Offline' :
    store.syncStatus === 'error' ? 'Tentar' :
    'Local';

  const activeTimer = state.activeTimer;
  const globalTimerRemaining = activeTimer
    ? Math.max(0, activeTimer.durationSec - getTimerElapsedSec(activeTimer, timerNow))
    : 0;

  return (
    <div className="studio-shell">
      {/* BARRA SUPERIOR LIMPA + CRONÔMETRO GLOBAL + BUSCA + CONFIG */}
      <header className="studio-nav">
        <div className="studio-nav-inner">
          <button className="studio-brand" onClick={() => handleSelectMainTab('today')}>
            <span className="brand-mark">EN</span>
            <span>
              <span className="brand-name">Inglês 2027</span>
              <span className="brand-year" style={{ whiteSpace: 'nowrap' }}>A1 → C1</span>
            </span>
          </button>

          <nav className="nav-pills" aria-label="Navegação principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-pill-btn ${tab === item.id ? 'active' : ''}`}
                  onClick={() => handleSelectMainTab(item.id)}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                  {item.pill && <span className={`nav-dot-count ${item.hot ? 'hot' : ''}`}>{item.pill}</span>}
                </button>
              );
            })}
          </nav>

          <div className="nav-utils">
            {activeTimer && (
              <div className="global-timer-pill" title={`Cronômetro ativo: ${activeTimer.label}`}>
                <Clock size={12} />
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 11.5 }}>
                  {formatClock(globalTimerRemaining)}
                </span>
                <button
                  className="global-timer-btn"
                  onClick={activeTimer.startedAt ? store.pauseGlobalTimer : store.resumeGlobalTimer}
                  aria-label={activeTimer.startedAt ? 'Pausar cronômetro' : 'Retomar cronômetro'}
                >
                  {activeTimer.startedAt ? <Pause size={11} /> : <Play size={11} />}
                </button>
                {!activeTimer.startedAt && (
                  <button
                    className="global-timer-close"
                    onClick={store.resetGlobalTimer}
                    aria-label="Fechar cronômetro"
                    title="Fechar cronômetro"
                  >
                    <X size={11} />
                  </button>
                )}
              </div>
            )}

            <button
              className="cmd-search-btn"
              onClick={() => setCaptureOpen(true)}
              title="Captura rápida de vocabulário ou OCR local (Ctrl+Shift+C)"
              aria-label="Capturar vocabulário ou trecho"
            >
              <PlusCircle size={14} />
              <span className="cmd-label capture-label">Capturar</span>
              {pendingInboxCount > 0 && <span className="nav-dot-count hot">{pendingInboxCount}</span>}
            </button>

            <button
              className="cmd-search-btn"
              onClick={() => setSearchOpen(true)}
              title="Busca global (Ctrl+K)"
              aria-label="Busca global"
            >
              <Search size={14} />
              <span className="cmd-label">{uiCopy.searchLabel}</span>
              <kbd className="cmd-kbd">Ctrl K</kbd>
            </button>

            <button
              className="sync-pill"
              onClick={() => store.syncFromCloud(false)}
              title={`Sincronização multi-dispositivo: ${syncTooltip} (clique para reconciliar agora)`}
              aria-label={`Sincronização: ${syncTooltip}`}
            >
              <span className={`sync-dot ${store.syncStatus}`} />
              <span className="sync-label">{syncTooltip}</span>
            </button>

            <button
              className="icon-btn"
              onClick={() => setSettingsOpen(true)}
              title="Configurações, backups e exportação"
              aria-label="Configurações"
            >
              <Settings size={16} />
            </button>

            <button
              className="icon-btn"
              onClick={store.toggleTheme}
              title="Alternar tema claro/escuro"
              aria-label="Alternar tema"
            >
              {state.theme === 'night' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* INDICADOR DE MODO OFFLINE */}
      {!store.isOnline && (
        <div className="offline-banner" role="status">
          <WifiOff size={14} />
          <span>Modo offline ativo — aulas, Anki, exercícios, leituras e alterações ficam salvos localmente e sincronizam ao reconectar.</span>
        </div>
      )}

      {/* BANNER DE ERRO REAL DE ARMAZENAMENTO LOCAL (SEÇÃO 7.8 — NUNCA SILENCIOSO) */}
      {store.storageError && (
        <div className="offline-banner" role="alert" style={{ background: 'var(--err-soft)', borderColor: 'var(--err)', color: 'var(--ink)' }}>
          <AlertTriangle size={14} color="var(--err)" />
          <span>{store.storageError}</span>
          <div className="row-gap" style={{ marginLeft: 'auto' }}>
            <button className="btn btn-soft btn-sm" onClick={() => setSettingsOpen(true)}>
              Abrir Backups / Limpar Cache
            </button>
            <button className="btn btn-ghost btn-sm" onClick={store.dismissStorageError}>
              Fechar aviso
            </button>
          </div>
        </div>
      )}

      {/* BANNER DE RECUPERAÇÃO DE ESTADO LOCAL CORROMPIDO (SEÇÃO 6.3) */}
      {store.corruptedBackupAvailable && (
        <div className="offline-banner" role="alert" style={{ background: 'var(--err-soft)', borderColor: 'var(--err)', color: 'var(--ink)' }}>
          <AlertTriangle size={14} color="var(--err)" />
          <span>Detectamos dados locais corrompidos na abertura. Preservamos uma cópia recuperável antes de iniciar um estado limpo.</span>
          <div className="row-gap" style={{ marginLeft: 'auto' }}>
            <button className="btn btn-soft btn-sm" onClick={store.downloadCorruptedBackup}>
              Baixar cópia anterior
            </button>
            <button className="btn btn-ghost btn-sm" onClick={store.dismissCorruptedWarning}>
              Dispensar
            </button>
          </div>
        </div>
      )}

      {/* BANNER DE VIRADA DE DIA EM AMERICA/SAO_PAULO (SEÇÃO 6.10) */}
      {dayChangedBanner && (
        <div className="offline-banner" role="status" style={{ background: 'var(--brand-soft)', borderColor: 'var(--brand)', color: 'var(--ink)' }}>
          <Calendar size={14} color="var(--brand)" />
          <span>
            Um novo dia começou em São Paulo ({dayChangedBanner}). Você pode continuar sua sessão atual ou atualizar para a sessão recomendada de hoje.
          </span>
          <div className="row-gap" style={{ marginLeft: 'auto' }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                userPickedSessionRef.current = false;
                setSelectedSessionId(sched.recommendedSession.id);
                setSelectedMonth(sched.recommendedSession.m);
                initialTodayRef.current = dayChangedBanner;
                setDayChangedBanner(null);
                setTab('today');
              }}
            >
              Ir para sessão de hoje
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                initialTodayRef.current = dayChangedBanner;
                setDayChangedBanner(null);
              }}
            >
              Continuar aqui
            </button>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL (6 ÁREAS INTEGRADAS COM CODE SPLITTING) */}
      <main className="studio-main">
        {tab === 'today' && (
          <TodayCockpit
            state={state}
            liveTodayIso={liveTodayIso}
            selectedSessionId={selectedSessionId}
            skillProgress={skillProgress}
            onSelectSession={(id) => {
              userPickedSessionRef.current = true;
              setSelectedSessionId(id);
              const s = SESSION_BY_ID[id];
              if (s) setSelectedMonth(s.m);
            }}
            onSetPace={store.setPace}
            onToggleStep={(sid, key) => store.toggleStepDone(sid, key)}
            onSetStepValue={store.setStepDoneValue}
            onToggleDone={store.toggleSessionDone}
            onSaveNote={store.saveSessionNote}
            onLogImmersion={store.logImmersion}
            onAnswerQuiz={store.answerQuiz}
            onResetQuizKeys={store.resetQuizKeys}
            onRecordAttempt={store.recordExerciseAttempt}
            onAddCard={store.addCard}
            onStartGlobalTimer={store.startGlobalTimer}
            onPauseGlobalTimer={store.pauseGlobalTimer}
            onResumeGlobalTimer={store.resumeGlobalTimer}
            onResetGlobalTimer={store.resetGlobalTimer}
            onRecFeedback={store.setRecommendationFeedback}
            onCompleteOnboarding={store.completeOnboarding}
            onNavigate={setTab}
            onOpenDeepLesson={openDeepLesson}
            onOpenReaderText={openReaderText}
            onOpenSubtitles={openSubtitles}
            onOpenGameLab={openGameLab}
            onOpenDiagnostic={openDiagnostic}
            onOpenMonthlyAssessment={openMonthlyAssessment}
            onOpenSkillPractice={openSkillPractice}
            onOpenErrorNotebook={openErrorNotebook}
            onOpenSchedule={openSchedule}
            onOpenGuide={openImmersionGuide}
          />
        )}

        <Suspense
          fallback={
            <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--ink-muted)' }}>
              Carregando módulo…
            </div>
          }
        >
          {tab === 'learn' && (
            <LearnHub
              key={`learn-${deepLink.tick}`}
              state={state}
              skillProgress={skillProgress}
              selectedMonth={selectedMonth}
              initialSubView={deepLink.learnSub}
              initialWeek={deepLink.learnWeek ?? currentSession.week}
              initialSkillId={deepLink.learnSkillId}
              initialDecoderSentence={deepLink.learnDecoderSentence}
              onSelectMonth={setSelectedMonth}
              onOpenSession={openSession}
              onToggleDone={(id) => store.toggleSessionDone(id)}
              onPracticeSkill={openSkillPractice}
              onPracticeWeek={openWeekPractice}
              onAddPausePeriod={store.addPausePeriod}
              onDeletePausePeriod={store.deletePausePeriod}
              onRecordAttempt={store.recordExerciseAttempt}
              onAddCard={store.addCard}
              onNotify={store.notify}
            />
          )}

          {tab === 'practice' && (
            <PracticeHub
              key={`practice-${deepLink.tick}`}
              state={state}
              currentWeek={currentSession.week}
              currentLevel={currentLevel}
              currentSessionId={selectedSessionId}
              skillProgress={skillProgress}
              initialSubView={deepLink.practiceSub}
              initialSkillFilter={deepLink.practiceSkill}
              initialWeekFilter={deepLink.practiceWeek}
              initialAsmtMode={deepLink.practiceAsmtMode}
              initialAsmtPeriod={deepLink.practiceAsmtPeriod}
              onRecordAttempt={store.recordExerciseAttempt}
              onToggleErrorResolved={store.toggleErrorResolved}
              onUpdateErrorCause={store.updateErrorCause}
              onSavePlacement={store.savePlacement}
              onSaveAssessment={store.saveAssessmentResult}
              onOpenLessonWeek={openDeepLesson}
              onOpenWeekSession={openWeekSession}
              onAddCard={store.addCard}
            />
          )}

          {tab === 'vocab' && (
            <VocabHub
              key={`vocab-${deepLink.tick}`}
              state={state}
              canUndoReview={store.canUndoReview}
              initialSubView={deepLink.vocabSub}
              initialSearch={deepLink.vocabSearch}
              onReview={store.reviewCard}
              onUndoReview={store.undoLastReview}
              onAddCard={store.addCard}
              onAddCardsBatch={store.addCardsBatch}
              onUpdateCard={store.updateCard}
              onDeleteCard={store.deleteCard}
              onToggleSuspendCard={store.toggleSuspendCard}
              onBatchUpdateCards={store.batchUpdateCards}
              onToggleAutoSpeak={store.toggleAutoSpeak}
              onUpsertLexicon={store.upsertLexiconWord}
              onUpsertLexiconSense={store.upsertLexiconSense}
              onDeleteLexicon={store.deleteLexiconWord}
              onNotify={store.notify}
            />
          )}

          {tab === 'immersion' && (
            <ImmersionHub
              key={`immersion-${deepLink.tick}`}
              state={state}
              currentLevel={currentLevel}
              initialSubView={deepLink.immersionSub}
              initialGuideLevel={deepLink.immersionGuideLevel}
              initialTextId={deepLink.immersionTextId}
              initialSceneId={deepLink.immersionSceneId}
              initialChapterId={deepLink.immersionChapterId}
              onAddCard={store.addCard}
              onRecordReading={store.recordReadingSession}
              onSaveReadingPosition={store.saveReadingPosition}
              onToggleReadingFavorite={store.toggleReadingFavorite}
              onRecordSubtitle={store.recordSubtitleSession}
              onRecordListening={store.recordListeningSession}
              onRecordAttempt={store.recordExerciseAttempt}
              onRecordStoryChapter={store.recordStoryChapter}
              onUpsertLexicon={store.upsertLexiconWord}
              onToggleKnownWord={store.toggleKnownWord}
              onMarkWordsBatchStatus={store.markWordsBatchStatus}
              onSaveText={store.saveCustomText}
              onUpsertImmersion={store.upsertImmersionRecord}
              onDeleteImmersion={store.deleteImmersionRecord}
              onNotify={store.notify}
            />
          )}

          {tab === 'progress' && (
            <ProgressModule
              state={state}
              skillProgress={skillProgress}
              onUpdateEval={store.updateEval}
              onUpdateActivityEvent={store.updateActivityEvent}
              onDeleteActivityEvent={store.deleteActivityEvent}
              onAddManualStudyEvent={store.addManualStudyEvent}
              onRecordAutonomyChallenge={store.recordAutonomyChallenge}
              onOpenDiagnostic={openDiagnostic}
              onOpenMonthlyAssessment={openMonthlyAssessment}
              onOpenSkillPractice={openSkillPractice}
              onNotify={store.notify}
            />
          )}

          {captureOpen && (
            <QuickCaptureModal
              open={captureOpen}
              state={state}
              onClose={() => setCaptureOpen(false)}
              onAddInbox={store.addQuickInboxItem}
              onToggleInboxProcessed={store.toggleQuickInboxProcessed}
              onDeleteInbox={store.deleteQuickInboxItem}
              onAddCard={store.addCard}
              onUpsertLexicon={store.upsertLexiconWord}
              onOpenInDecoder={openInDecoder}
              onTurnIntoReading={(title, content) => {
                const newId = store.saveCustomText(title, currentLevel, content);
                openReaderText(newId);
              }}
              onNotify={store.notify}
            />
          )}

          {searchOpen && (
            <GlobalSearchModal
              open={searchOpen}
              state={state}
              onClose={() => setSearchOpen(false)}
              onJump={handleGlobalJump}
            />
          )}

          {settingsOpen && (
            <SettingsModal
              open={settingsOpen}
              state={state}
              syncStatus={store.syncStatus}
              lastSyncAt={store.lastSyncAt}
              hasSafetyBackup={store.hasSafetyBackup}
              onClose={() => setSettingsOpen(false)}
              onToggleTheme={store.toggleTheme}
              onUpdateSettings={store.updateSettings}
              onApplyBackupImport={store.applyBackupImport}
              onRestorePreviousBackup={store.restorePreviousBackup}
              onOpenDiagnostic={openDiagnostic}
              onGoToday={() => handleSelectMainTab('today')}
              onOpenSchedule={openSchedule}
              onSyncNow={() => void store.syncFromCloud(false)}
              onNotify={store.notify}
            />
          )}
        </Suspense>
      </main>

      {/* BOTTOM NAV MOBILE */}
      <nav className="mobile-nav" aria-label="Navegação móvel">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => handleSelectMainTab(item.id)}>
              <span className="mobile-nav-icon-wrap">
                <Icon size={17} />
                {item.hot && <span className="mobile-nav-badge" aria-hidden="true" />}
              </span>
              <span>{item.short}</span>
            </button>
          );
        })}
      </nav>

      {store.toast && (
        <div className="toast" role="status" aria-live="polite">
          {store.toast}
        </div>
      )}
    </div>
  );
}

export default App;
