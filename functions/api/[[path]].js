import { HttpError, json, readJson } from '../_lib/util.js';
import {
  requireSession, checkPasswordLimited, sessionCookie, clearCookie, hashPassword, ipBucket, rateLimit
} from '../_lib/auth.js';
import { clients, invoices, intake, stats } from '../_lib/data.js';
import { statusCheck } from '../_lib/statuscheck.js';

// CSRF: muterende verzoeken alleen vanaf de eigen site.
function checkOrigin(request) {
  const origin = request.headers.get('Origin');
  const ok = origin ? origin === new URL(request.url).origin : request.headers.get('Sec-Fetch-Site') === 'same-origin';
  if (!ok) throw new HttpError(403, 'Verzoek geweigerd.');
}

async function publicIntake(request, env) {
  const body = await readJson(request, 40000);
  if (body.hp_veld) return json({ ok: true }, 201); // honeypot: bot krijgt geen signaal
  await rateLimit(env, [[await ipBucket(request, env, 'intake'), 5], ['intake:all', 50]], 3600);
  await intake.submit(env, body);
  return json({ ok: true }, 201);
}

async function route(request, env) {
  const url = new URL(request.url);
  const [, scope, resource, id, action, ...rest] = url.pathname.split('/').filter(Boolean);
  const method = request.method;
  const notFound = new HttpError(404, 'Niet gevonden.');
  const notAllowed = new HttpError(405, 'Methode niet toegestaan.');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) checkOrigin(request);
  if (!env.DB) throw new HttpError(503, 'Database is niet gekoppeld.');

  if (scope === 'intake' && !resource) {
    if (method !== 'POST') throw notAllowed;
    return publicIntake(request, env);
  }
  if (scope !== 'admin' || rest.length) throw notFound;

  if (resource === 'login' && !id) {
    if (method !== 'POST') throw notAllowed;
    const { password } = await readJson(request, 2000);
    const hash = await checkPasswordLimited(request, env, password);
    if (!hash) throw new HttpError(401, 'Onjuist wachtwoord.');
    return json({ authenticated: true }, 200, { 'Set-Cookie': await sessionCookie(env, hash) });
  }
  if (resource === 'logout' && !id) {
    if (method !== 'POST') throw notAllowed;
    return json({ authenticated: false }, 200, { 'Set-Cookie': clearCookie() });
  }

  await requireSession(request, env);

  if (resource === 'me' && !id && method === 'GET') return json({ authenticated: true });
  if (resource === 'stats' && !id && method === 'GET') return json(await stats(env));

  if (resource === 'change-password' && !id) {
    if (method !== 'POST') throw notAllowed;
    const body = await readJson(request, 2000);
    const next = body.new_password;
    if (typeof next !== 'string' || next.length < 10 || next.length > 200) {
      throw new HttpError(400, 'Het nieuwe wachtwoord moet 10 tot 200 tekens zijn.');
    }
    // 400 in plaats van 401: de sessie zelf is geldig.
    if (!await checkPasswordLimited(request, env, body.current_password)) {
      throw new HttpError(400, 'Huidig wachtwoord is onjuist.');
    }
    const hash = await hashPassword(next);
    await env.DB.prepare(`INSERT INTO admin_settings (key, value) VALUES ('password_hash', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')`)
      .bind(hash).run();
    return json({ ok: true }, 200, { 'Set-Cookie': await sessionCookie(env, hash) });
  }

  if (resource === 'status-check' && !id) {
    if (method !== 'POST') throw notAllowed;
    const offset = Number((await readJson(request, 1000)).offset || 0);
    if (!Number.isInteger(offset) || offset < 0) throw new HttpError(400, 'Ongeldige offset.');
    return json(await statusCheck(env, offset, request.url));
  }

  const store = { clients, invoices, intake }[resource];
  if (!store || (id && !/^\d{1,12}$/.test(id))) throw notFound;
  const rowId = Number(id);

  if (!id) {
    if (method === 'GET') return json(await store.list(env));
    if (method === 'POST' && store.create) return json(await store.create(env, await readJson(request)), 201);
    throw notAllowed;
  }
  if (action) {
    if (method === 'POST' && resource === 'invoices' && action === 'pay') return json(await invoices.pay(env, rowId));
    if (method === 'POST' && resource === 'intake' && action === 'convert') return json(await intake.convert(env, rowId), 201);
    throw notFound;
  }
  if (method === 'GET' && store.get) return json(await store.get(env, rowId));
  if (method === 'PUT') {
    const body = await readJson(request);
    return json(await (store.update || store.setStatus)(env, rowId, body));
  }
  if (method === 'DELETE') {
    await store.remove(env, rowId);
    return json({ ok: true });
  }
  throw notAllowed;
}

export async function onRequest({ request, env }) {
  try {
    return await route(request, env);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status, e.headers);
    console.error('api-fout', e && e.name); // geen details: die kunnen persoonsgegevens bevatten
    return json({ error: 'Er ging iets mis op de server.' }, 500);
  }
}
