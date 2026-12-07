-- HelloAsso : paiement des billets. Remplacer __SECRET__ par la valeur de TICKET_PAYMENT_SECRET (.env / secrets de l'hébergeur).
alter table public.tickets add column if not exists payment_ref text;

create table if not exists private.payment_secret (id int primary key default 1 check (id = 1), secret text not null);
insert into private.payment_secret(id, secret) values (1, '__SECRET__')
  on conflict (id) do update set secret = excluded.secret;

-- Appelée uniquement par le serveur (secret partagé) : enregistre l'intention de paiement HelloAsso.
create or replace function public.ticket_attach_payment(_ticket uuid, _ref text, _secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if _secret is distinct from (select secret from private.payment_secret where id = 1) then raise exception 'FORBIDDEN'; end if;
  update public.tickets set payment_ref = _ref where id = _ticket and status = 'reserved';
end $$;

-- Appelée uniquement par le serveur après vérification auprès de HelloAsso : billet -> payé.
create or replace function public.ticket_mark_paid(_ticket uuid, _ref text, _secret text)
returns text language plpgsql security definer set search_path = public as $$
declare tk public.tickets;
begin
  if _secret is distinct from (select secret from private.payment_secret where id = 1) then raise exception 'FORBIDDEN'; end if;
  select * into tk from public.tickets where id = _ticket for update;
  if not found then raise exception 'TICKET_NOT_FOUND'; end if;
  if tk.status in ('paid','used') then return tk.status; end if;
  if tk.status = 'cancelled' then
    -- réservation expirée : on ne rouvre que s'il reste de la place, sinon remboursement manuel
    if exists (select 1 from public.tickets where event_id = tk.event_id and user_id = tk.user_id and status <> 'cancelled') then
      raise exception 'NEEDS_REFUND'; end if;
    if (select count(*) from public.tickets where event_id = tk.event_id and status <> 'cancelled') >=
       coalesce((select capacity from public.events where id = tk.event_id), 2147483647) then
      raise exception 'NEEDS_REFUND'; end if;
  end if;
  update public.tickets set status = 'paid', paid_at = now(), payment_ref = coalesce(_ref, payment_ref) where id = _ticket;
  return 'paid';
end $$;

revoke all on function public.ticket_attach_payment(uuid, text, text), public.ticket_mark_paid(uuid, text, text) from public;
grant execute on function public.ticket_attach_payment(uuid, text, text), public.ticket_mark_paid(uuid, text, text) to anon, authenticated;

-- Les réservations non payées expirent après 30 min pour libérer les places.
create or replace function public.reserve_ticket(_tier uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare t public.ticket_tiers; e public.events; taken int; tier_taken int; new_id uuid; is_adh boolean := false;
begin
  if auth.uid() is null or not public.is_approved(auth.uid()) then raise exception 'NOT_APPROVED'; end if;
  select coalesce(adhesion_status, false) into is_adh from public.profiles where id = auth.uid();
  update public.tickets set status = 'cancelled' where status = 'reserved' and created_at < now() - interval '30 minutes';
  select * into t from public.ticket_tiers where id = _tier;
  if not found then raise exception 'TIER_NOT_FOUND'; end if;
  if t.eligibility = 'adherent' and not is_adh then raise exception 'ADHERENT_ONLY'; end if;
  if t.eligibility = 'non_adherent' and is_adh then raise exception 'USE_ADHERENT_TIER'; end if;
  select * into e from public.events where id = t.event_id and published for update;
  if not found then raise exception 'EVENT_NOT_FOUND'; end if;
  if e.test_only and not (
    public.has_role(auth.uid(), 'admin'::app_role)
    or (auth.jwt() ->> 'email') = 'ignacio@juanignacioramos.com'
  ) then
    raise exception 'EVENT_NOT_FOUND';
  end if;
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
