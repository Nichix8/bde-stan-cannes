import { describe, expect, it } from "vitest";
import { sanitizeHelloAssoName } from "@/lib/helloasso.functions";

describe("sanitizeHelloAssoName", () => {
  it("converts iOS smart apostrophes (e.g. Mila D’Avout) to ASCII apostrophes", () => {
    expect(sanitizeHelloAssoName("D’Avout")).toBe("D'Avout");
    expect(sanitizeHelloAssoName("L‘Oiseau")).toBe("L'Oiseau");
    expect(sanitizeHelloAssoName("Lescouarc'h")).toBe("Lescouarc'h");
  });

  it("normalizes typographic dashes and strips unsupported characters", () => {
    expect(sanitizeHelloAssoName("Jean—Luc")).toBe("Jean-Luc");
    expect(sanitizeHelloAssoName("Adélaïde 123!")).toBe("Adélaïde");
  });

  it("returns undefined for empty or single-character names", () => {
    expect(sanitizeHelloAssoName("")).toBeUndefined();
    expect(sanitizeHelloAssoName("A")).toBeUndefined();
    expect(sanitizeHelloAssoName(null)).toBeUndefined();
  });
});
