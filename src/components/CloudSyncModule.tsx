import { useState } from 'react';
import { Cloud, CloudOff, Download, Upload, RefreshCw, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import type { AppState, SyncStatus } from '../types';
import { getSavedSupabaseConfig, saveSupabaseConfig } from '../lib/supabase';
import { downloadTextFile } from '../lib/utils';

interface Props {
  state: AppState;
  syncStatus: SyncStatus;
  lastSyncAt: string | null;
  onPushCloud: () => void;
  onPullCloud: () => void;
  onReconnect: () => void;
  onImportJson: (raw: string) => void;
  onResetAll: () => void;
  onNotify: (msg: string) => void;
}

export function CloudSyncModule({
  state,
  syncStatus,
  lastSyncAt,
  onPushCloud,
  onPullCloud,
  onReconnect,
  onImportJson,
  onResetAll,
  onNotify
}: Props) {
  const existing = getSavedSupabaseConfig();
  const hasEnv = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY && import.meta.env.VITE_SYNC_SECRET);

  const [sbUrl, setSbUrl] = useState(existing?.url || 'https://kdipuxmnastnyqofktzj.supabase.co');
  const [sbKey, setSbKey] = useState(existing?.anonKey || '');
  const [sbSecret, setSbSecret] = useState(existing?.syncSecret || '');

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sbUrl.trim() || !sbKey.trim() || !sbSecret.trim()) return;
    saveSupabaseConfig({ url: sbUrl, anonKey: sbKey, syncSecret: sbSecret });
    onReconnect();
    onNotify('Conexão privada salva! Sincronizando…');
  };

  const handleExportBackup = () => {
    const payload = { format: 'lexis27_v3', exportedAt: new Date().toISOString(), state };
    downloadTextFile(JSON.stringify(payload, null, 2), 'backup-lexis-2027.json');
    onNotify('Backup completo (.json) baixado!');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      onImportJson(await f.text());
    } catch {
      onNotify('Arquivo inválido. Use um backup JSON do Lexis 2027 ou do guia anterior.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <h2>Sincronização Pessoal Direta (Sem Login)</h2>
          <span className={`badge ${syncStatus === 'synced' ? 'b-ok' : syncStatus === 'error' ? 'b-exam' : 'b-neutral'}`}>
            {syncStatus === 'synced' ? (
              <><Cloud size={13} /> Sincronizado</>
            ) : (
              <><CloudOff size={13} /> {syncStatus === 'local' ? 'Modo Local' : syncStatus}</>
            )}
          </span>
        </div>

        <p style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 14 }}>
          Projeto privado de uso pessoal (<b>Luiz · 2027</b>): basta abrir em casa, no trabalho ou no celular que o progresso, os cartões FSRS, as notas e o mapa de calor sincronizam automaticamente via Supabase — sem precisar criar conta nem fazer login.
        </p>

        {existing ? (
          <div className="card-soft" style={{ marginBottom: 14 }}>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Workspace privado conectado</div>
                <strong style={{ fontSize: 16 }}>luiz-2027 · Supabase Cloud</strong>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {lastSyncAt
                    ? `Última sincronização: ${new Date(lastSyncAt).toLocaleTimeString('pt-BR')}`
                    : 'Sincronização automática ligada (também atualiza ao voltar para a aba).'}
                </div>
              </div>
              <span className="badge b-ok">Auto-Sync ON</span>
            </div>

            <div className="row-gap">
              <button className="btn btn-primary btn-sm" onClick={onPushCloud}>
                <ArrowUpFromLine size={14} /> Enviar p/ Nuvem
              </button>
              <button className="btn btn-soft btn-sm" onClick={onPullCloud}>
                <ArrowDownToLine size={14} /> Puxar da Nuvem
              </button>
              <button className="btn btn-ghost btn-sm" onClick={onReconnect}>
                <RefreshCw size={14} /> Reconectar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveConfig} className="card-soft" style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 15, marginBottom: 8 }}>Conectar seu Supabase neste navegador</h4>
            <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 10 }}>
              Quando publicado na Vercel/Cloudflare com as variáveis de ambiente, isso já vem preenchido automaticamente.
            </p>
            <div className="field">
              <label>Supabase Project URL</label>
              <input className="input" value={sbUrl} onChange={(e) => setSbUrl(e.target.value)} required />
            </div>
            <div className="field">
              <label>Publishable Key</label>
              <input className="input" value={sbKey} onChange={(e) => setSbKey(e.target.value)} placeholder="sb_publishable_..." required />
            </div>
            <div className="field">
              <label>Chave Pessoal de Sincronização (VITE_SYNC_SECRET)</label>
              <input className="input" type="password" value={sbSecret} onChange={(e) => setSbSecret(e.target.value)} placeholder="Cole sua chave pessoal" required />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">
              Ativar sincronização automática
            </button>
          </form>
        )}

        {!hasEnv && existing && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              saveSupabaseConfig(null);
              onReconnect();
            }}
          >
            Trocar configuração do Supabase
          </button>
        )}

        <div className="card-soft" style={{ marginTop: 12 }}>
          <h4 style={{ fontSize: 14.5, marginBottom: 6 }}>🌐 Publicar online grátis (Vercel / Cloudflare)</h4>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
            Importe o repositório <code>Lypezin/estudo-ingles</code> na Vercel e adicione estas 3 variáveis em <b>Settings → Environment Variables</b>:
          </p>
          <ul style={{ fontSize: 12.5, fontFamily: 'var(--font-mono)', paddingLeft: 18, margin: '8px 0 0', color: 'var(--brand-ink)' }}>
            <li>VITE_SUPABASE_URL</li>
            <li>VITE_SUPABASE_ANON_KEY</li>
            <li>VITE_SYNC_SECRET</li>
          </ul>
        </div>
      </div>

      {/* COLUNA DIREITA: BACKUP & RESET */}
      <div className="card">
        <h2>Backup Local &amp; Portabilidade</h2>
        <div className="card-soft" style={{ margin: '12px 0' }}>
          <h4 style={{ fontSize: 15, marginBottom: 6 }}>📦 Exportar ou Restaurar Cópia (.json)</h4>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginBottom: 10 }}>
            Além da sincronização na nuvem, você pode baixar uma cópia local quando quiser. Também importa backups do seu guia antigo (<code>ingles27rev</code> e <code>ingles27_v2</code>).
          </p>
          <div className="row-gap">
            <button className="btn btn-primary btn-sm" onClick={handleExportBackup}>
              <Download size={14} /> Baixar Backup (.json)
            </button>
            <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Importar Backup (.json)
              <input type="file" accept=".json,application/json" hidden onChange={handleImportFile} />
            </label>
          </div>
        </div>

        <div className="card-soft" style={{ borderColor: 'var(--err-soft)' }}>
          <h4 style={{ fontSize: 15, color: 'var(--err)', marginBottom: 6 }}>Zona de Reinício</h4>
          <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 10 }}>
            Zera sessões concluídas, revisões FSRS e notas (restaura os 120 cartões iniciais). Baixe um backup antes!
          </p>
          <button
            className="btn btn-err btn-sm"
            onClick={() => {
              if (window.confirm('Tem certeza que deseja zerar todo o progresso?')) onResetAll();
            }}
          >
            Reiniciar progresso
          </button>
        </div>
      </div>
    </div>
  );
}
