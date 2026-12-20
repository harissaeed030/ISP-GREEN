import { getDb } from "./db";
import { config } from "./config";
import { newToken, sha256, verifyPassword, dummyVerify } from "./crypto";
import { audit } from "./audit";

export const COOKIE = "nexus_session";
export type Session = { userId: number; role: "owner" | "customer"; customerId: number | null; email: string };

const MAX_FAILS_ACCOUNT = 5, LOCK_MINUTES = 15, IP_WINDOW_MS = 15 * 60_000, MAX_ATTEMPTS_PER_KEY = 20;

export function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (header || "").split(";")) { const i = part.indexOf("="); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}
export function clientIp(req: Request): string {
  // Only trust X-Forwarded-For when explicitly behind a reverse proxy you control.
  if (process.env.TRUST_PROXY === "1") return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  return "direct";
}

export function sessionCookie(token: string, maxAge: number): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${config.secureCookies ? "; Secure" : ""}`;
}

export function getSessionByToken(token: string | undefined | null): Session | null {
  if (!token) return null;
  const db = getDb();
  const row = db.prepare(`SELECT s.expires_at, u.id, u.role, u.customer_id, u.email, u.active FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=?`).get(sha256(token)) as
    { expires_at: number; id: number; role: "owner" | "customer"; customer_id: number | null; email: string; active: number } | undefined;
  if (!row) return null;
  if (row.expires_at < Date.now() || !row.active) { db.prepare("DELETE FROM sessions WHERE id=?").run(sha256(token)); return null; }
  return { userId: row.id, role: row.role, customerId: row.customer_id, email: row.email };
}
export function getSession(req: Request): Session | null {
  return getSessionByToken(parseCookies(req.headers.get("cookie"))[COOKIE]);
}

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

export function requireOwner(req: Request): Session {
  const s = getSession(req);
  if (!s) throw new HttpError(401, "Authentication required");
  if (s.role !== "owner") throw new HttpError(403, "Forbidden");
  return s;
}
export function requireCustomer(req: Request): Session & { customerId: number } {
  const s = getSession(req);
  if (!s) throw new HttpError(401, "Authentication required");
  if (s.role !== "customer" || s.customerId == null) throw new HttpError(403, "Forbidden");
  return s as Session & { customerId: number };
}

export function login(email: string, password: string, ip: string, ua: string | null): { token: string; session: Session } {
  const db = getDb();
  const key = `ip:${ip}`, ukey = `u:${email.toLowerCase()}`, now = Date.now();
  db.prepare("DELETE FROM login_attempts WHERE at < ?").run(now - IP_WINDOW_MS);
  for (const k of [key, ukey]) {
    const n = (db.prepare("SELECT COUNT(*) c FROM login_attempts WHERE key=? AND at>=?").get(k, now - IP_WINDOW_MS) as { c: number }).c;
    if (n >= MAX_ATTEMPTS_PER_KEY) throw new HttpError(429, "Too many attempts. Try again later.");
  }
  db.prepare("INSERT INTO login_attempts(key,at) VALUES (?,?)").run(key, now);
  db.prepare("INSERT INTO login_attempts(key,at) VALUES (?,?)").run(ukey, now);

  const u = db.prepare("SELECT * FROM users WHERE email=? COLLATE NOCASE").get(email) as
    { id: number; password_hash: string; role: "owner" | "customer"; customer_id: number | null; active: number; failed_logins: number; locked_until: string | null; email: string } | undefined;
  const generic = new HttpError(401, "Invalid email or password");
  if (!u) { dummyVerify(password); audit(null, "auth.login_failed", "user", undefined, { reason: "unknown_user" }, ip); throw generic; }
  if (u.locked_until && new Date(u.locked_until + "Z").getTime() > now) { audit(u.id, "auth.login_blocked_locked", "user", u.id, undefined, ip); throw new HttpError(423, "Account temporarily locked"); }
  if (!u.active || !verifyPassword(password, u.password_hash)) {
    const fails = u.failed_logins + 1;
    if (fails >= MAX_FAILS_ACCOUNT) {
      db.prepare("UPDATE users SET failed_logins=0, locked_until=datetime('now', ?) WHERE id=?").run(`+${LOCK_MINUTES} minutes`, u.id);
      audit(u.id, "auth.account_locked", "user", u.id, undefined, ip);
    } else db.prepare("UPDATE users SET failed_logins=? WHERE id=?").run(fails, u.id);
    audit(u.id, "auth.login_failed", "user", u.id, undefined, ip);
    throw generic;
  }
  db.prepare("UPDATE users SET failed_logins=0, locked_until=NULL WHERE id=?").run(u.id);
  db.prepare("DELETE FROM login_attempts WHERE key=?").run(ukey);
  const token = newToken();
  db.prepare("INSERT INTO sessions(id,user_id,expires_at,ip,ua) VALUES (?,?,?,?,?)")
    .run(sha256(token), u.id, now + config.sessionTtlSeconds * 1000, ip, ua?.slice(0, 200) ?? null);
  audit(u.id, "auth.login", "user", u.id, { role: u.role }, ip);
  return { token, session: { userId: u.id, role: u.role, customerId: u.customer_id, email: u.email } };
}
export function logout(token: string | undefined) {
  if (token) getDb().prepare("DELETE FROM sessions WHERE id=?").run(sha256(token));
}
