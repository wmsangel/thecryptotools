import { describe, expect, it } from "vitest";
import { fmtNumber, fmtPct, fmtUsd } from "@/lib/format";

describe("fmtNumber", () => {
  it("formats ordinary numbers with grouping", () => {
    expect(fmtNumber(1234.5)).toBe("1,234.5");
  });

  it("returns em-dash for NaN", () => {
    expect(fmtNumber(Number.NaN)).toBe("—");
  });

  it("returns em-dash for Infinity", () => {
    expect(fmtNumber(Number.POSITIVE_INFINITY)).toBe("—");
    expect(fmtNumber(Number.NEGATIVE_INFINITY)).toBe("—");
  });

  it("expands digits for sub-unit values so they do not collapse to 0", () => {
    // SHIB-scale: with precision 2 alone would round to 0.
    const s = fmtNumber(0.00000417, 2);
    expect(s).toContain("0.000004");
  });

  it("keeps negative sign", () => {
    expect(fmtNumber(-12.5)).toBe("-12.5");
  });
});

describe("fmtUsd", () => {
  it("formats dollars with a currency symbol", () => {
    expect(fmtUsd(80_000)).toBe("$80,000");
  });

  it("returns em-dash for NaN and Infinity", () => {
    expect(fmtUsd(Number.NaN)).toBe("—");
    expect(fmtUsd(Number.POSITIVE_INFINITY)).toBe("—");
  });

  it("expands digits for sub-cent crypto prices", () => {
    const s = fmtUsd(0.00000417);
    expect(s.startsWith("$")).toBe(true);
    expect(s).toMatch(/0\.000004/);
  });

  it("formats negative amounts", () => {
    expect(fmtUsd(-10)).toBe("-$10");
  });
});

describe("fmtPct", () => {
  it("appends a percent sign", () => {
    expect(fmtPct(12.5)).toBe("12.5%");
  });

  it("returns em-dash for non-finite", () => {
    expect(fmtPct(Number.NaN)).toBe("—");
    expect(fmtPct(Number.NEGATIVE_INFINITY)).toBe("—");
  });

  it("keeps negative percentages", () => {
    expect(fmtPct(-2.02)).toBe("-2.02%");
  });
});
