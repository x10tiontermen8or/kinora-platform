# Runbook: Performance & Bundle Budget

1. Keep shared First Load JS near `~103 kB`.
2. Lazy-split Canvas and 3D modules with `next/dynamic(..., { ssr: false })`.
3. Remove `apps/web/.next` before production verification builds.
4. Inspect route sizes printed by `pnpm --filter @kinora/web build`.
