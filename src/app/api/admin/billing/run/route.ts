import { z } from "zod";
import { handle, json, body } from "@/lib/http";
import { requireOwner, clientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { generateInvoices } from "@/lib/billing";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  const s = requireOwner(req); const { period } = await body(req, z.object({ period: z.string() }).strict());
  const r = generateInvoices(getDb(), period);
  audit(s.userId, "billing.run", "period", period, r, clientIp(req));
  return json(r);
});
