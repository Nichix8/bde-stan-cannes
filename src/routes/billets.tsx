import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { formatEventDate, formatPrice, TICKET_STATUS_LABEL, type EventRow, type TicketRow, type TierRow } from "@/lib/ticketing";

export const Route = createFileRoute("/billets")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/connexion" });
  },
  head: () => ({
    meta: [
      { title: "Mes billets — BDE Stan Cannes" },
      { name: "description", content: "Tes billets QR pour les événements du BDE Stan Cannes." },
      { property: "og:title", content: "Mes billets — BDE Stan Cannes" },
      { property: "og:description", content: "Tes billets QR pour les événements du BDE Stan Cannes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TicketsPage,
});

const db = supabase as any;
type Full = TicketRow & { events: EventRow; ticket_tiers: TierRow };

function TicketsPage() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery<Full[]>({
    queryKey: ["my_tickets_full", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await db
        .from("tickets")
        .select("*, events(*), ticket_tiers(*)")
        .eq("user_id", session!.user.id)
        .neq("status", "cancelled")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: 15000,
  });

  async function cancel(id: string) {
    const { error } = await db.from("tickets").update({ status: "cancelled" }).eq("id", id);
    if (error) return void toast.error("Annulation impossible.");
    toast.success("Réservation annulée.");
    qc.invalidateQueries({ queryKey: ["my_tickets_full"] });
    qc.invalidateQueries({ queryKey: ["events"] });
  }

  return (
    <ModuleShell index="08" eyebrow="Mon compte" title="Mes billets" intro="Présente le QR à l'entrée. Il change toutes les 30 secondes : une capture d'écran ne fonctionne pas.">
      {isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p> : null}
      {!isLoading && !data.length ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-sm text-muted-foreground">
          Aucun billet. <Link to="/evenements" className="underline">Voir les événements</Link>
        </p>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2">
        {data.map((t) => (
          <article key={t.id} className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs">
            <p className="workspace-kicker text-muted-foreground">{TICKET_STATUS_LABEL[t.status]}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold">{t.events.title}</h2>
            <p className="text-sm text-muted-foreground">{formatEventDate(t.events.starts_at)} · {t.ticket_tiers.name} · {formatPrice(t.ticket_tiers.price_cents)}</p>
            {t.status === "paid" ? <DynamicQr ticketId={t.id} /> : null}
            {t.status === "reserved" ? (
              <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                <p>Paiement en attente : le QR apparaîtra dès que le BDE aura confirmé ton paiement.</p>
                <Button size="sm" variant="outline" onClick={() => cancel(t.id)}>Annuler la réservation</Button>
              </div>
            ) : null}
            {t.status === "used" && t.used_at ? (
              <p className="mt-4 text-sm text-muted-foreground">Scanné le {new Date(t.used_at).toLocaleString("fr-FR")}.</p>
            ) : null}
          </article>
        ))}
      </div>
    </ModuleShell>
  );
}

function DynamicQr({ ticketId }: { ticketId: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    async function tick() {
      const { data, error } = await db.rpc("ticket_qr_token", { _ticket: ticketId });
      if (!alive) return;
      if (error || !data) return setFailed(true);
      setFailed(false);
      setSrc(await QRCode.toDataURL(data as string, { margin: 1, width: 320, errorCorrectionLevel: "M" }));
    }
    void tick();
    const id = setInterval(tick, 10000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [ticketId]);
  return (
    <div className="mt-5 flex flex-col items-center gap-2 rounded-xl border border-border bg-background p-4">
      {src ? (
        <img src={src} alt="QR code du billet" className="size-64 [image-rendering:pixelated]" />
      ) : (
        <div className="size-64 animate-pulse rounded bg-muted" />
      )}
      <p className="text-xs text-muted-foreground">{failed ? "QR indisponible, vérifie ta connexion." : "Augmente la luminosité de l'écran à l'entrée."}</p>
    </div>
  );
}
