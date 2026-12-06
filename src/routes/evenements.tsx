import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Clock, MapPin, QrCode, Sparkles, Users } from "lucide-react";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { FinalResults } from "@/components/bde/olympiades/FinalResults";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { AFTERCLASS_BAL_MASQUE_META } from "@/lib/afterclass";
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
      { title: "After-Class Bal Masqué & Événements · BDE Stan Cannes" },
      {
        name: "description",
        content:
          "Réserve ta place pour l'After-Class du 17 décembre (Bal Masqué), récupère ton billet QR personnel et consulte les résultats des Olympiades 2A.",
      },
      { property: "og:title", content: "After-Class Bal Masqué & Événements · BDE Stan Cannes" },
      {
        property: "og:description",
        content:
          "Billetterie QR nominative pour l'After-Class Bal Masqué du 17 décembre et archives Olympiades 2A.",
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
        db.from("events").select("*").eq("published", true).order("starts_at"),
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
  const { session, profile, isAdherent, access } = useAuth();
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
    refetchInterval: 15_000,
  });

  async function reserve(tierId: string) {
    setBusy(tierId);
    const { error } = await db.rpc("reserve_ticket", { _tier: tierId });
    setBusy(null);
    if (error) return void toast.error(ticketError(error.message));
    toast.success("Place réservée ! Retrouve ta réservation et ton QR dans « Mes billets ».");
    qc.invalidateQueries({ queryKey: ["events"] });
    qc.invalidateQueries({ queryKey: ["my_tickets"] });
    qc.invalidateQueries({ queryKey: ["my_tickets_full"] });
  }

  async function cancelTicket(ticketId: string) {
    setBusy(ticketId);
    const { error } = await db.from("tickets").update({ status: "cancelled" }).eq("id", ticketId);
    setBusy(null);
    if (error) return void toast.error("Impossible d'annuler cette réservation.");
    toast.success("Réservation annulée.");
    qc.invalidateQueries({ queryKey: ["events"] });
    qc.invalidateQueries({ queryKey: ["my_tickets"] });
    qc.invalidateQueries({ queryKey: ["my_tickets_full"] });
  }

  const now = new Date();
  const upcoming = (data?.events ?? []).filter(
    (e) => new Date(e.starts_at) >= new Date(now.getTime() - 6 * 3600e3),
  );

  return (
    <ModuleShell
      title="Événements & Billetterie"
      intro="Réserve ta place en un clic pour l'After-Class du 17 décembre. Ton tarif (Adhérent ou Non-adhérent) est appliqué automatiquement."
      aside={
        session ? (
          <Button asChild variant="outline" className="press rounded-full">
            <Link to="/billets">
              <QrCode className="mr-1.5 size-4" />
              Mes billets QR
            </Link>
          </Button>
        ) : (
          <Button asChild className="press rounded-full">
            <Link to="/connexion" search={{ redirect: "/evenements" }}>
              Se connecter
            </Link>
          </Button>
        )
      }
    >
      {/* 1. Billetterie Soirées (After-Class 17 Décembre — Bal Masqué en tête de page) */}
      <section id="afterclass" className="mb-16">
        <div className="mb-6 grid gap-3 rounded-2xl border border-border/80 bg-muted/30 p-4 sm:grid-cols-3 sm:p-5">
          {AFTERCLASS_BAL_MASQUE_META.steps.map((s) => (
            <div key={s.step} className="flex items-start gap-3">
              <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono-meta text-xs font-bold text-primary">
                {s.step}
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{s.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{s.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {session && access === "approved" ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/[0.04] px-4 py-3 text-sm">
            <span>
              Connecté en tant que{" "}
              <strong className="font-semibold">
                {[profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || profile?.email}
              </strong>
              {profile?.class_track ? ` (${profile.class_track})` : ""}
            </span>
            <span className="rounded-full bg-primary/15 px-3 py-0.5 text-xs font-semibold text-primary">
              {isAdherent ? "Statut : Adhérent BDE · Tarif réduit activé" : "Statut : Non-adhérent · Tarif standard"}
            </span>
          </div>
        ) : null}

        {isLoading ? <div className="h-48 animate-pulse rounded-2xl bg-muted" /> : null}
        {error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Impossible de charger les événements. Rafraîchis la page.
          </p>
        ) : null}
        {data && !upcoming.length ? (
          <p className="rounded-xl bg-muted/60 px-6 py-8 text-muted-foreground">
            Aucune soirée ouverte pour l'instant. Les prochaines dates seront annoncées par le bureau.
          </p>
        ) : null}

        <div className="space-y-6">
          {upcoming.map((ev) => {
            const tiers = data!.tiers.filter((t) => t.event_id === ev.id);
            const eventTaken = data!.counts
              .filter((c) => c.event_id === ev.id)
              .reduce((a, c) => a + Number(c.taken), 0);
            const myTicket = mine.find((t) => t.event_id === ev.id && t.status !== "cancelled");
            const myTier = myTicket ? tiers.find((t) => t.id === myTicket.tier_id) : null;
            const isBalMasque = /bal\s*masqu|after/i.test(ev.title + " " + (ev.description ?? ""));

            return (
              <article
                key={ev.id}
                className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs sm:p-8"
              >
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {isBalMasque ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                          <Sparkles className="size-3.5" />
                          {AFTERCLASS_BAL_MASQUE_META.themeBadge}
                        </span>
                      ) : null}
                      <span className="font-mono-meta text-xs font-medium text-muted-foreground">
                        {formatEventDate(ev.starts_at)}
                      </span>
                    </div>

                    <h2 className="mt-3 text-balance font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                      {ev.title}
                    </h2>

                    {ev.description ? (
                      <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {ev.description}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                      {ev.location ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-4 text-primary" />
                          {ev.location}
                        </span>
                      ) : null}
                      {ev.capacity ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="size-4 text-primary" />
                          {Math.max(ev.capacity - eventTaken, 0)} / {ev.capacity} places disponibles
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    {myTicket ? (
                      <div className="rounded-2xl border border-primary/30 bg-primary/[0.04] p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                              {myTicket.status === "paid" || myTicket.status === "used" ? (
                                <CheckCircle2 className="size-4" />
                              ) : (
                                <Clock className="size-4" />
                              )}
                              {TICKET_STATUS_LABEL[myTicket.status]}
                            </span>
                            <h3 className="mt-1 text-xl font-semibold text-foreground">
                              Ta place est enregistrée
                              {myTier ? ` · ${myTier.name} (${formatPrice(myTier.price_cents)})` : ""}
                            </h3>
                          </div>
                        </div>

                        {myTicket.status === "paid" ? (
                          <div className="mt-4 space-y-3">
                            <p className="text-sm text-muted-foreground">
                              Ton paiement est confirmé ! Ton billet QR personnel est actif et prêt pour le contrôle à l'entrée.
                            </p>
                            <Button asChild size="lg" className="press rounded-full">
                              <Link to="/billets">
                                <QrCode className="mr-1.5 size-4" />
                                Ouvrir mon QR code
                              </Link>
                            </Button>
                          </div>
                        ) : myTicket.status === "reserved" ? (
                          <div className="mt-4 space-y-3">
                            <p className="text-sm text-muted-foreground">
                              Ta place est réservée à ton nom. Dès que ton règlement est validé par le BDE, ton QR code s'activera automatiquement dans{" "}
                              <Link to="/billets" className="font-medium text-foreground underline">
                                Mes billets
                              </Link>
                              .
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <Button asChild size="sm" variant="default">
                                <Link to="/billets">Voir ma réservation</Link>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={busy === myTicket.id}
                                onClick={() => cancelTicket(myTicket.id)}
                              >
                                Annuler ma réservation
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-3 text-sm text-muted-foreground">
                            Billet déjà scanné à l'entrée.
                          </p>
                        )}
                      </div>
                    ) : !session ? (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
                          <p className="font-medium text-foreground">
                            Connecte-toi avec ton compte Stanislas pour réserver en 1 clic
                          </p>
                          <p className="mt-1 text-muted-foreground">
                            Ton statut (Adhérent BDE ou Non-adhérent) est reconnu automatiquement avec ton nom et prénom.
                          </p>
                          <Button asChild className="mt-3 rounded-full">
                            <Link to="/connexion" search={{ redirect: "/evenements" }}>
                              Se connecter / Créer mon compte
                            </Link>
                          </Button>
                        </div>
                        <ul className="space-y-2.5">
                          {tiers.map((t) => (
                            <li
                              key={t.id}
                              className="flex items-center justify-between rounded-xl border border-border/70 bg-background px-4 py-3 text-sm"
                            >
                              <span className="font-medium text-foreground">{t.name}</span>
                              <span className="font-heading text-lg font-semibold tabular-nums">
                                {formatPrice(t.price_cents)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : access !== "approved" ? (
                      <div className="rounded-xl border border-border bg-muted/50 p-5 text-sm">
                        <p className="font-semibold text-foreground">Vérification de ton profil élève</p>
                        <p className="mt-1 text-muted-foreground">
                          Assure-toi d'avoir renseigné ton vrai prénom et nom sur ta fiche pour débloquer la réservation immédiate.
                        </p>
                        <Button asChild size="sm" className="mt-3">
                          <Link to="/bienvenue" search={{ redirect: "/evenements" }}>
                            Vérifier mon nom et prénom
                          </Link>
                        </Button>
                      </div>
                    ) : tiers.length ? (
                      <ul className="space-y-3">
                        {tiers.map((t) => {
                          const taken = Number(
                            data!.counts.find((c) => c.tier_id === t.id)?.taken ?? 0,
                          );
                          const av = tierAvailability(t, ev, taken, eventTaken, now, isAdherent);
                          return (
                            <li
                              key={t.id}
                              className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border px-5 py-4 transition-colors ${
                                av.open
                                  ? "border-primary/40 bg-primary/[0.04]"
                                  : "border-border/60 bg-muted/40 opacity-75"
                              }`}
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-base font-semibold text-foreground">{t.name}</p>
                                  <span className="font-heading text-xl font-bold tabular-nums text-foreground">
                                    {formatPrice(t.price_cents)}
                                  </span>
                                  {av.open ? (
                                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                                      Ton tarif
                                    </span>
                                  ) : null}
                                </div>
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
                              <Button
                                size="default"
                                className="rounded-full px-5"
                                variant={av.open ? "default" : "outline"}
                                disabled={!av.open || busy === t.id}
                                onClick={() => reserve(t.id)}
                              >
                                {busy === t.id ? "Réservation…" : av.open ? "Réserver ma place" : "Non applicable"}
                              </Button>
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
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. Résultats & Archive Olympiades 2A */}
      <div className="border-t border-border pt-12">
        <FinalResults />
      </div>
    </ModuleShell>
  );
}
