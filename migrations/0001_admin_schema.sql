-- Admin-schema voor WebStudio Groningen (Cloudflare D1).
-- Alleen structuur: nooit klantgegevens in deze repository zetten.

CREATE TABLE IF NOT EXISTS clients (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name    TEXT NOT NULL,
  industry        TEXT NOT NULL DEFAULT '',
  contact_name    TEXT NOT NULL DEFAULT '',
  phone           TEXT NOT NULL DEFAULT '',
  email           TEXT NOT NULL DEFAULT '',
  address         TEXT NOT NULL DEFAULT '',
  domain          TEXT NOT NULL DEFAULT '',
  demo_url        TEXT NOT NULL DEFAULT '',
  live_url        TEXT NOT NULL DEFAULT '',
  hosting_type    TEXT NOT NULL DEFAULT 'none'
                  CHECK (hosting_type IN ('cloudflare_managed','client_cloudflare','files_only','none')),
  monthly_fee_eur REAL NOT NULL DEFAULT 0 CHECK (monthly_fee_eur >= 0),
  status          TEXT NOT NULL DEFAULT 'lead'
                  CHECK (status IN ('lead','demo_sent','in_progress','live','maintenance','paused')),
  notes           TEXT NOT NULL DEFAULT '',
  seed_key        TEXT UNIQUE,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE IF NOT EXISTS invoices (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_number TEXT NOT NULL UNIQUE,
  client_id      INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  description    TEXT NOT NULL,
  amount_eur     REAL NOT NULL CHECK (amount_eur >= 0),
  invoice_type   TEXT NOT NULL CHECK (invoice_type IN ('one_time','monthly')),
  status         TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','paid','overdue')),
  issue_date     TEXT NOT NULL,
  due_date       TEXT NOT NULL,
  paid_date      TEXT,
  notes          TEXT NOT NULL DEFAULT '',
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_invoices_client ON invoices(client_id);

-- Laatst uitgegeven factuurnummer per jaar (nummers worden niet hergebruikt).
CREATE TABLE IF NOT EXISTS invoice_counters (
  year        INTEGER PRIMARY KEY,
  last_number INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS intake_requests (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name        TEXT NOT NULL,
  contact_name        TEXT NOT NULL,
  email               TEXT NOT NULL DEFAULT '',
  phone               TEXT NOT NULL DEFAULT '',
  website             TEXT NOT NULL DEFAULT '',
  message             TEXT NOT NULL DEFAULT '',
  payload_json        TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','converted','archived')),
  converted_client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  created_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE IF NOT EXISTS admin_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Tijdstippen voor rate-limiting (bucket bevat een gehasht IP, nooit het IP zelf).
CREATE TABLE IF NOT EXISTS rate_events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  bucket     TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_events ON rate_events(bucket, created_at);
