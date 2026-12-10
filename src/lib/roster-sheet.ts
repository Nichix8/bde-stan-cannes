/** "BDE 26-27" Google Sheet: one tab per class, columns B..G = Num., Nom, Prénom, Adhère ?, Âge, Genre. */
export const ROSTER_SHEET_ID = "18WhBn5rUYZ45KEEalVy1U1a6xUmpzJGuXxjXujXwQHM";
export const ROSTER_CLASS_TABS = ["BL1", "BL2", "ECG1", "ECG2", "MP", "MPSI", "PCSI", "PSI", "STS1", "STS2"] as const;

export interface RosterSheetRow {
  class: string;
  last: string;
  first: string;
  adherent: boolean;
  gender: string;
  age: string;
}

/** Keeps only numbered student rows; summary lines ("Total Students"…) have no number in column B. */
export function parseRosterTab(classTrack: string, values: string[][]): RosterSheetRow[] {
  const out: RosterSheetRow[] = [];
  for (const r of values) {
    const [num, last, first, adh, age, gender] = r.map((c) => String(c ?? "").trim());
    if (!num || !/^\d+$/.test(num) || !last || !first) continue;
    out.push({
      class: classTrack,
      last,
      first,
      adherent: (adh ?? "").toLowerCase() === "oui",
      gender: gender === "F" ? "F" : "M",
      age: /^\d+$/.test(age ?? "") ? (age as string) : "",
    });
  }
  return out;
}

/** "Non-Stan" tab (formerly "Externes"): guests not schooled at Stanislas. Columns B..F = Num., Nom, Prénom, Âge, Genre. */
export const EXTERNES_TAB = "Non-Stan";
/** A1 range prefix: hyphenated names must be single-quoted, then URL-encoded. */
export const EXTERNES_RANGE = encodeURIComponent(`'${EXTERNES_TAB}'`);
export const EXTERNAL_CLASS = "EXT";

/** Guests are never adherents and have no class; the last name may be blank. */
export function parseExternesTab(values: string[][]): RosterSheetRow[] {
  const out: RosterSheetRow[] = [];
  for (const r of values) {
    const [num, last, first, age, gender] = r.map((c) => String(c ?? "").trim());
    if (!num || !/^\d+$/.test(num) || !first) continue;
    out.push({
      class: EXTERNAL_CLASS,
      last: last ?? "",
      first,
      adherent: false,
      gender: gender === "F" || gender === "M" ? gender : "",
      age: /^\d+$/.test(age ?? "") ? (age as string) : "",
    });
  }
  return out;
}
