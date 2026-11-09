import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { OlympiadesHub } from "@/components/bde/olympiades/OlympiadesHub";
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
      { title: "Olympiades 2A & Événements · BDE Stan Cannes" },
      {
        name: "description",
        content:
          "Scores en direct Olympiades 2A, formulaires bénévoles et capitaines, et billetterie BDE.",
      },
      { property: "og:title", content: "Olympiades 2A & Événements · BDE Stan Cannes" },
      {
        property: "og:description",
        content:
          "Scores en direct Olympiades 2A, formulaires bénévoles et capitaines, et billetterie BDE.",
      },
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
      const { data, error } = await db
        .from("tickets")
        .select("*")
        .eq("user_id", session!.user.id);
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
  const upcoming = (data?.events ?? []).filter(
    (e) => new Date(e.starts_at) >= new Date(now.getTime() - 6 * 3600e3),
  );

  return (
    <ModuleShell
      title="Événements & Olympiades 2A"
      intro="Scores en direct sur 500 points, inscriptions bénévoles 1A / capitaines 2A et billetterie QR."
    >
      {/* Olympiades 2A Live Hub & Native Forms */}
      <OlympiadesHub />

      {/* Billetterie Événements */}
      <section className="space-y-4 border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Billetterie QR : Soirées & Sorties
            </h2>
            <p className="text-xs text-muted-foreground">
              Réservations nominatives avec billet QR dans « Mes billets ».
            </p>
          </div>
          {session ? (
            <Button asChild variant="outline" size="sm">
              <Link to="/billets">Mes billets</Link>
            </Button>
          ) : null}
        </div>

        {isLoading ? (
          <p className="text-xs text-muted-foreground">Chargement…</p>
        ) : null}
        {error ? (
          <p className="text-xs text-destructive">
            Impossible de charger les événements.
          </p>
        ) : null}
        {data && !upcoming.length ? (
          <p className="rounded-lg border border-dashed border-border p-5 text-xs text-muted-foreground">
            Aucune billetterie externe ouverte en ce moment. Les inscriptions Olympiades 2A sont disponibles dans les onglets ci-dessus.
          </p>
        ) : null}

        <div className="space-y-4">
          {upcoming.map((ev) => {
            const tiers = data!.tiers.filter((t) => t.event_id === ev.id);
            const eventTaken = data!.counts
              .filter((c) => c.event_id === ev.id)
              .reduce((a, c) => a + Number(c.taken), 0);
            const myTicket = mine.find(
              (t) => t.event_id === ev.id && t.status !== "cancelled",
            );
            return (
              <article
                key={ev.id}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold">
                      {ev.title}
                    </h3>
                    {ev.description ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {ev.description}
                      </p>
                    ) : null}
                    <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" />
                        {formatEventDate(ev.starts_at)}
                      </span>
                      {ev.location ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-3.5" />
                          {ev.location}
                        </span>
                      ) : null}
                      {ev.capacity ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="size-3.5" />
                          {Math.max(ev.capacity - eventTaken, 0)} / {ev.capacity} places
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {myTicket ? (
                    <Link
                      to="/billets"
                      className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                    >
                      Billet : {TICKET_STATUS_LABEL[myTicket.status]}
                    </Link>
                  ) : null}
                </div>

                {tiers.length ? (
                  <ul className="mt-4 divide-y divide-border/70 border-t border-border/70">
                    {tiers.map((t) => {
                      const taken = Number(
                        data!.counts.find((c) => c.tier_id === t.id)?.taken ?? 0,
                      );
                      const av = tierAvailability(t, ev, taken, eventTaken, now);
                      return (
                        <li
                          key={t.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {t.name} · {formatPrice(t.price_cents)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {av.open
                                ? av.left != null
                                  ? `${av.left} place(s) restante(s)`
                                  : "Places disponibles"
                                : av.reason}
                              {t.sales_end
                                ? ` · jusqu'au ${new Date(t.sales_end).toLocaleDateString("fr-FR")}`
                                : ""}
                            </p>
                          </div>
                          {!session ? (
                            <Button asChild size="sm" variant="outline">
                              <Link to="/connexion">Se connecter</Link>
                            </Button>
                          ) : access !== "approved" ? (
                            <span className="text-xs text-muted-foreground">
                              Compte à valider par le BDE
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              disabled={!av.open || !!myTicket || busy === t.id}
                              onClick={() => reserve(t.id)}
                            >
                              {busy === t.id ? "…" : "Réserver"}
                            </Button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-4 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                    Billetterie bientôt ouverte.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </ModuleShell>
  );
}
