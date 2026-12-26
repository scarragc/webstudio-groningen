import { HttpError } from './util.js';

export const COOKIE = 'wsg_admin_session';
const SESSION_SECONDS = 8 * 60 * 60;
const MAX_ITERATIONS = 100000; // bovengrens van Cloudflare Workers
const enc = new TextEncoder();

const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toB64Url = (s) => s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64Url = (s) => fromB64(s.replace(/-/g, '+').replace(/_/g, '/'));

export function constantTimeEqual(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ (b[i % (b.length || 1)] || 0);
  return diff === 0;
}

async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}

// Formaat: pbkdf2-sha256$<iteraties>$<salt b64>$<hash b64>
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2-sha256$${MAX_ITERATIONS}$${toB64(salt)}$${toB64(await pbkdf2(password, salt, MAX_ITERATIONS))}`;
}

export async function verifyPassword(password, stored) {
  const [scheme, iterations, salt, hash] = String(stored).trim().split('$');
  const n = Number(iterations);
  if (scheme !== 'pbkdf2-sha256' || !(n >= 1 && n <= MAX_ITERATIONS) || !salt || !hash) {
    throw new HttpError(503, 'Wachtwoordconfiguratie is ongeldig.');
  }
  return constantTimeEqual(await pbkdf2(password, fromB64(salt), n), fromB64(hash));
}

function sessionSecret(env) {
  if (!env.ADMIN_SESSION_SECRET || env.ADMIN_SESSION_SECRET.length < 64) {
    throw new HttpError(503, 'Beheer is nog niet geconfigureerd.');
  }
  return env.ADMIN_SESSION_SECRET;
}

export async function hmac(env, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(sessionSecret(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toB64Url(toB64(await crypto.subtle.sign('HMAC', key, enc.encode(message))));
}

// Een wachtwoord dat in D1 is ingesteld gaat voor op het secret.
export async function currentPasswordHash(env) {
  const row = await env.DB.prepare("SELECT value FROM admin_settings WHERE key = 'password_hash'").first();
  const hash = row ? row.value : env.ADMIN_PASSWORD_HASH;
  if (!hash) throw new HttpError(503, 'Beheer is nog niet geconfigureerd.');
  return hash;
}

const passwordVersion = async (env, hash) => (await hmac(env, `pw:${hash}`)).slice(0, 16);

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;

export const clearCookie = () => cookie('', 0);

export async function sessionCookie(env, hash) {
  const payload = toB64Url(btoa(JSON.stringify({
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
    pv: await passwordVersion(env, hash)
  })));
  return cookie(`${payload}.${await hmac(env, `session:${payload}`)}`, SESSION_SECONDS);
}

export async function requireSession(request, env) {
  const denied = new HttpError(401, 'Niet ingelogd.');
  const match = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!match) throw denied;
  const [payload, signature, extra] = match[1].split('.');
  if (!payload || !signature || extra !== undefined) throw denied;
  if (!constantTimeEqual(enc.encode(signature), enc.encode(await hmac(env, `session:${payload}`)))) throw denied;
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(fromB64Url(payload)));
  } catch {
    throw denied;
  }
  if (!(data.exp > Date.now() / 1000)) throw denied;
  // Na een wachtwoordwijziging vervallen alle oudere sessies.
  if (data.pv !== await passwordVersion(env, await currentPasswordHash(env))) throw denied;
}

export async function ipBucket(request, env, prefix) {
  const ip = request.headers.get('CF-Connecting-IP') || 'onbekend';
  return `${prefix}:${(await hmac(env, `ip:${ip}`)).slice(0, 22)}`;
}

// Registreert eerst de poging en telt daarna, zodat parallelle verzoeken de limiet niet omzeilen.
export async function rateLimit(env, limits, windowSeconds) {
  const now = Math.floor(Date.now() / 1000);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM rate_events WHERE created_at < ?').bind(now - 86400),
    ...limits.map(([bucket]) => env.DB.prepare('INSERT INTO rate_events (bucket, created_at) VALUES (?, ?)').bind(bucket, now))
  ]);
  for (const [bucket, max] of limits) {
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM rate_events WHERE bucket = ? AND created_at > ?')
      .bind(bucket, now - windowSeconds).first();
    if (n > max) {
      throw new HttpError(429, 'Te veel pogingen. Probeer het later opnieuw.', { 'Retry-After': String(windowSeconds) });
    }
  }
}

export async function checkPasswordLimited(request, env, password) {
  const bucket = await ipBucket(request, env, 'login');
  await rateLimit(env, [[bucket, 5], ['login:all', 100]], 900);
  const hash = await currentPasswordHash(env);
  const ok = typeof password === 'string' && password.length > 0 && password.length <= 200 &&
    await verifyPassword(password, hash);
  if (ok) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM rate_events WHERE bucket = ?').bind(bucket),
      env.DB.prepare("DELETE FROM rate_events WHERE id = (SELECT MAX(id) FROM rate_events WHERE bucket = 'login:all')")
    ]);
  }
  return ok ? hash : null;
}
