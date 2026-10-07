import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthButton } from "@/components/bde/AuthButton";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Gift,
  Instagram,
  Lightbulb,
  MapPin,
  Menu,
  MessageCircleMore,
  Sparkles,
  Ticket,
  Users,
  Vote,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { BdeLogo } from "@/components/bde/BdeLogo";
import { useAuth } from "@/lib/auth";
import { announcements, initialPollOptions, perks, studentEvents } from "@/lib/bde-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes — Actualités, votes et événements" },
      {
        name: "description",
        content:
          "Le point de rendez-vous des élèves de Stanislas Cannes : actualités, sondages, événements et bons plans.",
      },
      { property: "og:title", content: "BDE Stan Cannes — Actualités, votes et événements" },
      {
        property: "og:description",
        content:
          "Le point de rendez-vous des élèves de Stanislas Cannes : actualités, sondages, événements et bons plans.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BdeHome,
});

const navItems = [
  ["Actualités", "actualites"],
  ["Sondage", "sondages"],
  ["Agenda", "evenements"],
  ["Vie étudiante", "vie-etudiante"],
  ["Bons plans", "bons-plans"],
] as const;

function BrandMark() {
  return (
    <a href="#accueil" className="flex items-center gap-3" aria-label="BDE Stan Cannes, accueil">
      <BdeLogo className="h-8 w-36 sm:w-40" />
      <span className="border-l border-border pl-3 text-xs text-muted-foreground">Cannes</span>
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card">
      <div className="mx-auto flex h-[4.25rem] max-w-[90rem] items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandMark />
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          <span className="text-xs text-muted-foreground">Espace élèves</span>
          <span className="h-4 w-px bg-border" />
          <a
            href="#actualites"
            className="text-sm font-medium text-foreground transition-colors hover:text-accent-foreground"
          >
            Cette semaine
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <AuthButton />
          <Button
            asChild
            className="action-highlight hidden bg-accent text-accent-foreground hover:bg-accent/90 lg:inline-flex"
          >
            <a href="#vie-etudiante">
              Proposer une idée <Lightbulb />
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open ? (
        <nav
          className="border-t border-border bg-card p-3 lg:hidden"
          aria-label="Navigation mobile"
        >
          {navItems.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="block rounded-sm px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
            >
              {label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

function WorkspaceRail() {
  return (
    <aside className="workspace-rail hidden w-56 shrink-0 px-3 py-6 lg:block">
      <p className="workspace-kicker px-2 text-muted-foreground">Le BDE</p>
      <nav className="mt-3 space-y-1" aria-label="Sections de l’espace élèves">
        {navItems.map(([label, id], index) => (
          <a
            key={id}
            href={`#${id}`}
            className={`workspace-link ${index === 0 ? "workspace-link-active" : ""}`}
          >
            <span className="w-5 font-mono text-[10px] opacity-60">
              {String(index + 1).padStart(2, "0")}
            </span>
            {label}
          </a>
        ))}
      </nav>
      <p className="workspace-kicker mt-8 px-2 text-muted-foreground">Modules</p>
      <nav className="mt-3 space-y-1" aria-label="Modules du BDE">
        {(
          [
            ["/votes", "Votes"],
            ["/forum", "Forum"],
            ["/galerie", "Galerie"],
            ["/ressources", "Ressources"],
            ["/admin", "Admin"],
          ] as const
        ).map(([to, label]) => (
          <Link key={to} to={to} className="workspace-link">
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-8 border-t border-border pt-6">
        <p className="workspace-kicker px-2 text-muted-foreground">À retrouver ici</p>
        <p className="px-2 pt-2 text-xs leading-5 text-muted-foreground">
          Les infos utiles, les dates qui comptent et les projets des élèves.
        </p>
      </div>
    </aside>
  );
}

function SectionHeading({
  index,
  eyebrow,
  title,
  intro,
}: {
  index: string;
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="grid gap-3 border-b border-border pb-5 sm:grid-cols-[2.5rem_1fr]">
      <span className="font-mono text-[11px] text-muted-foreground">{index}</span>
      <div>
        <p className="workspace-kicker text-muted-foreground">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold leading-tight text-foreground md:text-3xl">
          {title}
        </h2>
        {intro ? (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{intro}</p>
        ) : null}
      </div>
    </div>
  );
}

function PollPanel({ compact = false }: { compact?: boolean }) {
  const { access } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const canVote = access === "approved";
  const options = initialPollOptions.map((option) => ({
    ...option,
    votes: option.votes + (submitted && selected === option.id ? 1 : 0),
  }));
  const total = options.reduce((sum, option) => sum + option.votes, 0);
  const blockedMessage =
    access === "anonymous"
      ? "Connecte-toi pour voter"
      : access === "pending"
        ? "Ton compte est en attente de validation par le BDE."
        : access === "rejected"
          ? "Ton compte n'a pas été validé."
          : null;

  return (
    <div
      className={`workspace-panel border border-border bg-card ${compact ? "p-5" : "p-5 md:p-7"}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="workspace-kicker text-muted-foreground">Vote ouvert · Jeudi 8 octobre</p>
          <h3 className="mt-2 text-xl font-semibold leading-tight text-foreground md:text-2xl">
            Quel thème pour l’after class du jeudi 8 octobre ?
          </h3>
        </div>
        <Vote className="mt-1 shrink-0 text-muted-foreground" />
      </div>
      <div className="mt-5 space-y-2" role="radiogroup" aria-label="Choix du sondage">
        {options.map((option) => {
          const percent = Math.round((option.votes / total) * 100);
          const isSelected = selected === option.id;
          return (
            <Button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={submitted || !canVote}
              onClick={() => setSelected(option.id)}
              variant="outline"
              className={`relative h-auto w-full justify-start overflow-hidden px-3 py-3 text-left whitespace-normal ${isSelected ? "border-primary bg-muted" : ""}`}
            >
              {submitted ? (
                <span
                  className="absolute inset-y-0 left-0 bg-secondary/45"
                  style={{ width: `${percent}%` }}
                />
              ) : null}
              <span className="relative flex w-full items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded-full border ${isSelected ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}
                  >
                    {isSelected ? <Check className="size-2.5" /> : null}
                  </span>
                  {option.label}
                </span>
                {submitted ? <strong>{percent}%</strong> : null}
              </span>
            </Button>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-muted-foreground">
          {submitted
            ? "Merci, ton vote est comptabilisé."
            : canVote
              ? `${total} réponses · un seul choix`
              : blockedMessage}
        </p>
        {canVote ? (
          <Button disabled={!selected || submitted} onClick={() => setSubmitted(true)}>
            {submitted ? "Vote envoyé" : "Voter"}
            <ArrowRight />
          </Button>
        ) : access === "anonymous" ? (
          <Button asChild variant="outline">
            <Link to="/connexion">Se connecter</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function IntroDashboard() {
  const nextEvent = studentEvents[0];
  return (
    <section id="accueil" className="border-b border-border">
      <div className="mx-auto grid max-w-[90rem] lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="px-4 py-10 sm:px-6 md:py-14 lg:px-10 lg:py-16">
          <p className="workspace-kicker flex items-center gap-2 text-muted-foreground">
            <span className="size-2 rounded-full bg-accent" />
            Bureau des élèves · Stanislas Cannes
          </p>
          <h1 className="mt-7">
            <BdeLogo className="h-auto w-72 max-w-full sm:w-96" />
          </h1>
          <p className="mt-6 max-w-xl text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
            Tout ce qui fait vivre Stan, au même endroit.
          </p>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            Décisions, rendez-vous et informations utiles pour les élèves à Cannes.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Button
              asChild
              className="action-highlight bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <a href="#sondages">
                Participer au vote <ArrowRight />
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="#evenements">
                Voir l’agenda <CalendarDays />
              </a>
            </Button>
          </div>
        </div>
        <aside className="border-t border-border bg-muted px-4 py-8 sm:px-6 lg:border-l lg:border-t-0 lg:px-8 lg:py-10">
          <p className="workspace-kicker text-muted-foreground">À retenir</p>
          <h2 className="mt-3 text-xl font-semibold text-foreground">
            {announcements[0]?.title ?? "Aucune annonce publiée"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {announcements[0]?.summary ?? "Les informations confirmées seront ajoutées ici."}
          </p>
          <div className="my-7 border-t border-border" />
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            Prochain rendez-vous
          </p>
          <div className="mt-3 flex gap-4">
            <span className="text-3xl font-semibold text-foreground">{nextEvent?.day}</span>
            <div>
              <strong className="text-sm text-foreground">{nextEvent?.title}</strong>
              <p className="mt-1 text-xs text-muted-foreground">{nextEvent?.time}</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function News() {
  return (
    <section id="actualites" className="py-14 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="01"
          eyebrow="Informations"
          title="À la une"
          intro="Les informations qui comptent, rangées sans bruit."
        />
        <div className="mt-6 divide-y divide-border border-y border-border">
          {announcements.length ? (
            announcements.map((item, index) => (
              <article
                key={item.title}
                className="grid gap-3 py-5 md:grid-cols-[3rem_8rem_1fr_8rem] md:items-baseline"
              >
                <span className="font-mono text-[11px] text-muted-foreground">0{index + 1}</span>
                <span className="workspace-kicker text-muted-foreground">{item.category}</span>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground md:text-right">{item.date}</span>
              </article>
            ))
          ) : (
            <p className="py-6 text-sm text-muted-foreground">
              Aucune actualité publiée pour le moment.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Poll() {
  return (
    <section id="sondages" className="border-y border-border bg-muted py-14 md:py-16">
      <div className="mx-auto grid max-w-7xl gap-7 px-4 sm:px-6 lg:grid-cols-[0.75fr_1.25fr]">
        <SectionHeading
          index="02"
          eyebrow="Sondage actif"
          title="Ton avis change la suite."
          intro="Vote, consulte le résultat et aide le BDE à choisir ce qui vous ressemble."
        />
        <PollPanel />
      </div>
    </section>
  );
}

function Events() {
  const [registered, setRegistered] = useState<string[]>([]);
  return (
    <section id="evenements" className="py-14 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="03"
          eyebrow="Agenda"
          title="Les prochains rendez-vous"
          intro="After classes, soirées et moments collectifs à venir."
        />
        <div className="mt-6 divide-y divide-border border-y border-border">
          {studentEvents.map((event) => {
            const isRegistered = registered.includes(event.id);
            return (
              <article
                key={event.id}
                className="grid gap-5 py-5 md:grid-cols-[7rem_1fr_auto] md:items-center"
              >
                <div>
                  <span className="block text-2xl font-semibold text-foreground">{event.day}</span>
                  <span className="workspace-kicker text-muted-foreground">{event.month}</span>
                </div>
                <div>
                  <p className="workspace-kicker text-muted-foreground">{event.type}</p>
                  <h3 className="mt-1 text-xl font-semibold text-foreground">{event.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{event.note}</p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5" />
                      {event.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" />
                      {event.time}
                    </span>
                  </div>
                </div>
                <Button
                  variant={isRegistered ? "secondary" : "outline"}
                  onClick={() =>
                    setRegistered((values) =>
                      isRegistered
                        ? values.filter((value) => value !== event.id)
                        : [...values, event.id],
                    )
                  }
                >
                  {isRegistered ? (
                    <>
                      <Check /> Intérêt enregistré
                    </>
                  ) : (
                    <>
                      Ça m’intéresse <ArrowRight />
                    </>
                  )}
                </Button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function StudentLife() {
  return (
    <section id="vie-etudiante" className="border-y border-border bg-card py-14 md:py-16">
      <div className="mx-auto grid max-w-7xl gap-7 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading
          index="04"
          eyebrow="Vie étudiante"
          title="Une idée ? Fais-la vivre."
          intro="Une proposition d’événement ou une amélioration concrète : partage-la au BDE."
        />
        <div className="workspace-panel grid border border-border sm:grid-cols-2">
          <div className="border-b border-border p-5 sm:border-b-0 sm:border-r">
            <MessageCircleMore className="text-muted-foreground" />
            <h3 className="mt-6 text-lg font-semibold text-foreground">Parler au BDE</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Le canal officiel sera indiqué ici après validation.
            </p>
          </div>
          <div className="p-5">
            <Lightbulb className="text-muted-foreground" />
            <h3 className="mt-6 text-lg font-semibold text-foreground">Proposer un projet</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Une idée simple peut devenir le prochain projet collectif.
            </p>
            <Button
              className="action-highlight mt-5 bg-accent text-accent-foreground hover:bg-accent/90"
              onClick={() => {
                window.location.href = "mailto:?subject=Une idée pour le BDE Stan Cannes";
              }}
            >
              Proposer une idée <ArrowRight />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

const perkIcons = { ticket: Ticket, gift: Gift, sparkles: Sparkles };
function Perks() {
  return (
    <section id="bons-plans" className="bg-muted py-14 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="05"
          eyebrow="Avantages"
          title="Bons plans"
          intro="Les offres utiles seront ajoutées ici après confirmation."
        />
        <div className="mt-6 divide-y divide-border border-y border-border bg-card">
          {perks.length ? (
            perks.map((perk) => {
              const Icon = perkIcons[perk.icon];
              return (
                <article
                  key={perk.title}
                  className="grid gap-4 px-5 py-4 md:grid-cols-[2rem_0.6fr_1fr_auto] md:items-center"
                >
                  <Icon className="text-muted-foreground" />
                  <h3 className="text-lg font-semibold text-foreground">{perk.title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{perk.text}</p>
                  <span className="workspace-kicker text-muted-foreground">Bientôt</span>
                </article>
              );
            })
          ) : (
            <p className="py-6 text-sm text-muted-foreground">
              Aucun bon plan publié pour le moment.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <a
            href="#accueil"
            className="inline-flex items-center gap-4"
            aria-label="BDE Stan Cannes, accueil"
          >
            <BdeLogo variant="principal" className="size-20" />
            <span className="text-xs text-muted-foreground">
              Stanislas
              <br />
              Cannes
            </span>
          </a>
          <p className="mt-4 max-w-md text-xs leading-5 text-muted-foreground">
            Par les élèves, pour les élèves. Les coordonnées et réseaux officiels seront ajoutés
            après validation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" aria-label="Instagram, bientôt disponible" disabled>
            <Instagram />
          </Button>
          <span className="text-xs text-muted-foreground">© 2026 BDE Stan Cannes</span>
        </div>
      </div>
    </footer>
  );
}

function BdeHome() {
  return (
    <main className="workspace-shell">
      <Header />
      <div className="mx-auto flex max-w-[90rem]">
        <WorkspaceRail />
        <div className="min-w-0 flex-1">
          <IntroDashboard />
          <News />
          <Poll />
          <Events />
          <StudentLife />
          <Perks />
        </div>
      </div>
      <Footer />
    </main>
  );
}
