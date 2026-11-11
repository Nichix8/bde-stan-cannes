-- Public, aggregated-only statistics for /stats. Never returns names or ids of people.
-- Groups smaller than 5 are suppressed (value null) where a breakdown could identify someone.
create or replace function public.public_stats()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'generated_at', now(),
    'members', jsonb_build_object(
      'approved', (select count(*) from profiles where status = 'approved'),
      'pending', (select count(*) from profiles where status = 'pending'),
      'adherents', (select count(*) from profiles where status = 'approved' and adhesion_status),
      'by_track', coalesce((select jsonb_agg(jsonb_build_object('track', t, 'count', c) order by c desc)
        from (select coalesce(class_track,'Non renseignée') t, count(*) c from profiles where status='approved' group by 1) s), '[]'::jsonb)
    ),
    'polls', coalesce((select jsonb_agg(p order by p->>'created_at' desc) from (
      select jsonb_build_object(
        'id', po.id, 'title', po.title, 'created_at', po.created_at, 'closed', po.is_closed,
        'public_results', po.public_results,
        'responses', (select count(*) from poll_responses r where r.poll_id = po.id),
        'options', case when po.public_results then (select coalesce(jsonb_agg(jsonb_build_object('label', o.label,
              'votes', (select count(*) from poll_responses r where r.option_id = o.id)) order by o.label), '[]'::jsonb)
            from poll_options o where o.poll_id = po.id) else null end,
        'by_track', (select coalesce(jsonb_agg(jsonb_build_object('track', t, 'count', c)), '[]'::jsonb) from (
            select coalesce(pr.class_track,'Non renseignée') t, count(*) c from poll_responses r
            join profiles pr on pr.id = r.user_id where r.poll_id = po.id group by 1 having count(*) >= 5) s)
      ) p from polls po) x), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object(
        'title', e.title, 'starts_at', e.starts_at, 'capacity', e.capacity,
        'reserved', (select count(*) from tickets t where t.event_id = e.id and t.status <> 'cancelled'),
        'paid', (select count(*) from tickets t where t.event_id = e.id and t.status in ('paid','used')),
        'scanned', (select count(*) from tickets t where t.event_id = e.id and t.status = 'used'),
        'tiers', (select coalesce(jsonb_agg(jsonb_build_object('name', ti.name, 'price_cents', ti.price_cents, 'quota', ti.quota,
            'sold', (select count(*) from tickets t where t.tier_id = ti.id and t.status <> 'cancelled')) order by ti.position), '[]'::jsonb)
            from ticket_tiers ti where ti.event_id = e.id)
      ) order by e.starts_at) from events e where e.published), '[]'::jsonb),
    'shop', jsonb_build_object(
      'orders', (select count(*) from hoodie_orders where status <> 'cancelled'),
      'by_status', coalesce((select jsonb_object_agg(status, c) from (select status, count(*) c from hoodie_orders group by 1) s), '{}'::jsonb),
      'by_size', coalesce((select jsonb_object_agg(size, c) from (select size, count(*) c from hoodie_orders where status <> 'cancelled' group by 1) s), '{}'::jsonb),
      'by_color', coalesce((select jsonb_object_agg(color, c) from (select color, count(*) c from hoodie_orders where status <> 'cancelled' group by 1) s), '{}'::jsonb)
    ),
    'wellbeing', coalesce((select jsonb_agg(jsonb_build_object('week', week_start,
        'avg', case when n >= 5 then round(a, 2) else null end, 'count', n) order by week_start)
      from (select week_start, avg(score) a, count(*) n from wellbeing_entries group by 1) s), '[]'::jsonb),
    'resources', jsonb_build_object(
      'total', (select count(*) from resources where subject <> '__OLYMPIADES_2A_STATE__'),
      'by_track', coalesce((select jsonb_object_agg(track, c) from (select coalesce(track,'—') track, count(*) c from resources where subject <> '__OLYMPIADES_2A_STATE__' group by 1) s), '{}'::jsonb),
      'by_subject', coalesce((select jsonb_object_agg(subject, c) from (select coalesce(subject,'—') subject, count(*) c from resources where subject <> '__OLYMPIADES_2A_STATE__' group by 1) s), '{}'::jsonb)
    ),
    'forum', jsonb_build_object(
      'total', (select count(*) from forum_posts),
      'anonymous', (select count(*) from forum_posts where anonymous),
      'by_week', coalesce((select jsonb_agg(jsonb_build_object('week', w, 'count', c) order by w)
        from (select date_trunc('week', created_at)::date w, count(*) c from forum_posts group by 1) s), '[]'::jsonb)
    )
  );
$$;
revoke all on function public.public_stats() from public;
grant execute on function public.public_stats() to anon, authenticated;
