# Supabase

## Exports

- Typed Server and Browser Supabase Clients
- Non Typed Test Supabase Client for E2E/Unit testing (runs on local database)

## New Migrations

/migrations/

- New migration file with `pnpm db:migrate`
  **Codex is really good at generating migrations itself**

To run new migrations, run `pnpm db:reset` (also resets the local database)

## Database Types

/src/types.ts

- Generated from the local database schema with `pnpm db:types`
- Contains all the database types for the project
- Used in the project to type the database operations

# Used to extract typescript types from the database schema

- **If types are missing, run `pnpm db:types` to generate the new database types**

# Migrate local changes to remote database

**Can be automated when using supabase pro**

- Navigate to `packages/db/`
- Run `supabase login` and follow instructions
- Run `supabase link` and select correct project
- Run `supabase db push` to push the local changes to the remote database
