-- Private circle: every account is approved as soon as it gives a name.
-- Matched in the roster -> adhesion from the Sheet; not matched -> approved as non-adhérent
-- (pays the non-adhérent price) and gets fixed automatically when a later Sheet sync matches it.
create or replace function public.claim_student_roster_status(_first_name text, _last_name text, _class_track text default null)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare uid uuid := auth.uid(); rid int;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  rid := private.best_roster_match(uid, _first_name, _last_name, _class_track);
  if rid is null then
    update public.profiles set status = 'approved'
     where id = uid and status = 'pending';
    return jsonb_build_object('matched', false, 'approved', true, 'adhesion_status',
      coalesce((select adhesion_status from public.profiles where id = uid), false));
  end if;
  return private.link_profile_to_roster(uid, rid);
end $$;
grant execute on function public.claim_student_roster_status(text, text, text) to authenticated;

-- Sheet sync without an admin click (server job, shared secret). Also links accounts
-- that were approved without a match, using the same fuzzy matcher as sign-up.
create or replace function public.system_sync_roster(_rows jsonb, _secret text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare res jsonb; p record; rid int; linked int := 0;
begin
  if _secret is distinct from (select secret from private.payment_secret where id = 1) then raise exception 'FORBIDDEN'; end if;
  res := private.apply_roster_rows(_rows);
  for p in select pr.id, pr.first_name, pr.last_name, pr.class_track from public.profiles pr
            where pr.onboarded and pr.status <> 'rejected'
              and not exists (select 1 from private.student_roster r where r.profile_id = pr.id) loop
    rid := private.best_roster_match(p.id, p.first_name, p.last_name, p.class_track);
    if rid is not null then perform private.link_profile_to_roster(p.id, rid); linked := linked + 1; end if;
  end loop;
  return res || jsonb_build_object('newly_linked', linked);
end $$;
revoke all on function public.system_sync_roster(jsonb, text) from public, authenticated;
grant execute on function public.system_sync_roster(jsonb, text) to anon, authenticated;

-- Approve everyone still waiting.
update public.profiles set status = 'approved' where status = 'pending' and onboarded;
