-- KINORA: Owner Applicants -> Escrow Conversion, Admin Ops Console RPCs, Referral Payouts & Escrow Notifications
-- Strictly additive & idempotent. All privileged RPCs pin search_path = public, pg_temp and check auth.uid() / private.is_admin().

-- ============================================================================
-- 1. Admin audit_logs read policy (idempotent)
-- ============================================================================
alter table public.audit_logs enable row level security;
grant select on public.audit_logs to authenticated;
drop policy if exists "audit_logs_admin_select" on public.audit_logs;
create policy "audit_logs_admin_select"
  on public.audit_logs for select
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 2. Enhance advance_paid_milestone to emit real-time notifications
-- ============================================================================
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
  v_notify_target uuid;
  v_notify_title text;
  v_notify_body text;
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
    set status = case when status = 'DRAFT' then 'FUNDED' else status end, updated_at = now()
    where id = v_proj.id;

    v_fee_minor := round((v_ms.amount_minor * v_proj.platform_fee_bps)::numeric / 10000.0)::bigint;
    v_tax_minor := round(v_fee_minor::numeric * 0.18)::bigint;
    v_total_minor := v_ms.amount_minor + v_tax_minor;
    v_inv_no := format('KIN-%s-%s', to_char(now(), 'YYYY'), upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)));

    insert into public.paid_invoices (project_id, invoice_number, gst_rate_pct, subtotal_minor, tax_minor, total_minor)
    values (v_proj.id, v_inv_no, 18.00, v_ms.amount_minor, v_tax_minor, v_total_minor);

    v_notify_target := v_proj.builder_id;
    v_notify_title := format('Milestone funded: %s', v_ms.title);
    v_notify_body := format('Escrow locked for "%s" (Invoice %s).', v_proj.title, v_inv_no);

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

    v_notify_target := v_proj.client_id;
    v_notify_title := format('Deliverable submitted: %s', v_ms.title);
    v_notify_body := format('Review the submitted work for "%s".', v_proj.title);

  elsif v_action = 'APPROVE' then
    if v_uid <> v_proj.client_id then
      raise exception 'Only the client can approve a submitted milestone';
    end if;
    if v_ms.status <> 'SUBMITTED' then
      raise exception 'Milestone must be SUBMITTED before approval';
    end if;

    update public.paid_milestones set status = 'APPROVED' where id = v_ms.id;
    v_notify_target := v_proj.builder_id;
    v_notify_title := format('Milestone approved: %s', v_ms.title);
    v_notify_body := format('Client approved your work on "%s".', v_proj.title);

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

    v_notify_target := v_proj.builder_id;
    v_notify_title := format('Escrow released: %s', v_ms.title);
    v_notify_body := format('Funds marked released for "%s".', v_proj.title);

  elsif v_action = 'DISPUTE' then
    if v_ms.status not in ('FUNDED', 'SUBMITTED', 'APPROVED') then
      raise exception 'Cannot dispute a milestone in status %', v_ms.status;
    end if;

    update public.paid_milestones
    set status = 'DISPUTED',
        notes = left(coalesce(nullif(trim(p_notes), ''), 'Dispute opened'), 500)
    where id = v_ms.id;
    update public.paid_projects set status = 'DISPUTED', updated_at = now() where id = v_proj.id;

    v_notify_target := case when v_uid = v_proj.client_id then v_proj.builder_id else v_proj.client_id end;
    v_notify_title := format('Escrow disputed: %s', v_ms.title);
    v_notify_body := format('Dispute opened on "%s" — frozen for admin review.', v_proj.title);
  else
    raise exception 'Unsupported action: %', v_action;
  end if;

  if v_notify_target is not null then
    insert into public.notifications (user_id, notification_type, title, body, payload)
    values (
      v_notify_target,
      'ESCROW_UPDATE',
      v_notify_title,
      v_notify_body,
      jsonb_build_object('href', '/opportunities', 'projectId', v_proj.id, 'milestoneId', v_ms.id)
    );
  end if;

  if v_action = 'FUND' then
    return jsonb_build_object('milestoneId', v_ms.id, 'status', 'FUNDED', 'invoiceNumber', v_inv_no, 'mode', 'SANDBOX_ESCROW');
  elsif v_action = 'RELEASE' then
    return jsonb_build_object('milestoneId', v_ms.id, 'status', 'RELEASED', 'projectCompleted', v_unreleased_cnt = 0);
  else
    return jsonb_build_object('milestoneId', v_ms.id, 'status', case v_action when 'SUBMIT' then 'SUBMITTED' when 'APPROVE' then 'APPROVED' else 'DISPUTED' end);
  end if;
end;
$$;

-- ============================================================================
-- 3. Opportunity Owner: Review Applications & 1-Click Convert to Escrow
-- ============================================================================
create or replace function public.update_opportunity_application_status(
  p_application_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_status text := upper(trim(coalesce(p_status, '')));
  v_app public.opportunity_applications%rowtype;
  v_opp public.opportunities%rowtype;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if v_status not in ('SHORTLISTED', 'ACCEPTED', 'DECLINED') then
    raise exception 'Invalid status: %', v_status;
  end if;

  select * into v_app from public.opportunity_applications where id = p_application_id for update;
  if not found then raise exception 'Application not found'; end if;

  select * into v_opp from public.opportunities where id = v_app.opportunity_id;
  if v_opp.owner_id is null or v_opp.owner_id <> v_uid then
    raise exception 'Only the listing owner can update applications';
  end if;

  update public.opportunity_applications set status = v_status where id = v_app.id;

  insert into public.notifications (user_id, notification_type, title, body, payload)
  values (
    v_app.applicant_id,
    'OPPORTUNITY_UPDATE',
    format('Application %s', lower(v_status)),
    format('Your application for "%s" is now %s.', v_opp.title, v_status),
    jsonb_build_object('href', '/opportunities', 'opportunityId', v_opp.id)
  );

  return jsonb_build_object('applicationId', v_app.id, 'status', v_status);
end;
$$;

create or replace function public.convert_application_to_escrow(
  p_application_id uuid,
  p_idempotency_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_app public.opportunity_applications%rowtype;
  v_opp public.opportunities%rowtype;
  v_existing_id uuid;
  v_project_id uuid;
  v_total_minor bigint;
  v_first_half bigint;
  v_second_half bigint;
  v_key text := coalesce(nullif(trim(coalesce(p_idempotency_key, '')), ''), 'app-escrow-' || p_application_id::text);
begin
  if v_uid is null then raise exception 'Authentication required'; end if;

  select id into v_existing_id from public.paid_projects where idempotency_key = v_key;
  if v_existing_id is not null then
    return jsonb_build_object('projectId', v_existing_id, 'idempotentReplay', true);
  end if;

  select * into v_app from public.opportunity_applications where id = p_application_id for update;
  if not found then raise exception 'Application not found'; end if;

  select * into v_opp from public.opportunities where id = v_app.opportunity_id;
  if v_opp.owner_id is null or v_opp.owner_id <> v_uid then
    raise exception 'Only the listing owner can convert applications to escrow';
  end if;

  if v_app.applicant_id = v_uid then
    raise exception 'Cannot create escrow contract with yourself';
  end if;

  v_total_minor := greatest(v_opp.budget_inr, 500) * 100;
  v_first_half := (v_total_minor / 2);
  v_second_half := v_total_minor - v_first_half;

  insert into public.paid_projects (
    client_id, builder_id, opportunity_id, title, scope, currency,
    total_amount_minor, platform_fee_bps, status, idempotency_key
  ) values (
    v_uid, v_app.applicant_id, v_opp.id, v_opp.title, v_opp.summary, 'INR',
    v_total_minor, 500, 'DRAFT', v_key
  ) returning id into v_project_id;

  insert into public.paid_milestones (project_id, title, amount_minor, status) values
    (v_project_id, 'Kickoff & Prototype', v_first_half, 'PENDING'),
    (v_project_id, 'Final Delivery', v_second_half, 'PENDING');

  update public.opportunity_applications set status = 'ACCEPTED' where id = v_app.id;

  insert into public.notifications (user_id, notification_type, title, body, payload)
  values (
    v_app.applicant_id,
    'ESCROW_UPDATE',
    'Converted to Paid Escrow!',
    format('Your application for "%s" is now a milestone escrow project.', v_opp.title),
    jsonb_build_object('href', '/opportunities', 'projectId', v_project_id)
  );

  return jsonb_build_object('projectId', v_project_id, 'status', 'DRAFT');
end;
$$;

revoke all on function public.update_opportunity_application_status(uuid, text) from public, anon;
grant execute on function public.update_opportunity_application_status(uuid, text) to authenticated;

revoke all on function public.convert_application_to_escrow(uuid, text) from public, anon;
grant execute on function public.convert_application_to_escrow(uuid, text) to authenticated;

-- ============================================================================
-- 4. Admin Ops Console RPCs (Workspaces, Fraud Flags, Disputed Escrows)
-- ============================================================================
create or replace function public.admin_decide_workspace_request(
  p_request_id uuid,
  p_decision text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_decision text := upper(trim(coalesce(p_decision, '')));
  v_req public.workspace_requests%rowtype;
  v_ws_id uuid;
  v_slug text;
begin
  if v_uid is null or not (select private.is_admin()) then
    raise exception 'Admin privileges required';
  end if;
  if v_decision not in ('APPROVED', 'REJECTED') then
    raise exception 'Decision must be APPROVED or REJECTED';
  end if;

  select * into v_req from public.workspace_requests where id = p_request_id for update;
  if not found then raise exception 'Workspace request not found'; end if;

  update public.workspace_requests set status = v_decision where id = v_req.id;

  if v_decision = 'APPROVED' and v_req.request_type = 'CREATE_NEW' and v_req.requested_name is not null then
    v_slug := trim(both '-' from regexp_replace(lower(v_req.requested_name), '[^a-z0-9]+', '-', 'g'));
    if v_slug = '' then v_slug := 'workspace'; end if;
    if exists (select 1 from public.workspaces where slug = v_slug) then
      v_slug := v_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 5);
    end if;

    insert into public.workspaces (slug, name, kind, owner_id, is_private)
    values (v_slug, v_req.requested_name, v_req.kind, v_req.requester_id, false)
    returning id into v_ws_id;
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_uid, 'WORKSPACE_' || v_decision, 'workspace_requests', v_req.id, jsonb_build_object('workspaceId', v_ws_id));

  insert into public.notifications (user_id, notification_type, title, body, payload)
  values (
    v_req.requester_id,
    'WORKSPACE_UPDATE',
    format('Workspace request %s', lower(v_decision)),
    format('Your request for "%s" was %s.', coalesce(v_req.requested_name, 'workspace'), lower(v_decision)),
    jsonb_build_object('href', '/workspaces')
  );

  return jsonb_build_object('requestId', v_req.id, 'status', v_decision, 'workspaceId', v_ws_id);
end;
$$;

create or replace function public.admin_resolve_fraud_flag(
  p_flag_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_status text := upper(trim(coalesce(p_status, '')));
begin
  if v_uid is null or not (select private.is_admin()) then
    raise exception 'Admin privileges required';
  end if;
  if v_status not in ('REVIEWED', 'DISMISSED', 'ACTIONED') then
    raise exception 'Invalid status: %', v_status;
  end if;

  update public.fraud_flags set status = v_status where id = p_flag_id;
  if not found then raise exception 'Fraud flag not found'; end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_uid, 'FRAUD_FLAG_' || v_status, 'fraud_flags', p_flag_id, '{}'::jsonb);

  return jsonb_build_object('flagId', p_flag_id, 'status', v_status);
end;
$$;

create or replace function public.admin_resolve_paid_milestone(
  p_milestone_id uuid,
  p_resolution text,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_res text := upper(trim(coalesce(p_resolution, '')));
  v_ms public.paid_milestones%rowtype;
  v_proj public.paid_projects%rowtype;
  v_new_status text;
  v_unreleased int;
begin
  if v_uid is null or not (select private.is_admin()) then
    raise exception 'Admin privileges required';
  end if;
  if v_res not in ('RELEASE', 'REFUND') then
    raise exception 'Resolution must be RELEASE or REFUND';
  end if;

  select * into v_ms from public.paid_milestones where id = p_milestone_id for update;
  if not found then raise exception 'Milestone not found'; end if;
  if v_ms.status <> 'DISPUTED' then
    raise exception 'Only DISPUTED milestones can be resolved by admin';
  end if;

  select * into v_proj from public.paid_projects where id = v_ms.project_id for update;
  v_new_status := case when v_res = 'RELEASE' then 'RELEASED' else 'REFUNDED' end;

  update public.paid_milestones
  set status = v_new_status,
      released_at = case when v_res = 'RELEASE' then now() else released_at end,
      notes = left(coalesce(nullif(trim(p_notes), ''), 'Resolved by admin'), 500)
  where id = v_ms.id;

  select count(*) into v_unreleased
  from public.paid_milestones
  where project_id = v_proj.id and status not in ('RELEASED', 'REFUNDED');

  if v_unreleased = 0 then
    update public.paid_projects
    set status = case when v_res = 'RELEASE' then 'RELEASED' else 'CANCELLED' end,
        updated_at = now()
    where id = v_proj.id;
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_uid, 'ESCROW_' || v_new_status, 'paid_milestones', v_ms.id, jsonb_build_object('projectId', v_proj.id, 'notes', p_notes));

  insert into public.notifications (user_id, notification_type, title, body, payload)
  values (
    v_proj.client_id,
    'ESCROW_UPDATE',
    format('Dispute resolved: %s', v_new_status),
    format('Admin resolved "%s" as %s.', v_ms.title, v_new_status),
    jsonb_build_object('href', '/opportunities', 'projectId', v_proj.id)
  );
  if v_proj.builder_id is not null then
    insert into public.notifications (user_id, notification_type, title, body, payload)
    values (
      v_proj.builder_id,
      'ESCROW_UPDATE',
      format('Dispute resolved: %s', v_new_status),
      format('Admin resolved "%s" as %s.', v_ms.title, v_new_status),
      jsonb_build_object('href', '/opportunities', 'projectId', v_proj.id)
    );
  end if;

  return jsonb_build_object('milestoneId', v_ms.id, 'status', v_new_status);
end;
$$;

revoke all on function public.admin_decide_workspace_request(uuid, text) from public, anon;
grant execute on function public.admin_decide_workspace_request(uuid, text) to authenticated;

revoke all on function public.admin_resolve_fraud_flag(uuid, text) from public, anon;
grant execute on function public.admin_resolve_fraud_flag(uuid, text) to authenticated;

revoke all on function public.admin_resolve_paid_milestone(uuid, text, text) from public, anon;
grant execute on function public.admin_resolve_paid_milestone(uuid, text, text) to authenticated;

-- ============================================================================
-- 5. Referral Code Generation & Verified +25 cr Reward Payout RPC
-- ============================================================================
create or replace function public.get_or_create_my_referral_code()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_code text;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;

  select referral_code into v_code
  from public.referrals
  where inviter_id = v_uid and invitee_id is null
  order by created_at asc
  limit 1;

  if v_code is not null then
    return v_code;
  end if;

  v_code := 'KIN-' || upper(substr(replace(v_uid::text, '-', ''), 1, 6));
  insert into public.referrals (inviter_id, referral_code, reward_granted)
  values (v_uid, v_code, false)
  on conflict (referral_code) do nothing;

  select referral_code into v_code
  from public.referrals
  where inviter_id = v_uid
  order by created_at asc
  limit 1;

  return v_code;
end;
$$;

create or replace function public.claim_referral_bonus(p_referral_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_code text := upper(trim(coalesce(p_referral_code, '')));
  v_ref public.referrals%rowtype;
  v_completed_swaps int;
  v_group_inviter uuid := gen_random_uuid();
  v_group_invitee uuid := gen_random_uuid();
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if v_code = '' then raise exception 'Referral code required'; end if;

  select * into v_ref from public.referrals where upper(referral_code) = v_code for update;
  if not found then
    raise exception 'Referral code % not found', v_code;
  end if;
  if v_ref.inviter_id = v_uid then
    raise exception 'Cannot claim your own referral code';
  end if;
  if v_ref.reward_granted then
    return jsonb_build_object('referralCode', v_code, 'alreadyGranted', true);
  end if;

  select count(*) into v_completed_swaps
  from public.exchange_participants ep
  join public.exchanges e on e.id = ep.exchange_id
  where ep.user_id = v_uid and e.status = 'COMPLETED';

  if v_completed_swaps < 1 then
    raise exception 'Complete at least 1 verified exchange to unlock your +25 cr referral bonus';
  end if;

  update public.referrals
  set invitee_id = v_uid, reward_granted = true
  where id = v_ref.id;

  -- Immutable paired GRANT ledger entries (system mint, strictly non-cash)
  insert into public.credit_transactions (
    tx_group_id, user_id, counterparty_id, amount, entry_type, reference_id, description, idempotency_key
  ) values
    (v_group_inviter, v_ref.inviter_id, v_uid, 25, 'GRANT', v_ref.id, 'Referral bonus (+25 cr): friend completed first swap', 'ref:' || v_ref.id::text || ':inviter'),
    (v_group_invitee, v_uid, v_ref.inviter_id, 25, 'GRANT', v_ref.id, 'Referral welcome bonus (+25 cr): first verified swap', 'ref:' || v_ref.id::text || ':invitee');

  update public.wallets set balance = balance + 25, updated_at = now() where user_id in (v_ref.inviter_id, v_uid);

  insert into public.notifications (user_id, notification_type, title, body, payload) values
    (v_ref.inviter_id, 'CREDIT_RECEIVED', '+25 cr referral bonus unlocked!', 'Your invited friend completed their first verified swap.', jsonb_build_object('href', '/wallet')),
    (v_uid, 'CREDIT_RECEIVED', '+25 cr referral bonus unlocked!', 'Thanks for completing your first verified swap.', jsonb_build_object('href', '/wallet'));

  return jsonb_build_object('referralCode', v_code, 'bonusCredits', 25, 'rewardGranted', true);
end;
$$;

revoke all on function public.get_or_create_my_referral_code() from public, anon;
grant execute on function public.get_or_create_my_referral_code() to authenticated;

revoke all on function public.claim_referral_bonus(text) from public, anon;
grant execute on function public.claim_referral_bonus(text) to authenticated;

-- Also add read policy so admins can view workspace_requests/paid_milestones for moderation
drop policy if exists "paid_milestones_admin_read" on public.paid_milestones;
create policy "paid_milestones_admin_read"
  on public.paid_milestones for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "paid_projects_admin_read" on public.paid_projects;
create policy "paid_projects_admin_read"
  on public.paid_projects for select
  to authenticated
  using ((select private.is_admin()));
