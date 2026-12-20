import { handle, json, body } from "@/lib/http";
import { requireOwner, clientIp, HttpError } from "@/lib/auth";
import { getDb, tx } from "@/lib/db";
import { audit } from "@/lib/audit";
import { randomUUID } from "node:crypto";
import { customerInput } from "@/lib/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";


export const GET = handle(async (req) => {
  requireOwner(req);
  const u = new URL(req.url);
  const q = (u.searchParams.get("q") || "").trim().slice(0, 60);
  const limit = Math.min(200, Math.max(1, Number(u.searchParams.get("limit") || 50)));
  const offset = Math.max(0, Number(u.searchParams.get("offset") || 0));
  const like = `%${q.replace(/[%_]/g, "")}%`;
  const rows = getDb().prepare(`SELECT c.id,c.code,c.name,c.phone,c.email,c.status,c.package_id,p.name package_name,c.pppoe_username FROM customers c LEFT JOIN packages p ON p.id=c.package_id
    WHERE (?='' OR c.name LIKE ? OR c.code LIKE ? OR c.phone LIKE ?) ORDER BY c.id DESC LIMIT ? OFFSET ?`).all(q, like, like, like, limit, offset);
  return json({ customers: rows });
});

export const POST = handle(async (req) => {
  const s = requireOwner(req); const d = await body(req, customerInput); const db = getDb();
  const id = tx(db, () => {
    if (d.packageId && !db.prepare("SELECT 1 FROM packages WHERE id=? AND active=1").get(d.packageId)) throw new HttpError(400, "Unknown or inactive package");
    const r = db.prepare("INSERT INTO customers(code,name,phone,email,address,package_id,pppoe_username) VALUES (?,?,?,?,?,?,?)")
      .run("TMP-" + randomUUID(), d.name, d.phone ?? null, d.email ?? null, d.address ?? null, d.packageId ?? null, d.pppoeUsername ?? null);
    const id = Number(r.lastInsertRowid);
    db.prepare("UPDATE customers SET code=? WHERE id=?").run(`GF-${String(id).padStart(5, "0")}`, id);
    return id;
  });
  audit(s.userId, "customer.create", "customer", id, { name: d.name }, clientIp(req));
  return json({ id }, 201);
});
