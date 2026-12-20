# NEXUS implementation roadmap

## Foundation
- [x] Repository and Next.js/TypeScript starter
- [x] Responsive operations dashboard shell with honest placeholder metrics
- [x] Architecture and security boundary documentation
- [ ] CI, lint, typecheck and production build verification

## Identity and data
- [ ] PostgreSQL schema and migrations
- [ ] Administrator authentication, MFA-ready policy and server-side RBAC
- [ ] Customer authentication and strict per-customer data isolation
- [ ] Audit events and local-only seed data

## ISP operations
- [ ] Customer profiles, packages, subscriptions and service lifecycle
- [ ] Billing, invoices, payments, receipts and due tracking
- [ ] Customer portal and support tickets
- [ ] MikroTik router inventory and RouterOS adapter
- [ ] FreeRADIUS provisioning and PPPoE session views
- [ ] NMS polling, device health, traffic and alerts
- [ ] WhatsApp Business messaging with consent and delivery logs
- [ ] TR-069 ACS device inventory, provisioning and diagnostics
- [ ] AI support assistant with human approval for operational actions
- [ ] Android client using the same authenticated APIs

A module is complete only after its data, API, UI, authorization tests, error handling and documentation are implemented. Never mark an integration complete until tested against real or approved lab services.
