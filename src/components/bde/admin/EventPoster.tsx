import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Download, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { eventPath, eventTime, fromEvent, parisDate, type AgendaItem } from "@/lib/programme";
import type { EventRow } from "@/lib/ticketing";

async function drawPoster(item: AgendaItem, url: string) {
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, url, { margin: 4, scale: 12, errorCorrectionLevel: "M" });
  await Promise.all([document.fonts.load("100px Anton"), document.fonts.load("700 48px DM Sans")]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d")!;
  const ink = "#191813",
    coral = "#ff5a2a",
    paper = "#fcf9f0";
  ctx.fillStyle = coral;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 1080, 900);
  ctx.textAlign = "center";
  ctx.fillStyle = coral;
  ctx.font = "700 40px DM Sans";
  ctx.fillText("BDE STAN   •   CANNES", 540, 165);
  ctx.fillStyle = paper;

  // Size the event title before drawing it. Regular and emergency character breaks
  // both use measured glyph widths, including French accents.
  let lines: string[] = [];
  for (let size = 164; size >= 36; size -= 4) {
    ctx.font = size + "px Anton";
    lines = [];
    let line = "";
    for (const word of item.title
      .replace(/\s+[–—]\s+/g, " ")
      .trim()
      .toLocaleUpperCase("fr")
      .split(/\s+/)) {
      if (line && ctx.measureText(line + " " + word).width > 950) {
        lines.push(line);
        line = "";
      }
      if (line) line += " ";
      for (const letter of word) {
        if (ctx.measureText(line + letter).width > 950) {
          lines.push(line);
          line = "";
        }
        line += letter;
      }
    }
    lines.push(line);
    if (lines.length * size * 1.23 <= 425) {
      lines.forEach((text, i) =>
        ctx.fillText(text, 540, 450 + size * (0.4 + 1.23 * (i - (lines.length - 1) / 2)), 950),
      );
      break;
    }
    if (size === 36) throw new Error("Title too long");
  }
  ctx.font = "700 48px DM Sans";
  ctx.fillText(
    parisDate(item.start, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
      "  ·  " +
      eventTime(item),
    540,
    752,
    944,
  );
  ctx.font = "500 42px DM Sans";
  if (item.location) ctx.fillText(item.location, 540, 828, 944);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 540 - qr.width / 2, 1290 - qr.height / 2);
  ctx.fillStyle = ink;
  ctx.font = "86px Anton";
  ctx.fillText("RÉSERVE TA PLACE", 540, 1715);
  ctx.font = "700 36px DM Sans";
  ctx.fillText(new URL(url).hostname, 540, 1790, 960);
  return canvas.toDataURL("image/png");
}

export function EventPoster({ event }: { event: EventRow }) {
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState("");
  const [error, setError] = useState(false);
  const item = fromEvent(event);
  const url = new URL(eventPath(item), window.location.origin).href;
  const { title, start, location, end } = item;
  useEffect(() => {
    if (!open) return;
    setError(false);
    setImage("");
    let live = true;
    void drawPoster({ id: event.id, title, start, location, end }, url)
      .then((png) => {
        if (live) setImage(png);
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [open, url, event.id, title, start, location, end]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <QrCode />
          Affiche et lien
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogTitle>Partager la billetterie</DialogTitle>
        <DialogDescription>
          Le QR ouvre la page publique de réservation. Il ne donne aucun accès à l’entrée.
        </DialogDescription>
        {image ? (
          <img
            src={image}
            className="mx-auto max-h-[46dvh] rounded-lg"
            alt={"Affiche de " + event.title}
          />
        ) : (
          <p role="status">
            {error ? "Affiche indisponible. Le lien reste accessible." : "Création de l’affiche…"}
          </p>
        )}
        <input
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
          className="w-full rounded-lg border p-3 text-sm"
          aria-label="Lien public"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                toast.success("Lien copié.");
              } catch {
                toast.error("Sélectionne le lien pour le copier.");
              }
            }}
          >
            <Copy />
            Copier le lien
          </Button>
          {image && (
            <Button asChild>
              <a href={image} download={"affiche-stan-" + event.id + ".png"}>
                <Download />
                Affiche PNG
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
