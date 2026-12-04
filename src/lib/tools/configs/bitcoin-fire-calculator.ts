import type { ToolConfig } from "../types";
import { fmtNumber, fmtUsd } from "@/lib/format";

/**
 * Bitcoin / crypto FIRE calculator: how big a stack retires you at a chosen
 * withdrawal rate, how far along you are, and (with a monthly contribution and an
 * assumed yearly growth) how long it takes. Also shows the "bad-year" check that
 * matters for a volatile asset: the withdrawal rate you would actually be taking
 * after a drawdown of the size you choose.
 *
 * Maths. FIRE number N = annual expenses ÷ withdrawal rate. BTC needed = N ÷ price.
 * Time to N: monthly steps with growth g (annual, compounded monthly) and a fixed
 * contribution c, stopping at N or 80 years. Drawdown check: expenses ÷ (stack ×
 * (1 − drawdown)). Deterministic and deliberately simple — not a forecast.
 */
const tool: ToolConfig = {
  slug: "bitcoin-fire-calculator",
  updatedAt: "2026-12-04",
  title: "Bitcoin FIRE Calculator — How Much Crypto Do You Need to Retire?",
  description:
    "Work out how much Bitcoin or crypto you need to retire early at your withdrawal rate, how far along you are, and how a big drawdown would change the picture.",
  category: "portfolio",
  source: "builtin",
  seo: {
    title: "Bitcoin FIRE Calculator — How Much BTC Do You Need to Retire?",
    keywords: [
      "bitcoin fire calculator",
      "crypto fire calculator",
      "crypto retirement calculator",
      "how much bitcoin to retire",
      "bitcoin retirement calculator",
      "fire number crypto",
      "safe withdrawal rate bitcoin",
    ],
    description:
      "Free Bitcoin FIRE calculator: enter your yearly spending and withdrawal rate to get your FIRE number in dollars and BTC, your progress, time to goal and the effect of a drawdown.",
  },
  inputs: [
    { name: "expenses", label: "Annual spending in retirement", type: "number", suffix: "USD", default: 40000, min: 0, step: 500 },
    { name: "swr", label: "Withdrawal rate", type: "number", suffix: "%", default: 3, min: 0.1, max: 20, step: 0.1, help: "The classic stock-market rule is 4%; a volatile asset argues for lower" },
    { name: "price", label: "Bitcoin price now", type: "number", suffix: "USD", default: 60000, min: 0, step: 100 },
    { name: "holdings", label: "Your holdings now", type: "number", suffix: "BTC", default: 0.25, min: 0, step: 0.01 },
    { name: "monthly", label: "Monthly contribution", type: "number", suffix: "USD", default: 500, min: 0, step: 50, optional: true },
    { name: "growth", label: "Assumed yearly price growth", type: "number", suffix: "%", default: 10, min: -50, max: 100, step: 1, optional: true, help: "An assumption, not a forecast; try 0% for a no-growth case" },
    { name: "drawdown", label: "Bad-year drawdown to test", type: "number", suffix: "%", default: 70, min: 0, max: 99, step: 5, optional: true },
  ],
  resultLabel: "BTC needed to retire",
  compute: (i) => {
    const E = Number(i.expenses);
    const swr = Number(i.swr) / 100;
    const price = Number(i.price);
    const held = Math.max(0, Number(i.holdings) || 0);
    const c = Math.max(0, Number(i.monthly) || 0);
    const g = (Number(i.growth) || 0) / 100;
    const dd = Math.min(0.99, Math.max(0, (Number(i.drawdown) || 0) / 100));

    if (!(E > 0) || !(swr > 0) || !(price > 0)) {
      return { value: "—", note: "Enter your yearly spending, a withdrawal rate and the Bitcoin price (each greater than 0)." };
    }

    const fire = E / swr;
    const btcNeeded = fire / price;
    const stack = held * price;
    const progress = Math.min(1, stack / fire);

    // Months to the goal: price grows at g a year (compounded monthly), contributions buy at the going price.
    const mg = Math.pow(1 + g, 1 / 12) - 1;
    let btc = held;
    let p = price;
    let months = 0;
    const cap = 80 * 12;
    while (btc * p < fire && months < cap) {
      p *= 1 + mg;
      btc += p > 0 ? c / p : 0;
      months++;
    }
    const reached = btc * p >= fire;
    const when = held * price >= fire
      ? "Already there"
      : reached
        ? `${fmtNumber(months / 12, 1)} years`
        : "Not within 80 years";

    const afterDd = stack > 0 ? E / (stack * (1 - dd)) : Infinity;

    return {
      value: `${fmtNumber(btcNeeded, 4)} BTC`,
      tone: progress >= 1 ? "positive" : "neutral",
      note:
        "A simple illustration, not a forecast or advice. Bitcoin has no long return history like stocks, drawdowns of 70–80% have happened, and the growth figure is whatever you type in. Taxes and fees are ignored.",
      breakdown: [
        { label: "FIRE number (USD)", value: fmtUsd(fire, 0), emphasis: true },
        { label: "BTC needed at today's price", value: `${fmtNumber(btcNeeded, 4)} BTC` },
        { label: "Your stack now", value: fmtUsd(stack, 0) },
        { label: "Progress to FIRE", value: `${fmtNumber(progress * 100, 1)}%` },
        { label: "Time to goal (with contributions and growth)", value: when },
        { label: `Withdrawal rate after a ${fmtNumber(dd * 100, 0)}% drawdown`, value: Number.isFinite(afterDd) ? `${fmtNumber(afterDd * 100, 1)}%` : "—" },
      ],
    };
  },
  relatedSlugs: ["hodl-vs-sell-calculator", "compound-interest-calculator", "risk-of-ruin-calculator"],
  article: [
    { type: "h2", text: "What a Bitcoin FIRE calculator tells you" },
    {
      type: "p",
      text: "FIRE — financial independence, retire early — comes down to one number: the pile that can fund your spending indefinitely. The standard way to get it is to divide yearly spending by a withdrawal rate. This calculator does that for Bitcoin and other crypto: it gives your FIRE number in dollars and in BTC at today's price, shows how far along you are, and estimates how long it takes with a monthly contribution and a growth assumption you choose.",
    },
    { type: "h2", text: "How to use it" },
    {
      type: "ul",
      items: [
        "Enter what you expect to spend per year once you stop working.",
        "Pick a withdrawal rate. 4% is the stock-market convention; for a far more volatile asset many people test 2–3%.",
        "Add the Bitcoin price, what you hold and what you add each month.",
        "Set a growth assumption (try 0% too) and a bad-year drawdown to see how the withdrawal rate looks after a crash.",
      ],
    },
    { type: "h2", text: "A worked example" },
    {
      type: "p",
      text: "Spending $40,000 a year at a 3% withdrawal rate needs $1,333,333. At $60,000 per BTC that is about 22.2 BTC. Holding 0.25 BTC is about 1.1% of the way. If the stack then falls 70% the same $40,000 would be a 13% withdrawal rate on what is left — which is why the drawdown line matters more than the headline number.",
    },
    { type: "h2", text: "What it does not model" },
    {
      type: "ul",
      items: [
        "Real Bitcoin returns. Growth is a flat assumption; actual paths are lumpy and can be negative for years.",
        "Taxes and fees on selling, which lower what you can actually spend.",
        "Sequence-of-returns risk. Selling during a crash locks in losses, so the order of good and bad years matters more than the average.",
      ],
    },
    {
      type: "p",
      text: "For a view of how a position changes over time use the compound interest calculator; to test how likely a run of losses is, the risk of ruin calculator.",
    },
  ],
  faq: [
    {
      q: "How much Bitcoin do I need to retire?",
      a: "Divide your yearly spending by your withdrawal rate to get the pile you need, then divide by the Bitcoin price. At $40,000 a year and a 3% rate that is about $1.33 million, or roughly 22 BTC at $60,000 per coin.",
    },
    {
      q: "Is the 4% rule safe for Bitcoin?",
      a: "The 4% rule comes from historical stock and bond data. Bitcoin is far more volatile and has a short history, so the rule does not transfer directly. Many people test a lower rate or keep some spending in stable assets. Use the drawdown field to see how a crash changes your effective rate.",
    },
    {
      q: "Why add a drawdown?",
      a: "A fixed dollar withdrawal after a large price fall is a much bigger share of what is left. The calculator shows that new rate so you can see how exposed a plan is to a bad year.",
    },
    {
      q: "Does the growth rate predict the Bitcoin price?",
      a: "No. It is just the yearly increase you type in to estimate time to goal. Set it to 0% for a no-growth case and compare.",
    },
    {
      q: "Does it include taxes?",
      a: "No. Selling crypto can create a taxable gain in many countries, so the amount you can spend after tax is lower than the amount you withdraw.",
    },
  ],
};

export default tool;
