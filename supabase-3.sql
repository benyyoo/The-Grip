alter table public.profiles add column rank text not null default 'Početnik' check (rank in ('Početnik','Srednji','Napredni','Expert')), add column bio text check (length(bio) <= 500);
grant update (rank, bio) on public.profiles to authenticated;
create or replace function public.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare r text := new.raw_user_meta_data->>'rank';
begin
  insert into public.profiles (id, username, rank) values (new.id, left(coalesce(nullif(new.raw_user_meta_data->>'username',''),'korisnik'),30), case when r in ('Početnik','Srednji','Napredni','Expert') then r else 'Početnik' end);
  return new;
end $$;
