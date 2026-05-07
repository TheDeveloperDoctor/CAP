# Client Acquisition Tool (CAP)

AI-assisted outreach workspace for a single freelance engineer. Drafts proposals, cold DMs, follow-ups, and audit pitches in under two minutes; persists every output as a tracked prospect so you can re-reach them.

Implements the PRD in `Docs/prd.md`, with auth, history, and pluggable LLM providers added on top.

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Quickstart](#quickstart)
  - [Local development](#local-development)
  - [Docker compose](#docker-compose)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Database](#database)
- [Authentication](#authentication)
- [LLM providers](#llm-providers)
- [Make targets](#make-targets)
- [Testing](#testing)
- [Conventions](#conventions)
- [Out of scope](#out-of-scope)

---

## Overview

The tool is built for a single user (Haris Ahmed). The user signs in, picks a generation mode, fills a short form, and receives an output that follows hard-coded rules: peer-to-peer tone, real shipped projects referenced as proof, low-friction CTAs, and forbidden-phrase checks (no "I came across your profile" etc.).

Every generation is persisted with its original inputs, output, provider, tags, notes, and an optional follow-up date. The history view is the re-reach surface: filter by status (`draft / sent / replied / won / dead`), surface overdue follow-ups, and edit metadata inline.

The LLM provider is selected at boot from `LLM_PROVIDER` (DeepSeek or Gemini). Both share a small `LlmClient` interface so the rest of the system is provider-agnostic.

---

## Features

- **Four generation modes** — proposal, cold DM, follow-up, audit pitch. Each has its own prompt template with mode-specific length, tone, and forbidden-phrase rules.
- **Login auth** — argon2id password hash + HS256 JWT in an httpOnly + SameSite cookie. Stricter rate limit on `/auth/login` (5/min) than on the rest of the API (20/min).
- **Persistent history** — every generation row stores `mode`, `provider`, `inputs_json`, `output`, `tags`, `notes`, `status`, `next_followup_at`, soft-delete columns, and is scoped to the authenticated user via FK + query filters.
- **Re-reach pipeline** — status pipeline with overdue highlighting; a generation whose `next_followup_at` is in the past surfaces with an "Overdue" badge and is filterable in one click.
- **Two LLM providers** — DeepSeek (`deepseek-chat`) and Google Gemini (`gemini-2.0-flash`), swap with a single env var.
- **Hard-shipped quality bar** — strict TypeScript, structured logs with correlation IDs, request timeouts, graceful shutdown, foreign-key cascade, indexed lookups, and migrations under version control.

---

## Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Backend runtime | Node.js 20 | CommonJS output, ESM-friendly transpile |
| HTTP framework | Express 4 + Helmet + CORS | `trust proxy=1`, JSON limit 64 KB |
| Validation | Zod | Schema per request shape; envelope + per-mode |
| Database | SQLite (better-sqlite3) | WAL mode, FK on, busy_timeout=5000 |
| ORM / migrations | Drizzle | SQL migrations under `apps/backend/drizzle/` |
| LLM clients | undici | AbortController-driven timeouts |
| Auth | argon2id + jsonwebtoken | httpOnly + SameSite=Lax cookie |
| Logging | pino | JSON, correlation IDs, secret redaction |
| Frontend | React 18 + Vite + TypeScript | `tsc -b` + `vite build` |
| Tests | Vitest | 26 tests, ≥80% threshold on business logic |
| Containers | multi-stage Docker | non-root `appuser`, healthchecks |
| Orchestration | Docker Compose + Make | One-shot `seed` profile job |

---

## Quickstart

You need: Node 20+, Docker (optional), `make`, an LLM API key (DeepSeek or Gemini).

### Local development

```bash
make env                       # copies .env.example -> .env
# Edit .env and set at minimum:
#   JWT_SECRET=<32+ random bytes>
#   DEEPSEEK_API_KEY=sk-...    (or GEMINI_API_KEY=... if LLM_PROVIDER=gemini)
make install                   # backend + frontend npm install
make db-seed                   # migrate + create the admin user
make dev                       # backend :8080, frontend :5173
```

Open http://localhost:5173 and sign in.

Default seed credentials (override via `SEED_EMAIL` / `SEED_PASSWORD`):

| | |
|---|---|
| Email | `harisahmed510.00@gmail.com` |
| Password | `12345aA@` |

### Docker compose

```bash
make env                       # ensure JWT_SECRET is set in .env
make docker-build
make docker-seed               # one-shot job: runs migrations + seeds the user
make docker-up                 # starts backend + frontend
```

Data lives in the named volume `cap-data` (mounted at `/app/data`). The seed job is idempotent — it upserts by email.

To tail logs: `make logs`. To stop: `make docker-down`.

---

## Configuration

All configuration is via environment variables, validated at boot by `Environment.load()`. The process exits with a clear error if the env is invalid (e.g. `JWT_SECRET` shorter than 16 chars).

### Server / runtime

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` \| `production` \| `test` |
| `PORT` | `8080` | HTTP port |
| `LOG_LEVEL` | `info` | `fatal` \| `error` \| `warn` \| `info` \| `debug` \| `trace` |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed origin. Cookies use `credentials: 'include'`, so this must match the frontend host. |

### LLM provider

| Variable | Default | Description |
|---|---|---|
| `LLM_PROVIDER` | `deepseek` | `deepseek` \| `gemini` |
| `DEEPSEEK_API_KEY` | _empty_ | Required when `LLM_PROVIDER=deepseek` |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | |
| `DEEPSEEK_MODEL` | `deepseek-chat` | |
| `DEEPSEEK_TIMEOUT_MS` | `30000` | Hard timeout per call |
| `DEEPSEEK_MAX_TOKENS` | `1000` | |
| `GEMINI_API_KEY` | _empty_ | Required when `LLM_PROVIDER=gemini` |
| `GEMINI_BASE_URL` | `https://generativelanguage.googleapis.com` | |
| `GEMINI_MODEL` | `gemini-2.0-flash` | |
| `GEMINI_TIMEOUT_MS` | `30000` | |
| `GEMINI_MAX_TOKENS` | `1000` | |

### Database

| Variable | Default | Description |
|---|---|---|
| `DATABASE_PATH` | `./data/cap.db` | Path to the SQLite file. Parent directory is created automatically. |
| `MIGRATIONS_DIR` | `./drizzle` | Override only if running outside the working directory. The Docker image sets this to `/app/drizzle`. |

### Auth

| Variable | Default | Description |
|---|---|---|
| `JWT_SECRET` | **required, ≥16 chars** | HS256 signing key. Generate with `openssl rand -base64 48`. |
| `JWT_TTL_SECONDS` | `86400` | Token lifetime (also used as cookie `Max-Age`). |
| `COOKIE_SECURE` | `false` | Set to `true` behind HTTPS. |
| `COOKIE_DOMAIN` | _unset_ | Optional cookie domain (e.g. `.cap.example.com`). |
| `SEED_EMAIL` | `harisahmed510.00@gmail.com` | Email used by `npm run db:seed`. |
| `SEED_PASSWORD` | `12345aA@` | Plaintext password — argon2id-hashed at seed time, never stored as-is. |

### Rate limiting

| Variable | Default | Description |
|---|---|---|
| `RATE_LIMIT_WINDOW_MS` | `60000` | Window for `/api/v1/*` |
| `RATE_LIMIT_MAX` | `20` | Max requests per window per IP |
| `AUTH_RATE_LIMIT_WINDOW_MS` | `60000` | Window for `/auth/login` |
| `AUTH_RATE_LIMIT_MAX` | `5` | Max attempts per window |

### Frontend (Vite)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8080` | Baked into the bundle at build time. Override at `vite build` for non-localhost deploys. |

---

## API reference

All `/api/v1/*` and `/auth/me` endpoints require a valid `cap_session` cookie. The cookie is set on `POST /auth/login` and cleared on `POST /auth/logout`.

Errors share a single envelope:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request envelope", "details": { "issues": "..." } } }
```

Common codes: `UNAUTHORIZED` (401), `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `RATE_LIMITED` (429), `UPSTREAM_ERROR` (502), `TIMEOUT` (504), `INTERNAL_ERROR` (500).

### Auth

| Method | Path | Body | Response |
|---|---|---|---|
| `POST` | `/auth/login` | `{ email, password }` | `200 { user }` + sets `cap_session` cookie |
| `POST` | `/auth/logout` | — | `204` + clears cookie |
| `GET` | `/auth/me` | — | `200 { user }` |

```bash
curl -i -X POST http://localhost:8080/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"harisahmed510.00@gmail.com","password":"12345aA@"}' \
  -c cookies.txt
```

### Generation

| Method | Path | Body | Response |
|---|---|---|---|
| `POST` | `/api/v1/generate` | `{ mode, inputs }` | `200 { output, item }` |

`mode` is one of `proposal`, `cold-dm`, `follow-up`, `audit-pitch`. `inputs` shape depends on mode (see `apps/backend/src/services/Validator.ts`):

```jsonc
// proposal
{ "jobDescription": "...", "platform": "upwork|linkedin|email|other", "tone": "senior-direct|consultative|concise" }

// cold-dm
{ "target": "...", "platform": "linkedin|twitter|email|slack", "goal": "start-conversation|book-call|offer-audit" }

// follow-up
{ "originalMessage": "...", "daysSince": 5, "prospectContext": "..." }

// audit-pitch
{ "stack": "...", "statedProblem": "...", "priceBand": "200-300|300-500" }
```

```bash
curl -X POST http://localhost:8080/api/v1/generate \
  -H 'content-type: application/json' -b cookies.txt \
  -d '{"mode":"proposal","inputs":{"jobDescription":"Need to migrate our prototype RAG to production with eval loops.","platform":"upwork","tone":"senior-direct"}}'
```

### History

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/generations` | List, with optional filters |
| `GET` | `/api/v1/generations/:id` | Fetch one |
| `PATCH` | `/api/v1/generations/:id` | Update `status` / `tags` / `notes` / `nextFollowupAt` |
| `DELETE` | `/api/v1/generations/:id` | Soft delete (sets `deleted_at`) |

Query filters on `GET /api/v1/generations`:

| Param | Values | Notes |
|---|---|---|
| `status` | `draft \| sent \| replied \| won \| dead` | |
| `mode` | `proposal \| cold-dm \| follow-up \| audit-pitch` | |
| `tag` | string | Substring match against the `tags_json` array |
| `overdueOnly` | `true` | Returns rows whose `next_followup_at <= now` |
| `limit` | 1–200 | Default 50 |
| `offset` | ≥0 | Default 0 |

```bash
# show overdue prospects
curl http://localhost:8080/api/v1/generations?overdueOnly=true -b cookies.txt

# mark sent + add tags + schedule a follow-up in 5 days
NEXT=$(date -u -d '+5 days' +%FT%TZ)
curl -X PATCH http://localhost:8080/api/v1/generations/<id> -b cookies.txt \
  -H 'content-type: application/json' \
  -d '{"status":"sent","tags":["ai-startup","series-a"],"nextFollowupAt":"'"$NEXT"'"}'
```

### Health

| Method | Path | Response |
|---|---|---|
| `GET` | `/health` | `200 { status: "ok", timestamp }` — no auth |

---

## Architecture

```
[ React app ] --cookie-> [ Express + middleware ] --> [ controllers ]
                              |                            |
                              v                            v
                       [ rate limit / auth / cors ]   [ services ]
                                                          |
                                          +---------------+----------------+
                                          v               v                v
                                   PromptBuilder    LlmClient (DS|Gem)   Repos
                                                                          |
                                                                          v
                                                                   [ SQLite + Drizzle ]
```

Request lifecycle for `POST /api/v1/generate`:

1. `helmet` + `cors(credentials: true)` + `express.json` + `cookie-parser`.
2. `CorrelationId` middleware: reads or mints a UUID, sets `x-correlation-id` on the response.
3. `RequestLogger` records method, path, status, duration on `finish`.
4. `RateLimiter` (20/min) on `/api/v1/*`.
5. `AuthMiddleware.require()` extracts the JWT from the `cap_session` cookie or `Authorization: Bearer …`, sets `req.auth = { userId, email }`.
6. `GenerationController.generate` validates the request envelope + per-mode inputs (`Validator`).
7. `GenerationService.generate` builds the prompt (`PromptBuilder` → mode template), calls `LlmClient.complete`, persists via `GenerationRepository.create`, returns `{ output, record }`.
8. `ErrorHandler.handler()` maps `AppError` subclasses to a uniform error payload; everything else becomes `INTERNAL_ERROR`.

The `LlmClient` interface has two implementations: `DeepSeekClient` (OpenAI-compatible chat completions) and `GeminiClient` (Google Generative Language API). Both:

- Use `undici.request` with an `AbortController` clamped to `*_TIMEOUT_MS`.
- Translate non-2xx into `UpstreamError`, abort into `TimeoutError`, parse failures into `UpstreamError` with the response body truncated to 500 chars.
- Forward the request's `x-correlation-id` to the upstream.

`LlmClientFactory` picks the implementation from `LLM_PROVIDER` and asserts the matching API key is set, throwing `ConfigError` at boot if not.

---

## Project structure

```
.
├── Docs/prd.md
├── Makefile                     # all dev / docker / db / test targets
├── docker-compose.yml           # backend + frontend + one-shot seed profile
├── .env.example
├── apps/
│   ├── backend/
│   │   ├── drizzle/             # SQL migrations + journal
│   │   ├── src/
│   │   │   ├── config/          # Environment loader (Zod)
│   │   │   ├── domain/          # Enums + value types
│   │   │   ├── errors/          # AppError + Validation/Unauthorized/NotFound/Upstream/Timeout/Config
│   │   │   ├── prompts/         # Profile constant + 4 mode templates + iface
│   │   │   ├── services/        # Validator, PromptBuilder, LlmClient(+DeepSeek/Gemini),
│   │   │   │                    # LlmClientFactory, GenerationService, HistoryService,
│   │   │   │                    # PasswordHasher, JwtService, AuthService
│   │   │   ├── repositories/    # UserRepository, GenerationRepository, GenerationRowMapper
│   │   │   ├── db/              # Database, Migrator, schema/{users,generations}, migrate.ts, seed.ts
│   │   │   ├── middleware/      # CorrelationId, RequestLogger, RateLimiter, AuthMiddleware, ErrorHandler
│   │   │   ├── controllers/     # AuthController, GenerationController, HistoryController, HealthController
│   │   │   ├── routes/          # ApiRoutes
│   │   │   ├── server/          # App, Server, ShutdownHandler
│   │   │   ├── utils/           # Logger (pino + redaction)
│   │   │   └── index.ts         # Composition root: load env -> migrate -> start server
│   │   ├── tests/               # Mirrors src/. Vitest, with real SQLite for repo + auth tests.
│   │   └── Dockerfile           # Multi-stage; non-root, healthcheck, /app/data volume
│   └── frontend/
│       ├── src/
│       │   ├── pages/           # LoginPage, GeneratePage, HistoryPage
│       │   ├── components/
│       │   │   ├── atoms/       # Button, TextInput, TextArea, Select, NumberInput, CopyButton
│       │   │   ├── molecules/   # TabBar, LoadingDots, OutputPanel, ErrorBanner
│       │   │   ├── organisms/   # ActiveForm + per-mode forms, HistoryRow, HistoryFilters
│       │   │   └── ErrorBoundary.tsx
│       │   ├── hooks/           # useAuth, useGeneration, useHistory
│       │   ├── lib/api/         # HttpClient + repositories (Auth, Generation, History)
│       │   ├── domain/          # DTOs + enums (kept in sync with backend)
│       │   ├── errors/          # ApiError
│       │   └── styles/          # index.css (light + dark via prefers-color-scheme)
│       └── Dockerfile           # Multi-stage; nginx serves the static bundle
```

One class per file. Files capped at ~300 LOC. Interfaces are extracted (e.g. `LlmClient`, `PromptTemplate`) so swap-in alternatives don't need to change consumers.

---

## Database

SQLite via `better-sqlite3` (synchronous, fast, single-process). Drizzle owns the schema and migrations; the app never edits SQL by hand.

### Tables

`users`

| Column | Type | Notes |
|---|---|---|
| `id` | TEXT PK | UUID v4 |
| `email` | TEXT UNIQUE | Lowercased by the seed; the app does not normalize on login. |
| `password_hash` | TEXT | argon2id, generated by `PasswordHasher.hash`. |
| `created_at`, `updated_at` | INTEGER (timestamp) | |

`generations`

| Column | Type | Notes |
|---|---|---|
| `id` | TEXT PK | |
| `user_id` | TEXT FK → users(id) ON DELETE CASCADE | |
| `mode` | TEXT | One of the 4 modes |
| `provider` | TEXT | `deepseek` \| `gemini` |
| `inputs_json` | TEXT | JSON of the original inputs (preserved verbatim) |
| `output` | TEXT | LLM response |
| `tags_json` | TEXT (default `'[]'`) | JSON array of strings |
| `notes` | TEXT (default `''`) | |
| `status` | TEXT (default `'draft'`) | `draft` \| `sent` \| `replied` \| `won` \| `dead` |
| `next_followup_at` | INTEGER timestamp NULL | |
| `created_at`, `updated_at` | INTEGER timestamp | |
| `deleted_at` | INTEGER timestamp NULL | Soft delete; the repository filters `IS NULL` everywhere. |

Indexes: `(user_id)`, `(status)`, `(next_followup_at)`, `(created_at)`.

### Migrations

```bash
make db-migrate     # apply pending migrations
make db-seed        # apply migrations + upsert the admin user
```

The compiled image runs migrations on boot from `index.ts`; the dedicated `db:migrate` script is a way to apply them out-of-process (e.g. as a step in a CI pipeline).

---

## Authentication

- **Hash:** argon2id (`memoryCost: 19_456 KiB`, `timeCost: 2`, `parallelism: 1`). Verify is constant-time even when the user does not exist (a dummy verify runs to avoid timing-based user enumeration).
- **Token:** HS256 JWT, claims `{ sub: userId, email, iat, exp }`, TTL `JWT_TTL_SECONDS`. Verifier explicitly restricts to `algorithms: ['HS256']` (no `none`-alg downgrade).
- **Transport:** httpOnly + SameSite=Lax cookie named `cap_session`. `secure` flips on via `COOKIE_SECURE=true` for HTTPS deployments. Bearer header is also accepted as a fallback for non-browser clients.
- **Rate limit:** `/auth/login` is limited to 5 attempts per minute per IP (`AUTH_RATE_LIMIT_*`). The standard `/api/v1/*` window is 20 per minute.
- **Login-only:** there is no signup endpoint. Users are created exclusively through the seed script; this is single-user by design.

---

## LLM providers

| Provider | Class | Model env | Notes |
|---|---|---|---|
| DeepSeek | `DeepSeekClient` | `DEEPSEEK_MODEL` (default `deepseek-chat`) | OpenAI-compatible `/v1/chat/completions` |
| Gemini | `GeminiClient` | `GEMINI_MODEL` (default `gemini-2.0-flash`) | `:generateContent` REST endpoint |

The factory throws `CONFIG_ERROR` at boot if the active provider's API key is missing — the app refuses to start in a half-configured state.

To swap providers, change `LLM_PROVIDER` and restart. The factory has a single lookup map (`Record<LlmProvider, Builder>`); adding a third provider is a one-file addition plus an entry there.

---

## Make targets

Run `make help` for the full list. Highlights:

| Target | Action |
|---|---|
| `make env` | Copy `.env.example` → `.env` if missing |
| `make install` | npm install in both apps |
| `make db-migrate` | Apply Drizzle migrations |
| `make db-seed` | Migrate + upsert the admin user |
| `make dev` | Backend (`:8080`) + frontend (`:5173`) concurrently |
| `make build` | TS → JS for backend, Vite production bundle for frontend |
| `make test` | Vitest with coverage |
| `make typecheck` | `tsc --noEmit` for both apps |
| `make docker-build` | Build images |
| `make docker-seed` | One-shot job — applies migrations + seeds the user inside the image |
| `make docker-up` | Start `backend` and `frontend` services |
| `make docker-down` | Stop the stack |
| `make logs` | `docker compose logs -f` |
| `make clean` | Remove `dist/`, `node_modules/`, `coverage/`, `tmp/` |

---

## Testing

```bash
make test                   # backend Vitest with --coverage
```

26 tests across 9 files:

| File | Covers |
|---|---|
| `tests/services/Validator.test.ts` | Per-mode payload acceptance + rejection (8) |
| `tests/services/PromptBuilder.test.ts` | Profile injection, price-band rendering, day-count interpolation (3) |
| `tests/services/GenerationService.test.ts` | Persists on success; does **not** persist when the LLM call fails (2) |
| `tests/services/PasswordHasher.test.ts` | Hash, verify, malformed-hash safety (3) |
| `tests/services/JwtService.test.ts` | Sign+verify round-trip, garbage tokens, wrong-secret (3) |
| `tests/services/AuthService.test.ts` | End-to-end login against a real SQLite DB with migrations (1) |
| `tests/services/LlmClientFactory.test.ts` | Provider selection + missing-key `ConfigError` (3) |
| `tests/repositories/GenerationRepository.test.ts` | Create / list / filter / update / overdue / soft-delete / cross-user isolation (2) |
| `tests/prompts/Profile.test.ts` | Profile constant contains the load-bearing identifiers (1) |

Coverage thresholds (`vitest.config.ts`): lines/statements/functions ≥80%, branches ≥70%. The composition root, server bootstrap, and env loader are intentionally excluded — they're integration-level and covered by the docker-compose smoke flow.

---

## Conventions

- Strict TypeScript with `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`. No `any`.
- One class per file; one job per function. Files capped at ~300 LOC.
- Strategy lookup maps (`Record<Mode, Template>`, `Record<Provider, Builder>`) instead of `if/else` chains. Adding a new mode or provider is a one-file change.
- Repository pattern in both directions: backend repos own SQL; frontend repos own HTTP. Controllers and components don't talk to drivers directly.
- `forwardRef` on every frontend atom (`Button`, `TextInput`, `TextArea`, `Select`, `NumberInput`, `CopyButton`).
- `ErrorBoundary` wraps the entire app shell.
- All external calls have explicit timeouts. Structured JSON logs include a correlation ID propagated to the upstream LLM call.
- Two rate-limit tiers: `/auth/login` (5/min) and `/api/v1/*` (20/min). `helmet` enabled. JSON body cap 64 KB.
- Soft delete only — rows in `generations` are never reused; `deleted_at` filters them out everywhere.
- DB changes only via Drizzle migrations under `apps/backend/drizzle/`. Never hand-edit the running schema.

---

## Out of scope

The following are deliberate non-goals at this version:

- **Multi-user / signup flow** — the system is single-user by design. Users are seeded, never registered.
- **Streaming output** — the API returns the full LLM response on completion. Streaming would change the persistence model and isn't worth the complexity for the scale of this tool.
- **Direct platform integrations** (Upwork, LinkedIn, email APIs) — outputs are copy-paste only. The `CopyButton` is the integration.
- **Analytics dashboards** — the history view is the analytics surface. No separate metrics layer.
- **Profile editor UI** — the prompt profile (`apps/backend/src/prompts/Profile.ts`) is hardcoded. Edit and redeploy.
- **Mobile-optimised layout** — desktop browser only.
