# Testing & CI Guide

Run locally:
- `node --test packages/matching/test/*.test.mjs scripts/tests/*.test.mjs`
- `node scripts/i18n/check_keys.mjs --strict`
- `node scripts/tests/check_realtime_channels.mjs`
- `pnpm -r typecheck`
- `pnpm --filter @kinora/web build`
