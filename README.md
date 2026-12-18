# Pipewise

A lightweight CRM for small sales teams, with a built-in AI assistant.

- Contacts and companies, per user
- An assistant that can search your CRM and take notes for you
- Next.js, TypeScript, Postgres (PGlite + Drizzle)

## Getting started

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Open http://localhost:3000 and sign in as `demo@pipewise.dev` / `demo1234`.

Set `ANTHROPIC_API_KEY` in `.env` to use Claude for the assistant. Without it, the
assistant runs in offline mode with simple commands like `find Priya`.

## Development

```bash
npm run typecheck
npm test
```

See [AGENTS.md](AGENTS.md) for the code layout.
