import { handle, json, body, intParam } from "@/lib/http";
import { requireOwner, clientIp, HttpError } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { packageInput } from "@/lib/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const PATCH = handle(async (req, ctx) => {
  const s = requireOwner(req); const id = intParam(ctx.params.id); const d = await body(req, packageInput.partial());
  const map: Record<string, string> = { name: "name", speedDownKbps: "speed_down_kbps", speedUpKbps: "speed_up_kbps", priceMinor: "price_minor", active: "active" };
  const sets: string[] = [], vals: (string | number)[] = [];
  for (const [k, col] of Object.entries(map)) { const v = (d as Record<string, unknown>)[k]; if (v !== undefined) { sets.push(`${col}=?`); vals.push(typeof v === "boolean" ? (v ? 1 : 0) : (v as string | number)); } }
  if (!sets.length) throw new HttpError(400, "Nothing to update");
  const r = getDb().prepare(`UPDATE packages SET ${sets.join(",")} WHERE id=?`).run(...vals, id);
  if (!Number(r.changes)) throw new HttpError(404, "Package not found");
  audit(s.userId, "package.update", "package", id, { fields: Object.keys(d) }, clientIp(req));
  return json({ ok: true });
});
