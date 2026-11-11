import { describe, expect, it } from "vitest";
import { biggestWin, rate, safeCount, teamRecords } from "@/lib/stats";
import { createInitialOlympiadesState } from "@/lib/olympiades";

describe("public stats rules", () => {
  it("hides groups smaller than 5 people", () => {
    expect(safeCount(4)).toBeNull();
    expect(safeCount(5)).toBe(5);
  });

  it("returns no rate when the base is zero", () => {
    expect(rate(3, 0)).toBeNull();
    expect(rate(8, 14)).toBe(57.1);
  });

  it("counts wins, draws and losses only from completed matches", () => {
    const state = createInitialOlympiadesState();
    state.matches[0] = { ...state.matches[0]!, scoreA: 3, scoreB: 1, status: "completed" };
    state.matches[1] = { ...state.matches[1]!, scoreA: 2, scoreB: 2, status: "completed" };
    state.matches[2] = { ...state.matches[2]!, scoreA: 9, scoreB: 0, status: "live" };
    const rec = teamRecords(state, ["MP", "PSI", "ECG2", "BL2", "STS2"]);
    const mp = rec.find((r) => r.team === state.matches[0]!.teamA)!;
    expect(mp.won).toBe(1);
    expect(mp.played).toBe(1);
    expect(rec.find((r) => r.team === state.matches[1]!.teamA)!.drawn).toBe(1);
    expect(biggestWin(state)?.id).toBe(state.matches[0]!.id);
  });
});
