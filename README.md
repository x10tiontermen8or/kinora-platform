# KINORA *(working codename)*

A modern skill-exchange, non-cash credit ledger, collaborative missions, live-only session room, and verifiable proof-of-work ecosystem.

The brand name lives in one place (`packages/config/src/index.ts`) so rebranding updates web, mobile, and docs together.

## Architecture
- **`apps/web`** — Next.js 15 + React 19 + TypeScript (strict) + Tailwind CSS v4 + Framer Motion + 20 GPU-accelerated CSS-3D spatial components (`21` pages, `21` v1 API routes)
- **`apps/mobile`** — Expo Android companion sharing core utilities & API contracts
- **`packages/*`** — Shared `config`, `types`, `validation` (Zod), and `matching` (2-way & 3-way circular loops)
- **`supabase/`** — Full PostgreSQL schema, `57/57` tables with RLS, atomic `transfer_credits()`, and skill catalog seed
- **`scripts/`** — Audit guards (`scripts/audit/`), unit tests (`scripts/tests/`), SQL diagnostics (`scripts/sql/`), i18n checker, and smoke suite
- **`docs/`** — [ADRs](docs/adr/0001-monorepo-workspace.md), [Runbooks](docs/runbooks/local-dev.md), and [Reference Guides](docs/reference/api-contract.md)

## Quick Start
```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev:web
```

## Verification Suite
```bash
node --test packages/matching/test/*.test.mjs scripts/tests/*.test.mjs
node scripts/i18n/check_keys.mjs --strict
node scripts/tests/check_realtime_channels.mjs
pnpm -r typecheck
pnpm --filter @kinora/web build
```

## Governance & Docs
- [Contributing](CONTRIBUTING.md) · [Security Policy](SECURITY.md) · [Changelog](CHANGELOG.md) · [Code of Conduct](CODE_OF_CONDUCT.md)
