import { getDb } from "@/lib/db";
import AddCustomer from "@/components/AddCustomer";
export const dynamic = "force-dynamic";
export default function Customers() {
  const db = getDb();
  const rows = db.prepare(`SELECT c.code,c.name,c.phone,c.status,p.name pkg FROM customers c LEFT JOIN packages p ON p.id=c.package_id ORDER BY c.id DESC LIMIT 200`).all() as any[];
  const pkgs = (db.prepare("SELECT id,name FROM packages WHERE active=1 ORDER BY price_minor").all() as { id: number; name: string }[]).map(p => ({ id: p.id, name: p.name })); // plain objects: node:sqlite rows cannot cross into client components
  return <><h2>Customers</h2><AddCustomer packages={pkgs} />{!pkgs.length && <p className="card">No packages yet. Create one via POST /api/admin/packages (package UI is pending).</p>}
    <div className="card"><table><thead><tr><th>Code</th><th>Name</th><th>Phone</th><th>Package</th><th>Status</th></tr></thead>
    <tbody>{rows.map(r => <tr key={r.code}><td>{r.code}</td><td>{r.name}</td><td>{r.phone}</td><td>{r.pkg ?? "—"}</td><td>{r.status}</td></tr>)}</tbody></table>{!rows.length && <p>No customers yet.</p>}</div></>;
}
