import { describe, expect, it } from "vitest";
import tool from "@/lib/tools/configs/trade-cost-calculator";
import { runGridBacktest } from "@/lib/backtest/grid-engine";

const base = { size: 1000, entryFee: 0.1, exitFee: 0.1, spread: 0, slippage: 0, tradesPerDay: 5, days: 30, botFee: 0 };
const run = (o: Partial<typeof base>) => tool.compute!({ ...base, ...o }) as { value: string; breakdown: { label: string; value: string }[] };
const row = (r: ReturnType<typeof run>, label: string) => r.breakdown.find((b) => b.label.startsWith(label))!.value;

describe("trade cost calculator", () => {
  it("matches the worked example on the page", () => {
    const r = run({});
    expect(r.value).toBe("$2");
    expect(row(r, "Total cost")).toContain("300");
    expect(row(r, "That total")).toBe("30%");
  });
  it("adds spread once and slippage per side", () => {
    expect(row(run({ spread: 0.2, slippage: 0.1 }), "Spread and slippage")).toBe("$4");
  });
});

describe("grid backtest capital figures", () => {
  // 100 → 80 → 120: buys on the way down, sells on the way up.
  const history = { slug: "x", symbol: "X", source: "test", start: "2026-01-01", end: "2026-01-03", prices: [100, 80, 120] };
  const r = runGridBacktest(history, { lower: 80, upper: 120, grids: 5, investment: 400, feePct: 0, spacing: "arithmetic", from: "2026-01-01", to: "2026-01-03" })!;

  it("total capital is cash plus unsold coins", () => {
    expect(r.cashLeft + r.openPositionValue).toBeCloseTo(r.finalValue, 8);
  });
  it("reports the peak money tied up in coins", () => {
    expect(r.maxDeployed).toMatchObject({ value: 400, pct: 100, date: "2026-01-02" });
  });
  it("measures the holding drawdown over the same days", () => {
    expect(r.holdDrawdown.pct).toBeCloseTo(20, 8);
  });
});
