import { getDb } from "@/lib/db";
import { reportSummary } from "@/lib/billing";
import { money } from "@/lib/page-auth";
export const dynamic = "force-dynamic";
export default function Dashboard() {
  const period = new Date().toISOString().slice(0, 7); const r = reportSummary(getDb(), period);
  const total = Object.values(r.customersByStatus).reduce((a, b) => a + b, 0);
  const stat = (l: string, v: string | number) => <div className="card stat"><small>{l}</small><strong>{v}</strong></div>;
  return <><h2>Overview · {period}</h2><div className="grid">
    {stat("Customers", total)}{stat("Active", r.customersByStatus.active ?? 0)}{stat("Suspended", r.customersByStatus.suspended ?? 0)}
    {stat("Billed", money(r.billedMinor))}{stat("Collected", money(r.collectedMinor))}{stat("Outstanding (all periods)", money(r.outstandingMinor))}{stat("Overdue invoices", r.overdueInvoices)}</div>
    <p className="card">Live network metrics (online sessions, device health) are not shown because the MikroTik, RADIUS and monitoring integrations are not implemented yet.</p></>;
}
