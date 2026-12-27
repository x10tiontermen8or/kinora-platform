-- Conversation RPC, notification trigger on exchange requests, and Realtime publication
create or replace function public.get_or_create_direct_conversation(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_conv_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if v_uid = p_other_user_id then
    raise exception 'Cannot start a conversation with yourself';
  end if;

  select cm1.conversation_id into v_conv_id
  from public.conversation_members cm1
  join public.conversation_members cm2 on cm1.conversation_id = cm2.conversation_id
  join public.conversations c on c.id = cm1.conversation_id
  where c.conversation_type = 'DIRECT'
    and cm1.user_id = v_uid
    and cm2.user_id = p_other_user_id
  limit 1;

  if v_conv_id is not null then
    return v_conv_id;
  end if;

  insert into public.conversations (conversation_type)
  values ('DIRECT')
  returning id into v_conv_id;

  insert into public.conversation_members (conversation_id, user_id)
  values (v_conv_id, v_uid), (v_conv_id, p_other_user_id);

  return v_conv_id;
end;
$$;
revoke execute on function public.get_or_create_direct_conversation(uuid) from public, anon;
grant execute on function public.get_or_create_direct_conversation(uuid) to authenticated;

create or replace function private.notify_on_exchange_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, notification_type, title, body, payload)
  values (
    new.receiver_id,
    'EXCHANGE_REQUEST',
    'New ' || lower(new.exchange_type::text) || ' exchange request',
    left(new.description, 120),
    jsonb_build_object('request_id', new.id, 'sender_id', new.sender_id)
  );
  return new;
end;
$$;
revoke execute on function private.notify_on_exchange_request() from public, anon, authenticated;

drop trigger if exists on_exchange_request_notify on public.exchange_requests;
create trigger on_exchange_request_notify
  after insert on public.exchange_requests
  for each row execute function private.notify_on_exchange_request();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;
