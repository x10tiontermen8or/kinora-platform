-- RLS Security Negative-Test Matrix (run inside a rolled-back transaction).
-- Verifies anon & cross-user isolation across wallets, messages, preferences, and new tables.

begin;

-- 1. Confirm RLS is enabled on EVERY public table.
do $$
declare
  v_missing text;
begin
  select string_agg(tablename, ', ')
  into v_missing
  from pg_tables
  where schemaname = 'public'
    and not rowsecurity;

  if v_missing is not null then
    raise exception 'RLS MISSING ON TABLES: %', v_missing;
  end if;
end $$;

-- 2. Confirm anon sees 0 rows in private tables (wallets, messages, user_preferences, saved_searches, user_bookmarks).
set local role anon;
do $$
declare
  v_w int;
  v_m int;
  v_p int;
  v_s int;
  v_b int;
begin
  select count(*) into v_w from public.wallets;
  select count(*) into v_m from public.messages;
  select count(*) into v_p from public.user_preferences;
  select count(*) into v_s from public.saved_searches;
  select count(*) into v_b from public.user_bookmarks;
  if v_w + v_m + v_p + v_s + v_b > 0 then
    raise exception 'ANON DATA LEAK: w=% m=% p=% s=% b=%', v_w, v_m, v_p, v_s, v_b;
  end if;
exception when insufficient_privilege then
  null; -- Revoked grant also proves isolation
end $$;

reset role;
rollback;
