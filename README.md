# Fabsence

A multi-tenant SaaS application for tracking student attendance, built with
Django REST Framework and React. Each organization (tenant) gets an isolated
view of its own departments, courses, subjects, students, faculty, and
attendance records.

## Stack

- **Backend:** Django 5 + Django REST Framework, JWT auth (SimpleJWT), MySQL
- **Frontend:** React 18 + Vite, React Router, Tailwind CSS
- **Roles:** Admin, Faculty, Student — each with a distinct dashboard and
  permission set

## Features

- Multi-tenant organization isolation across all data (departments, courses,
  subjects, students, faculty, attendance, notifications)
- Role-based dashboards and route protection
- Attendance sessions and records, with configurable low-attendance
  thresholds
- Consent-based face attendance: administrators enroll a face template from a
  local photo, then faculty can scan the selected class and review every
  suggested mark before saving it
- Reports (PDF/Excel export via ReportLab and openpyxl, plus a matplotlib
  attendance-trend chart embedded in both the Reports page and the PDF)
- Forgot-password flow: emails a one-time code, verified server-side, to
  reset a password
- Notifications
- Billing scaffolding (plans and subscriptions)

## Getting started

### Prerequisites

- Python 3.12
- Node.js 24
- A MySQL server (local, Docker, or a hosted instance)

### Backend

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate        # .venv/bin/activate on macOS/Linux
pip install -r requirements.txt
cp .env.example .env          # fill in SECRET_KEY and DATABASE_URL
python manage.py migrate
python manage.py seed            # optional: demo org, departments, subjects, students, 4 months of attendance history
python manage.py runserver --nothreading
```

`seed` is idempotent — safe to re-run — and prints the demo login credentials
(`admin@example.com` / `faculty@example.com` / `student@example.com`) when
it finishes.

If your `DATABASE_URL` points at a remote database, use `--nothreading` on
`runserver` locally — Django's dev server spins up a fresh OS thread per
request by default, and since DB connections are thread-local, that defeats
`CONN_MAX_AGE` connection reuse (settings.py) and you pay a full connection
handshake on every request. A single-threaded dev server reuses one
connection across requests instead. This doesn't apply in production behind
a real WSGI server (gunicorn/uwsgi), which already reuses long-lived workers.

Password-reset emails print to the console by default (no setup needed for
local dev). To actually receive them, set `EMAIL_HOST_USER`/`EMAIL_HOST_PASSWORD`
in `backend/.env` — see the comments in `backend/.env.example`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Running tests

```bash
# backend
cd backend && python manage.py test

# frontend
cd frontend && npm run test
npm run lint
```

CI runs both suites (plus a frontend production build) on every push and
pull request against `main` — see [.github/workflows/ci.yml](.github/workflows/ci.yml).

## Face attendance

1. An **admin** opens **Students**, clicks the camera icon for a student, uses
   a clear front-facing photo, and records the student's consent.
2. A **faculty** member opens **Attendance**, selects their subject and class,
   then chooses **Scan faces for attendance**.
3. The browser matches only the consented profiles for that selected class.
   The faculty member reviews and can correct the suggested present/absent
   marks before submitting the attendance session.

The original enrollment photo and camera frames remain in the browser. The
server stores a face template, which is still sensitive biometric data. Use
HTTPS, obtain any required consent, restrict admin/faculty access, define a
retention/deletion policy, and keep manual attendance available for students
who do not enrol or cannot be confidently matched.

## Environment variables

See `backend/.env.example` and `frontend/.env.example` for the full list.
Never commit a real `.env` file — see [SECURITY.md](SECURITY.md).

## Project layout

```
backend/
  apps/
    accounts/       # users, auth, roles
    organizations/  # tenant model and isolation
    academics/      # departments, courses, subjects
    attendance/     # sessions and records
    reports/        # PDF/Excel export
    notifications/
    billing/        # plans and subscriptions
frontend/
  src/
    pages/          # route-level views per
    
     role
    components/      # shared UI, ProtectedRoute
    context/        # AuthContext
    hooks/
```
