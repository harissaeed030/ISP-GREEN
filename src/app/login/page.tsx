"use client";
import { useState } from "react";
export default function Login() {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error || "Login failed");
    location.href = d.role === "owner" ? "/admin" : "/portal";
  }
  return <main className="app" style={{ maxWidth: 400 }}><div className="card"><h2>Green Fiber Net</h2><p>Sign in</p>
    <form onSubmit={submit}><div className="row"><input name="email" type="email" placeholder="Email" required autoComplete="username" style={{ width: "100%" }} /></div>
    <div className="row"><input name="password" type="password" placeholder="Password" required autoComplete="current-password" style={{ width: "100%" }} /></div>
    <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>{err && <p className="err">{err}</p>}</form></div></main>;
}
