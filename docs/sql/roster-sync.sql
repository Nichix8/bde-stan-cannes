-- Roster sync from the "BDE 26-27" Google Sheet (one tab per class).
-- The Sheet is the source of truth for class, adhesion, age and gender.
-- Bureau members and explicitly confirmed adherents stay adherents whatever the Sheet says.
alter table private.student_roster add column if not exists age int;

-- These people were explicitly confirmed by the BDE. A Sheet sync may update their
-- class, age or gender, but must never remove adhesion or touch public.user_roles.
create or replace function private.is_protected_adherent(_norm_first text, _norm_last text)
returns boolean language sql immutable set search_path = public, private as $$
  select (_norm_first, _norm_last) in (
    ('juanignacio','ramos'), ('juan','ramos'), ('lilyrose','agaesse'), ('clemence','betron'),
    ('ambre','ricciniclerc'), ('martin','besse'), ('ilana','interligator'),
    ('george','malynovskyy'), ('sacha','naquet'), ('yann','walch'),
    ('lenna','chevallier'), ('gabriel','dompe'), ('nathan','laures'),
    ('arlena','horobec'), ('pauline','verdier'),
    ('louanne','pierre'), ('louane','pierre')
  )
$$;
revoke all on function private.is_protected_adherent(text, text) from public, anon, authenticated;

-- The profile trigger also runs when account matching writes class_track.
-- Keep it from restoring a stale Sheet value over a protected adhesion.
create or replace function public.sync_profile_with_student_roster()
returns trigger language plpgsql security definer set search_path = public, private, extensions as $$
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
      new.adhesion_status := matched.adhesion_status
        or private.is_protected_adherent(nf, nl)
        or private.is_protected_adherent(nl, nf)
        or public.has_role(new.id, 'admin');
      if new.class_track is null or btrim(new.class_track) = '' then
        new.class_track := matched.class_track;
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function private.apply_roster_rows(_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare up int := 0; adh int; prof int;
begin
  insert into private.student_roster (class_track, last_name, first_name, norm_last_name, norm_first_name, adhesion_status, gender, age)
  select r->>'class', coalesce(r->>'last',''), r->>'first',
         public.normalize_student_name(coalesce(r->>'last','')), public.normalize_student_name(r->>'first'),
         case when r->>'class' = 'EXT' then false else coalesce((r->>'adherent')::boolean, false) end,
         case when r->>'class' = 'EXT' then coalesce(r->>'gender','') else coalesce(nullif(r->>'gender',''),'M') end,
         nullif(r->>'age','')::int
    from jsonb_array_elements(_rows) r
   where public.normalize_student_name(r->>'first') <> ''
     and (r->>'class' = 'EXT' or public.normalize_student_name(r->>'last') <> '')
  on conflict (norm_first_name, norm_last_name) do update
    set class_track = excluded.class_track, last_name = excluded.last_name, first_name = excluded.first_name,
        adhesion_status = excluded.adhesion_status, gender = excluded.gender, age = excluded.age;
  get diagnostics up = row_count;

  -- Explicitly confirmed people and every admin remain adherents after every sync (never Non-Stan guests).
  update private.student_roster r set adhesion_status = true
   where r.class_track <> 'EXT'
     and (private.is_protected_adherent(r.norm_first_name, r.norm_last_name)
       or exists (
         select 1 from public.user_roles ur
         where ur.user_id = r.profile_id and ur.role = 'admin'
       ));

  update public.profiles p
     set adhesion_status = r.adhesion_status or public.has_role(p.id, 'admin'),
         class_track = r.class_track,
         age = coalesce(r.age, p.age),
         status = case when p.status = 'pending' then 'approved' else p.status end
    from private.student_roster r
   where r.profile_id = p.id
      or (r.profile_id is null and r.norm_last_name <> '' and (
        (public.normalize_student_name(p.first_name) = r.norm_first_name and public.normalize_student_name(p.last_name) = r.norm_last_name)
        or (public.normalize_student_name(p.first_name) = r.norm_last_name and public.normalize_student_name(p.last_name) = r.norm_first_name)
      ));
  get diagnostics prof = row_count;
  select count(*) into adh from private.student_roster where adhesion_status;
  return jsonb_build_object('rows', up, 'adherents', adh, 'total', (select count(*) from private.student_roster), 'profiles_matched', prof);
end $$;
revoke all on function private.apply_roster_rows(jsonb) from public, anon, authenticated;

create or replace function public.admin_sync_roster(_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'FORBIDDEN'; end if;
  return private.apply_roster_rows(_rows);
end $$;
revoke all on function public.admin_sync_roster(jsonb) from public, anon;
grant execute on function public.admin_sync_roster(jsonb) to authenticated;

-- After-Class Bal Masqué prices.
update public.ticket_tiers t set price_cents = case t.eligibility when 'adherent' then 1300 when 'non_adherent' then 2300 end
  from public.events e where e.id = t.event_id and e.title ilike 'After-Class #2%' and t.eligibility in ('adherent','non_adherent');
