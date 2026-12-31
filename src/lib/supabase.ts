import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState } from '../types';
import type { CloudPullResult, CloudPushResult } from './syncController';

const CONFIG_KEY = 'lexis2027_sb_personal_cfg';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  syncSecret: string;
}

export function getSavedSupabaseConfig(): SupabaseConfig | null {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
  const envSecret = (import.meta.env.VITE_SYNC_SECRET as string | undefined)?.trim();

  if (envUrl && envKey && envSecret) {
    return {
      url: envUrl,
      anonKey: envKey,
      syncSecret: envSecret
    };
  }
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
    if (parsed.url && parsed.anonKey && parsed.syncSecret) {
      return {
        url: parsed.url.trim(),
        anonKey: parsed.anonKey.trim(),
        syncSecret: parsed.syncSecret.trim()
      };
    }
  } catch {
    // ignore
  }
  return null;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): { client: SupabaseClient; secret: string } | null {
  const cfg = getSavedSupabaseConfig();
  if (!cfg) return null;
  if (!cachedClient) {
    cachedClient = createClient(cfg.url, cfg.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  }
  return { client: cachedClient, secret: cfg.syncSecret };
}

export async function pullPersonalCloud(): Promise<CloudPullResult> {
  const ctx = getSupabaseClient();
  if (!ctx) throw new Error('not_configured');
  const { data, error } = await ctx.client.rpc('lexis_pull', { p_secret: ctx.secret });
  if (error) throw error;
  const row = data as { payload?: AppState; updated_at?: string; rev?: number } | null;
  const rev = typeof row?.rev === 'number' && Number.isFinite(row.rev) ? row.rev : (row?.payload?.rev ?? 0);
  if (!row || !row.payload || Object.keys(row.payload).length === 0) {
    return { payload: null, updatedAt: row?.updated_at ?? null, rev };
  }
  return {
    payload: row.payload,
    updatedAt: row.updated_at ?? row.payload.updatedAt ?? null,
    rev
  };
}

export async function pushPersonalCloud(state: AppState, expectedRev?: number): Promise<CloudPushResult> {
  const ctx = getSupabaseClient();
  if (!ctx) throw new Error('not_configured');

  const updatedAt = state.updatedAt || new Date().toISOString();
  const args: Record<string, unknown> = {
    p_secret: ctx.secret,
    p_payload: state,
    p_updated_at: updatedAt
  };
  if (typeof expectedRev === 'number' && Number.isFinite(expectedRev)) {
    args.p_expected_rev = expectedRev;
  }

  let { data, error } = await ctx.client.rpc('lexis_push', args);

  // Compatibilidade temporária se o banco remoto ainda estiver na migration 002 (3 parâmetros)
  if (
    error &&
    'p_expected_rev' in args &&
    (error.code === 'PGRST202' || /lexis_push|p_expected_rev/i.test(error.message || ''))
  ) {
    const fallback = await ctx.client.rpc('lexis_push', {
      p_secret: ctx.secret,
      p_payload: state,
      p_updated_at: updatedAt
    });
    data = fallback.data;
    error = fallback.error;
  }

  if (error) throw error;

  const res = data as
    | {
        ok?: boolean;
        conflict?: boolean;
        rev?: number;
        payload?: Partial<AppState> | null;
        updated_at?: string | null;
      }
    | null;

  if (res && res.ok === false && res.conflict === true) {
    return {
      ok: false,
      conflict: true,
      rev: typeof res.rev === 'number' ? res.rev : (expectedRev ?? 0) + 1,
      payload: res.payload && Object.keys(res.payload).length > 0 ? res.payload : null,
      updatedAt: res.updated_at ?? null
    };
  }

  return {
    ok: true,
    rev: typeof res?.rev === 'number' ? res.rev : (expectedRev ?? state.rev ?? 0) + 1,
    updatedAt: res?.updated_at ?? updatedAt
  };
}
