import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import {
  formatEventDate,
  formatPrice,
  ticketError,
  tierAvailability,
  TICKET_STATUS_LABEL,
  type EventRow,
  type TicketRow,
  type TierRow,
} from "@/lib/ticketing";

export const Route = createFileRoute("/evenements")({
  head: () => ({
    meta: [
      { title: "Événements et billetterie — BDE Stan Cannes" },
      { name: "description", content: "After class et soirées du BDE : réserve ta place et récupère ton billet QR." },
      { property: "og:title", content: "Événements et billetterie — BDE Stan Cannes" },
      { property: "og:description", content: "After class et soirées du BDE : réserve ta place et récupère ton billet QR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EventsPage,
});

const db = supabase as any;

export function useEventsData() {
  return useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const [e, t, c] = await Promise.all([
        db.from("events").select("*").order("starts_at"),
        db.from("ticket_tiers").select("*").order("position"),
        db.rpc("tier_counts"),
      ]);
      if (e.error) throw e.error;
      if (t.error) throw t.error;
      if (c.error) throw c.error;
      return {
        events: (e.data ?? []) as EventRow[],
        tiers: (t.data ?? []) as TierRow[],
        counts: (c.data ?? []) as { tier_id: string; event_id: string; taken: number }[],
      };
    },
  });
}

function EventsPage() {
  const { session, access } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const { data, isLoading, error } = useEventsData();
  const { data: mine = [] } = useQuery<TicketRow[]>({
    queryKey: ["my_tickets", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await db.from("tickets").select("*").eq("user_id", session!.user.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  async function reserve(tierId: string) {
    setBusy(tierId);
    const { error } = await db.rpc("reserve_ticket", { _tier: tierId });
    setBusy(null);
    if (error) return void toast.error(ticketError(error.message));
    toast.success("Place réservée. Retrouve ton billet dans « Mes billets ».");
    qc.invalidateQueries({ queryKey: ["events"] });
    qc.invalidateQueries({ queryKey: ["my_tickets"] });
  }

  const now = new Date();
  const upcoming = (data?.events ?? []).filter((e) => new Date(e.starts_at) >= new Date(now.getTime() - 6 * 3600e3));

  return (
    <ModuleShell
      index="07"
      eyebrow="Agenda et billetterie"
      title="Événements"
      intro="Réserve ta place avec ton compte validé. Ton billet QR apparaît dans « Mes billets » dès que le paiement est confirmé."
    >
      {session ? (
        <Button asChild variant="outline" size="sm"><Link to="/billets">Mes billets</Link></Button>
      ) : null}
      {isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p> : null}
      {error ? <p className="text-sm text-destructive">Impossible de charger les événements.</p> : null}
      {data && !upcoming.length ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-sm text-muted-foreground">Aucun événement publié pour l'instant.</p>
      ) : null}
      <div className="space-y-5">
        {upcoming.map((ev) => {
          const tiers = data!.tiers.filter((t) => t.event_id === ev.id);
          const eventTaken = data!.counts.filter((c) => c.event_id === ev.id).reduce((a, c) => a + Number(c.taken), 0);
          const myTicket = mine.find((t) => t.event_id === ev.id && t.status !== "cancelled");
          return (
            <article key={ev.id} className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold">{ev.title}</h2>
                  {ev.description ? <p className="mt-1 text-sm text-muted-foreground">{ev.description}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" />{formatEventDate(ev.starts_at)}</span>
                    {ev.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{ev.location}</span> : null}
                    {ev.capacity ? <span className="inline-flex items-center gap-1.5"><Users className="size-4" />{Math.max(ev.capacity - eventTaken, 0)} / {ev.capacity} places</span> : null}
                  </div>
                </div>
                {myTicket ? (
                  <Link to="/billets" className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    Ton billet : {TICKET_STATUS_LABEL[myTicket.status]}
                  </Link>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs">
                <div>
                  <strong className="text-foreground">Paiement en ligne via le pot Lydia officiel</strong>
                  <p className="mt-0.5 text-muted-foreground">
                    13 € (Adhérents BDE) · 23 € (Non-Adhérents). Paiement en espèces également possible auprès de la trésorerie du BDE.
                  </p>
                </div>
                <Button asChild size="sm" className="font-semibold text-xs rounded-xl shrink-0">
                  <a
                    href="https://pots.lydia.me/collect/pots?id=69557-afterclass-1"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Payer sur Lydia ↗
                  </a>
                </Button>
              </div>

              {tiers.length ? (
                <ul className="mt-5 divide-y divide-border/70 border-t border-border/70">
                  {tiers.map((t) => {
                    const taken = Number(data!.counts.find((c) => c.tier_id === t.id)?.taken ?? 0);
                    const av = tierAvailability(t, ev, taken, eventTaken, now);
                    return (
                      <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <p className="font-medium">{t.name} · {formatPrice(t.price_cents)}</p>
                          <p className="text-xs text-muted-foreground">
                            {av.open ? (av.left != null ? `${av.left} place(s) restante(s)` : "Places disponibles") : av.reason}
                            {t.sales_end ? ` · jusqu'au ${new Date(t.sales_end).toLocaleDateString("fr-FR")}` : ""}
                          </p>
                        </div>
                        {!session ? (
                          <Button asChild size="sm" variant="outline"><Link to="/connexion">Se connecter</Link></Button>
                        ) : access !== "approved" ? (
                          <span className="text-xs text-muted-foreground">Compte à valider par le BDE</span>
                        ) : (
                          <Button size="sm" disabled={!av.open || !!myTicket || busy === t.id} onClick={() => reserve(t.id)}>
                            {busy === t.id ? "…" : "Réserver"}
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-5 border-t border-border/70 pt-4 text-sm text-muted-foreground">Billetterie bientôt ouverte.</p>
              )}
            </article>
          );
        })}
      </div>
    </ModuleShell>
  );
}
