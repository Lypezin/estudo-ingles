import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState } from '../types';
import type { CloudPullResult, CloudPushResult } from './syncController';

const CONFIG_KEY = 'lexis2027_sb_personal_cfg';

export function normalizeSupabaseUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const parsed = new URL(value.trim());
    const isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]' || parsed.hostname === '::1';
    if ((parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocalHost)) ||
        !parsed.hostname || parsed.username || parsed.password || parsed.search || parsed.hash ||
        (parsed.pathname !== '/' && parsed.pathname !== '')) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function sameSupabaseUrl(left: unknown, right: unknown): boolean {
  const normalizedLeft = normalizeSupabaseUrl(left);
  const normalizedRight = normalizeSupabaseUrl(right);
  return Boolean(normalizedLeft && normalizedRight && normalizedLeft === normalizedRight);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function validRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function validUpdatedAt(value: unknown): value is string | null | undefined {
  return value === null || value === undefined ||
    (typeof value === 'string' && Number.isFinite(new Date(value).getTime()));
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  syncSecret: string;
}

export function getSavedSupabaseConfig(): SupabaseConfig | null {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
  let saved: Partial<SupabaseConfig> = {};
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const value = parsed as Record<string, unknown>;
        saved = {
          url: typeof value.url === 'string' ? value.url.trim() : undefined,
          anonKey: typeof value.anonKey === 'string' ? value.anonKey.trim() : undefined,
          syncSecret: typeof value.syncSecret === 'string' ? value.syncSecret.trim() : undefined
        };
      }
    }
  } catch {
    // ignore
  }

  // URL and anon key are public application config. The sync secret is a
  // per-user credential and must only ever come from local storage.
  const selectedUrl = envUrl || saved.url;
  const url = normalizeSupabaseUrl(selectedUrl);
  const anonKey = envKey || saved.anonKey;
  const syncSecret = saved.syncSecret;
  if (!url || !anonKey || !syncSecret) return null;
  // A locally saved sync secret is bound to the URL where it was entered.
  // Never forward it if a build-time URL points at another host.
  if (envUrl && (!saved.url || !sameSupabaseUrl(envUrl, saved.url))) return null;
  return { url, anonKey, syncSecret };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  const normalized = {
    url: normalizeSupabaseUrl(config.url) || '',
    anonKey: typeof config.anonKey === 'string' ? config.anonKey.trim() : '',
    syncSecret: typeof config.syncSecret === 'string' ? config.syncSecret.trim() : ''
  };
  if (!normalized.url || !normalized.anonKey || !normalized.syncSecret) {
    throw new Error('Informe uma URL Supabase HTTPS válida, a chave pública anon e o segredo pessoal de sincronização.');
  }
  localStorage.setItem(CONFIG_KEY, JSON.stringify(normalized));
}

let cachedClient: SupabaseClient | null = null;
let cachedClientConfig = '';

export function getSupabaseClient(): { client: SupabaseClient; secret: string } | null {
  const cfg = getSavedSupabaseConfig();
  if (!cfg) return null;
  const clientConfig = `${cfg.url}\n${cfg.anonKey}`;
  if (!cachedClient || cachedClientConfig !== clientConfig) {
    try {
      cachedClient = createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
      cachedClientConfig = clientConfig;
    } catch {
      cachedClient = null;
      cachedClientConfig = '';
      return null;
    }
  }
  return { client: cachedClient, secret: cfg.syncSecret };
}

export async function pullPersonalCloud(): Promise<CloudPullResult> {
  const ctx = getSupabaseClient();
  if (!ctx) throw new Error('not_configured');
  const { data, error } = await ctx.client.rpc('lexis_pull', { p_secret: ctx.secret });
  if (error) throw error;
  if (!isRecord(data)) throw new Error('Resposta inválida do Supabase ao ler a sincronização.');
  const row = data;
  const payload = row.payload;
  if (payload !== null && payload !== undefined && !isRecord(payload)) {
    throw new Error('Resposta inválida do Supabase: snapshot não é um objeto.');
  }
  if (!validUpdatedAt(row.updated_at)) throw new Error('Resposta inválida do Supabase: data de sincronização inválida.');
  const payloadRev = isRecord(payload) ? payload.rev : undefined;
  if (row.rev === undefined && payloadRev !== undefined && !validRevision(payloadRev)) {
    throw new Error('Resposta inválida do Supabase: revisão do snapshot inválida.');
  }
  const revision = row.rev === undefined ? (validRevision(payloadRev) ? payloadRev : 0) : row.rev;
  if (!validRevision(revision)) throw new Error('Resposta inválida do Supabase: revisão inválida.');
  if (!isRecord(payload) || Object.keys(payload).length === 0) {
    return { payload: null, updatedAt: row.updated_at ?? null, rev: revision };
  }
  return {
    payload: payload as Partial<AppState>,
    updatedAt: row.updated_at ?? (typeof payload.updatedAt === 'string' ? payload.updatedAt : null),
    rev: revision
  };
}

export async function pushPersonalCloud(state: AppState, expectedRev?: number): Promise<CloudPushResult> {
  const ctx = getSupabaseClient();
  if (!ctx) throw new Error('not_configured');
  if (expectedRev !== undefined && !validRevision(expectedRev)) {
    throw new Error('Revisão esperada inválida; sincronização cancelada.');
  }

  const updatedAt = state.updatedAt || new Date().toISOString();
  const args: Record<string, unknown> = {
    p_secret: ctx.secret,
    p_payload: state,
    p_updated_at: updatedAt
  };
  if (expectedRev !== undefined) {
    args.p_expected_rev = expectedRev;
  }

  const { data, error } = await ctx.client.rpc('lexis_push', args);

  if (error && 'p_expected_rev' in args &&
      (error.code === 'PGRST202' || /lexis_push|p_expected_rev/i.test(error.message || ''))) {
    throw new Error(
      'A sincronização segura precisa da migration 003_atomic_cas_sync.sql no Supabase. Aplique a migration e tente novamente.'
    );
  }

  if (error) throw error;

  if (!isRecord(data)) throw new Error('Resposta inválida do Supabase ao gravar a sincronização.');
  const res = data;

  if (res.ok === false && res.conflict === true) {
    if (!validRevision(res.rev)) throw new Error('Resposta inválida do Supabase: revisão de conflito inválida.');
    if (res.payload !== null && res.payload !== undefined && !isRecord(res.payload)) {
      throw new Error('Resposta inválida do Supabase: snapshot de conflito inválido.');
    }
    if (!validUpdatedAt(res.updated_at)) throw new Error('Resposta inválida do Supabase: data de conflito inválida.');
    return {
      ok: false,
      conflict: true,
      rev: res.rev,
      payload: isRecord(res.payload) && Object.keys(res.payload).length > 0 ? res.payload as Partial<AppState> : null,
      updatedAt: res.updated_at ?? null
    };
  }

  if (res.ok !== true) throw new Error('Resposta inválida do Supabase: gravação não confirmada.');
  if (res.rev !== undefined && !validRevision(res.rev)) throw new Error('Resposta inválida do Supabase: revisão inválida.');
  if (!validUpdatedAt(res.updated_at)) throw new Error('Resposta inválida do Supabase: data de gravação inválida.');

  return {
    ok: true,
    rev: validRevision(res.rev) ? res.rev : (expectedRev ?? state.rev ?? 0) + 1,
    updatedAt: res.updated_at ?? updatedAt
  };
}
