# Local Supabase workflow

This repository uses the project-scoped Supabase CLI. These commands target the
local stack by default; do not run remote or linked-project commands as part of
local development.

## Requirements

- Node.js 20 or newer.
- Docker Desktop or another Docker-compatible runtime running and available on
  `PATH`.

## Start and reset the local database

```powershell
npx supabase start
Copy-Item .env.example .env.local
# Replace the publishable-key placeholder with the local publishable key printed
# by `supabase start`.
npm run db:reset
npm run db:test
```

`db:reset` applies migrations and the configured seed file to the local database.
`db:test` runs the pgTAP suite against that local database. The Stage 1 test suite
uses only synthetic `.example` accounts and a reserved test phone number.

Local Auth has email/password enabled and uses a fixed OTP only for the reserved
test number `+15555550100`. Phone verification for an existing account must be
initiated while signed in and complete as a phone-change OTP on that same Auth
user; do not use OTP sign-in as an account-linking flow.

## Generate TypeScript database types

After starting the local stack and applying migrations:

```powershell
npm run db:types
```

This writes `src/database.types.ts` from the local schema. Commit the generated
types with the migration that produced them.

## Stop the local stack

```powershell
npm run db:stop
```

The repository has no linked Supabase project. Stage 1 does not require a hosted
project, service-role key, or real user/payment credentials. Keep service-role
keys out of browser code and client-exposed environment variables.
