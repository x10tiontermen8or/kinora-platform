-- Automatically add mission creator to mission_members, add public mission task reads,
-- and provide safe authenticated RPCs for accepting exchanges & mutual completion.

create or replace function private.handle_new_mission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.mission_members (mission_id, user_id, role, status)
  values (new.id, new.creator_id, 'CREATOR', 'ACTIVE')
  on conflict (mission_id, user_id) do nothing;
  return new;
end;
$$;
revoke execute on function private.handle_new_mission() from public, anon, authenticated;

drop trigger if exists on_mission_created on public.missions;
create trigger on_mission_created
  after insert on public.missions
  for each row execute function private.handle_new_mission();

drop policy if exists mission_members_insert_self on public.mission_members;
create policy mission_members_insert_self on public.mission_members
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and role = 'CONTRIBUTOR'
    and exists (
      select 1 from public.missions m
      where m.id = mission_id and m.visibility = 'PUBLIC' and m.status = 'OPEN'
    )
  );

drop policy if exists mission_tasks_select on public.mission_tasks;
create policy mission_tasks_select on public.mission_tasks
  for select to anon, authenticated
  using (
    (select private.is_mission_member(mission_id))
    or exists (
      select 1 from public.missions m
      where m.id = mission_id and m.visibility = 'PUBLIC'
    )
  );

create or replace function public.accept_exchange_request(p_request_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_req public.exchange_requests%rowtype;
  v_exchange_id uuid;
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_req from public.exchange_requests where id = p_request_id for update;
  if not found then
    raise exception 'Exchange request not found';
  end if;
  if v_req.receiver_id <> v_uid then
    raise exception 'Only the receiver can accept this request';
  end if;
  if v_req.status <> 'PENDING' then
    raise exception 'Exchange request is no longer pending';
  end if;

  update public.exchange_requests set status = 'ACCEPTED', updated_at = now() where id = p_request_id;

  insert into public.exchanges (request_id, exchange_type, status, title, agreed_credits)
  values (v_req.id, v_req.exchange_type, 'ACTIVE', left(v_req.description, 80), v_req.proposed_credits)
  returning id into v_exchange_id;

  insert into public.exchange_participants (exchange_id, user_id, role, accepted_at)
  values
    (v_exchange_id, v_req.sender_id, 'REQUESTER', now()),
    (v_exchange_id, v_req.receiver_id, 'PROVIDER', now());

  return v_exchange_id;
end;
$$;
revoke execute on function public.accept_exchange_request(uuid) from public, anon;
grant execute on function public.accept_exchange_request(uuid) to authenticated;

create or replace function public.confirm_exchange_completion(p_exchange_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ex public.exchanges%rowtype;
  v_pending_count int;
  v_sender uuid;
  v_receiver uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  update public.exchange_participants
  set completion_confirmed_at = coalesce(completion_confirmed_at, now())
  where exchange_id = p_exchange_id and user_id = v_uid;

  if not found then
    raise exception 'You are not a participant in this exchange';
  end if;

  select count(*) into v_pending_count
  from public.exchange_participants
  where exchange_id = p_exchange_id and completion_confirmed_at is null;

  if v_pending_count = 0 then
    select * into v_ex from public.exchanges where id = p_exchange_id for update;
    if v_ex.status <> 'COMPLETED' then
      update public.exchanges set status = 'COMPLETED', completed_at = now(), updated_at = now() where id = p_exchange_id;

      if v_ex.exchange_type = 'CREDIT' and coalesce(v_ex.agreed_credits, 0) > 0 then
        select user_id into v_sender from public.exchange_participants where exchange_id = p_exchange_id and role = 'REQUESTER' limit 1;
        select user_id into v_receiver from public.exchange_participants where exchange_id = p_exchange_id and role = 'PROVIDER' limit 1;
        if v_sender is not null and v_receiver is not null then
          perform private.transfer_credits(
            v_sender, v_receiver, v_ex.agreed_credits,
            'ex_complete_' || p_exchange_id::text, p_exchange_id,
            'Completed exchange: ' || v_ex.title
          );
        end if;
      end if;
    end if;
    return 'COMPLETED';
  end if;

  return 'PARTIAL';
end;
$$;
revoke execute on function public.confirm_exchange_completion(uuid) from public, anon;
grant execute on function public.confirm_exchange_completion(uuid) to authenticated;
