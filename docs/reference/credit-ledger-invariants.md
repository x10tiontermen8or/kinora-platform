# Credit Ledger Invariants

Credits are immutable signed entries (`GRANT`, swaps, tips, mission pools). Balance equals the sum of all rows per user; negative empty wallets and orphan transactions are flagged by `scripts/sql/check_wallet_drift.sql` and `check_orphan_records.sql`.
