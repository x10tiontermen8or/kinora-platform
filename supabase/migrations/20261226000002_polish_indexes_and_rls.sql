-- Cover remaining foreign keys and split FOR ALL policies to avoid duplicate SELECT checks
create index if not exists idx_exchange_participants_skill on public.exchange_participants(offered_skill_id);
create index if not exists idx_match_recs_candidate on public.match_recommendations(candidate_id);
create index if not exists idx_reviews_reviewer on public.reviews(reviewer_id);
create index if not exists idx_task_submissions_reviewed_by on public.task_submissions(reviewed_by);

drop policy if exists availability_manage_own on public.availability;
create policy availability_insert_own on public.availability for insert to authenticated with check (user_id = (select auth.uid()));
create policy availability_update_own on public.availability for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy availability_delete_own on public.availability for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists user_skills_manage_own on public.user_skills;
create policy user_skills_insert_own on public.user_skills for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_skills_update_own on public.user_skills for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy user_skills_delete_own on public.user_skills for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists mission_tasks_manage on public.mission_tasks;
create policy mission_tasks_insert on public.mission_tasks for insert to authenticated with check ((select private.is_mission_member(mission_id)));
create policy mission_tasks_update on public.mission_tasks for update to authenticated using ((select private.is_mission_member(mission_id))) with check ((select private.is_mission_member(mission_id)));
create policy mission_tasks_delete on public.mission_tasks for delete to authenticated using ((select private.is_mission_member(mission_id)));
