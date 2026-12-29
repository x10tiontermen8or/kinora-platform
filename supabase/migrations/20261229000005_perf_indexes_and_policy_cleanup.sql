-- Performance advisor cleanup: cover all 11 unindexed foreign keys and merge overlapping SELECT policies

create index if not exists idx_message_reactions_user on public.message_reactions(user_id);
create index if not exists idx_paid_projects_builder on public.paid_projects(builder_id);
create index if not exists idx_paid_projects_opportunity on public.paid_projects(opportunity_id);
create index if not exists idx_poll_votes_user on public.poll_votes(user_id);
create index if not exists idx_proof_comments_author on public.proof_comments(author_id);
create index if not exists idx_proof_posts_author on public.proof_posts(author_id);
create index if not exists idx_proof_upvotes_user on public.proof_upvotes(user_id);
create index if not exists idx_proof_verifications_task on public.proof_verifications(mission_task_id);
create index if not exists idx_telemetry_events_user on public.telemetry_events(user_id);
create index if not exists idx_workspace_requests_workspace on public.workspace_requests(workspace_id);
create index if not exists idx_workspaces_owner on public.workspaces(owner_id);

-- Merge duplicate SELECT policies on audit_logs (keep single admin-only policy)
drop policy if exists "audit_logs_admin_only" on public.audit_logs;
drop policy if exists "audit_logs_admin_select" on public.audit_logs;
create policy "audit_logs_admin_select" on public.audit_logs
  for select to authenticated
  using ((select private.is_admin()));

-- Merge overlapping SELECT policies on paid_projects
drop policy if exists "paid_projects_admin_read" on public.paid_projects;
drop policy if exists "paid_projects_member_read" on public.paid_projects;
create policy "paid_projects_select_member_or_admin" on public.paid_projects
  for select to authenticated
  using (
    (select private.is_admin())
    or (select auth.uid()) = client_id
    or (select auth.uid()) = builder_id
  );

-- Merge overlapping SELECT policies on paid_milestones
drop policy if exists "paid_milestones_admin_read" on public.paid_milestones;
drop policy if exists "paid_milestones_member_read" on public.paid_milestones;
create policy "paid_milestones_select_member_or_admin" on public.paid_milestones
  for select to authenticated
  using (
    (select private.is_admin())
    or exists (
      select 1 from public.paid_projects pp
      where pp.id = paid_milestones.project_id
        and ((select auth.uid()) = pp.client_id or (select auth.uid()) = pp.builder_id)
    )
  );
