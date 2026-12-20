import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { freshEnv, call, loginCookie, OWNER_PW, CUST_PW } from "./helpers";
import { hashPassword, verifyPassword, encryptSecret, decryptSecret, passwordPolicyError } from "../src/lib/crypto";
import { verifyBackup } from "../src/lib/backup";

test("crypto: password hashing and secret encryption", () => {
  process.env.DATA_ENCRYPTION_KEY = "k".repeat(40);
  const h = hashPassword("Abcdefghij12"); assert.ok(verifyPassword("Abcdefghij12", h)); assert.ok(!verifyPassword("wrong", h));
  assert.notEqual(hashPassword("Abcdefghij12"), h, "salted");
  const e = encryptSecret("router-pass"); assert.ok(!e.includes("router-pass")); assert.equal(decryptSecret(e), "router-pass");
  assert.throws(() => decryptSecret(e.slice(0, -2) + "AA"));
  assert.ok(passwordPolicyError("short")); assert.equal(passwordPolicyError("Abcdefghij12"), null);
});

test("full flow: auth, RBAC, customer isolation, billing, payments, audit, backup, router secrecy", async () => {
  const { db, dir } = freshEnv();
  const pk = await import("../src/app/api/admin/packages/route");
  const cu = await import("../src/app/api/admin/customers/route");
  const cuId = await import("../src/app/api/admin/customers/[id]/route");
  const portalAccess = await import("../src/app/api/admin/customers/[id]/portal-access/route");
  const bill = await import("../src/app/api/admin/billing/run/route");
  const inv = await import("../src/app/api/admin/invoices/route");
  const pay = await import("../src/app/api/admin/payments/route");
  const rep = await import("../src/app/api/admin/reports/summary/route");
  const aud = await import("../src/app/api/admin/audit/route");
  const bk = await import("../src/app/api/admin/backup/route");
  const rt = await import("../src/app/api/admin/routers/route");
  const pMe = await import("../src/app/api/portal/me/route");
  const pInv = await import("../src/app/api/portal/invoices/route");
  const pPay = await import("../src/app/api/portal/payments/route");

  // unauthenticated access denied everywhere
  for (const [h, m, p] of [[pk.GET, "GET", "/api/admin/packages"], [cu.GET, "GET", "/api/admin/customers"], [inv.GET, "GET", "/api/admin/invoices"], [aud.GET, "GET", "/api/admin/audit"], [pMe.GET, "GET", "/api/portal/me"]] as const)
    assert.equal((await call(h as any, m, p)).status, 401, p);

  const owner = await loginCookie("owner@test.local", OWNER_PW);
  const r1 = await call(pk.POST, "POST", "/api/admin/packages", { cookie: owner, body: { name: "10 Mbps", speedDownKbps: 10000, speedUpKbps: 5000, priceMinor: 150000 } });
  assert.equal(r1.status, 201); const pkgId = (await r1.json()).id;
  const mk = async (name: string, extra = {}) => (await (await call(cu.POST, "POST", "/api/admin/customers", { cookie: owner, body: { name, packageId: pkgId, ...extra } })).json()).id as number;
  const a = await mk("Alice", { pppoeUsername: "alice01" }), b = await mk("Bob"), c = await mk("NoPkgCarol");
  db.prepare("UPDATE customers SET package_id=NULL WHERE id=?").run(c);
  assert.equal((await call(cu.POST, "POST", "/api/admin/customers", { cookie: owner, body: { name: "Dup", pppoeUsername: "alice01" } })).status, 409);
  assert.equal((await call(cu.POST, "POST", "/api/admin/customers", { cookie: owner, body: { name: "", evil: 1 } })).status, 400);
  assert.equal((db.prepare("SELECT code FROM customers WHERE id=?").get(a) as any).code, `GF-${String(a).padStart(5, "0")}`);

  // customer portal accounts
  assert.equal((await call(portalAccess.POST, "POST", "/x", { cookie: owner, params: { id: String(a) }, body: { email: "alice@x.com", password: "weak" } })).status, 400);
  for (const [id, em] of [[a, "alice@x.com"], [b, "bob@x.com"]] as const)
    assert.equal((await call(portalAccess.POST, "POST", "/x", { cookie: owner, params: { id: String(id) }, body: { email: em, password: CUST_PW } })).status, 201);
  const alice = await loginCookie("alice@x.com", CUST_PW), bob = await loginCookie("bob@x.com", CUST_PW);

  // customers cannot touch admin APIs
  for (const h of [pk.GET, cu.GET, inv.GET, aud.GET, rep.GET, rt.GET]) assert.equal((await call(h as any, "GET", "/x", { cookie: alice })).status, 403);
  assert.equal((await call(bk.POST, "POST", "/x", { cookie: alice, body: {} })).status, 403);
  assert.equal((await call(cuId.GET, "GET", "/x", { cookie: alice, params: { id: String(b) } })).status, 403);
  // owner cannot use portal endpoints (no customer identity)
  assert.equal((await call(pMe.GET, "GET", "/x", { cookie: owner })).status, 403);

  // billing: idempotent, skips customers without package
  const run1 = await (await call(bill.POST, "POST", "/x", { cookie: owner, body: { period: "2026-12" } })).json();
  assert.deepEqual(run1, { created: 2, skippedExisting: 0, skippedNoPackage: 1 });
  const run2 = await (await call(bill.POST, "POST", "/x", { cookie: owner, body: { period: "2026-12" } })).json();
  assert.deepEqual(run2, { created: 0, skippedExisting: 2, skippedNoPackage: 1 });
  assert.equal((await call(bill.POST, "POST", "/x", { cookie: owner, body: { period: "2026-13" } })).status, 400);
  const invoices = (await (await call(inv.GET, "GET", "/x", { cookie: owner })).json()).invoices as any[];
  assert.equal(invoices.length, 2); const aInv = invoices.find(i => i.customer_id === a), bInv = invoices.find(i => i.customer_id === b);

  // payments: partial -> paid, overpay rejected, idempotent replay, void rejected
  const P = (body: any) => call(pay.POST, "POST", "/x", { cookie: owner, body });
  let r = await P({ invoiceId: aInv.id, amountMinor: 50000, method: "cash", idempotencyKey: "key-aaaa-1" });
  assert.equal(r.status, 201); assert.equal((await r.json()).invoiceStatus, "partial");
  r = await P({ invoiceId: aInv.id, amountMinor: 50000, method: "cash", idempotencyKey: "key-aaaa-1" });
  assert.equal(r.status, 200); assert.equal((await r.json()).replay, true);
  assert.equal((await P({ invoiceId: aInv.id, amountMinor: 60000, method: "cash", idempotencyKey: "key-aaaa-1" })).status, 409, "key reuse w/ different payload");
  assert.equal((await P({ invoiceId: aInv.id, amountMinor: 100001, method: "bank" })).status, 409, "overpay");
  assert.equal((await P({ invoiceId: aInv.id, amountMinor: -5, method: "bank" })).status, 400);
  r = await P({ invoiceId: aInv.id, amountMinor: 100000, method: "bank" }); assert.equal((await r.json()).invoiceStatus, "paid");
  assert.equal((await P({ invoiceId: aInv.id, amountMinor: 1, method: "bank" })).status, 409, "already paid");
  assert.equal((db.prepare("SELECT COUNT(*) n FROM payments WHERE invoice_id=?").get(aInv.id) as any).n, 2);
  db.prepare("UPDATE invoices SET status='void' WHERE id=?").run(bInv.id);
  assert.equal((await P({ invoiceId: bInv.id, amountMinor: 1, method: "cash" })).status, 409);
  db.prepare("UPDATE invoices SET status='unpaid' WHERE id=?").run(bInv.id);

  // portal isolation: each customer sees only own data
  const aliceInv = (await (await call(pInv.GET, "GET", "/x", { cookie: alice })).json()).invoices as any[];
  const bobInv = (await (await call(pInv.GET, "GET", "/x", { cookie: bob })).json()).invoices as any[];
  assert.equal(aliceInv.length, 1); assert.equal(bobInv.length, 1);
  assert.notEqual(aliceInv[0].number, bobInv[0].number);
  assert.equal(aliceInv[0].paid_minor, 150000); assert.equal(bobInv[0].paid_minor, 0);
  assert.equal((await (await call(pMe.GET, "GET", "/x", { cookie: bob })).json()).customer.name, "Bob");
  assert.equal(((await (await call(pPay.GET, "GET", "/x", { cookie: bob })).json()).payments as any[]).length, 0);
  assert.equal(((await (await call(pPay.GET, "GET", "/x", { cookie: alice })).json()).payments as any[]).length, 2);
  // a customer-supplied id is ignored
  assert.equal((await (await call(pMe.GET, "GET", "/x?customerId=" + a, { cookie: bob })).json()).customer.name, "Bob");

  // reports
  const sum = await (await call(rep.GET, "GET", "/x?period=2026-12", { cookie: owner })).json();
  assert.equal(sum.billedMinor, 300000); assert.equal(sum.collectedMinor, 150000); assert.equal(sum.outstandingMinor, 150000);
  assert.equal(sum.customersByStatus.active, 3);

  // router creds: encrypted at rest, never returned
  const rr = await call(rt.POST, "POST", "/x", { cookie: owner, body: { name: "core1", host: "10.0.0.1", username: "apiuser", password: "SuperSecretRouterPw" } });
  assert.equal(rr.status, 201);
  const list = JSON.stringify(await (await call(rt.GET, "GET", "/x", { cookie: owner })).json());
  assert.ok(!list.includes("SuperSecretRouterPw") && !list.includes("apiuser") && !/enc/.test(list));
  const raw = db.prepare("SELECT username_enc,password_enc FROM routers").get() as any;
  assert.ok(!raw.password_enc.includes("SuperSecret") && !raw.username_enc.includes("apiuser"));
  // audit never contains secrets or passwords
  const auditText = JSON.stringify((await (await call(aud.GET, "GET", "/x", { cookie: owner })).json()).events);
  assert.ok(!auditText.includes("SuperSecretRouterPw") && !auditText.includes(CUST_PW) && !auditText.includes(OWNER_PW));
  for (const act of ["auth.login", "customer.create", "billing.run", "payment.record", "router.create", "customer.portal_create"]) assert.ok(auditText.includes(act), act);

  // backup
  const b1 = await call(bk.POST, "POST", "/x", { cookie: owner, body: {} }); assert.equal(b1.status, 201);
  const info = await b1.json(); assert.ok(existsSync(join(dir, "bk", info.name))); verifyBackup(join(dir, "bk", info.name));
});

test("sessions: logout, CSRF/content-type, lockout, generic errors, rate limiting", async () => {
  freshEnv();
  const { POST: login } = await import("../src/app/api/auth/login/route");
  const { POST: logout } = await import("../src/app/api/auth/logout/route");
  const { GET: me } = await import("../src/app/api/auth/me/route");
  const pk = await import("../src/app/api/admin/packages/route");
  const cookie = await loginCookie("owner@test.local", OWNER_PW);
  assert.equal((await call(me, "GET", "/x", { cookie })).status, 200);
  // cross-origin and non-JSON mutations are blocked
  assert.equal((await call(pk.POST, "POST", "/x", { cookie, headers: { origin: "https://evil.example" }, body: { name: "x", speedDownKbps: 1, speedUpKbps: 1, priceMinor: 0 } })).status, 403);
  const form = await pk.POST(new Request("http://localhost:3000/x", { method: "POST", headers: { host: "localhost:3000", cookie, "content-type": "text/plain" }, body: "{}" }), {});
  assert.equal(form.status, 415);
  // logout invalidates server-side
  assert.equal((await call(logout, "POST", "/x", { cookie, body: {} })).status, 200);
  assert.equal((await call(me, "GET", "/x", { cookie })).status, 401);
  // wrong password -> same message for unknown and wrong; lockout after 5
  const bad = await call(login, "POST", "/x", { body: { email: "nobody@test.local", password: "x" } });
  const bad2 = await call(login, "POST", "/x", { body: { email: "owner@test.local", password: "wrong" } });
  assert.equal(bad.status, 401); assert.deepEqual(await bad.json(), await bad2.json());
  for (let i = 0; i < 4; i++) await call(login, "POST", "/x", { body: { email: "owner@test.local", password: "wrong" } });
  assert.equal((await call(login, "POST", "/x", { body: { email: "owner@test.local", password: OWNER_PW } })).status, 423, "locked even with correct password");
});

test("rate limit: per-key attempt cap returns 429", async () => {
  freshEnv();
  const { POST: login } = await import("../src/app/api/auth/login/route");
  let last = 0;
  for (let i = 0; i < 25; i++) last = (await call(login, "POST", "/x", { body: { email: `u${i % 1}@test.local`, password: "bad" } })).status;
  assert.equal(last, 429);
});

test("expired session and deactivated user are rejected", async () => {
  const { db } = freshEnv();
  const { GET: me } = await import("../src/app/api/auth/me/route");
  const cookie = await loginCookie("owner@test.local", OWNER_PW);
  db.prepare("UPDATE sessions SET expires_at=?").run(Date.now() - 1000);
  assert.equal((await call(me, "GET", "/x", { cookie })).status, 401);
  const c2 = await loginCookie("owner@test.local", OWNER_PW);
  db.prepare("UPDATE users SET active=0").run();
  assert.equal((await call(me, "GET", "/x", { cookie: c2 })).status, 401);
});
