import { getDb } from "./db";
export function audit(actorUserId: number | null, action: string, entity?: string, entityId?: string | number, detail?: Record<string, unknown>, ip?: string | null) {
  // Callers must never pass secrets in `detail`.
  getDb().prepare("INSERT INTO audit_logs(actor_user_id,action,entity,entity_id,detail,ip) VALUES (?,?,?,?,?,?)")
    .run(actorUserId, action, entity ?? null, entityId == null ? null : String(entityId), detail ? JSON.stringify(detail) : null, ip ?? null);
}
