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
