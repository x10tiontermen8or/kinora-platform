-- Cross-device sync: user preferences, saved searches, and bookmarks

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  weekly_goal integer not null default 4 check (weekly_goal between 1 and 14),
  weekly_completed integer not null default 0 check (weekly_completed between 0 and 50),
  density text not null default 'comfortable' check (density in ('compact', 'comfortable', 'spacious')),
  high_contrast boolean not null default false,
  reduced_motion boolean not null default false,
  reading_spacing boolean not null default false,
  painted_slots jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;
grant select, insert, update on public.user_preferences to authenticated;

drop policy if exists "user_prefs_read_own" on public.user_preferences;
create policy "user_prefs_read_own" on public.user_preferences
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_prefs_insert_own" on public.user_preferences;
create policy "user_prefs_insert_own" on public.user_preferences
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_prefs_update_own" on public.user_preferences;
create policy "user_prefs_update_own" on public.user_preferences
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  query text not null default '',
  mode text not null default 'All',
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_searches_user on public.saved_searches(user_id, created_at desc);

alter table public.saved_searches enable row level security;
grant select, insert, delete on public.saved_searches to authenticated;

drop policy if exists "saved_searches_read_own" on public.saved_searches;
create policy "saved_searches_read_own" on public.saved_searches
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "saved_searches_insert_own" on public.saved_searches;
create policy "saved_searches_insert_own" on public.saved_searches
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "saved_searches_delete_own" on public.saved_searches;
create policy "saved_searches_delete_own" on public.saved_searches
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.user_bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_type text not null check (item_type in ('PROFILE', 'MISSION', 'OPPORTUNITY', 'POST')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

alter table public.user_bookmarks enable row level security;
grant select, insert, delete on public.user_bookmarks to authenticated;

drop policy if exists "user_bookmarks_read_own" on public.user_bookmarks;
create policy "user_bookmarks_read_own" on public.user_bookmarks
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_bookmarks_insert_own" on public.user_bookmarks;
create policy "user_bookmarks_insert_own" on public.user_bookmarks
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_bookmarks_delete_own" on public.user_bookmarks;
create policy "user_bookmarks_delete_own" on public.user_bookmarks
  for delete to authenticated
  using ((select auth.uid()) = user_id);
