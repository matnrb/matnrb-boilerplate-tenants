# Project Boilerplate – Next.js + Supabase + Inngest + Tenants

## Included

- Next.js (App Router)
- Supabase (Auth + Postgres)
- tRPC (read layer)
- Inngest (workflows) - not setup yet
- shadcn/ui
- pnpm + Turborepo
- vitest, playwright for testing
- basic tenants setup
- agents.md for code generation

## Setup

1. Create repo from template
2. Copy `.env.example` → `.env`
3. Fill environment variables
4. Run `pnpm install`
5. Run `pnpm db:setup`
6. Run `pnpm dev`

## CI Setup

- Auto runs on pull requests (main, dev)

## Database

- See packages/db/README.md

## Testing

- Unit tests: `pnpm test:unit` includes database tests
- E2E tests: `pnpm test:e2e`

### Codex should be auto connected to the local supabase database

## Push local changes to remote supabase database via cli (auto sync only with supabase pro)

- Login to supabase: `supabase login` and follow instructions
- Link correct remote project: `supabase link` and select correct project
- Push local changes to remote: `supabase db push`

## Rules

- See AGENTS.md
