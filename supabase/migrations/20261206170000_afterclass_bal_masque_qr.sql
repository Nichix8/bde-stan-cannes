-- After-Class 17 Décembre (« Bal Masqué ») : tarifs Adhérent/Non-adhérent,
-- onboarding tolérant 1 faute de frappe non-ambiguë, synchronisation CSV adhérents,
-- et QR dynamique BDE2 hors-ligne (TOTP par billet) + contrôle manuel à l'entrée.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists fuzzystrmatch with schema extensions;

-- 1. Éligibilité des tarifs (tous / adhérent / non-adhérent)
alter table public.ticket_tiers
  add column if not exists eligibility text not null default 'all'
  check (eligibility in ('all', 'adherent', 'non_adherent'));

-- 2. Onboarding & synchronisation roster : correction du bug updated_at + tolérance 1 lettre non-ambiguë

create or replace function private.find_roster_student(_nf text, _nl text)
returns table(id int, class_track text, adhesion_status boolean)
language plpgsql
stable
security definer
set search_path = public, private, extensions
as $$
declare
  cnt int;
begin
  if _nf is null or _nf = '' or _nl is null or _nl = '' then
    return;
  end if;

  -- Priorité 1 : correspondance exacte normalisée (ordre normal ou inversé)
  return query
    select r.id, r.class_track, r.adhesion_status
      from private.student_roster r
     where (r.norm_first_name = _nf and r.norm_last_name = _nl)
        or (r.norm_first_name = _nl and r.norm_last_name = _nf)
     limit 1;
  if found then
    return;
  end if;

  -- Priorité 2 : tolérance d'1 lettre au total, uniquement si un seul élève correspond
  if char_length(_nf) >= 3 and char_length(_nl) >= 3 then
    select count(*) into cnt
      from private.student_roster r
     where (
       char_length(r.norm_first_name) >= 3 and char_length(r.norm_last_name) >= 3
       and (
         (extensions.levenshtein(r.norm_first_name, _nf) + extensions.levenshtein(r.norm_last_name, _nl) <= 1)
         or (extensions.levenshtein(r.norm_first_name, _nl) + extensions.levenshtein(r.norm_last_name, _nf) <= 1)
       )
     );

    if cnt = 1 then
      return query
        select r.id, r.class_track, r.adhesion_status
          from private.student_roster r
         where char_length(r.norm_first_name) >= 3 and char_length(r.norm_last_name) >= 3
           and (
             (extensions.levenshtein(r.norm_first_name, _nf) + extensions.levenshtein(r.norm_last_name, _nl) <= 1)
             or (extensions.levenshtein(r.norm_first_name, _nl) + extensions.levenshtein(r.norm_last_name, _nf) <= 1)
           )
         limit 1;
    end if;
  end if;
end;
$$;

revoke all on function private.find_roster_student(text, text) from public, anon, authenticated;

create or replace function public.sync_profile_with_student_roster()
returns trigger
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  nf text := public.normalize_student_name(new.first_name);
  nl text := public.normalize_student_name(new.last_name);
  matched record;
begin
  if nf <> '' and nl <> '' then
    select * into matched from private.find_roster_student(nf, nl) limit 1;
    if found then
      if new.status is null or new.status = 'pending' then
        new.status := 'approved';
      end if;
      new.adhesion_status := matched.adhesion_status;
      if new.class_track is null or btrim(new.class_track) = '' then
        new.class_track := matched.class_track;
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.claim_student_roster_status(
  _first_name text default null,
  _last_name text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  uid uuid := auth.uid();
  nf text;
  nl text;
  matched record;
  is_bde_admin boolean := false;
begin
  if uid is null then
    return jsonb_build_object('matched', false);
  end if;

  select
    public.normalize_student_name(coalesce(_first_name, p.first_name)),
    public.normalize_student_name(coalesce(_last_name, p.last_name))
  into nf, nl
  from public.profiles p
  where p.id = uid;

  if nf is null or nf = '' or nl is null or nl = '' then
    return jsonb_build_object('matched', false);
  end if;

  select * into matched from private.find_roster_student(nf, nl) limit 1;
  if not found then
    return jsonb_build_object('matched', false);
  end if;

  if (
    (nf in ('juan', 'juanignacio', 'ignacio') and nl = 'ramos') or (nl in ('juan', 'juanignacio', 'ignacio') and nf = 'ramos') or
    (nf in ('lily', 'lilyrose') and nl like 'agaesse%') or (nl in ('lily', 'lilyrose') and nf like 'agaesse%') or
    (nf in ('clem', 'clemence') and nl = 'betron') or (nl in ('clem', 'clemence') and nf = 'betron') or
    (nf = 'ambre' and (nl like 'riccini%' or nl = 'clerc')) or ((nf like 'riccini%' or nf = 'clerc') and nl = 'ambre') or
    (nf = 'martin' and nl = 'besse') or (nl = 'martin' and nf = 'besse') or
    (nf = 'ilana' and nl in ('interligator', 'idomenee')) or (nl = 'ilana' and nf in ('interligator', 'idomenee')) or
    (nf = 'george' and nl = 'malynovskyy') or (nl = 'george' and nf = 'malynovskyy') or
    (nf = 'sacha' and nl = 'naquet') or (nl = 'sacha' and nf = 'naquet')
  ) then
    is_bde_admin := true;
  end if;

  update public.profiles
     set status = 'approved',
         adhesion_status = matched.adhesion_status,
         class_track = coalesce(nullif(btrim(class_track), ''), matched.class_track)
   where id = uid;

  if is_bde_admin then
    insert into public.user_roles (user_id, role)
    values (uid, 'admin')
    on conflict (user_id, role) do nothing;
  end if;

  return jsonb_build_object(
    'matched', true,
    'class_track', matched.class_track,
    'adhesion_status', matched.adhesion_status,
    'is_admin', is_bde_admin
  );
end;
$$;

grant execute on function public.claim_student_roster_status(text, text) to authenticated;

create or replace function public.claim_student_roster_status()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select public.claim_student_roster_status(null::text, null::text);
$$;

grant execute on function public.claim_student_roster_status() to authenticated;

-- 3. Réservation atomique avec vérification stricte du tarif Adhérent / Non-adhérent
create or replace function public.reserve_ticket(_tier uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  t public.ticket_tiers;
  e public.events;
  taken int;
  tier_taken int;
  new_id uuid;
  is_adh boolean := false;
begin
  if auth.uid() is null or not public.is_approved(auth.uid()) then
    raise exception 'NOT_APPROVED';
  end if;

  select coalesce(adhesion_status, false) into is_adh
    from public.profiles
   where id = auth.uid();

  select * into t from public.ticket_tiers where id = _tier;
  if not found then raise exception 'TIER_NOT_FOUND'; end if;

  if t.eligibility = 'adherent' and not is_adh then
    raise exception 'ADHERENT_ONLY';
  end if;
  if t.eligibility = 'non_adherent' and is_adh then
    raise exception 'USE_ADHERENT_TIER';
  end if;

  select * into e from public.events where id = t.event_id and published for update;
  if not found then raise exception 'EVENT_NOT_FOUND'; end if;
  if e.starts_at < now() then raise exception 'EVENT_PAST'; end if;
  if t.sales_end is not null and t.sales_end < now() then raise exception 'TIER_CLOSED'; end if;

  if exists (
    select 1 from public.tickets
     where event_id = e.id and user_id = auth.uid() and status <> 'cancelled'
  ) then
    raise exception 'ALREADY_HAS_TICKET';
  end if;

  select count(*) into taken from public.tickets where event_id = e.id and status <> 'cancelled';
  if e.capacity is not null and taken >= e.capacity then raise exception 'EVENT_FULL'; end if;

  select count(*) into tier_taken from public.tickets where tier_id = t.id and status <> 'cancelled';
  if t.quota is not null and tier_taken >= t.quota then raise exception 'TIER_FULL'; end if;

  insert into public.tickets(event_id, tier_id, user_id, status, paid_at)
    values (
      e.id,
      t.id,
      auth.uid(),
      case when t.price_cents = 0 then 'paid' else 'reserved' end,
      case when t.price_cents = 0 then now() end
    )
    returning id into new_id;
  return new_id;
end;
$$;

revoke all on function public.reserve_ticket(uuid) from public, anon;
grant execute on function public.reserve_ticket(uuid) to authenticated;

-- 4. QR dynamique BDE2 (TOTP dérivé par billet, résistant hors-ligne) + compatibilité BDE1
create or replace function private.qr_ticket_key(_ticket uuid)
returns text
language sql
stable
security definer
set search_path = public, private, extensions
as $$
  select encode(
    extensions.hmac(
      convert_to('BDE2-KEY:' || _ticket::text, 'UTF8'),
      convert_to((select secret from private.qr_secret where id = 1), 'UTF8'),
      'sha256'
    ),
    'hex'
  );
$$;

revoke all on function private.qr_ticket_key(uuid) from public, anon, authenticated;

create or replace function private.qr_sign_v2(_ticket uuid, _win bigint)
returns text
language sql
stable
security definer
set search_path = public, private, extensions
as $$
  select substr(
    encode(
      extensions.hmac(
        convert_to(_win::text, 'UTF8'),
        convert_to(private.qr_ticket_key(_ticket), 'UTF8'),
        'sha256'
      ),
      'hex'
    ),
    1,
    32
  );
$$;

revoke all on function private.qr_sign_v2(uuid, bigint) from public, anon, authenticated;

create or replace function public.ticket_qr_bundle(_ticket uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not exists (
    select 1 from public.tickets
     where id = _ticket and user_id = auth.uid() and status = 'paid'
  ) then
    raise exception 'NOT_AVAILABLE';
  end if;

  return jsonb_build_object(
    'ticket_id', _ticket,
    'key', private.qr_ticket_key(_ticket),
    'server_epoch', floor(extract(epoch from now()))::bigint
  );
end;
$$;

revoke all on function public.ticket_qr_bundle(uuid) from public, anon;
grant execute on function public.ticket_qr_bundle(uuid) to authenticated;

create or replace function public.scan_ticket(_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
declare
  parts text[];
  ver text;
  tid uuid;
  w bigint;
  now_w bigint := floor(extract(epoch from now()) / 30);
  expected_sig text;
  tk public.tickets;
  p public.profiles;
  tier_name text;
  ev_title text;
  student_name text;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'FORBIDDEN';
  end if;

  parts := string_to_array(btrim(coalesce(_token, '')), '.');
  if array_length(parts, 1) <> 4 or parts[1] not in ('BDE1', 'BDE2') then
    return jsonb_build_object('result', 'invalid');
  end if;
  ver := parts[1];

  begin
    tid := parts[2]::uuid;
    w := parts[3]::bigint;
  exception when others then
    return jsonb_build_object('result', 'invalid');
  end;

  expected_sig := case
    when ver = 'BDE2' then private.qr_sign_v2(tid, w)
    else private.qr_sign(tid, w)
  end;

  if expected_sig <> lower(parts[4]) then
    return jsonb_build_object('result', 'invalid');
  end if;

  if w < now_w - 2 or w > now_w + 2 then
    return jsonb_build_object('result', 'expired', 'ticket_id', tid);
  end if;

  select * into tk from public.tickets where id = tid;
  if not found then
    return jsonb_build_object('result', 'invalid');
  end if;

  select * into p from public.profiles where id = tk.user_id;
  select name into tier_name from public.ticket_tiers where id = tk.tier_id;
  select title into ev_title from public.events where id = tk.event_id;
  student_name := btrim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, ''));

  if tk.status = 'used' then
    return jsonb_build_object(
      'result', 'used',
      'ticket_id', tk.id,
      'used_at', tk.used_at,
      'name', student_name,
      'class_track', p.class_track,
      'tier', tier_name,
      'event', ev_title,
      'event_id', tk.event_id
    );
  end if;

  if tk.status <> 'paid' then
    return jsonb_build_object(
      'result', 'unpaid',
      'ticket_id', tk.id,
      'status', tk.status,
      'name', student_name,
      'class_track', p.class_track,
      'tier', tier_name,
      'event', ev_title,
      'event_id', tk.event_id
    );
  end if;

  update public.tickets
     set status = 'used', used_at = now(), used_by = auth.uid()
   where id = tid and status = 'paid'
   returning * into tk;

  if not found then
    return jsonb_build_object('result', 'used', 'ticket_id', tid, 'name', student_name, 'event', ev_title);
  end if;

  return jsonb_build_object(
    'result', 'valid',
    'ticket_id', tk.id,
    'name', student_name,
    'class_track', p.class_track,
    'tier', tier_name,
    'event', ev_title,
    'event_id', tk.event_id,
    'used_at', tk.used_at
  );
end;
$$;

revoke all on function public.scan_ticket(text) from public, anon;
grant execute on function public.scan_ticket(text) to authenticated;

create or replace function public.manual_check_in_ticket(_ticket uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  tk public.tickets;
  p public.profiles;
  tier_name text;
  ev_title text;
  student_name text;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'FORBIDDEN';
  end if;

  select * into tk from public.tickets where id = _ticket;
  if not found then
    return jsonb_build_object('result', 'invalid');
  end if;

  select * into p from public.profiles where id = tk.user_id;
  select name into tier_name from public.ticket_tiers where id = tk.tier_id;
  select title into ev_title from public.events where id = tk.event_id;
  student_name := btrim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, ''));

  if tk.status = 'used' then
    return jsonb_build_object(
      'result', 'used',
      'ticket_id', tk.id,
      'used_at', tk.used_at,
      'name', student_name,
      'class_track', p.class_track,
      'tier', tier_name,
      'event', ev_title,
      'event_id', tk.event_id
    );
  end if;

  if tk.status <> 'paid' then
    return jsonb_build_object(
      'result', 'unpaid',
      'ticket_id', tk.id,
      'status', tk.status,
      'name', student_name,
      'class_track', p.class_track,
      'tier', tier_name,
      'event', ev_title,
      'event_id', tk.event_id
    );
  end if;

  update public.tickets
     set status = 'used', used_at = now(), used_by = auth.uid()
   where id = _ticket and status = 'paid'
   returning * into tk;

  if not found then
    return jsonb_build_object('result', 'used', 'ticket_id', _ticket);
  end if;

  return jsonb_build_object(
    'result', 'valid',
    'ticket_id', tk.id,
    'name', student_name,
    'class_track', p.class_track,
    'tier', tier_name,
    'event', ev_title,
    'event_id', tk.event_id,
    'used_at', tk.used_at
  );
end;
$$;

revoke all on function public.manual_check_in_ticket(uuid) from public, anon;
grant execute on function public.manual_check_in_ticket(uuid) to authenticated;

-- 5. Gestion Admin de la liste des adhérents (CSV sync avec protection homonymes)
create or replace function public.admin_list_roster()
returns table(
  id int,
  class_track text,
  first_name text,
  last_name text,
  norm_first_name text,
  norm_last_name text,
  adhesion_status boolean
)
language plpgsql
stable
security definer
set search_path = public, private
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'FORBIDDEN';
  end if;

  return query
    select
      r.id,
      r.class_track,
      r.first_name,
      r.last_name,
      r.norm_first_name,
      r.norm_last_name,
      r.adhesion_status
    from private.student_roster r
    order by r.class_track, r.last_name, r.first_name;
end;
$$;

revoke all on function public.admin_list_roster() from public, anon;
grant execute on function public.admin_list_roster() to authenticated;

create or replace function public.admin_apply_adherents(
  _roster_ids int[],
  _profile_ids uuid[],
  _replace boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
declare
  roster_updated int := 0;
  profiles_updated int := 0;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'FORBIDDEN';
  end if;

  if _replace then
    update private.student_roster set adhesion_status = false where adhesion_status = true;
    update public.profiles set adhesion_status = false where adhesion_status = true;
  end if;

  if coalesce(array_length(_roster_ids, 1), 0) > 0 then
    update private.student_roster
       set adhesion_status = true
     where id = any(_roster_ids);
    get diagnostics roster_updated = row_count;
  end if;

  if coalesce(array_length(_profile_ids, 1), 0) > 0 then
    update public.profiles
       set adhesion_status = true
     where id = any(_profile_ids);
  end if;

  -- Synchronise tous les comptes déjà inscrits correspondant aux élèves du roster mis à jour
  update public.profiles p
     set adhesion_status = r.adhesion_status
    from private.student_roster r
   where (
     (public.normalize_student_name(p.first_name) = r.norm_first_name and public.normalize_student_name(p.last_name) = r.norm_last_name)
     or (public.normalize_student_name(p.first_name) = r.norm_last_name and public.normalize_student_name(p.last_name) = r.norm_first_name)
   )
   and p.adhesion_status is distinct from r.adhesion_status;

  select count(*) into profiles_updated from public.profiles where adhesion_status = true;

  return jsonb_build_object(
    'roster_updated', roster_updated,
    'active_adherent_profiles', profiles_updated
  );
end;
$$;

revoke all on function public.admin_apply_adherents(int[], uuid[], boolean) from public, anon;
grant execute on function public.admin_apply_adherents(int[], uuid[], boolean) to authenticated;

create or replace function public.admin_upsert_roster_adherent(
  _first_name text,
  _last_name text,
  _class_track text default 'MPSI',
  _adherent boolean default true
)
returns int
language plpgsql
security definer
set search_path = public, private
as $$
declare
  nf text := public.normalize_student_name(_first_name);
  nl text := public.normalize_student_name(_last_name);
  rid int;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'FORBIDDEN';
  end if;
  if nf = '' or nl = '' then
    raise exception 'INVALID_NAME';
  end if;

  insert into private.student_roster (class_track, last_name, first_name, norm_last_name, norm_first_name, adhesion_status, gender)
  values (coalesce(nullif(btrim(_class_track), ''), 'MPSI'), upper(btrim(_last_name)), btrim(_first_name), nl, nf, _adherent, 'M')
  on conflict (norm_first_name, norm_last_name) do update
    set adhesion_status = excluded.adhesion_status,
        class_track = coalesce(nullif(btrim(_class_track), ''), private.student_roster.class_track)
  returning id into rid;

  update public.profiles
     set adhesion_status = _adherent,
         status = case when status = 'pending' then 'approved' else status end
   where (public.normalize_student_name(first_name) = nf and public.normalize_student_name(last_name) = nl)
      or (public.normalize_student_name(first_name) = nl and public.normalize_student_name(last_name) = nf);

  return rid;
end;
$$;

revoke all on function public.admin_upsert_roster_adherent(text, text, text, boolean) from public, anon;
grant execute on function public.admin_upsert_roster_adherent(text, text, text, boolean) to authenticated;

-- 6. Création initiale de l'événement « After-Class #2 — Bal Masqué » (17 décembre 2026) s'il n'existe pas
do $$
declare
  ev_id uuid;
begin
  select id into ev_id
    from public.events
   where starts_at >= '2026-12-17 00:00:00+01'::timestamptz
     and starts_at < '2026-12-18 06:00:00+01'::timestamptz
   limit 1;

  if ev_id is null then
    insert into public.events (title, description, location, starts_at, capacity, published)
    values (
      'After-Class #2 — Bal Masqué',
      'Soirée de fin du premier semestre avant les vacances de Noël. Thème : Bal Masqué — masque ou tenue de soirée recommandée. Réservation nominative et billet QR personnel obligatoire à l''entrée.',
      'Cannes · Lieu communiqué par le BDE',
      '2026-12-17 20:00:00+01'::timestamptz,
      300,
      true
    )
    returning id into ev_id;

    insert into public.ticket_tiers (event_id, name, price_cents, quota, position, eligibility)
    values
      (ev_id, 'Tarif Adhérent BDE', 1000, null, 0, 'adherent'),
      (ev_id, 'Tarif Non-adhérent', 1500, null, 1, 'non_adherent');
  end if;
end;
$$;
