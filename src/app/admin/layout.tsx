import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import { pageSession } from "@/lib/page-auth";
export const dynamic = "force-dynamic";
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = pageSession("owner");
  return <div className="app"><nav className="nav"><b>NEXUS Owner Console</b><Link href="/admin">Dashboard</Link><Link href="/admin/customers">Customers</Link><Link href="/admin/invoices">Invoices</Link><span className="sp">{s.email}</span><LogoutButton /></nav>{children}</div>;
}
