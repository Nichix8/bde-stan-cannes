import { describe, expect, it } from "vitest";
import { isMinor } from "@/lib/minor";

describe("isMinor", () => {
  it("17 is a minor", () => expect(isMinor(17)).toBe(true));
  it("18 is not a minor", () => expect(isMinor(18)).toBe(false));
  it("unknown age is not flagged", () => expect(isMinor(null)).toBe(false));
});
