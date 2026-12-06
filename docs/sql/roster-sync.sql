-- Roster sync from the "BDE 26-27" Google Sheet (one tab per class).
-- The Sheet is the source of truth for class, adhesion, age and gender.
-- Bureau BDE members stay adherents whatever the Sheet says.
alter table private.student_roster add column if not exists age int;

create or replace function private.apply_roster_rows(_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare up int := 0; adh int; prof int;
begin
  insert into private.student_roster (class_track, last_name, first_name, norm_last_name, norm_first_name, adhesion_status, gender, age)
  select r->>'class', r->>'last', r->>'first',
         public.normalize_student_name(r->>'last'), public.normalize_student_name(r->>'first'),
         coalesce((r->>'adherent')::boolean, false), coalesce(nullif(r->>'gender',''),'M'),
         nullif(r->>'age','')::int
    from jsonb_array_elements(_rows) r
   where public.normalize_student_name(r->>'last') <> '' and public.normalize_student_name(r->>'first') <> ''
  on conflict (norm_first_name, norm_last_name) do update
    set class_track = excluded.class_track, last_name = excluded.last_name, first_name = excluded.first_name,
        adhesion_status = excluded.adhesion_status, gender = excluded.gender, age = excluded.age;
  get diagnostics up = row_count;

  -- Bureau BDE: always adherents.
  update private.student_roster set adhesion_status = true
   where (norm_first_name, norm_last_name) in (('juanignacio','ramos'),('juan','ramos'),('lilyrose','agaesse'),('clemence','betron'),
     ('ambre','ricciniclerc'),('martin','besse'),('ilana','interligator'),('george','malynovskyy'),('sacha','naquet'));

  update public.profiles p
     set adhesion_status = r.adhesion_status, class_track = r.class_track,
         status = case when p.status = 'pending' then 'approved' else p.status end
    from private.student_roster r
   where ((public.normalize_student_name(p.first_name) = r.norm_first_name and public.normalize_student_name(p.last_name) = r.norm_last_name)
       or (public.normalize_student_name(p.first_name) = r.norm_last_name and public.normalize_student_name(p.last_name) = r.norm_first_name));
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
