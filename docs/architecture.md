# Architecture and security boundaries

## Application
- Web application: Next.js App Router and TypeScript.
- Database: PostgreSQL recommended; add versioned migrations before production records.
- Authentication: maintained auth solution, secure sessions and MFA for administrators.
- Integrations: server-side adapters for MikroTik RouterOS, FreeRADIUS, WhatsApp Business, ACS/TR-069, payments and monitoring.

## Access boundaries
- Only authenticated, authorized administrators can access the operations console.
- Customer requests must be scoped on the server to the authenticated customer identity. Never trust a customer ID supplied by the browser.
- Customers can only access their own profile, package, invoices, payment history and support tickets.
- Router, RADIUS, ACS and billing administration endpoints must never be exposed to customer roles.
- Log privileged actions and require explicit confirmation for disruptive network operations.

## Network security
- Keep router and ACS management on a private management network or controlled VPN.
- Store credentials only in protected environment variables or a secrets manager.
- Start integrations read-only; test against lab devices before enabling write operations.
- Use validation, rate limits, timeouts, retries and idempotency.

## Public repository warning
This repository is public. Never commit real customer data, router backups, credentials, API tokens, private keys, production logs or .env.local.
