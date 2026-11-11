-- Schéma complet BDE Stan Cannes — idempotent, applicable sur le projet pxabjrkyzmtcwbbbvmvo.

-- 0. Tables de base
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  first_name text,
  last_name text,
  class_track text,
  adhesion_status boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  public_results boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid references public.polls(id) on delete cascade not null,
  label text not null
);

create table if not exists public.poll_responses (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid references public.polls(id) on delete cascade not null,
  option_id uuid references public.poll_options(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamptz not null default now()
);

create or replace view public.poll_results as
  select option_id, count(*)::int as response_count
  from public.poll_responses group by option_id;

create table if not exists public.wellbeing_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  week_start date not null,
  score int not null check (score between 1 and 5),
  created_at timestamptz not null default now()
);

create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  author text,
  track text,
  content text not null,
  comments int not null default 0,
  anonymous boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  uploaded_by text,
  track text,
  subject text,
  url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  form_id text not null,
  user_id uuid references auth.users(id) on delete cascade,
  answers jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- 1. Rôles dans une table séparée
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

-- 2. Création automatique du profil à l'inscription (email ou Google)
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

-- 3. Profils : RLS (un élève ne peut jamais changer son propre statut)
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

-- 4. Sondages : lecture publique, vote réservé aux comptes validés
grant select on public.polls to anon, authenticated;
grant select on public.poll_options to anon, authenticated;
grant select on public.poll_results to anon, authenticated;
grant all on public.polls to service_role;
grant all on public.poll_options to service_role;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
drop policy if exists "polls public read" on public.polls;
create policy "polls public read" on public.polls for select to anon, authenticated using (true);
drop policy if exists "options public read" on public.poll_options;
create policy "options public read" on public.poll_options for select to anon, authenticated using (true);
drop policy if exists "admin manage polls" on public.polls;
create policy "admin manage polls" on public.polls for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
drop policy if exists "admin manage options" on public.poll_options;
create policy "admin manage options" on public.poll_options for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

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

-- 5. Bien-être : réponse réservée aux comptes validés
grant select, insert on public.wellbeing_entries to authenticated;
grant all on public.wellbeing_entries to service_role;
alter table public.wellbeing_entries enable row level security;
drop policy if exists "approved wellbeing" on public.wellbeing_entries;
create policy "approved wellbeing" on public.wellbeing_entries for insert to authenticated
  with check (user_id = auth.uid() and public.is_approved(auth.uid()));
drop policy if exists "wellbeing read" on public.wellbeing_entries;
create policy "wellbeing read" on public.wellbeing_entries for select to authenticated
  using (true);

-- 6. Forum : lecture publique, publication réservée aux comptes validés
grant select on public.forum_posts to anon, authenticated;
grant insert on public.forum_posts to authenticated;
grant all on public.forum_posts to service_role;
alter table public.forum_posts enable row level security;
drop policy if exists "forum public read" on public.forum_posts;
create policy "forum public read" on public.forum_posts for select to anon, authenticated using (true);
drop policy if exists "approved post" on public.forum_posts;
create policy "approved post" on public.forum_posts for insert to authenticated
  with check (public.is_approved(auth.uid()));

-- 7. Ressources : lecture publique
grant select on public.resources to anon, authenticated;
grant all on public.resources to service_role;
alter table public.resources enable row level security;
drop policy if exists "resources public read" on public.resources;
create policy "resources public read" on public.resources for select to anon, authenticated using (true);
drop policy if exists "approved share resource" on public.resources;
create policy "approved share resource" on public.resources for insert to authenticated
  with check (public.is_approved(auth.uid()));

-- 8. Formulaires (bénévolat, capitaines, pulls, etc.) : envoi public (sans login requis) ou connecté, lecture admin
alter table public.form_submissions alter column user_id drop not null;
grant insert on public.form_submissions to anon, authenticated;
grant select on public.form_submissions to authenticated;
grant all on public.form_submissions to service_role;
alter table public.form_submissions enable row level security;
drop policy if exists "submit form" on public.form_submissions;
drop policy if exists "Public and users can submit forms" on public.form_submissions;
create policy "Public and users can submit forms" on public.form_submissions for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
drop policy if exists "admin read submissions" on public.form_submissions;
create policy "admin read submissions" on public.form_submissions for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- 8b. Liste officielle des 349 étudiants (auto-approbation + statut adhérent privé) :
-- Exécuter docs/sql/student-roster.sql dans le SQL Editor Supabase.

-- 9. Premier admin : remplacez l'email, décommentez, puis exécutez (après vous être inscrit sur le site)
-- insert into public.user_roles (user_id, role)
--   select id, 'admin' from auth.users where email = 'VOTRE_EMAIL@exemple.com';
-- update public.profiles set status = 'approved' where email = 'VOTRE_EMAIL@exemple.com';
grant update on public.poll_responses to authenticated;
drop policy if exists "own vote change 1h" on public.poll_responses;
create policy "own vote change 1h" on public.poll_responses for update to authenticated
  using (user_id = auth.uid() and created_at > now() - interval '1 hour')
  with check (user_id = auth.uid() and public.is_approved(auth.uid()));
create or replace function public.poll_response_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at; new.poll_id := old.poll_id; new.user_id := old.user_id;
  end if;
  if not exists (select 1 from poll_options where id = new.option_id and poll_id = new.poll_id) then
    raise exception 'Option invalide pour ce sondage';
  end if;
  return new;
end $$;
drop trigger if exists poll_response_guard on public.poll_responses;
create trigger poll_response_guard before insert or update on public.poll_responses
  for each row execute function public.poll_response_guard();
