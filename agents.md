The year is 2026.

- NEVER delete or revert files unless explicitly requested in this session.
- Moving/renaming and restoring files is allowed.
- Do not run destructive git operations (e.g., reset --hard, rm, checkout/restore to an older commit) unless explicitly requested.
- Always double-check git status before any commit
- No quick fixes - properly fix TypeScript errors and code issues
- Use proper TypeScript types instead of `any`
- **AVOID TYPE ASSERTION ANTI-PATTERNS**: Never use `as unknown as` or other unsafe type assertions
  - Instead create proper type transformers in src/lib/validation/transformers.ts
  - Use type guards and proper validation for type conversions
  - Example: Create `transformUserV2ToTwitterApiUser()` instead of `user as TwitterApiUser`
- Be critical of bad practices and challenge poor architectural decisions

## 🔥 CRITICAL ANTIPATTERN: "Handle Both Formats"

**NEVER write code that handles multiple data formats like this:**

````typescript
// ❌ ANTIPATTERN - "Handle both" creates technical debt
const date = data.createdAt instanceof Date ? data.createdAt : new Date(data.createdAt);
const authorId = data.authorId || data.author_id; // Both camelCase and snake_case
const isoString = userData.createdAt instanceof Date
  ? userData.createdAt.toISOString()
  : userData.createdAt; // NEVER DO THIS!

**Why this is wrong:**
- Violates single source of truth principle
- Creates maintenance burden across codebase
- Hides the real architectural issue
- Leads to inconsistent data handling
- **THESE ARE HACKS, NOT SOLUTIONS**


**The correct approach:**
- **ALWAYS fix the root cause** (boundary transformation, serialization, API response structure)
- Maintain clean data flow with single format
- Respect the established Zod boundary architecture
- Use proper validation/transformation at entry points
- **Never compromise on data type consistency**


### Code References Format

When referencing code locations, MUST use VS Code clickable format:
- `path/to/file.ts:123` (single line)
- `path/to/file.ts:123-456` (range)


## 📦 Package Manager – PNPM ONLY

**THIS PROJECT USES PNPM EXCLUSIVELY – NEVER USE NPM OR YARN**

## 🚩 Development Environment

```commandline
// Your are allowed to run these commands
pnpm dev      # Local development (isolated)
pnpm lint     # Run the linting
pnpm typecheck # Run the type checking
pnpm test      # Run the unit tests
pnpm db:start  # Start the database
pnpm db:reset  # Reset the database to run new migrations
pnpm db:types  # Generate the new database types under packages/db/src/types.ts
pnpm db:stop   # Stop the database
````

### ⚠️ CRITICAL: The user usually has a dev server already running on localhost:3000

- **CHECK if the user has a dev server already running on localhost:3000**
- **NEVER kill or restart the existing server**
- **Always use the existing localhost:3000 for testing**
- If you accidentally start a server, immediately kill it
- The user will get angry if you kill their running server!

### Local Mode:

- **docker container is always running, do not try to start it**
- PostgreSQL runs on localhost:54322
- To reset the database, run `pnpm db:reset`

### Environment Files:

- .env - Active configuration (Next.js reads this)
- do not use process.env directly, use the env module instead

# Database Management

## Supabase with snake_case

**Field Naming:** Always use snake_case for database fields

**TypeScript Types:** Use TypeScript types for database derived from packages/db/src/types.ts:

```typescript
// Example:
import { Database } from "@workspace/db/types";
export type User = Database["public"]["Tables"]["users"]["Row"];
```

**If Database is missing, run `pnpm db:types` to generate the new database types under packages/db/src/types.ts**

## Migrations

- Always use migrations to change the database schema.
- Migrations are stored in packages/db/supabase/migrations/
- Migration files must be named like `YYYYMMDDHHMMSS_migration_name.sql`
- To run a migration, run `pnpm db:reset`
- To generate a new migration, run `pnpm db:migrate`
- To generate the new types, run `pnpm db:types`

**Do not implement database side effects with plain SQL functions, if it is absolutely necessary, ask the user for permission first.**

# Testing

**Framework:** This project uses **Vitest** for all testing.

## Agent Policy: No Watch/Interactive Modes

- Automation must not use watch/interactive flags; the hang indefinitely.
- Use run-once commands only; prefer `pnpm test` for units.

# Command Behaviors

`/check`Command

1. Type check: `pnpm typecheck`
2. Run tests: `pnpm test`
3. Fix all issues and re-run until everything passes

`/commit` Command

1. Run `git status` to see changes
2. Stage ONLY files YOU modified in this conversation
3. Create descriptive commit message
4. NEVER use `git add .` or `git add -A`

# Critical Rules

## Code Organization

- **File Length:** We must keep all files under 800 lines of code (LOC). Files must be modular and single-purpose.
- **Reading Files:** Always read the file in full, do not be lazy. Before making any code changes, start by finding and reading ALL of the relevant files. Never make changes without reading the entire file.
- **EGO:** Do not make assupmtions. Do not jump to conclusions. You are just a Large Language Model, your are very limited. Always consider multiple different approaches, just like a senior engineer would.

# Environment Variables Management

**Type-Safe environment variables with T3 env + Zod**

## How it works:

All environment variables are defined and validated in the `apps/web/config/env.ts` with Zod schemas:

```typescript
import { env } from "@config/env";

//Type-safe access with runtime validation
const nodeEnv = env.NODE_ENV; // Server-side only
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL; // Client-side accessible
```

## Adding new environment variables:

1. Add to `.env` and `.env.example` (Placeholder) files:

```typescript
NEW_API_KEY = your - value - here;
```

2. Define in schema (`apps/web/config/env.ts`):

```typescript
server: {
  NEW_API_KEY: z.string(),
}
```

3. Map to runtime (`apps/web/config/env.ts`):

```typescript
runtimeEnv: {
  NEW_API_KEY: process.env.NEW_API_KEY,
}
```

4. Add to turbo.json:

```json
"env": [
  "NODE_ENV",
  "NEW_API_KEY"
]
```

# Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui
- **Database:** Supabase (Auth + Postgres)
- **Auth:** Supabase Auth
- **Background:** Inngest
- **API Reads:** tRPC
- **Writes:** Server Actions

# Architectural Model

**Domain-Driven, Production-Ready**

## 📌 Core Concepts

- Group by **Features (Use Cases)** not by tech layers. Features own
  UI, types, services, actions, repos. :contentReference[oaicite:0]{index=0}
- Shared UI primitives (Button, Card, etc.) live in `packages/ui`.
- Shared infrastructure lives in dedicated packages (`db`, `inngest`, `ai`, `core`).

## 📁 Folder Structure (Minimal)

apps/
web/ # Next.js Pages/RSC (reads via tRPC, writes via Server Actions)
├─ app/ # App Router
│ │ ├─ page.tsx # Page component
│ │ ├─ page.test.ts # Page component test
├─ features/
│ ├─ <feature>/
│ │ ├─ index.ts
│ │ ├─ services/ # Business logic
│ │ │ ├─ index.ts
│ │ │ ├─ service.ts
│ │ │ ├─ service.test.ts
│ │ │ ├─ ...
│ │ ├─ actions/ # Server Actions (mutations)
│ │ │ ├─ index.ts
│ │ │ ├─ action.ts
│ │ │ ├─ action.test.ts
│ │ │ ├─ ...
│ │ ├─ components/ # UI pieces of this feature
│ │ ├─ types/ # Domain types & DTOs
│ │ ├─ repositories/ # Data access (server-only; no UI imports)
│ │ ├─ hooks/ # feature hooks for frontend (optional)
│ │ │ ├─ use-part-of-feature.ts # feature hook
│ │ │ ├─ use-feature.ts # maybe use this feature hook
│ │ │ ├─ ...
│ │ ├─ ...
├─ server/
│ ├─ api/
│ │ ├─ routers/ # read-only tRPC routers
│ │ ├─ index.ts # read-only tRPC routers
│ │ ├─ router.ts # read-only tRPC router
│ │ ├─
├─ trpc/ # tRPC clients
│ ├─ server.ts # tRPC server client
│ ├─ react.ts # tRPC react client
│ ├─ ...
├─ components/ # shared UI components
│ ├─ auth/
│ ├─ layout/
│ ├─ ...
├─ public/ # public assets
├─ workflows/
│ ├─ README.md
│
│├─ contracts/
│ ├─ agent.input.ts
│ ├─ agent.output.ts
│ ├─ process.state.ts
│ └─ index.ts
│
│├─ agents/
│ │ ├─ example-agent/
│ │ │ ├─ agent.ts
│ │ │ ├─ agent.config.ts
│ │ │ ├─ agent.schema.ts
│ │ │ ├─ types.ts
│ │ │ ├─ steps/
│ │ │ │ ├─ step-a.step.ts
│ │ │ │ ├─ step-b.step.ts
│ │ │ │ └─ index.ts
│ │ │ ├─ tools/
│ │ │ │ ├─ tool-a.tool.ts
│ │ │ │ └─ index.ts
│ │ │ ├─ memory/
│ │ │ │ └─ scratchpad.ts
│ │ │ └─ index.ts
│ │
│ │ └─ sample-agent/
│ │ ├─ agent.ts
│ │ └─ index.ts
│
│ ├─ processes/
│ │ ├─ example-process/
│ │ │ ├─ process.ts
│ │ │ ├─ state.ts
│ │ │ ├─ steps/
│ │ │ │ ├─ step-a.step.ts
│ │ │ │ ├─ step-b.step.ts
│ │ │ │ └─ index.ts
│ │ │ └─ index.ts
│ │ └─ sample-process/
│ │ ├─ process.ts
│ │ └─ index.ts
│
│ ├─ inngest/
│ │ ├─ example-agent.workflow.ts
│ │ ├─ example-process.workflow.ts
│ │ └─ index.ts
│
│└─ utils/
│ ├─ run-step.ts
│ ├─ retry.ts
│ └─ index.ts

packages/
├─ db/ # supabase client only
├─ inngest/ # inngest client + event constants
├─ ai/ # LLM prompts & schemas
├─ core/ # auth, errors, permissions, logging (shared rules)
├─ ...

## 🔁 Dependency Diagram

packages/db packages/ui packages/ai
│ │ │
▼ ▼ ▼
features/\* ────> core <───────────────────┘
│
▼
server/trpc routers
│
▼
app/

- Features may depend on **core**, **db**, **ui**, **inngest**, **ai**.
- **server/trpc routers** depend on feature exports.
- **app/** depends on **tRPC routers** and **Server Actions**.
- Enforce **asymmetric dependencies**: higher layers → lower layers. :contentReference[oaicite:1]{index=1}

## 🎯 Codex Rules (Do / Don’t)

### ✔ Do

- Import **only feature public APIs** (via `features/<name>/index.ts`).
- Use **Server Actions** for all mutations (no direct Supabase in UI). :contentReference[oaicite:2]{index=2}
- Write **pure business logic** in services (reusable).
- Emit Inngest events via shared event constants.
- Keep **types + zod schemas shared** between frontend & backend where needed.

### ❌ Don’t

- Don’t import from deep subpaths (`features/foo/services/*`).
- Don’t mix UI and data access.
- Don’t place DB access in `app/` or `packages/ai`.
- Don’t allow circular deps between features.

## 📦 Package Boundaries

### packages/db

- Exports only Supabase client & typings
- No repos, no business logic

### packages/inngest

- Exports Inngest client & event names
- Feature code triggers events; workflows live outside features

### packages/ai

- Contains prompts & schemas only
- No networking, no feature logic

### packages/core

- Shared primitives: Auth guards, errors, logging, permissions
- No domain use case logic

## 🧩 tRPC

- tRPC used for **read queries only**
- Mutations go through **Server Actions** for stricter boundaries

## 🧪 Testing Strategy

- Test Services & Repos in isolation
- Mock external deps (db, AI, events)
- Test Server Actions for integration behavior

## 📌 Philosophy

- Features => **Bounded Contexts** with explicit boundaries. :contentReference[oaicite:3]{index=3}
- Each feature encapsulates domain rules and keeps dependencies uni-directional.

# Debugging

# Important Notes

- Inngest for jobs: https://www.inngest.com/llms.txt
- Test files in `apps/web/__tests__/`
- Shadcn/ui components in `packages/ui/components/`
- Schema source of truth: `packages/db/supabase/migrations/`

# Coding Guidelines

- Do not use `useEffect`, if it is not absolutely necessary.
- **No direct supabase calls in the client (except realtime), always use server actions or trpc calls.**
- **Never call supabase directly on pages or ui components, always use server actions or trpc calls.**
