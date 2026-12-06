# EduLearn

EduLearn is a local web application for one tutor/admin to manage students, subjects, classes, schedules, learning records, payments, dashboard data, and learning reports.

The repository currently contains an API-backed Next.js frontend, an Express/PostgreSQL backend, database migrations, and product/design documentation.

## Technology

- Frontend: Next.js 16, React 19, JavaScript/JSX, Tailwind CSS 4, Lucide React
- Backend: Node.js ES Modules, Express 5, PostgreSQL, `pg`, node-pg-migrate
- Backend checks: Vitest and Supertest
- API style: REST

## Repository layout

```text
frontend/   Next.js application and active UI routes
backend/    Express API, PostgreSQL configuration, migrations, and tests
docs/       MVP, frontend UI/UX, and design-system documentation
```

## Prerequisites

- Node.js and npm
- PostgreSQL

Install dependencies in both application directories:

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

## Configuration

Create a local backend environment file from `backend/.env.example` and configure the database variables and `PORT` for your machine. Keep credentials and connection strings in local environment files; never commit their values.

The backend listens on port `5000` by default. The frontend API client reads `NEXT_PUBLIC_API_BASE_URL`. Set it in `frontend/.env.local` to the backend API URL, for example:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
```

The frontend client currently falls back to `http://localhost:3000/api` when that variable is not set, so configure the variable when running the backend on its default port `5000`.

## Database migrations

From `backend/`:

```powershell
npm run db:migrate
```

Create a migration with:

```powershell
npm run db:create-migration -- migration_name
```

Roll back the latest migration only when it is safe for the local database:

```powershell
npm run db:rollback
```

## Run locally

Start the backend in one terminal:

```powershell
cd backend
npm run dev
```

Start the frontend in another terminal:

```powershell
cd frontend
npm run dev
```

Open `http://localhost:3000`. The API is available at `http://localhost:5000` by default.

## Verification

Backend tests:

```powershell
cd backend
npm test
```

Frontend lint and production build:

```powershell
cd frontend
npm run lint
npm run build
```

Run the checks relevant to the files you change and record their actual results.
