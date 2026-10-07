create extension if not exists pgcrypto;

create type public.app_role as enum ('student', 'admin');
create type public.class_track as enum ('mpsi', 'pcsi', 'hypokhagne', 'khagne', 'other');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role public.app_role not null default 'student',
  class_track public.class_track,
  adhesion_status boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do update set email = excluded.email, updated_at = now();
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  is_public boolean not null default false,
  opens_at timestamptz,
  closes_at timestamptz,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  constraint polls_dates_valid check (closes_at is null or opens_at is null or closes_at > opens_at)
);

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  label text not null,
  position integer not null default 0,
  unique (poll_id, position)
);

create table public.poll_responses (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (poll_id, user_id)
);

create table public.forms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  schema jsonb not null default '[]'::jsonb,
  is_open boolean not null default true,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.forms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (form_id, user_id)
);

create table public.wellbeing_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  score integer not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  body text not null,
  is_anonymous boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  is_anonymous boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index poll_responses_poll_id_idx on public.poll_responses (poll_id);
create index form_submissions_form_id_idx on public.form_submissions (form_id);
create index wellbeing_entries_week_idx on public.wellbeing_entries (week_start);
create index posts_created_at_idx on public.posts (created_at desc);

create or replace view public.poll_results as
select p.id as poll_id, o.id as option_id, o.label, count(r.id)::integer as response_count
from public.polls p
join public.poll_options o on o.poll_id = p.id
left join public.poll_responses r on r.option_id = o.id
where p.is_public = true
group by p.id, o.id, o.label;

create or replace view public.public_forum_posts as
select id, title, body, is_anonymous, created_at, updated_at
from public.posts
where is_published = true;

create or replace view public.public_forum_comments as
select id, post_id, body, is_anonymous, created_at
from public.comments
where is_published = true;

grant select on public.poll_results, public.public_forum_posts, public.public_forum_comments to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_responses enable row level security;
alter table public.forms enable row level security;
alter table public.form_submissions enable row level security;
alter table public.wellbeing_entries enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;

create policy "profiles_read_self_or_admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
create policy "profiles_update_self_or_admin" on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

create policy "polls_read_authenticated" on public.polls for select to authenticated
using (public.is_admin() or (opens_at is null or opens_at <= now()));
create policy "polls_admin_write" on public.polls for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy "poll_options_read_authenticated" on public.poll_options for select to authenticated
using (exists (select 1 from public.polls p where p.id = poll_id and (p.is_public or public.is_admin())));
create policy "poll_options_admin_write" on public.poll_options for all to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "poll_responses_insert_own" on public.poll_responses for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (select 1 from public.polls p where p.id = poll_id and (p.opens_at is null or p.opens_at <= now()) and (p.closes_at is null or p.closes_at > now()))
  and exists (select 1 from public.poll_options o where o.id = option_id and o.poll_id = poll_id)
);
create policy "poll_responses_admin_read" on public.poll_responses for select to authenticated using (public.is_admin());
create policy "poll_responses_admin_manage" on public.poll_responses for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "forms_read_open" on public.forms for select to authenticated using (is_open or public.is_admin());
create policy "forms_admin_write" on public.forms for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "submissions_insert_own" on public.form_submissions for insert to authenticated
with check (user_id = auth.uid() and exists (select 1 from public.forms f where f.id = form_id and f.is_open));
create policy "submissions_read_admin_or_self" on public.form_submissions for select to authenticated
using (user_id = auth.uid() or public.is_admin());
create policy "submissions_admin_manage" on public.form_submissions for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "wellbeing_read_self_or_admin" on public.wellbeing_entries for select to authenticated
using (user_id = auth.uid() or public.is_admin());
create policy "wellbeing_insert_own" on public.wellbeing_entries for insert to authenticated with check (user_id = auth.uid());
create policy "wellbeing_update_own_or_admin" on public.wellbeing_entries for update to authenticated
using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());

create policy "posts_read_authenticated_non_anonymous" on public.posts for select to authenticated
using (is_published and (not is_anonymous or author_id = auth.uid() or public.is_admin()));
create policy "posts_insert_own" on public.posts for insert to authenticated with check (author_id = auth.uid());
create policy "posts_update_own_or_admin" on public.posts for update to authenticated
using (author_id = auth.uid() or public.is_admin()) with check (author_id = auth.uid() or public.is_admin());
create policy "posts_delete_admin" on public.posts for delete to authenticated using (public.is_admin());
create policy "comments_read_authenticated_non_anonymous" on public.comments for select to authenticated
using (is_published and (not is_anonymous or author_id = auth.uid() or public.is_admin()));
create policy "comments_insert_own" on public.comments for insert to authenticated with check (author_id = auth.uid());
create policy "comments_update_own_or_admin" on public.comments for update to authenticated
using (author_id = auth.uid() or public.is_admin()) with check (author_id = auth.uid() or public.is_admin());
create policy "comments_delete_admin" on public.comments for delete to authenticated using (public.is_admin());

revoke all on public.posts, public.comments from anon;
