export const doorFilters = [
  ["used", "Entrés"],
  ["paid", "À venir"],
  ["reserved", "Réservés"],
  ["all", "Tous"],
] as const;
export type DoorFilter = (typeof doorFilters)[number][0];

type Entry = {
  status: string;
  name: string | null;
  class_track: string | null;
  used_at: string | null;
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}
export function filterEntries<T extends Entry>(entries: T[], filter: DoorFilter, search: string) {
  const terms = search.split(/\s+/).map(normalize);
  return entries.filter((entry) => {
    if (filter !== "all" && entry.status !== filter) return false;
    const haystack = normalize(
      (entry.name ?? "") +
        " " +
        (entry.class_track === "EXT" ? "Non-Stan EXT" : (entry.class_track ?? "")),
    );
    return terms.every((t) => haystack.includes(t));
  });
}

export function doorSummary(entries: Entry[], now: number) {
  const arrived = entries.filter((e) => e.status === "used");
  const expected = entries.filter((e) => e.status === "paid").length;
  const recent = arrived.filter((e) => {
    const delta = now - Date.parse(e.used_at ?? "");
    return delta >= 0 && delta < 15 * 60 * 1000;
  }).length;
  return { arrived: arrived.length, expected, recent, total: arrived.length + expected };
}
