import { handle, json } from "@/lib/http";
import { getSession, HttpError } from "@/lib/auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  const s = getSession(req); if (!s) throw new HttpError(401, "Authentication required");
  return json({ email: s.email, role: s.role });
});
