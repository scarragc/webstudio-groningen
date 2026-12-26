const TIMEOUT_MS = 6000;
const MAX_REDIRECTS = 3;
const OWN_HOST = 'webstudiogroningen.pages.dev';
const BATCH = 3; // Workers beperkt het aantal subverzoeken per aanroep

function privateIPv4(host) {
  const [a, b, c] = host.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 192 && b === 0 && (c === 0 || c === 2)) || (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113);
}

// Alleen publieke http(s)-adressen op de standaardpoort (bescherming tegen SSRF).
export function publicUrl(value) {
  let url;
  try { url = new URL(value); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase().replace(/\.+$/, '');
  if (host.startsWith('[')) return null; // geen IPv6-literals
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return privateIPv4(host) ? null : url;
  if (!host.includes('.') || /\.(local|localhost|localdomain|internal|intranet|lan|home|corp|arpa|test|invalid)$/.test(host)) return null;
  return url;
}

async function request(url, method, env, ownHosts) {
  // Een Pages-project kan zichzelf niet betrouwbaar via het netwerk ophalen.
  if (ownHosts.includes(url.hostname) && !url.pathname.startsWith('/api/') && env.ASSETS) {
    return env.ASSETS.fetch(new Request(url, { method, redirect: 'manual' }));
  }
  return fetch(url, {
    method,
    redirect: 'manual',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'User-Agent': 'WebStudio-Groningen-statuscheck' }
  });
}

// Volgt redirects zelf, zodat elk doel opnieuw wordt gecontroleerd.
async function follow(start, method, env, ownHosts) {
  let url = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await request(url, method, env, ownHosts);
    if (response.body) response.body.cancel().catch(() => {});
    const location = response.headers.get('Location');
    if (response.status < 300 || response.status >= 400 || !location) return { status: response.status };
    url = publicUrl(new URL(location, url).href);
    if (!url) return { error: 'Redirect naar niet-toegestaan adres' };
  }
  return { error: 'Te veel redirects' };
}

export async function checkUrl(value, env, ownHosts) {
  const url = publicUrl(value);
  if (!url) return { url: value, ok: false, error: 'Adres niet toegestaan' };
  const started = Date.now();
  const attempt = async (method) => {
    try {
      return await follow(url, method, env, ownHosts);
    } catch (e) {
      return { error: e.name === 'TimeoutError' ? 'Time-out (6 s)' : 'Niet bereikbaar', timeout: e.name === 'TimeoutError' };
    }
  };
  let result = await attempt('HEAD');
  if (!result.timeout && (result.error || result.status >= 400)) result = await attempt('GET');
  delete result.timeout;
  return { url: value, ok: result.status >= 200 && result.status < 400, ms: Date.now() - started, ...result };
}

export async function statusCheck(env, offset, requestUrl) {
  const ownHosts = [new URL(requestUrl).hostname, OWN_HOST];
  const rows = (await env.DB.prepare(`SELECT id, company_name, demo_url, live_url FROM clients
    WHERE demo_url <> '' OR live_url <> '' ORDER BY company_name COLLATE NOCASE, id LIMIT ? OFFSET ?`)
    .bind(BATCH + 1, offset).all()).results;
  const results = await Promise.all(rows.slice(0, BATCH).map(async (row) => ({
    id: row.id,
    company_name: row.company_name,
    live: row.live_url ? await checkUrl(row.live_url, env, ownHosts) : null,
    demo: row.demo_url ? await checkUrl(row.demo_url, env, ownHosts) : null
  })));
  return { results, next_offset: rows.length > BATCH ? offset + BATCH : null };
}
