import { handle, json } from "@/lib/http";
import { requireCustomer } from "@/lib/auth";
import { getDb } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  const s = requireCustomer(req);
  return json({ payments: getDb().prepare(`SELECT p.amount_minor,p.method,p.reference,p.received_at,i.number invoice_number FROM payments p JOIN invoices i ON i.id=p.invoice_id WHERE p.customer_id=? ORDER BY p.id DESC`).all(s.customerId) });
});
