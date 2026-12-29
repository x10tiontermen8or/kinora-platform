-- Community Engine: real memberships, skill-drop entries, and live polls

create table if not exists public.chapter_members (
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'MEMBER' check (role in ('MEMBER', 'LEAD')),
  joined_at timestamptz not null default now(),
  primary key (chapter_id, user_id)
);

create index if not exists idx_chapter_members_user on public.chapter_members(user_id);

alter table public.chapter_members enable row level security;
grant select on public.chapter_members to anon, authenticated;
grant insert, delete on public.chapter_members to authenticated;

drop policy if exists "chapter_members_read_all" on public.chapter_members;
create policy "chapter_members_read_all" on public.chapter_members
  for select using (true);

drop policy if exists "chapter_members_insert_own" on public.chapter_members;
create policy "chapter_members_insert_own" on public.chapter_members
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "chapter_members_delete_own" on public.chapter_members;
create policy "chapter_members_delete_own" on public.chapter_members
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.drop_entries (
  drop_id uuid not null references public.skill_drops(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  submission_url text,
  joined_at timestamptz not null default now(),
  primary key (drop_id, user_id)
);

create index if not exists idx_drop_entries_user on public.drop_entries(user_id);

alter table public.drop_entries enable row level security;
grant select on public.drop_entries to anon, authenticated;
grant insert, update, delete on public.drop_entries to authenticated;

drop policy if exists "drop_entries_read_all" on public.drop_entries;
create policy "drop_entries_read_all" on public.drop_entries
  for select using (true);

drop policy if exists "drop_entries_insert_own" on public.drop_entries;
create policy "drop_entries_insert_own" on public.drop_entries
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "drop_entries_update_own" on public.drop_entries;
create policy "drop_entries_update_own" on public.drop_entries
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "drop_entries_delete_own" on public.drop_entries;
create policy "drop_entries_delete_own" on public.drop_entries
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.community_polls (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options jsonb not null,
  is_active boolean not null default true,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.community_polls enable row level security;
grant select on public.community_polls to anon, authenticated;

drop policy if exists "community_polls_read_all" on public.community_polls;
create policy "community_polls_read_all" on public.community_polls
  for select using (true);

create table if not exists public.poll_votes (
  poll_id uuid not null references public.community_polls(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  option_id text not null,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

create index if not exists idx_poll_votes_poll on public.poll_votes(poll_id);

alter table public.poll_votes enable row level security;
grant select on public.poll_votes to anon, authenticated;
grant insert, update, delete on public.poll_votes to authenticated;

drop policy if exists "poll_votes_read_all" on public.poll_votes;
create policy "poll_votes_read_all" on public.poll_votes
  for select using (true);

drop policy if exists "poll_votes_insert_own" on public.poll_votes;
create policy "poll_votes_insert_own" on public.poll_votes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "poll_votes_update_own" on public.poll_votes;
create policy "poll_votes_update_own" on public.poll_votes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "poll_votes_delete_own" on public.poll_votes;
create policy "poll_votes_delete_own" on public.poll_votes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

insert into public.community_polls (question, options, is_active, ends_at)
select
  'Next Weekend Skill-Drop Theme',
  '[
    {"id":"hardware","label":"ESP32 & Hardware Sprint"},
    {"id":"design","label":"Design Systems & Framer Motion"},
    {"id":"ai","label":"AI Agents & Prompt Engineering"},
    {"id":"growth","label":"Indie Launch & First 100 Users"}
  ]'::jsonb,
  true,
  now() + interval '14 days'
where not exists (select 1 from public.community_polls where is_active = true);
