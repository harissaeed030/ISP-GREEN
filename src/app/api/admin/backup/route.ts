import { handle, json } from "@/lib/http";
import { requireOwner, clientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { createBackup } from "@/lib/backup";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  const s = requireOwner(req); const r = createBackup(getDb());
  audit(s.userId, "backup.create", "backup", r.name, { bytes: r.bytes }, clientIp(req));
  return json(r, 201);
});
