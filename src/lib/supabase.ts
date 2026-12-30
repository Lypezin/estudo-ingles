import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState } from '../types';

const CONFIG_KEY = 'lexis2027_sb_personal_cfg';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  syncSecret: string;
}

export function getSavedSupabaseConfig(): SupabaseConfig | null {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const envSecret = import.meta.env.VITE_SYNC_SECRET as string | undefined;

  if (envUrl && envKey && envSecret) {
    return {
      url: envUrl.trim(),
      anonKey: envKey.trim(),
      syncSecret: envSecret.trim()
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

export function saveSupabaseConfig(cfg: SupabaseConfig | null): void {
  if (!cfg) {
    localStorage.removeItem(CONFIG_KEY);
    cachedClient = null;
    return;
  }
  localStorage.setItem(
    CONFIG_KEY,
    JSON.stringify({
      url: cfg.url.trim(),
      anonKey: cfg.anonKey.trim(),
      syncSecret: cfg.syncSecret.trim()
    })
  );
  cachedClient = null;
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

export async function pullPersonalCloud(): Promise<{ payload: AppState | null; updatedAt: string | null }> {
  const ctx = getSupabaseClient();
  if (!ctx) throw new Error('not_configured');
  const { data, error } = await ctx.client.rpc('lexis_pull', { p_secret: ctx.secret });
  if (error) throw error;
  const row = data as { payload?: AppState; updated_at?: string } | null;
  if (!row || !row.payload || Object.keys(row.payload).length === 0) {
    return { payload: null, updatedAt: row?.updated_at ?? null };
  }
  return { payload: row.payload, updatedAt: row.updated_at ?? row.payload.updatedAt ?? null };
}

export async function pushPersonalCloud(state: AppState): Promise<void> {
  const ctx = getSupabaseClient();
  if (!ctx) throw new Error('not_configured');
  const { error } = await ctx.client.rpc('lexis_push', {
    p_secret: ctx.secret,
    p_payload: state,
    p_updated_at: state.updatedAt || new Date().toISOString()
  });
  if (error) throw error;
}
