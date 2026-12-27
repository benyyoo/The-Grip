alter table public.profiles add column avatar_url text;
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (avatar_url) on public.profiles to authenticated;
create policy p_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create function public.set_role(target_email text, new_role text) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Samo admin'; end if;
  select id into uid from auth.users where email = lower(target_email);
  if uid is null or uid = auth.uid() then raise exception 'Korisnik nije nađen ili je to tvoj nalog'; end if;
  update public.profiles set role = new_role where id = uid;
end $$;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('avatars','avatars',true,2097152,'{image/png,image/jpeg,image/webp}');
create policy a_add on storage.objects for insert to authenticated with check (bucket_id='avatars' and name = auth.uid()::text);
create policy a_sel on storage.objects for select to authenticated using (bucket_id='avatars' and name = auth.uid()::text);
create policy a_upd on storage.objects for update to authenticated using (bucket_id='avatars' and name = auth.uid()::text);
