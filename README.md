# Organizational Knowledge Gap Intelligence Platform — Milestone 1

Stack (as specified in the project PDF): **React.js + Tailwind CSS + React Router + Axios + Recharts** (frontend),
**Java 17 + Spring Boot 3 + Spring Security (JWT + Google OAuth2) + Spring Data JPA/Hibernate + Maven** (backend), **PostgreSQL**.
Architecture: one Spring Boot modular monolith (Doc B's diagram), not separate microservices.

## Status: what is and is not verified

This code was written in a sandbox with no network, Maven, `javac`, PostgreSQL or Docker. **Nothing has been compiled or run yet.**
The only check performed was a bracket-balance scan of every source file. Expect to fix some compile errors on the first build.
The tests in `backend/src/test` and `frontend/src/test` are written but have not been executed.

## Run it

Option A — Docker (needs Docker): `docker compose up --build`, then open http://localhost:8081

Option B — local:
1. PostgreSQL 16: create database `okgap`, user `okgap`, password `okgap` (or set `DB_URL`, `DB_USER`, `DB_PASSWORD`).
2. Backend: `cd backend && mvn spring-boot:run` (API on :8080; tables are created automatically; demo data is seeded on first start).
3. Frontend: `cd frontend && npm install && npm run dev` (http://localhost:5173, proxies `/api` to :8080).

Tests: `cd backend && mvn test` (uses in-memory H2) · `cd frontend && npm test`.

## Demo accounts (password `Demo@1234`)

| Role | Email |
|---|---|
| Employee | employee@okgap.demo |
| Team Lead / Manager | manager@okgap.demo (Platform + Web Experience teams) · vikram@okgap.demo (Insights) |
| Mentor | mentor@okgap.demo |
| HR Specialist | hr@okgap.demo |
| Department Head | head@okgap.demo (Engineering) |
| System Administrator | admin@okgap.demo |

Set `SEED_DEMO_DATA=false` and change `JWT_SECRET` outside development.
Optional: `MAIL_HOST/MAIL_USER/MAIL_PASSWORD` (password-reset email; without them the reset link is written to the backend log),
Google sign-in: `SPRING_PROFILES_ACTIVE=oauth` with `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`
(redirect URI `http://localhost:8080/login/oauth2/code/google`; only accounts an admin already created can sign in).

## Milestone 1 scope (built)

| Area | Built |
|---|---|
| Auth & RBAC | JWT login, Google OAuth2, forgot/reset password, active-user check on every request, `@PreAuthorize` per endpoint, route guards in React |
| Roles | Employee, Manager, Mentor, HR, Department Head, Administrator (no L&D Admin) |
| Profile & skills | Profile edit, five proficiency levels, skill ratings with evidence, manager review of evidence |
| Competency framework | Skill catalogue (HR/Admin), job roles, required level per role, version history of every change |
| Org structure | Departments, teams, manager assignment, user create/edit/deactivate |
| Dashboards | Six separate role dashboards computed from the database |
| Manager | My Team, Team Skill Inventory matrix, Skill Reviews (team-scoped on the server) |
| HR / Dept Head | Directory, Competency Framework, Role Requirements; Department Overview and Skill Matrix |
| Admin | Users, Roles & Permissions, Dept & Team Setup, Audit Logs |

Sidebars list only pages that exist. Remaining Doc B/Doc A items are **not built yet**: assessments and gap engine with severity/trends
and heatmaps, recommendations (OpenAI) and learning paths, learning progress and certificates, mentorship workflow, chat (WebSocket),
Knowledge Hub, forum, calendar, feedback, notifications (email/SMS/push), reports with PDF/Excel export, Redis, RabbitMQ, Elasticsearch, S3/Cloudinary,
Chart.js and D3 (heatmaps), Help & Support, backup/security-monitoring/system-config admin pages.

## Doc B demo checklist — current state

| # | Item | State |
|---|---|---|
| 1 | Test accounts show the correct sidebar | Built, untested |
| 2 | Create/update profile and add skills | Built, untested |
| 3 | Assessment with real gap calculation | Partial: current-vs-required comparison only; assessments come in Milestone 2 |
| 4 | Recommendation from a gap | Not built |
| 5 | Manager sees only assigned team | Built, backend test written |
| 6 | Mentorship request and accept | Not built |
| 7 | Mentor chat with unread notification | Not built |
| 8 | Unrelated user cannot open a conversation | Not built |
| 9 | Learning progress statuses | Not built |
| 10 | HR and Dept Head aggregate reports | Dashboards built; exportable reports not built |
| 11 | Role assignment and audit records | Built, untested |

## API (Milestone 1)

`POST /api/auth/login|forgot|reset` · `GET /api/auth/me` · `GET|PUT /api/profile` · `GET /api/profile/skills` · `PUT|DELETE /api/profile/skills/{skillId}` ·
`GET /api/skills` · `POST|PUT /api/skills[/{id}]` (HR, Admin) · `GET|POST /api/job-roles` · `GET /api/job-roles/{id}/requirements` ·
`PUT|DELETE /api/job-roles/{id}/requirements/{skillId}` and `GET /api/job-roles/{id}/history` (HR) · `GET /api/org/departments|teams` ·
`/api/admin/**` (Admin) · `/api/manager/**` (Manager) · `/api/hr/directory` (HR) · `/api/dept/**` (Dept Head) · `GET /api/dashboard/{role}`.

## Decisions made

Doc B overrides Doc A on roles; one modular monolith; each external service will fall back locally when no credentials exist;
RabbitMQ over Kafka; Vite, Java 17, Spring Boot 3.3; one role per user; schema via Hibernate `ddl-auto=update` for now (Flyway migrations can be added before production);
JWT kept in `localStorage` (standard for this stack; consider httpOnly cookies for production).
