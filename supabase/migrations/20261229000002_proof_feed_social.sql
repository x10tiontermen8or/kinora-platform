-- Proof Feed Social: persistent posts, upvotes, comments, and skill endorsements

create table if not exists public.proof_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  author_username text not null,
  title text not null,
  summary text not null default '',
  artifact text not null check (artifact in ('GITHUB_PR', 'FIGMA', 'LIVE_URL', 'VIDEO')),
  link text not null default '/',
  tag text not null default 'Build',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_proof_posts_created on public.proof_posts(created_at desc);

alter table public.proof_posts enable row level security;
grant select on public.proof_posts to anon, authenticated;
grant insert, update, delete on public.proof_posts to authenticated;

drop policy if exists "proof_posts_read_all" on public.proof_posts;
create policy "proof_posts_read_all" on public.proof_posts
  for select using (true);

drop policy if exists "proof_posts_insert_own" on public.proof_posts;
create policy "proof_posts_insert_own" on public.proof_posts
  for insert to authenticated
  with check ((select auth.uid()) = author_id);

drop policy if exists "proof_posts_update_own" on public.proof_posts;
create policy "proof_posts_update_own" on public.proof_posts
  for update to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

drop policy if exists "proof_posts_delete_own" on public.proof_posts;
create policy "proof_posts_delete_own" on public.proof_posts
  for delete to authenticated
  using ((select auth.uid()) = author_id);

create table if not exists public.proof_upvotes (
  post_id uuid not null references public.proof_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.proof_upvotes enable row level security;
grant select on public.proof_upvotes to anon, authenticated;
grant insert, delete on public.proof_upvotes to authenticated;

drop policy if exists "proof_upvotes_read_all" on public.proof_upvotes;
create policy "proof_upvotes_read_all" on public.proof_upvotes
  for select using (true);

drop policy if exists "proof_upvotes_insert_own" on public.proof_upvotes;
create policy "proof_upvotes_insert_own" on public.proof_upvotes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "proof_upvotes_delete_own" on public.proof_upvotes;
create policy "proof_upvotes_delete_own" on public.proof_upvotes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.proof_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.proof_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null,
  body text not null check (char_length(body) between 1 and 800),
  created_at timestamptz not null default now()
);

create index if not exists idx_proof_comments_post on public.proof_comments(post_id, created_at asc);

alter table public.proof_comments enable row level security;
grant select on public.proof_comments to anon, authenticated;
grant insert, delete on public.proof_comments to authenticated;

drop policy if exists "proof_comments_read_all" on public.proof_comments;
create policy "proof_comments_read_all" on public.proof_comments
  for select using (true);

drop policy if exists "proof_comments_insert_own" on public.proof_comments;
create policy "proof_comments_insert_own" on public.proof_comments
  for insert to authenticated
  with check ((select auth.uid()) = author_id);

drop policy if exists "proof_comments_delete_own" on public.proof_comments;
create policy "proof_comments_delete_own" on public.proof_comments
  for delete to authenticated
  using ((select auth.uid()) = author_id);

create table if not exists public.skill_endorsements (
  id uuid primary key default gen_random_uuid(),
  endorser_id uuid not null references public.profiles(id) on delete cascade,
  recipient_username text not null,
  skill_name text not null,
  created_at timestamptz not null default now(),
  unique (endorser_id, recipient_username, skill_name)
);

alter table public.skill_endorsements enable row level security;
grant select on public.skill_endorsements to anon, authenticated;
grant insert, delete on public.skill_endorsements to authenticated;

drop policy if exists "endorsements_read_all" on public.skill_endorsements;
create policy "endorsements_read_all" on public.skill_endorsements
  for select using (true);

drop policy if exists "endorsements_insert_own" on public.skill_endorsements;
create policy "endorsements_insert_own" on public.skill_endorsements
  for insert to authenticated
  with check ((select auth.uid()) = endorser_id);

drop policy if exists "endorsements_delete_own" on public.skill_endorsements;
create policy "endorsements_delete_own" on public.skill_endorsements
  for delete to authenticated
  using ((select auth.uid()) = endorser_id);

insert into public.proof_posts (author_name, author_username, title, summary, artifact, link, tag, verified)
select * from (values
  ('Meera Nair', 'meera', 'Force-Directed 3-Way Skill Constellation (60fps Canvas)', 'Replaced static match cards with draggable spring physics and live particle beams tracing circular swaps.', 'GITHUB_PR', '/discover', 'Frontend', true),
  ('Kabir Rao', 'kabir', 'ESP32 Air Quality Sensor Aluminum Enclosure v2', 'CNC-ready CAD enclosure with snap-fit OLED mount and thermal vents tested on 3 prototypes.', 'FIGMA', '/missions', 'Hardware', true),
  ('Ananya Verma', 'ananya', 'Minimalist Light & Dark Design Token Architecture', 'Unified brand orange tokens with dark orange and light purple ambient hover glow across every route.', 'LIVE_URL', '/dashboard', 'UI/UX', true)
) as v(author_name, author_username, title, summary, artifact, link, tag, verified)
where not exists (select 1 from public.proof_posts);
