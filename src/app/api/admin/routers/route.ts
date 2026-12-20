import { z } from "zod";
import { handle, json, body } from "@/lib/http";
import { requireOwner, clientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { encryptSecret } from "@/lib/crypto";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Router inventory only. Credentials are stored encrypted and are NEVER returned by any endpoint.
export const GET = handle(async (req) => { requireOwner(req); return json({ routers: getDb().prepare("SELECT id,name,host,port,created_at FROM routers ORDER BY name").all() }); });
export const POST = handle(async (req) => {
  const s = requireOwner(req);
  const d = await body(req, z.object({ name: z.string().trim().min(1).max(80), host: z.string().regex(/^[A-Za-z0-9.-]{1,253}$/), port: z.number().int().min(1).max(65535).default(8728),
    username: z.string().min(1).max(64), password: z.string().min(1).max(200) }).strict());
  const r = getDb().prepare("INSERT INTO routers(name,host,port,username_enc,password_enc) VALUES (?,?,?,?,?)").run(d.name, d.host, d.port, encryptSecret(d.username), encryptSecret(d.password));
  audit(s.userId, "router.create", "router", Number(r.lastInsertRowid), { name: d.name, host: d.host }, clientIp(req));
  return json({ id: Number(r.lastInsertRowid) }, 201);
});
