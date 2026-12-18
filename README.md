# ISP-GREEN

ISP-GREEN is an ISP operations platform planned for networks with up to 1,000 subscribers.

## Planned capabilities

- Subscriber, service, package, and connection management
- Recurring billing, invoices, payments, and overdue tracking
- MikroTik RouterOS integration and PPPoE account lifecycle
- FreeRADIUS authentication/accounting integration
- HSGQ-G04R OLT and Huawei ONT management (subject to verified device/API support)
- GenieACS / TR-069 device management
- WhatsApp payment reminders through an approved provider
- Customer self-service portal and responsive mobile experience
- Support workflows and an AI-assisted help agent

## Project status

This repository is at the planning/foundation stage. The current development branch contains the initial project plan; production-ready integrations have **not** been implemented or verified yet.

## Proposed architecture

- Web app: Next.js + TypeScript (responsive web/PWA)
- API: Node.js + TypeScript service
- Database: PostgreSQL
- Background jobs/cache: Redis
- Network services: FreeRADIUS and GenieACS, integrated through documented APIs
- Deployment: Docker Compose for development; hardened server deployment for production

The stack is a proposal for the first implementation phase and may be adjusted after the first technical review.

## Development safety

1. Work on feature branches; keep `main` stable.
2. Never commit secrets, API keys, customer credentials, or real subscriber data.
3. Use mock adapters and a lab network before connecting production routers or OLTs.
4. Require tests and human review before merging or deploying.
5. Treat billing, access control, and network provisioning as security-sensitive.

## Getting started

See [Development roadmap](docs/ROADMAP.md) and [Architecture notes](docs/ARCHITECTURE.md).

## Status

Planning and repository foundation only. No claim is made that hardware integrations, billing, or production deployment are complete.
