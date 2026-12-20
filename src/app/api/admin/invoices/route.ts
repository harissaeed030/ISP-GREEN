import { handle, json } from "@/lib/http";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { PERIOD_RE } from "@/lib/billing";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  requireOwner(req); const u = new URL(req.url);
  const period = u.searchParams.get("period"); const status = u.searchParams.get("status");
  const where: string[] = [], args: string[] = [];
  if (period) { if (!PERIOD_RE.test(period)) return json({ error: "Invalid period" }, 400); where.push("i.period=?"); args.push(period); }
  if (status) { if (!["unpaid", "partial", "paid", "void"].includes(status)) return json({ error: "Invalid status" }, 400); where.push("i.status=?"); args.push(status); }
  const rows = getDb().prepare(`SELECT i.id,i.number,i.period,i.amount_minor,i.due_date,i.status,c.id customer_id,c.code,c.name,
    COALESCE((SELECT SUM(amount_minor) FROM payments WHERE invoice_id=i.id),0) paid_minor FROM invoices i JOIN customers c ON c.id=i.customer_id
    ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY i.period DESC, i.id DESC LIMIT 500`).all(...args);
  return json({ invoices: rows });
});
