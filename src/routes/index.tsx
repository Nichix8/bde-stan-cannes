import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Download,
  Heart,
  Instagram,
  MapPin,
  Menu,
  MessageSquare,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  DEFAULT_BENTO_BLOCK_CONFIGS,
  sortBlocksByPriority,
} from "@/lib/dashboard-priority";
import { Button } from "@/components/ui/button";
import { BdeLogo } from "@/components/bde/BdeLogo";
import { AuthButton } from "@/components/bde/AuthButton";
import { PollList } from "@/components/bde/polls/PollList";
import { DriveGallery } from "@/components/bde/gallery/DriveGallery";
import {
  useForumPosts,
  useOlympiadesState,
  useResources,
  useWellbeing,
} from "@/hooks/use-bde-data";
import { useAuth } from "@/lib/auth";
import {
  mockGallery,
  mockPosts,
  mockResources,
  tracks,
  type Track,
} from "@/lib/bde-modules-mock";
import {
  computeGeneralStandings,
  createInitialOlympiadesState,
  OLYMPIADES_EVENT_META,
} from "@/lib/olympiades";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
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
    "DTEND:20261121T173000Z",
    "SUMMARY:Olympiades 2e Annee BDE Stanislas",
    "DESCRIPTION:Tournoi inter-filieres 2A (MP, PSI, ECG2, BL2, STS2) sur 500 points : Football 5v5, Basketball 4v4, Volleyball 6v6, Ping-Pong, Relais 4x100m, Tir a la corde.",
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

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAdmin } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3"
          aria-label="BDE Stan Cannes, accueil"
        >
          <BdeLogo className="h-7 w-auto max-w-[140px] sm:max-w-[155px]" />
          <span className="hidden rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-block">
            Stanislas Cannes
          </span>
        </Link>

        <nav
          className="hidden items-center gap-5 lg:flex"
          aria-label="Navigation principale"
        >
          <Link
            to="/evenements"
            className="flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            <span className="inline-flex size-2 rounded-full bg-emerald-500" />
            Olympiades 2A
          </Link>
          <a
            href="#agenda"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Agenda
          </a>
          <Link
            to="/boutique"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Boutique
          </Link>
          <Link
            to="/votes"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Votes
          </Link>
          <Link
            to="/ressources"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Ressources
          </Link>
          <Link
            to="/forum"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Forum
          </Link>
          <Link
            to="/galerie"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Galerie
          </Link>
          {isAdmin ? (
            <Link
              to="/admin"
              className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              Admin
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2.5">
          <AuthButton />
          <Button
            asChild
            size="sm"
            variant="default"
            className="hidden font-semibold sm:inline-flex"
          >
            <Link to="/evenements">Formulaires 2A / 1A</Link>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Ouvrir le menu de navigation"
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </div>

      {mobileMenuOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-50 lg:hidden" id="mobile-menu">
              <div
                className="fixed inset-0 bg-black/60"
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                className="fixed inset-y-0 right-0 z-50 w-full max-w-[300px] border-l border-border bg-card p-6"
                style={{ backgroundColor: "var(--card)" }}
              >
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span className="font-heading text-sm font-semibold text-foreground">
                    Menu BDE
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Fermer le menu"
                  >
                    <X className="size-5" />
                  </Button>
                </div>

                <nav className="mt-5 space-y-1.5" aria-label="Navigation mobile">
                  <Link
                    to="/evenements"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    <span className="size-2 rounded-full bg-emerald-500" />
                    Olympiades 2A & Formulaires
                  </Link>
                  <Link
                    to="/boutique"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Pulls de Promo
                  </Link>
                  <Link
                    to="/votes"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Votes & Scrutins
                  </Link>
                  <Link
                    to="/ressources"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Ressources & Colloscope
                  </Link>
                  <Link
                    to="/forum"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Forum
                  </Link>
                  <Link
                    to="/galerie"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Galerie Photos
                  </Link>
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-md bg-primary/10 px-3 py-2 text-sm font-semibold text-primary"
                    >
                      Administration BDE
                    </Link>
                  ) : null}
                </nav>
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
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

  const mainBlocks = sortBlocksByPriority([
    {
      id: "olympiades",
      priority: DEFAULT_BENTO_BLOCK_CONFIGS.olympiades.priority,
      render: () => (
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                  Olympiades 2e Année · MP, PSI, ECG2, BL2, STS2
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Samedi 21 novembre · 13h00 à 18h30
                  </span>
                  <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-foreground">
                    5 filières · 6 épreuves · 500 pts
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 shrink-0" />{" "}
                    {OLYMPIADES_EVENT_META.venueLabel}
                  </span>
                </div>
              </div>

              <div className="text-left sm:shrink-0 sm:text-right">
                <p className="text-xs font-medium text-muted-foreground">
                  Pack Athlète (Talón Plata inclus)
                </p>
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  3 €{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (adh.)
                  </span>{" "}
                  · 5 €{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (non-adh.)
                  </span>
                </p>
              </div>
            </div>

            {/* Live Standings Bar */}
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">
                  Classement Général Live (/500 pts)
                </span>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {completedMatches}/{state.matches.length} matchs joués
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {standings.map((r) => (
                  <div
                    key={r.team}
                    className="rounded-md border border-border bg-card px-2 py-2 text-center"
                  >
                    <div className="text-xs font-semibold tabular-nums text-foreground">
                      #{r.rank} {r.team}
                    </div>
                    <div className="mt-0.5 text-xs font-bold tabular-nums text-primary">
                      {r.totalPts}{" "}
                      <span className="font-normal text-muted-foreground">
                        pts
                      </span>
                    </div>
                    <div className="text-[10px] tabular-nums text-muted-foreground">
                      {r.meta.studentsCount} él.
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  asChild
                  size="sm"
                  className="rounded-md bg-foreground text-xs font-semibold text-background transition-transform duration-150 ease-out hover:opacity-90 active:scale-[0.98]"
                >
                  <Link to="/evenements">Scores Live & Formulaires →</Link>
                </Button>
                <Button
                  onClick={downloadOlympiadesIcs}
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs font-semibold transition-transform duration-150 ease-out active:scale-[0.98]"
                >
                  <Calendar className="mr-1.5 size-3.5" /> .ics
                </Button>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Foot 5v5 · Basket 4v4 · Volley 6v6 · Ping-Pong · Relais 4x100m · Corde
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "poll",
      priority: DEFAULT_BENTO_BLOCK_CONFIGS.poll.priority,
      render: () => (
        <div
          id="sondages"
          className="scroll-mt-24 rounded-lg border border-border bg-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="text-sm font-semibold text-foreground">
              Consultations & Votes
            </h2>
            <Link
              to="/votes"
              className="text-xs font-semibold text-foreground underline underline-offset-4 hover:opacity-80"
            >
              Tous les scrutins →
            </Link>
          </div>
          <div className="mt-4">
            <PollList limit={1} />
          </div>
        </div>
      ),
    },
  ]);

  const sidebarBlocks = sortBlocksByPriority([
    {
      id: "next_event",
      priority: DEFAULT_BENTO_BLOCK_CONFIGS.next_event.priority,
      render: () => (
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-sm font-semibold text-foreground">
              Formulaires Olympiades
            </h2>
            <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">
              21 nov.
            </span>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className="rounded-md border border-border bg-muted/30 p-3">
              <p className="font-semibold text-foreground">
                1. Bénévoles & Arbitres 1A (MPSI, PCSI, ECG1, BL1, STS1)
              </p>
              <p className="mt-0.5 text-muted-foreground">
                6 divisions SEVEN (Arbitrage, Son, Point de Vente, Buvette). Repas Talón de Plata offert.
              </p>
            </div>
            <div className="rounded-md border border-border bg-muted/30 p-3">
              <p className="font-semibold text-foreground">
                2. Capitaines 2A (MP, PSI, ECG2, BL2, STS2)
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Enregistrement des référents par sport et du quatuor Relais 4x100m.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full rounded-md text-xs font-semibold transition-transform duration-150 ease-out active:scale-[0.98]"
            >
              <Link to="/evenements">Remplir un formulaire →</Link>
            </Button>
          </div>
        </div>
      ),
    },
    {
      id: "wellbeing",
      priority: DEFAULT_BENTO_BLOCK_CONFIGS.wellbeing.priority,
      render: () => (
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="size-4 text-foreground" />
              <h2 className="text-sm font-semibold text-foreground">
                Pouls de la Semaine
              </h2>
            </div>
            <span className="text-xs font-semibold tabular-nums text-muted-foreground">
              {averageScore !== null ? `${averageScore} / 5` : "Ouvert"}
            </span>
          </div>

          <div className="mt-3 flex justify-between gap-1.5">
            {[
              { score: 1, label: "Tendu" },
              { score: 2, label: "Difficile" },
              { score: 3, label: "Moyen" },
              { score: 4, label: "Bien" },
              { score: 5, label: "Top" },
            ].map((m) => (
              <button
                key={m.score}
                type="button"
                disabled={submitted}
                onClick={() => handleScore(m.score)}
                className="flex flex-1 flex-col items-center rounded-md border border-border bg-background py-2 text-center transition-colors hover:border-foreground/50 hover:bg-muted active:scale-[0.98] disabled:opacity-50"
              >
                <span className="text-sm font-semibold tabular-nums text-foreground">
                  {m.score}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {m.label}
                </span>
              </button>
            ))}
          </div>
          {submitted ? (
            <p className="mt-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Note enregistrée pour cette semaine.
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: "reperes",
      priority: DEFAULT_BENTO_BLOCK_CONFIGS.reperes.priority,
      render: () => (
        <div className="rounded-lg border border-border bg-muted/30 p-4 text-xs">
          <p className="font-semibold text-foreground">
            Repères Opérationnels
          </p>
          <ul className="mt-2 space-y-1.5 text-muted-foreground">
            <li>
              • <strong>Check-in 2A</strong> : Samedi 21 nov. à 13h00 par couleur de filière.
            </li>
            <li>
              • <strong>Buvette Talons</strong> : Bronce (1,50 €), Plata (3,50 €), Oro (6,00 €) au Point de Vente Principal.
            </li>
            <li>
              • <strong>Pulls de Promo</strong> : Précommandes ouvertes dans l'onglet Boutique.
            </li>
          </ul>
        </div>
      ),
    },
  ]);

  return (
    <section className="border-b border-border bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-1 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Olympiades 2e Année · Samedi 21 Novembre
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              BDE Stanislas Cannes · Mandat 2026–2027
            </p>
          </div>
          <p className="max-w-sm text-xs text-muted-foreground">
            Scores en direct sur 500 points, planning des 40 matchs et formulaires Bénévoles 1A / Capitaines 2A.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {mainBlocks.map((block) => (
              <div key={block.id}>{block.render()}</div>
            ))}
          </div>
          <div className="space-y-4 lg:col-span-5">
            {sidebarBlocks.map((block) => (
              <div key={block.id}>{block.render()}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function AgendaSection() {
  const milestones = [
    {
      date: "21 nov.",
      day: "Samedi · 13h00",
      title: "Olympiades 2e Année",
      desc: "MP, PSI, ECG2, BL2, STS2 (160 élèves). Foot 5v5, Basket 4v4, Volley 6v6, Ping-Pong, Relais 4x100m, Tir à la corde.",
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
    <section id="agenda" className="border-b border-border bg-card py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-1 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
              Agenda des promotions
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Calendrier officiel 2026–2027
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            Archivé : After-Class #1 Naya Club (15 oct.) · Journée de l'Élégance (5 nov.)
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m) => (
            <Link
              key={m.title}
              to={m.href}
              className={`flex flex-col justify-between rounded-lg border p-4 transition-colors ${
                m.active
                  ? "border-foreground bg-background"
                  : "border-border bg-background/50 hover:border-foreground/40"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold tabular-nums text-foreground">
                    {m.date}
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {m.day}
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-sm font-semibold text-foreground">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {m.desc}
                </p>
              </div>

              <div className="mt-3 border-t border-border/60 pt-2.5">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                  {m.badge} <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ResourceSection() {
  const { data: dbResources = [] } = useResources();
  const resources = dbResources.length > 0 ? dbResources : mockResources;
  const [activeTrack, setActiveTrack] = useState<Track | "all">("all");

  const filtered = resources.filter(
    (r) => activeTrack === "all" || r.track === activeTrack,
  );

  return (
    <section className="border-b border-border bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
              Documents & Colloscope par filière
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Fiches de révision, annales et plannings de khôlles
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              size="sm"
              className="gap-1.5 rounded-md bg-foreground text-xs font-semibold text-background"
            >
              <a
                href="https://drive.google.com/drive/folders/10-7dpCDh654uSQ0kuv076SwfK-5xNN_m"
                target="_blank"
                rel="noreferrer"
              >
                <Download className="size-3.5" /> Colloscope Drive
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-md text-xs font-semibold"
            >
              <Link to="/ressources">
                Toutes les ressources <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTrack("all")}
            className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
              activeTrack === "all"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Toutes
          </button>
          {tracks.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTrack(t)}
              className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                activeTrack === t
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, 6).map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-lg border border-border bg-card p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      {doc.subject}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      [{doc.track}]
                    </span>
                  </div>
                  <h3 className="mt-2 font-heading text-sm font-semibold text-foreground">
                    {doc.name}
                  </h3>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {doc.date}
                  </span>
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-2 text-xs font-semibold"
                  >
                    <a href={doc.url} target="_blank" rel="noreferrer">
                      <Download className="size-3.5" /> Ouvrir
                    </a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-dashed border-border bg-card/60 p-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <BookOpen className="size-4" /> Colloscope et fiches disponibles sur le Drive et dans l'onglet Ressources.
            </span>
            <Link to="/ressources" className="font-semibold text-foreground underline">
              Ouvrir →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function ForumShowcaseSection() {
  const { data: dbPosts = [] } = useForumPosts();
  const posts = dbPosts.length > 0 ? dbPosts : mockPosts;

  return (
    <section className="border-b border-border bg-card py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
              Forum des promotions
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Entraide, annonces inter-filières et discussions étudiantes
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-md text-xs font-semibold"
          >
            <Link to="/forum">
              Ouvrir le forum <ArrowRight className="ml-1 size-3.5" />
            </Link>
          </Button>
        </div>

        {posts.length > 0 ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <div
                key={post.id}
                className="flex flex-col justify-between rounded-lg border border-border bg-background p-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      [{post.track}] {post.author}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {post.createdAt}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-foreground/90">
                    "{post.content}"
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1 tabular-nums">
                    <MessageSquare className="size-3.5" /> {post.comments}
                  </span>
                  <Link
                    to="/forum"
                    className="font-semibold text-foreground underline underline-offset-4"
                  >
                    Répondre →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-border bg-background p-4 text-xs text-muted-foreground">
            <span>Questions de cours, annonces inter-filières et mode anonyme modéré.</span>
            <Link to="/forum" className="font-semibold text-foreground underline">
              Publier →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function GallerySection() {
  return (
    <section className="bg-background py-14 sm:py-20 content-deferred">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
              Galerie BDE
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Archives photos des événements de la promotion
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-md text-xs font-semibold"
          >
            <Link to="/galerie">
              Galerie complète <ArrowRight className="ml-1 size-3.5" />
            </Link>
          </Button>
        </div>

        <div className="mt-5">
          <DriveGallery images={mockGallery} />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card py-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <BdeLogo variant="principal" className="size-7" />
          <span className="font-heading text-xs font-semibold text-foreground">
            BDE Stanislas Cannes · Mandat 2026–2027
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <a
            href="https://instagram.com/bdestancannes"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 font-semibold hover:text-foreground"
          >
            <Instagram className="size-3.5" /> @bdestancannes
          </a>
          <span>·</span>
          <Link to="/evenements" className="hover:text-foreground">
            Olympiades 2A
          </Link>
          <span>·</span>
          <Link to="/conditions" className="hover:text-foreground">
            Conditions
          </Link>
          <span>·</span>
          <Link to="/confidentialite" className="hover:text-foreground">
            Confidentialité
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function BdeHome() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased selection:bg-muted">
      <Header />
      <BentoDashboard />
      <AgendaSection />
      <QuickAccess />
      <Footer />
    </main>
  );
}

const quickLinks = [
  { to: "/evenements", label: "Événements", text: "Agenda, billets et Olympiades." },
  { to: "/votes", label: "Votes", text: "Sondages et décisions du BDE." },
  { to: "/boutique", label: "Boutique", text: "Le pull BDE et tes commandes." },
  { to: "/ressources", label: "Ressources", text: "Cours et fiches par filière." },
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
