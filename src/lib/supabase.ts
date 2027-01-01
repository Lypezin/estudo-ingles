import type { AppState } from '../types';
import type { CloudPullResult, CloudPushResult } from './syncController';

const CONFIG_KEY = 'lexis2027_sb_personal_cfg';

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

const DEVICE = 'ingles2027_connected';
const listeners = new Set<(connected: boolean) => void>();
let connected = false;
let initialized = false;
let epoch = 0;
export const hasSyncSession = () => connected;
export const syncProjectUrl = () => import.meta.env.VITE_SUPABASE_URL?.trim() || window.location.origin;

function publish(value: boolean) {
  if (connected !== value) epoch++;
  connected = value;
  try {
    if (value) {
      localStorage.setItem(DEVICE, '1');
      localStorage.removeItem(CONFIG_KEY);
    } else localStorage.removeItem(DEVICE);
  } catch { /* Cookie remains authoritative. */ }
  listeners.forEach(listener => listener(value));
}

async function request(body: object) {
  const response = await fetch('/api/sync', {
    method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
    headers: { 'X-Lexis-Sync': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401) publish(false);
    throw new Error(isRecord(result) && typeof result.error === 'string' ? result.error : 'Sincronização indisponível.');
  }
  return result;
}

async function initialize() {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('sync');
  let remembered = false;
  try { remembered = localStorage.getItem(DEVICE) === '1'; } catch { /* optional */ }
  if (!token && !remembered && !import.meta.env.PROD) return publish(false);
  try {
    if (token) await request({ action: 'connect', token });
    const session = await request({ action: 'session' });
    if (!isRecord(session) || typeof session.connected !== 'boolean') throw new Error('Sessão inválida');
    if (token && !session.connected) throw new Error('Cookie indisponível');
    if (token) history.replaceState(history.state, '', location.pathname + location.search);
    publish(session.connected);
  } catch {
    if (token) window.alert('Falha ao conectar. Confira o link privado e a conexão e recarregue a página.');
    publish(remembered);
  }
}

export function subscribeSyncAuth(listener: (connected: boolean) => void) {
  listeners.add(listener);
  listener(connected);
  if (!initialized) {
    initialized = true;
    void initialize();
    window.addEventListener('hashchange', () => {
      if (location.hash.startsWith('#sync=')) void initialize();
    });
  }
  return () => { listeners.delete(listener); };
}

export async function signOutSync() {
  await request({ action: 'disconnect' });
  publish(false);
}

async function syncRequest(body: object) {
  const start = epoch;
  if (!connected) throw new Error('Abra seu link privado para sincronizar.');
  const result = await request(body);
  if (epoch !== start) throw new Error('Dispositivo desconectado.');
  return result;
}

export async function pullPersonalCloud(): Promise<CloudPullResult> {
  const data = await syncRequest({ action: 'pull' });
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

export async function pushPersonalCloud(state: AppState, expectedRev: number): Promise<CloudPushResult> {
  if (!validRevision(expectedRev)) throw new Error('Revisão esperada inválida.');
  const updatedAt = state.updatedAt;
  const data = await syncRequest({ action: 'push', state, expectedRev });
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
