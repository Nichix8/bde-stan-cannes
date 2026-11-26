import { describe, expect, it } from "vitest";
import { validatePullWord } from "@/lib/pull-promo";

describe("validatePullWord", () => {
  it("refuses an empty word", () => expect(validatePullWord("  ")).not.toBeNull());
  it("accepts a short word", () => expect(validatePullWord("CAPTAIN")).toBeNull());
  it("accepts a long word, no character limit", () =>
    expect(validatePullWord("a".repeat(200))).toBeNull());
});
