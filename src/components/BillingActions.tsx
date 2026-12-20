"use client";
import { useState } from "react";
export function RunBilling() {
  const [msg, setMsg] = useState(""); const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  return <div className="card"><div className="row"><input value={period} onChange={e => setPeriod(e.target.value)} placeholder="YYYY-MM" />
    <button onClick={async () => { const r = await fetch("/api/admin/billing/run", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ period }) }); const d = await r.json();
      setMsg(r.ok ? `Created ${d.created}, already existed ${d.skippedExisting}, no package ${d.skippedNoPackage}` : d.error); if (r.ok) setTimeout(() => location.reload(), 1200); }}>Generate invoices</button></div>{msg && <p>{msg}</p>}</div>;
}
export function PayButton({ invoiceId, remainingMinor }: { invoiceId: number; remainingMinor: number }) {
  const [msg, setMsg] = useState("");
  return <span><button className="sec" onClick={async () => {
    const v = prompt("Amount received (e.g. 1500.00)", (remainingMinor / 100).toFixed(2)); if (!v) return;
    const amountMinor = Math.round(Number(v) * 100); const method = prompt("Method: cash, bank, jazzcash, easypaisa, other", "cash") || "cash";
    const r = await fetch("/api/admin/payments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ invoiceId, amountMinor, method, idempotencyKey: crypto.randomUUID() }) });
    const d = await r.json(); if (r.ok) location.reload(); else setMsg(d.error);
  }}>Record payment</button>{msg && <small className="err"> {msg}</small>}</span>;
}
