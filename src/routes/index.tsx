import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Heart,
  Instagram,
  Lock,
  MapPin,
  Menu,
  MessageSquare,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { DEFAULT_BENTO_BLOCK_CONFIGS, sortBlocksByPriority } from "@/lib/dashboard-priority";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BdeLogo } from "@/components/bde/BdeLogo";
import { AuthButton } from "@/components/bde/AuthButton";
import { PollList } from "@/components/bde/polls/PollList";
import { DriveGallery } from "@/components/bde/gallery/DriveGallery";
import {
  useAdminMetrics,
  useForumPosts,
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
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes — Espace Officiel des Élèves" },
      {
        name: "description",
        content:
          "Le hub opérationnel des étudiants de Stanislas Cannes : votes sécurisés, agenda des after-classes, banque d'annales et forum.",
      },
      { property: "og:title", content: "BDE Stan Cannes — Espace Officiel des Élèves" },
      {
        property: "og:description",
        content:
          "Le hub opérationnel des étudiants de Stanislas Cannes : votes sécurisés, agenda des after-classes, banque d'annales et forum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BdeHome,
});

/* -------------------------------------------------------------------------- */
/* Utilitaires : Export Calendrier .ics                                       */
/* -------------------------------------------------------------------------- */

function downloadAfterClassIcs() {
  const icsData = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BDE Stanislas Cannes//FR",
    "BEGIN:VEVENT",
    "UID:after-class-20261015@bdestancannes.com",
    "DTSTAMP:20261013T200000Z",
    "DTSTART:20261015T172000Z",
    "DTEND:20261015T220000Z",
    "SUMMARY:After-Class BDE Stan (Naya Club)",
    "DESCRIPTION:After-Class officiel Stanislas Cannes au Naya Club (15 Rue des Frères Pradignac). Thème : Halloween & Jazz Club. Entrées de 19h20 à 20h00 strictes. Pièce d'identité obligatoire.",
    "LOCATION:Naya Club, 15 Rue des frères Pradignac, 06400 Cannes",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsData], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "after-class-bde-stan.ics");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  toast.success("Événement ajouté au téléchargement (.ics)");
}

/* -------------------------------------------------------------------------- */
/* 1. Header & Navigation avec Drawer Mobile fluide                           */
/* -------------------------------------------------------------------------- */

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
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3" aria-label="BDE Stan Cannes, accueil">
          <BdeLogo className="h-8 w-auto max-w-[145px] sm:max-w-[165px]" />
          <span className="hidden rounded-full border border-border/80 bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground sm:inline-block">
            Stanislas Cannes
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          <a
            href="#agenda"
            className="flex items-center text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground"
          >
            <span className="relative mr-2 flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Agenda
          </a>
          <a
            href="#sondages"
            className="text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground"
          >
            Votes
          </a>
          <Link
            to="/ressources"
            className="text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground"
          >
            Ressources
          </Link>
          <Link
            to="/forum"
            className="text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground"
          >
            Forum
          </Link>
          <Link
            to="/galerie"
            className="text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground"
          >
            Galerie Drive
          </Link>
          {isAdmin ? (
            <Link
              to="/admin"
              className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary transition-colors hover:bg-primary/20"
            >
              Administration
            </Link>
          ) : null}
        </nav>

        {/* User Actions */}
        <div className="flex items-center gap-2.5">
          <AuthButton />
          <Button
            asChild
            size="sm"
            variant="default"
            className="hidden font-semibold shadow-2xs sm:inline-flex"
          >
            <a href="mailto:bureau@bdestancannes.com?subject=Idée ou projet pour le BDE Stan">
              Proposer une idée
            </a>
          </Button>

          {/* Mobile menu trigger */}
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

      {/* Mobile Drawer via Portal */}
      {mobileMenuOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-50 lg:hidden" id="mobile-menu">
              <div
                className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                className="fixed inset-y-0 right-0 z-50 w-full max-w-[300px] border-l border-border bg-card p-6 shadow-2xl transition-transform"
                style={{ backgroundColor: "var(--card)" }}
              >
                <div className="flex items-center justify-between border-b border-border/80 pb-4">
                  <span className="font-heading text-sm font-black text-foreground">Menu Stanislas</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Fermer le menu"
                  >
                    <X className="size-5" />
                  </Button>
                </div>

                <nav className="mt-6 space-y-2" aria-label="Navigation mobile">
                  <a
                    href="#agenda"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <span className="size-2 rounded-full bg-emerald-500" />
                    Agenda des promos
                  </a>
                  <a
                    href="#sondages"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Votes & Scrutins
                  </a>
                  <Link
                    to="/ressources"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Banque de ressources
                  </Link>
                  <Link
                    to="/forum"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Forum & Entraide
                  </Link>
                  <Link
                    to="/galerie"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Galerie Photos (Drive)
                  </Link>
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-lg bg-primary/10 px-3 py-2 text-sm font-bold text-primary"
                    >
                      Administration BDE
                    </Link>
                  ) : null}
                </nav>

                <div className="mt-8 border-t border-border pt-4">
                  <Button asChild size="sm" className="w-full font-semibold">
                    <a href="mailto:bureau@bdestancannes.com?subject=Idée ou projet BDE Stan">
                      Proposer une idée au BDE
                    </a>
                  </Button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal de Signalement Khôlle Tardive                                        */
/* -------------------------------------------------------------------------- */

function LateKholleDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [track, setTrack] = useState("");
  const [time, setTime] = useState("");
  const [subject, setSubject] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const saved = window.localStorage.getItem("bde_stan_kholle_delay_submitted");
        if (saved) setSubmitted(true);
      }
    } catch {}
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(
          "bde_stan_kholle_delay_submitted",
          JSON.stringify({ name, track, time, subject, date: new Date().toISOString() })
        );
      }
    } catch {}
    setSubmitted(true);
    toast.success("Signalement de khôlle enregistré pour la liste du contrôle d'entrée !");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="font-semibold text-xs rounded-xl">
          {submitted ? "✓ Khôlle signalée" : "Khôlle après 19h30 ?"}
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Signalement de khôlle tardive</DialogTitle>
        </DialogHeader>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Les entrées ferment à <strong>20h00 strictes</strong>. Seuls les élèves ayant khôlle tardive et inscrits sur la liste du contrôle d'entrée pourront accéder après 20h00 sur présentation d'une pièce d'identité.
        </p>
        <form onSubmit={handleSubmit} className="mt-3 space-y-3">
          <div className="space-y-1">
            <Label htmlFor="kholle-name" className="text-xs">Nom & Prénom</Label>
            <Input
              id="kholle-name"
              required
              placeholder="Ex. Élève Stanislas"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-xs rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="kholle-track" className="text-xs">Filière</Label>
              <Input
                id="kholle-track"
                required
                placeholder="Ex. MPSI, PCSI, ECG..."
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="text-xs rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="kholle-time" className="text-xs">Fin de khôlle</Label>
              <Input
                id="kholle-time"
                required
                placeholder="Ex. 19h45"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="text-xs rounded-xl"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="kholle-subject" className="text-xs">Matière</Label>
            <Input
              id="kholle-subject"
              placeholder="Ex. Mathématiques, Physique..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="text-xs rounded-xl"
            />
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Fermer
            </Button>
            <Button type="submit" size="sm" className="font-semibold rounded-xl">
              Confirmer mon retard
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Above-the-Fold : Bento Dashboard Opérationnel                           */
/* -------------------------------------------------------------------------- */

function BentoDashboard() {
  const { session, access } = useAuth();
  const { data: wellbeingData = [] } = useWellbeing();
  const qc = useQueryClient();
  const [submitted, setSubmitted] = useState(false);
  const [hasRsvp, setHasRsvp] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const saved = window.localStorage.getItem("bde_stan_rsvp_20261015");
        if (saved === "true") {
          setHasRsvp(true);
        }
      }
    } catch {
      // Ignorer les erreurs d'environnement sans localStorage
    }
  }, []);

  const handleRsvp = () => {
    if (hasRsvp) {
      setHasRsvp(false);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.removeItem("bde_stan_rsvp_20261015");
        }
      } catch {}
      toast.info("Inscription annulée.");
    } else {
      setHasRsvp(true);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem("bde_stan_rsvp_20261015", "true");
        }
      } catch {}
      toast.success("Présence confirmée pour l'After-Class du 15 octobre !");
    }
  };

  const averageScore = wellbeingData.length
    ? Math.round(
        (wellbeingData.reduce((s, w) => s + w.score, 0) / wellbeingData.length) * 10,
      ) / 10
    : null;

  const handleScore = async (score: number) => {
    if (access !== "approved" || !supabase || !session) {
      toast.info("Connecte-toi avec ton compte Stan pour valider ton humeur.");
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
      toast.success("Note prise en compte !");
      setSubmitted(true);
      qc.invalidateQueries({ queryKey: ["wellbeing"] });
    } else {
      toast.error("Erreur : " + error.message);
    }
  };

  return (
    <section className="border-b border-border bg-background py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête éditorial compact */}
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono-meta text-xs font-semibold uppercase text-muted-foreground tracking-wider">
              00 / BULLETIN OFFICIEL · STANISLAS CANNES
            </span>
            <h1 className="mt-1 font-heading text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Cette semaine à Stan : After-Class Jeudi au Naya Club.
            </h1>
          </div>
          <p className="max-w-md text-xs text-muted-foreground sm:text-sm">
            Portail opérationnel des élèves : billetterie Lydia (13€/23€), horaires d'entrée stricts (19h20–20h00), thème Halloween & Jazz et calendrier.
          </p>
        </div>

        {/* Système de priorité pour les blocs Bento (Plus haute priorité = affiché plus haut) */}
        {(() => {
          const mainBlocks = sortBlocksByPriority([
            {
              id: "afterclass",
              priority: DEFAULT_BENTO_BLOCK_CONFIGS.afterclass.priority,
              render: () => (
                <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono-meta text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            JEUDI 15 OCTOBRE · 19H20 – 20H00 STRICTES
                          </span>
                          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono-meta text-[11px] font-bold text-primary">
                            HALLOWEEN & JAZZ
                          </span>
                        </div>
                        <h2 className="mt-2 font-heading text-xl font-bold text-foreground">
                          After-Class au Naya Club
                        </h2>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="size-3.5 shrink-0" /> Naya Club · 15 Rue des Frères Pradignac, Cannes
                        </p>
                      </div>

                      <div className="text-left sm:text-right sm:shrink-0">
                        <p className="font-mono-meta text-xs font-semibold text-muted-foreground">Tarifs officiels</p>
                        <p className="font-mono-meta text-sm font-black text-foreground">
                          13 € <span className="text-xs font-normal text-muted-foreground">(adhérents)</span> · 23 € <span className="text-xs font-normal text-muted-foreground">(non-adh.)</span>
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                      <p>
                        ⏱ <strong>Entrées fermées à 20h00 strictes.</strong> Pièce d'identité obligatoire au contrôle. Retards tolérés uniquement pour les élèves en khôlle tardive signalés au préalable.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                          asChild
                          size="sm"
                          className="font-semibold text-xs rounded-xl shadow-xs"
                        >
                          <a
                            href="https://pots.lydia.me/collect/pots?id=69557-afterclass-1"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Payer ma place sur Lydia (13€ / 23€) ↗
                          </a>
                        </Button>
                        <LateKholleDialog />
                      </div>

                      <p className="text-[11px] text-muted-foreground">
                        Espèces possibles auprès de la trésorerie du BDE.
                      </p>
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
                  className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 shadow-xs transition-shadow hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-muted-foreground/60" />
                      <span className="font-mono-meta text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Dernier Scrutin (Clôturé)
                      </span>
                    </div>
                    <span className="font-mono-meta rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                      Thème retenu : Halloween & Jazz Club
                    </span>
                  </div>

                  <div className="mt-4">
                    <PollList limit={1} />
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5 font-mono-meta text-muted-foreground">
                      <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" /> Scrutin archivé · Résultats définitifs
                    </span>
                    <Link
                      to="/votes"
                      className="font-semibold text-foreground underline underline-offset-4 hover:opacity-80"
                    >
                      Historique des consultations →
                    </Link>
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
                <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                  <div className="flex items-center justify-between border-b border-border/80 pb-3">
                    <span className="font-mono-meta text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Prochain Événement
                    </span>
                    <span className="font-mono-meta rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                      J-2
                    </span>
                  </div>

                  <div className="mt-4 flex items-start gap-4">
                    <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-muted font-mono-meta">
                      <span className="text-lg font-black leading-none text-foreground">15</span>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground">OCT</span>
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold text-foreground">
                        After-Class au Naya Club
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" /> 15 Rue des Frères Pradignac, Cannes
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        Entrées : 19h20 — 20h00 strictes
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border/60 pt-4">
                    <Button
                      onClick={downloadAfterClassIcs}
                      variant="outline"
                      size="sm"
                      className="w-full gap-2 rounded-xl text-xs font-semibold"
                    >
                      <Calendar className="size-3.5" /> Ajouter à mon agenda (.ics)
                    </Button>
                  </div>
                </div>
              ),
            },
            {
              id: "wellbeing",
              priority: DEFAULT_BENTO_BLOCK_CONFIGS.wellbeing.priority,
              render: () => (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="size-4 text-foreground" />
                      <span className="font-mono-meta text-xs font-bold uppercase tracking-wider text-foreground">
                        Pouls de la Semaine
                      </span>
                    </div>
                    <span className="font-mono-meta text-xs font-bold text-muted-foreground">
                      {averageScore !== null ? `${averageScore} / 5` : "Baromètre ouvert"}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Anonyme. 1 clic par semaine pour prendre le pouls des promos et ajuster les événements.
                  </p>

                  <div className="mt-4 flex justify-between gap-1.5">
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
                        className="flex flex-1 flex-col items-center rounded-xl border border-border bg-background py-2 text-center transition-all hover:border-foreground/50 hover:bg-muted disabled:opacity-50"
                      >
                        <span className="font-mono-meta text-sm font-black text-foreground">
                          {m.score}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{m.label}</span>
                      </button>
                    ))}
                  </div>
                  {submitted ? (
                    <p className="mt-2.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      ✓ Note prise en compte pour cette semaine.
                    </p>
                  ) : null}
                </div>
              ),
            },
            {
              id: "reperes",
              priority: DEFAULT_BENTO_BLOCK_CONFIGS.reperes.priority,
              render: () => (
                <div className="rounded-2xl border border-border/80 bg-muted/40 p-5 text-xs">
                  <p className="font-mono-meta font-bold uppercase tracking-wider text-foreground">
                    Repères BDE Stanislas
                  </p>
                  <ul className="mt-2.5 space-y-2 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-foreground">•</span>
                      <span><strong>After-Class Jeudi 15</strong> : Naya Club (15 Rue des Frères Pradignac). Entrées de 19h20 à 20h00 strictes.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-foreground">•</span>
                      <span><strong>Paiement billetterie</strong> : pot Lydia officiel (13€ adhérents / 23€ non-adhérents) ou en espèces auprès de la trésorerie du BDE.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-foreground">•</span>
                      <span><strong>Mineurs internes</strong> : autorisation parentale obligatoire via EcoleDirecte (destinataire : « Internat »).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-foreground">•</span>
                      <span><strong>Khôlle tardive</strong> : signalez-vous au préalable pour figurer sur la liste du contrôle d'entrée.</span>
                    </li>
                  </ul>
                </div>
              ),
            },
          ]);

          return (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Colonne Principale (7 colonnes = ~58%) */}
              <div className="space-y-6 lg:col-span-7">
                {mainBlocks.map((block) => (
                  <div key={block.id}>{block.render()}</div>
                ))}
              </div>

              {/* Colonne Latérale (5 colonnes = ~42%) */}
              <div className="space-y-6 lg:col-span-5">
                {sidebarBlocks.map((block) => (
                  <div key={block.id}>{block.render()}</div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Section 01 : Agenda & Jalons Prépa                                      */
/* -------------------------------------------------------------------------- */

function AgendaSection() {
  const milestones = [
    {
      date: "15 OCT",
      day: "Jeudi",
      title: "After-Class au Naya Club",
      desc: "Naya Club (15 Rue des Frères Pradignac). Entrées de 19h20 à 20h00 strictes. Thème Halloween & Jazz. 13€ adhérents / 23€ non-adhérents.",
      active: true,
      badge: "Événement cette semaine",
    },
    {
      date: "Bientôt",
      day: "Automne",
      title: "Prochains Événements BDE",
      desc: "Les dates des futures soirées, sorties et rencontres seront annoncées ici et sur Instagram.",
      active: false,
      badge: "Annonces à venir",
    },
    {
      date: "Continu",
      day: "Toute l'année",
      title: "Boîte à Idées & Projets",
      desc: "Une suggestion de sortie, un projet ou une question pour le bureau ? Propose ton initiative aux élus.",
      active: false,
      badge: "Espace ouvert",
    },
    {
      date: "Drive",
      day: "Semestre 1",
      title: "Colloscope & Plannings DS",
      desc: "Consulte les créneaux de colles, horaires et salles officiels mis à disposition sur le Google Drive.",
      active: false,
      badge: "Accès permanent",
    },
  ];

  return (
    <section id="agenda" className="border-b border-border bg-card py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
          <div>
            <span className="font-mono-meta text-xs font-semibold uppercase text-muted-foreground tracking-wider">
              01 / AGENDA DE L'AUTOMNE
            </span>
            <h2 className="mt-1 font-heading text-2xl font-black text-foreground sm:text-3xl">
              Les temps forts du calendrier Stan
            </h2>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Rassemblements étudiants, annonces du bureau et liens officiels.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m) => (
            <div
              key={m.title}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                m.active
                  ? "border-foreground bg-background shadow-sm"
                  : "border-border/80 bg-background/50 hover:border-border"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-meta text-xl font-black text-foreground">
                    {m.date}
                  </span>
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {m.day}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-base font-bold text-foreground">
                  {m.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {m.desc}
                </p>
              </div>

              {m.active ? (
                <div className="mt-4 pt-3 border-t border-border">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    {m.badge} <ArrowRight className="size-3.5" />
                  </span>
                </div>
              ) : (
                <div className="mt-4 pt-3 border-t border-border/50">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {m.badge}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Section 02 : Cahier de Prépa & Banque de Ressources                     */
/* -------------------------------------------------------------------------- */

function ResourceSection() {
  const { data: dbResources = [] } = useResources();
  const resources = dbResources.length > 0 ? dbResources : mockResources;
  const [activeTrack, setActiveTrack] = useState<Track | "all">("all");

  const filtered = resources.filter((r) => activeTrack === "all" || r.track === activeTrack);

  return (
    <section className="border-b border-border bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
          <div>
            <span className="font-mono-meta text-xs font-semibold uppercase text-muted-foreground tracking-wider">
              02 / CAHIER DE PRÉPA & RESSOURCES
            </span>
            <h2 className="mt-1 font-heading text-2xl font-black text-foreground sm:text-3xl">
              Banque de documents par filière
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Colloscope officiel, plannings de colles, annales de DS et synthèses partagées.
            </p>
          </div>
          <Button asChild variant="outline" className="font-semibold text-xs rounded-xl">
            <Link to="/ressources">
              Consulter toutes les ressources <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </Button>
        </div>

        {/* Bannière d'accès direct Colloscope & DS Master Hub */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between rounded-2xl border border-foreground/15 bg-muted/40 p-4 sm:p-5 gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
              <BookOpen className="size-5" />
            </div>
            <div>
              <p className="font-heading text-sm font-bold text-foreground">
                Colloscope & Planning Général des DS 2026/2027
              </p>
              <p className="text-xs text-muted-foreground">
                Consultez les salles, créneaux de colles et examinateurs officiels du premier semestre.
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="font-semibold text-xs rounded-xl shrink-0 gap-1.5">
            <a
              href="https://drive.google.com/drive/folders/10-7dpCDh654uSQ0kuv076SwfK-5xNN_m"
              target="_blank"
              rel="noreferrer"
            >
              <Download className="size-3.5" /> Télécharger le Colloscope
            </a>
          </Button>
        </div>

        {/* Filtres par filières actualisées */}
        <div className="mt-6 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTrack("all")}
            className={`rounded-full border px-3 py-1 font-mono-meta text-xs font-bold transition-colors ${
              activeTrack === "all"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Toutes les filières
          </button>
          {tracks.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTrack(t)}
              className={`rounded-full border px-3 py-1 font-mono-meta text-xs font-bold transition-colors ${
                activeTrack === t
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Grille des fiches d'étude ou état d'attente propre */}
        {filtered.length > 0 ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, 6).map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5 shadow-2xs transition-all hover:border-foreground/30 hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono-meta text-[11px] font-bold text-primary">
                      {doc.subject}
                    </span>
                    <span className="font-mono-meta text-xs font-semibold text-muted-foreground">
                      [{doc.track}]
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-sm font-bold text-foreground">
                    {doc.name}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Partagé par {doc.uploadedBy}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                  <span className="font-mono-meta text-[11px] text-muted-foreground">{doc.date}</span>
                  <Button asChild variant="ghost" size="sm" className="h-8 gap-1.5 px-2 text-xs font-semibold">
                    <a href={doc.url} target="_blank" rel="noreferrer">
                      <Download className="size-3.5" /> Télécharger
                    </a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center sm:p-10">
            <BookOpen className="mx-auto size-8 text-muted-foreground/60" />
            <h3 className="mt-3 font-heading text-base font-bold text-foreground">
              Banque collaborative ouverte aux élèves
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-muted-foreground sm:text-sm">
              Le Colloscope et les plannings officiels du semestre sont accessibles sur le Google Drive. Tu peux aussi partager tes fiches ou consulter la bibliothèque.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="sm" className="font-semibold text-xs rounded-xl">
                <a
                  href="https://drive.google.com/drive/folders/10-7dpCDh654uSQ0kuv076SwfK-5xNN_m"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Download className="mr-1.5 size-3.5" /> Ouvrir le dossier Drive Stan
                </a>
              </Button>
              <Button asChild variant="outline" size="sm" className="font-semibold text-xs rounded-xl">
                <Link to="/ressources">
                  Espace Ressources complet
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Section 03 : Agora & Discussion des Promotions                          */
/* -------------------------------------------------------------------------- */

function ForumShowcaseSection() {
  const { data: dbPosts = [] } = useForumPosts();
  const posts = dbPosts.length > 0 ? dbPosts : mockPosts;

  return (
    <section className="border-b border-border bg-card py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
          <div>
            <span className="font-mono-meta text-xs font-semibold uppercase text-muted-foreground tracking-wider">
              03 / AGORA & EXPRESSION ÉTUDIANTE
            </span>
            <h2 className="mt-1 font-heading text-2xl font-black text-foreground sm:text-3xl">
              Dernières discussions des promotions
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Questions de khôlles, covoiturage, entraide inter-filières et propositions anonymes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="font-semibold text-xs rounded-xl">
              <Link to="/forum">
                Ouvrir le forum complet <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Flux des 3 derniers sujets ou invitation à publier */}
        {posts.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <div
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-border/80 bg-background p-5 shadow-2xs transition-all hover:border-foreground/30 hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-meta font-bold text-foreground">
                      [{post.track}] {post.author}
                    </span>
                    <span className="font-mono-meta text-muted-foreground">{post.createdAt}</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-foreground/90 font-medium">
                    "{post.content}"
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1 font-mono-meta">
                    <MessageSquare className="size-3.5" /> {post.comments} réponse{post.comments > 1 ? "s" : ""}
                  </span>
                  <Link
                    to="/forum"
                    className="font-semibold text-foreground underline underline-offset-4 hover:opacity-80"
                  >
                    Participer →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-background p-6 shadow-2xs">
              <div>
                <span className="font-mono-meta text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Espace d'entraide inter-filières
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-foreground">
                  Forum des Promotions Stanislas
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  L'Agora Stan permet aux élèves de prépa et lycéens d'échanger sur les cours, les méthodes de travail et les khôlles dans un cadre collégial et modéré.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-border/60">
                <Button asChild size="sm" className="font-semibold text-xs rounded-xl">
                  <Link to="/forum">
                    Accéder au Forum
                  </Link>
                </Button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-background p-6 shadow-2xs">
              <div>
                <span className="font-mono-meta text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Connexion Sécurisée
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-foreground">
                  Participer aux discussions
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  La lecture et l'écriture de sujets sont réservées aux comptes Stanislas Cannes afin de garantir des échanges bienveillants et vérifiés.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-border/60">
                <Button asChild variant="outline" size="sm" className="font-semibold text-xs rounded-xl">
                  <Link to="/connexion">
                    Se connecter pour publier
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Section 04 : Galerie des Événements                                     */
/* -------------------------------------------------------------------------- */

function GallerySection() {
  return (
    <section className="bg-background py-14 sm:py-20 content-deferred">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
          <div>
            <span className="font-mono-meta text-xs font-semibold uppercase text-muted-foreground tracking-wider">
              04 / ARCHIVES & SOUVENIRS
            </span>
            <h2 className="mt-1 font-heading text-2xl font-black text-foreground sm:text-3xl">
              Galerie des événements du BDE
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Photos des soirées d'intégration, tournois sportifs et after-classes des promotions.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="font-semibold text-xs rounded-xl">
            <Link to="/galerie">
              Accéder à la galerie complète <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-8">
          <DriveGallery images={mockGallery} />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Footer Institutionnel                                                   */
/* -------------------------------------------------------------------------- */

function Footer() {
  return (
    <footer className="border-t border-border bg-card py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <BdeLogo variant="principal" className="size-9" />
            <span className="font-heading text-sm font-bold text-foreground">
              Bureau des Élèves · Stanislas Cannes
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Par et pour les élèves de Stan. Contact :{" "}
            <a
              href="mailto:bureau@bdestancannes.com"
              className="font-mono-meta underline underline-offset-2 hover:text-foreground"
            >
              bureau@bdestancannes.com
            </a>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <a
            href="https://instagram.com/bdestancannes"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 hover:text-foreground font-semibold"
          >
            <Instagram className="size-4" /> @bdestancannes
          </a>
          <span>·</span>
          <Link to="/conditions" className="hover:text-foreground">
            Conditions
          </Link>
          <span>·</span>
          <Link to="/confidentialite" className="hover:text-foreground">
            Confidentialité
          </Link>
          <span>·</span>
          <span className="font-mono-meta">© 2026 BDE Stanislas Cannes</span>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/* Page Racine                                                                */
/* -------------------------------------------------------------------------- */

function BdeHome() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased selection:bg-muted">
      <Header />
      <BentoDashboard />
      <AgendaSection />
      <ResourceSection />
      <ForumShowcaseSection />
      <GallerySection />
      <Footer />
    </main>
  );
}
