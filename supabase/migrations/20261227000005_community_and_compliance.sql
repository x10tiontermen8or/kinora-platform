-- Additive tables for chapters, skill drops, referrals, contribution splits & DPDP requests
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  city text not null,
  verified boolean not null default false,
  member_count int not null default 0 check (member_count >= 0),
  created_at timestamptz not null default now()
);
create table if not exists public.skill_drops (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  prompt text not null,
  credit_reward bigint not null default 40 check (credit_reward >= 0),
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references public.profiles(id) on delete cascade,
  invitee_id uuid references public.profiles(id) on delete set null,
  referral_code text not null unique,
  reward_granted boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.contribution_splits (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  share_percent numeric(5,2) not null check (share_percent > 0 and share_percent <= 100),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (mission_id, user_id)
);
create table if not exists public.data_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  request_type text not null check (request_type in ('EXPORT', 'DELETE')),
  status text not null default 'PENDING' check (status in ('PENDING', 'PROCESSING', 'COMPLETED')),
  created_at timestamptz not null default now()
);

create index if not exists idx_referrals_inviter on public.referrals(inviter_id);
create index if not exists idx_referrals_invitee on public.referrals(invitee_id);
create index if not exists idx_splits_mission on public.contribution_splits(mission_id);
create index if not exists idx_splits_user on public.contribution_splits(user_id);
create index if not exists idx_data_requests_user on public.data_requests(user_id);

alter table public.chapters enable row level security;
alter table public.skill_drops enable row level security;
alter table public.referrals enable row level security;
alter table public.contribution_splits enable row level security;
alter table public.data_requests enable row level security;

create policy chapters_select_public on public.chapters for select to anon, authenticated using (true);
create policy skill_drops_select_public on public.skill_drops for select to anon, authenticated using (true);
create policy referrals_select_own on public.referrals for select to authenticated using (inviter_id = (select auth.uid()) or invitee_id = (select auth.uid()));
create policy referrals_insert_own on public.referrals for insert to authenticated with check (inviter_id = (select auth.uid()) and reward_granted = false);
create policy splits_select_member on public.contribution_splits for select to authenticated using ((select private.is_mission_member(mission_id)) or user_id = (select auth.uid()));
create policy data_requests_select_own on public.data_requests for select to authenticated using (user_id = (select auth.uid()));
create policy data_requests_insert_own on public.data_requests for insert to authenticated with check (user_id = (select auth.uid()) and status = 'PENDING');
