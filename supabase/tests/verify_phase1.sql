-- Phase 1 Safe Transactional Verification Script
-- Tests happy path (70/130 settlement), double-confirm idempotency, negative balance prevention,
-- dispute escrow freeze, and anon read access on public missions (no 42501 error).
-- Always rolls back cleanly via TEST_ROLLBACK_OK.

do $$
declare
  v_u1 uuid := '11111111-1111-4111-8111-111111111199';
  v_u2 uuid := '22222222-2222-4222-8222-222222222299';
  v_req uuid;
  v_ex uuid;
  v_ex_dispute uuid;
  v_req_dispute uuid;
  v_b1 bigint;
  v_b2 bigint;
  v_status text;
  v_neg_blocked boolean := false;
  v_dispute_blocked boolean := false;
  v_mission_count int;
begin
  -- 1. Public missions query under anon role (verifies is_mission_member 42501 fix)
  perform set_config('role', 'anon', true);
  select count(*) into v_mission_count from public.missions where visibility = 'PUBLIC';
  perform set_config('role', 'postgres', true);

  -- 2. Create 2 test auth users -> auto-profile + 100cr wallet + GRANT row
  insert into auth.users (id, email, raw_user_meta_data, aud, role)
  values
    (v_u1, 'p1_alice@kinora.dev', '{"full_name":"Phase1 Alice"}'::jsonb, 'authenticated', 'authenticated'),
    (v_u2, 'p1_bob@kinora.dev', '{"full_name":"Phase1 Bob"}'::jsonb, 'authenticated', 'authenticated');

  -- 3. Happy path + double-confirm idempotency (70 / 130 settlement)
  insert into public.exchange_requests (sender_id, receiver_id, exchange_type, description, proposed_credits)
  values (v_u1, v_u2, 'CREDIT', 'Phase 1 credit swap test', 30)
  returning id into v_req;

  perform set_config('request.jwt.claims', json_build_object('sub', v_u2::text, 'role', 'authenticated')::text, true);
  v_ex := public.accept_exchange_request(v_req, 'idem_p1_accept_1');

  v_status := public.confirm_exchange_completion(v_ex, 'idem_p1_conf_1');
  if v_status <> 'PARTIAL' then raise exception 'Expected PARTIAL, got %', v_status; end if;

  perform set_config('request.jwt.claims', json_build_object('sub', v_u1::text, 'role', 'authenticated')::text, true);
  v_status := public.confirm_exchange_completion(v_ex, 'idem_p1_conf_2');
  if v_status <> 'COMPLETED' then raise exception 'Expected COMPLETED, got %', v_status; end if;

  -- Double-confirm must be idempotent and NOT double-charge
  v_status := public.confirm_exchange_completion(v_ex, 'idem_p1_conf_2_retry');
  if v_status <> 'COMPLETED' then raise exception 'Expected idempotent COMPLETED, got %', v_status; end if;

  select balance into v_b1 from public.wallets where user_id = v_u1;
  select balance into v_b2 from public.wallets where user_id = v_u2;
  if v_b1 <> 70 or v_b2 <> 130 then
    raise exception 'FAIL: Expected 70/130, got %/%', v_b1, v_b2;
  end if;

  -- 4. Negative-balance prevention
  begin
    perform private.transfer_credits(v_u1, v_u2, 500, 'idem_p1_overdraft', null, 'Should fail');
  exception when others then
    v_neg_blocked := true;
  end;
  if not v_neg_blocked then raise exception 'FAIL: Overdraft was not blocked'; end if;

  -- 5. Dispute escrow freeze blocks completion
  insert into public.exchange_requests (sender_id, receiver_id, exchange_type, description, proposed_credits)
  values (v_u1, v_u2, 'CREDIT', 'Phase 1 dispute test', 20)
  returning id into v_req_dispute;

  perform set_config('request.jwt.claims', json_build_object('sub', v_u2::text, 'role', 'authenticated')::text, true);
  v_ex_dispute := public.accept_exchange_request(v_req_dispute, 'idem_p1_dispute_accept');
  v_status := public.dispute_exchange(v_ex_dispute, 'Session did not happen', 'idem_p1_dispute');
  if v_status <> 'DISPUTED' then raise exception 'Expected DISPUTED, got %', v_status; end if;

  begin
    perform public.confirm_exchange_completion(v_ex_dispute, 'idem_p1_after_dispute');
  exception when others then
    v_dispute_blocked := true;
  end;
  if not v_dispute_blocked then raise exception 'FAIL: Completion allowed during DISPUTED state'; end if;

  raise exception 'TEST_ROLLBACK_OK';
end;
$$;
