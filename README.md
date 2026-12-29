# P-AI Academy

Learning management platform for P-AI Academy. Stack: React (Vite) + FastAPI + MS SQL Server.

## Roles

- **SuperAdmin** — head of institution
- **Admin** — internal manager (courses, batches, syllabus, memberships, enrollments)
- **User** — end user / student

## Project layout

```
P-AI/
  backend/    FastAPI app (app/), SQLAlchemy models, JWT auth
  frontend/   React (Vite) app — registration, login, admin dashboard
  database/   SQL migration scripts
```

## Database

- Server: `CFS-LAP-035` (SQL Server 2025 Express)
- Database: `P-AI`
- Connects over **Named Pipes** (`np:` prefix) — TCP/IP is disabled on this instance.
- Schema: `database/migrations/001_init.sql` (Roles, Users, Courses, Batches, Enrollments, Memberships)

To (re)apply the schema:

```
sqlcmd -S CFS-LAP-035 -U devil -P "Kanna@123" -C -i database\migrations\001_init.sql
```

## Backend setup

```
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env   # already pre-filled with dev credentials
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs

### Key endpoints

| Method | Path | Role |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| POST | /api/courses | Admin, SuperAdmin |
| GET | /api/courses | any |
| POST | /api/courses/{id}/syllabus | Admin, SuperAdmin (file upload) |
| POST | /api/batches | Admin, SuperAdmin |
| GET | /api/batches | any |
| GET | /api/memberships/users | Admin, SuperAdmin |
| PATCH | /api/memberships/users/{id}/status | Admin, SuperAdmin |
| POST | /api/enrollments | authenticated user |
| GET | /api/enrollments | Admin, SuperAdmin |

## Frontend setup

```
cd frontend
npm install
npm run dev
```

App: http://localhost:5173 — proxies `/api/*` to the backend on port 8000.

Pages: `/register`, `/login`, `/dashboard` (Admin/SuperAdmin only, for now).

## Notes

- Passwords are hashed with bcrypt; sessions use JWT bearer tokens.
- Uploaded syllabus files are stored under `backend/uploads/syllabus/` (gitignored).
- `backend/.env` contains live DB credentials — do not commit it (already in `.gitignore`).
