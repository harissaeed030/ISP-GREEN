import type { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "./config";

// node:sqlite is loaded via getBuiltinModule so bundlers never try to resolve it.
const sqlite = process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite");

export const MIGRATIONS: { id: number; sql: string }[] = [
  { id: 1, sql: `
CREATE TABLE packages(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE,
  speed_down_kbps INTEGER NOT NULL CHECK(speed_down_kbps>0), speed_up_kbps INTEGER NOT NULL CHECK(speed_up_kbps>0),
  price_minor INTEGER NOT NULL CHECK(price_minor>=0), active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE customers(
  id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT, email TEXT, address TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN('active','suspended','terminated')),
  package_id INTEGER REFERENCES packages(id), pppoe_username TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE users(
  id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN('owner','customer')),
  customer_id INTEGER UNIQUE REFERENCES customers(id),
  active INTEGER NOT NULL DEFAULT 1, failed_logins INTEGER NOT NULL DEFAULT 0, locked_until TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK((role='customer' AND customer_id IS NOT NULL) OR (role='owner' AND customer_id IS NULL)));
CREATE TABLE sessions(
  id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), ip TEXT, ua TEXT);
CREATE TABLE login_attempts(key TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX idx_login_attempts ON login_attempts(key, at);
CREATE TABLE invoices(
  id INTEGER PRIMARY KEY, number TEXT NOT NULL UNIQUE, customer_id INTEGER NOT NULL REFERENCES customers(id),
  period TEXT NOT NULL, amount_minor INTEGER NOT NULL CHECK(amount_minor>=0), due_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unpaid' CHECK(status IN('unpaid','partial','paid','void')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(customer_id, period));
CREATE TABLE payments(
  id INTEGER PRIMARY KEY, invoice_id INTEGER NOT NULL REFERENCES invoices(id), customer_id INTEGER NOT NULL REFERENCES customers(id),
  amount_minor INTEGER NOT NULL CHECK(amount_minor>0), method TEXT NOT NULL, reference TEXT,
  idempotency_key TEXT UNIQUE, received_at TEXT NOT NULL DEFAULT (datetime('now')), recorded_by INTEGER REFERENCES users(id));
CREATE TABLE routers(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, host TEXT NOT NULL, port INTEGER NOT NULL DEFAULT 8728,
  username_enc TEXT NOT NULL, password_enc TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE audit_logs(
  id INTEGER PRIMARY KEY, at TEXT NOT NULL DEFAULT (datetime('now')), actor_user_id INTEGER, action TEXT NOT NULL,
  entity TEXT, entity_id TEXT, detail TEXT, ip TEXT);
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_invoices_customer ON invoices(customer_id);
CREATE INDEX idx_payments_invoice ON payments(invoice_id);
` },
];

export function migrate(db: DatabaseSync) {
  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations(id INTEGER PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))");
  const done = new Set((db.prepare("SELECT id FROM schema_migrations").all() as { id: number }[]).map(r => r.id));
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    db.exec("BEGIN");
    try { db.exec(m.sql); db.prepare("INSERT INTO schema_migrations(id) VALUES (?)").run(m.id); db.exec("COMMIT"); }
    catch (e) { db.exec("ROLLBACK"); throw e; }
  }
}

export function openDb(path: string): DatabaseSync {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new sqlite.DatabaseSync(path);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
  migrate(db);
  return db;
}

const g = globalThis as unknown as { __nexusDb?: DatabaseSync; __nexusDbPath?: string };
export function getDb(): DatabaseSync {
  const p = config.dbPath;
  if (!g.__nexusDb || g.__nexusDbPath !== p) { g.__nexusDb = openDb(p); g.__nexusDbPath = p; }
  return g.__nexusDb;
}
export function closeDb() { g.__nexusDb?.close(); g.__nexusDb = undefined; }

export function tx<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; }
}
