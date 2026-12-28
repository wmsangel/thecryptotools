import { describe, expect, it } from "vitest";
import { coinDailyStats, profitScenarios, toolInsight } from "@/lib/coins/tool-insights";
import { getCoin } from "@/lib/coins/registry";

describe("profit scenarios on coin pages", () => {
  const s = coinDailyStats("solana")!;
  const t = profitScenarios(s)!;

  it("uses real closes and the calculator's fee maths", () => {
    expect(t.rows.map((r) => r.days)).toEqual([30, 90, 180, 365]);
    for (const [i, row] of t.rows.entries()) {
      const q = new URLSearchParams(row.href.slice(1));
      const [buy, sell, amount, fee] = ["buyPrice", "sellPrice", "amount", "feePct"].map((k) => Number(q.get(k)));
      expect(buy).toBe(s.past[i].price);
      expect(sell).toBe(s.lastPrice);
      const net = amount * (sell - buy) - (amount * (sell + buy) * fee) / 100;
      expect(row.up).toBe(net >= 0);
      expect(Number(row.result.replace(/[^0-9]/g, ""))).toBe(Math.round(Math.abs(net)));
    }
  });

  it("states the source and the dates of the window", () => {
    const insight = toolInsight(getCoin("solana")!, "profit-calculator")!;
    expect(insight.window).toMatch(/^Daily closes from \w+, \d+ \w{3} \d{4} to \d+ \w{3} \d{4}\.$/);
  });

  it("is not stale: the window ends within 45 days of today", () => {
    // Fails when nobody ran `npm run history:extend`; "last 12 months" must mean it.
    expect(Date.now() - Date.parse(s.windowEnd)).toBeLessThan(45 * 86_400_000);
  });
});
