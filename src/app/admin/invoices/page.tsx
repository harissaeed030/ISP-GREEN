import { getDb } from "@/lib/db";
import { money } from "@/lib/page-auth";
import { RunBilling, PayButton } from "@/components/BillingActions";
export const dynamic = "force-dynamic";
export default function Invoices() {
  const rows = getDb().prepare(`SELECT i.id,i.number,i.period,i.amount_minor,i.due_date,i.status,c.name,COALESCE((SELECT SUM(amount_minor) FROM payments WHERE invoice_id=i.id),0) paid
    FROM invoices i JOIN customers c ON c.id=i.customer_id ORDER BY i.period DESC,i.id DESC LIMIT 300`).all() as any[];
  return <><h2>Invoices</h2><RunBilling /><div className="card"><table><thead><tr><th>Number</th><th>Customer</th><th>Due</th><th>Amount</th><th>Paid</th><th>Status</th><th></th></tr></thead>
    <tbody>{rows.map(r => <tr key={r.id}><td>{r.number}</td><td>{r.name}</td><td>{r.due_date}</td><td>{money(r.amount_minor)}</td><td>{money(r.paid)}</td><td>{r.status}</td>
      <td>{(r.status === "unpaid" || r.status === "partial") && <PayButton invoiceId={r.id} remainingMinor={r.amount_minor - r.paid} />}</td></tr>)}</tbody></table>{!rows.length && <p>No invoices yet.</p>}</div></>;
}
