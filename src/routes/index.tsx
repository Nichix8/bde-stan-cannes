import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Ticket,
  ArrowRight,
} from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/bde/SiteHeader";
import { EventTools, Programme, Venue } from "@/components/bde/Programme";
import { PollList } from "@/components/bde/polls/PollList";
import { useProgramme } from "@/hooks/use-programme";
import {
  campaign,
  eventArtwork,
  eventTime,
  highlights,
  parisDate,
  type AgendaItem,
} from "@/lib/programme";
import { computeCountdown, type CountdownParts } from "@/lib/afterclass";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { WeeklyMood } from "@/components/bde/WeeklyMood";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "BDE Stan Cannes · Événements, billets et vie étudiante" },
      {
        name: "description",
        content:
          "Le BDE de Stanislas Cannes. Retrouve les soirées, tes billets, les photos, les votes et le programme de ta promo.",
      },
    ],
  }),
  component: BdeHome,
});

function Countdown({ start }: { start: string }) {
  const [parts, setParts] = useState<CountdownParts>();
  useEffect(() => {
    const tick = () => setParts(computeCountdown(start));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [start]);
  if (parts?.isLive) return null;
  return (
    <div className="countdown" role="timer" aria-label="Temps avant l’événement">
      {(["days", "hours", "minutes", "seconds"] as const).map((key, i) => (
        <span key={key}>
          {parts ? String(parts[key]).padStart(2, "0") : "––"}
          <small>{["Jours", "Heures", "Min", "Sec"][i]}</small>
        </span>
      ))}
    </div>
  );
}

function Spotlight({ item }: { item: AgendaItem | undefined }) {
  const { session } = useAuth();
  const { data: ticket } = useQuery({
    queryKey: ["my_tickets", "home", session?.user.id, item?.id],
    enabled: !!session && !!item,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("status")
        .eq("user_id", session!.user.id)
        .eq("event_id", item!.id)
        .in("status", ["paid", "reserved", "used"])
        .limit(1);
      if (error) throw error;
      return data?.[0]?.status ?? null;
    },
  });
  const masquerade = item?.id === campaign.id;
  const art = item ? eventArtwork(item) : "riviera";
  const title = masquerade ? "Bal masqué" : (item?.title ?? "Stan Cannes");
  const live = item && Date.parse(item.start) <= Date.now();
  return (
    <section className={"spotlight art-" + art} aria-labelledby="spotlight-title">
      <picture>
        {masquerade && <source media="(max-width: 700px)" srcSet="/campagne/masque-small.webp" />}
        <img src={"/campagne/" + art + ".webp"} fetchPriority="high" alt="" />
      </picture>
      <div className="wrap">
        <div className="spotlight-content">
          <div className="eyeline">
            <span className="signal" />
            {masquerade ? "After-Class #2" : item ? "À l’affiche" : "Bureau des étudiants"}
          </div>
          <h1
            className={"poster-title" + (title.length > 12 ? " long-title" : "")}
            id="spotlight-title"
          >
            {title}
            {masquerade && (
              <svg
                aria-hidden="true"
                viewBox="0 0 360 24"
                className="stroke"
                preserveAspectRatio="none"
              >
                <path
                  fill="currentColor"
                  d="M0 21C72 5 221 -4 334 4L358 8L342 9L354 11Q150 7 8 24L26 20Z"
                />
              </svg>
            )}
          </h1>
          {item ? (
            <div className="event-meta">
              <span>
                <CalendarDays size={18} />
                {parisDate(item.start, { weekday: "long", day: "numeric", month: "long" }).replace(
                  /^./,
                  (c) => c.toUpperCase(),
                )}
              </span>
              <span>
                <Clock3 size={18} />
                {eventTime(item)}
              </span>
              {item.location && <Venue location={item.location} />}
            </div>
          ) : (
            <p>Le rendez-vous des étudiants de Stanislas à Cannes.</p>
          )}
          <div className="spotlight-links">
            {ticket || live ? (
              <Link to="/billets" className="pill-link">
                <Ticket />
                {ticket === "reserved" ? "Finaliser ma place" : "Mes billets"}
              </Link>
            ) : masquerade ? (
              <Link to="/bal-masque" className="pill-link">
                <Ticket />
                Prendre ma place
                <ArrowUpRight />
              </Link>
            ) : (
              <Link
                to="/evenements"
                hash={item ? "event-" + item.id : "agenda"}
                className="pill-link"
              >
                {item ? "Voir les tarifs" : "Voir l’agenda"}
                <ArrowUpRight />
              </Link>
            )}
            {item && <EventTools item={item} compact />}
          </div>
        </div>
        {item && <Countdown start={item.start} />}
      </div>
    </section>
  );
}

function CampusHighlights() {
  return (
    <section className="highlights">
      <div className="flex items-center justify-between gap-2">
        <h2 className="section-title">
          À la une
          <svg aria-hidden="true" viewBox="0 0 42 42">
            <path
              d="M2 27 6 2l6 1-7 24ZM11 30 32 6l5 6-24 21ZM17 37l23-5 1 6-24 2Z"
              fill="currentColor"
            />
          </svg>
        </h2>
        <a
          href="#agenda"
          className="inline-flex items-center gap-2 py-3 text-sm font-bold hover:underline underline-offset-4"
        >
          Voir l’agenda <ArrowDownRight size={19} />
        </a>
      </div>
      <div className="covers">
        {highlights.map(({ title, tag, image, ...target }) => (
          <Link key={image} {...target} className="cover">
            <img src={"/campagne/" + image + ".webp"} width="960" height="640" alt="" />
            <span className="eyeline">{tag}</span>
            <h3>{title}</h3>
            <ArrowUpRight aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function BdeHome() {
  const { items } = useProgramme();
  return (
    <>
      <SiteHeader />
      <main>
        <Spotlight item={items.find((item) => !item.tentative)} />
        <div className="wrap">
          <CampusHighlights />
          <Programme items={items} limit={4} />
          <section className="campus-voice" id="sondages">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="section-title">À toi de voter</h2>
                <Link
                  className="inline-flex items-center gap-2 text-sm font-bold hover:underline"
                  to="/votes"
                >
                  Tous les votes <ArrowRight size={16} />
                </Link>
              </div>
              <PollList
                limit={1}
                openOnly
                emptyText="Pas de vote en cours. Retrouve les résultats des derniers sondages."
              />
            </div>
            <WeeklyMood />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
