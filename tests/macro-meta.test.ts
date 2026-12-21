import { describe, expect, it } from "vitest";
import { actualFor } from "../src/lib/macro/meta";

const v = { period: "November 2026", value: "3.7% y/y", unit: "x", source: "s", url: "u", fetchedAt: "" };
describe("actualFor", () => {
  it("matches only the same period", () => {
    const r = { id: "cpi-x", kind: "cpi" as const, date: "2026-12-10", timeEt: "08:30", covers: "November 2026" };
    expect(actualFor(r, { cpi: v })?.value).toBe("3.7% y/y");
    expect(actualFor({ ...r, covers: "December 2026" }, { cpi: v })).toBeNull();
    expect(actualFor({ ...r, kind: "gdp" }, { cpi: v })).toBeNull();
  });
});
