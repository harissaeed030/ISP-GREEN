# NEXUS — ISP-GREEN

An advanced ISP management platform with an owner-only operations console and a separate, least-privilege customer portal.

> **Public repository:** Never commit customer records, router credentials, API keys, database passwords, WhatsApp tokens, private keys, production logs or `.env.local`. Store secrets only in protected deployment settings.

## Product scope
- Owner/admin console with role-based access control and audit trails.
- Customer portal limited to the signed-in customer's own account.
- Customer, package, subscription and service lifecycle management.
- Billing, invoices, payments, receipts and due tracking.
- MikroTik RouterOS and FreeRADIUS integration.
- Network monitoring, alerts and TR-069 ACS device management.
- WhatsApp Business notifications and AI-assisted support.
- Responsive web application, with Android client planned.

## Status
See [docs/status.md](docs/status.md) for exactly what is implemented, tested and still pending.

## Original foundation notes
The repository contains a Next.js App Router + TypeScript starter, a responsive dashboard shell, environment-variable template, and architecture/roadmap documentation. Dashboard figures are placeholders until real, secured data services are connected. No live network integrations are configured yet.

## Requirements
- Node.js 22.13+ (uses built-in `node:sqlite`)
- npm 10+

## Run locally
```bash
npm install
cp .env.example .env.local   # set DATA_ENCRYPTION_KEY
OWNER_EMAIL=you@example.com OWNER_PASSWORD='long-Passw0rd-here' npm run create-owner
npm run dev
```
Open http://localhost:3000.

## Checks
```bash
npm run typecheck
npm test
npm run build
```

## Documentation
- [Architecture and security boundaries](docs/architecture.md)
- [Implementation roadmap](docs/roadmap.md)

## Production rules
Management APIs must remain server-side and protected by authentication, authorization, customer ownership checks, validation, rate limits and audit logging. Keep routers and ACS on a private management network or controlled VPN. Test integrations against lab devices before enabling write operations.
