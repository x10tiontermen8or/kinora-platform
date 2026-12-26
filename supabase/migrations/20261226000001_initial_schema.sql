-- KINORA (working codename): Foundation v1.0 Database Schema
-- PostgreSQL / Supabase
-- Note: wallets.balance is a cached balance; credit_transactions is the authoritative immutable ledger.

create extension if not exists pgcrypto;

-- Private schema for internal SECURITY DEFINER helpers (never exposed via PostgREST)
create schema if not exists private;

-- ============================================================================
-- ENUMS
-- ============================================================================
create type public.skill_direction as enum ('OFFER', 'NEED');

create type public.exchange_type as enum ('DIRECT', 'CREDIT', 'CIRCULAR', 'MISSION');

create type public.exchange_status as enum (
  'PENDING',
  'ACCEPTED',
  'ACTIVE',
  'SUBMITTED',
  'COMPLETED',
  'DISPUTED',
  'CANCELLED'
);

create type public.mission_status as enum ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED');

create type public.task_status as enum ('TODO', 'IN_PROGRESS', 'REVIEW', 'DONE');

create type public.ledger_entry_type as enum (
  'GRANT',
  'EXCHANGE_EARN',
  'EXCHANGE_SPEND',
  'MISSION_REWARD',
  'REFUND',
  'ADJUSTMENT'
);

-- ============================================================================
-- 1. IDENTITY & SKILL GRAPH
-- ============================================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,24}$'),
  full_name text not null,
  bio text default '',
  avatar_url text,
  location text,
  country_code text,
  collaboration_mode text not null default 'REMOTE'
    check (collaboration_mode in ('REMOTE', 'LOCAL', 'HYBRID')),
  goals text[] not null default '{}',
  is_admin boolean not null default false,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  category text not null,
  description text,
  created_at timestamptz not null default now()
);

create table public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  direction public.skill_direction not null,
  proficiency smallint not null check (proficiency between 1 and 5),
  experience_description text,
  evidence_url text,
  created_at timestamptz not null default now(),
  unique (user_id, skill_id, direction)
);

create table public.availability (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  day_of_week text not null check (day_of_week in ('MON','TUE','WED','THU','FRI','SAT','SUN')),
  time_range text not null check (time_range in ('MORNING','AFTERNOON','EVENING')),
  created_at timestamptz not null default now(),
  unique (user_id, day_of_week, time_range)
);

-- ============================================================================
-- 2. EXCHANGES (Direct, Credit, Circular, Mission)
-- ============================================================================
create table public.exchange_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  exchange_type public.exchange_type not null,
  description text not null,
  proposed_credits bigint check (proposed_credits is null or proposed_credits > 0),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create table public.exchanges (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.exchange_requests(id) on delete set null,
  exchange_type public.exchange_type not null,
  status public.exchange_status not null default 'PENDING',
  title text not null,
  terms jsonb not null default '{}'::jsonb,
  agreed_credits bigint check (agreed_credits is null or agreed_credits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.exchange_participants (
  exchange_id uuid not null references public.exchanges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'PARTICIPANT',
  offered_skill_id uuid references public.skills(id) on delete set null,
  accepted_at timestamptz,
  completion_confirmed_at timestamptz,
  primary key (exchange_id, user_id)
);

-- ============================================================================
-- 3. MISSIONS & PROOF OF WORK
-- ============================================================================
create table public.missions (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  problem_statement text not null,
  expected_outcome text,
  required_skills text[] not null default '{}',
  max_members smallint not null default 5 check (max_members between 2 and 20),
  credit_pool bigint not null default 0 check (credit_pool >= 0),
  deadline timestamptz,
  status public.mission_status not null default 'OPEN',
  visibility text not null default 'PUBLIC' check (visibility in ('PUBLIC', 'INVITE_ONLY')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.mission_members (
  mission_id uuid not null references public.missions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'CONTRIBUTOR',
  status text not null default 'ACTIVE' check (status in ('APPLIED', 'ACTIVE', 'LEFT', 'REMOVED')),
  joined_at timestamptz not null default now(),
  primary key (mission_id, user_id)
);

create table public.mission_tasks (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions(id) on delete cascade,
  assignee_id uuid references public.profiles(id) on delete set null,
  title text not null,
  description text,
  status public.task_status not null default 'TODO',
  deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.mission_tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  notes text,
  file_url text,
  status text not null default 'SUBMITTED' check (status in ('SUBMITTED', 'APPROVED', 'CHANGES_REQUESTED')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 4. CREDITS WALLET & IMMUTABLE LEDGER
-- ============================================================================
create table public.wallets (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  tx_group_id uuid not null,
  user_id uuid not null references public.profiles(id) on delete restrict,
  counterparty_id uuid references public.profiles(id) on delete restrict,
  amount bigint not null check (amount <> 0), -- signed delta: positive = credit, negative = debit
  entry_type public.ledger_entry_type not null,
  reference_id uuid,
  description text,
  idempotency_key text unique not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 5. REPUTATION, MESSAGING, NOTIFICATIONS & SAFETY
-- ============================================================================
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  reliability smallint not null check (reliability between 1 and 5),
  communication smallint not null check (communication between 1 and 5),
  skill_usefulness smallint not null check (skill_usefulness between 1 and 5),
  task_completion smallint not null check (task_completion between 1 and 5),
  collaboration smallint not null check (collaboration between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  check (reviewer_id <> reviewee_id),
  unique (exchange_id, reviewer_id, reviewee_id)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  conversation_type text not null default 'DIRECT' check (conversation_type in ('DIRECT', 'EXCHANGE', 'MISSION')),
  reference_id uuid,
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  notification_type text not null,
  title text not null,
  body text,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.match_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  score smallint not null check (score between 0 and 100),
  breakdown jsonb not null default '{}'::jsonb,
  reason text not null,
  created_at timestamptz not null default now(),
  check (user_id <> candidate_id),
  unique (user_id, candidate_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('PROFILE', 'EXCHANGE', 'MISSION', 'MESSAGE', 'REVIEW')),
  target_id uuid not null,
  reason text not null,
  details text,
  status text not null default 'OPEN' check (status in ('OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED')),
  created_at timestamptz not null default now()
);

create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges(id) on delete cascade,
  opened_by uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  resolution_notes text,
  status text not null default 'OPEN' check (status in ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (blocker_id <> blocked_id),
  primary key (blocker_id, blocked_id)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- INDEXES (all foreign keys + hot query paths)
-- ============================================================================
create index idx_user_skills_user on public.user_skills(user_id);
create index idx_user_skills_skill_dir on public.user_skills(skill_id, direction);
create index idx_availability_user on public.availability(user_id);
create index idx_exchange_requests_sender on public.exchange_requests(sender_id, status);
create index idx_exchange_requests_receiver on public.exchange_requests(receiver_id, status);
create index idx_exchanges_request on public.exchanges(request_id);
create index idx_exchanges_status on public.exchanges(status);
create index idx_exchange_participants_user on public.exchange_participants(user_id);
create index idx_missions_creator on public.missions(creator_id);
create index idx_missions_status_deadline on public.missions(status, deadline);
create index idx_mission_members_user on public.mission_members(user_id);
create index idx_mission_tasks_mission on public.mission_tasks(mission_id, status);
create index idx_mission_tasks_assignee on public.mission_tasks(assignee_id);
create index idx_task_submissions_task on public.task_submissions(task_id);
create index idx_task_submissions_user on public.task_submissions(user_id);
create index idx_credit_tx_user_created on public.credit_transactions(user_id, created_at desc);
create index idx_credit_tx_group on public.credit_transactions(tx_group_id);
create index idx_credit_tx_counterparty on public.credit_transactions(counterparty_id);
create index idx_reviews_exchange on public.reviews(exchange_id);
create index idx_reviews_reviewee on public.reviews(reviewee_id);
create index idx_conversation_members_user on public.conversation_members(user_id);
create index idx_messages_conversation_created on public.messages(conversation_id, created_at desc);
create index idx_messages_sender on public.messages(sender_id);
create index idx_notifications_user_unread on public.notifications(user_id, read_at) where read_at is null;
create index idx_match_recs_user_score on public.match_recommendations(user_id, score desc);
create index idx_reports_reporter on public.reports(reporter_id);
create index idx_disputes_exchange on public.disputes(exchange_id);
create index idx_disputes_opened_by on public.disputes(opened_by);
create index idx_user_blocks_blocked on public.user_blocks(blocked_id);
create index idx_audit_logs_actor on public.audit_logs(actor_id);

-- ============================================================================
-- UPDATED_AT TRIGGER
-- ============================================================================
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger trg_exchange_requests_updated_at before update on public.exchange_requests
  for each row execute function private.set_updated_at();
create trigger trg_exchanges_updated_at before update on public.exchanges
  for each row execute function private.set_updated_at();
create trigger trg_missions_updated_at before update on public.missions
  for each row execute function private.set_updated_at();
create trigger trg_mission_tasks_updated_at before update on public.mission_tasks
  for each row execute function private.set_updated_at();
create trigger trg_task_submissions_updated_at before update on public.task_submissions
  for each row execute function private.set_updated_at();

-- ============================================================================
-- PRIVATE AUTHORIZATION HELPERS (used in RLS policies)
-- ============================================================================
create or replace function private.is_exchange_participant(p_exchange_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.exchange_participants
    where exchange_id = p_exchange_id and user_id = (select auth.uid())
  );
$$;

create or replace function private.is_mission_member(p_mission_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.mission_members
    where mission_id = p_mission_id
      and user_id = (select auth.uid())
      and status = 'ACTIVE'
  );
$$;

create or replace function private.is_conversation_member(p_conversation_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = p_conversation_id and user_id = (select auth.uid())
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and is_admin = true
  );
$$;

revoke execute on function private.is_exchange_participant(uuid) from public, anon, authenticated;
revoke execute on function private.is_mission_member(uuid) from public, anon, authenticated;
revoke execute on function private.is_conversation_member(uuid) from public, anon, authenticated;
revoke execute on function private.is_admin() from public, anon, authenticated;

-- ============================================================================
-- ATOMIC PAIRED CREDIT TRANSFER (server/service_role ONLY)
-- ============================================================================
create or replace function private.transfer_credits(
  p_sender_id uuid,
  p_receiver_id uuid,
  p_amount bigint,
  p_idempotency_key text,
  p_reference_id uuid default null,
  p_description text default 'Credit exchange transfer'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing_group uuid;
  v_sender_balance bigint;
  v_group_id uuid := gen_random_uuid();
begin
  if p_amount <= 0 then
    raise exception 'Transfer amount must be positive';
  end if;
  if p_sender_id = p_receiver_id then
    raise exception 'Cannot transfer credits to self';
  end if;

  -- Idempotency check
  select tx_group_id into v_existing_group
  from public.credit_transactions
  where idempotency_key = p_idempotency_key || ':debit';
  if v_existing_group is not null then
    return v_existing_group;
  end if;

  -- Lock wallets in deterministic UUID order to prevent deadlocks
  if p_sender_id < p_receiver_id then
    perform 1 from public.wallets where user_id = p_sender_id for update;
    perform 1 from public.wallets where user_id = p_receiver_id for update;
  else
    perform 1 from public.wallets where user_id = p_receiver_id for update;
    perform 1 from public.wallets where user_id = p_sender_id for update;
  end if;

  select balance into v_sender_balance from public.wallets where user_id = p_sender_id;
  if v_sender_balance is null or v_sender_balance < p_amount then
    raise exception 'Insufficient credits balance';
  end if;

  -- Paired immutable ledger entries
  insert into public.credit_transactions (
    tx_group_id, user_id, counterparty_id, amount, entry_type, reference_id, description, idempotency_key
  ) values
    (v_group_id, p_sender_id, p_receiver_id, -p_amount, 'EXCHANGE_SPEND', p_reference_id, p_description, p_idempotency_key || ':debit'),
    (v_group_id, p_receiver_id, p_sender_id, p_amount, 'EXCHANGE_EARN', p_reference_id, p_description, p_idempotency_key || ':credit');

  -- Update cached wallet balances atomically
  update public.wallets set balance = balance - p_amount, updated_at = now() where user_id = p_sender_id;
  update public.wallets set balance = balance + p_amount, updated_at = now() where user_id = p_receiver_id;

  return v_group_id;
end;
$$;

revoke execute on function private.transfer_credits(uuid, uuid, bigint, text, uuid, text) from public, anon, authenticated;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.user_skills enable row level security;
alter table public.availability enable row level security;
alter table public.exchange_requests enable row level security;
alter table public.exchanges enable row level security;
alter table public.exchange_participants enable row level security;
alter table public.missions enable row level security;
alter table public.mission_members enable row level security;
alter table public.mission_tasks enable row level security;
alter table public.task_submissions enable row level security;
alter table public.wallets enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.reviews enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.match_recommendations enable row level security;
alter table public.reports enable row level security;
alter table public.disputes enable row level security;
alter table public.user_blocks enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: public discovery read, owner write (cannot self-promote is_admin/verified)
create policy profiles_select_public on public.profiles
  for select to anon, authenticated using (true);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = (select auth.uid()) and is_admin = false and verified = false);
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and is_admin = false and verified = false);

-- Skills catalog: public read
create policy skills_select_public on public.skills
  for select to anon, authenticated using (true);

-- User skills & availability: public read, owner manage
create policy user_skills_select_public on public.user_skills
  for select to anon, authenticated using (true);
create policy user_skills_manage_own on public.user_skills
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy availability_select_public on public.availability
  for select to anon, authenticated using (true);
create policy availability_manage_own on public.availability
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Exchange requests: sender or receiver only
create policy exchange_requests_select on public.exchange_requests
  for select to authenticated
  using (sender_id = (select auth.uid()) or receiver_id = (select auth.uid()));
create policy exchange_requests_insert on public.exchange_requests
  for insert to authenticated
  with check (sender_id = (select auth.uid()) and status = 'PENDING');
create policy exchange_requests_update on public.exchange_requests
  for update to authenticated
  using (sender_id = (select auth.uid()) or receiver_id = (select auth.uid()));

-- Exchanges & participants: participants only (read); state transitions handled server-side
create policy exchanges_select on public.exchanges
  for select to authenticated
  using ((select private.is_exchange_participant(id)) or (select private.is_admin()));
create policy exchange_participants_select on public.exchange_participants
  for select to authenticated
  using ((select private.is_exchange_participant(exchange_id)) or (select private.is_admin()));

-- Missions: public missions visible to all; invite-only to members
create policy missions_select on public.missions
  for select to anon, authenticated
  using (visibility = 'PUBLIC' or (select private.is_mission_member(id)) or creator_id = (select auth.uid()));
create policy missions_insert on public.missions
  for insert to authenticated
  with check (creator_id = (select auth.uid()));
create policy missions_update_creator on public.missions
  for update to authenticated
  using (creator_id = (select auth.uid()));

create policy mission_members_select on public.mission_members
  for select to authenticated
  using ((select private.is_mission_member(mission_id)) or user_id = (select auth.uid()));
create policy mission_tasks_select on public.mission_tasks
  for select to authenticated
  using ((select private.is_mission_member(mission_id)));
create policy mission_tasks_manage on public.mission_tasks
  for all to authenticated
  using ((select private.is_mission_member(mission_id)))
  with check ((select private.is_mission_member(mission_id)));
create policy task_submissions_select on public.task_submissions
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.mission_tasks t
      where t.id = task_id and (select private.is_mission_member(t.mission_id))
    )
  );
create policy task_submissions_insert on public.task_submissions
  for insert to authenticated
  with check (user_id = (select auth.uid()));

-- Wallets & immutable ledger: owner READ ONLY (server mutates via service_role)
create policy wallets_select_own on public.wallets
  for select to authenticated using (user_id = (select auth.uid()));
create policy credit_tx_select_own on public.credit_transactions
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Reviews: public read; insert allowed only by verified participant of completed exchange
create policy reviews_select_public on public.reviews
  for select to anon, authenticated using (true);
create policy reviews_insert_verified on public.reviews
  for insert to authenticated
  with check (
    reviewer_id = (select auth.uid())
    and exists (
      select 1 from public.exchanges e
      join public.exchange_participants ep on ep.exchange_id = e.id
      where e.id = exchange_id
        and e.status = 'COMPLETED'
        and ep.user_id = (select auth.uid())
    )
  );

-- Messaging: conversation members only
create policy conversations_select on public.conversations
  for select to authenticated using ((select private.is_conversation_member(id)));
create policy conversation_members_select on public.conversation_members
  for select to authenticated using ((select private.is_conversation_member(conversation_id)));
create policy messages_select on public.messages
  for select to authenticated using ((select private.is_conversation_member(conversation_id)));
create policy messages_insert on public.messages
  for insert to authenticated
  with check (sender_id = (select auth.uid()) and (select private.is_conversation_member(conversation_id)));

-- Notifications & match recommendations: owner only
create policy notifications_select_own on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_update_own on public.notifications
  for update to authenticated using (user_id = (select auth.uid()));
create policy match_recs_select_own on public.match_recommendations
  for select to authenticated using (user_id = (select auth.uid()));

-- Safety tables
create policy reports_insert_own on public.reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy reports_select_admin_or_own on public.reports
  for select to authenticated using (reporter_id = (select auth.uid()) or (select private.is_admin()));
create policy disputes_select on public.disputes
  for select to authenticated
  using (opened_by = (select auth.uid()) or (select private.is_exchange_participant(exchange_id)) or (select private.is_admin()));
create policy disputes_insert on public.disputes
  for insert to authenticated
  with check (opened_by = (select auth.uid()) and (select private.is_exchange_participant(exchange_id)));
create policy user_blocks_manage_own on public.user_blocks
  for all to authenticated
  using (blocker_id = (select auth.uid()))
  with check (blocker_id = (select auth.uid()));
create policy audit_logs_admin_only on public.audit_logs
  for select to authenticated using ((select private.is_admin()));
