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
  Trash2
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
import {
  clearOfflineLookupCache,
  getStorageStats,
  listSavedEpubBooks,
  type OfflineStorageStats
} from '../lib/localDb';
import type { ParsedEpubBook } from '../lib/epubParser';
import { downloadTextFile, speakEnglish } from '../lib/utils';

interface Props {
  open: boolean;
  state: AppState;
  syncStatus: SyncStatus;
  lastSyncAt: string | null;
  hasSafetyBackup?: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onApplyBackupImport: (parsedState: Partial<AppState>, mode: 'merge' | 'replace', epubBooks?: ParsedEpubBook[]) => void;
  onRestorePreviousBackup?: () => void;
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
  onSyncNow,
  onNotify
}: Props) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [backupPreview, setBackupPreview] = useState<BackupPreview | null>(null);
  const [backupError, setBackupError] = useState<string>('');
  const [storageStats, setStorageStats] = useState<OfflineStorageStats>({
    localStorageKb: 0,
    cacheEntries: 0,
    epubCount: 0,
    epubChapters: 0
  });
  const [loadingStorage, setLoadingStorage] = useState(false);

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
      const epubs = await listSavedEpubBooks();
      const json = buildBackupJson(state, epubs);
      const dateTag = saoPauloTodayISO();
      downloadTextFile(json, `ingles-2027-backup-completo-epubs-${dateTag}.json`, 'application/json;charset=utf-8');
      onNotify(`Backup completo exportado (+${epubs.length} livro(s) EPUB do IndexedDB).`);
    } catch {
      onNotify('Não foi possível ler os livros EPUB do IndexedDB.');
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

  const syncLabel =
    syncStatus === 'synced' ? 'Sincronizado na nuvem' :
    syncStatus === 'syncing' || syncStatus === 'connecting' ? 'Sincronizando...' :
    syncStatus === 'offline' ? 'Offline (fila local ativa)' :
    syncStatus === 'error' ? 'Erro de rede (salvo localmente)' :
    'Somente armazenamento local';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide settings-modal" role="dialog" aria-modal="true" aria-label="Configurações do Estudo" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div>
            <span className="kpi-label" style={{ color: 'var(--brand)' }}>PREFERÊNCIAS, SINCRONIZAÇÃO &amp; BACKUPS</span>
            <h2 style={{ fontSize: 22 }}>Configurações do Estudo</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar configurações">
            <X size={16} />
          </button>
        </div>

        <div className="settings-scroll">
          {/* 1. APARÊNCIA E IDIOMA */}
          <div className="card-soft" style={{ marginBottom: 12 }}>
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
          <div className="card-soft" style={{ marginBottom: 12 }}>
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
          <div className="card-soft" style={{ marginBottom: 12 }}>
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>Metas, Anki, Dias de Descanso e Etapas</strong>
            <div className="grid-even" style={{ marginBottom: 10 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Limite diário de cartões novos no Anki</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  className="input"
                  value={s.dailyNewCardLimit}
                  onChange={(e) => onUpdateSettings({ dailyNewCardLimit: Math.max(1, Number(e.target.value) || 10) })}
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
                  value={s.vocabGoal}
                  onChange={(e) => onUpdateSettings({ vocabGoal: Math.max(300, Number(e.target.value) || 1500) })}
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
          <div className="card-soft" style={{ marginBottom: 12 }}>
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

            <div className="row-gap" style={{ marginBottom: 12 }}>
              <button className="btn btn-primary btn-sm" onClick={handleExportJson}>
                <Download size={14} /> Exportar Backup (.JSON)
              </button>
              {storageStats.epubCount > 0 && (
                <button className="btn btn-soft btn-sm" onClick={() => void handleExportFullWithEpubs()}>
                  <Download size={14} /> Exportar Completo (+ {storageStats.epubCount} EPUB)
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
                      onApplyBackupImport(backupPreview.parsedState, 'merge', backupPreview.epubBooks);
                      setBackupPreview(null);
                    }}
                  >
                    Mesclar preservando dados locais (Recomendado)
                  </button>
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      onApplyBackupImport(backupPreview.parsedState, 'replace', backupPreview.epubBooks);
                      setBackupPreview(null);
                    }}
                  >
                    Substituir completamente (salva cópia automática antes)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 5. SAÚDE DO ARMAZENAMENTO OFFLINE & CACHE DE DICIONÁRIO */}
          <div className="card-soft">
            <div className="row-between" style={{ marginBottom: 10 }}>
              <div>
                <span className="kpi-label" style={{ color: 'var(--brand)' }}>SAÚDE DO ARMAZENAMENTO OFFLINE</span>
                <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <HardDrive size={14} color="var(--brand)" /> Armazenamento Local &amp; Cache Offline
                </strong>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => void handleClearLookupCache()}
              >
                <Trash2 size={13} /> Limpar cache de traduções
              </button>
            </div>

            <div className="grid-3-resp" style={{ marginBottom: 8 }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
                <div className="kpi-label">localStorage</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {loadingStorage ? '…' : `${storageStats.localStorageKb.toFixed(1)} KB`}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Progresso e preferências</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
                <div className="kpi-label">Livros .EPUB (IndexedDB)</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {loadingStorage ? '…' : `${storageStats.epubCount} livro${storageStats.epubCount === 1 ? '' : 's'}`}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  {loadingStorage ? 'Carregando…' : `${storageStats.epubChapters} capítulo${storageStats.epubChapters === 1 ? '' : 's'} offline`}
                </div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
                <div className="kpi-label">Cache de Dicionário</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {loadingStorage ? '…' : `${storageStats.cacheEntries} entrada${storageStats.cacheEntries === 1 ? '' : 's'}`}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Consultas e traduções</div>
              </div>
            </div>

            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              Limpar o cache remove apenas traduções e consultas temporárias de dicionário; suas sessões, Anki e dicionário pessoal permanecem intactos.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
