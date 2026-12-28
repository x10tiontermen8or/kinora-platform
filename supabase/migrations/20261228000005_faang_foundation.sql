-- KINORA: FAANG Reliability, Security, Search, Flags, Outbox Queue, Telemetry & DPDP Export
-- Applied live via two additive migrations: faang_foundation_tables + faang_foundation_rpcs.

-- Feature flags (#2)
create table if not exists public.feature_flags (
  key text primary key check (key ~ '^[a-z0-9_]{3,64}$'),
  enabled boolean not null default true,
  rollout_pct smallint not null default 100 check (rollout_pct between 0 and 100),
  description text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.feature_flags enable row level security;
grant select on public.feature_flags to anon, authenticated;
drop policy if exists "feature_flags_public_read" on public.feature_flags;
create policy "feature_flags_public_read" on public.feature_flags for select to anon, authenticated using (true);

insert into public.feature_flags (key, enabled, rollout_pct, description) values
  ('paid_escrow_live', true, 100, 'Enable Paid Milestone Escrow panel (sandbox INR until Razorpay keys set)'),
  ('circular_loops_v2', true, 100, 'Enable 3-way circular skill swap loop detection'),
  ('live_room_webrtc', true, 100, 'Enable P2P WebRTC video, screen share, and chat inside Exchange Rooms'),
  ('semantic_search', true, 100, 'Enable hybrid full-text keyset search endpoint on /opportunities'),
  ('referral_payouts', true, 100, 'Enable +25 cr referral reward claim RPC after first completed swap')
on conflict (key) do nothing;

-- Durable Job Queue / Outbox (#5)
create table if not exists public.job_queue (
  id uuid primary key default gen_random_uuid(),
  job_type text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'PENDING' check (status in ('PENDING', 'PROCESSING', 'DONE', 'DEAD')),
  attempts smallint not null default 0,
  max_attempts smallint not null default 5,
  next_run_at timestamptz not null default now(),
  last_error text,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_job_queue_status_run on public.job_queue(status, next_run_at);
alter table public.job_queue enable row level security;
grant select on public.job_queue to authenticated;
drop policy if exists "job_queue_admin_read" on public.job_queue;
create policy "job_queue_admin_read" on public.job_queue for select to authenticated using ((select private.is_admin()));

-- Ledger Reconciliation Runs (#6)
create table if not exists public.reconciliation_runs (
  id uuid primary key default gen_random_uuid(),
  wallets_checked int not null default 0,
  mismatches_found int not null default 0,
  negative_balances int not null default 0,
  unbalanced_groups int not null default 0,
  status text not null check (status in ('OK', 'DRIFT_DETECTED')),
  details jsonb not null default '[]'::jsonb,
  run_at timestamptz not null default now()
);
alter table public.reconciliation_runs enable row level security;
grant select on public.reconciliation_runs to authenticated;
drop policy if exists "reconciliation_runs_admin_read" on public.reconciliation_runs;
create policy "reconciliation_runs_admin_read" on public.reconciliation_runs for select to authenticated using ((select private.is_admin()));

-- Webhook Replay Protection (#9)
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('RAZORPAY', 'GITHUB')),
  event_id text not null,
  payload_hash text not null,
  received_at timestamptz not null default now(),
  unique (provider, event_id)
);
alter table public.webhook_events enable row level security;
drop policy if exists "webhook_events_admin_read" on public.webhook_events;
create policy "webhook_events_admin_read" on public.webhook_events for select to authenticated using ((select private.is_admin()));
grant select on public.webhook_events to authenticated;

-- Privacy-Safe Funnel Telemetry (#14)
create table if not exists public.telemetry_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (event_name in (
    'page_view', 'signup_started', 'onboarding_done', 'match_clicked',
    'swap_proposed', 'swap_completed', 'room_joined', 'gig_viewed',
    'escrow_created', 'theme_toggled', 'language_changed'
  )),
  route text not null default '/',
  props jsonb not null default '{}'::jsonb,
  session_anon_id text,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_telemetry_event_time on public.telemetry_events(event_name, created_at desc);
alter table public.telemetry_events enable row level security;
grant insert on public.telemetry_events to anon, authenticated;
grant select on public.telemetry_events to authenticated;
drop policy if exists "telemetry_insert_any" on public.telemetry_events;
create policy "telemetry_insert_any" on public.telemetry_events for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists "telemetry_admin_read" on public.telemetry_events;
create policy "telemetry_admin_read" on public.telemetry_events for select to authenticated
  using ((select private.is_admin()));

-- Full-Text Search Index on Opportunities (#11)
alter table public.opportunities
  add column if not exists search_vec tsvector
  generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(org, '') || ' ' || coalesce(summary, ''))
  ) stored;
create index if not exists idx_opportunities_search_vec on public.opportunities using gin(search_vec);
