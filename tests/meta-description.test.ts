import { describe, expect, it } from "vitest";
import { clampDescription } from "@/lib/meta-description";

describe("clampDescription", () => {
  it("leaves short text alone", () => {
    expect(clampDescription("Short text.")).toBe("Short text.");
  });
  it("stops at a sentence end when one is far enough in", () => {
    const s = `${"a".repeat(100)}. ${"word ".repeat(40)}`;
    expect(clampDescription(s)).toBe(`${"a".repeat(100)}.`);
  });
  it("otherwise cuts at a word with an ellipsis, within the limit", () => {
    const out = clampDescription("word ".repeat(60));
    expect(out.length).toBeLessThanOrEqual(158);
    expect(out.endsWith("word…")).toBe(true);
  });
});
