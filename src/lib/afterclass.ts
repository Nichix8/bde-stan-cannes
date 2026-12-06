export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

export const AFTERCLASS_BAL_MASQUE_META = {
  slug: "afterclass-bal-masque-2026",
  kicker: "Jeudi 17 décembre · Soirée BDE",
  themeBadge: "Thème : Bal Masqué",
  title: "After-Class #2 — Bal Masqué",
  shortTitle: "After-Class · Bal Masqué",
  subtitle:
    "Jeudi 17 décembre à 20 h. Masque ou tenue de soirée recommandé. Billet QR nominatif demandé à l'entrée.",
  defaultStartsAt: "2026-12-17T20:00:00+01:00",
  defaultEndsAt: "2026-12-18T01:00:00+01:00",
  defaultLocation: "Cannes · Lieu communiqué par le BDE",
  defaultCapacity: 300,
  steps: [
    {
      step: "1",
      title: "Réserve ta place",
      detail: "Le tarif correspond à ton statut d'adhérent.",
    },
    {
      step: "2",
      title: "Validation du paiement",
      detail: "Le BDE confirme ton paiement avant d'activer le billet.",
    },
    {
      step: "3",
      title: "QR personnel à l'entrée",
      detail: "Ouvre « Mes billets » sur ton téléphone. Le QR reste disponible hors connexion après un premier chargement.",
    },
  ],
} as const;

export function computeCountdown(targetIso: string, nowMs = Date.now()): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - nowMs);
  if (!Number.isFinite(targetMs) || diff <= 0) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { totalMs: diff, days, hours, minutes, seconds, isLive: false };
}

function toIcsUtc(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function downloadAfterclassIcs(opts?: {
  title?: string;
  startsAt?: string;
  location?: string;
  description?: string;
}) {
  const startsAt = opts?.startsAt ?? AFTERCLASS_BAL_MASQUE_META.defaultStartsAt;
  const startDate = new Date(startsAt);
  const endsAt = new Date(startDate.getTime() + 5 * 3600 * 1000).toISOString();
  const title = opts?.title ?? AFTERCLASS_BAL_MASQUE_META.title;
  const location = opts?.location ?? AFTERCLASS_BAL_MASQUE_META.defaultLocation;
  const description =
    opts?.description ??
    "After-Class de fin de semestre du BDE Stanislas Cannes — Thème : Bal Masqué. Présente ton billet QR depuis bdestancannes.fr/billets.";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BDE Stanislas Cannes//After-Class Bal Masque//FR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${AFTERCLASS_BAL_MASQUE_META.slug}@bdestancannes.fr`,
    `DTSTAMP:${toIcsUtc(new Date().toISOString())}`,
    `DTSTART:${toIcsUtc(startsAt)}`,
    `DTEND:${toIcsUtc(endsAt)}`,
    `SUMMARY:${title.replace(/[,;\\]/g, " ")}`,
    `LOCATION:${location.replace(/[,;\\]/g, " ")}`,
    `DESCRIPTION:${description.replace(/\r?\n/g, " ").replace(/[,;\\]/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "afterclass-bal-masque-17-decembre.ics";
  a.click();
  URL.revokeObjectURL(url);
}
