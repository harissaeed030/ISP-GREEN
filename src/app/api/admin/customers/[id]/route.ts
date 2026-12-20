import { z } from "zod";
import { handle, json, body, intParam } from "@/lib/http";
import { requireOwner, clientIp, HttpError } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { customerInput } from "@/lib/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = handle(async (req, ctx) => {
  requireOwner(req); const id = intParam(ctx.params.id); const db = getDb();
  const c = db.prepare("SELECT * FROM customers WHERE id=?").get(id);
  if (!c) throw new HttpError(404, "Customer not found");
  const invoices = db.prepare("SELECT id,number,period,amount_minor,due_date,status FROM invoices WHERE customer_id=? ORDER BY period DESC").all(id);
  return json({ customer: c, invoices });
});

const patch = customerInput.partial().extend({ status: z.enum(["active", "suspended", "terminated"]).optional() }).strict();
export const PATCH = handle(async (req, ctx) => {
  const s = requireOwner(req); const id = intParam(ctx.params.id); const d = await body(req, patch); const db = getDb();
  if (!db.prepare("SELECT 1 FROM customers WHERE id=?").get(id)) throw new HttpError(404, "Customer not found");
  const map: Record<string, string> = { name: "name", phone: "phone", email: "email", address: "address", packageId: "package_id", pppoeUsername: "pppoe_username", status: "status" };
  const sets: string[] = [], vals: (string | number | null)[] = [];
  for (const [k, col] of Object.entries(map)) if ((d as Record<string, unknown>)[k] !== undefined) { sets.push(`${col}=?`); vals.push((d as Record<string, string | number | null>)[k]); }
  if (!sets.length) throw new HttpError(400, "Nothing to update");
  db.prepare(`UPDATE customers SET ${sets.join(",")}, updated_at=datetime('now') WHERE id=?`).run(...vals, id);
  audit(s.userId, "customer.update", "customer", id, { fields: Object.keys(d) }, clientIp(req));
  return json({ ok: true });
});
