import { z } from "zod";
import { handle, json, body, intParam } from "@/lib/http";
import { requireOwner, clientIp, HttpError } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { hashPassword, passwordPolicyError } from "@/lib/crypto";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Owner creates or resets the portal login for one customer.
export const POST = handle(async (req, ctx) => {
  const s = requireOwner(req); const id = intParam(ctx.params.id); const db = getDb();
  const d = await body(req, z.object({ email: z.string().email().max(254), password: z.string() }).strict());
  const pe = passwordPolicyError(d.password); if (pe) throw new HttpError(400, pe);
  if (!db.prepare("SELECT 1 FROM customers WHERE id=?").get(id)) throw new HttpError(404, "Customer not found");
  const existing = db.prepare("SELECT id FROM users WHERE customer_id=?").get(id) as { id: number } | undefined;
  if (existing) {
    db.prepare("UPDATE users SET email=?, password_hash=?, failed_logins=0, locked_until=NULL, active=1 WHERE id=?").run(d.email, hashPassword(d.password), existing.id);
    db.prepare("DELETE FROM sessions WHERE user_id=?").run(existing.id);
  } else db.prepare("INSERT INTO users(email,password_hash,role,customer_id) VALUES (?,?,'customer',?)").run(d.email, hashPassword(d.password), id);
  audit(s.userId, existing ? "customer.portal_reset" : "customer.portal_create", "customer", id, undefined, clientIp(req));
  return json({ ok: true }, existing ? 200 : 201);
});
