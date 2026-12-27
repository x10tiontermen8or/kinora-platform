-- Phase 4: Deliverable-gated Kanban, double-blind reviews, and context-linked conversations
alter table public.mission_tasks
  add column if not exists proof_artifact_url text,
  add column if not exists proof_kind text check (proof_kind is null or proof_kind in ('PR', 'URL', 'FIGMA', 'VIDEO', 'FILE'));

alter table public.reviews
  add column if not exists is_blind boolean not null default true,
  add column if not exists reveal_at timestamptz not null default (now() + interval '7 days'),
  add column if not exists verification_tag text;

alter table public.conversations
  add column if not exists exchange_id uuid references public.exchanges(id) on delete set null,
  add column if not exists mission_id uuid references public.missions(id) on delete set null;

create index if not exists idx_conversations_exchange on public.conversations(exchange_id);
create index if not exists idx_conversations_mission on public.conversations(mission_id);
