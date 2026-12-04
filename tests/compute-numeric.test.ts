import { describe, expect, it } from "vitest";
import { getTool } from "@/lib/tools/registry";
import { fmtNumber, fmtUsd } from "@/lib/format";
import type { StructuredResult } from "@/lib/tools/types";

function asStruct(result: unknown): StructuredResult {
  if (result && typeof result === "object" && "value" in (result as object)) {
    return result as StructuredResult;
  }
  throw new Error(`expected StructuredResult, got ${JSON.stringify(result)}`);
}

describe("hand-verified numeric compute()", () => {
  it("profit-calculator defaults: buy 20k → sell 30k × 0.5 @ 0.1% fee → net $4,975", () => {
    // cost = 20000*0.5 = 10000
    // proceeds = 30000*0.5 = 15000
    // fees = (10000+15000)*0.001 = 25
    // net = 15000 - 10000 - 25 = 4975
    const tool = getTool("profit-calculator")!;
    const r = asStruct(tool.compute!({ buyPrice: 20000, sellPrice: 30000, amount: 0.5, feePct: 0.1 }));
    expect(r.value).toBe(fmtUsd(4975));
    expect(4975).toBeCloseTo(4975, 6);
  });

  it("average-entry-calculator defaults: (30k×0.5 + 25k×0.5)/1 = $27,500", () => {
    // totalCost = 15000+12500 = 27500; totalAmount = 1; avg = 27500
    const tool = getTool("average-entry-calculator")!;
    const r = asStruct(tool.compute!({ price1: 30000, amount1: 0.5, price2: 25000, amount2: 0.5 }));
    expect(r.value).toBe(fmtUsd(27500));
    expect((30000 * 0.5 + 25000 * 0.5) / 1).toBeCloseTo(27500, 6);
  });

  it("lp-value-calculator defaults: D=10000, ETH 3000→4500, stable 1 → LP ≈ 12,247.45", () => {
    // a0 = 10000/2/3000 = 1.666…; b0 = 5000
    // r = 4500/3000 = 1.5; a = a0/√1.5; b = b0·√1.5
    // lp = a·4500 + b ≈ 12247.45; hodl = 12500; IL ≈ −2.02%
    const a0 = 10000 / 2 / 3000;
    const b0 = 10000 / 2 / 1;
    const ratio = 4500 / 3000;
    const a = a0 / Math.sqrt(ratio);
    const b = b0 * Math.sqrt(ratio);
    const lp = a * 4500 + b * 1;
    const hodl = a0 * 4500 + b0 * 1;
    const il = lp / hodl - 1;
    expect(lp).toBeCloseTo(12247.45, 1);
    expect(hodl).toBeCloseTo(12500, 6);
    expect(il * 100).toBeCloseTo(-2.02, 1);

    const tool = getTool("lp-value-calculator")!;
    const r = asStruct(
      tool.compute!({
        deposit: 10000,
        priceA0: 3000,
        priceB0: 1,
        priceA1: 4500,
        priceB1: 1,
        fees: 0,
      }),
    );
    expect(r.value).toBe(fmtUsd(lp));
  });

  it("bitcoin-fire-calculator defaults: expenses 40k @ 3% SWR → FIRE $1,333,333.33 / 22.222 BTC", () => {
    // N = 40000 / 0.03 = 1_333_333.333…; btcNeeded = N / 60000 ≈ 22.2222
    const fire = 40000 / 0.03;
    const btcNeeded = fire / 60000;
    expect(fire).toBeCloseTo(1_333_333.333333, 5);
    expect(btcNeeded).toBeCloseTo(22.222222, 5);

    const tool = getTool("bitcoin-fire-calculator")!;
    const r = asStruct(
      tool.compute!({
        expenses: 40000,
        swr: 3,
        price: 60000,
        holdings: 0.25,
        monthly: 500,
        growth: 10,
        drawdown: 70,
      }),
    );
    // Headline is BTC needed (fmtNumber(..., 4) plus optional unit).
    const text = `${r.value}${r.unit ?? ""}`;
    expect(text).toMatch(/22\.22/);
  });

  it("position-size-calculator defaults: risk $100 / $1,000 stop → 0.1 units / $3,000", () => {
    // riskAmount = 10000 * 0.01 = 100
    // stopDistance = |30000-29000| = 1000
    // units = 100/1000 = 0.1; positionUsd = 0.1*30000 = 3000
    expect(100 / 1000).toBeCloseTo(0.1, 6);
    expect(0.1 * 30000).toBeCloseTo(3000, 6);

    const tool = getTool("position-size-calculator")!;
    const r = asStruct(tool.compute!({ account: 10000, riskPct: 1, entry: 30000, stop: 29000 }));
    expect(r.value).toBe(fmtUsd(3000));
  });

  it("dca-calculator defaults: 12×$100 @ $25k avg, now $30k → value $1,440", () => {
    // invested = 1200; coins = 1200/25000 = 0.048; value = 0.048*30000 = 1440
    const coins = 1200 / 25000;
    expect(coins).toBeCloseTo(0.048, 6);
    expect(coins * 30000).toBeCloseTo(1440, 6);

    const tool = getTool("dca-calculator")!;
    const r = asStruct(
      tool.compute!({ contribution: 100, periods: 12, avgPrice: 25000, currentPrice: 30000 }),
    );
    expect(r.value).toBe(fmtUsd(1440));
  });

  it("impermanent-loss-calculator default r=2 → IL ≈ −5.72%", () => {
    // IL = 2√r/(1+r) − 1 = 2√2/3 − 1 ≈ −0.05719
    const r = 2;
    const il = (2 * Math.sqrt(r)) / (1 + r) - 1;
    expect(il * 100).toBeCloseTo(-5.72, 2);

    const tool = getTool("impermanent-loss-calculator")!;
    const out = asStruct(tool.compute!({ priceRatio: 2 }));
    expect(String(out.value)).toBe(`${fmtNumber(il * 100)}%`);
  });

  it("compound-interest-calculator defaults: $1k + $100/mo @ 10% × 5y → ≈ $9,389.02", () => {
    // monthly rate r = 0.1/12; n = 60; growth = (1+r)^n
    // FV = 1000·growth + 100·(growth−1)/r ≈ 9389.016
    const r = 0.1 / 12;
    const n = 60;
    const growth = Math.pow(1 + r, n);
    const final = 1000 * growth + 100 * ((growth - 1) / r);
    expect(final).toBeCloseTo(9389.016, 2);

    const tool = getTool("compound-interest-calculator")!;
    const out = asStruct(tool.compute!({ principal: 1000, monthly: 100, rate: 10, years: 5 }));
    expect(out.value).toBe(fmtUsd(final));
  });

  it("risk-reward-calculator defaults: risk 1000 / reward 3000 → 1:3, break-even 25%", () => {
    // risk = |30000-29000| = 1000; reward = |33000-30000| = 3000; ratio = 3
    // breakEvenWin = 1/(1+3)*100 = 25
    expect(3000 / 1000).toBeCloseTo(3, 6);
    expect((1 / (1 + 3)) * 100).toBeCloseTo(25, 6);

    const tool = getTool("risk-reward-calculator")!;
    const out = asStruct(tool.compute!({ entry: 30000, stop: 29000, target: 33000 }));
    expect(out.value).toBe(`1 : ${fmtNumber(3)}`);
  });

  it("liquidation-calculator long 10x @ 30k mmr 0.5% → liq $27,150", () => {
    // long liq = entry * (1 - 1/lev + mmr) = 30000 * (1 - 0.1 + 0.005) = 30000 * 0.905 = 27150
    const liq = 30000 * (1 - 1 / 10 + 0.005);
    expect(liq).toBeCloseTo(27150, 6);

    const tool = getTool("liquidation-calculator")!;
    const out = asStruct(tool.compute!({ entry: 30000, leverage: 10, side: "long", mmr: 0.5 }));
    expect(out.value).toBe(fmtUsd(27150));
  });
});
