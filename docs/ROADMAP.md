# ISP-GREEN Development Roadmap

## Phase 0 — Repository foundation
- [x] Create isolated `development` branch
- [x] Document scope, proposed architecture, and safety rules
- [ ] Confirm stack and deployment target
- [ ] Add runnable application scaffold and CI checks

## Phase 1 — Core platform
- [ ] Authentication, sessions, password reset, and role-based access
- [ ] Organization, branches, staff, and audit log
- [ ] Subscriber profiles and service addresses
- [ ] Plans, recurring charges, discounts, and taxes
- [ ] Invoice generation, payment recording, receipts, and aging reports

## Phase 2 — Network operations
- [ ] MikroTik adapter with read-only discovery first
- [ ] PPPoE subscriber provisioning with explicit approval and audit trail
- [ ] FreeRADIUS integration and accounting
- [ ] Network health and session dashboards

## Phase 3 — Device management
- [ ] Verify HSGQ-G04R supported management interfaces and firmware
- [ ] Verify Huawei ONT management method and supported models
- [ ] GenieACS connection and TR-069 provisioning templates
- [ ] Device inventory, status, and safe configuration workflows

## Phase 4 — Customer communication and self-service
- [ ] Customer portal and mobile-responsive experience
- [ ] WhatsApp reminders using an approved WhatsApp Business provider
- [ ] Notification templates, opt-out handling, and delivery logs
- [ ] Support tickets and AI-assisted responses with human handoff

## Phase 5 — Release readiness
- [ ] Automated unit, integration, and end-to-end tests
- [ ] Backups, restore test, monitoring, and alerting
- [ ] Secrets management and security review
- [ ] Staging deployment and acceptance tests
- [ ] Production rollout with rollback plan

## Acceptance rule

A feature is complete only when implementation, tests, documentation, and a safe staging verification exist. Hardware integrations must be tested against the exact device model and firmware; otherwise they remain marked as unverified.
