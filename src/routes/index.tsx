import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/bde/SiteHeader";
import { PollList } from "@/components/bde/polls/PollList";
import { useWellbeing } from "@/hooks/use-bde-data";
import { useAuth } from "@/lib/auth";
import { OLYMPIADES_2A_FINAL } from "@/lib/olympiades-results";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes · Pull de promo, Votes & Ressources" },
      {
        name: "description",
        content:
          "Espace officiel des étudiants de Stanislas Cannes : pull de promo, événements, votes, ressources et forum.",
      },
      {
        property: "og:title",
        content: "BDE Stan Cannes · Pull de promo, Votes & Ressources",
      },
      {
        property: "og:description",
        content:
          "Espace officiel des étudiants de Stanislas Cannes : pull de promo, événements, votes, ressources et forum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BdeHome,
});

function BentoDashboard() {
  const { session, access } = useAuth();
  const { data: wellbeingData = [] } = useWellbeing();
  const qc = useQueryClient();
  const [submitted, setSubmitted] = useState(false);

  const winner = OLYMPIADES_2A_FINAL.rows[0]!;

  const averageScore = wellbeingData.length
    ? Math.round(
        (wellbeingData.reduce((s, w) => s + w.score, 0) / wellbeingData.length) *
          10,
      ) / 10
    : null;

  const handleScore = async (score: number) => {
    if (access !== "approved" || !supabase || !session) {
      toast.info("Connecte-toi avec ton compte valide pour noter ta semaine.");
      return;
    }
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const { error } = await (supabase as any).from("wellbeing_entries").insert({
      user_id: session.user.id,
      week_start: d.toISOString().slice(0, 10),
      score,
    });
    if (!error) {
      toast.success("Note enregistree.");
      setSubmitted(true);
      qc.invalidateQueries({ queryKey: ["wellbeing"] });
    } else {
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
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
          <div className="reveal grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="text-balance font-heading text-5xl font-semibold leading-[1.02] tracking-[-0.03em] text-foreground sm:text-7xl">
                Pull de promo
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
                Choisis ta taille, ta couleur et le mot au dos. Une minute, sans compte.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Button asChild size="lg" className="press rounded-full px-6">
                <Link to="/formulaires/$slug" params={{ slug: "pull-promo" }}>
                  Commander mon pull <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            </div>
          </div>
          <Link
            to="/evenements"
            hash="olympiades-resultats"
            className="reveal group mt-14 flex items-baseline justify-between gap-4 border-y border-border py-5 text-base"
            style={{ animationDelay: "80ms" }}
          >
            <span>
              Olympiades 2A terminées : <strong className="font-semibold">{winner.team} vainqueur</strong>
              <span className="text-muted-foreground"> · {winner.total} pts</span>
            </span>
            <span className="shrink-0 text-sm text-muted-foreground group-hover:text-foreground">Résultats →</span>
          </Link>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div id="sondages" className="reveal scroll-mt-24 lg:col-span-7">
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Le vote du moment</h2>
              <Link to="/votes" className="text-sm text-muted-foreground hover:text-foreground">
                Tous les votes →
              </Link>
            </div>
            <div className="mt-8">
              <PollList limit={1} openOnly emptyText="Aucun vote en cours. Les anciens résultats sont dans les archives." />
            </div>
          </div>

          <div className="reveal lg:col-span-5" style={{ animationDelay: "80ms" }}>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ta semaine ?</h2>
            <p className="mt-3 text-muted-foreground">
              Une note anonyme, pour que le BDE sache comment va la prépa.
              {averageScore !== null ? ` Moyenne : ${averageScore}/5.` : ""}
            </p>
            <div className="mt-8 grid grid-cols-5 gap-2">
              {moods.map((m) => (
                <button
                  key={m.score}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleScore(m.score)}
                  className="press flex flex-col items-center rounded-xl border border-border bg-background py-4 transition-colors hover:border-foreground/40 disabled:opacity-50"
                >
                  <span className="font-heading text-xl font-semibold tabular-nums">{m.score}</span>
                  <span className="mt-1 text-[11px] text-muted-foreground">{m.label}</span>
                </button>
              ))}
            </div>
            {submitted ? (
              <p className="mt-3 text-sm text-muted-foreground">Merci, c'est noté pour cette semaine.</p>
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
      date: "Nov–Déc",
      day: "Boutique",
      title: "Pulls de Promo 2026–2027",
      desc: "Taille, couleur et mot au dos, en ligne.",
      active: true,
      badge: "Commander",
      href: "/formulaires/pull-promo",
    },
    {
      date: "17 déc.",
      day: "Jeudi",
      title: "After-Class #2",
      desc: "Soirée de fin du premier semestre avant les vacances de Noël.",
      active: false,
      badge: "À venir",
      href: "/evenements",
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
    <section id="agenda" className="border-b border-border bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="reveal text-2xl font-semibold tracking-tight sm:text-3xl">À venir</h2>
        <ul className="reveal mt-8 divide-y divide-border border-y border-border">
          {milestones.map((m) => (
            <li key={m.title}>
              <Link
                to={m.href}
                className="group grid grid-cols-[5.5rem_1fr_auto] items-baseline gap-4 py-6 sm:grid-cols-[9rem_1fr_auto] sm:gap-8"
              >
                <span className="font-heading text-lg font-semibold tabular-nums sm:text-xl">{m.date}</span>
                <span>
                  <span className="block text-lg font-medium text-foreground transition-colors group-hover:text-primary">
                    {m.title}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{m.day}</span>
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function BdeHome() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased selection:bg-muted">
      <SiteHeader />
      <BentoDashboard />
      <AgendaSection />
      <QuickAccess />
      <SiteFooter />
    </main>
  );
}

const quickLinks = [
  { to: "/evenements", label: "Événements", text: "Agenda, billets et résultats." },
  { to: "/votes", label: "Votes", text: "Sondages et décisions du BDE." },
  { to: "/boutique", label: "Boutique", text: "Le pull BDE et tes commandes." },
  { to: "/ressources", label: "Ressources", text: "Cours et fiches par filière." },
  { to: "/stats", label: "Stats", text: "Les chiffres du BDE et des Olympiades." },
  { to: "/forum", label: "Forum", text: "Questions, idées, entraide." },
  { to: "/galerie", label: "Galerie", text: "Les photos des soirées." },
] as const;

function QuickAccess() {
  return (
    <section className="border-b border-border bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Tout le BDE</h2>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {quickLinks.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="group flex items-center justify-between gap-6 py-5 transition-colors hover:text-primary"
              >
                <span className="text-lg font-medium">{l.label}</span>
                <span className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="hidden sm:inline">{l.text}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
