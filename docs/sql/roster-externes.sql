-- "Externes" tab: guests not schooled at Stanislas. class_track = 'EXT', never adherents,
-- last name may be blank (first name only). Sync is an upsert: removing a Sheet row never deletes anyone.

create or replace function private.roster_score(_nf text, _nl text, _cls text, r_nf text, r_nl text, r_cls text)
returns numeric language plpgsql immutable set search_path = public, extensions as $$
declare a text := _nf || _nl; b text := _nl || _nf; full_ text := r_nf || r_nl; s numeric;
begin
  -- Guest row known by first name only: exact first name (either field), stronger with "Pas à Stanislas".
  if r_nl = '' then
    if r_nf <> '' and (_nf = r_nf or _nl = r_nf) then
      return case when _cls = 'EXT' then 0.95 else 0.83 end;
    end if;
    return 0;
  end if;
  if (_nf = r_nf and _nl = r_nl) or (_nf = r_nl and _nl = r_nf) then s := 1;
  elsif length(_nl) >= 3 and length(_nf) >= 2 and (
        (_nf = r_nf and (r_nl like _nl || '%' or r_nl like '%' || _nl or (length(_nl) >= 4 and r_nl like '%' || _nl || '%') or _nl like r_nl || '%' or (length(r_nl) >= 4 and _nl like '%' || r_nl || '%')))
     or (_nl = r_nf and (r_nl like _nf || '%' or r_nl like '%' || _nf))
     or (_nl = r_nl and (r_nf like _nf || '%' or _nf like r_nf || '%'))) then s := 0.95;
  else
    s := greatest(
      (private.tok_sim(_nf, r_nf) + private.tok_sim(_nl, r_nl)) / 2,
      (private.tok_sim(_nl, r_nf) + private.tok_sim(_nf, r_nl)) / 2,
      1 - levenshtein(a, full_)::numeric / greatest(length(a), length(full_), 1),
      1 - levenshtein(b, full_)::numeric / greatest(length(b), length(full_), 1));
  end if;
  if _cls <> '' and private.norm_class(r_cls) = _cls then s := s + 0.1; end if;
  return s;
end $$;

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

  update private.student_roster r set adhesion_status = true
   where r.class_track <> 'EXT' and (private.is_protected_adherent(r.norm_first_name, r.norm_last_name)
      or exists (select 1 from public.user_roles ur where ur.user_id = r.profile_id and ur.role = 'admin'));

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

-- Admin: add a single Non-Stan guest directly from /admin without editing Google Sheets first.
create or replace function public.admin_add_externe(_first_name text, _last_name text default '')
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  fn text := btrim(coalesce(_first_name, ''));
  ln text := btrim(coalesce(_last_name, ''));
  nf text := public.normalize_student_name(fn);
  nl text := public.normalize_student_name(ln);
  rid int;
  relinked int;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'FORBIDDEN'; end if;
  if nf = '' then raise exception 'FIRST_NAME_REQUIRED'; end if;
  insert into private.student_roster (class_track, last_name, first_name, norm_last_name, norm_first_name, adhesion_status, gender, age)
  values ('EXT', ln, fn, nl, nf, false, '', null)
  on conflict (norm_first_name, norm_last_name) do update
    set class_track = 'EXT', last_name = excluded.last_name, first_name = excluded.first_name, adhesion_status = false
  returning id into rid;
  relinked := private.rematch_unlinked();
  return jsonb_build_object('id', rid, 'first_name', fn, 'last_name', ln, 'class_track', 'EXT', 'relinked', relinked);
end $$;
revoke all on function public.admin_add_externe(text, text) from public, anon;
grant execute on function public.admin_add_externe(text, text) to authenticated;
