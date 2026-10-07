import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Gift,
  Instagram,
  Lightbulb,
  MapPin,
  Menu,
  MessageCircleMore,
  PartyPopper,
  Sparkles,
  Ticket,
  Users,
  Vote,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { announcements, initialPollOptions, perks, studentEvents } from "@/lib/bde-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes — La vie étudiante, ensemble" },
      { name: "description", content: "Actualités, sondages, événements et bons plans du BDE Stan Cannes." },
      { property: "og:title", content: "BDE Stan Cannes — La vie étudiante, ensemble" },
      { property: "og:description", content: "Actualités, sondages, événements et bons plans du BDE Stan Cannes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BdeHome,
});

const navItems = [
  ["Actualités", "actualites"],
  ["Sondages", "sondages"],
  ["Événements", "evenements"],
  ["Vie étudiante", "vie-etudiante"],
  ["Bons plans", "bons-plans"],
] as const;

function BrandMark() {
  return (
    <a href="#accueil" className="flex items-center gap-3" aria-label="BDE Stan Cannes, accueil">
      <span className="grid h-10 w-10 place-items-center rounded-md bg-accent text-lg font-black text-accent-foreground shadow-sm">S</span>
      <span className="text-left text-base font-black leading-[0.95] text-foreground">
        BDE Stan
        <br />
        Cannes
      </span>
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-lg">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8">
        <BrandMark />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
          {navItems.map(([label, id]) => (
            <a key={id} href={`#${id}`} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
        <Button asChild className="hidden bg-accent text-accent-foreground hover:bg-accent/90 lg:inline-flex">
          <a href="#vie-etudiante">Proposer une idée <Lightbulb /></a>
        </Button>
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open ? (
        <nav className="border-t border-border bg-background px-5 py-5 lg:hidden" aria-label="Navigation mobile">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navItems.map(([label, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-lg font-bold text-foreground hover:bg-muted">
                {label}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function SectionHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="mb-3 text-xs font-black uppercase text-accent">{eyebrow}</p>
      <h2 className="text-3xl font-black leading-tight text-foreground md:text-5xl">{title}</h2>
      {intro ? <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">{intro}</p> : null}
    </div>
  );
}

function Hero() {
  return (
    <section id="accueil" className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-7xl grid-rows-[1fr_auto] px-5 pt-16 md:px-8 md:pt-20">
        <div className="grid items-center gap-10 pb-14 lg:grid-cols-[1.35fr_0.65fr] lg:pb-8">
          <div>
            <p className="mb-6 max-w-max border-l-4 border-secondary pl-4 text-xs font-black uppercase text-primary-foreground/70">Bureau des élèves · Stanislas Cannes</p>
            <h1 className="max-w-4xl text-6xl font-black leading-[0.88] text-primary-foreground sm:text-7xl md:text-8xl lg:text-9xl">
              STAN,
              <br />
              C’EST <span className="text-secondary">VOUS.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg font-medium leading-relaxed text-primary-foreground/75 md:text-xl">
              Les décisions, les sorties et les infos qui font vraiment la vie des élèves à Cannes.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 bg-accent px-6 text-accent-foreground hover:bg-accent/90">
                <a href="#sondages">Voter maintenant <Vote /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-primary-foreground/40 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <a href="#evenements">Voir l’agenda <CalendarDays /></a>
              </Button>
            </div>
          </div>
          <div className="hidden border-l border-primary-foreground/20 pl-8 lg:block">
            <p className="text-8xl font-black leading-none text-secondary">01</p>
            <p className="mt-5 text-xs font-black uppercase text-primary-foreground/50">En ce moment</p>
            <p className="mt-3 max-w-xs text-2xl font-black leading-tight text-primary-foreground">Choisis le prochain rendez-vous après les cours.</p>
            <a href="#sondages" className="mt-6 inline-flex items-center gap-2 border-b border-secondary pb-1 text-sm font-bold text-secondary">Participer au vote <ArrowRight /></a>
          </div>
        </div>
        <div className="grid border-t border-primary-foreground/20 md:grid-cols-3">
          <div className="border-b border-primary-foreground/20 py-5 md:border-b-0 md:border-r md:px-5"><p className="text-xs font-black uppercase text-secondary">Décider</p><p className="mt-1 text-sm text-primary-foreground/65">Des votes clairs, des résultats visibles.</p></div>
          <div className="border-b border-primary-foreground/20 py-5 md:border-b-0 md:border-r md:px-5"><p className="text-xs font-black uppercase text-secondary">Sortir</p><p className="mt-1 text-sm text-primary-foreground/65">After classes et soirées du BDE.</p></div>
          <div className="py-5 md:px-5"><p className="text-xs font-black uppercase text-secondary">Proposer</p><p className="mt-1 text-sm text-primary-foreground/65">Une idée peut devenir le prochain projet.</p></div>
        </div>
      </div>
    </section>
  );
}

function News() {
  return (
    <section id="actualites" className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex items-end justify-between gap-6">
          <SectionHeading eyebrow="Reste au courant" title="À la une" intro="Les informations qui comptent pour la vie au lycée, sans avoir à les chercher partout." />
          <span className="mb-9 hidden text-sm font-bold text-muted-foreground md:block">Mis à jour par le BDE</span>
        </div>
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
          {announcements.map((item, index) => (
            <article key={item.title} className={`group flex min-h-64 flex-col justify-between p-6 ${index === 0 ? "bg-primary text-primary-foreground md:row-span-2 md:p-10" : "bg-card text-card-foreground"}`}>
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className={`text-xs font-black uppercase ${index === 0 ? "text-secondary" : "text-accent"}`}>{item.category}</span>
                  <span className={`text-xs ${index === 0 ? "text-primary-foreground/60" : "text-muted-foreground"}`}>{item.date}</span>
                </div>
                <h3 className={`mt-8 text-2xl font-black leading-tight ${index === 0 ? "text-primary-foreground" : "text-foreground"}`}>{item.title}</h3>
                <p className={`mt-4 leading-relaxed ${index === 0 ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{item.summary}</p>
              </div>
              <ChevronRight className={`mt-7 transition-transform group-hover:translate-x-1 ${index === 0 ? "text-secondary" : "text-accent"}`} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Poll() {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const options = initialPollOptions.map((option) => ({ ...option, votes: option.votes + (submitted && selected === option.id ? 1 : 0) }));
  const total = options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <section id="sondages" className="bg-muted py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <SectionHeading eyebrow="Sondages & décisions" title="Ton avis change la suite." intro="Le BDE consulte les élèves avant de choisir. Vote ici, découvre le résultat et aide-nous à organiser ce qui vous ressemble." />
          <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground"><Users className="text-accent" /> {total} réponses à ce sondage</div>
        </div>
        <div className="rounded-lg border-2 border-primary bg-card p-5 shadow-[8px_8px_0_var(--color-secondary)] md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase text-accent">Vote ouvert · Démo</span>
              <h3 className="mt-3 text-2xl font-black text-foreground md:text-3xl">Quel prochain rendez-vous après les cours ?</h3>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground"><Vote /></span>
          </div>
          <div className="mt-7 space-y-3" role="radiogroup" aria-label="Choix du sondage">
            {options.map((option) => {
              const percent = Math.round((option.votes / total) * 100);
              const isSelected = selected === option.id;
              return (
                <button key={option.id} type="button" role="radio" aria-checked={isSelected} disabled={submitted} onClick={() => setSelected(option.id)} className={`relative w-full overflow-hidden rounded-md border p-4 text-left transition-colors ${isSelected ? "border-accent bg-accent/5" : "border-border bg-background hover:border-primary"}`}>
                  {submitted ? <span className="absolute inset-y-0 left-0 bg-secondary/35 transition-all" style={{ width: `${percent}%` }} /> : null}
                  <span className="relative flex items-center justify-between gap-4">
                    <span className="flex items-center gap-3 font-bold text-foreground"><span className={`grid h-5 w-5 place-items-center rounded-full border ${isSelected ? "border-accent bg-accent text-accent-foreground" : "border-input"}`}>{isSelected ? <Check className="h-3 w-3" /> : null}</span>{option.label}</span>
                    {submitted ? <span className="font-black text-foreground">{percent}%</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-6 flex items-center justify-between gap-4">
            <p aria-live="polite" className="text-sm text-muted-foreground">{submitted ? "Merci, ton vote est comptabilisé pour cette démo." : "Un seul choix possible"}</p>
            <Button disabled={!selected || submitted} onClick={() => setSubmitted(true)} className="bg-accent text-accent-foreground hover:bg-accent/90">{submitted ? "Vote envoyé" : "Voter"}<ArrowRight /></Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Events() {
  const [registered, setRegistered] = useState<string[]>([]);
  return (
    <section id="evenements" className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading eyebrow="On se retrouve" title="Les prochains rendez-vous" intro="After classes, soirées et moments collectifs : retrouve ici les dates à ne pas manquer." />
        <div className="grid gap-5 lg:grid-cols-2">
          {studentEvents.map((event, index) => {
            const isRegistered = registered.includes(event.id);
            return (
              <article key={event.id} className="grid overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-[130px_1fr]">
                <div className={`flex min-h-36 flex-col items-center justify-center p-6 ${index === 0 ? "bg-secondary text-secondary-foreground" : "bg-accent text-accent-foreground"}`}>
                  <span className="text-5xl font-black">{event.day}</span><span className="text-xs font-black uppercase">{event.month}</span>
                </div>
                <div className="p-6">
                  <span className="text-xs font-black uppercase text-accent">{event.type}</span>
                  <h3 className="mt-2 text-2xl font-black text-foreground">{event.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{event.note}</p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground"><span className="flex items-center gap-2"><MapPin className="h-4 w-4" />{event.location}</span><span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{event.time}</span></div>
                  <Button variant={isRegistered ? "secondary" : "outline"} onClick={() => setRegistered((values) => isRegistered ? values.filter((value) => value !== event.id) : [...values, event.id])} className="mt-6">
                    {isRegistered ? <><Check /> Intérêt enregistré</> : <>Ça m’intéresse <ArrowRight /></>}
                  </Button>
                </div>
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
    <section id="vie-etudiante" className="bg-primary py-20 text-primary-foreground md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="mb-3 text-xs font-black uppercase text-secondary">Vie étudiante</p>
          <h2 className="text-4xl font-black leading-tight text-primary-foreground md:text-6xl">Une idée ?<br />Fais-la vivre.</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-primary-foreground/70">Une proposition d’événement, une amélioration concrète ou juste une envie à partager : le BDE est là pour l’écouter et la faire avancer avec toi.</p>
          <Button className="mt-8 h-12 bg-accent px-6 text-accent-foreground hover:bg-accent/90" onClick={() => window.location.href = "mailto:?subject=Une idée pour le BDE Stan Cannes"}>Proposer une idée <Lightbulb /></Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-primary-foreground/20 bg-primary-foreground/5 p-6"><MessageCircleMore className="text-secondary" /><h3 className="mt-8 text-xl font-black text-primary-foreground">Parler au BDE</h3><p className="mt-2 text-primary-foreground/65">Viens nous voir ou utilise le canal de contact qui sera bientôt indiqué ici.</p></div>
          <div className="rounded-lg bg-secondary p-6 text-secondary-foreground"><PartyPopper /><h3 className="mt-8 text-xl font-black text-secondary-foreground">Monter un projet</h3><p className="mt-2 text-secondary-foreground/75">Trouve une équipe, structure ton idée et construis-la avec nous.</p></div>
          <div className="rounded-lg bg-accent p-6 text-accent-foreground sm:col-span-2"><div className="flex items-start justify-between gap-6"><div><h3 className="text-xl font-black text-accent-foreground">La boîte à idées</h3><p className="mt-2 text-accent-foreground/75">Les meilleures initiatives commencent souvent par une phrase toute simple.</p></div><ArrowRight className="h-7 w-7" /></div></div>
        </div>
      </div>
    </section>
  );
}

const perkIcons = { ticket: Ticket, gift: Gift, sparkles: Sparkles };

function Perks() {
  return (
    <section id="bons-plans" className="bg-muted py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading eyebrow="Les petits plus" title="Bons plans & avantages" intro="Des offres utiles, vérifiées et ajoutées au fil des partenariats du BDE." />
        <div className="divide-y divide-border border-y border-border">
          {perks.map((perk) => {
            const Icon = perkIcons[perk.icon];
            return <article key={perk.title} className="grid gap-5 py-7 md:grid-cols-[64px_0.65fr_1fr_auto] md:items-center"><span className="grid h-12 w-12 place-items-center border border-primary text-primary"><Icon /></span><h3 className="text-xl font-black text-foreground">{perk.title}</h3><p className="leading-relaxed text-muted-foreground">{perk.text}</p><span className="text-xs font-black uppercase text-accent">Bientôt</span></article>;
          })}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-primary-foreground/10 bg-primary py-12 text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 md:flex-row md:items-end md:justify-between md:px-8">
        <div><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-md bg-accent font-black text-accent-foreground">S</span><span className="font-black">BDE Stan Cannes</span></div><p className="mt-4 max-w-md text-sm text-primary-foreground/60">Par les élèves, pour les élèves. Les coordonnées et réseaux officiels seront ajoutés après validation.</p></div>
        <div className="flex items-center gap-3"><Button variant="outline" size="icon" aria-label="Instagram, bientôt disponible" disabled className="border-primary-foreground/20 text-primary-foreground"><Instagram /></Button><span className="text-xs text-primary-foreground/50">© 2026 BDE Stan Cannes</span></div>
      </div>
    </footer>
  );
}

function BdeHome() {
  return <main><Header /><Hero /><News /><Poll /><Events /><StudentLife /><Perks /><Footer /></main>;
}