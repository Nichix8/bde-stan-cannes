import { useEffect, useMemo, useState } from "react";
import { classLabel } from "@/lib/afterclass-flow";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";
import { downloadCsv } from "@/lib/admin-exports";
import { isMinor } from "@/lib/minor";

const db = supabase as any;

type Row = {
  ticket_id: string;
  status: string;
  name: string | null;
  class_track: string | null;
  age: number | null;
  gender: string | null;
  adherent: boolean | null;
  tier: string | null;
  price_cents: number | null;
  paid_at: string | null;
  used_at: string | null;
  scanned_by: string | null;
  method: string | null;
};

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "";

export function CheckinsAdmin() {
  const qc = useQueryClient();
  const [eventId, setEventId] = useState("");
  const [q, setQ] = useState("");
  const [onlyEntered, setOnlyEntered] = useState(true);

  const { data: events = [] } = useQuery<{ id: string; title: string; starts_at: string }[]>({
    queryKey: ["checkin_events"],
    queryFn: async () => (await db.from("events").select("id,title,starts_at").order("starts_at", { ascending: false })).data ?? [],
  });
  useEffect(() => {
    if (!eventId && events.length) {
      const next = [...events].reverse().find((e) => new Date(e.starts_at).getTime() >= Date.now() - 36 * 3600e3);
      const pick = next ?? events[0];
      if (pick) setEventId(pick.id);
    }
  }, [events, eventId]);

  const { data: rows = [], isLoading } = useQuery<Row[]>({
    queryKey: ["checkins", eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await db.rpc("admin_event_checkins", { _event: eventId });
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: 15_000,
  });

  useEffect(() => {
    if (!eventId) return;
    const ch = db
      .channel(`checkins-${eventId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "tickets", filter: `event_id=eq.${eventId}` }, () =>
        void qc.invalidateQueries({ queryKey: ["checkins", eventId] }),
      )
      .subscribe();
    return () => void db.removeChannel(ch);
  }, [eventId, qc]);

  const entered = rows.filter((r) => r.status === "used");
  const paid = rows.filter((r) => r.status === "paid" || r.status === "used");
  const minorsIn = entered.filter((r) => isMinor(r.age)).length;
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (onlyEntered ? entered : rows).filter((r) => !n || `${r.name} ${r.class_track}`.toLowerCase().includes(n));
  }, [rows, entered, q, onlyEntered]);

  function exportCsv() {
    const ev = events.find((e) => e.id === eventId);
    downloadCsv(
      `entrees-${(ev?.title ?? "evenement").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`,
      shown.map((r) => ({
        Nom: r.name ?? "",
        Classe: classLabel(r.class_track),
        Âge: r.age ?? "",
        Mineur: isMinor(r.age) ? "oui" : "non",
        Genre: r.gender ?? "",
        Adhérent: r.adherent ? "oui" : "non",
        Tarif: r.tier ?? "",
        Prix: r.price_cents != null ? r.price_cents / 100 : "",
        Statut: r.status === "used" ? "entré" : r.status === "paid" ? "payé" : "réservé",
        "Heure d'entrée": fmt(r.used_at),
        "Scanné par": r.scanned_by ?? "",
        Méthode: r.method === "manual" ? "manuel" : r.method === "qr" ? "QR" : "",
      })),
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Événement"
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          className="h-9 rounded-md border border-border bg-card px-3 text-sm"
        >
          {events.map((e) => (
            <option key={e.id} value={e.id}>{e.title}</option>
          ))}
        </select>
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un nom" className="pl-9" />
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyEntered} onChange={(e) => setOnlyEntered(e.target.checked)} /> Entrés seulement
        </label>
        <Button variant="outline" onClick={exportCsv} disabled={!shown.length}>
          <Download className="size-4" /> CSV
        </Button>
      </div>

      <div className="flex flex-wrap gap-6 border-y border-border py-3 font-mono-meta text-sm tabular-nums">
        <span>Entrés <b>{entered.length}</b></span>
        <span>Payés <b>{paid.length}</b></span>
        <span>Restants <b>{paid.length - entered.length}</b></span>
        <span className={minorsIn ? "rounded bg-yellow-300 px-2 text-slate-950" : ""}>Mineurs entrés <b>{minorsIn}</b></span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-2 animate-pulse rounded-full bg-emerald-500" /> En direct
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["Heure", "Nom", "Classe", "Âge", "Genre", "Adhérent", "Tarif", "Scanné par", "Méthode"].map((h) => (
                <th key={h} className="border-b border-border px-2 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const minor = isMinor(r.age);
              return (
                <tr key={r.ticket_id} className={minor ? "bg-yellow-100 dark:bg-yellow-400/20" : ""}>
                  <td className="border-b border-border px-2 py-2 font-mono-meta tabular-nums">
                    {r.used_at ? new Date(r.used_at).toLocaleTimeString("fr-FR") : "—"}
                  </td>
                  <td className="border-b border-border px-2 py-2 font-semibold">
                    <span className={minor ? "rounded bg-yellow-300 px-1.5 text-slate-950" : ""}>{r.name || "—"}</span>
                    {minor ? <span className="ml-2 text-[10px] font-bold uppercase text-yellow-700">Mineur</span> : null}
                  </td>
                  <td className="border-b border-border px-2 py-2">{classLabel(r.class_track)}</td>
                  <td className="border-b border-border px-2 py-2 tabular-nums">{r.age ?? "?"}</td>
                  <td className="border-b border-border px-2 py-2">{r.gender ?? ""}</td>
                  <td className="border-b border-border px-2 py-2">{r.adherent ? "Oui" : "Non"}</td>
                  <td className="border-b border-border px-2 py-2">
                    {r.tier ?? ""}{r.price_cents != null ? ` · ${r.price_cents / 100} €` : ""}
                  </td>
                  <td className="border-b border-border px-2 py-2">{r.scanned_by ?? ""}</td>
                  <td className="border-b border-border px-2 py-2">{r.method === "manual" ? "Manuel" : r.method === "qr" ? "QR" : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!isLoading && !shown.length ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Personne n'est encore entré.</p>
        ) : null}
      </div>
    </section>
  );
}
