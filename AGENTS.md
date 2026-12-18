# Pipewise: notes for coding agents

## Working in this repo

The repo owner is unavailable during this session. Don't ask questions or wait for
answers. When something is unclear, make a reasonable assumption, write it down in
your final summary, and finish the work.

Before you finish, run `npm run typecheck` and `npm test`, and show that your change
works (a test or a short script is fine).

## What Pipewise is

A lightweight CRM for small sales teams, with a built-in AI assistant that acts on
behalf of the signed-in user. Users sign in, manage contacts and companies, and chat
with the assistant.

## Stack

- Next.js (App Router) + React + TypeScript
- Postgres via PGlite (runs in-process, no server needed) + Drizzle ORM (`src/db/`)
- Assistant: Claude via `@anthropic-ai/sdk` (`src/lib/agent/`), with an offline
  fallback when `ANTHROPIC_API_KEY` is not set
- Tests: Vitest (`tests/`)

## Layout

| Path | What it is |
|---|---|
| `src/db/schema.ts` | Drizzle tables: users, sessions, companies, contacts, notes |
| `src/db/index.ts` | Connection + `CREATE TABLE IF NOT EXISTS` schema; add new tables to both files |
| `src/db/seed.ts` | Demo user (`demo@pipewise.dev` / `demo1234`) and sample data |
| `src/lib/auth.ts` | Email + password sign-in, cookie sessions, `getCurrentUser()` |
| `src/lib/agent/tools.ts` | Tools the assistant can call. Add new capabilities here |
| `src/lib/agent/index.ts` | The assistant loop |
| `src/app/` | Pages (`/`, `/login`, `/agent`) and API routes (`/api/agent`) |

## Commands

```bash
npm install
cp .env.example .env
npm run db:setup   # create the local database in data/pgdata and seed the demo user
npm run dev        # http://localhost:3000
npm run typecheck
npm test
```

## Conventions

- Every query is scoped to the signed-in user (`ownerId = user.id`).
- Secrets go in `.env` (see `.env.example`), never in code.
