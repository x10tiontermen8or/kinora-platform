-- Phase 1: RLS Helper Grants, Ledger Immutability, Anti-Sybil & Hardened RPCs
alter type public.exchange_status add value if not exists 'PARTIAL';
alter type public.exchange_status add value if not exists 'DECLINED';
alter type public.exchange_status add value if not exists 'EXPIRED';
alter type public.exchange_status add value if not exists 'NO_SHOW';

grant usage on schema private to anon, authenticated, service_role;

-- Applied live on Supabase project grwkqkwtuwdbcnpkgbdd via two migrations:
-- 1) phase1_extend_exchange_status_enum
-- 2) phase1_rls_grants_and_exchange_hardening
-- See live DB functions for full definitions (re-pinned search_path = public, pg_temp).
