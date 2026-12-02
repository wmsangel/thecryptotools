import type { ToolConfig } from "../types";
import { fmtNumber, fmtUsd } from "@/lib/format";

/**
 * LP value / position value calculator for a constant-product (x·y = k) 50/50
 * pool — Uniswap v2 style. Given what you deposited and the prices at entry and
 * now, it returns what the position is worth today, what simply holding the two
 * tokens would be worth, and the gap between them (impermanent loss), with an
 * optional fees-earned figure on top.
 *
 * Maths. A 50/50 deposit of D dollars at entry prices pA0, pB0 puts in
 * a0 = D/2 / pA0 of token A and b0 = D/2 / pB0 of token B. The pool reprices by
 * trading, keeping a·b = a0·b0. With r = (pA1/pB1) / (pA0/pB0) the relative price
 * move, the position now holds a = a0/√r and b = b0·√r. Its value is
 * a·pA1 + b·pB1; holding would be a0·pA1 + b0·pB1.
 *
 * Deliberately simple: a full-range v2-style pool, no concentrated liquidity
 * (Uniswap v3 ranges behave differently), no fees accrued inside the pool unless
 * the user types them in, gas ignored. The note under the result says so.
 */
const tool: ToolConfig = {
  slug: "lp-value-calculator",
  updatedAt: "2026-12-02",
  title: "LP Value Calculator — Liquidity Pool Position vs HODL",
  description:
    "Work out what your liquidity pool position is worth now and how it compares with simply holding the two tokens — impermanent loss included, fees optional.",
  category: "defi",
  source: "builtin",
  seo: {
    title: "LP Value Calculator — Liquidity Pool Position Value vs HODL",
    keywords: [
      "lp value calculator crypto",
      "lp position value calculator",
      "liquidity pool value calculator",
      "lp vs hodl calculator",
      "liquidity pool profit calculator",
      "uniswap lp calculator",
      "amm position calculator",
    ],
    description:
      "Free LP value calculator: enter your deposit and the entry and current prices of both tokens to see your liquidity pool position's value today, the HODL value and your impermanent loss.",
  },
  inputs: [
    { name: "deposit", label: "Total deposit (split 50/50)", type: "number", suffix: "USD", default: 10000, min: 0, step: 100 },
    { name: "priceA0", label: "Token A — price at entry", type: "number", suffix: "USD", default: 3000, min: 0, step: 0.01, help: "e.g. ETH when you added liquidity" },
    { name: "priceB0", label: "Token B — price at entry", type: "number", suffix: "USD", default: 1, min: 0, step: 0.0001, help: "e.g. 1 for a stablecoin" },
    { name: "priceA1", label: "Token A — price now", type: "number", suffix: "USD", default: 4500, min: 0, step: 0.01 },
    { name: "priceB1", label: "Token B — price now", type: "number", suffix: "USD", default: 1, min: 0, step: 0.0001 },
    { name: "fees", label: "Fees earned so far", type: "number", suffix: "USD", default: 0, min: 0, step: 1, optional: true, help: "From your pool's dashboard; leave 0 if unknown" },
  ],
  resultLabel: "LP position value now",
  compute: (i) => {
    const D = Number(i.deposit);
    const a0p = Number(i.priceA0);
    const b0p = Number(i.priceB0);
    const a1p = Number(i.priceA1);
    const b1p = Number(i.priceB1);
    const fees = Math.max(0, Number(i.fees) || 0);

    if (!(D > 0) || !(a0p > 0) || !(b0p > 0) || !(a1p > 0) || !(b1p > 0)) {
      return { value: "—", note: "Enter a deposit and all four prices (each greater than 0)." };
    }

    // Tokens put in: half the deposit into each.
    const a0 = D / 2 / a0p;
    const b0 = D / 2 / b0p;

    // Relative price move of A against B, then the pool's rebalanced holdings.
    const r = a1p / b1p / (a0p / b0p);
    const a = a0 / Math.sqrt(r);
    const b = b0 * Math.sqrt(r);

    const lp = a * a1p + b * b1p;
    const hodl = a0 * a1p + b0 * b1p;
    const il = lp / hodl - 1; // negative or zero
    const lpPlusFees = lp + fees;
    const vsHodl = lpPlusFees - hodl;
    const pnl = lpPlusFees - D;

    return {
      value: fmtUsd(lp),
      tone: vsHodl >= 0 ? "positive" : "neutral",
      note:
        "Assumes a full-range constant-product (Uniswap v2-style) 50/50 pool. Concentrated-liquidity (v3) positions behave differently, fees are only counted if you enter them, and gas is ignored. Impermanent loss becomes real only if you withdraw while prices are apart.",
      breakdown: [
        { label: "Price move of A vs B", value: `${fmtNumber(r, 4)}x` },
        { label: "Tokens now: A", value: fmtNumber(a, 6) },
        { label: "Tokens now: B", value: fmtNumber(b, 6) },
        { label: "LP value now", value: fmtUsd(lp), emphasis: true },
        { label: "Value if you had just held", value: fmtUsd(hodl) },
        { label: "Impermanent loss", value: `${fmtNumber(il * 100)}%` },
        { label: "Fees earned (entered)", value: fmtUsd(fees) },
        { label: "LP + fees vs holding", value: `${vsHodl >= 0 ? "+" : "−"}${fmtUsd(Math.abs(vsHodl))}` },
        { label: "Profit / loss on the deposit", value: `${pnl >= 0 ? "+" : "−"}${fmtUsd(Math.abs(pnl))}` },
      ],
    };
  },
  relatedSlugs: ["impermanent-loss-calculator", "yield-farming-apy-calculator", "hodl-vs-sell-calculator"],
  article: [
    { type: "h2", text: "What this LP value calculator tells you" },
    {
      type: "p",
      text: "When you add liquidity to a two-token pool you stop holding two assets and start holding a share of a pool that keeps rebalancing them as the price moves. This calculator answers the question that follows: what is my position worth now, and how does that compare with what I would have if I had simply kept the two tokens? You enter your deposit and the price of each token when you joined and today; it returns the position's current value, the holding value, the impermanent loss and, if you add your fees, the net difference.",
    },
    { type: "h2", text: "How to use it" },
    {
      type: "ul",
      items: [
        "Enter the total you deposited in dollars — it is treated as split 50/50 between the two tokens, as a standard pool requires.",
        "Enter each token's price at the moment you added liquidity, then each token's price now. For a stablecoin leg, use 1.",
        "Optionally add the fees your pool's dashboard says you have earned so far.",
        "Read three numbers: the LP value now, the value if you had held, and the gap between them.",
      ],
    },
    { type: "h2", text: "A worked example" },
    {
      type: "p",
      text: "Deposit $10,000 into an ETH/stablecoin pool when ETH is $3,000: that is about 1.667 ETH and 5,000 stablecoins. If ETH rises to $4,500, the pool rebalances to roughly 1.361 ETH and 6,124 stablecoins, worth about $12,247. Simply holding would be worth $12,500. The $253 gap is impermanent loss (about −2%) — the price you pay for the pool selling ETH into the rise. Fees collected along the way are what is supposed to cover it.",
    },
    { type: "h2", text: "What it does not model" },
    {
      type: "ul",
      items: [
        "Concentrated liquidity. Uniswap v3-style positions with a price range magnify both fees and impermanent loss and cannot be described by this simple formula.",
        "Fees earned inside the pool. They are added only if you type them in; the pool's own accounting differs by protocol.",
        "Gas, taxes and the price you actually exit at. Treat the result as an estimate, not a quote.",
      ],
    },
    {
      type: "p",
      text: "For the loss on its own, from a single price change, use the impermanent loss calculator; for the yield side, the yield farming APY calculator.",
    },
  ],
  faq: [
    {
      q: "How do I calculate the value of my liquidity pool position?",
      a: "For a standard 50/50 constant-product pool, work out how many of each token you put in, find how the price of one has moved against the other (r), and the pool then holds a0 ÷ √r of token A and b0 × √r of token B. Multiply each by today's price and add them. This calculator does that from your deposit and the entry and current prices.",
    },
    {
      q: "Is LP value the same as impermanent loss?",
      a: "No. LP value is what the position is worth in dollars now. Impermanent loss is the percentage by which that value falls short of simply holding the same two tokens. A position can be worth more than you deposited and still show impermanent loss.",
    },
    {
      q: "Do the fees I earned change the result?",
      a: "Only if you enter them. The calculator adds your fees on top of the position value to show whether they have offset the impermanent loss. A pool that pays more in fees than it costs in impermanent loss beats holding.",
    },
    {
      q: "Does this work for Uniswap v3 or concentrated liquidity?",
      a: "Not accurately. It models a full-range constant-product pool (Uniswap v2 style). A v3 position confined to a price range can lose or earn far more than this estimate, so use it only as a rough guide there.",
    },
    {
      q: "Why is the result different from my dashboard?",
      a: "Dashboards include fees accrued inside the pool, rewards and the exact entry timing; this tool uses the two prices you give it and a clean 50/50 split. Small differences are expected, large ones usually mean concentrated liquidity or incentive rewards.",
    },
  ],
};

export default tool;
