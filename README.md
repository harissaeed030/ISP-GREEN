# ISP-GREEN

ISP-GREEN is an ISP operations platform foundation for networks with up to 1,000 subscribers.

## Current scaffold
- **Web:** Next.js + React + TypeScript (apps/web)
- **API:** Node.js + Express + TypeScript (apps/api)
- **Database:** PostgreSQL 16
- **Local orchestration:** Docker Compose

The dashboard is a starter UI and the API currently exposes GET /health and GET /api/v1. Customer management, authentication, billing, and network integrations are not implemented yet.

## Run locally with Docker
Requirements: Docker Engine and the Docker Compose plugin.
1. Copy .env.example to .env.
2. Set POSTGRES_PASSWORD in .env to a long, unique password.
3. Run docker compose up --build -d.
4. Open the dashboard at http://localhost:3000.
5. Check API health at http://localhost:4000/health.
6. Stop with docker compose down. To keep database data, do not add -v.

The database port is bound to localhost only. Do not expose PostgreSQL publicly.

## Android workflow
See [Android setup guide](docs/ANDROID-SETUP.md) for the phone-based GitHub and VPS workflow.

## Planned capabilities
- Subscriber, service, package, and connection management
- Recurring billing, invoices, payments, and overdue tracking
- MikroTik RouterOS and PPPoE lifecycle
- FreeRADIUS authentication/accounting
- HSGQ-G04R OLT and Huawei ONT integration, subject to verified firmware/API support
- GenieACS / TR-069
- WhatsApp reminders through an approved provider
- Customer portal and AI-assisted support

## Safety and deployment
- Work on development; keep main stable.
- Never commit API keys, passwords, customer credentials, or real subscriber data.
- Test with mocks and a lab network before any production router/OLT connection.
- Production VPS setup requires firewalling, HTTPS, backups, monitoring, and restricted admin access.

## Project documents
- [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Android setup](docs/ANDROID-SETUP.md)

**Status:** runnable starter scaffold committed; not yet a production ISP management system.
