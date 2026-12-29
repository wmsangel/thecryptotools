import type { ToolConfig } from "../types";
import { fmtNumber, fmtUsd } from "@/lib/format";

/** Binance spot, "Regular User" row: 0.100% maker / 0.100% taker (binance.com/en/fee/trading). */
export const DEFAULT_FEE_PCT = 0.1;
export const DEFAULT_FEE_SOURCE =
  "Default 0.1%: Binance spot, regular user, maker and taker (binance.com/en/fee/trading, checked 29 December 2026). Enter your own rate.";

const tool: ToolConfig = {
  slug: "trade-cost-calculator",
  updatedAt: "2026-12-29",
  title: "What a Crypto Trade Really Costs",
  description:
    "Add up entry and exit fees, bid-ask spread and slippage into one number: what a round trip costs, the price move that only breaks even, and the bill for a bot making several trades a day.",
  category: "trading",
  source: "builtin",
  seo: {
    title: "Crypto Trade Cost Calculator: Fees, Spread, Slippage",
    keywords: [
      "crypto trade cost calculator",
      "slippage and fees calculator",
      "spread and fees calculator crypto",
      "true cost of a crypto trade",
      "trading bot fees calculator",
      "break even with fees and slippage",
    ],
    description:
      "What one crypto trade really costs: entry and exit fees, spread and slippage, the break-even price move, and fees for a bot making N trades a day.",
  },
  inputs: [
    { name: "size", label: "Position size", type: "number", suffix: "USD", default: 1000, min: 0, step: 10 },
    { name: "entryFee", label: "Entry fee", type: "number", suffix: "%", default: DEFAULT_FEE_PCT, min: 0, step: 0.01, help: DEFAULT_FEE_SOURCE },
    { name: "exitFee", label: "Exit fee", type: "number", suffix: "%", default: DEFAULT_FEE_PCT, min: 0, step: 0.01 },
    { name: "spread", label: "Bid-ask spread", type: "number", suffix: "%", default: 0, min: 0, step: 0.01, optional: true, help: "From your order book: (best ask − best bid) ÷ mid price × 100. Varies by pair and minute, so there is no default." },
    { name: "slippage", label: "Slippage per side", type: "number", suffix: "%", default: 0, min: 0, step: 0.01, optional: true, help: "How far your average fill lands from the best price. Compare an order's average price with the quote you clicked." },
    { name: "tradesPerDay", label: "Round trips per day", type: "number", default: 5, min: 0, step: 1, help: "For a bot: completed buy and sell pairs." },
    { name: "days", label: "Days", type: "number", default: 30, min: 1, step: 1 },
    { name: "botFee", label: "Bot subscription", type: "number", suffix: "USD / month", default: 0, min: 0, step: 1, optional: true, help: "Zero if the bot is built into your exchange or you trade by hand." },
  ],
  resultLabel: "Cost of one round trip",
  precision: 2,
  relatedSlugs: ["trading-fee-calculator", "break-even-calculator", "grid-calculator"],
  compute: (i) => {
    const n = (v: unknown) => Math.max(0, Number(v) || 0);
    const size = n(i.size);
    const fin = n(i.entryFee) / 100;
    const fout = n(i.exitFee) / 100;
    const spread = n(i.spread) / 100;
    const slip = n(i.slippage) / 100;
    // Each side gives up half the spread plus its own slippage against the mid price.
    const perSide = spread / 2 + slip;
    if (perSide >= 1 || fout >= 1) return { value: "—", note: "Those rates are 100% or more. Check the inputs." };

    const fees = size * (fin + fout);
    const market = size * perSide * 2;
    const roundTrip = fees + market;
    // Mid price must rise until the exit proceeds equal what was paid to get in.
    const breakEvenPct = (((1 + fin) * (1 + perSide)) / ((1 - fout) * (1 - perSide)) - 1) * 100;

    const days = Math.max(1, n(i.days));
    const trades = n(i.tradesPerDay) * days;
    const botFees = (n(i.botFee) * days) / 30;
    const total = roundTrip * trades + botFees;

    return {
      value: fmtUsd(roundTrip),
      tone: "neutral",
      note: `The price has to move ${fmtNumber(breakEvenPct)}% in your favour before the trade makes anything.`,
      breakdown: [
        { label: "Entry and exit fees", value: fmtUsd(fees) },
        { label: "Spread and slippage", value: fmtUsd(market) },
        { label: "Break-even price move", value: `${fmtNumber(breakEvenPct)}%`, emphasis: true },
        { label: `Round trips in ${fmtNumber(days)} days`, value: fmtNumber(trades) },
        { label: `Total cost over ${fmtNumber(days)} days`, value: fmtUsd(total), emphasis: true },
        { label: "That total as a share of the position", value: size > 0 ? `${fmtNumber((total / size) * 100)}%` : "—" },
      ],
    };
  },
  faq: [
    { q: "What does a crypto trade really cost?", a: "The exchange fee on the way in and on the way out, plus what you lose to the gap between the best bid and ask, plus slippage if your order is bigger than what is offered at the best price. Only the fee shows as a line on your statement; the other two are inside the fill price." },
    { q: "How is the break-even move calculated?", a: "The exit has to return what the entry took. With entry fee a, exit fee b and s lost per side (half the spread plus slippage), the price must rise by (1 + a)(1 + s) ÷ ((1 − b)(1 − s)) − 1." },
    { q: "Why is there no default for spread and slippage?", a: "They depend on the pair, the order size and the moment, and a made-up typical value would look like a fact. Read them off your own order book and fills." },
    { q: "How much do bot fees add up to?", a: "Multiply the round-trip cost by the number of round trips. At 0.1% per side, five round trips a day on a $1,000 position cost $10 a day in fees alone, which is $300 over 30 days, or 30% of the position." },
    { q: "Does this include funding or withdrawal fees?", a: "No. Perpetual futures also pay or receive funding, and moving coins off the exchange has its own withdrawal fee. Use the funding rate calculator for the first." },
  ],
  article: [
    { type: "h2", text: "A worked example at the default fee" },
    { type: "p", text: "Buy $1,000 of a coin and sell it again at 0.1% per side. Fees are $1 in and $1 out, so the round trip costs $2 and the price must rise about 0.2% before anything is left. A bot doing that five times a day pays $10 a day, $300 in 30 days: 30% of the $1,000 it trades with." },
    { type: "p", text: "Spread and slippage sit on top. They are zero by default here, so the first number you see is the floor, not the typical bill. Add the figures from your own order book to see the rest." },
    { type: "h2", text: "What lowers the number" },
    { type: "ul", items: [
      "Limit orders that rest on the book: you stop paying the spread, at the risk of not being filled.",
      "Fewer, larger moves: the cost is a percentage of each round trip, so it scales with how often you trade.",
      "A lower fee tier: compare your rate on [exchange comparisons](/compare) and re-run the calculation.",
      "Testing a grid before running it: the [grid backtest](/grid-trading-backtest) charges your fee on every fill.",
    ] },
  ],
};

export default tool;
