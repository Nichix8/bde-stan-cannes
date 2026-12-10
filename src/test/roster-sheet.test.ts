import { describe, expect, it } from "vitest";
import { parseRosterTab } from "@/lib/roster-sheet";

describe("parseRosterTab", () => {
  it("reads students and skips the summary lines", () => {
    const rows = parseRosterTab("BL1", [
      ["1", "BARAZNA", "Romain", "Oui", "17", "M"],
      ["2", "BESSE", "Martin", "Non", "18", "M"],
      [],
      ["", "Total Students", "", "37"],
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({ class: "BL1", last: "BARAZNA", first: "Romain", adherent: true, gender: "M", age: "17" });
    expect(rows[1]?.adherent).toBe(false);
  });
});

import { parseExternesTab } from "@/lib/roster-sheet";

describe("parseExternesTab", () => {
  it("reads guests as non-adherents without class, first name alone allowed", () => {
    const rows = parseExternesTab([
      ["1", "PEDRO", "Thomas"],
      ["4", "", "Tim"],
      ["6", "PERRO", "Salomé", "", "", "", "lena bl2"],
      [],
      ["", "Total Externes", "12"],
    ]);
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.class === "EXT" && !r.adherent)).toBe(true);
    expect(rows[1]).toMatchObject({ first: "Tim", last: "" });
    expect(rows[2]?.age).toBe("");
  });
});
