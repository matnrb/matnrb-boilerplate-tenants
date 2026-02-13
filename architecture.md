# Architecture Overview – Medical AI Assistant

## High‑Level Architecture

```
React Client
  │
  ├─ Server Actions (mutations / user intents)
  ├─ tRPC (read APIs / polling)
  ├─ Supabase (realtime)
  │
Next.js Server (App Router)
  │
  ├─ tRPC routers
  ├─ Server Actions
  └─ Domain Logic (services, core)
```

---

## Frontend

### Stack

- React
- Next.js (App Router)
- TypeScript
- shadcn/ui
- TanStack Query (trpc)

---

This design allows:

- Easy provider replacement (e.g. Keycloak later)
- On‑prem compatibility
- Clean DSGVO handling (data ownership)

---

## Multi‑Tenancy

- Every user belongs to one or more organizations
- All domain data is **scoped by org_id** or if user specific, by user_id
- Strict tenant isolation
- Foundation for Row Level Security (RLS)

---

## Database

### Technology

- PostgreSQL

---

## AI Architecture

### Core Principle

> AI is a backend service, never accessed directly from the client.

### Structure

```
lib/ai/
  ├─ llm/        # versioned
  ├─ agents/        # structured outputs (Zod / JSON Schema)
```

### Key Rules

- Structured JSON outputs only
- Prompt versioning
- Model versioning
- No prompt logging by default

### Providers

- OpenAI

---

## Background Jobs & Workflows

### Technology

- **Inngest**

### Responsibilities

- Orchestrate long‑running AI tasks
- Retry handling
- Deterministic step execution
- Separation of request vs processing

### Typical Flow

```
Server Action → create task
→ Inngest event
→ AI execution
→ validation
→ result persistence
```

Inngest does **not** contain business data; PostgreSQL remains the source of truth.

---

## Client ↔ Server Communication

### Mutations (user intent)

- Next.js Server Actions
- Examples:
  - Start AI task
  - Accept disclaimer
  - Export results

### Reads (state & polling)

- tRPC (used selectively)
- Examples:
  - Task status
  - Task results
  - Task history

### Guiding Rule

> Mutations → Server Actions  
> Reads → tRPC  
> Workflows → Inngest

---

## Summary

This architecture prioritizes:

- Long‑term maintainability
- Regulatory readiness
- Infrastructure independence
- Clear separation of concerns

It is suitable for medical software evolving from an MVP to a clinical, on‑prem‑capable system without architectural rewrites.

---

## Layer Definitions

### 1. UI Layer

**Location**:

- `apps/web/src/app/`
- `apps/web/src/components/`

**Responsibilities**:

- Rendering UI
- Handling user interaction
- Calling Server Actions or tRPC queries

**Forbidden**:

- Business logic
- Database access
- AI calls
- Inngest usage
- Environment variable access

**Allowed Imports**:

- UI components
- Server Actions
- tRPC client
- Plain types

---

### 2. Application Orchestration Layer

This layer translates **user intent** into **domain operations**.

#### 2.1 Server Actions

**Location**:

- `*.actions.ts`

**Responsibilities**:

- Auth & permission checks
- Input validation
- Calling services
- Emitting Inngest events

**Forbidden**:

- Business rules
- Database queries
- AI logic

**Allowed Imports**:

- Services
- Auth helpers
- Inngest client
- Domain types

---

#### 2.2 tRPC Routers

**Location**:

- `apps/web/src/lib/trpc/`

**Responsibilities**:

- Read-only access to application state
- Aggregation for UI consumption

**Forbidden**:

- Mutations that change business state
- Business rules

**Allowed Imports**:

- Services
- Domain types

---

### 3. Domain Layer

This is the **core of the system**.

**Location**:

- `apps/web/src/features/**/ *.service.ts`
- `apps/web/src/features/**/ *.repository.ts`
- `packages/core`

**Responsibilities**:

- Business rules
- Use-case logic
- Decision making

**Forbidden**:

- UI code
- Next.js APIs
- HTTP request/response handling
- Environment variable access

**Allowed Imports**:

- AI abstraction (`packages/ai`)
- Core domain types

---

### 4. Repository Layer

**Location**:

- `*.repository.ts`
- `apps/web/src/features/**/ *.repository.ts`
- `packages/db`

**Responsibilities**:

- Database access only
- Persistence mapping

**Forbidden**:

- Business rules
- Authorization logic
- AI calls

**Allowed Imports**:

- DB client
- Domain types

---

### 5. AI Layer

**Location**:

- `packages/ai`

**Responsibilities**:

- Prompt construction
- Model execution
- Output validation

**Forbidden**:

- Database access
- UI dependencies
- Framework-specific APIs

**Allowed Imports**:

- Core domain types
- Validation libraries

---

### 6. Workflow Layer (Inngest)

**Location**:

- `packages/workflows`
- `apps/web/src/lib/inngest`

**Responsibilities**:

- Orchestrating long-running tasks
- Retry logic
- Step sequencing

**Forbidden**:

- Business logic
- Direct DB queries

**Allowed Imports**:

- Services
- Domain types

---

## Cross-Layer Import Rules (Hard Rules)

| From → To                     | Allowed |
| ----------------------------- | ------- |
| UI → Server Actions           | ✅      |
| UI → tRPC                     | ✅      |
| UI → Services                 | ❌      |
| UI → Repositories             | ❌      |
| UI → AI                       | ❌      |
| Server Actions → Services     | ✅      |
| Server Actions → Repositories | ❌      |
| Services → Repositories       | ✅      |
| Services → AI                 | ✅      |
| Services → UI                 | ❌      |
| AI → DB                       | ❌      |
| AI → Services                 | ❌      |
| Repositories → Services       | ❌      |

---

## Environment Variable Rules

- Environment variables may only be accessed in:
  - config files
  - infrastructure setup (DB, AI adapters)

They are **forbidden** in:

- services
- UI
- workflows

---

## Dependency Direction Enforcement

- No circular dependencies
- No upward imports (lower layers importing higher layers)
- Violations must be fixed immediately, not documented away

---

## Rules for Coding Agents (Codex)

When generating or modifying code:

1. Identify the target layer before writing code
2. Only use allowed imports for that layer
3. If a required dependency is forbidden, **stop and request clarification**
4. Never bypass rules for convenience
