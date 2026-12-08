-- Transactional regression test for the live roster-sync functions.
-- Run against the project database; every simulated change is rolled back.
begin;

create temporary table roster_roles_before on commit drop as
select user_id, role from public.user_roles;

do $$
declare protected_count int;
begin
  select count(*) into protected_count
    from private.student_roster r
   where private.is_protected_adherent(r.norm_first_name, r.norm_last_name);
  if protected_count <> 14 then
    raise exception 'Expected 14 protected roster rows, found %', protected_count;
  end if;
end $$;

-- Simulate a Sheet that incorrectly marks every protected person "Non".
update private.student_roster r set adhesion_status = false
 where private.is_protected_adherent(r.norm_first_name, r.norm_last_name);

update public.profiles p set adhesion_status = false
  from private.student_roster r
 where r.profile_id = p.id
   and private.is_protected_adherent(r.norm_first_name, r.norm_last_name);

select private.apply_roster_rows((
  select jsonb_agg(jsonb_build_object(
    'class', r.class_track,
    'last', r.last_name,
    'first', r.first_name,
    'adherent', false,
    'gender', r.gender,
    'age', coalesce(r.age::text, '')
  ))
  from private.student_roster r
  where private.is_protected_adherent(r.norm_first_name, r.norm_last_name)
));

do $$
begin
  if exists (
    select 1 from private.student_roster r
    where private.is_protected_adherent(r.norm_first_name, r.norm_last_name)
      and not r.adhesion_status
  ) then
    raise exception 'Sheet sync removed a protected roster adhesion';
  end if;

  if exists (
    select 1 from public.profiles p
    join private.student_roster r on r.profile_id = p.id
    where private.is_protected_adherent(r.norm_first_name, r.norm_last_name)
      and not p.adhesion_status
  ) then
    raise exception 'Sheet sync removed a protected profile adhesion';
  end if;

  if exists (
    (select user_id, role from roster_roles_before)
    except
    (select user_id, role from public.user_roles)
  ) or exists (
    (select user_id, role from public.user_roles)
    except
    (select user_id, role from roster_roles_before)
  ) then
    raise exception 'Sheet sync changed user roles';
  end if;
end $$;

-- Automatic account matching must enforce the same protection, even with a bad roster value.
update private.student_roster set adhesion_status = false
 where norm_first_name = 'yann' and norm_last_name = 'walch';

select private.link_profile_to_roster(profile_id, id)
  from private.student_roster
 where norm_first_name = 'yann' and norm_last_name = 'walch'
   and profile_id is not null;

do $$
begin
  if not exists (
    select 1 from public.profiles p
    join private.student_roster r on r.profile_id = p.id
    where r.norm_first_name = 'yann' and r.norm_last_name = 'walch'
      and p.adhesion_status
  ) then
    raise exception 'Automatic matching removed Yann Walch''s protected adhesion';
  end if;
end $$;

rollback;
select 'PASS: protected adhesions survive Sheet sync and user roles are unchanged' as result;
