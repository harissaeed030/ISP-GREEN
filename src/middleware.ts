import { NextResponse, type NextRequest } from "next/server";
// Edge pre-filter + security headers. Real authentication/authorization is enforced in every handler/page.
export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  const needsSession = p.startsWith("/admin") || p.startsWith("/portal") || p.startsWith("/api/admin") || p.startsWith("/api/portal");
  if (needsSession && !req.cookies.get("nexus_session")) {
    if (p.startsWith("/api/")) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    return NextResponse.redirect(new URL("/login", req.url));
  }
  const res = NextResponse.next();
  res.headers.set("X-Frame-Options", "DENY"); res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "same-origin"); res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
