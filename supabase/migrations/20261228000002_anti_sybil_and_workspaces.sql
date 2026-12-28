-- KINORA: Workspaces, Sponsored Bounties, and Anti-Sybil Detection Helper
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  kind text not null default 'CAMPUS' check (kind in ('CAMPUS', 'STARTUP', 'GUILD')),
  owner_id uuid references public.profiles(id) on delete set null,
  is_private boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.workspaces enable row level security;
drop policy if exists "workspaces_select_public" on public.workspaces;
create policy "workspaces_select_public"
  on public.workspaces for select
  using (not is_private or owner_id = (select auth.uid()));

create table if not exists public.bounties (
  id uuid primary key default gen_random_uuid(),
  sponsor_name text not null,
  title text not null,
  prize_amount_inr bigint not null check (prize_amount_inr > 0),
  required_skills text[] not null default '{}',
  deadline timestamptz,
  status text not null default 'OPEN' check (status in ('OPEN', 'JUDGING', 'COMPLETED')),
  created_at timestamptz not null default now()
);

alter table public.bounties enable row level security;
drop policy if exists "bounties_select_public" on public.bounties;
create policy "bounties_select_public"
  on public.bounties for select
  to anon, authenticated
  using (true);

create or replace function private.detect_repeat_pair_farming(min_swaps int default 4)
returns int
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  flagged_count int := 0;
begin
  insert into public.fraud_flags (flag_type, severity, subject_user_ids, details, status)
  select
    'REPEAT_PAIR_SPIKE',
    'HIGH',
    array[er.sender_id, er.receiver_id],
    format('Pair exchanged %s times within 7 days', count(*)),
    'OPEN'
  from public.exchange_requests er
  where er.created_at > now() - interval '7 days'
    and er.status = 'ACCEPTED'
  group by er.sender_id, er.receiver_id
  having count(*) >= min_swaps;

  get diagnostics flagged_count = row_count;
  return flagged_count;
end;
$$;

revoke all on function private.detect_repeat_pair_farming(int) from public;
