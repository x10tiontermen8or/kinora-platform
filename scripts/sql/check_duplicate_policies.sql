-- Flags tables with multiple permissive SELECT policies targeting the same role set.
SELECT schemaname, tablename, roles, count(*) AS policy_count
FROM pg_policies
WHERE schemaname = 'public'
  AND permissive = 'PERMISSIVE'
  AND cmd = 'SELECT'
GROUP BY schemaname, tablename, roles
HAVING count(*) > 1
ORDER BY policy_count DESC, tablename;
