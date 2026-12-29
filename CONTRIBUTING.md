# Contributing to KINORA

Thanks for helping build KINORA!

## Local Setup
1. Node.js 20+ and pnpm 10+
2. `pnpm install`
3. Copy `apps/web/.env.example` to `apps/web/.env.local`
4. `pnpm dev:web`

## Before Opening a PR
- Keep commits focused and scoped cleanly to one change.
- Run:
  - `node --test packages/matching/test/*.test.mjs scripts/tests/*.test.mjs`
  - `node scripts/i18n/check_keys.mjs --strict`
  - `node scripts/tests/check_realtime_channels.mjs`
  - `pnpm -r typecheck`
  - `pnpm --filter @kinora/web build`
- Respect the two-theme design system (`light` / `dark`) and `prefers-reduced-motion`.
