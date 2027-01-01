import { createClient } from '@supabase/supabase-js';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const MAX_BODY_BYTES = 4 * 1024 * 1024;
const SESSION_TTL_SECONDS = 365 * 24 * 60 * 60;
const COOKIE_NAME = '__Host-lexis_sync';

function reply(res, status, body) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Vary', 'Cookie, X-Lexis-Sync');
  return res.status(status).json(body);
}

function parseBody(req) {
  let body = req.body;
  if (typeof body === 'string') {
    if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) return null;
    try { body = JSON.parse(body); } catch { return null; }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  try {
    if (Buffer.byteLength(JSON.stringify(body), 'utf8') > MAX_BODY_BYTES) return null;
  } catch { return null; }
  return body;
}

function validLinkToken(value) {
  return typeof value === 'string' && value.length >= 64 && value.length % 2 === 0 && /^[a-f\d]+$/i.test(value);
}

function sessionKey(linkToken) {
  return createHmac('sha256', Buffer.from(linkToken, 'hex'))
    .update('lexis-sync-session-v1')
    .digest();
}

function signSession(linkToken, issuedAt, expiresAt, nonce) {
  const message = `v1.${issuedAt}.${expiresAt}.${nonce}`;
  return createHmac('sha256', sessionKey(linkToken)).update(message).digest('hex');
}

function createSession(linkToken) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + SESSION_TTL_SECONDS;
  const nonce = randomBytes(16).toString('hex');
  const signature = signSession(linkToken, issuedAt, expiresAt, nonce);
  return { value: `v1.${issuedAt}.${expiresAt}.${nonce}.${signature}`, expiresAt };
}

function readCookie(req) {
  const header = typeof req.headers?.cookie === 'string' ? req.headers.cookie : '';
  for (const part of header.split(';')) {
    const item = part.trim();
    const separator = item.indexOf('=');
    if (separator < 0 || item.slice(0, separator) !== COOKIE_NAME) continue;
    return item.slice(separator + 1);
  }
  return '';
}

function hasValidSession(req, linkToken) {
  const value = readCookie(req);
  const match = /^v1\.(\d{10})\.(\d{10})\.([a-f\d]{32})\.([a-f\d]{64})$/i.exec(value);
  if (!match) return false;
  const issuedAt = Number(match[1]);
  const expiresAt = Number(match[2]);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expiresAt) || issuedAt > now + 60 ||
      expiresAt <= now || expiresAt - issuedAt !== SESSION_TTL_SECONDS) return false;
  const expected = Buffer.from(signSession(linkToken, issuedAt, expiresAt, match[3]), 'hex');
  const received = Buffer.from(match[4], 'hex');
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function hasValidDate(value) {
  return typeof value === 'string' && Number.isFinite(new Date(value).getTime());
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Vary', 'Cookie, X-Lexis-Sync');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(res, 405, { error: 'Método não permitido.' });
  }
  if (req.headers?.['x-lexis-sync'] !== '1') {
    return reply(res, 403, { error: 'Requisição não autorizada.' });
  }

  const linkToken = process.env.SYNC_LINK_TOKEN?.trim();
  if (!validLinkToken(linkToken)) return reply(res, 500, { error: 'Sincronização indisponível.' });

  const body = parseBody(req);
  if (!body || typeof body.action !== 'string') return reply(res, 400, { error: 'Requisição inválida.' });

  if (body.action === 'connect') {
    if (typeof body.token !== 'string' || !validLinkToken(body.token)) {
      return reply(res, 403, { error: 'Link de conexão inválido.' });
    }
    const expected = Buffer.from(linkToken, 'hex');
    const provided = Buffer.from(body.token, 'hex');
    if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
      return reply(res, 403, { error: 'Link de conexão inválido.' });
    }
    const session = createSession(linkToken);
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=${session.value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}`);
    return reply(res, 200, { connected: true });
  }

  if (body.action === 'session') {
    return reply(res, 200, { connected: hasValidSession(req, linkToken) });
  }

  if (body.action === 'disconnect') {
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`);
    return reply(res, 200, { connected: false });
  }

  if (body.action !== 'pull' && body.action !== 'push') {
    return reply(res, 400, { error: 'Requisição inválida.' });
  }
  if (!hasValidSession(req, linkToken)) return reply(res, 401, { error: 'Conecte este dispositivo para sincronizar.' });

  if (body.action === 'push') {
    if (!body.state || typeof body.state !== 'object' || Array.isArray(body.state) ||
        !hasValidDate(body.state.updatedAt) || !Number.isSafeInteger(body.expectedRev) || body.expectedRev < 0) {
      return reply(res, 400, { error: 'Snapshot ou revisão inválida.' });
    }
  }

  const url = process.env.VITE_SUPABASE_URL?.trim();
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY?.trim();
  const syncSecret = process.env.SYNC_SECRET?.trim();
  if (!url || !anonKey || !syncSecret) return reply(res, 500, { error: 'Sincronização indisponível.' });
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== 'https:' || !parsedUrl.hostname || parsedUrl.username || parsedUrl.password || parsedUrl.search || parsedUrl.hash) {
      return reply(res, 500, { error: 'Sincronização indisponível.' });
    }
  } catch {
    return reply(res, 500, { error: 'Sincronização indisponível.' });
  }

  try {
    const client = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const rpc = body.action === 'pull'
      ? await client.rpc('lexis_pull', { p_secret: syncSecret })
      : await client.rpc('lexis_push', {
          p_secret: syncSecret,
          p_payload: body.state,
          p_updated_at: body.state.updatedAt,
          p_expected_rev: body.expectedRev
        });
    if (rpc.error) {
      const missingCas = body.action === 'push' && /p_expected_rev|lexis_push/i.test(rpc.error.message || '');
      return reply(res, 502, {
        error: missingCas
          ? 'A sincronização segura precisa da migration 003_atomic_cas_sync.sql no Supabase.'
          : 'Não foi possível concluir a sincronização.'
      });
    }
    if (!rpc.data || typeof rpc.data !== 'object' || Array.isArray(rpc.data)) {
      return reply(res, 502, { error: 'Resposta inválida do serviço de sincronização.' });
    }
    return reply(res, 200, rpc.data);
  } catch {
    return reply(res, 502, { error: 'Não foi possível concluir a sincronização.' });
  }
}
