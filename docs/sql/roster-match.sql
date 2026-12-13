-- Tolerant matching between accounts and the "BDE 26-27" roster.
-- Handles accents, swapped first/last names, typos, partial compound names and a wrong class.
-- One roster row can be claimed by a single account (student_roster.profile_id).
alter table private.student_roster add column if not exists profile_id uuid unique references auth.users(id) on delete set null;

create or replace function private.norm_class(_c text) returns text language sql immutable set search_path = public, private as $$
  select replace(replace(upper(regexp_replace(coalesce(_c,''), '\s', '', 'g')), 'BTS', 'STS'), 'ECG ', 'ECG')
$$;

-- Similarity of two name parts, also against the start/end of a longer compound part.
create or replace function private.tok_sim(_a text, _b text) returns numeric language sql immutable set search_path = public, extensions as $$
  select case when _a = '' or _b = '' then 0 else greatest(
    1 - levenshtein(_a, _b)::numeric / greatest(length(_a), length(_b)),
    case when length(_a) >= 4 and length(_b) > length(_a) then greatest(
      1 - levenshtein(_a, left(_b, length(_a)))::numeric / length(_a),
      1 - levenshtein(_a, right(_b, length(_a)))::numeric / length(_a)) * 0.97 else 0 end,
    case when length(_b) >= 4 and length(_a) > length(_b) then greatest(
      1 - levenshtein(_b, left(_a, length(_b)))::numeric / length(_b),
      1 - levenshtein(_b, right(_a, length(_b)))::numeric / length(_b)) * 0.97 else 0 end) end
$$;

-- Score of one roster row for the typed names (0..1.1).
create or replace function private.roster_score(_nf text, _nl text, _cls text, r_nf text, r_nl text, r_cls text)
returns numeric language plpgsql immutable set search_path = public, extensions as $$
declare a text := _nf || _nl; b text := _nl || _nf; full_ text := r_nf || r_nl; s numeric;
begin
  if (_nf = r_nf and _nl = r_nl) or (_nf = r_nl and _nl = r_nf) then s := 1;
  elsif length(_nl) >= 3 and length(_nf) >= 2 and (
        (_nf = r_nf and (r_nl like _nl || '%' or r_nl like '%' || _nl or _nl like r_nl || '%'))
     or (_nl = r_nf and (r_nl like _nf || '%' or r_nl like '%' || _nf))
     or (_nl = r_nl and (r_nf like _nf || '%' or _nf like r_nf || '%'))) then s := 0.95;
  else
    s := greatest(
      -- part by part, tolerant to typos and compound names (either order)
      (private.tok_sim(_nf, r_nf) + private.tok_sim(_nl, r_nl)) / 2,
      (private.tok_sim(_nl, r_nf) + private.tok_sim(_nf, r_nl)) / 2,
      1 - levenshtein(a, full_)::numeric / greatest(length(a), length(full_), 1),
      1 - levenshtein(b, full_)::numeric / greatest(length(b), length(full_), 1));
  end if;
  if _cls <> '' and private.norm_class(r_cls) = _cls then s := s + 0.1; end if;
  return s;
end $$;

-- Best unambiguous roster row for an account, or null.
create or replace function private.best_roster_match(_uid uuid, _first text, _last text, _class text)
returns int language plpgsql stable set search_path = public, private as $$
declare nf text := public.normalize_student_name(_first); nl text := public.normalize_student_name(_last);
  cls text := private.norm_class(_class); best record; second_score numeric;
begin
  if nf = '' or nl = '' then return null; end if;
  select r.id, private.roster_score(nf, nl, cls, r.norm_first_name, r.norm_last_name, r.class_track) sc
    into best from private.student_roster r
   where r.profile_id is null or r.profile_id = _uid
   order by sc desc limit 1;
  if best.id is null or best.sc < 0.82 then return null; end if;
  select max(private.roster_score(nf, nl, cls, r.norm_first_name, r.norm_last_name, r.class_track)) into second_score
    from private.student_roster r where r.id <> best.id and (r.profile_id is null or r.profile_id = _uid);
  if second_score is not null and best.sc - second_score < 0.08 then return null; end if;
  return best.id;
end $$;

-- Links an account to a roster row: approved, adhesion, class and age from the Sheet.
create or replace function private.link_profile_to_roster(_uid uuid, _roster int)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare r record;
begin
  update private.student_roster set profile_id = null where profile_id = _uid and id <> _roster;
  update private.student_roster set profile_id = _uid where id = _roster returning * into r;
  update public.profiles p set status = case when p.status = 'rejected' then p.status else 'approved' end,
          adhesion_status = r.adhesion_status
            or private.is_protected_adherent(r.norm_first_name, r.norm_last_name)
            or public.has_role(_uid, 'admin'),
          class_track = r.class_track, age = coalesce(r.age, p.age)
   where p.id = _uid;
  return jsonb_build_object('matched', true, 'class_track', r.class_track, 'adhesion_status', r.adhesion_status);
end $$;
revoke all on function private.link_profile_to_roster(uuid, int) from public, anon, authenticated;

drop function if exists public.claim_student_roster_status(text, text);
create or replace function public.claim_student_roster_status(_first_name text, _last_name text, _class_track text default null)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare uid uuid := auth.uid(); rid int;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  rid := private.best_roster_match(uid, _first_name, _last_name, _class_track);
  if rid is null then
    update public.profiles set status = 'pending' where id = uid and status <> 'approved' and status <> 'rejected';
    return jsonb_build_object('matched', false);
  end if;
  return private.link_profile_to_roster(uid, rid);
end $$;
grant execute on function public.claim_student_roster_status(text, text, text) to authenticated;

-- Admin: closest roster rows for an account.
create or replace function public.admin_roster_candidates(_profile uuid)
returns table(id int, first_name text, last_name text, class_track text, score numeric, taken boolean)
language plpgsql stable security definer set search_path = public, private as $$
declare p record;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'FORBIDDEN'; end if;
  select * into p from public.profiles where profiles.id = _profile;
  return query select r.id, r.first_name, r.last_name, r.class_track,
      round(private.roster_score(public.normalize_student_name(p.first_name), public.normalize_student_name(p.last_name),
        private.norm_class(p.class_track), r.norm_first_name, r.norm_last_name, r.class_track), 2),
      r.profile_id is not null and r.profile_id <> _profile
    from private.student_roster r order by 5 desc limit 4;
end $$;
grant execute on function public.admin_roster_candidates(uuid) to authenticated;

create or replace function public.admin_link_roster(_profile uuid, _roster int)
returns jsonb language plpgsql security definer set search_path = public, private as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'FORBIDDEN'; end if;
  if exists (select 1 from private.student_roster where id = _roster and profile_id is not null and profile_id <> _profile) then
    raise exception 'ROSTER_TAKEN';
  end if;
  return private.link_profile_to_roster(_profile, _roster);
end $$;
grant execute on function public.admin_link_roster(uuid, int) to authenticated;

-- Re-run matching for accounts not linked yet (after each Sheet sync).
create or replace function private.rematch_unlinked() returns int
language plpgsql security definer set search_path = public, private as $$
declare p record; rid int; n int := 0;
begin
  for p in select pr.* from public.profiles pr
            where pr.first_name is not null and pr.last_name is not null and pr.status <> 'rejected'
              and not exists (select 1 from private.student_roster r where r.profile_id = pr.id)
            order by pr.created_at loop
    rid := private.best_roster_match(p.id, p.first_name, p.last_name, p.class_track);
    if rid is not null then perform private.link_profile_to_roster(p.id, rid); n := n + 1; end if;
  end loop;
  return n;
end $$;
revoke all on function private.rematch_unlinked() from public, anon, authenticated;

create or replace function public.admin_sync_roster(_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare res jsonb;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'FORBIDDEN'; end if;
  res := private.apply_roster_rows(_rows);
  return res || jsonb_build_object('relinked', private.rematch_unlinked());
end $$;

select private.rematch_unlinked();
