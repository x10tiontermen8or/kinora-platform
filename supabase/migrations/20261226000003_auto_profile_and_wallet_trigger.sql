-- Auto-create profile, wallet, and immutable +100 starter credit grant on signup
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_raw_name text;
  v_base_username text;
  v_username text;
  v_group_id uuid := gen_random_uuid();
begin
  v_raw_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1), 'Member');
  v_base_username := regexp_replace(lower(split_part(coalesce(new.email, 'member'), '@', 1)), '[^a-z0-9_]', '', 'g');
  if length(v_base_username) < 3 then
    v_base_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  v_username := left(v_base_username, 17) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);

  insert into public.profiles (id, username, full_name)
  values (new.id, v_username, v_raw_name)
  on conflict (id) do nothing;

  insert into public.wallets (user_id, balance)
  values (new.id, 100)
  on conflict (user_id) do nothing;

  insert into public.credit_transactions (
    tx_group_id, user_id, counterparty_id, amount, entry_type, description, idempotency_key
  ) values (
    v_group_id, new.id, null, 100, 'GRANT', 'Welcome starter credits (non-withdrawable)', 'grant_welcome_' || new.id::text
  )
  on conflict (idempotency_key) do nothing;

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
