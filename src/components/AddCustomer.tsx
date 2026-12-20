"use client";
import { useState } from "react";
export default function AddCustomer({ packages }: { packages: { id: number; name: string }[] }) {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); const pkg = Number(f.get("packageId"));
    const body: Record<string, unknown> = { name: f.get("name") };
    for (const k of ["phone", "email", "address", "pppoeUsername"]) if (f.get(k)) body[k] = f.get(k);
    if (pkg) body.packageId = pkg;
    const r = await fetch("/api/admin/customers", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json(); if (r.ok) location.reload(); else setMsg(d.error + (d.issues ? ": " + d.issues.map((i: any) => i.path + " " + i.message).join("; ") : ""));
  }
  return <form onSubmit={submit} className="card"><h3>Add customer</h3><div className="row">
    <input name="name" placeholder="Name" required /><input name="phone" placeholder="Phone" /><input name="email" placeholder="Email" type="email" />
    <input name="address" placeholder="Address" /><input name="pppoeUsername" placeholder="PPPoE username" />
    <select name="packageId"><option value="">No package</option>{packages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button>Add</button></div>{msg && <p className="err">{msg}</p>}</form>;
}
