-- KINORA: FAANG Foundation RPCs (matching live migrations faang_foundation_rpcs + grant_is_admin_and_reconcile_guard)
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

create or replace function public.admin_set_feature_flag(p_key text, p_enabled boolean, p_rollout_pct int default 100)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null or not (select private.is_admin()) then raise exception 'Admin privileges required'; end if;
  if p_rollout_pct < 0 or p_rollout_pct > 100 then raise exception 'rollout_pct must be 0..100'; end if;
  update public.feature_flags set enabled = p_enabled, rollout_pct = p_rollout_pct, updated_at = now() where key = p_key;
  if not found then raise exception 'Flag % not found', p_key; end if;
  insert into public.audit_logs (actor_id, action, entity_type, metadata)
  values (v_uid, 'FLAG_UPDATED', 'feature_flags', jsonb_build_object('key', p_key, 'enabled', p_enabled, 'rollout_pct', p_rollout_pct));
  return jsonb_build_object('key', p_key, 'enabled', p_enabled, 'rolloutPct', p_rollout_pct);
end;
$$;

create or replace function public.reconcile_credit_ledger()
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_uid uuid := (select auth.uid());
  v_jwt_role text := coalesce(current_setting('request.jwt.claim.role', true), '');
  v_wallets int := 0; v_mismatches int := 0; v_negatives int := 0; v_unbalanced int := 0;
  v_details jsonb := '[]'::jsonb; v_status text; v_run_id uuid;
begin
  if not (v_jwt_role = 'service_role' or (select private.is_admin()) or (v_uid is null and v_jwt_role = '' and session_user = 'postgres')) then
    raise exception 'Admin or service_role privileges required';
  end if;
  select count(*) into v_wallets from public.wallets;
  select count(*) into v_negatives from public.wallets where balance < 0;
  with sums as (
    select w.user_id, w.balance as cached, coalesce(sum(ct.amount), 0) as computed
    from public.wallets w left join public.credit_transactions ct on ct.user_id = w.user_id
    group by w.user_id, w.balance
  )
  select count(*), coalesce(jsonb_agg(jsonb_build_object('userId', user_id, 'cached', cached, 'computed', computed)), '[]'::jsonb)
  into v_mismatches, v_details from sums where cached <> computed;
  with grp as (
    select tx_group_id, sum(amount) as net from public.credit_transactions
    where entry_type in ('EXCHANGE_SPEND', 'EXCHANGE_EARN') group by tx_group_id having sum(amount) <> 0
  )
  select count(*) into v_unbalanced from grp;
  v_status := case when (v_mismatches + v_negatives + v_unbalanced) = 0 then 'OK' else 'DRIFT_DETECTED' end;
  insert into public.reconciliation_runs (wallets_checked, mismatches_found, negative_balances, unbalanced_groups, status, details)
  values (v_wallets, v_mismatches, v_negatives, v_unbalanced, v_status, v_details) returning id into v_run_id;
  return jsonb_build_object('runId', v_run_id, 'status', v_status, 'walletsChecked', v_wallets, 'mismatchesFound', v_mismatches, 'negativeBalances', v_negatives, 'unbalancedGroups', v_unbalanced);
end;
$$;

create or replace function public.run_anti_sybil_scan()
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_uid uuid := (select auth.uid());
  v_jwt_role text := coalesce(current_setting('request.jwt.claim.role', true), '');
  v_repeat_flags int := 0; v_reversal_flags int := 0;
begin
  if not (v_jwt_role = 'service_role' or (select private.is_admin()) or (v_uid is null and v_jwt_role = '' and session_user = 'postgres')) then
    raise exception 'Admin or service_role privileges required';
  end if;
  v_repeat_flags := private.detect_repeat_pair_farming(4);
  insert into public.fraud_flags (flag_type, severity, subject_user_ids, details, status)
  select 'RAPID_REVERSAL', 'MEDIUM', array[a.user_id, a.counterparty_id],
    format('Detected mutual back-and-forth credit transfers within 24h (%s pairs)', count(*)), 'OPEN'
  from public.credit_transactions a
  join public.credit_transactions b on a.user_id = b.counterparty_id and a.counterparty_id = b.user_id
    and a.amount < 0 and b.amount < 0 and abs(extract(epoch from (a.created_at - b.created_at))) < 86400
  where a.created_at > now() - interval '7 days' and a.user_id < b.user_id
  group by a.user_id, a.counterparty_id having count(*) >= 3
  and not exists (select 1 from public.fraud_flags ff where ff.flag_type = 'RAPID_REVERSAL' and ff.status = 'OPEN' and ff.subject_user_ids @> array[a.user_id, a.counterparty_id]);
  get diagnostics v_reversal_flags = row_count;
  return jsonb_build_object('repeatPairFlags', v_repeat_flags, 'rapidReversalFlags', v_reversal_flags);
end;
$$;

create or replace function public.search_opportunities(
  p_query text default null, p_kind text default null, p_cursor timestamptz default null, p_limit int default 12
)
returns table (
  id uuid, owner_id uuid, title text, org text, kind text,
  budget_inr bigint, budget_label text, location text, min_swaps smallint,
  skills text[], summary text, created_at timestamptz
)
language sql stable security invoker set search_path = public, pg_temp as $$
  select o.id, o.owner_id, o.title, o.org, o.kind,
         o.budget_inr, o.budget_label, o.location, o.min_swaps,
         o.skills, o.summary, o.created_at
  from public.opportunities o
  where o.status = 'OPEN'
    and (p_kind is null or p_kind = '' or upper(p_kind) = 'ALL' or o.kind = upper(p_kind))
    and (p_cursor is null or o.created_at < p_cursor)
    and (
      p_query is null or trim(p_query) = ''
      or o.search_vec @@ plainto_tsquery('english', trim(p_query))
      or o.title ilike '%' || trim(p_query) || '%'
    )
  order by o.created_at desc
  limit least(greatest(coalesce(p_limit, 12), 1), 50);
$$;

create or replace function public.get_ecosystem_stats()
returns jsonb language sql stable security invoker set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'skills', (select count(*) from public.skills),
    'chapters', (select count(*) from public.chapters),
    'bounties', (select count(*) from public.bounties where status = 'OPEN'),
    'workspaces', (select count(*) from public.workspaces),
    'opportunities', (select count(*) from public.opportunities where status = 'OPEN'),
    'verifiedProofs', (select count(*) from public.proof_verifications)
  );
$$;

create or replace function public.export_my_data()
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  return jsonb_build_object(
    'exportedAt', now(),
    'compliance', 'India DPDP Act 2023 User Data Export',
    'profile', (select to_jsonb(p) from public.profiles p where p.id = v_uid),
    'wallet', (select to_jsonb(w) from public.wallets w where w.user_id = v_uid),
    'creditTransactions', coalesce((select jsonb_agg(to_jsonb(ct) order by ct.created_at desc) from public.credit_transactions ct where ct.user_id = v_uid), '[]'::jsonb),
    'skills', coalesce((select jsonb_agg(to_jsonb(us)) from public.user_skills us where us.user_id = v_uid), '[]'::jsonb),
    'opportunities', coalesce((select jsonb_agg(to_jsonb(o)) from public.opportunities o where o.owner_id = v_uid), '[]'::jsonb),
    'opportunityApplications', coalesce((select jsonb_agg(to_jsonb(oa)) from public.opportunity_applications oa where oa.applicant_id = v_uid), '[]'::jsonb),
    'bountyRegistrations', coalesce((select jsonb_agg(to_jsonb(br)) from public.bounty_registrations br where br.leader_id = v_uid), '[]'::jsonb),
    'workspaceRequests', coalesce((select jsonb_agg(to_jsonb(wr)) from public.workspace_requests wr where wr.requester_id = v_uid), '[]'::jsonb),
    'referrals', coalesce((select jsonb_agg(to_jsonb(r)) from public.referrals r where r.inviter_id = v_uid or r.invitee_id = v_uid), '[]'::jsonb),
    'proofVerifications', coalesce((select jsonb_agg(to_jsonb(pv)) from public.proof_verifications pv where pv.user_id = v_uid), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.admin_set_feature_flag(text, boolean, int) from public, anon;
grant execute on function public.admin_set_feature_flag(text, boolean, int) to authenticated;
revoke all on function public.reconcile_credit_ledger() from public, anon;
grant execute on function public.reconcile_credit_ledger() to authenticated, service_role;
revoke all on function public.run_anti_sybil_scan() from public, anon;
grant execute on function public.run_anti_sybil_scan() to authenticated, service_role;
grant execute on function public.search_opportunities(text, text, timestamptz, int) to anon, authenticated;
grant execute on function public.get_ecosystem_stats() to anon, authenticated;
revoke all on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
