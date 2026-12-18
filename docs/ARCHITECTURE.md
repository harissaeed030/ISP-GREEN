# Architecture Notes

## Proposed components

| Component | Responsibility |
|---|---|
| Web/PWA | Staff dashboard and customer portal |
| API service | Authentication, business rules, billing, and integrations |
| PostgreSQL | Customers, services, invoices, payments, audit events |
| Redis | Background jobs, rate limits, and short-lived cache |
| Worker | Scheduled invoices, reminders, and network synchronization |
| FreeRADIUS | PPPoE authentication/accounting integration |
| MikroTik adapter | RouterOS API integration behind a controlled service boundary |
| GenieACS adapter | TR-069 device management |
| OLT/ONT adapters | Vendor-specific integrations after protocol/firmware verification |

## Design requirements

- Tenant/organization scoping on every customer and billing query.
- Role-based access control and append-only audit events for sensitive operations.
- Idempotency for payments, invoice generation, and provisioning jobs.
- Network integrations must support dry-run and read-only modes before write operations.
- Store secrets only in deployment secret stores or environment variables; never in Git.
- Do not store plaintext PPPoE passwords. Use an appropriate credential strategy and limit access.
- All external integrations need timeouts, retries with backoff, structured logs, and health checks.

## Open technical decisions

1. Confirm preferred hosting (VPS/provider) and domain.
2. Confirm whether the current MikroTik is RouterOS v6 or v7.
3. Confirm HSGQ-G04R firmware and available management protocol/API.
4. Confirm Huawei ONT models and whether GenieACS is already deployed.
5. Select an approved WhatsApp Business API provider.

No hardware capability is assumed until verified against the exact model, firmware, and vendor interface.
