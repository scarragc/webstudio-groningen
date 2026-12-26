import { HttpError, text, oneOf, date, today } from './util.js';

const HOSTING = ['cloudflare_managed', 'client_cloudflare', 'files_only', 'none'];
const CLIENT_STATUS = ['lead', 'demo_sent', 'in_progress', 'live', 'maintenance', 'paused'];
const INVOICE_STATUS = ['draft', 'sent', 'paid', 'overdue'];
const NOW = "strftime('%Y-%m-%dT%H:%M:%SZ','now')";

function httpUrl(value, label) {
  const out = text(value, label, 500);
  if (!out) return '';
  let url;
  try { url = new URL(out); } catch { throw new HttpError(400, `${label}: gebruik een volledige URL (https://…).`); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new HttpError(400, `${label}: alleen http(s).`);
  return url.href;
}

/* ---- klanten ---- */

function clientValues(body) {
  const email = text(body.email, 'E-mail', 160);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'E-mail is ongeldig.');
  const fee = Number(body.monthly_fee_eur || 0);
  if (fee !== 0 && fee !== 35) throw new HttpError(400, 'Maandbedrag is € 0 of € 35.');
  return {
    company_name: text(body.company_name, 'Bedrijfsnaam', 160, true),
    industry: text(body.industry, 'Branche', 100),
    contact_name: text(body.contact_name, 'Contactpersoon', 160),
    phone: text(body.phone, 'Telefoon', 40),
    email,
    address: text(body.address, 'Adres', 1500),
    domain: text(body.domain, 'Domeinnaam', 160),
    demo_url: httpUrl(body.demo_url, 'Demo-URL'),
    live_url: httpUrl(body.live_url, 'Live-URL'),
    hosting_type: oneOf(body.hosting_type || 'none', 'Hosting', HOSTING),
    monthly_fee_eur: fee,
    status: oneOf(body.status || 'lead', 'Status', CLIENT_STATUS),
    notes: text(body.notes, 'Notities', 10000)
  };
}

const getRow = async (env, table, id) => {
  const row = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first();
  if (!row) throw new HttpError(404, 'Niet gevonden.');
  return row;
};

export const clients = {
  list: async (env) => (await env.DB.prepare('SELECT * FROM clients ORDER BY company_name COLLATE NOCASE').all()).results,
  get: (env, id) => getRow(env, 'clients', id),
  async create(env, body) {
    const v = clientValues(body);
    const keys = Object.keys(v);
    return env.DB.prepare(`INSERT INTO clients (${keys}) VALUES (${keys.map(() => '?')}) RETURNING *`)
      .bind(...Object.values(v)).first();
  },
  async update(env, id, body) {
    const v = clientValues(body);
    const row = await env.DB.prepare(
      `UPDATE clients SET ${Object.keys(v).map((k) => `${k} = ?`)}, updated_at = ${NOW} WHERE id = ? RETURNING *`
    ).bind(...Object.values(v), id).first();
    if (!row) throw new HttpError(404, 'Niet gevonden.');
    return row;
  },
  async remove(env, id) {
    await getRow(env, 'clients', id);
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM invoices WHERE client_id = ?').bind(id).first();
    if (n) throw new HttpError(409, `Deze klant heeft ${n} factuur/facturen. Verwijder die eerst.`);
    await env.DB.prepare('DELETE FROM clients WHERE id = ?').bind(id).run();
  }
};

/* ---- facturen ---- */

async function invoiceValues(env, body) {
  const clientId = Number(body.client_id);
  if (!Number.isInteger(clientId) ||
      !await env.DB.prepare('SELECT 1 FROM clients WHERE id = ?').bind(clientId).first()) {
    throw new HttpError(400, 'Kies een bestaande klant.');
  }
  const amount = Math.round(Number(body.amount_eur) * 100) / 100;
  if (body.amount_eur === '' || body.amount_eur === null || !(amount >= 0 && amount <= 1000000)) {
    throw new HttpError(400, 'Bedrag is ongeldig.');
  }
  const issue = date(body.issue_date, 'Factuurdatum', today());
  const due = date(body.due_date, 'Vervaldatum', new Date(Date.parse(issue) + 14 * 86400000).toISOString().slice(0, 10));
  if (due < issue) throw new HttpError(400, 'Vervaldatum ligt vóór de factuurdatum.');
  const status = oneOf(body.status || 'draft', 'Status', INVOICE_STATUS);
  return {
    client_id: clientId,
    description: text(body.description, 'Omschrijving', 1000, true),
    amount_eur: amount,
    invoice_type: oneOf(body.invoice_type || 'one_time', 'Type', ['one_time', 'monthly']),
    status,
    issue_date: issue,
    due_date: due,
    paid_date: status === 'paid' ? date(body.paid_date, 'Betaaldatum', today()) : null,
    notes: text(body.notes, 'Notities', 5000)
  };
}

const INVOICE_SELECT = `SELECT i.*, c.company_name, c.contact_name, c.address, c.email
  FROM invoices i JOIN clients c ON c.id = i.client_id`;

export const invoices = {
  list: async (env) => (await env.DB.prepare(`${INVOICE_SELECT} ORDER BY i.issue_date DESC, i.id DESC`).all()).results,
  async get(env, id) {
    const row = await env.DB.prepare(`${INVOICE_SELECT} WHERE i.id = ?`).bind(id).first();
    if (!row) throw new HttpError(404, 'Niet gevonden.');
    return row;
  },
  async create(env, body) {
    const v = await invoiceValues(env, body);
    const year = Number(v.issue_date.slice(0, 4));
    const keys = Object.keys(v);
    // batch() is één transactie: teller ophogen en factuur aanmaken horen bij elkaar.
    const [, inserted] = await env.DB.batch([
      env.DB.prepare(`INSERT INTO invoice_counters (year, last_number) VALUES (?, 1)
        ON CONFLICT(year) DO UPDATE SET last_number = last_number + 1`).bind(year),
      env.DB.prepare(`INSERT INTO invoices (invoice_number, ${keys})
        SELECT printf('WSG-%d-%03d', year, last_number), ${keys.map(() => '?')}
        FROM invoice_counters WHERE year = ? RETURNING *`).bind(...Object.values(v), year)
    ]);
    return inserted.results[0];
  },
  async update(env, id, body) {
    const current = await getRow(env, 'invoices', id);
    const v = await invoiceValues(env, { ...body, paid_date: body.paid_date || current.paid_date });
    return env.DB.prepare(
      `UPDATE invoices SET ${Object.keys(v).map((k) => `${k} = ?`)}, updated_at = ${NOW} WHERE id = ? RETURNING *`
    ).bind(...Object.values(v), id).first();
  },
  async pay(env, id) {
    const row = await env.DB.prepare(
      `UPDATE invoices SET status = 'paid', paid_date = COALESCE(paid_date, ?), updated_at = ${NOW} WHERE id = ? RETURNING *`
    ).bind(today(), id).first();
    if (!row) throw new HttpError(404, 'Niet gevonden.');
    return row;
  },
  async remove(env, id) {
    await getRow(env, 'invoices', id);
    await env.DB.prepare('DELETE FROM invoices WHERE id = ?').bind(id).run();
  }
};

/* ---- aanvragen ---- */

// Zelfde velden en labels als het formulier op /aanvraag/.
const INTAKE_FIELDS = [
  ['bedrijfsnaam', 'Bedrijfsnaam', 120], ['naam', 'Naam', 120], ['telefoon', 'Telefoon / WhatsApp', 40],
  ['email', 'E-mailadres', 160], ['domein', 'Gewenste domeinnaam', 160], ['domeinkeuze', 'Domeinnaam regelen', 100],
  ['adres', 'Adres en openingstijden', 1500], ['diensten', 'Diensten en prijzen', 3000],
  ['wensen', 'Aanpassingen en wensen', 3000], ['social', 'Social media / Google', 800],
  ['beeld', 'Eigen logo of foto’s', 100], ['pakket', 'Pakket', 100]
];

export const intake = {
  async submit(env, body) {
    const v = {};
    for (const [key, label, max] of INTAKE_FIELDS) {
      v[key] = text(body[key], label, max, key === 'bedrijfsnaam' || key === 'naam');
    }
    const message = INTAKE_FIELDS.slice(6).filter(([k]) => v[k]).map(([k, label]) => `${label}:\n${v[k]}`).join('\n\n');
    const payload = JSON.stringify(v);
    // Twee keer op versturen drukken levert geen dubbele aanvraag op.
    await env.DB.prepare(`INSERT INTO intake_requests
        (company_name, contact_name, email, phone, website, message, payload_json)
      SELECT ?, ?, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM intake_requests
        WHERE payload_json = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 day'))`)
      .bind(v.bedrijfsnaam, v.naam, v.email, v.telefoon, v.domein, message, payload, payload).run();
  },
  list: async (env) => (await env.DB.prepare('SELECT * FROM intake_requests ORDER BY id DESC LIMIT 500').all()).results,
  async setStatus(env, id, body) {
    const status = oneOf(body.status, 'Status', ['new', 'archived']);
    const row = await env.DB.prepare("UPDATE intake_requests SET status = ? WHERE id = ? AND status <> 'converted' RETURNING *")
      .bind(status, id).first();
    if (!row) throw new HttpError(409, 'Aanvraag niet gevonden of al omgezet.');
    return row;
  },
  async convert(env, id) {
    await getRow(env, 'intake_requests', id);
    const [inserted] = await env.DB.batch([
      env.DB.prepare(`INSERT INTO clients (company_name, contact_name, email, phone, domain, address, notes, status)
        SELECT company_name, contact_name, email, phone, website,
               COALESCE(json_extract(payload_json, '$.adres'), ''), message, 'lead'
        FROM intake_requests WHERE id = ? AND status <> 'converted' RETURNING *`).bind(id),
      env.DB.prepare(`UPDATE intake_requests SET status = 'converted', converted_client_id = last_insert_rowid()
        WHERE id = ? AND status <> 'converted'`).bind(id)
    ]);
    if (!inserted.results.length) throw new HttpError(409, 'Deze aanvraag is al omgezet.');
    return inserted.results[0];
  },
  async remove(env, id) {
    await getRow(env, 'intake_requests', id);
    await env.DB.prepare('DELETE FROM intake_requests WHERE id = ?').bind(id).run();
  }
};

export async function stats(env) {
  return env.DB.prepare(`SELECT
    (SELECT COUNT(*) FROM clients WHERE status IN ('live','maintenance')) AS live_projects,
    (SELECT COUNT(*) FROM clients WHERE status = 'demo_sent') AS open_demos,
    (SELECT ROUND(COALESCE(SUM(monthly_fee_eur), 0), 2) FROM clients WHERE status IN ('live','maintenance')) AS monthly_revenue,
    (SELECT ROUND(COALESCE(SUM(amount_eur), 0), 2) FROM invoices WHERE status IN ('sent','overdue')) AS outstanding,
    (SELECT ROUND(COALESCE(SUM(amount_eur), 0), 2) FROM invoices WHERE status = 'paid') AS paid,
    (SELECT COUNT(*) FROM intake_requests WHERE status = 'new') AS new_requests`).first();
}
