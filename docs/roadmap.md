# NEXUS implementation roadmap

## Foundation
- [x] Repository and Next.js/TypeScript starter
- [x] Responsive operations dashboard shell with honest placeholder metrics
- [x] Architecture and security boundary documentation
- [x] CI (typecheck, tests, build)

## Identity and data
- [x] Versioned schema migrations (SQLite for now; PostgreSQL deferred — see docs/status.md)
- [x] Owner authentication + server-side RBAC (MFA still pending)
- [x] Customer authentication and per-customer data isolation (tested)
- [x] Audit events (seed data intentionally none; owner created via script)

## ISP operations
- [x] Customer profiles, packages, status lifecycle (subscriptions/proration pending)
- [x] Billing, invoices, payments, due tracking (receipts/PDF pending)
- [~] Customer portal done; support tickets pending
- [ ] MikroTik router inventory and RouterOS adapter
- [ ] FreeRADIUS provisioning and PPPoE session views
- [ ] NMS polling, device health, traffic and alerts
- [ ] WhatsApp Business messaging with consent and delivery logs
- [ ] TR-069 ACS device inventory, provisioning and diagnostics
- [ ] AI support assistant with human approval for operational actions
- [ ] Android client using the same authenticated APIs

A module is complete only after its data, API, UI, authorization tests, error handling and documentation are implemented. Never mark an integration complete until tested against real or approved lab services.
