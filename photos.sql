-- Pokreni poslije admin.sql
create table if not exists public.bike_photos (
  bike_name text primary key,
  url text not null
);
alter table public.bike_photos enable row level security;
grant select on public.bike_photos to anon, authenticated;
grant insert, update, delete on public.bike_photos to authenticated;

drop policy if exists read_all on public.bike_photos;
create policy read_all on public.bike_photos for select using (true);
drop policy if exists admin_write on public.bike_photos;
create policy admin_write on public.bike_photos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bikes', 'bikes', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists bikes_admin_upload on storage.objects;
create policy bikes_admin_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'bikes' and public.is_admin());
