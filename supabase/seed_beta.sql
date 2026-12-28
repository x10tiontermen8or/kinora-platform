-- KINORA: Live Beta Seed Script (Idempotent & Safe)
-- Populates expanded skills, verified campus/city chapters, and live 48h Skill Drops.
-- Safe to run repeatedly on live Supabase without creating fake auth.users rows.

-- 1. Expanded Master Skills Directory (8 additional high-demand builder skills)
insert into public.skills (name, category, description) values
  ('Rust & Systems', 'Engineering', 'High-performance CLIs, WASM, and safe systems programming.'),
  ('DevOps & CI/CD', 'Engineering', 'Docker, GitHub Actions, Vercel, and cloud reliability.'),
  ('Figma Prototyping', 'Design', 'Interactive flows, component libraries, and design tokens.'),
  ('Technical Writing', 'Communication', 'Clear docs, RFCs, READMEs, and developer tutorials.'),
  ('Financial Modeling', 'Growth', 'Unit economics, pricing, and early-stage startup metrics.'),
  ('Embedded Linux', 'Hardware', 'Raspberry Pi, MQTT telemetry, and edge deployments.'),
  ('SQL & Data Modeling', 'Engineering', 'PostgreSQL schema design, indexing, and RLS security.'),
  ('Sound Design', 'Media', 'UI micro-sounds, audio editing, and podcast polish.')
on conflict (name) do nothing;

-- 2. Verified Community Chapters
insert into public.chapters (slug, name, city, verified, member_count) values
  ('bengaluru-builders', 'Bengaluru Builders Club', 'Bengaluru', true, 142),
  ('iitb-maker-circle', 'IIT Bombay Maker Circle', 'Mumbai', true, 98),
  ('delhi-design-code', 'Delhi Design & Code', 'Delhi', true, 76),
  ('kochi-indie-hackers', 'Kochi Indie Hackers', 'Kochi', false, 54),
  ('hyderabad-shippers', 'Hyderabad Shippers Hub', 'Hyderabad', true, 63),
  ('pune-hardware-guild', 'Pune Hardware Guild', 'Pune', false, 41)
on conflict (slug) do nothing;

-- 3. Active 48-Hour Skill Drops (only insert if title not already present)
insert into public.skill_drops (title, prompt, credit_reward, ends_at)
select v.title, v.prompt, v.credit_reward, v.ends_at
from (values
  (
    'Ship a landing page in 48h',
    'Design and deploy a crisp single-page MVP with a clear value prop and live URL.',
    40::bigint,
    now() + interval '5 days'
  ),
  (
    'Build an ESP32 desk alert',
    'Prototype a low-power Wi-Fi indicator using ESP32 + MQTT and share a 30s demo video.',
    60::bigint,
    now() + interval '7 days'
  ),
  (
    'Design a 3-screen mobile flow',
    'Create a Figma prototype for onboarding, discovery, and swap confirmation.',
    45::bigint,
    now() + interval '9 days'
  ),
  (
    'Audit a public RLS schema',
    'Review a sample Postgres schema and publish 3 concrete security/index improvements.',
    50::bigint,
    now() + interval '11 days'
  )
) as v(title, prompt, credit_reward, ends_at)
where not exists (
  select 1 from public.skill_drops sd where sd.title = v.title
);
