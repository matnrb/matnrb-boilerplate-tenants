# Project Boilerplate – Next.js + Supabase + Inngest

## Included
- Next.js (App Router)
- Supabase (Auth + Postgres)
- tRPC (read layer)
- Inngest (workflows) - not setup yet
- shadcn/ui
- pnpm + Turborepo
- vitest for testing

## Setup
1. Create repo from template
2. Copy `.env.example` → `.env.local`
3. Fill environment variables
4. Run `pnpm install`
5. Run `pnpm dev`
6. Connect supabase for Codex

### Codex should be auto connected to the local supabase database

## Push local changes to remote supabase database via cli (auto sync only with supabase pro)
- Login to supabase: `supabase login` and follow instructions
- Link correct remote project: `supabase link` and select correct project
- Push local changes to remote: `supabase db push`

## Rules
- See AGENTS.md
