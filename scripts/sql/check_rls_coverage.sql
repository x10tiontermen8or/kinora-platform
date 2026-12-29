-- Lists any public table where Row Level Security is not enabled (expected: 0 rows).
SELECT schemaname, tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND rowsecurity = false
ORDER BY tablename;
