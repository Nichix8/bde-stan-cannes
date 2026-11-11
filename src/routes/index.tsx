import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/bde/SiteHeader";
import { PollList } from "@/components/bde/polls/PollList";
import { useOlympiadesState, useWellbeing } from "@/hooks/use-bde-data";
import { useAuth } from "@/lib/auth";
import {
  computeGeneralStandings,
  createInitialOlympiadesState,
  OLYMPIADES_EVENT_META,
} from "@/lib/olympiades";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes · Olympiades 2A, Votes & Ressources" },
      {
        name: "description",
        content:
          "Espace officiel des étudiants de Stanislas Cannes : Olympiades 2A en direct, formulaires, votes, ressources et forum.",
      },
      {
        property: "og:title",
        content: "BDE Stan Cannes · Olympiades 2A, Votes & Ressources",
      },
      {
        property: "og:description",
        content:
          "Espace officiel des étudiants de Stanislas Cannes : Olympiades 2A en direct, formulaires, votes, ressources et forum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BdeHome,
});

function downloadOlympiadesIcs() {
  const icsData = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BDE Stanislas Cannes//FR",
    "BEGIN:VEVENT",
    "UID:olympiades-2a-20261121@bdestancannes.com",
    "DTSTAMP:20261109T120000Z",
    "DTSTART:20261121T120000Z",
    "DTEND:20261121T183000Z",
    "SUMMARY:Olympiades 2e Annee BDE Stanislas",
    "DESCRIPTION:Tournoi multi-sports 2A (BTS, ECG, PCSI, MPSI, BL) - Accueil 13h00 avec pancartes : Volley (13h30), Foot & Basket simultanes (15h45), Tir a la corde (18h00), Grand Relais (18h40, 3 couloirs) et remise des prix a 19h00. Bareme 3/1/0 pts, min. 2 filles par equipe.",
    "LOCATION:Complexe Sportif Stanislas Cannes",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsData], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "olympiades-2a-bde-stan.ics");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  toast.success("Calendrier (.ics) telecharge.");
}

function BentoDashboard() {
  const { session, access } = useAuth();
  const { data: wellbeingData = [] } = useWellbeing();
  const { data: olympiadesState } = useOlympiadesState();
  const qc = useQueryClient();
  const [submitted, setSubmitted] = useState(false);

  const state = olympiadesState ?? createInitialOlympiadesState();
  const standings = useMemo(() => computeGeneralStandings(state), [state]);
  const completedMatches = useMemo(
    () => state.matches.filter((m) => m.status === "completed").length,
    [state.matches],
  );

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
      <section aria-label="À propos" className="border-b border-border bg-muted/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="max-w-[75ch]">
            <span className="font-medium text-foreground">BDE Stan Cannes</span> est l'espace en ligne du Bureau des Élèves de Stanislas Cannes : événements, billets, votes, boutique et ressources pour les élèves. Consultable sans compte ; la connexion (email ou Google) sert seulement à voter et réserver.
          </p>
          <p className="shrink-0">
            <Link to="/confidentialite" className="underline underline-offset-4 hover:text-foreground">Politique de confidentialité</Link>
            {" · "}
            <Link to="/conditions" className="underline underline-offset-4 hover:text-foreground">Conditions</Link>
          </p>
        </div>
      </section>

      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <div className="reveal grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-sm font-medium text-muted-foreground">
                Samedi 21 novembre · 13h00 – 19h00 (Accueil dès 13h00 avec pancartes, matchs à 13h30)
              </p>
              <h1 className="mt-4 text-balance font-heading text-5xl font-semibold leading-[1.02] tracking-[-0.03em] text-foreground sm:text-7xl">
                Olympiades 2e Année
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
                5 classes, 5 épreuves.{" "}
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <MapPin className="size-4" /> {OLYMPIADES_EVENT_META.venueLabel.split("(")[0]?.trim()}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Button asChild size="lg" className="press rounded-full px-6">
                <Link to="/evenements">
                  Scores et organisation <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="press rounded-full px-5">
                <Link to="/formulaires/$slug" params={{ slug: "benevoles" }}>
                  Formulaire bénévoles
                </Link>
              </Button>
              <Button
                onClick={downloadOlympiadesIcs}
                variant="ghost"
                size="lg"
                className="press rounded-full px-5 text-muted-foreground"
              >
                <Calendar className="mr-1.5 size-4" /> Calendrier (.ics)
              </Button>
            </div>
          </div>

          <div className="reveal mt-16 sm:mt-20" style={{ animationDelay: "80ms" }}>
            <div className="flex items-baseline justify-between border-b border-border pb-3 text-sm">
              <span className="font-medium text-foreground">Classement en direct</span>
              <span className="tabular-nums text-muted-foreground">
                {completedMatches}/{state.matches.length} matchs
              </span>
            </div>
            <ol className="grid grid-cols-5 divide-x divide-border">
              {standings.map((r) => (
                <li key={r.team} className="px-2 py-6 text-center sm:px-4">
                  <div className="text-xs tabular-nums text-muted-foreground">#{r.rank}</div>
                  <div className="mt-1 text-base font-semibold text-foreground sm:text-lg">{r.team}</div>
                  <div className="mt-2 font-heading text-2xl font-semibold tabular-nums text-foreground sm:text-4xl">
                    {r.totalPts}
                  </div>
                </li>
              ))}
            </ol>
          </div>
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
      date: "21 nov.",
      day: "Samedi · 13h00 – 19h00",
      title: "Olympiades 2e Année",
      desc: "BTS, ECG, PCSI, MPSI, BL (160 élèves). Volley 4v4 21 pts, Foot 5v5, Basket 4v4, Tir à la corde, Grand Relais.",
      active: true,
      badge: "Scores & Formulaires",
      href: "/evenements",
    },
    {
      date: "Nov–Déc",
      day: "Boutique",
      title: "Pulls de Promo 2026–2027",
      desc: "Sweat officiel Stanislas Cannes. Choix de la taille et du coloris en ligne.",
      active: false,
      badge: "Commander",
      href: "/boutique",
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
  { to: "/evenements", label: "Événements", text: "Agenda, billets et Olympiades." },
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
