import { describe, expect, it } from "vitest";
import { validatePullWord } from "@/lib/pull-promo";

describe("validatePullWord", () => {
  it("refuses an empty word", () => expect(validatePullWord("  ")).not.toBeNull());
  it("accepts 24 characters", () => expect(validatePullWord("a".repeat(24))).toBeNull());
  it("refuses 25 characters", () => expect(validatePullWord("a".repeat(25))).not.toBeNull());
});
