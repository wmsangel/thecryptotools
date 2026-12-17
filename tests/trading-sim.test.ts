import { describe, expect, it } from "vitest";
import { buy, equity, newAccount, parseAccount, sell, tradesToCsv } from "@/lib/trading-sim";

const T = 1_700_000_000_000;

describe("trading simulator", () => {
  it("buy takes the fee out of the dollars spent", () => {
    const r = buy(newAccount(), "BTC", 1000, 50_000, 0.1, T);
    if (!r.ok) throw new Error(r.error);
    expect(r.account.cash).toBe(9000);
    expect(r.account.qty.BTC).toBeCloseTo(0.01998, 8); // (1000 - 1) / 50000
    expect(r.account.trades[0].fee).toBeCloseTo(1, 8);
  });

  it("round trip at the same price loses exactly the two fees", () => {
    const b = buy(newAccount(), "ETH", 1000, 2000, 0.1, T);
    if (!b.ok) throw new Error(b.error);
    const s = sell(b.account, "ETH", b.account.qty.ETH, 2000, 0.1, T + 1);
    if (!s.ok) throw new Error(s.error);
    expect(s.account.cash).toBeCloseTo(10_000 - 1 - 0.999, 6);
    expect(s.account.qty.ETH).toBeUndefined();
    expect(s.account.realized).toBeCloseTo(-(1 + 0.999), 6);
    expect(equity(s.account, {})).toBeCloseTo(s.account.cash, 8);
  });

  it("partial sell keeps the remaining cost basis proportional", () => {
    const b = buy(newAccount(), "SOL", 1000, 100, 0, T);
    if (!b.ok) throw new Error(b.error);
    const s = sell(b.account, "SOL", 4, 150, 0, T + 1);
    if (!s.ok) throw new Error(s.error);
    expect(s.account.qty.SOL).toBeCloseTo(6, 10);
    expect(s.account.cost.SOL).toBeCloseTo(600, 8);
    expect(s.account.realized).toBeCloseTo(200, 8); // 4 * 150 - 400
    expect(equity(s.account, { SOL: 150 })).toBeCloseTo(10_500, 6); // 9600 cash + 6 * 150
  });

  it("rejects overspending, overselling and non-positive input", () => {
    expect(buy(newAccount(), "BTC", 10_001, 1, 0, T).ok).toBe(false);
    expect(buy(newAccount(), "BTC", 0, 1, 0, T).ok).toBe(false);
    expect(sell(newAccount(), "BTC", 1, 1, 0, T).ok).toBe(false);
  });

  it("csv has a header and one row per trade; bad storage resets safely", () => {
    const b = buy(newAccount(), "BTC", 100, 10, 0, T);
    if (!b.ok) throw new Error(b.error);
    const lines = tradesToCsv(b.account.trades).trim().split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain("buy,BTC,10,10,0.0000");
    expect(parseAccount("{not json").cash).toBe(10_000);
    expect(parseAccount(null).trades).toEqual([]);
    expect(parseAccount(JSON.stringify(b.account)).cash).toBe(9900);
  });
});
