-- Run once in the SQL editor on a new Supabase project.
begin;
create table if not exists public.jerry_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.jerry_profiles enable row level security;
revoke all on public.jerry_profiles from public, anon, authenticated;
grant select on public.jerry_profiles to authenticated;
drop policy if exists "Read own profile" on public.jerry_profiles;
create policy "Read own profile" on public.jerry_profiles
for select to authenticated using ((select auth.uid()) = id);
create or replace function public.jerry_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.jerry_profiles(id) values(new.id) on conflict do nothing;
  return new;
end;
$$;
revoke execute on function public.jerry_new_user() from public, anon, authenticated;
drop trigger if exists jerry_create_profile on auth.users;
create trigger jerry_create_profile after insert on auth.users
for each row execute function public.jerry_new_user();
insert into public.jerry_profiles(id) select id from auth.users on conflict do nothing;
commit;
