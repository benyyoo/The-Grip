create table public.profiles (id uuid primary key references auth.users on delete cascade, username text not null, role text not null default 'user' check (role in ('user','moderator','admin')));
create function public.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.profiles (id, username) values (new.id, left(coalesce(nullif(new.raw_user_meta_data->>'username',''),'korisnik'),30)); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function public.new_user();
insert into public.profiles (id, username) select id, 'korisnik' from auth.users;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

create table public.messages (id bigint generated always as identity primary key, type text not null check (length(type)<50), message text not null check (length(message) between 1 and 2000), sender_name text check (length(sender_name)<100), lat float8 not null, lng float8 not null, zoom int not null, status text not null default 'novo' check (status in ('novo','u obradi','riješeno','odbijeno')), created_at timestamptz not null default now());
create table public.events (id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references public.profiles on delete cascade, route text not null check (length(route)<100), date date not null, time time not null, level text not null, max int not null check (max>0), ok boolean not null default false);
create table public.route_status (id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references public.profiles on delete cascade, route_id text not null, text text not null check (text in ('Suho','Blato','Palo drvo','Zatvoreno')), at timestamptz not null default now());
create table public.rides (id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references public.profiles on delete cascade, route_id text not null, seconds int not null check (seconds>0));

alter table public.profiles enable row level security;
alter table public.messages enable row level security;
alter table public.events enable row level security;
alter table public.route_status enable row level security;
alter table public.rides enable row level security;

create policy p_read on public.profiles for select using (true);
create policy m_add on public.messages for insert with check (status = 'novo');
create policy m_admin on public.messages for all using (public.is_admin()) with check (public.is_admin());
create policy e_read on public.events for select using (ok or user_id = auth.uid() or public.is_admin());
create policy e_add on public.events for insert with check (user_id = auth.uid() and not ok);
create policy e_edit on public.events for update using (public.is_admin());
create policy e_del on public.events for delete using (public.is_admin());
create policy s_read on public.route_status for select using (true);
create policy s_add on public.route_status for insert with check (user_id = auth.uid());
create policy r_read on public.rides for select using (true);
create policy r_add on public.rides for insert with check (user_id = auth.uid());
create policy r_del on public.rides for delete using (user_id = auth.uid() or public.is_admin());

grant select on public.profiles, public.events, public.route_status, public.rides to anon, authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant insert, update, delete on public.events to authenticated;
grant insert on public.route_status to authenticated;
grant insert, delete on public.rides to authenticated;
