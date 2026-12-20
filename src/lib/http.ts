import { ZodError, ZodTypeAny, z } from "zod";
import { HttpError } from "./auth";
import { config } from "./config";

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });
}

// CSRF defense in depth (cookie is SameSite=Strict): mutating requests must be JSON and same-origin.
export function assertSafeMutation(req: Request) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
  const origin = req.headers.get("origin");
  if (origin) {
    const host = req.headers.get("host");
    let ok = false;
    try { ok = new URL(origin).host === host; } catch { ok = false; }
    if (!ok && !config.allowedOrigins.includes(origin)) throw new HttpError(403, "Cross-origin request blocked");
  }
  if (!(req.headers.get("content-type") || "").includes("application/json")) throw new HttpError(415, "Content-Type must be application/json");
}

export async function body<T extends ZodTypeAny>(req: Request, schema: T): Promise<z.infer<T>> {
  let raw: unknown;
  try { raw = await req.json(); } catch { throw new HttpError(400, "Invalid JSON body"); }
  return schema.parse(raw);
}

export function handle(fn: (req: Request, ctx: any) => Promise<Response> | Response) {
  return async (req: Request, ctx: any): Promise<Response> => {
    try { assertSafeMutation(req); return await fn(req, ctx); }
    catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      if (e instanceof ZodError) return json({ error: "Validation failed", issues: e.issues.map(i => ({ path: i.path.join("."), message: i.message })) }, 400);
      if (e instanceof Error && /UNIQUE constraint failed/.test(e.message)) return json({ error: "Duplicate value" }, 409);
      console.error("API error:", e instanceof Error ? e.message : e);
      return json({ error: "Internal server error" }, 500);
    }
  };
}
export function intParam(v: string | undefined): number {
  const n = Number(v); if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, "Invalid id"); return n;
}
