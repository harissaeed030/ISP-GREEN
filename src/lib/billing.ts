import type { DatabaseSync } from "node:sqlite";
import { tx } from "./db";
import { config } from "./config";
import { HttpError } from "./auth";

export const PERIOD_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function generateInvoices(db: DatabaseSync, period: string): { created: number; skippedExisting: number; skippedNoPackage: number } {
  if (!PERIOD_RE.test(period)) throw new HttpError(400, "period must be YYYY-MM");
  const due = `${period}-${String(config.dueDay).padStart(2, "0")}`;
  return tx(db, () => {
    const customers = db.prepare(`SELECT c.id, c.package_id, p.price_minor FROM customers c LEFT JOIN packages p ON p.id=c.package_id WHERE c.status='active'`).all() as
      { id: number; package_id: number | null; price_minor: number | null }[];
    let created = 0, skippedExisting = 0, skippedNoPackage = 0;
    const ins = db.prepare("INSERT OR IGNORE INTO invoices(number,customer_id,period,amount_minor,due_date) VALUES (?,?,?,?,?)");
    for (const c of customers) {
      if (c.package_id == null || c.price_minor == null) { skippedNoPackage++; continue; }
      const number = `INV-${period.replace("-", "")}-${String(c.id).padStart(5, "0")}`;
      const r = ins.run(number, c.id, period, c.price_minor, due);
      if (Number(r.changes) === 1) created++; else skippedExisting++;
    }
    return { created, skippedExisting, skippedNoPackage };
  });
}

export function paidTotal(db: DatabaseSync, invoiceId: number): number {
  return (db.prepare("SELECT COALESCE(SUM(amount_minor),0) s FROM payments WHERE invoice_id=?").get(invoiceId) as { s: number }).s;
}

export function recordPayment(db: DatabaseSync, input: { invoiceId: number; amountMinor: number; method: string; reference?: string; idempotencyKey?: string; actorUserId: number }) {
  return tx(db, () => {
    if (input.idempotencyKey) {
      const ex = db.prepare("SELECT * FROM payments WHERE idempotency_key=?").get(input.idempotencyKey) as { invoice_id: number; amount_minor: number } | undefined;
      if (ex) {
        if (ex.invoice_id !== input.invoiceId || ex.amount_minor !== input.amountMinor) throw new HttpError(409, "Idempotency key reused with different payload");
        return { payment: ex, replay: true, status: (db.prepare("SELECT status FROM invoices WHERE id=?").get(input.invoiceId) as { status: string }).status };
      }
    }
    const inv = db.prepare("SELECT * FROM invoices WHERE id=?").get(input.invoiceId) as { id: number; customer_id: number; amount_minor: number; status: string } | undefined;
    if (!inv) throw new HttpError(404, "Invoice not found");
    if (inv.status === "void") throw new HttpError(409, "Invoice is void");
    const remaining = inv.amount_minor - paidTotal(db, inv.id);
    if (remaining <= 0) throw new HttpError(409, "Invoice already fully paid");
    if (input.amountMinor > remaining) throw new HttpError(409, `Amount exceeds remaining balance (${remaining})`);
    const r = db.prepare("INSERT INTO payments(invoice_id,customer_id,amount_minor,method,reference,idempotency_key,recorded_by) VALUES (?,?,?,?,?,?,?)")
      .run(inv.id, inv.customer_id, input.amountMinor, input.method, input.reference ?? null, input.idempotencyKey ?? null, input.actorUserId);
    const status = remaining - input.amountMinor === 0 ? "paid" : "partial";
    db.prepare("UPDATE invoices SET status=? WHERE id=?").run(status, inv.id);
    return { payment: { id: Number(r.lastInsertRowid), invoice_id: inv.id, amount_minor: input.amountMinor }, replay: false, status };
  });
}

export function reportSummary(db: DatabaseSync, period: string) {
  const one = <T,>(sql: string, ...a: (string | number)[]) => db.prepare(sql).get(...a) as T;
  const byStatus = db.prepare("SELECT status, COUNT(*) n FROM customers GROUP BY status").all() as { status: string; n: number }[];
  const billed = one<{ s: number; n: number }>("SELECT COALESCE(SUM(amount_minor),0) s, COUNT(*) n FROM invoices WHERE period=? AND status!='void'", period);
  const collected = one<{ s: number }>("SELECT COALESCE(SUM(p.amount_minor),0) s FROM payments p JOIN invoices i ON i.id=p.invoice_id WHERE i.period=?", period);
  const outstanding = one<{ s: number }>(`SELECT COALESCE(SUM(i.amount_minor - COALESCE((SELECT SUM(amount_minor) FROM payments WHERE invoice_id=i.id),0)),0) s FROM invoices i WHERE i.status IN('unpaid','partial')`);
  const today = new Date().toISOString().slice(0, 10);
  const overdue = one<{ n: number }>("SELECT COUNT(*) n FROM invoices WHERE status IN('unpaid','partial') AND due_date<?", today);
  return { period, currency: config.currency, customersByStatus: Object.fromEntries(byStatus.map(r => [r.status, r.n])),
    billedMinor: billed.s, invoiceCount: billed.n, collectedMinor: collected.s, outstandingMinor: outstanding.s, overdueInvoices: overdue.n };
}
