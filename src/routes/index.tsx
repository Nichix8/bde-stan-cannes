import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Calendar, MapPin, QrCode, Sparkles, Ticket } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/bde/SiteHeader";
import { PollList } from "@/components/bde/polls/PollList";
import { useWellbeing } from "@/hooks/use-bde-data";
import { useAuth } from "@/lib/auth";
import {
  AFTERCLASS_BAL_MASQUE_META,
  computeCountdown,
  downloadAfterclassIcs,
  type CountdownParts,
} from "@/lib/afterclass";
import { OLYMPIADES_2A_FINAL } from "@/lib/olympiades-results";
import { supabase } from "@/lib/supabase";
import { formatEventDate, type EventRow } from "@/lib/ticketing";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes · After-Class Bal Masqué, Billetterie & Vie Étudiante" },
      {
        name: "description",
        content:
          "Espace officiel des étudiants de Stanislas Cannes : After-Class du 17 décembre (Bal Masqué), billets QR, Olympiades 2A, votes et ressources.",
      },
      {
        property: "og:title",
        content: "BDE Stan Cannes · After-Class Bal Masqué (17 décembre)",
      },
      {
        property: "og:description",
        content:
          "Réserve ta place et récupère ton billet QR pour l'After-Class Bal Masqué du 17 décembre.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BdeHome,
});

function useUpcomingAfterclass() {
  return useQuery<EventRow | null>({
    queryKey: ["home_afterclass_event"],
    queryFn: async () => {
      if (!supabase) return null;
      const { data, error } = await (supabase as any)
        .from("events")
        .select("*")
        .eq("published", true)
        .gte("starts_at", new Date(Date.now() - 6 * 3600 * 1000).toISOString())
        .order("starts_at", { ascending: true })
        .limit(1);
      if (error || !data?.length) return null;
      return data[0] as EventRow;
    },
    staleTime: 30_000,
  });
}

function AfterclassCountdown({ targetIso }: { targetIso: string }) {
  const [parts, setParts] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => setParts(computeCountdown(targetIso));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  if (parts?.isLive) {
    return (
      <div className="inline-flex items-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">
        <span className="size-2 animate-pulse rounded-full bg-primary" />
        Ce soir · Présente ton billet QR à l'entrée
      </div>
    );
  }

  const units = [
    { label: "Jours", value: parts ? String(parts.days).padStart(2, "0") : "--" },
    { label: "Heures", value: parts ? String(parts.hours).padStart(2, "0") : "--" },
    { label: "Minutes", value: parts ? String(parts.minutes).padStart(2, "0") : "--" },
    { label: "Secondes", value: parts ? String(parts.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <div aria-label="Compte à rebours avant l'After-Class du 17 décembre" className="grid grid-cols-4 gap-2 sm:gap-3">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-2xl border border-border/80 bg-card px-3 py-3 text-center sm:px-4 sm:py-4"
        >
          <div className="font-heading text-2xl font-bold tabular-nums tracking-tight text-foreground sm:text-4xl">
            {u.value}
          </div>
          <div className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}

function BentoDashboard() {
  const { session, access } = useAuth();
  const { data: afterclassEvent } = useUpcomingAfterclass();
  const { data: wellbeingData = [] } = useWellbeing();
  const qc = useQueryClient();
  const [submitted, setSubmitted] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  const targetStartsAt = afterclassEvent?.starts_at ?? AFTERCLASS_BAL_MASQUE_META.defaultStartsAt;
  const eventLocation = afterclassEvent?.location ?? AFTERCLASS_BAL_MASQUE_META.defaultLocation;
  const eventTitle = afterclassEvent?.title ?? AFTERCLASS_BAL_MASQUE_META.title;

  const averageScore = wellbeingData.length
    ? Math.round(
        (wellbeingData.reduce((s, w) => s + w.score, 0) / wellbeingData.length) *
          10,
      ) / 10
    : null;

  const handleScore = async (score: number) => {
    if (access !== "approved" || !supabase || !session) {
      toast.info("Connecte-toi avec ton compte validé pour noter ta semaine.");
      return;
    }
    setSelectedMood(score);
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const { error } = await (supabase as any).from("wellbeing_entries").insert({
      user_id: session.user.id,
      week_start: d.toISOString().slice(0, 10),
      score,
    });
    if (!error) {
      toast.success("Note enregistrée.");
      setSubmitted(true);
      qc.invalidateQueries({ queryKey: ["wellbeing"] });
    } else {
      setSelectedMood(null);
      toast.error("Erreur : " + error.message);
    }
  };

  const moods = [
    { score: 1, label: "Tendu" },
    { score: 2, label: "Difficile" },
    { score: 3, label: "Moyen" },
    { score: 4, label: "Bien" },
    { score: 5, label: "Top" },
  ];

  return (
    <>
      {/* Annonce principale : After-Class 17 Décembre — Bal Masqué */}
      <section className="border-b border-border/80 bg-background">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
          <div className="reveal grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/[0.06] px-3 py-1 text-xs font-semibold text-primary">
                  <Sparkles className="size-3.5" />
                  {AFTERCLASS_BAL_MASQUE_META.themeBadge}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-primary" />
                  {formatEventDate(targetStartsAt)}
                </span>
              </div>

              <h1 className="mt-4 text-balance font-heading text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-foreground sm:text-6xl">
                {eventTitle}
              </h1>

              <p className="mt-3 max-w-[58ch] text-sm text-muted-foreground sm:text-base">
                {AFTERCLASS_BAL_MASQUE_META.subtitle}
              </p>

              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-primary" />
                  {eventLocation}
                </span>
                <span aria-hidden="true">·</span>
                <span>Tarif Adhérent & Non-adhérent automatique</span>
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Button asChild size="lg" className="press rounded-full px-5">
                  <Link to="/evenements">
                    <Ticket className="mr-1 size-4" />
                    Prendre ma place <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="press rounded-full bg-card px-4">
                  <Link to="/billets">
                    <QrCode className="mr-1.5 size-4" />
                    Mon billet QR
                  </Link>
                </Button>
                <Button
                  onClick={() => {
                    downloadAfterclassIcs({
                      title: eventTitle,
                      startsAt: targetStartsAt,
                      location: eventLocation,
                    });
                    toast.success("Calendrier (.ics) téléchargé.");
                  }}
                  variant="ghost"
                  size="icon"
                  className="press size-10 rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
                  aria-label="Télécharger le calendrier (.ics)"
                  title="Ajouter l'After-Class au calendrier (.ics)"
                >
                  <Calendar className="size-4" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border/80 bg-muted/30 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="workspace-kicker text-muted-foreground">Compte à rebours · 17 décembre</span>
                  <span className="font-mono-meta text-primary">Bal Masqué</span>
                </div>
                <AfterclassCountdown targetIso={targetStartsAt} />
                <p className="mt-3 text-xs text-muted-foreground">
                  1 compte Stanislas = 1 billet QR nominatif. Connecte-toi pour voir automatiquement ton tarif.
                </p>
              </div>
            </div>
          </div>

          {/* Récapitulatif compact : Olympiades 2e Année (21 novembre) */}
          <div className="reveal mt-10 border-t border-border/70 pt-8 sm:mt-12" style={{ animationDelay: "60ms" }}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="workspace-kicker text-muted-foreground">
                Olympiades 2A terminées : <strong className="font-semibold text-foreground">{OLYMPIADES_2A_FINAL.rows[0]!.team} vainqueur</strong> · {OLYMPIADES_2A_FINAL.date}
              </span>
              <Link to="/evenements" className="font-mono-meta tabular-nums text-muted-foreground hover:text-foreground">
                Voir le détail →
              </Link>
            </div>
            <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {OLYMPIADES_2A_FINAL.rows.map((r) => (
                <li
                  key={r.team}
                  className={`rounded-2xl border px-3 py-3.5 text-center transition-colors ${
                    r.rank === 1
                      ? "border-primary/40 bg-primary/[0.04]"
                      : "border-border/80 bg-card"
                  }`}
                >
                  <div className="font-mono-meta text-xs tabular-nums text-muted-foreground">
                    #{r.rank}
                  </div>
                  <div className="mt-1 text-base font-semibold text-foreground">{r.team}</div>
                  <div className="mt-1 font-heading text-2xl font-bold tabular-nums text-foreground">
                    {r.total}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-b border-border/80 bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:px-8">
          <div id="sondages" className="reveal scroll-mt-24 rounded-2xl border border-border/80 bg-card p-6 lg:col-span-7">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Le vote du moment</h2>
              <Link to="/votes" className="text-xs font-medium text-primary hover:underline">
                Tous les votes →
              </Link>
            </div>
            <div className="mt-5">
              <PollList limit={1} openOnly emptyText="Aucun vote en cours." />
            </div>
          </div>

          <div className="reveal flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 lg:col-span-5" style={{ animationDelay: "60ms" }}>
            <div>
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Ta semaine ?</h2>
                {averageScore !== null ? (
                  <span className="font-mono-meta rounded-full bg-muted px-2.5 py-0.5 text-xs tabular-nums text-muted-foreground">
                    Moy. {averageScore}/5
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Note anonyme pour le suivi bien-être du BDE.
              </p>
            </div>
            <div className="mt-6 grid grid-cols-5 gap-2">
              {moods.map((m) => {
                const isSelected = selectedMood === m.score;
                return (
                  <button
                    key={m.score}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleScore(m.score)}
                    className={`press flex flex-col items-center rounded-xl border py-3.5 transition-colors disabled:opacity-60 ${
                      isSelected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background hover:border-primary/40 hover:bg-muted/50"
                    }`}
                  >
                    <span className="font-heading text-lg font-bold tabular-nums">{m.score}</span>
                    <span className="mt-0.5 text-[11px] text-muted-foreground">{m.label}</span>
                  </button>
                );
              })}
            </div>
            {submitted ? (
              <p className="mt-3 text-xs font-medium text-primary">Merci, c'est noté pour cette semaine.</p>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}

function AgendaSection() {
  const milestones = [
    {
      date: "17 déc.",
      day: "Jeudi · Thème : Bal Masqué",
      title: "After-Class #2 — Bal Masqué",
      desc: "Soirée de fin du premier semestre avant les vacances de Noël. Réservation et billet QR en ligne.",
      active: true,
      badge: "Billetterie ouverte",
      href: "/evenements",
    },
    {
      date: "Nov–Déc",
      day: "Boutique",
      title: "Pulls de Promo 2026–2027",
      desc: "Taille, couleur et mot au dos, en ligne.",
      active: true,
      badge: "Commander",
      href: "/formulaires/pull-promo",
    },
    {
      date: "Jan–Mars",
      day: "Semestre 2",
      title: "J-100 Concours, SDE & Olympiades 1A",
      desc: "Goûter J-100 (3 janv.), Soirée Des Étoiles (13-27 janv.) et Olympiades 1A (20 mars).",
      active: false,
      badge: "Calendrier 26–27",
      href: "/evenements",
    },
  ];

  return (
    <section id="agenda" className="bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between">
          <h2 className="reveal text-xl font-semibold tracking-tight sm:text-2xl">À venir</h2>
          <Link to="/evenements" className="text-xs font-medium text-primary hover:underline">
            Voir la billetterie →
          </Link>
        </div>
        <div className="reveal mt-5 grid gap-3 sm:grid-cols-3">
          {milestones.map((m) => (
            <Link
              key={m.title}
              to={m.href}
              className={`group flex flex-col justify-between rounded-2xl border p-5 transition-colors hover:border-primary/40 ${
                m.active ? "border-primary/35 bg-primary/[0.03]" : "border-border/80 bg-card"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-meta text-xs font-semibold tabular-nums text-primary">
                    {m.date}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      m.active ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {m.badge}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{m.day}</p>
              </div>
              <div className="mt-4 flex items-center text-xs font-medium text-muted-foreground group-hover:text-foreground">
                Ouvrir <ArrowRight className="ml-1 size-3.5 transition-transform duration-150 group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BdeHome() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/15">
      <SiteHeader />
      <BentoDashboard />
      <AgendaSection />
      <SiteFooter />
    </main>
  );
}
