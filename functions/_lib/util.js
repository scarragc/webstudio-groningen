export class HttpError extends Error {
  constructor(status, message, headers) {
    super(message);
    this.status = status;
    this.headers = headers || {};
  }
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers
    }
  });
}

export async function readJson(request, maxBytes = 20000) {
  const type = request.headers.get('Content-Type') || '';
  if (!type.toLowerCase().startsWith('application/json')) throw new HttpError(415, 'Verwacht JSON.');
  if (Number(request.headers.get('Content-Length') || 0) > maxBytes) throw new HttpError(413, 'Bericht is te groot.');
  const reader = request.body ? request.body.getReader() : null;
  const chunks = [];
  let size = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, 'Bericht is te groot.');
    }
    chunks.push(value);
  }
  let data;
  try {
    data = JSON.parse(await new Blob(chunks).text());
  } catch {
    throw new HttpError(400, 'Ongeldige JSON.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'Ongeldige JSON.');
  return data;
}

export function text(value, label, max, required = false) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string' && typeof value !== 'number') throw new HttpError(400, `${label}: ongeldige waarde.`);
  const out = String(value).replace(/\r\n?/g, '\n').trim();
  if (required && !out) throw new HttpError(400, `${label} is verplicht.`);
  if (out.length > max) throw new HttpError(400, `${label} is te lang (max. ${max} tekens).`);
  return out;
}

export function oneOf(value, label, options) {
  if (!options.includes(value)) throw new HttpError(400, `${label}: ongeldige keuze.`);
  return value;
}

export function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date());
}

export function date(value, label, fallback) {
  const out = value ? String(value) : fallback;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(out || '') || Number.isNaN(Date.parse(out)) ||
      new Date(out).toISOString().slice(0, 10) !== out) {
    throw new HttpError(400, `${label}: ongeldige datum.`);
  }
  return out;
}
