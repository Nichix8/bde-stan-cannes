import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { MapPin, Users } from "lucide-react";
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
  staticData: { sitemap: true },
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
      title="Événements"
      intro="Les Olympiades en direct, les soirées et ta place en un clic. Ton billet QR t'attend dans Mes billets."
      aside={session ? <Button asChild variant="outline" className="press rounded-full"><Link to="/billets">Mes billets</Link></Button> : null}
    >
      {/* Olympiades 2A Live Hub & Native Forms */}
      <OlympiadesHub />

      {/* Billetterie Événements */}
      <section>
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Soirées et sorties</h2>
          <p className="mt-2 text-muted-foreground">Réservation nominative, billet QR personnel.</p>
        </div>

        {isLoading ? (
          <div className="h-40 animate-pulse rounded-xl bg-muted" />
        ) : null}
        {error ? (
          <p className="text-sm text-destructive">
            Impossible de charger les événements.
          </p>
        ) : null}
        {data && !upcoming.length ? (
          <p className="rounded-xl bg-muted/60 px-6 py-8 text-muted-foreground">
            Aucune soirée en vente pour l'instant. Les prochaines dates seront annoncées par le bureau.
          </p>
        ) : null}

        <div className="divide-y divide-border border-y border-border">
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
                className="grid gap-8 py-10 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <div>
                    <p className="font-heading text-lg font-medium tabular-nums text-muted-foreground">{formatEventDate(ev.starts_at)}</p>
                    <h3 className="mt-2 text-balance text-3xl font-semibold tracking-tight">
                      {ev.title}
                    </h3>
                    {ev.description ? (
                      <p className="mt-3 max-w-[50ch] text-muted-foreground">
                        {ev.description}
                      </p>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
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
                      className="mt-5 inline-flex rounded-md bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
                    >
                      Billet : {TICKET_STATUS_LABEL[myTicket.status]}
                    </Link>
                  ) : null}
                </div>
                <div className="lg:col-span-7">
                {tiers.length ? (
                  <ul className="space-y-3">
                    {tiers.map((t) => {
                      const taken = Number(
                        data!.counts.find((c) => c.tier_id === t.id)?.taken ?? 0,
                      );
                      const av = tierAvailability(t, ev, taken, eventTaken, now);
                      return (
                        <li
                          key={t.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-muted/60 px-5 py-4"
                        >
                          <div>
                            <p className="text-base font-medium">
                              {t.name} <span className="ml-2 font-heading text-xl font-semibold tabular-nums">{formatPrice(t.price_cents)}</span>
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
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
                            <span className="text-sm text-muted-foreground">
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
                  <p className="rounded-xl bg-muted/60 px-5 py-6 text-muted-foreground">
                    Billetterie bientôt ouverte.
                  </p>
                )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </ModuleShell>
  );
}
