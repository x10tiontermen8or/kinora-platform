-- Counts orphan records referencing missing parent profiles or missions.
SELECT 'credit_transactions' AS table_name, COUNT(*) AS orphans
FROM public.credit_transactions t
LEFT JOIN public.profiles p ON p.id = t.user_id
WHERE p.id IS NULL
UNION ALL
SELECT 'mission_tasks', COUNT(*)
FROM public.mission_tasks mt
LEFT JOIN public.missions m ON m.id = mt.mission_id
WHERE m.id IS NULL;
