import { describe, expect, it } from "vitest";
import { taxDeadlines, DEADLINES_CHECKED } from "@/lib/tax-calculator/deadlines";
import { countryCalculators } from "@/lib/tax-calculator/countries";

describe("crypto tax deadlines", () => {
  it("every row has an official source and a calculator page", () => {
    const slugs = new Set(countryCalculators.map((c) => c.meta.slug));
    for (const d of taxDeadlines) {
      expect(d.source.url).toMatch(/^https:\/\//);
      expect(slugs.has(d.slug)).toBe(true);
    }
  });
  it("is in date order and has no date already past when it was checked", () => {
    const dates = taxDeadlines.map((d) => d.date);
    expect(dates).toEqual([...dates].sort());
    expect(dates[0] > DEADLINES_CHECKED).toBe(true);
  });
  it("leaves out the unverified countries", () => {
    expect(taxDeadlines.map((d) => d.slug)).not.toContain("germany");
    expect(taxDeadlines.map((d) => d.slug)).not.toContain("poland");
  });
  // Fails when the nearest date passes, so the table cannot quietly go stale.
  it("has no expired date", () => {
    expect(taxDeadlines[0].date >= new Date().toISOString().slice(0, 10)).toBe(true);
  });
});
