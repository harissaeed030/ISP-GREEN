import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, getDb } from "../src/lib/db";
import { hashPassword } from "../src/lib/crypto";

export const OWNER_PW = "Owner-Passw0rd-123", CUST_PW = "Customer-Passw0rd-1";
export function freshEnv() {
  const dir = mkdtempSync(join(tmpdir(), "nexus-"));
  closeDb();
  process.env.DB_PATH = join(dir, "t.db"); process.env.BACKUP_DIR = join(dir, "bk");
  process.env.DATA_ENCRYPTION_KEY = "x".repeat(40); process.env.INSECURE_COOKIES = "1";
  const db = getDb();
  db.prepare("INSERT INTO users(email,password_hash,role) VALUES ('owner@test.local',?,'owner')").run(hashPassword(OWNER_PW));
  return { db, dir };
}
export function call(handler: (r: Request, c: any) => Promise<Response>, method: string, path: string, opts: { cookie?: string; body?: unknown; params?: Record<string, string>; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { host: "localhost:3000", ...(opts.headers || {}) };
  if (opts.cookie) headers.cookie = opts.cookie;
  if (opts.body !== undefined) headers["content-type"] = "application/json";
  return handler(new Request("http://localhost:3000" + path, { method, headers, body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined }), { params: opts.params || {} });
}
export async function loginCookie(email: string, password: string) {
  const { POST } = await import("../src/app/api/auth/login/route");
  const r = await call(POST, "POST", "/api/auth/login", { body: { email, password } });
  if (r.status !== 200) throw new Error("login failed " + r.status);
  return r.headers.get("set-cookie")!.split(";")[0];
}
