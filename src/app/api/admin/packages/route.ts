import { z } from "zod";
import { handle, json, body } from "@/lib/http";
import { requireOwner, clientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { packageInput } from "@/lib/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => { requireOwner(req); return json({ packages: getDb().prepare("SELECT * FROM packages ORDER BY price_minor").all() }); });
export const POST = handle(async (req) => {
  const s = requireOwner(req); const d = await body(req, packageInput);
  const r = getDb().prepare("INSERT INTO packages(name,speed_down_kbps,speed_up_kbps,price_minor,active) VALUES (?,?,?,?,?)").run(d.name, d.speedDownKbps, d.speedUpKbps, d.priceMinor, d.active === false ? 0 : 1);
  audit(s.userId, "package.create", "package", Number(r.lastInsertRowid), { name: d.name, priceMinor: d.priceMinor }, clientIp(req));
  return json({ id: Number(r.lastInsertRowid) }, 201);
});
