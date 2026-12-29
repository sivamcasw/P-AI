# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

P-AI Academy — learning management platform. React (Vite) frontend + FastAPI backend + MS SQL Server database.

## Commands

### Backend (`backend/`)

```
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env   # pre-filled with dev credentials
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

API docs (Swagger): http://127.0.0.1:8000/docs. There is no test suite or linter configured for the backend yet.

### Frontend (`frontend/`)

```
cd frontend
npm install
npm run dev      # dev server at http://localhost:5173, proxies /api/* to port 8000
npm run build
npm run preview
```

No test suite or linter configured for the frontend yet.

### Database (`database/`)

Schema lives in `database/migrations/001_init.sql` (Roles, Users, Courses, Batches, Enrollments, Memberships). To (re)apply it:

```
sqlcmd -S CFS-LAP-035 -U devil -P "Kanna@123" -C -i database\migrations\001_init.sql
```

The SQL Server instance (`CFS-LAP-035`, SQL Server 2025 Express) has TCP/IP disabled — connections must use Named Pipes. This is baked into `backend/app/core/config.py` via the `np:` prefix in the ODBC connection string; don't change it to a TCP-style connection.

There are no down-migrations or a migration runner — new schema changes should be added as new numbered `.sql` files in `database/migrations/`.

## Architecture

### Backend structure

- `app/main.py` — FastAPI app instantiation, CORS (locked to `http://localhost:5173`), router registration.
- `app/core/config.py` — `Settings` (pydantic-settings, reads `backend/.env`); builds the Named-Pipes ODBC connection string.
- `app/core/security.py` — password hashing (bcrypt via passlib) and JWT encode/decode (HS256, `python-jose`).
- `app/core/deps.py` — `get_current_user` (decodes bearer token, loads `User` from DB) and `require_roles(*names)`, a dependency factory used on routes to gate by `User.role.RoleName`.
- `app/db/session.py` — SQLAlchemy engine/session; `Base` for models; `get_db` dependency.
- `app/models/models.py` — all SQLAlchemy models in one file (`Role`, `User`, `Course`, `Batch`, `Enrollment`, `Membership`), mirroring `database/migrations/001_init.sql` table-for-table. Column names are PascalCase to match the SQL Server schema directly (e.g. `User.UserId`, not `user.id`).
- `app/schemas/schemas.py` — Pydantic request/response models, separate from the SQLAlchemy models above.
- `app/routers/` — one router module per resource (`auth`, `courses`, `batches`, `memberships`, `enrollments`), each owning its own `APIRouter(prefix="/api/...")`.

Role-based access control is enforced per-route with `Depends(require_roles("Admin", "SuperAdmin"))` rather than in middleware — check existing routers for the pattern before adding a new protected endpoint. Roles are `SuperAdmin` > `Admin` > `User`, seeded directly into the `Roles` table by the migration.

Uploaded syllabus files (`courses.py`) are written to disk under `settings.UPLOAD_DIR` (default `./uploads/syllabus/`, gitignored) with a UUID filename; only `.pdf`/`.doc`/`.docx` are accepted.

### Frontend structure

- `src/main.jsx` → `src/App.jsx` — route table. `/`, `/login`, `/register` are public; `/dashboard` is wrapped in `ProtectedRoute` restricted to `Admin`/`SuperAdmin`.
- `src/auth/AuthContext.jsx` — holds the JWT in `localStorage`, decodes `{ userId, role }` out of it client-side with `jwt-decode` (no server round-trip to fetch the current user), exposes `login`/`logout`/`user` via context.
- `src/ProtectedRoute.jsx` — redirects to `/login` if unauthenticated or if `user.role` isn't in the allowed `roles` list.
- `src/api/client.js` — single shared axios instance (`baseURL: "/api"`), attaches `Authorization: Bearer <token>` from `localStorage` via a request interceptor. Use this client for all backend calls rather than raw `axios`/`fetch`, so auth headers stay consistent.
- `vite.config.js` proxies `/api` to `http://127.0.0.1:8000` in dev — the backend must be running on port 8000 for the frontend dev server to work.
- `src/pages/` — one component per route (`HomePage`, `Login`, `Register`, `AdminDashboard`).
- `src/theme/ThemeContext.jsx` — light/dark theme context, toggled via `src/components/ThemeToggle.jsx`.

### Cross-cutting

- JWT payload is `{ sub: UserId, role: RoleName, exp }`; the frontend trusts the role claim as-is (decoded client-side) for UI gating, while the backend re-derives the `User`/role from the DB on every request in `get_current_user` — don't assume the two are the same trust boundary.
- `backend/.env` holds live DB and JWT secret values and must never be committed (already gitignored).
