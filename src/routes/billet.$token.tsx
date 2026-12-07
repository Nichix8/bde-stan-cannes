import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CheckCircle2, Download, Maximize2, ShieldCheck } from "lucide-react";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";
import { formatEventDate, formatPrice } from "@/lib/ticketing";

export const Route = createFileRoute("/billet/$token")({
  staticData: { sitemap: false },
  ssr: false,
  head: () => ({
    meta: [
      { title: "Mon billet · BDE Stan Cannes" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PublicTicketPage,
});

const db = supabase as any;

type PublicTicket = {
  ticket_id: string;
  status: "paid" | "used";
  used_at: string | null;
  token: string;
  event_title: string;
  event_starts_at: string;
  event_location: string | null;
  tier_name: string;
  price_cents: number;
  holder_name: string | null;
  class_track: string | null;
};

function PublicTicketPage() {
  const { token } = Route.useParams();
  const [qrSrc, setQrSrc] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const { data: ticket, isLoading } = useQuery<PublicTicket | null>({
    queryKey: ["public_ticket", token],
    queryFn: async () => {
      const { data, error } = await db.rpc("public_ticket_by_token", { _token: token });
      if (error) return null;
      return (data as PublicTicket | null) ?? null;
    },
  });

  useEffect(() => {
    if (!ticket?.token) return;
    let alive = true;
    QRCode.toDataURL(ticket.token, {
      margin: 2,
      width: 480,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#ffffff" },
    }).then((url) => {
      if (alive) setQrSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [ticket?.token]);

  function downloadQr() {
    if (!qrSrc || !ticket) return;
    const a = document.createElement("a");
    a.href = qrSrc;
    a.download = `billet-${ticket.event_title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    a.click();
  }

  const holderLabel = [ticket?.holder_name, ticket?.class_track].filter(Boolean).join(" · ");

  return (
    <ModuleShell
      title="Mon billet"
      intro="Présente ce QR code à l'entrée (luminosité au maximum). Aucune connexion requise."
    >
      {isLoading ? (
        <div className="mx-auto max-w-md">
          <div className="h-96 animate-pulse rounded-2xl bg-muted" />
        </div>
      ) : !ticket ? (
        <div className="mx-auto max-w-md rounded-2xl border border-border/80 bg-card p-6 text-center text-sm text-muted-foreground">
          Ce lien de billet est invalide ou le billet a été annulé.
        </div>
      ) : (
        <article className="mx-auto max-w-md overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
          <div className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono-meta text-xs tabular-nums text-muted-foreground">
                  {formatEventDate(ticket.event_starts_at)}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground">
                  {ticket.event_title}
                </h2>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  ticket.status === "paid"
                    ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {ticket.status === "paid" ? "Valide" : "Utilisé"}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {holderLabel ? (
                <>
                  <span className="font-semibold text-foreground">{holderLabel}</span>
                  <span>·</span>
                </>
              ) : null}
              <span className="font-medium text-foreground">{ticket.tier_name}</span>
              <span>·</span>
              <span className="font-mono-meta tabular-nums">{formatPrice(ticket.price_cents)}</span>
              {ticket.event_location ? (
                <>
                  <span>·</span>
                  <span>{ticket.event_location}</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="relative border-t border-dashed border-border">
            <span className="absolute -left-2.5 -top-2.5 size-5 rounded-full border border-border/80 bg-background" aria-hidden="true" />
            <span className="absolute -right-2.5 -top-2.5 size-5 rounded-full border border-border/80 bg-background" aria-hidden="true" />
          </div>

          <div className="p-6">
            {ticket.status === "used" ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-muted/60 p-3.5 text-xs text-muted-foreground">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>
                  Entrée déjà validée
                  {ticket.used_at ? ` le ${new Date(ticket.used_at).toLocaleString("fr-FR")}` : ""}.
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <button
                  type="button"
                  onClick={() => qrSrc && setFullscreen(true)}
                  className="rounded-2xl border border-border bg-white p-3.5 shadow-xs transition-transform active:scale-[0.99]"
                  aria-label="Agrandir le QR code en plein écran"
                >
                  {qrSrc ? (
                    <img src={qrSrc} alt="QR code du billet" className="size-60 [image-rendering:pixelated]" />
                  ) : (
                    <div className="size-60 animate-pulse rounded-xl bg-slate-100" />
                  )}
                </button>
                <div className="flex w-full max-w-[260px] flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-mono-meta">
                    <ShieldCheck className="size-3.5 text-emerald-600" />
                    Billet nominatif
                  </span>
                  <button
                    type="button"
                    onClick={() => setFullscreen(true)}
                    disabled={!qrSrc}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline disabled:opacity-40"
                  >
                    <Maximize2 className="size-3" /> Plein écran
                  </button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full max-w-[260px] rounded-full"
                  disabled={!qrSrc}
                  onClick={downloadQr}
                >
                  <Download className="mr-1.5 size-4" />
                  Enregistrer le QR
                </Button>
              </div>
            )}
          </div>
        </article>
      )}

      <Dialog open={fullscreen} onOpenChange={setFullscreen}>
        <DialogContent className="max-w-sm bg-white text-slate-950">
          <DialogHeader>
            <DialogTitle className="text-center text-base font-semibold text-slate-950">
              {ticket?.event_title}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center py-3">
            {qrSrc ? (
              <img src={qrSrc} alt="QR code plein écran" className="size-72 [image-rendering:pixelated]" />
            ) : null}
            {holderLabel ? (
              <p className="mt-3 text-center text-sm font-semibold text-slate-900">{holderLabel}</p>
            ) : null}
            <p className="text-center text-xs text-slate-600">{ticket?.tier_name}</p>
          </div>
        </DialogContent>
      </Dialog>
    </ModuleShell>
  );
}
