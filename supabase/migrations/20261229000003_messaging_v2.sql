-- Messaging v2: read receipts, attachments, and emoji reactions

alter table public.conversation_members
  add column if not exists last_read_at timestamptz not null default now();

alter table public.messages
  add column if not exists attachment_url text;

create table if not exists public.message_reactions (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 8),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

create index if not exists idx_message_reactions_msg on public.message_reactions(message_id);

alter table public.message_reactions enable row level security;
grant select, insert, delete on public.message_reactions to authenticated;

drop policy if exists "msg_reactions_member_read" on public.message_reactions;
create policy "msg_reactions_member_read" on public.message_reactions
  for select to authenticated
  using (
    exists (
      select 1
      from public.messages m
      join public.conversation_members cm on cm.conversation_id = m.conversation_id
      where m.id = message_reactions.message_id
        and cm.user_id = (select auth.uid())
    )
  );

drop policy if exists "msg_reactions_member_insert" on public.message_reactions;
create policy "msg_reactions_member_insert" on public.message_reactions
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.messages m
      join public.conversation_members cm on cm.conversation_id = m.conversation_id
      where m.id = message_reactions.message_id
        and cm.user_id = (select auth.uid())
    )
  );

drop policy if exists "msg_reactions_own_delete" on public.message_reactions;
create policy "msg_reactions_own_delete" on public.message_reactions
  for delete to authenticated
  using ((select auth.uid()) = user_id);
