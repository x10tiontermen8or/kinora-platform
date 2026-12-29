-- Compares cached wallet balance against exact sum of credit_transactions.
SELECT w.user_id,
       w.balance AS wallet_balance,
       COALESCE(SUM(t.amount), 0) AS ledger_sum,
       w.balance - COALESCE(SUM(t.amount), 0) AS drift
FROM public.wallets w
LEFT JOIN public.credit_transactions t ON t.user_id = w.user_id
GROUP BY w.user_id, w.balance
HAVING w.balance <> COALESCE(SUM(t.amount), 0);
