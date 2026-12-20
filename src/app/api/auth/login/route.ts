import { z } from "zod";
import { handle, json, body } from "@/lib/http";
import { login, sessionCookie, clientIp } from "@/lib/auth";
import { config } from "@/lib/config";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  const { email, password } = await body(req, z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) }));
  const { token, session } = login(email, password, clientIp(req), req.headers.get("user-agent"));
  return json({ ok: true, role: session.role }, 200, { "set-cookie": sessionCookie(token, config.sessionTtlSeconds) });
});
