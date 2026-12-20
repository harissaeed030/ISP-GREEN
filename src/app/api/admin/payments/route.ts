import { z } from "zod";
import { handle, json, body } from "@/lib/http";
import { requireOwner, clientIp } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { audit } from "@/lib/audit";
import { recordPayment } from "@/lib/billing";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = handle(async (req) => {
  const s = requireOwner(req);
  const d = await body(req, z.object({ invoiceId: z.number().int().positive(), amountMinor: z.number().int().positive(), method: z.enum(["cash", "bank", "jazzcash", "easypaisa", "other"]),
    reference: z.string().max(100).optional(), idempotencyKey: z.string().min(8).max(100).optional() }).strict());
  const r = recordPayment(getDb(), { ...d, actorUserId: s.userId });
  if (!r.replay) audit(s.userId, "payment.record", "invoice", d.invoiceId, { amountMinor: d.amountMinor, method: d.method }, clientIp(req));
  return json({ paymentId: (r.payment as { id?: number }).id ?? null, invoiceStatus: r.status, replay: r.replay }, r.replay ? 200 : 201);
});
