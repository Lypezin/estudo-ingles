import { useMemo, useState } from 'react';
import {
  Target,
  Layers,
  BookOpen,
  Film,
  Calendar,
  TrendingUp,
  Cloud,
  Moon,
  Sun
} from 'lucide-react';
import type { NavTab } from './types';
import { SESSIONS, SESSION_BY_ID } from './data/curriculum';
import { isCardDue, isCardMastered } from './lib/fsrs';
import { useLexisStore } from './store/useLexisStore';
import { TodayCockpit } from './components/TodayCockpit';
import { AnkiModule } from './components/AnkiModule';
import { ReaderModule } from './components/ReaderModule';
import { SubtitleTrainer } from './components/SubtitleTrainer';
import { ScheduleModule } from './components/ScheduleModule';
import { ProgressModule } from './components/ProgressModule';
import { CloudSyncModule } from './components/CloudSyncModule';

export function App() {
  const store = useLexisStore();
  const { state } = store;

  const firstPendingId = useMemo(
    () => SESSIONS.find((s) => !state.done[s.id])?.id || SESSIONS[SESSIONS.length - 1].id,
    [state.done]
  );

  const [tab, setTab] = useState<NavTab>('today');
  const [selectedSessionId, setSelectedSessionId] = useState<string>(firstPendingId);
  const [selectedMonth, setSelectedMonth] = useState<number>(SESSION_BY_ID[firstPendingId]?.m || 1);

  const doneCount = useMemo(() => SESSIONS.filter((s) => state.done[s.id]).length, [state.done]);
  const pct = Math.round((doneCount / SESSIONS.length) * 100);
  const dueCards = useMemo(() => state.cards.filter((c) => c.state !== 0 && isCardDue(c)).length, [state.cards]);
  const masteredCards = useMemo(() => state.cards.filter(isCardMastered).length, [state.cards]);

  const totalHours = useMemo(() => {
    let mins = 0;
    Object.values(state.activity).forEach((d) => {
      mins += (d.studyMin || 0) + (d.immersionMin || 0);
    });
    return (mins / 60).toFixed(1);
  }, [state.activity]);

  const openSession = (id: string) => {
    setSelectedSessionId(id);
    const s = SESSION_BY_ID[id];
    if (s) setSelectedMonth(s.m);
    setTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: NavTab; label: string; short: string; icon: typeof Target; pill?: string; alert?: boolean }[] = [
    { id: 'today', label: 'Sessão de Hoje', short: 'Hoje', icon: Target },
    { id: 'anki', label: 'Anki Próprio (FSRS)', short: 'Anki', icon: Layers, pill: dueCards > 0 ? String(dueCards) : String(state.cards.length), alert: dueCards > 0 },
    { id: 'reader', label: 'Leitor & Minerador', short: 'Leitor', icon: BookOpen },
    { id: 'subtitles', label: 'Legendas (WPM)', short: 'WPM', icon: Film, pill: state.bestWpm ? `${state.bestWpm}` : undefined },
    { id: 'schedule', label: 'Trilha 2027 (B2→C1)', short: '2027', icon: Calendar, pill: `${doneCount}/313` },
    { id: 'progress', label: 'Evolução & Provas', short: 'Nível', icon: TrendingUp },
    { id: 'cloud', label: 'Nuvem & Backup', short: 'Nuvem', icon: Cloud }
  ];

  const syncLabel =
    store.syncStatus === 'synced' ? 'Sincronizado na nuvem' :
    store.syncStatus === 'syncing' ? 'Salvando na nuvem…' :
    store.syncStatus === 'error' ? 'Erro na nuvem' :
    'Modo local (Conectar nuvem)';

  return (
    <div className="app-shell">
      {/* SIDEBAR DESKTOP */}
      <aside className="sidebar">
        <div className="brand-box">
          <div className="brand-kicker">PLATAFORMA 2027 • LUIZ</div>
          <div className="brand-title">Lexis 2027</div>
          <div className="brand-sub">Ler · Jogar · Assistir (B2→C1)</div>
        </div>

        <nav className="nav-list" aria-label="Navegação principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <span className="nav-left">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.pill && <span className={`nav-pill ${item.alert ? 'alert' : ''}`}>{item.pill}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-level">
            <strong>Progresso 2027 · {pct}%</strong>
            <span>{totalHours}h totais · {masteredCards} dominados</span>
            <div className="mini-progress">
              <div className="mini-progress-fill" style={{ width: `${Math.max(3, pct)}%` }} />
            </div>
          </div>

          <button className="sync-chip" onClick={() => setTab('cloud')}>
            <span className={`sync-dot ${store.syncStatus}`} />
            <span>{syncLabel}</span>
          </button>

          <button className="sync-chip" onClick={store.toggleTheme}>
            {state.theme === 'night' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{state.theme === 'night' ? 'Modo Papel Quente' : 'Modo Leitura Noturna'}</span>
          </button>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="main-area">
        <header className="topbar">
          <div>
            <h1 style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}>
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
              Foco 100% em compreensão receptiva — textos, jogos em inglês e filmes com legendas em inglês.
            </p>
          </div>
          <div className="row-gap">
            <span className="badge b-game">🎯 Alvo: B2 Alto / C1</span>
            <button className="btn btn-soft btn-sm" onClick={store.toggleTheme} aria-label="Alternar tema">
              {state.theme === 'night' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        {tab === 'today' && (
          <TodayCockpit
            state={state}
            selectedSessionId={selectedSessionId}
            onSelectSession={(id) => {
              setSelectedSessionId(id);
              const s = SESSION_BY_ID[id];
              if (s) setSelectedMonth(s.m);
            }}
            onSetPace={store.setPace}
            onToggleStep={store.toggleStepDone}
            onToggleDone={store.toggleSessionDone}
            onSaveNote={store.saveSessionNote}
            onLogImmersion={store.logImmersion}
            onAnswerQuiz={store.answerQuiz}
            onResetQuiz={store.resetWeekQuiz}
            onAddCard={store.addCard}
            onNavigate={setTab}
          />
        )}

        {tab === 'anki' && (
          <AnkiModule
            state={state}
            onReview={store.reviewCard}
            onAddCard={store.addCard}
            onDeleteCard={store.deleteCard}
            onToggleAutoSpeak={store.toggleAutoSpeak}
            onNotify={store.notify}
          />
        )}

        {tab === 'reader' && (
          <ReaderModule
            state={state}
            onAddCard={store.addCard}
            onAddWordsRead={store.addWordsRead}
            onSaveText={store.saveCustomText}
            onNotify={store.notify}
          />
        )}

        {tab === 'subtitles' && (
          <SubtitleTrainer
            bestWpm={state.bestWpm}
            onRecordWpm={store.recordWpm}
            onNotify={store.notify}
          />
        )}

        {tab === 'schedule' && (
          <ScheduleModule
            state={state}
            selectedMonth={selectedMonth}
            onSelectMonth={setSelectedMonth}
            onOpenSession={openSession}
            onToggleDone={store.toggleSessionDone}
          />
        )}

        {tab === 'progress' && <ProgressModule state={state} onUpdateEval={store.updateEval} />}

        {tab === 'cloud' && (
          <CloudSyncModule
            state={state}
            syncStatus={store.syncStatus}
            lastSyncAt={store.lastSyncAt}
            onPushCloud={store.forcePushCloud}
            onPullCloud={store.forcePullCloud}
            onReconnect={() => store.syncFromCloud(false)}
            onImportJson={store.importJsonBackup}
            onResetAll={store.resetAll}
            onNotify={store.notify}
          />
        )}
      </main>

      {/* BOTTOM NAV MOBILE */}
      <nav className="mobile-nav" aria-label="Navegação móvel">
        {navItems.slice(0, 6).map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
              <Icon size={18} />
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
