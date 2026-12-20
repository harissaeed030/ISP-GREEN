import { handle, json } from "@/lib/http";
import { requireCustomer } from "@/lib/auth";
import { getDb } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// customerId always comes from the server-side session, never from the request.
export const GET = handle(async (req) => {
  const s = requireCustomer(req);
  const c = getDb().prepare(`SELECT c.code,c.name,c.phone,c.email,c.address,c.status,p.name package_name,p.speed_down_kbps,p.speed_up_kbps,p.price_minor
    FROM customers c LEFT JOIN packages p ON p.id=c.package_id WHERE c.id=?`).get(s.customerId);
  return json({ customer: c });
});
