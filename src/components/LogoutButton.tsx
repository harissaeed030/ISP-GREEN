"use client";
export default function LogoutButton() {
  return <button className="sec" onClick={async () => { await fetch("/api/auth/logout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }); location.href = "/login"; }}>Log out</button>;
}
