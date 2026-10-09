-- Billetterie (événements, lots, billets QR) + boutique du sweat BDE. Idempotent.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.qr_secret (id int primary key default 1, secret text not null);
insert into private.qr_secret (id, secret)
  values (1, encode(extensions.gen_random_bytes(32), 'hex')) on conflict (id) do nothing;

-- ÉVÉNEMENTS
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  description text,
  location text,
  starts_at timestamptz not null,
  capacity int check (capacity is null or capacity > 0),
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.ticket_tiers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  price_cents int not null default 0 check (price_cents >= 0),
  quota int check (quota is null or quota > 0),
  sales_end timestamptz,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  tier_id uuid not null references public.ticket_tiers(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'reserved' check (status in ('reserved','paid','used','cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  used_at timestamptz,
  used_by uuid references auth.users(id)
);
create unique index if not exists tickets_one_per_user on public.tickets(event_id, user_id) where status <> 'cancelled';

alter table public.events enable row level security;
alter table public.ticket_tiers enable row level security;
alter table public.tickets enable row level security;

drop policy if exists "events read" on public.events;
create policy "events read" on public.events for select using (published or public.has_role(auth.uid(),'admin'));
drop policy if exists "events admin" on public.events;
create policy "events admin" on public.events for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

drop policy if exists "tiers read" on public.ticket_tiers;
create policy "tiers read" on public.ticket_tiers for select using (true);
drop policy if exists "tiers admin" on public.ticket_tiers;
create policy "tiers admin" on public.ticket_tiers for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

drop policy if exists "tickets own read" on public.tickets;
create policy "tickets own read" on public.tickets for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
drop policy if exists "tickets own cancel" on public.tickets;
create policy "tickets own cancel" on public.tickets for update to authenticated
  using (user_id = auth.uid() and status = 'reserved') with check (user_id = auth.uid() and status = 'cancelled');
drop policy if exists "tickets admin" on public.tickets;
create policy "tickets admin" on public.tickets for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

grant select on public.events, public.ticket_tiers to anon, authenticated;
grant insert, update, delete on public.events, public.ticket_tiers to authenticated;
grant select, update, delete on public.tickets to authenticated;

-- Places prises par lot (publique, sans données personnelles)
create or replace function public.tier_counts()
returns table(tier_id uuid, event_id uuid, taken bigint)
language sql stable security definer set search_path = public as $$
  select t.tier_id, t.event_id, count(*) from public.tickets t where t.status <> 'cancelled' group by 1,2;
$$;
grant execute on function public.tier_counts() to anon, authenticated;

-- Réservation atomique : aforo + quota de lot + date limite
create or replace function public.reserve_ticket(_tier uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare t public.ticket_tiers; e public.events; taken int; tier_taken int; new_id uuid;
begin
  if auth.uid() is null or not public.is_approved(auth.uid()) then raise exception 'NOT_APPROVED'; end if;
  select * into t from public.ticket_tiers where id = _tier;
  if not found then raise exception 'TIER_NOT_FOUND'; end if;
  select * into e from public.events where id = t.event_id and published for update;
  if not found then raise exception 'EVENT_NOT_FOUND'; end if;
  if e.starts_at < now() then raise exception 'EVENT_PAST'; end if;
  if t.sales_end is not null and t.sales_end < now() then raise exception 'TIER_CLOSED'; end if;
  if exists (select 1 from public.tickets where event_id = e.id and user_id = auth.uid() and status <> 'cancelled') then
    raise exception 'ALREADY_HAS_TICKET'; end if;
  select count(*) into taken from public.tickets where event_id = e.id and status <> 'cancelled';
  if e.capacity is not null and taken >= e.capacity then raise exception 'EVENT_FULL'; end if;
  select count(*) into tier_taken from public.tickets where tier_id = t.id and status <> 'cancelled';
  if t.quota is not null and tier_taken >= t.quota then raise exception 'TIER_FULL'; end if;
  insert into public.tickets(event_id, tier_id, user_id, status, paid_at)
    values (e.id, t.id, auth.uid(), case when t.price_cents = 0 then 'paid' else 'reserved' end,
            case when t.price_cents = 0 then now() end)
    returning id into new_id;
  return new_id;
end $$;
revoke all on function public.reserve_ticket(uuid) from public, anon;
grant execute on function public.reserve_ticket(uuid) to authenticated;

-- QR dynamique : jeton signé HMAC, change toutes les 30 s
create or replace function private.qr_sign(_ticket uuid, _win bigint)
returns text language sql stable security definer set search_path = public as $$
  select substr(encode(extensions.hmac(_ticket::text || '.' || _win::text, (select secret from private.qr_secret where id = 1), 'sha256'), 'hex'), 1, 32);
$$;

create or replace function public.ticket_qr_token(_ticket uuid)
returns text language plpgsql security definer set search_path = public as $$
declare w bigint := floor(extract(epoch from now()) / 30);
begin
  if not exists (select 1 from public.tickets where id = _ticket and user_id = auth.uid() and status = 'paid') then
    raise exception 'NOT_AVAILABLE'; end if;
  return 'BDE1.' || _ticket::text || '.' || w::text || '.' || private.qr_sign(_ticket, w);
end $$;
revoke all on function public.ticket_qr_token(uuid) from public, anon;
grant execute on function public.ticket_qr_token(uuid) to authenticated;

create or replace function public.scan_ticket(_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare parts text[]; tid uuid; w bigint; now_w bigint := floor(extract(epoch from now()) / 30);
        tk public.tickets; p public.profiles; tier_name text; ev_title text;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'FORBIDDEN'; end if;
  parts := string_to_array(coalesce(_token,''), '.');
  if array_length(parts,1) <> 4 or parts[1] <> 'BDE1' then return jsonb_build_object('result','invalid'); end if;
  begin tid := parts[2]::uuid; w := parts[3]::bigint;
  exception when others then return jsonb_build_object('result','invalid'); end;
  if private.qr_sign(tid, w) <> parts[4] then return jsonb_build_object('result','invalid'); end if;
  if w < now_w - 2 or w > now_w + 1 then return jsonb_build_object('result','expired'); end if;
  select * into tk from public.tickets where id = tid;
  if not found then return jsonb_build_object('result','invalid'); end if;
  select * into p from public.profiles where id = tk.user_id;
  select name into tier_name from public.ticket_tiers where id = tk.tier_id;
  select title into ev_title from public.events where id = tk.event_id;
  if tk.status = 'used' then
    return jsonb_build_object('result','used','used_at',tk.used_at,'name',trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')),'event',ev_title);
  end if;
  if tk.status <> 'paid' then
    return jsonb_build_object('result','unpaid','status',tk.status,'name',trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')),'event',ev_title);
  end if;
  update public.tickets set status = 'used', used_at = now(), used_by = auth.uid()
    where id = tid and status = 'paid' returning * into tk;
  if not found then return jsonb_build_object('result','used'); end if;
  return jsonb_build_object('result','valid','name',trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')),
    'class_track',p.class_track,'tier',tier_name,'event',ev_title,'event_id',tk.event_id);
end $$;
revoke all on function public.scan_ticket(text) from public, anon;
grant execute on function public.scan_ticket(text) to authenticated;

-- BOUTIQUE SWEAT
create table if not exists public.hoodie_products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  description text,
  price_cents int not null check (price_cents >= 0),
  sizes text[] not null default array['XS','S','M','L','XL','XXL'],
  colors text[] not null default array[]::text[],
  nickname_max int not null default 12 check (nickname_max between 1 and 30),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.hoodie_orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.hoodie_products(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  size text not null,
  color text,
  nickname text check (nickname is null or nickname ~ '^[A-Za-z0-9À-ÿ .''-]{1,30}$'),
  status text not null default 'pending_payment'
    check (status in ('pending_payment','paid','production','ready','collected','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.hoodie_products enable row level security;
alter table public.hoodie_orders enable row level security;

drop policy if exists "products read" on public.hoodie_products;
create policy "products read" on public.hoodie_products for select using (active or public.has_role(auth.uid(),'admin'));
drop policy if exists "products admin" on public.hoodie_products;
create policy "products admin" on public.hoodie_products for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

drop policy if exists "orders own read" on public.hoodie_orders;
create policy "orders own read" on public.hoodie_orders for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
drop policy if exists "orders own insert" on public.hoodie_orders;
create policy "orders own insert" on public.hoodie_orders for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending_payment' and public.is_approved(auth.uid()));
drop policy if exists "orders own cancel" on public.hoodie_orders;
create policy "orders own cancel" on public.hoodie_orders for update to authenticated
  using (user_id = auth.uid() and status = 'pending_payment') with check (user_id = auth.uid() and status = 'cancelled');
drop policy if exists "orders admin" on public.hoodie_orders;
create policy "orders admin" on public.hoodie_orders for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

grant select on public.hoodie_products to anon, authenticated;
grant insert, update, delete on public.hoodie_products to authenticated;
grant select, insert, update, delete on public.hoodie_orders to authenticated;

create or replace function public.hoodie_order_guard()
returns trigger language plpgsql set search_path = public as $$
declare pr public.hoodie_products;
begin
  select * into pr from public.hoodie_products where id = new.product_id;
  if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
  if tg_op = 'INSERT' then
    if not pr.active then raise exception 'PRODUCT_CLOSED'; end if;
    if not (new.size = any(pr.sizes)) then raise exception 'BAD_SIZE'; end if;
    if new.color is not null and not (new.color = any(pr.colors)) then raise exception 'BAD_COLOR'; end if;
    if new.nickname is not null and char_length(new.nickname) > pr.nickname_max then raise exception 'NICKNAME_TOO_LONG'; end if;
  else
    if new.user_id <> old.user_id or new.product_id <> old.product_id then raise exception 'IMMUTABLE'; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists hoodie_order_guard on public.hoodie_orders;
create trigger hoodie_order_guard before insert or update on public.hoodie_orders
  for each row execute function public.hoodie_order_guard();

-- Premier événement réel (aucune tarification inventée : le bureau ajoute les lots)
insert into public.events (title, description, starts_at)
select 'After Class', 'After class du jeudi.', '2026-10-15 18:00:00+02'
where not exists (select 1 from public.events where title = 'After Class' and starts_at::date = '2026-10-15');
