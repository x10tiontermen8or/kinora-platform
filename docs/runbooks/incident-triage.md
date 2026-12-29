# Runbook: Incident Triage Playbook

1. Check `/api/v1/health` and latest GitHub Actions run.
2. Inspect route-scoped `error.tsx` digest ref in browser logs.
3. Run `scripts/sql/check_wallet_drift.sql` if credit balances appear out of sync.
4. Confirm Realtime hooks pass `node scripts/tests/check_realtime_channels.mjs`.
