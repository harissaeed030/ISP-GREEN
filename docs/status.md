# Implementation status (verified, not aspirational)

Last verified: typecheck clean; `npm test` 5/5 passing; `next build` succeeds; live HTTP smoke test against `next start` passed.

## Implemented and tested
| Module | What exists | How it was verified |
|---|---|---|
| Authentication | scrypt password hashing, server-side sessions (token stored as SHA-256), HttpOnly+SameSite=Strict cookie, account lockout (5 fails/15 min), per-IP and per-account attempt caps, generic login errors, logout invalidation, expiry | automated tests + live HTTP |
| Authorization | `owner` and `customer` roles enforced in every handler (middleware is only a pre-filter); customer identity comes from the session, never from request input | tests: customers get 403 on all admin APIs, portal ignores supplied ids |
| Owner console | Dashboard (real DB figures), customers (list/add), invoices (generate, record payment) | live HTTP page renders + build |
| Customer management | create/update/list/search, packages CRUD API, PPPoE username field, per-customer portal login created by owner | tests |
| Customer portal | own plan, invoices, payments (API and page) | tests: Alice/Bob isolation; live HTTP |
| Billing & accounting | idempotent monthly invoice generation, integer minor-unit money, partial/full payments, overpayment/void/duplicate protection, idempotency keys, summary report | tests |
| Audit log | privileged actions + auth events; tests assert no passwords/router secrets are logged | tests |
| Router inventory | credentials AES-256-GCM encrypted at rest, never returned by any endpoint | tests |
| Backup | `VACUUM INTO` snapshot, verified with integrity_check before reporting success | tests + live HTTP |
| CSRF/headers | same-origin + JSON-only mutations, X-Frame-Options, nosniff, referrer/permissions policy | tests + live HTTP |

## Not implemented yet (no code exists; nothing is simulated)
MikroTik RouterOS API client, FreeRADIUS/PPPoE provisioning and sessions, WhatsApp Business API, network monitoring (NMS), TR-069 ACS, ONU/ONT management, AI support assistant, restore tooling and scheduled backups, Android app (the web UI is responsive but there is no packaged app), owner MFA, package management UI, support tickets, PDF invoices/receipts, online payment gateways, CSV/PDF report export, deployment (Docker/HTTPS) docs.

## Known limitations / deviations
- Database is SQLite via Node's built-in `node:sqlite` (Node >= 22.13, currently flagged experimental) instead of the PostgreSQL recommended in architecture.md. It is adequate for <1,000 customers on one server; all SQL lives behind `src/lib/db.ts` + route handlers, so a later move to PostgreSQL is a contained migration.
- Login rate limiting is DB-backed per account and per IP; behind a proxy set `TRUST_PROXY=1`.
- Single owner account (by design); no password-reset flow yet.
- Backups are written to the same machine; copy them off-site.
- No integration has been tested against real MikroTik, RADIUS, WhatsApp or ACS systems.

## Setup
```bash
npm install
cp .env.example .env.local   # set DATA_ENCRYPTION_KEY
OWNER_EMAIL=you@example.com OWNER_PASSWORD='long-Passw0rd-here' npm run create-owner
npm run dev
```
