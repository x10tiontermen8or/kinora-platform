# Runbook: Expo Mobile Release Checklist

1. Verify `apps/mobile/tsconfig.json` compiles cleanly (`pnpm --filter @kinora/mobile typecheck`).
2. Confirm shared API client in `apps/mobile/src/lib/kinora-api.ts` matches web v1 endpoints.
3. Test deep links and offline cache via `pnpm dev:mobile` before building APK/AAB.
