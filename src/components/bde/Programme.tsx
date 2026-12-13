import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CalendarPlus,
  Clock3,
  MapPin,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { useSavedDates } from "@/hooks/use-programme";
import { downloadCalendar } from "@/lib/calendar";
import {
  matchesDate,
  eventPath,
  eventTime,
  parisDate,
  campaign,
  type AgendaItem,
} from "@/lib/programme";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

async function shareEvent(item: AgendaItem) {
  const url = new URL(eventPath(item), window.location.origin).href;
  if (navigator.share) {
    try {
      await navigator.share({
        title: item.title,
        text: item.title + (item.tentative ? " (à confirmer)" : ""),
        url,
      });
      return;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Lien copié. Tu peux l’envoyer à ta promo.");
  } catch {
    window.prompt("Copie ce lien pour partager la date", url);
  }
}

export function EventTools({ item, compact = false }: { item: AgendaItem; compact?: boolean }) {
  return (
    <>
      <button
        type="button"
        className={compact ? "event-tool compact" : "event-tool"}
        title="Ajouter au calendrier"
        aria-label="Ajouter au calendrier"
        onClick={() => downloadCalendar([item])}
      >
        <CalendarPlus />
        {!compact && "Calendrier"}
      </button>
      <button
        type="button"
        className={compact ? "event-tool compact" : "event-tool"}
        title="Partager"
        aria-label="Partager"
        onClick={() => void shareEvent(item)}
      >
        <Share2 />
        {!compact && "Partager"}
      </button>
    </>
  );
}

export function Venue({ location }: { location: string }) {
  return (
    <a
      href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(location)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 hover:underline underline-offset-4"
    >
      <MapPin size={18} />
      {location}
    </a>
  );
}

export function Programme({
  items,
  limit,
  selected,
  onSelect,
}: {
  items: AgendaItem[];
  limit?: number;
  selected?: string | undefined;
  onSelect?: (id: string | undefined) => void;
}) {
  const [local, setLocal] = useState<string>();
  const [favorites, setFavorites] = useState(false);
  const { saved, toggle } = useSavedDates();
  const picked = items.filter((e) => saved.some((id) => matchesDate(e, id)));
  const list = favorites ? picked : items.slice(0, limit);
  const active = items.find((e) => matchesDate(e, onSelect ? selected : local));
  const change = onSelect ?? setLocal;
  return (
    <section className="programme" id="agenda">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mb-6">
        <h2 className="section-title mr-auto">L’agenda</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="filter-chip"
            aria-pressed={!favorites}
            onClick={() => setFavorites(false)}
          >
            Tout
          </button>
          <button
            type="button"
            className="filter-chip"
            aria-pressed={favorites}
            onClick={() => setFavorites(true)}
          >
            <Bookmark size={15} /> Favoris ({picked.length})
          </button>
        </div>
      </div>
      <ul className="divide-y border-y">
        {list.map((item) => {
          const checked = picked.includes(item);
          return (
            <li key={item.id} className="flex items-center gap-2">
              <button type="button" className="date-row group" onClick={() => change(item.id)}>
                <time dateTime={item.start}>
                  {parisDate(item.start, { day: "2-digit" })}
                  <span>{parisDate(item.start, { month: "short" }).replace(".", "")}</span>
                </time>
                <span className="flex flex-col gap-1 min-w-0">
                  <b className="text-lg sm:text-2xl tracking-tight group-hover:text-primary">
                    {item.title}
                  </b>
                  <span className="text-sm text-muted-foreground">
                    {item.tentative
                      ? "Date à confirmer"
                      : [eventTime(item), item.location].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <ArrowUpRight className="ml-auto hidden sm:block shrink-0" />
              </button>
              <button
                className="event-tool"
                type="button"
                onClick={() => toggle(item)}
                aria-label={
                  (checked ? "Retirer des favoris • " : "Ajouter aux favoris • ") + item.title
                }
                aria-pressed={checked}
              >
                <Bookmark fill={checked ? "currentColor" : "none"} />
              </button>
            </li>
          );
        })}
      </ul>
      {!list.length && (
        <p className="py-7 text-muted-foreground">
          {favorites
            ? "Touche le marque-page d’une date pour la garder sur cet appareil."
            : "Le BDE prépare les prochaines dates."}
        </p>
      )}
      <div className="flex flex-wrap justify-between gap-2 mt-4">
        {favorites && !!picked.length && (
          <Button onClick={() => downloadCalendar(picked)} variant="outline">
            <CalendarPlus />
            Exporter mes favoris (.ics)
          </Button>
        )}
        {limit && (
          <Link
            to="/evenements"
            className="inline-flex items-center gap-2 py-3 text-sm font-bold hover:underline"
          >
            Tous les événements <ArrowRight size={17} />
          </Link>
        )}
      </div>
      <Dialog
        open={!!active}
        onOpenChange={(v) => {
          if (!v) change(undefined);
        }}
      >
        <DialogContent>
          {active && (
            <>
              <p className="eyeline text-primary">
                {parisDate(active.start, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <DialogTitle className="section-title">{active.title}</DialogTitle>
              <DialogDescription className="text-base">
                {active.description || "Les détails de cette date seront précisés par le BDE."}
              </DialogDescription>
              {active.tentative ? (
                <p className="text-sm font-bold">Date prévisionnelle · À confirmer</p>
              ) : (
                <div className="flex flex-wrap gap-4 text-sm">
                  <p className="inline-flex items-center gap-2">
                    <Clock3 size={17} />
                    {eventTime(active)}
                  </p>
                  {active.location && <Venue location={active.location} />}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <EventTools item={active} />
              </div>
              {!active.tentative &&
                (active.id === campaign.id ? (
                  <Button asChild>
                    <Link to="/bal-masque">
                      Voir la billetterie <ArrowRight />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild>
                    <Link to="/evenements" search={{}} hash={"event-" + active.id}>
                      Voir la billetterie <ArrowRight />
                    </Link>
                  </Button>
                ))}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
