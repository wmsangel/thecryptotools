import type { ToolConfig } from "../types";
import { fmtNumber, fmtPct, fmtUsd } from "@/lib/format";

/**
 * Average-down calculator — how many coins to buy at the current market price
 * to bring the blended average down to a target.
 *
 * Formula. Holdings h at average a, market price p, target average t.
 *   (h·a + x·p) / (h + x) = t
 *   h·a + x·p = t·h + t·x
 *   x·p − t·x = t·h − h·a
 *   x·(p − t) = h·(t − a)
 *   x = h·(a − t) / (t − p)
 *
 * Valid only when averaging DOWN: p < t < a (market below target below current
 * average). Cost = x·p. With an optional budget cap C > 0, if x·p > C the tool
 * also shows the average reachable with the cap: (h·a + C) / (h + C/p).
 *
 * Hand-check (defaults): h=2, a=60000, p=40000, t=50000
 *   x = 2·(60000−50000)/(50000−40000) = 2·10000/10000 = 2 coins
 *   cost = 2·40000 = 80000
 *   new avg = (2·60000 + 80000) / 4 = 200000/4 = 50000
 */
const tool: ToolConfig = {
  slug: "average-down-calculator",
  updatedAt: "2026-12-04",
  title: "Average Down Calculator — How Much to Buy to Lower Your Average Price",
  description:
    "Work out how many coins to buy at today's market price to bring your average entry down to a target — and what that costs.",
  category: "portfolio",
  source: "builtin",
  seo: {
    title: "Average Down Calculator — How Much to Buy to Lower Your Average",
    keywords: [
      "average down calculator",
      "average down crypto",
      "dollar cost averaging down calculator",
      "how much to buy to lower average price",
      "crypto average price calculator",
    ],
    // 132 chars — within the 120–155 SEO band.
    description:
      "Free average down calculator: enter holdings, average and market price to see how many coins to buy to reach a target average price.",
  },
  inputs: [
    { name: "holdings", label: "Current holdings", type: "number", suffix: "coins", default: 2, min: 0, step: 0.0001 },
    { name: "avgPrice", label: "Current average buy price", type: "number", suffix: "USD", default: 60000, min: 0, step: 0.01 },
    { name: "marketPrice", label: "Current market price", type: "number", suffix: "USD", default: 40000, min: 0, step: 0.01, livePrice: true },
    { name: "targetAvg", label: "Target average price", type: "number", suffix: "USD", default: 50000, min: 0, step: 0.01 },
    {
      name: "budgetCap",
      label: "Extra budget cap (optional)",
      type: "number",
      suffix: "USD",
      default: 0,
      min: 0,
      step: 1,
      optional: true,
      help: "0 = no cap. If set, also shows the average you can reach with that spend.",
    },
  ],
  resultLabel: "Coins to buy",
  compute: (i) => {
    const h = Number(i.holdings);
    const a = Number(i.avgPrice);
    const p = Number(i.marketPrice);
    const t = Number(i.targetAvg);
    const cap = Math.max(0, Number(i.budgetCap) || 0);

    if (!(h > 0) || !(a > 0) || !(p > 0) || !(t > 0)) {
      return { value: "—", note: "Enter positive holdings, average price, market price and target average." };
    }

    // Averaging down requires market < target < current average.
    if (!(p < t && t < a)) {
      if (t >= a) {
        return {
          value: "—",
          tone: "neutral",
          note: "That would raise, not lower, your average. The target must be below your current average buy price.",
        };
      }
      // t <= p (or otherwise not p < t < a)
      return {
        value: "—",
        tone: "neutral",
        note: "The target must be between the market price and your current average (market < target < average).",
      };
    }

    // x = h·(a − t)/(t − p)
    const x = (h * (a - t)) / (t - p);
    const cost = x * p;
    const newCoins = h + x;
    const newAvg = (h * a + cost) / newCoins;

    // Unrealised P&L on the current position at market price.
    const currentCost = h * a;
    const currentValue = h * p;
    const currentPnlPct = ((currentValue - currentCost) / currentCost) * 100;

    // P&L % after the buy, still valued at the same market price.
    const afterCost = currentCost + cost;
    const afterValue = newCoins * p;
    const afterPnlPct = ((afterValue - afterCost) / afterCost) * 100;

    const breakdown = [
      { label: "Coins to buy", value: fmtNumber(x, 6), emphasis: true },
      { label: "USD to spend", value: fmtUsd(cost) },
      { label: "New total coins", value: fmtNumber(newCoins, 6) },
      { label: "New average price", value: fmtUsd(newAvg) },
      { label: "Current unrealised P&L", value: fmtPct(currentPnlPct) },
      { label: "P&L % after buy (at market)", value: fmtPct(afterPnlPct) },
      { label: "Break-even price (new average)", value: fmtUsd(newAvg) },
    ];

    let note =
      "Averaging down lowers your break-even; it does not improve the asset. More coins also means more downside if the price keeps falling. Not financial advice.";

    if (cap > 0 && cost > cap) {
      // Average reachable with the budget cap alone: (h·a + cap)/(h + cap/p)
      const cappedCoins = cap / p;
      const cappedAvg = (h * a + cap) / (h + cappedCoins);
      breakdown.push({
        label: `Average reachable with $${fmtNumber(cap, 0)} cap`,
        value: fmtUsd(cappedAvg),
      });
      note = `Needed spend (${fmtUsd(cost)}) exceeds your budget cap (${fmtUsd(cap)}). With the cap you can only reach an average of ${fmtUsd(cappedAvg)}. ${note}`;
    }

    return {
      value: fmtNumber(x, 6),
      unit: "coins",
      tone: "neutral",
      note,
      breakdown,
    };
  },
  relatedSlugs: [
    "average-entry-calculator",
    "position-size-calculator",
    "dca-calculator",
    "hodl-vs-sell-calculator",
  ],
  article: [
    { type: "h2", text: "What averaging down is — and what it is not" },
    {
      type: "p",
      text: "Averaging down means buying more of a coin you already hold after its price has fallen, so the blended cost of the whole position drops. The break-even price moves closer to the market. That is arithmetic, not a strategy claim: it does not make a weak project strong, it does not guarantee a rebound, and it increases how many coins you are exposed to. If the price keeps falling, the larger bag loses more dollars than the smaller one would have.",
    },
    {
      type: "p",
      text: "This calculator answers a narrower question than the average-entry calculator. That sibling tool takes two completed buys and returns the blended price. This one starts from a target average and works backwards: how many coins do I still need to buy at today's market price, and what does that cost?",
    },
    { type: "h2", text: "How to use the average down calculator" },
    {
      type: "ul",
      items: [
        "Enter how many coins you already hold and the average price you paid for them.",
        "Enter the current market price (or use the live-price button when available).",
        "Set the target average you want the whole position to reach — it must sit between the market price and your current average.",
        "Optionally set a budget cap. If the required spend exceeds the cap, the tool also shows the best average that budget can still buy.",
        "Read coins to buy, dollars to spend, the new average (your new break-even), and how unrealised P&L changes after the buy.",
      ],
    },
    { type: "h2", text: "Worked example with the defaults" },
    {
      type: "p",
      text: "Suppose you hold 2 coins bought at an average of $60,000, the market is $40,000, and you want the blended average down to $50,000. The formula is coins to buy = holdings × (average − target) ÷ (target − market) = 2 × 10,000 ÷ 10,000 = 2 coins. At $40,000 that costs $80,000. After the buy you hold 4 coins with a total cost of $200,000, so the new average is exactly $50,000 — which is also the price the market must reach for the enlarged position to break even. Current unrealised P&L on the original bag is −33.3%; after the buy, valued at the same $40,000 market, it is −20%.",
    },
    { type: "h2", text: "When averaging down is a bad idea" },
    {
      type: "ul",
      items: [
        "Leveraged or margin positions — adding size into a falling market can accelerate liquidation risk rather than repair the average.",
        "Projects that are losing fundamentals (team exits, broken tokenomics, regulatory shutdown). A lower average on a zero is still a zero.",
        "Money you cannot afford to lose. Averaging down is a decision to increase exposure; size it with the position-size calculator first.",
        "A target that sits at or above the market, or at or above your current average — those inputs are not averaging down, and the tool will say so instead of inventing a number.",
      ],
    },
    {
      type: "p",
      text: "If you already know both buy sizes and only need the blended price, use the average-entry calculator. For a scheduled series of buys rather than a one-shot repair, the DCA calculator is the better fit. None of these tools is financial advice — they only show the arithmetic of a choice you still have to make yourself.",
    },
  ],
  faq: [
    {
      q: "What does averaging down mean in crypto?",
      a: "It means buying more of a coin you already hold after the price has dropped, so your blended average entry falls and a smaller rebound is needed to break even. It increases position size and risk; it does not improve the asset itself.",
    },
    {
      q: "How do I calculate how much to buy to reach a target average price?",
      a: "Coins to buy = holdings × (current average − target) ÷ (target − market price). The spend is that quantity times the market price. This only works when the market price is below the target and the target is below your current average.",
    },
    {
      q: "Is averaging down a good strategy?",
      a: "It is a size decision, not a strategy by itself. It can make sense when you still believe in the asset and can afford the extra capital; it is a poor fit for leveraged trades, failing projects, or money you need elsewhere. This page does not recommend buying or selling.",
    },
    {
      q: "What is the difference between averaging down and dollar-cost averaging?",
      a: "Averaging down is a one-time (or reactive) buy sized to hit a target average after a drop. Dollar-cost averaging is a planned series of buys on a schedule, regardless of whether the latest print is above or below your average. Use the DCA calculator for the scheduled case.",
    },
    {
      q: "Does averaging down change my tax cost basis?",
      a: "Buying more coins adds new lots (or updates a pooled average, depending on the jurisdiction and method). Whether your reported cost basis moves with FIFO, LIFO, HIFO or a pooled average is a tax-method question — see the cost-basis method calculator. This tool is not tax advice.",
    },
  ],
};

export default tool;
