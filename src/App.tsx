import { useMemo, useState } from 'react';
import {
  Compass,
  Layers,
  BookOpen,
  Film,
  Calendar,
  TrendingUp,
  Moon,
  Sun,
  HelpCircle,
  X
} from 'lucide-react';
import type { NavTab } from './types';
import { SESSIONS, SESSION_BY_ID } from './data/curriculum';
import { isCardDue } from './lib/fsrs';
import { useLexisStore } from './store/useLexisStore';
import { TodayCockpit } from './components/TodayCockpit';
import { AnkiModule } from './components/AnkiModule';
import { ReaderModule } from './components/ReaderModule';
import { SubtitleTrainer } from './components/SubtitleTrainer';
import { ScheduleModule } from './components/ScheduleModule';
import { ProgressModule } from './components/ProgressModule';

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
  const [showHelp, setShowHelp] = useState(false);

  const doneCount = useMemo(() => SESSIONS.filter((s) => state.done[s.id]).length, [state.done]);
  const dueCards = useMemo(() => state.cards.filter((c) => c.state !== 0 && isCardDue(c)).length, [state.cards]);

  const openSession = (id: string) => {
    setSelectedSessionId(id);
    const s = SESSION_BY_ID[id];
    if (s) setSelectedMonth(s.m);
    setTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: NavTab; label: string; short: string; icon: typeof Compass; pill?: string; hot?: boolean }[] = [
    { id: 'today', label: 'Início', short: 'Início', icon: Compass },
    { id: 'anki', label: 'Anki', short: 'Anki', icon: Layers, pill: dueCards > 0 ? String(dueCards) : undefined, hot: dueCards > 0 },
    { id: 'reader', label: 'Leitor', short: 'Leitor', icon: BookOpen },
    { id: 'subtitles', label: 'Legendas', short: 'Legendas', icon: Film },
    { id: 'schedule', label: 'Trilha 2027', short: 'Trilha', icon: Calendar, pill: `${doneCount}/313` },
    { id: 'progress', label: 'Evolução', short: 'Evolução', icon: TrendingUp }
  ];

  const syncTooltip =
    store.syncStatus === 'synced' ? 'Salvo na nuvem' :
    store.syncStatus === 'syncing' || store.syncStatus === 'connecting' ? 'Sincronizando…' :
    store.syncStatus === 'error' ? 'Tentar sincronizar' :
    'Salvo local';

  return (
    <div className="studio-shell">
      {/* TOPBAR ARQUITETÔNICA LIMPA */}
      <header className="studio-nav">
        <div className="studio-nav-inner">
          <button className="studio-brand" onClick={() => setTab('today')}>
            <span className="brand-mark">L</span>
            <span>
              <span className="brand-name">Lexis</span>
              <span className="brand-year" style={{ whiteSpace: 'nowrap' }}>2027 · A1→C1</span>
            </span>
          </button>

          <nav className="nav-pills" aria-label="Navegação principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-pill-btn ${tab === item.id ? 'active' : ''}`}
                  onClick={() => setTab(item.id)}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                  {item.pill && <span className={`nav-dot-count ${item.hot ? 'hot' : ''}`}>{item.pill}</span>}
                </button>
              );
            })}
          </nav>

          <div className="nav-utils">
            <button
              className="sync-pill"
              onClick={() => store.syncFromCloud(false)}
              title="Sincronização automática em segundo plano (clique para atualizar agora)"
            >
              <span className={`sync-dot ${store.syncStatus}`} />
              <span>{syncTooltip}</span>
            </button>

            <button className="icon-btn" onClick={() => setShowHelp(true)} title="Como usar o Lexis 2027" aria-label="Como usar">
              <HelpCircle size={16} />
            </button>

            <button className="icon-btn" onClick={store.toggleTheme} title="Alternar tema claro/escuro" aria-label="Alternar tema">
              {state.theme === 'night' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="studio-main">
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
            onAddCard={store.addCard}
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
      </main>

      {/* BOTTOM NAV MOBILE */}
      <nav className="mobile-nav" aria-label="Navegação móvel">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
              <Icon size={17} />
              <span>{item.short}</span>
            </button>
          );
        })}
      </nav>

      {/* MODAL RÁPIDO: COMO ESTUDAR EM 30 SEGUNDOS */}
      {showHelp && (
        <div className="modal-backdrop" onClick={() => setShowHelp(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <h2 style={{ fontSize: 24 }}>Como estudar aqui (em 4 passos)</h2>
              <button className="icon-btn" onClick={() => setShowHelp(false)} aria-label="Fechar">
                <X size={16} />
              </button>
            </div>
            <p style={{ color: 'var(--ink-soft)', marginBottom: 14 }}>
              O <b>Lexis 2027</b> é focado exclusivamente em <b>ler textos, jogar e assistir a filmes com legendas em inglês</b> — sem fala e sem redação. Todo progresso sincroniza automaticamente na nuvem.
            </p>
            <div style={{ display: 'grid', gap: 10 }}>
              <div className="card-soft">
                <b>01 · Comece pela aba Início</b>
                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                  Ela abre direto na sessão do dia. Siga os 4 blocos numerados de cima para baixo (01 → 04).
                </p>
              </div>
              <div className="card-soft">
                <b>02 · Revise no Anki por 10 min por dia</b>
                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                  O algoritmo FSRS agenda o momento ideal de cada revisão. Use Espaço para virar e 1–4 para avaliar.
                </p>
              </div>
              <div className="card-soft">
                <b>03 · Pratique no Leitor e em Legendas</b>
                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                  No <b>Leitor</b>, clique em qualquer palavra para traduzir e enviar para o Anki. Em <b>Legendas</b>, treine velocidade real (95 a 185 WPM) com tradução simultânea opcional.
                </p>
              </div>
              <div className="card-soft">
                <b>04 · Dia corrido? Use o Modo Express (25 min)</b>
                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                  Nunca acumule sessões atrasadas. A constância diária somada aos seus minutos de jogos e filmes leva você ao B2 alto / C1.
                </p>
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => setShowHelp(false)}>
              Entendi, começar
            </button>
          </div>
        </div>
      )}

      {store.toast && (
        <div className="toast" role="status" aria-live="polite">
          {store.toast}
        </div>
      )}
    </div>
  );
}

export default App;
