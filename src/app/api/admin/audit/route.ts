import { handle, json } from "@/lib/http";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  requireOwner(req);
  const limit = Math.min(500, Math.max(1, Number(new URL(req.url).searchParams.get("limit") || 100)));
  return json({ events: getDb().prepare("SELECT id,at,actor_user_id,action,entity,entity_id,detail,ip FROM audit_logs ORDER BY id DESC LIMIT ?").all(limit) });
});
