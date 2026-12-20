import { handle, json } from "@/lib/http";
import { logout, parseCookies, COOKIE, sessionCookie } from "@/lib/auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  logout(parseCookies(req.headers.get("cookie"))[COOKIE]);
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
});
