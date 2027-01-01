import { useEffect, useState } from 'react';
import {
  X,
  Download,
  Upload,
  RefreshCw,
  Sun,
  Moon,
  Volume2,
  Calendar,
  FileSpreadsheet,
  ShieldCheck,
  AlertTriangle,
  HardDrive,
  Trash2,
  SlidersHorizontal,
  BookOpen,
  ArrowRight,
  Keyboard
} from 'lucide-react';
import type { AppState, SyncStatus, UserSettings } from '../types';
import { SESSIONS, WEEKS } from '../data/curriculum';
import { buildScheduleIcs, saoPauloTodayISO } from '../lib/timezone';
import {
  buildBackupJson,
  buildStatsCsv,
  parseAndPreviewBackup,
  type BackupPreview
} from '../lib/syncMerge';
import type { ArchivedRecordRow, OfflineStorageStats } from '../lib/localDb';
import {
  clearOfflineLookupCache,
  getStorageStats,
  listArchivedRecords,
  listSavedEpubBooks
} from '../lib/localDb';
import type { ParsedEpubBook } from '../lib/epubParser';
import { downloadTextFile, speakEnglish } from '../lib/utils';
import { signOutSync, subscribeSyncAuth } from '../lib/supabase';

interface Props {
  open: boolean;
  state: AppState;
  syncStatus: SyncStatus;
  lastSyncAt: string | null;
  hasSafetyBackup?: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onApplyBackupImport: (
    parsedState: Partial<AppState>,
    mode: 'merge' | 'replace',
    epubBooks?: ParsedEpubBook[],
    archivedRecords?: ArchivedRecordRow[]
  ) => void;
  onRestorePreviousBackup?: () => void;
  onOpenDiagnostic?: () => void;
  onGoToday?: () => void;
  onOpenSchedule?: () => void;
  onSyncNow: () => void;
  onNotify: (msg: string) => void;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function SettingsModal({
  open,
  state,
  syncStatus,
  lastSyncAt,
  hasSafetyBackup,
  onClose,
  onToggleTheme,
  onUpdateSettings,
  onApplyBackupImport,
  onRestorePreviousBackup,
  onOpenDiagnostic,
  onGoToday,
  onOpenSchedule,
  onSyncNow,
  onNotify
}: Props) {
  const [activeTab, setActiveTab] = useState<'prefs' | 'guide'>('prefs');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [backupPreview, setBackupPreview] = useState<BackupPreview | null>(null);
  const [backupError, setBackupError] = useState<string>('');
  const [dailyNewDraft, setDailyNewDraft] = useState<string>(String(state.settings.dailyNewCardLimit));
  const [vocabGoalDraft, setVocabGoalDraft] = useState<string>(String(state.settings.vocabGoal));

  useEffect(() => {
    setDailyNewDraft(String(state.settings.dailyNewCardLimit));
  }, [state.settings.dailyNewCardLimit]);

  useEffect(() => {
    setVocabGoalDraft(String(state.settings.vocabGoal));
  }, [state.settings.vocabGoal]);
  const [storageStats, setStorageStats] = useState<OfflineStorageStats>({
    localStorageKb: 0,
    cacheEntries: 0,
    epubCount: 0,
    epubChapters: 0,
    archivedRecordsCount: 0
  });
  const [loadingStorage, setLoadingStorage] = useState(false);
  const [syncConnected, setSyncConnected] = useState(false);
  const [syncAuthBusy, setSyncAuthBusy] = useState(false);
  const [syncAuthFeedback, setSyncAuthFeedback] = useState('');

  useEffect(() => {
    if (!open) return;
    setSyncAuthFeedback('');
    return subscribeSyncAuth((connected) => setSyncConnected(connected));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingStorage(true);
    void getStorageStats()
      .then((stats) => {
        if (!cancelled) setStorageStats(stats);
      })
      .finally(() => {
        if (!cancelled) setLoadingStorage(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const loadVoices = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const list = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
      setVoices(list);
    };
    loadVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.speechSynthesis?.removeEventListener?.('voiceschanged', loadVoices);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const s = state.settings;

  const toggleRestDay = (dayIdx: number) => {
    const exists = s.restDays.includes(dayIdx);
    const next = exists ? s.restDays.filter((d) => d !== dayIdx) : [...s.restDays, dayIdx].sort();
    onUpdateSettings({ restDays: next });
  };

  const handleExportJson = () => {
    const json = buildBackupJson(state);
    const dateTag = saoPauloTodayISO();
    downloadTextFile(json, `ingles-2027-backup-${dateTag}.json`, 'application/json;charset=utf-8');
    onNotify('Backup completo (.json) exportado.');
  };

  const handleExportFullWithEpubs = async () => {
    try {
      const [epubs, archived] = await Promise.all([listSavedEpubBooks(), listArchivedRecords()]);
      const json = buildBackupJson(state, epubs, archived);
      const dateTag = saoPauloTodayISO();
      downloadTextFile(json, `ingles-2027-backup-completo-idb-${dateTag}.json`, 'application/json;charset=utf-8');
      onNotify(`Backup completo exportado (+${epubs.length} EPUB e +${archived.length} registro(s) arquivado(s)).`);
    } catch {
      onNotify('Não foi possível ler os dados complementares do IndexedDB.');
    }
  };

  const notificationsSupported = typeof window !== 'undefined' && typeof Notification !== 'undefined';

  const handleExportCsv = () => {
    const csv = buildStatsCsv(state);
    const dateTag = saoPauloTodayISO();
    downloadTextFile(csv, `ingles-2027-estatisticas-${dateTag}.csv`, 'text/csv;charset=utf-8');
    onNotify('Estatísticas diárias (.csv) exportadas.');
  };

  const handleExportIcs = () => {
    const ics = buildScheduleIcs(SESSIONS, (w) => WEEKS[w]?.title || `Semana ${w}`, state.pace);
    downloadTextFile(ics, 'ingles-2027-cronograma.ics', 'text/calendar;charset=utf-8');
    onNotify('Cronograma .ics (UIDs estáveis) exportado.');
  };

  const handlePickImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupError('');
    setBackupPreview(null);
    try {
      const raw = await file.text();
      const preview = parseAndPreviewBackup(raw);
      setBackupPreview(preview);
    } catch (err) {
      setBackupError(err instanceof Error ? err.message : 'Erro ao ler o arquivo de backup.');
    }
    e.target.value = '';
  };

  const handleNotificationToggle = async () => {
    if (s.notificationsEnabled) {
      onUpdateSettings({ notificationsEnabled: false });
      return;
    }
    if (typeof Notification === 'undefined') {
      onNotify('Notificações locais não são suportadas neste navegador.');
      return;
    }
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    if (perm === 'granted') {
      onUpdateSettings({ notificationsEnabled: true });
      onNotify('Notificações locais ativadas para conclusão do cronômetro.');
    } else {
      onUpdateSettings({ notificationsEnabled: false });
      onNotify('Permissão de notificação bloqueada no navegador.');
    }
  };

  const handleClearLookupCache = async () => {
    clearOfflineLookupCache();
    const updated = await getStorageStats();
    setStorageStats(updated);
    onNotify('Cache offline de dicionário e traduções limpo. Seu progresso permanece intacto.');
  };

  const handleDisconnectSync = async () => {
    if (syncAuthBusy) return;
    setSyncAuthBusy(true);
    setSyncAuthFeedback('');
    try {
      await signOutSync();
      setSyncAuthFeedback('Você saiu da sincronização neste dispositivo.');
    } catch (err) {
      setSyncAuthFeedback(err instanceof Error ? err.message : 'Não foi possível sair da sincronização.');
    } finally {
      setSyncAuthBusy(false);
    }
  };

  const syncLabel =
    syncStatus === 'synced' ? 'Sincronizado na nuvem' :
    syncStatus === 'syncing' || syncStatus === 'connecting' ? 'Sincronizando...' :
    syncStatus === 'offline' ? 'Offline (fila local ativa)' :
    syncStatus === 'error' ? 'Erro de rede (salvo localmente)' :
    'Somente armazenamento local';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide settings-modal" role="dialog" aria-modal="true" aria-label="Configurações do Estudo" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <h2 style={{ fontSize: 22 }}>Configurações do Estudo</h2>
            <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
              Preferências da plataforma, backups e guia prático de uso.
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar configurações">
            <X size={16} />
          </button>
        </div>

        <div className="subnav-bar" role="tablist" aria-label="Abas de Configurações" style={{ marginBottom: 14 }}>
          <button
            role="tab"
            aria-selected={activeTab === 'prefs'}
            className={`subnav-tab ${activeTab === 'prefs' ? 'active' : ''}`}
            onClick={() => setActiveTab('prefs')}
          >
            <SlidersHorizontal size={14} /> Preferências e Backups
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'guide'}
            className={`subnav-tab ${activeTab === 'guide' ? 'active' : ''}`}
            onClick={() => setActiveTab('guide')}
          >
            <BookOpen size={14} /> Como usar o site
          </button>
        </div>

        <div className="settings-scroll" style={{ maxHeight: 'calc(90vh - 148px)' }}>
          {activeTab === 'prefs' && (
            <>
          {/* 1. APARÊNCIA E IDIOMA */}
          <div className="settings-section">
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>Aparência, Tipografia e Progressão de Idioma</strong>
            <div className="grid-even">
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Tema visual</label>
                <button className="btn btn-soft btn-sm" style={{ width: '100%' }} onClick={onToggleTheme}>
                  {state.theme === 'night' ? <><Sun size={14} /> Mudar para Claro</> : <><Moon size={14} /> Mudar para Escuro</>}
                </button>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Tamanho base da fonte de leitura ({s.fontScale}px)</label>
                <input
                  type="range"
                  min={15}
                  max={24}
                  value={s.fontScale}
                  onChange={(e) => onUpdateSettings({ fontScale: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Idioma da interface (progressão opcional)</label>
                <select
                  className="select"
                  value={s.interfaceLang}
                  onChange={(e) => onUpdateSettings({ interfaceLang: e.target.value as UserSettings['interfaceLang'] })}
                >
                  <option value="pt_full">1 · Português completo + exemplos EN</option>
                  <option value="pt_reduced">2 · Português conciso na navegação</option>
                  <option value="en_prompts">3 · Navegação em inglês (concisa)</option>
                  <option value="en_mostly">4 · Navegação completa em inglês</option>
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Nível de apoio em tradução</label>
                <select
                  className="select"
                  value={s.translationSupport}
                  onChange={(e) => onUpdateSettings({ translationSupport: e.target.value as UserSettings['translationSupport'] })}
                >
                  <option value="full">Apoio completo (PT + EN)</option>
                  <option value="blur">Reduzido (borrado/sob demanda)</option>
                  <option value="minimal">Mínimo (priorizar definição EN)</option>
                </select>
              </div>
            </div>
          </div>

          {/* 2. ÁUDIO */}
          <div className="settings-section">
            <div className="row-between" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 14 }}>Áudio para Reconhecimento (Compreensão)</strong>
              <button
                className="btn btn-soft btn-sm"
                onClick={() => speakEnglish('Reading and listening carefully builds effortless comprehension.', s.audioRate, s.audioVoiceName)}
              >
                <Volume2 size={13} /> Testar voz
              </button>
            </div>
            <div className="grid-even">
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Voz em inglês disponível no navegador</label>
                <select
                  className="select"
                  value={s.audioVoiceName}
                  onChange={(e) => onUpdateSettings({ audioVoiceName: e.target.value })}
                >
                  <option value="">Padrão automático (en-US)</option>
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Velocidade de fala ({s.audioRate.toFixed(2)}x)</label>
                <input
                  type="range"
                  min={0.7}
                  max={1.3}
                  step={0.05}
                  value={s.audioRate}
                  onChange={(e) => onUpdateSettings({ audioRate: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>

          {/* 3. ROTINA, LIMITES E DURAÇÕES */}
          <div className="settings-section">
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>Metas, Anki, Dias de Descanso e Etapas</strong>
            <div className="grid-even" style={{ marginBottom: 10 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Limite diário de cartões novos no Anki</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  className="input"
                  value={dailyNewDraft}
                  onChange={(e) => {
                    setDailyNewDraft(e.target.value);
                    if (e.target.value.trim() === '') return;
                    const parsed = Number(e.target.value);
                    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 50) {
                      onUpdateSettings({ dailyNewCardLimit: Math.round(parsed) });
                    }
                  }}
                  onBlur={() => {
                    const parsed = Number(dailyNewDraft);
                    const clamped =
                      dailyNewDraft.trim() !== '' && Number.isFinite(parsed)
                        ? Math.min(50, Math.max(0, Math.round(parsed)))
                        : s.dailyNewCardLimit;
                    setDailyNewDraft(String(clamped));
                    if (clamped !== s.dailyNewCardLimit) onUpdateSettings({ dailyNewCardLimit: clamped });
                  }}
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Meta anual de vocabulário consolidado</label>
                <input
                  type="number"
                  min={300}
                  max={10000}
                  step={100}
                  className="input"
                  value={vocabGoalDraft}
                  onChange={(e) => {
                    setVocabGoalDraft(e.target.value);
                    if (e.target.value.trim() === '') return;
                    const parsed = Number(e.target.value);
                    if (Number.isFinite(parsed) && parsed >= 300 && parsed <= 10000) {
                      onUpdateSettings({ vocabGoal: Math.round(parsed) });
                    }
                  }}
                  onBlur={() => {
                    const parsed = Number(vocabGoalDraft);
                    const clamped =
                      vocabGoalDraft.trim() !== '' && Number.isFinite(parsed) && parsed > 0
                        ? Math.min(10000, Math.max(300, Math.round(parsed)))
                        : s.vocabGoal;
                    setVocabGoalDraft(String(clamped));
                    if (clamped !== s.vocabGoal) onUpdateSettings({ vocabGoal: clamped });
                  }}
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Ajuste de dificuldade recomendada</label>
                <select
                  className="select"
                  value={s.difficultyBias}
                  onChange={(e) => onUpdateSettings({ difficultyBias: Number(e.target.value) as -1 | 0 | 1 })}
                >
                  <option value={-1}>Mais acessível (-1 nível)</option>
                  <option value={0}>Equilibrado (recomendado)</option>
                  <option value={1}>Mais desafiador (+1 nível)</option>
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Notificações locais do navegador</label>
                {notificationsSupported ? (
                  <button className="btn btn-soft btn-sm" style={{ width: '100%' }} onClick={() => void handleNotificationToggle()}>
                    {s.notificationsEnabled ? 'Notificações: Ativadas' : 'Notificações: Desativadas'}
                  </button>
                ) : (
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)', padding: '6px 0' }}>
                    Não suportado neste navegador (o alerta sonoro interno continua ativo).
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-soft)', display: 'block', marginBottom: 5 }}>
                Dias de descanso (não quebram sua constância):
              </label>
              <div className="row-gap" style={{ gap: 6 }}>
                {WEEKDAYS.map((lbl, idx) => (
                  <button
                    key={lbl}
                    className={`chip ${s.restDays.includes(idx) ? 'active' : ''}`}
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => toggleRestDay(idx)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginBottom: 10 }}>
              <b>Etapas Padrão ({Object.values(s.standardDurations).reduce((a, b) => a + b, 0)} min):</b>
              <div className="grid-5-resp" style={{ marginTop: 6 }}>
                {(['vocab', 'lesson', 'exercises', 'comprehension', 'review'] as const).map((k) => (
                  <label key={k} style={{ fontSize: 11.5 }}>
                    {k === 'vocab' ? 'Vocab' : k === 'lesson' ? 'Aula' : k === 'exercises' ? 'Exerc.' : k === 'comprehension' ? 'Compr.' : 'Erros'}
                    <input
                      type="number"
                      min={1}
                      max={60}
                      className="input"
                      style={{ padding: '5px 7px', marginTop: 3 }}
                      value={s.standardDurations[k]}
                      onChange={(e) =>
                        onUpdateSettings({
                          standardDurations: { ...s.standardDurations, [k]: Math.max(1, Number(e.target.value) || 1) }
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            </div>

            <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
              <b>Etapas Express ({Object.values(s.expressDurations).reduce((a, b) => a + b, 0)} min):</b>
              <div className="grid-5-resp" style={{ marginTop: 6 }}>
                {(['vocab', 'lesson', 'exercises', 'comprehension', 'review'] as const).map((k) => (
                  <label key={k} style={{ fontSize: 11.5 }}>
                    {k === 'vocab' ? 'Vocab' : k === 'lesson' ? 'Aula' : k === 'exercises' ? 'Exerc.' : k === 'comprehension' ? 'Compr.' : 'Erros'}
                    <input
                      type="number"
                      min={1}
                      max={30}
                      className="input"
                      style={{ padding: '5px 7px', marginTop: 3 }}
                      value={s.expressDurations[k]}
                      onChange={(e) =>
                        onUpdateSettings({
                          expressDurations: { ...s.expressDurations, [k]: Math.max(1, Number(e.target.value) || 1) }
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* 4. SINCRONIZAÇÃO & BACKUPS COMPLETOS (JSON + PREVIEW + CSV + ICS) */}
          <div className="settings-section">
            <div className="row-between" style={{ marginBottom: 10 }}>
              <div>
                <strong style={{ fontSize: 14 }}>Sincronização Multi-Dispositivo &amp; Backups</strong>
                <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                  Status: <b>{syncLabel}</b>
                  {lastSyncAt ? ` · Última: ${new Date(lastSyncAt).toLocaleTimeString('pt-BR')}` : ''}
                </div>
              </div>
              <button className="btn btn-soft btn-sm" onClick={onSyncNow}>
                <RefreshCw size={13} /> Sincronizar agora
              </button>
            </div>

            <div style={{ padding: 12, marginBottom: 12, border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', background: 'var(--surface)' }}>
              <strong style={{ fontSize: 13 }}>Sincronização entre dispositivos</strong>
              <p style={{ margin: '4px 0 10px', fontSize: 12, color: 'var(--ink-soft)' }}>
                A sincronização é automática depois que este navegador é conectado.
              </p>
              {syncConnected ? (
                <div className="row-gap" style={{ alignItems: 'center' }}>
                  <span style={{ fontSize: 13 }}>Conectado neste navegador</span>
                  <button className="btn btn-soft btn-sm" onClick={() => void handleDisconnectSync()} disabled={syncAuthBusy}>
                    {syncAuthBusy ? 'Desconectando…' : 'Desconectar'}
                  </button>
                </div>
              ) : (
                <p role="status" style={{ margin: 0, fontSize: 12, color: 'var(--ink-muted)' }}>
                  Abra seu link privado de conexão uma vez neste navegador. Depois, volte a esta tela para confirmar o estado conectado.
                </p>
              )}
              {syncAuthFeedback && (
                <p role="status" aria-live="polite" style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--ink-soft)' }}>
                  {syncAuthFeedback}
                </p>
              )}
            </div>

            <div className="row-gap" style={{ marginBottom: 12 }}>
              <button className="btn btn-primary btn-sm" onClick={handleExportJson}>
                <Download size={14} /> Exportar Backup (.JSON)
              </button>
              {(storageStats.epubCount > 0 || (storageStats.archivedRecordsCount || 0) > 0) && (
                <button className="btn btn-soft btn-sm" onClick={() => void handleExportFullWithEpubs()}>
                  <Download size={14} /> Exportar Completo (+{storageStats.epubCount} EPUB · +{storageStats.archivedRecordsCount || 0} arq.)
                </button>
              )}
              <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Importar Backup (.JSON)
                <input type="file" accept=".json" hidden onChange={handlePickImportFile} />
              </label>
              <button className="btn btn-soft btn-sm" onClick={handleExportCsv}>
                <FileSpreadsheet size={14} /> Exportar Estatísticas (.CSV)
              </button>
              <button className="btn btn-soft btn-sm" onClick={handleExportIcs}>
                <Calendar size={14} /> Calendário (.ICS)
              </button>
              {hasSafetyBackup && onRestorePreviousBackup && (
                <button className="btn btn-ghost btn-sm" onClick={onRestorePreviousBackup} title="Restaura o snapshot salvo automaticamente antes da última importação">
                  Recuperar backup anterior
                </button>
              )}
            </div>

            {backupError && (
              <div style={{ color: 'var(--err)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <AlertTriangle size={14} /> {backupError}
              </div>
            )}

            {backupPreview && (
              <div style={{ background: 'var(--surface)', border: '1px solid var(--brand)', borderRadius: 'var(--radius-md)', padding: 12 }}>
                <div className="row-between" style={{ marginBottom: 8 }}>
                  <strong style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={15} color="var(--ok)" /> Prévia do Backup ({backupPreview.format})
                  </strong>
                  <button className="btn btn-ghost btn-sm" onClick={() => setBackupPreview(null)}>
                    Cancelar
                  </button>
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 10 }}>
                  Sessões concluídas: <b>{backupPreview.sessionsDone}</b> · Cartões Anki: <b>{backupPreview.cardsCount}</b> · Palavras no Dicionário: <b>{backupPreview.lexiconCount}</b> · Eventos de estudo: <b>{backupPreview.eventsCount}</b> · Tentativas: <b>{backupPreview.attemptsCount}</b> · Erros: <b>{backupPreview.errorsCount}</b> · Minha Imersão: <b>{backupPreview.immersionCount}</b>
                  {backupPreview.epubBooksCount > 0 ? <> · Livros EPUB: <b>{backupPreview.epubBooksCount}</b></> : null}
                  {backupPreview.archivedCount > 0 ? <> · Arquivo histórico: <b>{backupPreview.archivedCount}</b></> : null}
                </div>
                {backupPreview.warnings.length > 0 && (
                  <div style={{ fontSize: 12, color: 'var(--gold)', marginBottom: 10 }}>
                    <b>Avisos de validação:</b> {backupPreview.warnings.join(' · ')}
                  </div>
                )}
                <div className="row-gap">
                  <button
                    className="btn btn-ok btn-sm"
                    onClick={() => {
                      onApplyBackupImport(backupPreview.parsedState, 'merge', backupPreview.epubBooks, backupPreview.archivedRecords);
                      setBackupPreview(null);
                    }}
                  >
                    Mesclar preservando dados locais (Recomendado)
                  </button>
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      onApplyBackupImport(backupPreview.parsedState, 'replace', backupPreview.epubBooks, backupPreview.archivedRecords);
                      setBackupPreview(null);
                    }}
                  >
                    Substituir completamente (salva cópia automática antes)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 5. ARMAZENAMENTO OFFLINE & CACHE DE DICIONÁRIO */}
          <div className="settings-section">
            <div className="row-between" style={{ marginBottom: 10 }}>
              <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <HardDrive size={14} color="var(--brand)" /> Armazenamento local e cache offline
              </strong>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => void handleClearLookupCache()}
              >
                <Trash2 size={13} /> Limpar cache de traduções
              </button>
            </div>

            <div className="grid-3-resp" style={{ marginBottom: 8 }}>
              <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '9px 11px' }}>
                <div className="kpi-label">Progresso local</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {loadingStorage ? '…' : `${storageStats.localStorageKb.toFixed(1)} KB`}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Sessões, Anki e preferências</div>
              </div>
              <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '9px 11px' }}>
                <div className="kpi-label">Livros .EPUB salvos</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {loadingStorage ? '…' : `${storageStats.epubCount} livro${storageStats.epubCount === 1 ? '' : 's'}`}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  {loadingStorage ? 'Carregando…' : `${storageStats.epubChapters} capítulo${storageStats.epubChapters === 1 ? '' : 's'} offline`}
                </div>
              </div>
              <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '9px 11px' }}>
                <div className="kpi-label">Cache e arquivo histórico</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {loadingStorage ? '…' : `${storageStats.cacheEntries} cache · ${storageStats.archivedRecordsCount || 0} arq.`}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Dicionário e registros antigos no IDB</div>
              </div>
            </div>

            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              Limpar o cache remove apenas traduções e consultas temporárias de dicionário; suas sessões, Anki e dicionário pessoal permanecem intactos.
            </div>
          </div>
            </>
          )}

          {activeTab === 'guide' && (
            <div>
              {/* 1. POR ONDE COMEÇAR */}
              <div className="settings-section">
                <strong style={{ fontSize: 15, display: 'block', marginBottom: 6 }}>
                  1. Por onde começar (seus primeiros 15 minutos)
                </strong>
                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 12 }}>
                  A plataforma foi feita para funcionar como seu professor particular de inglês receptivo (leitura, jogos, filmes com legendas em inglês e textos técnicos), sem exigir fala ou redação. Você não precisa decidir o que estudar a cada dia.
                </p>

                <div className="flat-list">
                  <div className="flat-list-row">
                    <div className="row-between" style={{ gap: 10 }}>
                      <div>
                        <strong style={{ fontSize: 13.5 }}>Passo 1 · Faça o Diagnóstico Inicial</strong>
                        <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
                          Abra <b>Praticar → Diagnóstico e Avaliações</b> (versão completa de 30 questões ou rápida de 15). Ele mede seu nível real por área sem revelar gabarito antes do fim e serve de linha de base para o relatório anual.
                        </div>
                      </div>
                      {onOpenDiagnostic && (
                        <button
                          className="btn btn-soft btn-sm"
                          style={{ flexShrink: 0 }}
                          onClick={() => {
                            onClose();
                            onOpenDiagnostic();
                          }}
                        >
                          Fazer diagnóstico <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flat-list-row">
                    <strong style={{ fontSize: 13.5 }}>Passo 2 · Ajuste seu ritmo diário (Padrão 60 min ou Express 25 min)</strong>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
                      Na aba <b>Preferências</b> aqui ao lado, confirme o tempo de cada etapa, o limite de cartões novos no Anki (recomendado começar em <b>10/dia</b>) e seus dias de descanso (domingo já vem protegido por padrão).
                    </div>
                  </div>

                  <div className="flat-list-row">
                    <div className="row-between" style={{ gap: 10 }}>
                      <div>
                        <strong style={{ fontSize: 13.5 }}>Passo 3 · Abra “Hoje” e siga o fluxo de cima para baixo</strong>
                        <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
                          Todo dia de estudo começa em <b>Hoje</b>. Clique em <b>Iniciar bloco</b> no cronômetro global e avance pelas 5 etapas na ordem — o sistema já escolhe a aula, a fila cumulativa de exercícios e o texto ou cena ideal para o dia.
                        </div>
                      </div>
                      {onGoToday && (
                        <button
                          className="btn btn-primary btn-sm"
                          style={{ flexShrink: 0 }}
                          onClick={() => {
                            onClose();
                            onGoToday();
                          }}
                        >
                          Ir para Hoje <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flat-list-row">
                    <strong style={{ fontSize: 13.5 }}>Passo 4 · Coloque o cronograma no seu calendário (opcional)</strong>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
                      Em <b>Preferências → Calendário (.ICS)</b>, exporte as 313 sessões de 2027 para Google Calendar ou Outlook para receber lembretes no horário que preferir.
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. COMO FUNCIONA A SESSÃO DIÁRIA */}
              <div className="settings-section">
                <strong style={{ fontSize: 15, display: 'block', marginBottom: 6 }}>
                  2. Como executar sua sessão diária em “Hoje”
                </strong>
                <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 10 }}>
                  O cronômetro global continua contando mesmo quando você navega para o Anki, o Leitor ou Praticar. Se precisar parar no meio, clique em <b>Pausar</b> — o tempo real fica salvo sem duplicar.
                </p>
                <div className="flat-list" style={{ fontSize: 13 }}>
                  <div className="flat-list-row">
                    <b>Etapa 01 · Vocabulário (10m padrão / 5m express):</b> limpe primeiro as revisões vencidas no Anki FSRS; só depois faça cartões novos.
                  </div>
                  <div className="flat-list-row">
                    <b>Etapa 02 · Conteúdo Novo (10m / 5m):</b> leia a explicação da semana, observe a armadilha comum de brasileiros e revele a tradução dos exemplos só depois de tentar entender sozinho.
                  </div>
                  <div className="flat-list-row">
                    <b>Etapa 03 · Exercícios Cumulativos (15m / 5m):</b> combina automaticamente assunto atual (50%), revisões passadas (30%) e suas dificuldades recentes (20%). Qualquer erro vai direto para o <b>Caderno de Erros</b>.
                  </div>
                  <div className="flat-list-row">
                    <b>Etapa 04 · Compreensão Prática (20m / 8m):</b> aplica o idioma em leitura graduada, Laboratório de Jogos ou Treinador de Legendas conforme o foco do dia.
                  </div>
                  <div className="flat-list-row">
                    <b>Etapa 05 · Erros e Fechamento (5m / 2m):</b> revise rapidamente o que errou, registre uma anotação opcional e conclua a sessão com seu tempo real estudado.
                  </div>
                </div>
              </div>

              {/* 3. COMO APROVEITAR CADA FERRAMENTA */}
              <div className="settings-section">
                <strong style={{ fontSize: 15, display: 'block', marginBottom: 10 }}>
                  3. Como tirar o máximo de cada área do site
                </strong>
                <div className="grid-even">
                  <div className="card-soft">
                    <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>Anki FSRS e Explorador de Sentidos</strong>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                      Seja honesto nos 4 botões (<b>Errei</b>, <b>Difícil</b>, <b>Bom</b>, <b>Fácil</b>) — o algoritmo calibra seus intervalos a partir disso. Use <b>Clozemaster</b> e <b>Pares Rápidos</b> como aquecimento sem bagunçar o FSRS, e estude palavras com múltiplos sentidos (como <i>run</i> e <i>set</i>) em <b>Explorador &amp; Sentidos</b>.
                    </p>
                  </div>
                  <div className="card-soft">
                    <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>Leitor Interativo e História Contínua</strong>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                      Antes de abrir um texto, olhe a cobertura de vocabulário: <b>80%–95%</b> é ótimo para leitura fluida; <b>65%–80%</b> é o desafio ideal. Clique em palavras ou arraste frases para consultar, salve o parágrafo ao parar e responda ao quiz para validar sua velocidade (WPM). No final, marque apenas as palavras que você realmente entendeu.
                    </p>
                  </div>
                  <div className="card-soft">
                    <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>Legendas (3 Passadas)</strong>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                      Em <b>Imersão → Legendas</b>, faça a <b>1ª passada</b> para pegar a ideia geral, a <b>2ª</b> clicando nas expressões difíceis e a <b>3ª</b> com tradução oculta + teste.
                    </p>
                  </div>
                  <div className="card-soft">
                    <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>Jogos, Decodificador e Tech &amp; Dados</strong>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                      Use <b>Praticar → Laboratório de Jogos</b> e <b>Aprender → Decodificador</b> para treinar condições, prazos e exceções (<i>unless, until, by, reduced by vs. to</i>) em missões, itens e patch notes. Na aba <b>Tech &amp; Dados</b>, pratique leitura real de code reviews, SQL, erros e dashboards.
                    </p>
                  </div>
                </div>
                <div className="card-soft" style={{ marginTop: 10 }}>
                  <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>Dica de ouro: use “+ Capturar” enquanto joga ou assiste</strong>
                  <p style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                    Viu uma expressão útil num RPG, série ou documentação? Aperte <code>Ctrl+Shift+C</code> (ou clique em <b>Capturar</b> no topo) — você pode digitar o trecho ou colar um print com <code>Ctrl+V</code> (OCR local). Salve na Caixa de Entrada sem quebrar o ritmo do jogo e, no dia seguinte, transforme em cartão Anki, análise no Decodificador ou texto no Leitor.
                  </p>
                </div>
              </div>

              {/* 4. CONSTÂNCIA SEM CULPA E PROGRESSÃO REAL */}
              <div className="settings-section">
                <div className="row-between" style={{ marginBottom: 6 }}>
                  <strong style={{ fontSize: 15 }}>4. Como manter constância o ano todo (sem burnout)</strong>
                  {onOpenSchedule && (
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => {
                        onClose();
                        onOpenSchedule();
                      }}
                    >
                      Abrir Trilha 2027 <ArrowRight size={13} />
                    </button>
                  )}
                </div>
                <div className="flat-list" style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                  <div className="flat-list-row">
                    <b>Dia corrido?</b> Troque para o modo <b>Express (25 min)</b> em Hoje — manter o contato diário curto vale muito mais que pular e tentar compensar depois.
                  </div>
                  <div className="flat-list-row">
                    <b>Perdeu dias ou vai viajar?</b> O site nunca acumula horas atrasadas num só dia. Em viagens ou férias, registre o período em <b>Aprender → Trilha 2027 → Pausas Planejadas</b> para proteger sua constância e não contar aqueles dias como atraso.
                  </div>
                  <div className="flat-list-row">
                    <b>Reduza o português aos poucos:</b> à medida que chegar ao B1/B2, mude o <b>Apoio em tradução</b> (aqui em Preferências) para <i>Reduzido (borrado)</i> e depois <i>Mínimo</i>, e avance gradualmente o idioma da interface.
                  </div>
                  <div className="flat-list-row">
                    <b>Acompanhe evolução real:</b> em <b>Evolução</b>, separe esforço (tempo real) de domínio comprovado (habilidades testadas em questões inéditas e dias diferentes). Faça a avaliação mensal no fim de cada mês e o Desafio Mensal de Autonomia para medir sua independência real.
                  </div>
                </div>
              </div>

              {/* 5. ATALHOS DE TECLADO */}
              <div className="settings-section">
                <strong style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <Keyboard size={15} /> 5. Atalhos de teclado úteis
                </strong>
                <div className="grid-even" style={{ fontSize: 12.5 }}>
                  <div className="flat-list">
                    <div className="flat-list-row row-between">
                      <span>Busca global (aulas, textos, Anki, glossário)</span>
                      <code>Ctrl + K</code>
                    </div>
                    <div className="flat-list-row row-between">
                      <span>Captura rápida de vocabulário ou print</span>
                      <code>Ctrl + Shift + C</code>
                    </div>
                    <div className="flat-list-row row-between">
                      <span>Anki: virar cartão / avaliar</span>
                      <span><code>Espaço</code> · <code>1</code>–<code>4</code></span>
                    </div>
                  </div>
                  <div className="flat-list">
                    <div className="flat-list-row row-between">
                      <span>Legendas e Player: reproduzir / pausar</span>
                      <code>Espaço</code>
                    </div>
                    <div className="flat-list-row row-between">
                      <span>Legendas e Player: alternar tradução PT / Loop</span>
                      <span><code>T</code> · <code>L</code></span>
                    </div>
                    <div className="flat-list-row row-between">
                      <span>Legendas e Player: fala anterior / próxima</span>
                      <span><code>←</code> · <code>→</code></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 6. MULTI-DISPOSITIVO E BACKUPS */}
              <div className="settings-section">
                <strong style={{ fontSize: 15, display: 'block', marginBottom: 6 }}>
                  6. Casa, trabalho, celular e segurança dos dados
                </strong>
                <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                  Seu progresso sincroniza automaticamente entre computador e celular somando atividades independentes (ex.: 20 min no PC + 30 min no celular = 50 min, sem sobrescrever). Mesmo offline, tudo fica salvo no dispositivo e sobe assim que a conexão voltar. Como boa prática, exporte um backup <b>.JSON</b> uma vez por mês na aba <b>Preferências e Backups</b>.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
