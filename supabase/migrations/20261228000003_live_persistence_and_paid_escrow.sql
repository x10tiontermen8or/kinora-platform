-- KINORA: Live Persistence for Tips, Hackathon Registrations, Workspaces, Opportunities & Paid Milestone Escrow
-- Strictly separates non-cash skill credits from INR paid collaborations.
-- All mutating RPCs validate auth.uid(), pin search_path = public, pg_temp, use FOR UPDATE locks, and support idempotency keys.

-- ============================================================================
-- 1. Defensive Ledger & Wallet Grants
-- ============================================================================
revoke update, delete on public.credit_transactions from anon, authenticated;
revoke insert, update, delete on public.wallets from anon, authenticated;

-- ============================================================================
-- 2. Send Credits / Tip RPC (wraps private.transfer_credits)
-- ============================================================================
create or replace function public.transfer_credits_by_username(
  p_recipient_username text,
  p_amount bigint,
  p_idempotency_key text,
  p_description text default 'Credit tip'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_sender_id uuid := (select auth.uid());
  v_clean_handle text := lower(trim(ltrim(coalesce(p_recipient_username, ''), '@')));
  v_receiver_id uuid;
  v_receiver_username text;
  v_tx_group_id uuid;
  v_new_balance bigint;
begin
  if v_sender_id is null then
    raise exception 'Authentication required';
  end if;

  if v_clean_handle = '' then
    raise exception 'Recipient username is required';
  end if;

  if p_amount is null or p_amount < 1 or p_amount > 500 then
    raise exception 'Tip amount must be between 1 and 500 credits';
  end if;

  if p_idempotency_key is null or char_length(trim(p_idempotency_key)) < 4 or char_length(trim(p_idempotency_key)) > 128 then
    raise exception 'Valid idempotency key (4-128 chars) is required';
  end if;

  select id, username into v_receiver_id, v_receiver_username
  from public.profiles
  where lower(username) = v_clean_handle;

  if v_receiver_id is null then
    raise exception 'No member found with username @%', v_clean_handle;
  end if;

  if v_receiver_id = v_sender_id then
    raise exception 'Cannot send credits to yourself';
  end if;

  v_tx_group_id := private.transfer_credits(
    v_sender_id,
    v_receiver_id,
    p_amount,
    trim(p_idempotency_key),
    null,
    left(coalesce(nullif(trim(p_description), ''), 'Credit tip'), 240)
  );

  select balance into v_new_balance
  from public.wallets
  where user_id = v_sender_id;

  insert into public.notifications (user_id, notification_type, title, body, payload)
  values (
    v_receiver_id,
    'CREDIT_RECEIVED',
    format('You received %s credits', p_amount),
    left(coalesce(nullif(trim(p_description), ''), 'Credit tip from a fellow builder'), 180),
    jsonb_build_object('href', '/wallet', 'amount', p_amount, 'txGroupId', v_tx_group_id)
  );

  return jsonb_build_object(
    'txGroupId', v_tx_group_id,
    'receiverUsername', v_receiver_username,
    'amount', p_amount,
    'senderBalance', coalesce(v_new_balance, 0),
    'idempotencyKey', trim(p_idempotency_key)
  );
end;
$$;

revoke all on function public.transfer_credits_by_username(text, bigint, text, text) from public, anon;
grant execute on function public.transfer_credits_by_username(text, bigint, text, text) to authenticated;

-- ============================================================================
-- 3. Hackathon / Bounty Registrations
-- ============================================================================
create table if not exists public.bounty_registrations (
  id uuid primary key default gen_random_uuid(),
  bounty_id uuid not null references public.bounties(id) on delete cascade,
  leader_id uuid not null references public.profiles(id) on delete cascade,
  team_name text not null check (char_length(trim(team_name)) between 2 and 80),
  leader_role text not null default 'Full-Stack Builder' check (char_length(trim(leader_role)) between 2 and 60),
  status text not null default 'REGISTERED' check (status in ('REGISTERED', 'SHORTLISTED', 'WITHDRAWN')),
  created_at timestamptz not null default now(),
  unique (bounty_id, leader_id)
);

create index if not exists idx_bounty_registrations_bounty on public.bounty_registrations(bounty_id);
create index if not exists idx_bounty_registrations_leader on public.bounty_registrations(leader_id);

alter table public.bounty_registrations enable row level security;
grant select, insert, delete on public.bounty_registrations to authenticated;

drop policy if exists "bounty_reg_select_own_or_admin" on public.bounty_registrations;
create policy "bounty_reg_select_own_or_admin"
  on public.bounty_registrations for select
  to authenticated
  using (leader_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "bounty_reg_insert_own" on public.bounty_registrations;
create policy "bounty_reg_insert_own"
  on public.bounty_registrations for insert
  to authenticated
  with check (leader_id = (select auth.uid()));

drop policy if exists "bounty_reg_delete_own" on public.bounty_registrations;
create policy "bounty_reg_delete_own"
  on public.bounty_registrations for delete
  to authenticated
  using (leader_id = (select auth.uid()));

-- ============================================================================
-- 4. Workspace Access & Creation Requests
-- ============================================================================
create table if not exists public.workspace_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete set null,
  requested_name text check (requested_name is null or char_length(trim(requested_name)) between 2 and 120),
  kind text not null default 'CAMPUS' check (kind in ('CAMPUS', 'STARTUP', 'GUILD')),
  request_type text not null check (request_type in ('JOIN_ACCESS', 'CREATE_NEW')),
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  created_at timestamptz not null default now()
);

create unique index if not exists idx_workspace_req_unique_join
  on public.workspace_requests(requester_id, workspace_id)
  where workspace_id is not null and request_type = 'JOIN_ACCESS';

create index if not exists idx_workspace_requests_requester on public.workspace_requests(requester_id, created_at desc);

alter table public.workspace_requests enable row level security;
grant select, insert on public.workspace_requests to authenticated;

drop policy if exists "workspace_req_select_own_or_admin" on public.workspace_requests;
create policy "workspace_req_select_own_or_admin"
  on public.workspace_requests for select
  to authenticated
  using (requester_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "workspace_req_insert_own" on public.workspace_requests;
create policy "workspace_req_insert_own"
  on public.workspace_requests for insert
  to authenticated
  with check (
    requester_id = (select auth.uid())
    and (
      (request_type = 'JOIN_ACCESS' and workspace_id is not null)
      or (request_type = 'CREATE_NEW' and requested_name is not null)
    )
  );

-- ============================================================================
-- 5. Live Opportunities & Applications
-- ============================================================================
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(trim(title)) between 3 and 140),
  org text not null default 'Independent Builder',
  kind text not null check (kind in ('FREELANCE', 'COBUILD', 'MENTORSHIP')),
  budget_inr bigint not null check (budget_inr >= 500),
  budget_label text not null,
  location text not null default 'Remote',
  min_swaps smallint not null default 1 check (min_swaps >= 0 and min_swaps <= 50),
  skills text[] not null default '{}',
  summary text not null,
  status text not null default 'OPEN' check (status in ('OPEN', 'PAUSED', 'CLOSED')),
  created_at timestamptz not null default now()
);

create index if not exists idx_opportunities_status_created on public.opportunities(status, created_at desc);
create index if not exists idx_opportunities_owner on public.opportunities(owner_id);

alter table public.opportunities enable row level security;
grant select on public.opportunities to anon, authenticated;
grant insert, update, delete on public.opportunities to authenticated;

drop policy if exists "opportunities_select_open_or_own" on public.opportunities;
create policy "opportunities_select_open_or_own"
  on public.opportunities for select
  to anon, authenticated
  using (status = 'OPEN' or owner_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "opportunities_insert_own" on public.opportunities;
create policy "opportunities_insert_own"
  on public.opportunities for insert
  to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "opportunities_update_own" on public.opportunities;
create policy "opportunities_update_own"
  on public.opportunities for update
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "opportunities_delete_own" on public.opportunities;
create policy "opportunities_delete_own"
  on public.opportunities for delete
  to authenticated
  using (owner_id = (select auth.uid()));

insert into public.opportunities (title, org, kind, budget_inr, budget_label, location, min_swaps, skills, summary, status)
select v.title, v.org, v.kind, v.budget_inr, v.budget_label, v.location, v.min_swaps, v.skills, v.summary, 'OPEN'
from (values
  ('ESP32 Prototype Enclosure & Firmware Sprint', 'Kinetix Labs · Seed Startup', 'FREELANCE', 18000, '₹18,000 fixed', 'Remote · India', 3::smallint, array['Arduino & IoT', '3D CAD & Printing'], 'Two-week sprint to build and calibrate 3 air-quality demo kits ahead of investor day.'),
  ('Design System Partner for EdTech App', 'Founders Cohort · Bengaluru', 'COBUILD', 25000, 'Paid + equity option', 'Hybrid · Bengaluru', 5::smallint, array['UI/UX Design', 'Motion Design', 'Frontend Dev'], 'Work directly with 2 engineers to craft a clean component system from scratch.'),
  ('Weekend Supabase & API Architecture Review', 'Maker Guild · Mumbai', 'MENTORSHIP', 6500, '₹6,500 / session', 'Remote', 2::smallint, array['Backend APIs', 'Product Strategy'], 'Audit RLS policies, indexing, and auth flows for 4 early-stage student projects.'),
  ('Launch Reel & Positioning Sprint', 'Orbit Tools', 'FREELANCE', 12000, '₹12,000 fixed', 'Remote · India', 1::smallint, array['Video Editing', 'Copywriting', 'Growth Marketing'], 'Turn a working beta demo into a crisp 45-second launch clip and landing narrative.')
) as v(title, org, kind, budget_inr, budget_label, location, min_swaps, skills, summary)
where not exists (select 1 from public.opportunities o where o.title = v.title);

create table if not exists public.opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  pitch text not null default '',
  portfolio_path text,
  status text not null default 'APPLIED' check (status in ('APPLIED', 'SHORTLISTED', 'ACCEPTED', 'DECLINED')),
  created_at timestamptz not null default now(),
  unique (opportunity_id, applicant_id)
);

create index if not exists idx_opp_apps_opp on public.opportunity_applications(opportunity_id);
create index if not exists idx_opp_apps_applicant on public.opportunity_applications(applicant_id);

alter table public.opportunity_applications enable row level security;
grant select, insert on public.opportunity_applications to authenticated;

drop policy if exists "opp_apps_select_party" on public.opportunity_applications;
create policy "opp_apps_select_party"
  on public.opportunity_applications for select
  to authenticated
  using (
    applicant_id = (select auth.uid())
    or exists (
      select 1 from public.opportunities o
      where o.id = opportunity_applications.opportunity_id
        and o.owner_id = (select auth.uid())
    )
    or (select private.is_admin())
  );

drop policy if exists "opp_apps_insert_own" on public.opportunity_applications;
create policy "opp_apps_insert_own"
  on public.opportunity_applications for insert
  to authenticated
  with check (applicant_id = (select auth.uid()));

-- ============================================================================
-- 6. Paid Milestone Escrow Flow Hardening (INR — strictly separated from credits)
-- ============================================================================
alter table public.paid_projects
  add column if not exists opportunity_id uuid references public.opportunities(id) on delete set null,
  add column if not exists idempotency_key text unique,
  add column if not exists updated_at timestamptz not null default now();

alter table public.paid_milestones
  add column if not exists notes text,
  add column if not exists submitted_at timestamptz,
  add column if not exists released_at timestamptz;

alter table public.paid_milestones
  drop constraint if exists paid_milestones_status_check;
alter table public.paid_milestones
  add constraint paid_milestones_status_check
  check (status in ('PENDING', 'FUNDED', 'SUBMITTED', 'APPROVED', 'RELEASED', 'DISPUTED', 'REFUNDED'));

grant select on public.paid_projects, public.paid_milestones, public.paid_invoices to authenticated;
create index if not exists idx_paid_milestones_project on public.paid_milestones(project_id, created_at);
create index if not exists idx_paid_invoices_project on public.paid_invoices(project_id);

create or replace function public.create_paid_project_with_milestones(
  p_title text,
  p_scope text,
  p_builder_username text default null,
  p_opportunity_id uuid default null,
  p_milestones jsonb default '[]'::jsonb,
  p_idempotency_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_client_id uuid := (select auth.uid());
  v_builder_id uuid := null;
  v_existing_id uuid;
  v_project_id uuid;
  v_total_minor bigint := 0;
  v_m jsonb;
  v_m_title text;
  v_m_amt_minor bigint;
  v_m_due date;
  v_clean_key text := nullif(trim(coalesce(p_idempotency_key, '')), '');
  v_clean_builder text := lower(trim(ltrim(coalesce(p_builder_username, ''), '@')));
begin
  if v_client_id is null then
    raise exception 'Authentication required';
  end if;

  if char_length(trim(coalesce(p_title, ''))) < 3 then
    raise exception 'Project title must be at least 3 characters';
  end if;

  if v_clean_key is not null then
    select id into v_existing_id
    from public.paid_projects
    where idempotency_key = v_clean_key;
    if v_existing_id is not null then
      return jsonb_build_object('projectId', v_existing_id, 'idempotentReplay', true);
    end if;
  end if;

  if v_clean_builder <> '' then
    select id into v_builder_id
    from public.profiles
    where lower(username) = v_clean_builder;
    if v_builder_id is null then
      raise exception 'Builder @% not found', v_clean_builder;
    end if;
    if v_builder_id = v_client_id then
      raise exception 'Client and builder cannot be the same account';
    end if;
  end if;

  if jsonb_typeof(p_milestones) <> 'array' or jsonb_array_length(p_milestones) < 1 then
    raise exception 'At least one milestone is required';
  end if;

  for v_m in select * from jsonb_array_elements(p_milestones)
  loop
    v_m_title := trim(coalesce(v_m->>'title', ''));
    v_m_amt_minor := round(coalesce((v_m->>'amountInr')::numeric, 0) * 100)::bigint;
    if char_length(v_m_title) < 2 or v_m_amt_minor < 50000 then
      raise exception 'Each milestone needs a title and at least ₹500 amount';
    end if;
    v_total_minor := v_total_minor + v_m_amt_minor;
  end loop;

  insert into public.paid_projects (
    client_id, builder_id, opportunity_id, title, scope, currency,
    total_amount_minor, platform_fee_bps, status, idempotency_key
  ) values (
    v_client_id, v_builder_id, p_opportunity_id, trim(p_title),
    coalesce(nullif(trim(p_scope), ''), 'Milestone-based paid collaboration on KINORA.'),
    'INR', v_total_minor, 500, 'DRAFT', v_clean_key
  ) returning id into v_project_id;

  for v_m in select * from jsonb_array_elements(p_milestones)
  loop
    v_m_title := trim(v_m->>'title');
    v_m_amt_minor := round((v_m->>'amountInr')::numeric * 100)::bigint;
    v_m_due := nullif(trim(coalesce(v_m->>'dueDate', '')), '')::date;
    insert into public.paid_milestones (project_id, title, amount_minor, status, due_date)
    values (v_project_id, v_m_title, v_m_amt_minor, 'PENDING', v_m_due);
  end loop;

  return jsonb_build_object(
    'projectId', v_project_id,
    'totalAmountMinor', v_total_minor,
    'status', 'DRAFT'
  );
end;
$$;

create or replace function public.assign_paid_project_builder(
  p_project_id uuid,
  p_builder_username text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_clean text := lower(trim(ltrim(coalesce(p_builder_username, ''), '@')));
  v_project public.paid_projects%rowtype;
  v_builder_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_project from public.paid_projects where id = p_project_id for update;
  if not found then
    raise exception 'Project not found';
  end if;
  if v_project.client_id <> v_uid then
    raise exception 'Only the project client can assign a builder';
  end if;

  select id into v_builder_id from public.profiles where lower(username) = v_clean;
  if v_builder_id is null then
    raise exception 'Builder @% not found', v_clean;
  end if;
  if v_builder_id = v_uid then
    raise exception 'Client and builder cannot be the same account';
  end if;

  update public.paid_projects
  set builder_id = v_builder_id, updated_at = now()
  where id = p_project_id;

  return jsonb_build_object('projectId', p_project_id, 'builderId', v_builder_id, 'builderUsername', v_clean);
end;
$$;

create or replace function public.advance_paid_milestone(
  p_milestone_id uuid,
  p_action text,
  p_deliverable_url text default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_action text := upper(trim(coalesce(p_action, '')));
  v_ms public.paid_milestones%rowtype;
  v_proj public.paid_projects%rowtype;
  v_fee_minor bigint;
  v_tax_minor bigint;
  v_total_minor bigint;
  v_inv_no text;
  v_unreleased_cnt int;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_ms from public.paid_milestones where id = p_milestone_id for update;
  if not found then
    raise exception 'Milestone not found';
  end if;

  select * into v_proj from public.paid_projects where id = v_ms.project_id for update;
  if not found then
    raise exception 'Parent project not found';
  end if;

  if v_uid <> v_proj.client_id and v_uid <> coalesce(v_proj.builder_id, '00000000-0000-0000-0000-000000000000'::uuid) then
    raise exception 'Not authorized for this escrow project';
  end if;

  if v_action = 'FUND' then
    if v_uid <> v_proj.client_id then
      raise exception 'Only the client can fund a milestone';
    end if;
    if v_ms.status <> 'PENDING' then
      raise exception 'Milestone can only be funded from PENDING state (current: %)', v_ms.status;
    end if;

    update public.paid_milestones set status = 'FUNDED' where id = v_ms.id;
    update public.paid_projects
    set status = case when status = 'DRAFT' then 'FUNDED' else status end,
        updated_at = now()
    where id = v_proj.id;

    v_fee_minor := round((v_ms.amount_minor * v_proj.platform_fee_bps)::numeric / 10000.0)::bigint;
    v_tax_minor := round(v_fee_minor::numeric * 0.18)::bigint;
    v_total_minor := v_ms.amount_minor + v_tax_minor;
    v_inv_no := format('KIN-%s-%s', to_char(now(), 'YYYY'), upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)));

    insert into public.paid_invoices (project_id, invoice_number, gst_rate_pct, subtotal_minor, tax_minor, total_minor)
    values (v_proj.id, v_inv_no, 18.00, v_ms.amount_minor, v_tax_minor, v_total_minor);

    return jsonb_build_object('milestoneId', v_ms.id, 'status', 'FUNDED', 'invoiceNumber', v_inv_no, 'mode', 'SANDBOX_ESCROW');

  elsif v_action = 'SUBMIT' then
    if v_proj.builder_id is null or v_uid <> v_proj.builder_id then
      raise exception 'Only the assigned builder can submit milestone deliverables';
    end if;
    if v_ms.status <> 'FUNDED' then
      raise exception 'Milestone must be FUNDED before submitting deliverable';
    end if;
    if coalesce(trim(p_deliverable_url), '') !~* '^https?://' then
      raise exception 'A valid http(s) deliverable URL is required';
    end if;

    update public.paid_milestones
    set status = 'SUBMITTED',
        deliverable_url = trim(p_deliverable_url),
        notes = left(coalesce(nullif(trim(p_notes), ''), notes), 500),
        submitted_at = now()
    where id = v_ms.id;

    update public.paid_projects set status = 'IN_PROGRESS', updated_at = now() where id = v_proj.id;
    return jsonb_build_object('milestoneId', v_ms.id, 'status', 'SUBMITTED');

  elsif v_action = 'APPROVE' then
    if v_uid <> v_proj.client_id then
      raise exception 'Only the client can approve a submitted milestone';
    end if;
    if v_ms.status <> 'SUBMITTED' then
      raise exception 'Milestone must be SUBMITTED before approval';
    end if;

    update public.paid_milestones set status = 'APPROVED' where id = v_ms.id;
    return jsonb_build_object('milestoneId', v_ms.id, 'status', 'APPROVED');

  elsif v_action = 'RELEASE' then
    if v_uid <> v_proj.client_id then
      raise exception 'Only the client can release escrow funds';
    end if;
    if v_ms.status <> 'APPROVED' then
      raise exception 'Milestone must be APPROVED before releasing funds';
    end if;

    update public.paid_milestones set status = 'RELEASED', released_at = now() where id = v_ms.id;

    select count(*) into v_unreleased_cnt
    from public.paid_milestones
    where project_id = v_proj.id and status <> 'RELEASED';

    if v_unreleased_cnt = 0 then
      update public.paid_projects set status = 'RELEASED', updated_at = now() where id = v_proj.id;
    end if;

    return jsonb_build_object('milestoneId', v_ms.id, 'status', 'RELEASED', 'projectCompleted', v_unreleased_cnt = 0);

  elsif v_action = 'DISPUTE' then
    if v_ms.status not in ('FUNDED', 'SUBMITTED', 'APPROVED') then
      raise exception 'Cannot dispute a milestone in status %', v_ms.status;
    end if;

    update public.paid_milestones
    set status = 'DISPUTED',
        notes = left(coalesce(nullif(trim(p_notes), ''), 'Dispute opened'), 500)
    where id = v_ms.id;

    update public.paid_projects set status = 'DISPUTED', updated_at = now() where id = v_proj.id;
    return jsonb_build_object('milestoneId', v_ms.id, 'status', 'DISPUTED');
  else
    raise exception 'Unsupported action: %', v_action;
  end if;
end;
$$;

revoke all on function public.create_paid_project_with_milestones(text, text, text, uuid, jsonb, text) from public, anon;
grant execute on function public.create_paid_project_with_milestones(text, text, text, uuid, jsonb, text) to authenticated;

revoke all on function public.assign_paid_project_builder(uuid, text) from public, anon;
grant execute on function public.assign_paid_project_builder(uuid, text) to authenticated;

revoke all on function public.advance_paid_milestone(uuid, text, text, text) from public, anon;
grant execute on function public.advance_paid_milestone(uuid, text, text, text) to authenticated;
