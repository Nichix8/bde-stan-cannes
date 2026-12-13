import { describe, expect, it } from "vitest";
import { calendarFile } from "@/lib/calendar";
import { doorSummary, filterEntries } from "@/lib/door";
import { campaign, eventPath, eventTime, fromEvent, matchesDate, programme } from "@/lib/programme";
import { proposal } from "@/lib/resource-proposal";
import { publicTier, type EventRow, type TierRow } from "@/lib/ticketing";

const now = Date.parse("2026-12-12T18:00Z");
const origin = "https://bdestancannes.com";
const row: EventRow = {
  id: "expo",
  title: "Atelier photo",
  starts_at: "2026-12-16T18:00Z",
  description: null,
  location: "Cannes",
  capacity: 20,
  published: true,
};

describe("Programme étudiant", () => {
  it("garde le bal uniquement pendant son édition en l’absence de réponse", () => {
    expect(programme(undefined, now)[0]?.id).toBe(campaign.id);
    expect(programme([], now).some((x) => x.id === campaign.id)).toBe(false);
    expect(programme(undefined, Date.parse(campaign.end!)).some((x) => x.id === campaign.id)).toBe(
      false,
    );
    expect(eventPath(campaign)).toBe("/bal-masque");
  });
  it("écarte les tests, les brouillons et les événements passés", () => {
    const agenda = programme(
      [
        { ...row, test_only: true },
        { ...row, published: false },
        { ...row, starts_at: "2026-02-01T11:00Z" },
      ],
      now,
    );
    expect(agenda.every((x) => x.tentative)).toBe(true);
  });
  it("emploie le bon lien, le bon fuseau et aucune heure de fin empruntée", () => {
    const item = fromEvent(row);
    expect(eventTime(item)).toBe("19h00");
    expect(eventPath(item)).toBe("/evenements?date=expo");
    expect(eventTime(campaign)).toBe("19h20 – 23h30");
    expect(
      fromEvent({ ...row, id: campaign.id, starts_at: "2027-02-18T20:00Z" }).end,
    ).toBeUndefined();
  });
  it("remplace les dates prévisionnelles par une date publiée correspondante", () => {
    const confirmed = { ...row, title: "Olympiades 1A", starts_at: "2027-03-21T11:00Z" };
    const events = programme([confirmed], now).filter((i) => i.title === "Olympiades 1A");
    expect(events).toHaveLength(1);
    expect(events[0]?.id).toBe(confirmed.id);
    expect(matchesDate(events[0]!, "olympiades")).toBe(true);
    expect(matchesDate(events[0]!, undefined)).toBe(false);
    expect(calendarFile(events, origin)).toContain("UID:olympiades@bdestancannes.com");
  });
  it("distingue les invitations du bureau et les places gratuites ouvertes", () => {
    const pass = { price_cents: 0, name: "Invitation Bureau BDE" } as TierRow;
    expect(publicTier(pass)).toBe(false);
    expect(publicTier({ ...pass, name: "Entrée libre" })).toBe(true);
  });
});

describe("Export calendrier", () => {
  it("conserve les accents, neutralise les sauts de ligne et ne divulgue aucun billet", () => {
    const title = "Fête, été; " + "é".repeat(90) + "\r\nEND:VEVENT";
    const ics = calendarFile([campaign, fromEvent({ ...row, title })], origin, new Date(now));
    expect(ics.match(/^END:VEVENT/gm)).toHaveLength(2);
    expect(ics).toContain("DTSTART:20261217T182000Z");
    expect(ics).toContain("DTEND:20261217T223000Z");
    expect(ics.match(/^DTEND:/gm)).toHaveLength(1);
    expect(ics).toContain("URL:" + origin + "/evenements?date=expo");
    expect(ics).not.toMatch(/BDE3|\/billet\//);
    expect(ics.replaceAll("\r\n ", "")).toContain(
      "Fête\\, été\\; " + "é".repeat(90) + "\\nEND:VEVENT",
    );
    expect(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
  it("signale les dates prévisionnelles sans bloquer la journée", () => {
    const first = programme([], now)[0]!;
    const file = calendarFile([first], origin);
    expect(file).toContain("DTSTART;VALUE=DATE:20270103");
    expect(file).toContain("STATUS:TENTATIVE");
    expect(file).toContain("TRANSP:TRANSPARENT");
  });
});

describe("Suivi des entrées", () => {
  const rows = [
    {
      status: "used",
      name: "A",
      class_track: null,
      used_at: new Date(now - 14 * 60000).toISOString(),
    },
    {
      status: "used",
      name: "B",
      class_track: "MP",
      used_at: new Date(now - 15 * 60000).toISOString(),
    },
    { status: "reserved", name: null, class_track: null, used_at: null },
    { status: "paid", name: "Élève Démo", class_track: "EXT", used_at: null },
  ];
  it("compte les entrées récentes séparément des réservations", () => {
    expect(doorSummary(rows, now)).toEqual({ arrived: 2, recent: 1, total: 3, expected: 1 });
  });
  it("filtre sans accents avec nom et classe dans le désordre", () => {
    expect(filterEntries(rows, "paid", "non-stan demo eleve")).toEqual([rows[3]]);
    expect(filterEntries(rows, "used", "demo")).toHaveLength(0);
    expect(filterEntries(rows, "all", "")).toHaveLength(4);
  });
});

describe("Propositions de ressources", () => {
  const example = {
    title: " Fiche ",
    url: "https://example.org/td",
    track: "MP",
    subject: "Physique",
  };
  it("vérifie aussi les données reçues par le bureau", () => {
    expect(proposal(example)?.title).toBe("Fiche");
    expect(proposal({ ...example, subject: "Interne" })).toBeNull();
    expect(proposal({ ...example, url: "javascript:alert(1)" })).toBeNull();
    expect(proposal({ ...example, url: "https://test:pwd@example.org" })).toBeNull();
    expect(proposal(null)).toBeNull();
  });
});
