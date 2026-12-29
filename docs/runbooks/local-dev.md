# Runbook: Local Development Setup

1. Run `pnpm install`.
2. Copy `apps/web/.env.example` to `apps/web/.env.local` and fill Supabase URL/keys.
3. Run `pnpm dev:web` (`http://localhost:3000`).
4. Run `node scripts/tests/e2e_smoke.mjs` to verify routes and API headers.
