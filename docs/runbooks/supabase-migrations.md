# Runbook: Supabase Migrations & RLS Audits

1. Apply SQL files in `supabase/migrations/` in chronological order.
2. Run `scripts/sql/check_rls_coverage.sql` and `scripts/sql/check_unindexed_fks.sql`.
3. Verify `node scripts/audit/check_sql_rls.mjs` exits `0`.
4. Confirm zero drift with `scripts/sql/check_wallet_drift.sql`.
