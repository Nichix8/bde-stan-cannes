-- À exécuter dans l'éditeur SQL Supabase du projet pxabjrkyzmtcwbbbvmvo.

-- 1. Profils : statut de validation
alter table public.profiles add column if not exists first_name text;
alter table public.profiles add column if not exists last_name text;
alter table public.profiles add column if not exists class_track text;
alter table public.profiles add column if not exists status text not null default 'pending'
  check (status in ('pending','approved','rejected'));
alter table public.profiles add column if not exists created_at timestamptz not null default now();

-- 2. Rôles dans une table séparée
do $$ begin create type public.app_role as enum ('admin','moderator','user');
exception when duplicate_object then null; end $$;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_approved(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = _user_id and status = 'approved')
$$;

create or replace function public.my_status()
returns text language sql stable security definer set search_path = public as $$
  select status from public.profiles where id = auth.uid()
$$;

drop policy if exists "own roles readable" on public.user_roles;
create policy "own roles readable" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- 3. Création automatique du profil à l'inscription (email ou Google)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare full_name text := coalesce(new.raw_user_meta_data->>'full_name', '');
begin
  insert into public.profiles (id, email, first_name, last_name, class_track, status)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data->>'first_name', nullif(split_part(full_name, ' ', 1), '')),
    coalesce(new.raw_user_meta_data->>'last_name', nullif(trim(substring(full_name from position(' ' in full_name) + 1)), '')),
    new.raw_user_meta_data->>'class_track',
    'pending'
  ) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Profils : RLS (un élève ne peut jamais changer son propre statut)
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
drop policy if exists "profile self read" on public.profiles;
create policy "profile self read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
drop policy if exists "profile admin update" on public.profiles;
create policy "profile admin update" on public.profiles for update to authenticated
  using (public.has_role(auth.uid(), 'admin'));
drop policy if exists "profile self update" on public.profiles;
create policy "profile self update" on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and status = public.my_status());

-- 5. Seuls les comptes validés peuvent voter / répondre au radar / poster
grant select, insert on public.poll_responses to authenticated;
grant all on public.poll_responses to service_role;
alter table public.poll_responses enable row level security;
do $$ begin
  alter table public.poll_responses add constraint poll_responses_one_vote unique (poll_id, user_id);
exception when duplicate_object or duplicate_table then null; end $$;
drop policy if exists "approved vote" on public.poll_responses;
create policy "approved vote" on public.poll_responses for insert to authenticated
  with check (user_id = auth.uid() and public.is_approved(auth.uid()));
drop policy if exists "own vote read" on public.poll_responses;
create policy "own vote read" on public.poll_responses for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

grant select, insert on public.wellbeing_entries to authenticated;
grant all on public.wellbeing_entries to service_role;
alter table public.wellbeing_entries enable row level security;
drop policy if exists "approved wellbeing" on public.wellbeing_entries;
create policy "approved wellbeing" on public.wellbeing_entries for insert to authenticated
  with check (user_id = auth.uid() and public.is_approved(auth.uid()));

do $$ begin
  if to_regclass('public.forum_posts') is not null then
    execute 'grant select, insert on public.forum_posts to authenticated';
    execute 'grant all on public.forum_posts to service_role';
    execute 'alter table public.forum_posts enable row level security';
    execute 'drop policy if exists "approved post" on public.forum_posts';
    execute 'create policy "approved post" on public.forum_posts for insert to authenticated with check (public.is_approved(auth.uid()))';
  end if;
end $$;

-- 6. Premier admin : remplacez l'email, décommentez, puis exécutez (après vous être inscrit sur le site)
-- insert into public.user_roles (user_id, role)
--   select id, 'admin' from auth.users where email = 'VOTRE_EMAIL@exemple.com';
-- update public.profiles set status = 'approved' where email = 'VOTRE_EMAIL@exemple.com';
