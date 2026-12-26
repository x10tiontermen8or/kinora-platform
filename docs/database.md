# Database Notes

See [`supabase/migrations/20261226000001_initial_schema.sql`](../supabase/migrations/20261226000001_initial_schema.sql).

## Key principles
1. **Immutable ledger**: `credit_transactions` stores paired debit/credit rows per transfer (`tx_group_id` + `idempotency_key`). `wallets.balance` is only a cached balance.
2. **Deadlock-safe atomic transfers**: `private.transfer_credits()` locks wallets in UUID order, verifies balance, writes both ledger entries, and updates cached balances inside a single transaction.
3. **RLS everywhere**: Every public table enables Row Level Security and wraps `auth.uid()` in `(select auth.uid())` for query performance.
4. **Indexed foreign keys**: Every FK column carries an index for fast joins and deletes.
