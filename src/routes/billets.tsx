import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { playClick } from "@/lib/minor";
import { toast } from "sonner";
import { CheckCircle2, Maximize2, RefreshCw, ShieldCheck, WifiOff } from "lucide-react";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import {
  buildBde2QrToken,
  clearQrBundle,
  loadQrBundle,
  saveQrBundle,
  type CachedQrBundle,
} from "@/lib/qr-crypto";
import { supabase } from "@/lib/supabase";
import { payForTicket } from "@/lib/pay-ticket";
import { confirmTicketPayment } from "@/lib/helloasso.functions";
import {
  formatEventDate,
  formatPrice,
  TICKET_STATUS_LABEL,
  type EventRow,
  type TicketRow,
  type TierRow,
} from "@/lib/ticketing";

export const Route = createFileRoute("/billets")({
  staticData: { sitemap: false },
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/connexion", search: { redirect: "/billets" } });
  },
  head: () => ({
    meta: [
      { title: "Mes billets · BDE Stan Cannes" },
      { name: "description", content: "Tes billets QR pour les événements du BDE Stan Cannes." },
      { property: "og:title", content: "Mes billets · BDE Stan Cannes" },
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

const STATUS_BADGE: Record<TicketRow["status"], string> = {
  paid: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  reserved: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  used: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/12 text-destructive",
};

function TicketsPage() {
  const { session, profile } = useAuth();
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
    refetchInterval: 5_000,
  });

  // Live "scanned" confirmation: realtime push, with the 5s poll as fallback.
  const [scannedAt, setScannedAt] = useState<string | null>(null);
  const prevStatus = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    for (const t of data) {
      const before = prevStatus.current.get(t.id);
      if (before && before !== "used" && t.status === "used") {
        setScannedAt(t.used_at ?? new Date().toISOString());
        playClick();
        navigator.vibrate?.([60, 40, 120]);
      }
      prevStatus.current.set(t.id, t.status);
    }
  }, [data]);
  useEffect(() => {
    if (!session) return;
    const ch = db
      .channel(`my-tickets-${session.user.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "tickets", filter: `user_id=eq.${session.user.id}` },
        () => void qc.invalidateQueries({ queryKey: ["my_tickets_full"] }),
      )
      .subscribe();
    return () => void db.removeChannel(ch);
  }, [session, qc]);

  // Retour de HelloAsso : on vérifie le paiement auprès d'eux (quelques essais, le temps que ça se confirme).
  useEffect(() => {
    if (!session) return;
    const q = new URLSearchParams(window.location.search);
    const ticket = q.get("ticket");
    if (q.get("paiement") === "erreur") toast.error("Paiement annulé ou refusé. Ton billet reste bloqué quelques minutes.");
    if (q.get("paiement") !== "ok" || !ticket) return;
    window.history.replaceState(null, "", "/billets");
    let tries = 0;
    const check = async () => {
      tries++;
      try {
        const r = await confirmTicketPayment({ data: { accessToken: session.access_token, ticketId: ticket } });
        if (r.status === "paid") {
          toast.success("Paiement confirmé, ton billet est prêt !");
          qc.invalidateQueries({ queryKey: ["my_tickets_full"] });
          return;
        }
        if (r.status === "refund") return void toast.error("Paiement reçu mais place indisponible : contacte le BDE pour un remboursement.");
      } catch {
        /* on réessaie */
      }
      if (tries < 6) setTimeout(check, 3000);
      else toast.message("Paiement en cours de validation, la page se mettra à jour toute seule.");
    };
    void check();
  }, [session, qc]);

  async function cancel(id: string) {
    const { error } = await db.from("tickets").update({ status: "cancelled" }).eq("id", id);
    if (error) return void toast.error("Annulation impossible.");
    clearQrBundle(id);
    toast.success("Réservation annulée.");
    qc.invalidateQueries({ queryKey: ["my_tickets_full"] });
    qc.invalidateQueries({ queryKey: ["my_tickets"] });
    qc.invalidateQueries({ queryKey: ["events"] });
  }

  const holderLabel = [
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" "),
    profile?.class_track,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <ModuleShell
      title="Mes billets"
      intro="Présente ce QR à l'entrée (luminosité au maximum). Il se renouvelle toutes les 30 secondes et continue de fonctionner même sans réseau une fois chargé."
      aside={
        <Button asChild variant="outline" className="press rounded-full bg-card">
          <Link to="/evenements">Voir les soirées</Link>
        </Button>
      }
    >
      {scannedAt ? (
        <button
          type="button"
          onClick={() => setScannedAt(null)}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-emerald-500 p-6 text-center text-white"
          aria-label="Fermer"
        >
          <ShieldCheck className="size-20" />
          <span className="font-display text-4xl font-bold">Billet scanné avec succès</span>
          <span className="font-mono-meta text-lg">{new Date(scannedAt).toLocaleTimeString("fr-FR")}</span>
          <span className="text-sm opacity-90">Bonne soirée !</span>
        </button>
      ) : null}
      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-muted" />
        </div>
      ) : null}
      {!isLoading && !data.length ? (
        <div className="rounded-2xl border border-border/80 bg-card px-6 py-10 text-sm text-muted-foreground">
          Aucun billet pour le moment.{" "}
          <Link to="/evenements" className="font-medium text-primary hover:underline">
            Réserver une place →
          </Link>
        </div>
      ) : null}
      <div className="grid gap-6 md:grid-cols-2">
        {data.map((t) => (
          <article
            key={t.id}
            className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs"
          >
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono-meta text-xs tabular-nums text-muted-foreground">
                    {formatEventDate(t.events.starts_at)}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground">
                    {t.events.title}
                  </h2>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE[t.status]}`}>
                  {TICKET_STATUS_LABEL[t.status]}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {holderLabel ? (
                  <>
                    <span className="font-semibold text-foreground">{holderLabel}</span>
                    <span>·</span>
                  </>
                ) : null}
                <span className="font-medium text-foreground">{t.ticket_tiers.name}</span>
                <span>·</span>
                <span className="font-mono-meta tabular-nums">{formatPrice(t.ticket_tiers.price_cents)}</span>
                {t.events.location ? (
                  <>
                    <span>·</span>
                    <span>{t.events.location}</span>
                  </>
                ) : null}
              </div>
            </div>

            <div className="relative border-t border-dashed border-border">
              <span className="absolute -left-2.5 -top-2.5 size-5 rounded-full border border-border/80 bg-background" aria-hidden="true" />
              <span className="absolute -right-2.5 -top-2.5 size-5 rounded-full border border-border/80 bg-background" aria-hidden="true" />
            </div>

            <div className="p-6">
              {t.status === "paid" ? (
                <DynamicQr
                  ticketId={t.id}
                  eventTitle={t.events.title}
                  holderLabel={holderLabel}
                  tierLabel={t.ticket_tiers.name}
                />
              ) : null}
              {t.status === "reserved" ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
                    <p>
                      Place bloquée 30 minutes. Paie en ligne : ton QR apparaît ici dès que le paiement est validé.
                    </p>
                  </div>
                  <Button
                    size="lg"
                    className="press w-full rounded-full"
                    onClick={() => session && payForTicket(session.access_token, t.id)}
                  >
                    Payer {formatPrice(t.ticket_tiers.price_cents)}
                  </Button>
                  <Button size="sm" variant="outline" className="press rounded-full" onClick={() => cancel(t.id)}>
                    Annuler la réservation
                  </Button>
                </div>
              ) : null}
              {t.status === "used" ? (
                <div className="flex items-center gap-2.5 rounded-xl bg-muted/60 p-3.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                  <span>
                    Entrée validée{t.used_at ? ` le ${new Date(t.used_at).toLocaleString("fr-FR")}` : ""}.
                  </span>
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </ModuleShell>
  );
}

function DynamicQr({
  ticketId,
  eventTitle,
  holderLabel,
  tierLabel,
}: {
  ticketId: string;
  eventTitle: string;
  holderLabel: string;
  tierLabel: string;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const [offlineReady, setOfflineReady] = useState(false);
  const [usingOfflineCache, setUsingOfflineCache] = useState(false);
  const [failed, setFailed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [fullscreen, setFullscreen] = useState(false);

  const bundleRef = useRef<CachedQrBundle | null>(null);
  const lastRenderedTokenRef = useRef<string>("");

  const renderTokenImage = useCallback(async (token: string) => {
    if (lastRenderedTokenRef.current === token) return;
    lastRenderedTokenRef.current = token;
    const dataUrl = await QRCode.toDataURL(token, {
      margin: 2,
      width: 360,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#ffffff" },
    });
    setSrc(dataUrl);
  }, []);

  const renderFromLocalBundle = useCallback(async () => {
    const b = bundleRef.current;
    if (!b) return false;
    const serverNowSec = (Date.now() + b.clockOffsetMs) / 1000;
    const { token, secondsRemaining } = buildBde2QrToken(ticketId, b.key, serverNowSec);
    setSecondsLeft(secondsRemaining);
    setFailed(false);
    await renderTokenImage(token);
    return true;
  }, [ticketId, renderTokenImage]);

  const syncBundleFromServer = useCallback(async () => {
    const { data, error } = await db.rpc("ticket_qr_bundle", { _ticket: ticketId });
    if (!error && data?.key && typeof data.server_epoch === "number") {
      const saved = saveQrBundle(ticketId, data.key as string, Number(data.server_epoch));
      bundleRef.current = saved;
      setOfflineReady(true);
      setUsingOfflineCache(false);
      await renderFromLocalBundle();
      return;
    }

    // If offline or RPC temporarily unreachable, keep generating valid BDE2 tokens from cached key
    if (bundleRef.current) {
      setUsingOfflineCache(true);
      await renderFromLocalBundle();
      return;
    }

    // Legacy BDE1 fallback
    const legacy = await db.rpc("ticket_qr_token", { _ticket: ticketId });
    if (!legacy.error && legacy.data) {
      setFailed(false);
      setSecondsLeft(15);
      await renderTokenImage(legacy.data as string);
      return;
    }

    setFailed(true);
  }, [ticketId, renderFromLocalBundle, renderTokenImage]);

  useEffect(() => {
    let alive = true;
    const cached = loadQrBundle(ticketId);
    if (cached) {
      bundleRef.current = cached;
      setOfflineReady(true);
      void renderFromLocalBundle();
    }

    void syncBundleFromServer();

    const secondTicker = window.setInterval(() => {
      if (!alive) return;
      if (bundleRef.current) {
        void renderFromLocalBundle();
      } else {
        setSecondsLeft((s) => (s > 1 ? s - 1 : 15));
      }
    }, 1000);

    // Re-sync clock offset periodically when online, or retry legacy every 12s if bundle not available
    const networkSync = window.setInterval(() => {
      if (!alive) return;
      if (!bundleRef.current || navigator.onLine) {
        void syncBundleFromServer();
      }
    }, 60_000);

    const onWake = () => {
      if (!alive || document.visibilityState === "hidden") return;
      if (bundleRef.current) {
        void renderFromLocalBundle();
      }
      void syncBundleFromServer();
    };

    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    window.addEventListener("online", onWake);

    return () => {
      alive = false;
      window.clearInterval(secondTicker);
      window.clearInterval(networkSync);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("focus", onWake);
      window.removeEventListener("online", onWake);
    };
  }, [ticketId, renderFromLocalBundle, syncBundleFromServer]);

  const pct = Math.max(4, Math.min(100, Math.round((secondsLeft / 30) * 100)));

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={() => src && setFullscreen(true)}
          className="group relative rounded-2xl border border-border bg-white p-3.5 shadow-xs transition-transform active:scale-[0.99]"
          aria-label="Agrandir le QR code en plein écran"
        >
          {src ? (
            <img src={src} alt="QR code du billet" className="size-56 [image-rendering:pixelated]" />
          ) : (
            <div className="size-56 animate-pulse rounded-xl bg-slate-100" />
          )}
        </button>

        <div className="w-full max-w-[252px] space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-700 ease-linear"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-mono-meta tabular-nums">
              {failed && !src ? (
                <>
                  <WifiOff className="size-3.5 text-destructive" />
                  Connexion requise
                </>
              ) : usingOfflineCache ? (
                <>
                  <ShieldCheck className="size-3.5 text-emerald-600" />
                  Actif hors-ligne · {secondsLeft}s
                </>
              ) : (
                <>
                  <RefreshCw className="size-3 text-primary" />
                  {offlineReady ? `Actif · ${secondsLeft}s` : `Live · ${secondsLeft}s`}
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              disabled={!src}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline disabled:opacity-40"
            >
              <Maximize2 className="size-3" /> Plein écran
            </button>
          </div>
          {failed && !src ? (
            <Button size="sm" variant="outline" className="w-full" onClick={() => void syncBundleFromServer()}>
              Réessayer le chargement
            </Button>
          ) : null}
        </div>
      </div>

      <Dialog open={fullscreen} onOpenChange={setFullscreen}>
        <DialogContent className="max-w-sm bg-white text-slate-950">
          <DialogHeader>
            <DialogTitle className="text-center text-base font-semibold text-slate-950">
              {eventTitle}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center py-3">
            {src ? (
              <img src={src} alt="QR code plein écran" className="size-72 [image-rendering:pixelated]" />
            ) : null}
            {holderLabel ? (
              <p className="mt-3 text-center text-sm font-semibold text-slate-900">{holderLabel}</p>
            ) : null}
            <p className="text-center text-xs text-slate-600">{tierLabel}</p>
            <p className="mt-2 font-mono-meta text-xs tabular-nums text-slate-500">
              Code anti-capture · renouvellement dans {secondsLeft}s
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
