-- Summarizes active exchange counts grouped by lifecycle status.
SELECT status, COUNT(*) AS total
FROM public.exchanges
GROUP BY status
ORDER BY total DESC;
