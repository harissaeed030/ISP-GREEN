import { handle, json } from "@/lib/http";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { reportSummary, PERIOD_RE } from "@/lib/billing";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  requireOwner(req);
  const p = new URL(req.url).searchParams.get("period") || new Date().toISOString().slice(0, 7);
  if (!PERIOD_RE.test(p)) return json({ error: "Invalid period" }, 400);
  return json(reportSummary(getDb(), p));
});
