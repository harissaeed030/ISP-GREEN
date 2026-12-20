import { handle, json } from "@/lib/http";
import { requireCustomer } from "@/lib/auth";
import { getDb } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  const s = requireCustomer(req);
  return json({ invoices: getDb().prepare(`SELECT i.number,i.period,i.amount_minor,i.due_date,i.status,
    COALESCE((SELECT SUM(amount_minor) FROM payments WHERE invoice_id=i.id),0) paid_minor FROM invoices i WHERE i.customer_id=? ORDER BY i.period DESC`).all(s.customerId) });
});
