-- Create public avatars bucket and private deliverables bucket with owner-scoped RLS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/png','image/jpeg','image/webp']),
  ('deliverables', 'deliverables', false, 20971520, array['image/png','image/jpeg','image/webp','application/pdf','video/mp4'])
on conflict (id) do nothing;

drop policy if exists avatars_public_read on storage.objects;
create policy avatars_public_read on storage.objects for select to anon, authenticated using (bucket_id = 'avatars');
drop policy if exists avatars_owner_insert on storage.objects;
create policy avatars_owner_insert on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists avatars_owner_update on storage.objects;
create policy avatars_owner_update on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists avatars_owner_delete on storage.objects;
create policy avatars_owner_delete on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists deliverables_owner_select on storage.objects;
create policy deliverables_owner_select on storage.objects for select to authenticated using (bucket_id = 'deliverables' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists deliverables_owner_insert on storage.objects;
create policy deliverables_owner_insert on storage.objects for insert to authenticated with check (bucket_id = 'deliverables' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists deliverables_owner_update on storage.objects;
create policy deliverables_owner_update on storage.objects for update to authenticated using (bucket_id = 'deliverables' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'deliverables' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists deliverables_owner_delete on storage.objects;
create policy deliverables_owner_delete on storage.objects for delete to authenticated using (bucket_id = 'deliverables' and (storage.foldername(name))[1] = (select auth.uid())::text);
