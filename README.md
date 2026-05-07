# Client Acquisition Tool (CAP)

Production build of the PRD in `Docs/prd.md`. AI-powered proposal / cold-DM / follow-up / audit-pitch generator with login auth, persistent history, and pluggable LLM providers (DeepSeek or Gemini).

## Stack
| Layer | Tech |
|---|---|
| Backend | Node.js 20 + Express + TypeScript |
| LLM | DeepSeek (`deepseek-chat`) or Google Gemini (`gemini-2.0-flash`) — switch via `LLM_PROVIDER` |
| DB | SQLite + Drizzle ORM (better-sqlite3, WAL mode, FK on) |
| Auth | argon2id password hashing + JWT in httpOnly+SameSite cookie |
| Frontend | React 18 + TypeScript + Vite |
| Tests | Vitest (26 tests, business logic ≥80% coverage) |
| Container | Multi-stage Docker, non-root, healthchecks, persistent volume |
| Orchestration | docker compose + Makefile |

## Architecture
- **Monorepo** in `apps/backend` and `apps/frontend`.
- All `/api/v1/*` and `/auth/me` endpoints require a valid JWT cookie. Frontend never holds the API key.
- One class per file. Single-purpose functions. Repository pattern at the data and HTTP layers.
- LLM provider chosen by `LlmClientFactory` from env — same `LlmClient` interface for all providers.
- Generations are persisted with the user, mode, provider, **original inputs**, output, status, tags, notes, and `next_followup_at` so prospects can be re-reached.

## Quickstart (local)

```bash
make env                    # creates .env from .env.example
# edit .env and set:
#   JWT_SECRET=<a long random secret>
#   DEEPSEEK_API_KEY=...   (or GEMINI_API_KEY=... if LLM_PROVIDER=gemini)
make install
make db-seed                # runs migrations + seeds admin user
make dev                    # backend on :8080, frontend on :5173
```

Default seed credentials (override via `SEED_EMAIL` / `SEED_PASSWORD`):
- `harisahmed510.00@gmail.com` / `12345aA@`

## Quickstart (Docker)

```bash
make env                    # ensure JWT_SECRET set in .env
make docker-build
make docker-seed            # one-shot: migrate + seed admin user
make docker-up
# frontend: http://localhost:5173
# backend:  http://localhost:8080/health
```

Data lives in the named volume `cap-data` (mounted at `/app/data`).

## API

```
POST   /auth/login           { email, password }   -> sets cap_session cookie
POST   /auth/logout                                -> clears cookie
GET    /auth/me                                    -> { user }

POST   /api/v1/generate      { mode, inputs }      -> { output, item }
GET    /api/v1/generations?status=&mode=&tag=&overdueOnly=&limit=&offset=
GET    /api/v1/generations/:id
PATCH  /api/v1/generations/:id  { status?, tags?, notes?, nextFollowupAt? }
DELETE /api/v1/generations/:id  (soft delete)
```

Modes: `proposal | cold-dm | follow-up | audit-pitch`.
Statuses: `draft | sent | replied | won | dead`.

## LLM provider switch

```bash
LLM_PROVIDER=deepseek   # default
# or
LLM_PROVIDER=gemini
```

The factory throws a `CONFIG_ERROR` on startup if the chosen provider's API key is missing.

## History

Every generation persists. The History page lets you:
- Filter by status (`draft / sent / replied / won / dead`), mode, or tag.
- Toggle "Show overdue only" for prospects whose `next_followup_at` has passed.
- Update status, tags, notes, and the next follow-up date inline.
- View the original inputs you used (so you can regenerate or hand-edit).
- Soft-delete entries (rows aren't reused; `deleted_at` is set).

## Repository layout

```
apps/
  backend/
    src/
      config/        Environment loader
      domain/        Enums + types (User, Generation, GenerationStatus, LlmProvider, ...)
      errors/        AppError + Validation/Unauthorized/NotFound/Upstream/Timeout/Config
      utils/         Logger (pino + redaction)
      prompts/       Profile + 4 mode templates + PromptTemplate iface
      services/      Validator, PromptBuilder, LlmClient, DeepSeekClient, GeminiClient,
                     LlmClientFactory, GenerationService, HistoryService,
                     PasswordHasher, JwtService, AuthService
      repositories/  UserRepository, GenerationRepository, GenerationRowMapper
      db/            Database, Migrator, schema/{users,generations}, migrate.ts, seed.ts
      middleware/    CorrelationId, RequestLogger, RateLimiter, AuthMiddleware, ErrorHandler
      controllers/   AuthController, GenerationController, HistoryController, HealthController
      routes/        ApiRoutes
      server/        App, Server, ShutdownHandler
      index.ts       Composition root: load env -> migrate -> start server
    tests/           Mirrors src/
    drizzle/         SQL migrations + journal
    Dockerfile       Multi-stage, non-root, healthcheck, /app/data volume
  frontend/
    src/
      pages/         LoginPage, GeneratePage, HistoryPage
      components/    {atoms, molecules, organisms}, ErrorBoundary
      lib/api/       HttpClient + repositories (Auth, Generation, History)
      hooks/         useAuth, useGeneration, useHistory
      domain/        DTOs + enums
      errors/        ApiError
      styles/
      App.tsx        Auth gate -> tabbed Generate / History views
    Dockerfile       Multi-stage; nginx serves static bundle
```

## Conventions
- Strict TypeScript with `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`.
- Files capped at 300 LOC; one class per file.
- All external calls have timeouts; structured JSON logs with correlation IDs.
- Two rate-limit tiers: stricter on `/auth/login` (5/min), relaxed on `/api/v1/*` (20/min).
- Frontend: `forwardRef` on every atom; `ErrorBoundary` around the app shell; no raw `fetch()` in components.
- DB changes only via Drizzle migrations — never manual schema edits.
