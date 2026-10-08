import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Download,
  Heart,
  Instagram,
  Lock,
  MapPin,
  Menu,
  Shield,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { BdeLogo } from "@/components/bde/BdeLogo";
import { AuthButton } from "@/components/bde/AuthButton";
import { PollList } from "@/components/bde/polls/PollList";
import { DriveGallery } from "@/components/bde/gallery/DriveGallery";
import { useAdminMetrics, useResources, useWellbeing } from "@/hooks/use-bde-data";
import { useAuth } from "@/lib/auth";
import { mockGallery, tracks, type Track } from "@/lib/bde-modules-mock";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes — Espace Officiel des Élèves" },
      {
        name: "description",
        content:
          "Le hub central des étudiants de Stanislas Cannes : votes sécurisés, agenda des after-classes, banque de ressources par filière et forum.",
      },
      { property: "og:title", content: "BDE Stan Cannes — Espace Officiel des Élèves" },
      {
        property: "og:description",
        content:
          "Le hub central des étudiants de Stanislas Cannes : votes sécurisés, agenda des after-classes, banque de ressources par filière et forum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BdeHome,
});

/* -------------------------------------------------------------------------- */
/* 1. Header & Navigation                                                     */
/* -------------------------------------------------------------------------- */

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3" aria-label="BDE Stan Cannes, accueil">
          <BdeLogo className="h-8 w-32 sm:w-36" />
          <span className="hidden rounded-full border border-border/80 bg-muted/60 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground sm:inline-block">
            Stanislas Cannes
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          <a
            href="#agenda"
            className="text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground"
          >
            Agenda (15 Oct)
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
              Espace Admin
            </Link>
          ) : null}
        </nav>

        {/* User Actions */}
        <div className="flex items-center gap-2.5">
          <AuthButton />
          <Button
            asChild
            size="sm"
            className="hidden font-semibold shadow-2xs sm:inline-flex"
          >
            <a href="mailto:ignacio@juanignacioramos.com?subject=Idée ou projet pour le BDE Stan">
              Proposer une idée
            </a>
          </Button>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-border bg-card p-4 lg:hidden">
          <nav className="space-y-1.5" aria-label="Navigation mobile">
            <a
              href="#agenda"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Agenda (After Class 15 Oct)
            </a>
            <a
              href="#sondages"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Votes & Sondages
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
              Forum & Anonyme
            </Link>
            <Link
              to="/galerie"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Galerie Photos Drive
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
        </div>
      ) : null}
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Section : Asymmetric 60/40 Editorial Layout                        */
/* -------------------------------------------------------------------------- */

function Hero() {
  const { data: metrics } = useAdminMetrics();

  return (
    <section className="relative overflow-hidden border-b border-border bg-background pt-10 pb-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
          {/* Left Column (60%) : Editorial Headline & Student Union Identity */}
          <div className="relative z-10">
            <p className="font-hand text-3xl font-bold text-[#3B82F6] sm:text-4xl">
              Espace officiel des élèves
            </p>
            <h1 className="mt-3 text-4xl font-black leading-[0.98] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[4rem]">
              Tout ce qui fait battre Stanislas Cannes.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Décisions collégiales, agenda des after-classes, banque d’annales par filière et espace d’expression libre.
              100% indépendant, conçu par et pour les élèves de Stan.
            </p>

            {/* Direct Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-xl font-bold shadow-sm">
                <a href="#sondages">
                  Participer aux votes <ArrowRight className="ml-1 size-4" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-xl font-semibold">
                <Link to="/ressources">
                  <BookOpen className="mr-1.5 size-4" /> Banque de ressources
                </Link>
              </Button>
            </div>

            {/* Live Infrastructure Metrics Strip */}
            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-border/80 pt-6">
              <div>
                <p className="font-heading text-2xl font-black text-foreground">
                  {metrics?.members ? `${metrics.members}` : "Stan Cannes"}
                </p>
                <p className="text-xs font-medium text-muted-foreground">Adhérents validés</p>
              </div>
              <div className="h-8 w-px bg-border/80" />
              <div>
                <p className="font-heading text-2xl font-black text-foreground">
                  100%
                </p>
                <p className="text-xs font-medium text-muted-foreground">Vote secret garanti</p>
              </div>
              <div className="h-8 w-px bg-border/80" />
              <div>
                <p className="font-heading text-2xl font-black text-[#FF4B16]">
                  15 Octobre
                </p>
                <p className="text-xs font-medium text-muted-foreground">Prochain After Class</p>
              </div>
            </div>
          </div>

          {/* Right Column (40%) : Live Interactive Event & Poll Card */}
          <div className="relative">
            {/* Subtle background glow */}
            <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#3B82F6]/10 via-[#FFC800]/10 to-transparent blur-xl" />

            <div className="relative rounded-2xl border-2 border-border/80 bg-card p-6 shadow-md transition-shadow hover:shadow-lg sm:p-7">
              {/* Event Badge Header */}
              <div className="flex items-center justify-between border-b border-border/80 pb-4">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Prochain rendez-vous
                  </span>
                </div>
                <span className="rounded-full bg-[#FF4B16]/10 px-2.5 py-0.5 text-xs font-bold text-[#FF4B16]">
                  Jeudi 15 Octobre
                </span>
              </div>

              {/* Event Quick Details */}
              <div className="mt-4">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  After Class de rentrée
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 text-[#3B82F6]" /> Le Bar des Allées, Cannes · 19h00
                </p>
              </div>

              {/* Embedded Live Poll Snippet */}
              <div className="mt-5 rounded-xl border border-border/60 bg-muted/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Sondage officiel du BDE
                  </p>
                  <span className="font-hand text-lg font-bold text-[#3B82F6]">
                    Ton vote compte !
                  </span>
                </div>
                <div className="mt-3">
                  <PollList limit={1} />
                </div>
              </div>

              {/* Guarantee Footer */}
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Lock className="size-3.5" /> Scrutin sécurisé pour élèves connectés
                </span>
                <Link
                  to="/votes"
                  className="font-semibold text-foreground underline underline-offset-4 hover:text-[#3B82F6]"
                >
                  Tous les votes →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Featured Event Spotlight : After Class 15 Octobre                        */
/* -------------------------------------------------------------------------- */

function FeaturedEventSection() {
  const [participating, setParticipating] = useState(false);

  return (
    <section id="agenda" className="border-b border-border bg-card py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          {/* Spotlight Card */}
          <div className="rounded-3xl border-2 border-border/90 bg-background p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-hand text-3xl font-bold text-[#FF4B16]">
                Événement phare
              </span>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Entrée libre pour Stan
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
              {/* Giant Calendar Stamp */}
              <div className="flex size-24 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-border bg-muted/60 text-center shadow-2xs">
                <span className="font-heading text-3xl font-black leading-none text-foreground">
                  15
                </span>
                <span className="mt-1 text-xs font-black uppercase tracking-wider text-[#FF4B16]">
                  OCTOBRE
                </span>
                <span className="text-[10px] font-semibold text-muted-foreground">
                  JEUDI
                </span>
              </div>

              {/* Event Information */}
              <div>
                <h3 className="text-2xl font-black text-foreground sm:text-3xl">
                  After Class de rentrée : Toutes filières
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Le premier grand moment de rassemblement de l'année pour décompresser après les premiers devoirs surveillés.
                  MPSI, PCSI, ECG, BL et STS réunies dans un cadre convivial.
                </p>

                <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 text-[#3B82F6]" /> 19h00 – 23h30
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-[#3B82F6]" /> Le Bar des Allées, Cannes
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Shield className="size-3.5 text-emerald-500" /> Tarifs négociés BDE
                  </span>
                </div>
              </div>
            </div>

            {/* Attendance Toggle */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <p className="text-xs text-muted-foreground">
                Inscris ton intérêt pour aider le BDE à calibrer l'accueil.
              </p>
              <Button
                variant={participating ? "secondary" : "default"}
                onClick={() => {
                  setParticipating((v) => !v);
                  toast.success(
                    participating ? "Intérêt retiré." : "Participation enregistrée !",
                  );
                }}
                className="font-bold"
              >
                {participating ? (
                  <>
                    <Check className="mr-1.5 size-4 text-emerald-500" /> Intérêt enregistré
                  </>
                ) : (
                  <>
                    Ça m’intéresse <ArrowRight className="ml-1.5 size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Upcoming Dates Timeline */}
          <div>
            <p className="font-hand text-2xl text-[#3B82F6]">Les rendez-vous suivants</p>
            <h3 className="mt-1 text-2xl font-black text-foreground sm:text-3xl">
              Agenda des semaines à venir
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Les moments clés de la vie étudiante validés par le bureau.
            </p>

            <div className="mt-6 space-y-4">
              {[
                {
                  day: "22",
                  month: "OCT",
                  title: "Assemblée Générale du BDE",
                  desc: "Présentation des comptes, vote des projets annuels et questions ouvertes.",
                  tag: "Vie scolaire",
                },
                {
                  day: "05",
                  month: "NOV",
                  title: "Lancement du Tutorat inter-filières",
                  desc: "Mise en relation 1ère et 2ème année pour les khôlles et méthodes de travail.",
                  tag: "Académique",
                },
                {
                  day: "19",
                  month: "NOV",
                  title: "Soirée d'Automne Stan",
                  desc: "Soirée festive réservée aux étudiants adhérents de Stanislas Cannes.",
                  tag: "Festif",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-border/80 bg-background p-4 shadow-2xs transition-colors hover:border-border"
                >
                  <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-muted/60 text-center font-bold">
                    <span className="text-base leading-none text-foreground">{item.day}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">{item.month}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-foreground">{item.title}</h4>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        {item.tag}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Academic Resource Hub Preview : Inspired by Foro Agora Maths           */
/* -------------------------------------------------------------------------- */

function ResourceSection() {
  const { data: resources = [] } = useResources();
  const [activeTrack, setActiveTrack] = useState<Track | "all">("all");

  const filtered = resources.filter((r) => activeTrack === "all" || r.track === activeTrack);

  return (
    <section className="border-b border-border bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-hand text-3xl font-bold text-[#FF4B16]">
              Entraide & Fiches
            </p>
            <h2 className="mt-1 text-3xl font-black text-foreground sm:text-4xl">
              Banque de ressources par filière
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Annales, TD, méthodes et fiches partagées par les promotions de Stan.
            </p>
          </div>
          <Button asChild variant="outline" className="font-semibold">
            <Link to="/ressources">
              Consulter toutes les ressources ({resources.length}) <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </Button>
        </div>

        {/* Track Filter Pills (Foro Agora style) */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTrack("all")}
            className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
              activeTrack === "all"
                ? "border-primary bg-primary text-primary-foreground"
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
              className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
                activeTrack === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Resource Cards Preview */}
        <div className="mt-6">
          {filtered.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, 6).map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-2xs transition-all hover:border-border hover:shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                        {doc.subject}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {doc.track}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-foreground">
                      {doc.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Partagé par {doc.uploadedBy}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                    <span className="text-[11px] text-muted-foreground">{doc.date}</span>
                    <Button asChild variant="ghost" size="sm" className="h-8 gap-1.5 px-2 text-xs font-semibold">
                      <a href={doc.url} download>
                        <Download className="size-3.5" /> Télécharger
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
              <p>Aucun document pour ce filtre pour le moment.</p>
              <p className="mt-1 text-xs">
                Les étudiants peuvent proposer des fiches et annales directement via la banque de ressources.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Forum & Student Expression Showcase                                    */
/* -------------------------------------------------------------------------- */

function ForumShowcaseSection() {
  return (
    <section className="border-b border-border bg-card py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Forum Classique */}
          <div className="rounded-3xl border border-border/80 bg-background p-6 shadow-2xs sm:p-8">
            <span className="rounded-full bg-[#3B82F6]/10 px-3 py-1 text-xs font-bold text-[#3B82F6]">
              Discussion Ouverte
            </span>
            <h3 className="mt-4 text-2xl font-black text-foreground">
              Forum des Promotions
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Pose tes questions de khôlles, échange sur les concours, trouve un covoiturage ou partage une proposition
              avec les autres classes de Stanislas.
            </p>
            <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
              <span className="text-xs text-muted-foreground">Profils vérifiés Stan</span>
              <Button asChild size="sm" className="font-semibold">
                <Link to="/forum">
                  Ouvrir le forum <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Forum Anonyme */}
          <div className="rounded-3xl border border-border/80 bg-background p-6 shadow-2xs sm:p-8">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                100% Anonyme aux élèves
              </span>
              <Shield className="size-4 text-amber-500" />
            </div>
            <h3 className="mt-4 text-2xl font-black text-foreground">
              Espace d'Expression Libre
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Partage des suggestions, des retours sur l'ambiance ou des questions délicates en toute discrétion.
              Ton identité reste masquée aux autres étudiants avec un cadre de modération responsable.
            </p>
            <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
              <span className="text-xs text-muted-foreground">Modération assurée par le BDE</span>
              <Button asChild variant="outline" size="sm" className="font-semibold">
                <Link to="/forum">
                  Poster anonymement <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Student Wellbeing Pulse Check                                           */
/* -------------------------------------------------------------------------- */

function WellbeingPulseSection() {
  const { session, access } = useAuth();
  const { data: wellbeingData = [] } = useWellbeing();
  const qc = useQueryClient();
  const [submitted, setSubmitted] = useState(false);

  const averageScore = wellbeingData.length
    ? Math.round(
        (wellbeingData.reduce((s, w) => s + w.score, 0) / wellbeingData.length) * 10,
      ) / 10
    : null;

  const handleScore = async (score: number) => {
    if (access !== "approved" || !supabase || !session) {
      toast.info("Connecte-toi avec un compte validé pour enregistrer ton humeur.");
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
      toast.success("Humeur enregistrée, merci !");
      setSubmitted(true);
      qc.invalidateQueries({ queryKey: ["wellbeing"] });
    } else {
      toast.error("Erreur : " + error.message);
    }
  };

  return (
    <section className="border-b border-border bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border-2 border-border/90 bg-card p-6 shadow-sm sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="font-hand text-3xl font-bold text-[#3B82F6]">
                Santé & Équilibre
              </p>
              <h3 className="mt-1 text-2xl font-black text-foreground sm:text-3xl">
                Le baromètre de bien-être des promos
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                En prépa et filières exigeantes, la pression est réelle. Ce baromètre hebdomadaire permet au BDE
                de mesurer le niveau de fatigue général et d'ajuster les initiatives avec l'administration.
              </p>

              {/* Mood Scale (1 to 5) */}
              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Comment te sens-tu cette semaine ?
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {[
                    { score: 1, label: "Très tendu" },
                    { score: 2, label: "Difficile" },
                    { score: 3, label: "Ça passe" },
                    { score: 4, label: "Bien" },
                    { score: 5, label: "Au top" },
                  ].map((m) => (
                    <button
                      key={m.score}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleScore(m.score)}
                      className="group flex flex-col items-center rounded-xl border border-border bg-background px-4 py-2.5 transition-all hover:border-primary hover:bg-muted disabled:opacity-60"
                    >
                      <span className="font-heading text-lg font-black text-foreground group-hover:text-primary">
                        {m.score}/5
                      </span>
                      <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                        {m.label}
                      </span>
                    </button>
                  ))}
                </div>
                {submitted ? (
                  <p className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    ✓ Ton retour anonyme a bien été pris en compte pour cette semaine.
                  </p>
                ) : null}
              </div>
            </div>

            {/* Stats display */}
            <div className="rounded-2xl border border-border/80 bg-background/60 p-6 text-center">
              <Heart className="mx-auto size-8 text-rose-500" />
              <p className="font-heading mt-3 text-4xl font-black text-foreground">
                {averageScore ? `${averageScore} / 5` : "Baromètre actif"}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Moyenne globale des étudiants
              </p>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Données consolidées anonymement. Le BDE peut exporter les tendances mensuelles pour engager le dialogue
                avec la direction pédagogique.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Google Drive 5TB Gallery Integration                                   */
/* -------------------------------------------------------------------------- */

const DRIVE_FOLDER_URL =
  "https://drive.google.com/drive/folders/10-7dpCDh654uSQ0kuv076SwfK-5xNN_m";

function GallerySection() {
  return (
    <section className="bg-muted/30 py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-hand text-3xl font-bold text-[#FF4B16]">
              Archives & Souvenirs
            </p>
            <h2 className="mt-1 text-3xl font-black text-foreground sm:text-4xl">
              Galerie des événements du BDE
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Photos des soirées, tournois sportifs et after-classes, hébergées sur le Google Drive 5TB du BDE.
            </p>
          </div>
          <Button asChild variant="outline" className="font-semibold">
            <a href={DRIVE_FOLDER_URL} target="_blank" rel="noreferrer">
              Ouvrir le Drive 5TB ↗
            </a>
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
/* 8. Footer                                                                  */
/* -------------------------------------------------------------------------- */

function Footer() {
  return (
    <footer className="border-t border-border bg-card py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <BdeLogo variant="principal" className="size-10" />
            <span className="font-heading text-sm font-bold text-foreground">
              Bureau des Élèves · Stanislas Cannes
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Par les élèves, pour les élèves. Contact :{" "}
            <a
              href="mailto:ignacio@juanignacioramos.com"
              className="underline underline-offset-2 hover:text-foreground"
            >
              ignacio@juanignacioramos.com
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
          <span>© 2026 BDE Stanislas Cannes</span>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Home Page Component                                                   */
/* -------------------------------------------------------------------------- */

function BdeHome() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased selection:bg-[#3B82F6]/20">
      <Header />
      <Hero />
      <FeaturedEventSection />
      <ResourceSection />
      <ForumShowcaseSection />
      <WellbeingPulseSection />
      <GallerySection />
      <Footer />
    </main>
  );
}
