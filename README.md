# Digital Library

A web-based digital library for sharing educational textbooks, research papers, study guides and other learning resources, with role-based access for administrators and users.

| Part | Stack | Folder |
| --- | --- | --- |
| API | Java 21, Spring Boot 4.2, Spring Security (JWT), Spring Data JPA, PostgreSQL | `project-backend/` |
| Web app | React 19, Vite 8, Bootstrap 5, React Router | `project-frontend/` |

## Features

**Users (`ROLE_USER`)**: register / log in, search and filter resources by keyword, category and subject, view details, download files, bookmark resources, rate and comment, and submit new resources for review.

**Administrators (`ROLE_ADMIN`)**: dashboard with library statistics, upload resources (published immediately), approve / reject / edit / delete resources, manage users (role, enable/disable, delete), and moderate feedback (hide / show / delete).

**Operations**: `GET /api/health` (service + database status), `GET /actuator/health` (liveness/readiness), environment-driven configuration, and a `/status` page in the web app.

## Prerequisites

- JDK 21 or newer (Maven is not required; use the included `mvnw` wrapper)
- Node.js 20.19+ or 22.12+
- PostgreSQL 14+ **or** Docker (for the bundled `docker-compose.yml`). An in-memory H2 profile is available for a quick start without a database.

## Configuration

All settings come from environment variables. See `project-backend/.env.example` and `project-frontend/.env.example`. Never commit real values; `.env` files are git-ignored.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | API port |
| `DB_URL` *or* `DB_HOST`/`DB_PORT`/`DB_NAME` | `localhost` / `5432` / `digital_library` | PostgreSQL location |
| `DB_USERNAME` / `DB_PASSWORD` | `library` / *(empty)* | PostgreSQL credentials |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated allowed web origins |
| `JWT_SECRET` | *(random per start)* | Token signing key, at least 32 bytes |
| `JWT_EXPIRATION_MINUTES` | `480` | Token lifetime |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin.library@gmail.com` / *(empty)* | Default admin, created on first start only when the password is set |
| `USER_EMAIL` / `USER_PASSWORD` | `user.library@gmail.com` / *(empty)* | Default user, created on first start only when the password is set |
| `SEED_SAMPLE_RESOURCES` | `true` | Adds four sample resources to an empty library |
| `MAX_UPLOAD_SIZE` | `20MB` | Maximum upload size |
| `VITE_API_BASE_URL` (frontend) | `http://localhost:8080` | API base URL baked into the web build |

## Run locally

### 1. Start PostgreSQL (Docker)

```bash
export DB_PASSWORD='choose-a-local-password'      # PowerShell: $env:DB_PASSWORD = '...'
docker compose up -d db
```

### 2. Start the API

In the same shell (so `DB_PASSWORD` is set):

```bash
cd project-backend
export ADMIN_PASSWORD='choose-an-admin-password'
export USER_PASSWORD='choose-a-user-password'
./mvnw spring-boot:run                              # Windows: .\mvnw.cmd spring-boot:run
```

No database? Use the in-memory profile instead (data is lost on restart):

```bash
SPRING_PROFILES_ACTIVE=h2 ./mvnw spring-boot:run   # PowerShell: $env:SPRING_PROFILES_ACTIVE='h2'
```

Check it: `curl http://localhost:8080/api/health`

### 3. Start the web app

```bash
cd project-frontend
npm install
npm run dev
```

Open http://localhost:5173 and log in with `admin.library@gmail.com` or `user.library@gmail.com` and the passwords you exported above.

## Tests and builds

```bash
cd project-backend && ./mvnw test        # API integration tests (in-memory H2)
cd project-frontend && npm run build     # production build into dist/
```

## Deploy to Render

`render.yaml` defines a free PostgreSQL database, the API as a Docker web service, and the web app as a static site.

1. Push this repository to GitHub.
2. In Render choose **New > Blueprint** and select the repository.
3. Enter the prompted values:
   - `ADMIN_PASSWORD`, `USER_PASSWORD`: passwords for the default accounts
   - `CORS_ALLOWED_ORIGINS`: the static site URL, e.g. `https://library-frontend.onrender.com`
   - `VITE_API_BASE_URL`: the API URL, e.g. `https://library-backend.onrender.com`
4. After the first deploy, if the generated service URLs differ from what you entered, update the two URL variables and redeploy the static site (Vite bakes the API URL in at build time).

Notes: free web services sleep when idle (the first request can take a minute), and free Render PostgreSQL databases expire after 30 days unless upgraded. Uploaded files are stored in PostgreSQL, so they persist across deploys.

## API overview

| Method & path | Access |
| --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login` | Public |
| `GET /api/auth/me` | Authenticated |
| `GET /api/resources?q=&type=&subject=&sort=&page=&size=` | Authenticated (users see approved only) |
| `GET /api/resources/{id}`, `GET /api/resources/{id}/download` | Authenticated |
| `POST /api/resources` (multipart) | Authenticated (users' uploads await approval) |
| `PUT /api/resources/{id}`, `PATCH /api/resources/{id}/status`, `DELETE /api/resources/{id}` | Admin |
| `GET/POST/DELETE /api/bookmarks[/{resourceId}]` | Authenticated |
| `GET/POST /api/resources/{id}/feedback` | Authenticated |
| `GET /api/admin/stats`, `/api/admin/users`, `/api/admin/feedback` (+ PATCH/DELETE) | Admin |
| `GET /api/health`, `GET /actuator/health` | Public |
