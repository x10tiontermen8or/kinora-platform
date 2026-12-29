-- Highlights stale pending swap requests eligible for follow-up or expiry.
SELECT id, sender_id, receiver_id, exchange_type, created_at
FROM public.exchange_requests
WHERE status = 'PENDING'
  AND created_at < NOW() - INTERVAL '14 days'
ORDER BY created_at ASC;
