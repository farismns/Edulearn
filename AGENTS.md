# EduLearn Repository Guidance

## Project scope

EduLearn is a local tutoring-management application for one tutor/admin. The current repository contains an Express/PostgreSQL backend, a Next.js/React frontend, PostgreSQL migrations, and product/design documentation.

Treat the current source code and the documents that exist in `docs/` as the project reference. The available documents are:

- `docs/EduLearn-MVP-V2.md` — MVP scope, data model, and API conventions.
- `docs/EduLearn-V2-Frontend-UIUX-Guideline.md` — frontend architecture and UI behavior.
- `docs/edulearn-design-system-v2.md` — visual tokens and design rules.

Do not assume a documented feature is implemented until the relevant route, module, or test exists in the repository.

## Current structure

- `backend/` — Node.js ES Modules application using Express 5, `pg`, and node-pg-migrate.
  - `src/app.js` registers the REST API routes.
  - `src/modules/` contains students, subjects, classes, schedules, learning records, payments, reports, and dashboard modules.
  - `migrations/` contains PostgreSQL schema changes.
  - `src/tests/` contains Vitest/Supertest tests.
- `frontend/` — Next.js 16 and React 19 application using JavaScript/JSX.
  - `src/app/` contains the active routes and root layout.
  - `src/components/` contains shared layout and UI components.
  - `src/features/` contains feature workspaces and API services.
  - `src/lib/api/client.js` is the shared API client.
- `docs/` — product and frontend design documentation.

## Implementation conventions

- Keep the backend as a modular monolith. Preserve the flow `routes → controller → service → repository` used by existing modules.
- Keep HTTP concerns in controllers, business rules in services, and SQL/data access in repositories.
- Use the shared frontend API client and feature services. Do not duplicate fetch configuration in individual components.
- Treat PostgreSQL/backend API data as the source of truth. Do not add browser `localStorage` or mock data as the primary data path unless the task explicitly requests a demo or fallback.
- Reuse existing layout and UI components. Keep generic components free of domain-specific business rules.
- Preserve existing success/error response shapes and align request payloads with the backend implementation.

## Security and configuration

- Keep database credentials, API URLs, ports, and other configuration in environment variables. Never commit or print secret values.
- Do not store passwords, tokens, or other authentication secrets in browser storage, logs, or API responses.
- Enforce data-access rules in the backend; frontend checks are not a security boundary.
- Avoid logging sensitive student or family information.

## Database changes

- Use PostgreSQL through the existing configuration.
- Add a new timestamped snake_case migration for schema changes. Do not rewrite an applied migration.
- Provide a reversible `down` migration and preserve foreign-key integrity.
- Do not run destructive database operations without explicit user approval.

## Verification

Read the relevant `package.json` before running commands. The currently defined checks are:

- Backend: from `backend/`, `npm test`, `npm run start`, and `npm run dev`.
- Frontend: from `frontend/`, `npm run lint`, `npm run build`, `npm run start`, and `npm run dev`.

Report the exact commands run and their results. Do not claim a check passed if it was not executed. Keep changes focused and avoid unrelated refactoring.
