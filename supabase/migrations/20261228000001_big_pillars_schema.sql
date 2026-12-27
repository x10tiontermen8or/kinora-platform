-- KINORA: Big Pillars Additive Schema
-- 1) Auto-Proof verifications (GitHub PR / Repo / Figma)
-- 2) Real-Time Exchange Session Rooms (notes, agenda, attendance proof)
-- 3) Anti-Sybil Fraud Flags (circular farming & repeat-pair anomalies)
-- 4) Paid Collaborations (INR escrow milestones + GST invoice records, strictly separated from non-cash credits)

-- 1. Proof verifications
create table if not exists public.proof_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mission_task_id uuid references public.mission_tasks(id) on delete set null,
  provider text not null check (provider in ('GITHUB_PR', 'GITHUB_REPO', 'FIGMA', 'CUSTOM_URL')),
  artifact_url text not null,
  verified_title text,
  verified_status text,
  metadata jsonb not null default '{}'::jsonb,
  verified_at timestamptz not null default now()
);

alter table public.proof_verifications enable row level security;

drop policy if exists "proof_verifications_select_public" on public.proof_verifications;
create policy "proof_verifications_select_public"
  on public.proof_verifications for select
  using (true);

drop policy if exists "proof_verifications_insert_own" on public.proof_verifications;
create policy "proof_verifications_insert_own"
  on public.proof_verifications for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 2. Exchange session rooms
create table if not exists public.session_rooms (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid unique not null references public.exchanges(id) on delete cascade,
  agenda jsonb not null default '[]'::jsonb,
  shared_notes text not null default '',
  started_at timestamptz,
  ended_at timestamptz,
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.session_rooms enable row level security;

drop policy if exists "session_rooms_participants_only" on public.session_rooms;
create policy "session_rooms_participants_only"
  on public.session_rooms for all
  to authenticated
  using (
    exists (
      select 1 from public.exchange_participants ep
      where ep.exchange_id = session_rooms.exchange_id
        and ep.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.exchange_participants ep
      where ep.exchange_id = session_rooms.exchange_id
        and ep.user_id = (select auth.uid())
    )
  );

-- 3. Anti-Sybil fraud flags (admin-only visibility)
create table if not exists public.fraud_flags (
  id uuid primary key default gen_random_uuid(),
  flag_type text not null check (flag_type in ('CIRCULAR_FARMING', 'REPEAT_PAIR_SPIKE', 'SYBIL_CLUSTER', 'RAPID_REVERSAL')),
  severity text not null default 'MEDIUM' check (severity in ('LOW', 'MEDIUM', 'HIGH')),
  subject_user_ids uuid[] not null default '{}',
  details text not null,
  status text not null default 'OPEN' check (status in ('OPEN', 'REVIEWED', 'DISMISSED', 'ACTIONED')),
  created_at timestamptz not null default now()
);

alter table public.fraud_flags enable row level security;

drop policy if exists "fraud_flags_admin_only" on public.fraud_flags;
create policy "fraud_flags_admin_only"
  on public.fraud_flags for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_admin = true
    )
  );

-- 4. Paid collaborations (separate from non-cash credits!)
create table if not exists public.paid_projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete restrict,
  builder_id uuid references public.profiles(id) on delete set null,
  title text not null,
  scope text not null,
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  total_amount_minor bigint not null check (total_amount_minor > 0),
  platform_fee_bps integer not null default 500 check (platform_fee_bps between 0 and 2000),
  status text not null default 'DRAFT' check (status in ('DRAFT', 'FUNDED', 'IN_PROGRESS', 'RELEASED', 'DISPUTED', 'CANCELLED')),
  provider_order_id text,
  created_at timestamptz not null default now()
);

alter table public.paid_projects enable row level security;

drop policy if exists "paid_projects_member_read" on public.paid_projects;
create policy "paid_projects_member_read"
  on public.paid_projects for select
  to authenticated
  using (
    client_id = (select auth.uid()) or builder_id = (select auth.uid())
  );

create table if not exists public.paid_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.paid_projects(id) on delete cascade,
  title text not null,
  amount_minor bigint not null check (amount_minor > 0),
  status text not null default 'PENDING' check (status in ('PENDING', 'FUNDED', 'SUBMITTED', 'APPROVED', 'RELEASED')),
  deliverable_url text,
  due_date date,
  created_at timestamptz not null default now()
);

alter table public.paid_milestones enable row level security;

drop policy if exists "paid_milestones_member_read" on public.paid_milestones;
create policy "paid_milestones_member_read"
  on public.paid_milestones for select
  to authenticated
  using (
    exists (
      select 1 from public.paid_projects pp
      where pp.id = paid_milestones.project_id
        and (pp.client_id = (select auth.uid()) or pp.builder_id = (select auth.uid()))
    )
  );

create table if not exists public.paid_invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.paid_projects(id) on delete restrict,
  invoice_number text unique not null,
  gst_rate_pct numeric(5,2) not null default 18.00,
  subtotal_minor bigint not null check (subtotal_minor > 0),
  tax_minor bigint not null check (tax_minor >= 0),
  total_minor bigint not null check (total_minor > 0),
  issued_at timestamptz not null default now()
);

alter table public.paid_invoices enable row level security;

drop policy if exists "paid_invoices_member_read" on public.paid_invoices;
create policy "paid_invoices_member_read"
  on public.paid_invoices for select
  to authenticated
  using (
    exists (
      select 1 from public.paid_projects pp
      where pp.id = paid_invoices.project_id
        and (pp.client_id = (select auth.uid()) or pp.builder_id = (select auth.uid()))
    )
  );

create index if not exists idx_proof_verifications_user on public.proof_verifications(user_id, verified_at desc);
create index if not exists idx_fraud_flags_status on public.fraud_flags(status, severity);
create index if not exists idx_paid_projects_parties on public.paid_projects(client_id, builder_id);
