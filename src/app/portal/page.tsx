import LogoutButton from "@/components/LogoutButton";
import { getDb } from "@/lib/db";
import { pageSession, money } from "@/lib/page-auth";
export const dynamic = "force-dynamic";
export default function Portal() {
  const s = pageSession("customer"); const db = getDb();   // customer id comes from the server session only
  const c = db.prepare(`SELECT c.code,c.name,c.status,p.name pkg,p.speed_down_kbps d,p.speed_up_kbps u FROM customers c LEFT JOIN packages p ON p.id=c.package_id WHERE c.id=?`).get(s.customerId) as any;
  const inv = db.prepare(`SELECT i.number,i.period,i.amount_minor,i.due_date,i.status,COALESCE((SELECT SUM(amount_minor) FROM payments WHERE invoice_id=i.id),0) paid FROM invoices i WHERE i.customer_id=? ORDER BY i.period DESC`).all(s.customerId) as any[];
  return <div className="app"><nav className="nav"><b>Green Fiber Net</b><span className="sp">{c.name} ({c.code})</span><LogoutButton /></nav>
    <div className="card"><h3>My plan</h3><p>{c.pkg ? `${c.pkg} · ${c.d / 1000}/${c.u / 1000} Mbps` : "No package assigned"} · Account {c.status}</p></div>
    <div className="card"><h3>My invoices</h3><table><thead><tr><th>Number</th><th>Period</th><th>Due</th><th>Amount</th><th>Paid</th><th>Status</th></tr></thead>
    <tbody>{inv.map(r => <tr key={r.number}><td>{r.number}</td><td>{r.period}</td><td>{r.due_date}</td><td>{money(r.amount_minor)}</td><td>{money(r.paid)}</td><td>{r.status}</td></tr>)}</tbody></table>{!inv.length && <p>No invoices yet.</p>}</div></div>;
}
