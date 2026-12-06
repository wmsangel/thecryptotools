import type { ToolConfig } from "../types";
import { fmtUsd } from "@/lib/format";

// Box–Muller standard-normal sample.
function randn(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const tool: ToolConfig = {
  slug: "monte-carlo-portfolio-calculator",
  updatedAt: "2026-12-06",
  title: "Monte Carlo Portfolio Simulator",
  description:
    "Project a range of possible portfolio outcomes with a Monte Carlo simulation of 1,000 paths, from expected return, volatility and contributions.",
  category: "portfolio",
  source: "builtin",
  seo: {
    title: "Monte Carlo Portfolio Simulation Calculator — Crypto & Stocks",
    keywords: [
      "monte carlo portfolio simulation",
      "cryptocurrency monte carlo portfolio simulation",
      "monte carlo simulation calculator",
      "portfolio projection calculator",
      "monte carlo portfolio",
      "investment simulation calculator",
      "crypto portfolio forecast",
    ],
    description:
      "Free Monte Carlo portfolio simulator. Model 1,000 possible futures from expected return and volatility to see best, median and worst cases.",
  },
  inputs: [
    { name: "initial", label: "Starting amount", type: "number", suffix: "USD", default: 10000, min: 0, step: 1 },
    { name: "monthly", label: "Monthly contribution", type: "number", suffix: "USD", default: 200, min: 0, step: 1, optional: true },
    { name: "ret", label: "Expected annual return", type: "number", suffix: "%", default: 20, step: 0.1 },
    { name: "vol", label: "Annual volatility", type: "number", suffix: "%", default: 60, min: 0.01, step: 0.1 },
    { name: "years", label: "Years", type: "number", default: 5, min: 0.5, step: 0.5 },
  ],
  resultLabel: "Median projected value",
  resultUnit: "USD",
  compute: (i) => {
    const initial = Number(i.initial);
    const monthly = Number(i.monthly) || 0;
    const mean = Number(i.ret) / 100;
    const vol = Number(i.vol) / 100;
    const years = Number(i.years);

    const months = Math.max(1, Math.round(years * 12));
    const dt = 1 / 12;
    const drift = (mean - (vol * vol) / 2) * dt;
    const shock = vol * Math.sqrt(dt);
    const sims = 1000;

    const finals: number[] = [];
    for (let s = 0; s < sims; s++) {
      let val = initial;
      for (let m = 0; m < months; m++) {
        val = val * Math.exp(drift + shock * randn()) + monthly;
      }
      finals.push(val);
    }
    finals.sort((a, b) => a - b);

    const pct = (p: number) => finals[Math.min(finals.length - 1, Math.floor(p * finals.length))];
    const median = pct(0.5);
    const contributed = initial + monthly * months;

    return {
      value: fmtUsd(median),
      note: "1,000-path Monte Carlo (geometric Brownian motion). Numbers reshuffle slightly on each run — that's the randomness at work.",
      breakdown: [
        { label: "Pessimistic (10th pct)", value: fmtUsd(pct(0.1)) },
        { label: "Median (50th pct)", value: fmtUsd(median), emphasis: true },
        { label: "Optimistic (90th pct)", value: fmtUsd(pct(0.9)) },
        { label: "Total contributed", value: fmtUsd(contributed) },
      ],
    };
  },
  article: [
    { type: "h2", text: "What a Monte Carlo portfolio simulation shows" },
    {
      type: "p",
      text: "A single projection assumes one steady growth rate, which real portfolios never follow. A Monte Carlo portfolio simulation instead runs 1,000 random futures, each with a different sequence of good and bad months drawn from the expected return and volatility you enter, and shows how the results spread out. You see a median outcome, a poor case and a strong case instead of one number that looks more certain than it is.",
    },
    { type: "h2", text: "How to read the result" },
    {
      type: "ul",
      items: [
        "The median is the middle of the 1,000 paths: half ended higher, half lower. It is not a forecast of what you will get.",
        "The low and high percentiles mark the range most paths fell into; the width of that range is driven mostly by volatility.",
        "Higher volatility widens the spread and, for the same average return, lowers the median — a gap that is easy to miss in a single-rate projection.",
        "Add monthly contributions to see how regular buying changes the range.",
      ],
    },
    { type: "h2", text: "Worked example" },
    {
      type: "p",
      text: "Start with $10,000 and add $200 a month for five years at a 20% expected return and 60% volatility, the defaults for a crypto-like portfolio. A flat 20% projection gives one tidy figure; the simulation instead shows a wide band, from a result well below what you put in to one several times larger. Change the volatility to 15% (closer to a stock index) and the band narrows sharply while the median moves up.",
    },
    { type: "h2", text: "Limits" },
    {
      type: "ul",
      items: [
        "Returns are modelled as random with a constant mean and volatility; real markets have crashes, regimes and correlations the model ignores.",
        "Past crypto returns and volatility are poor guides to the next five years — treat the inputs as assumptions.",
        "Fees and taxes are not included.",
      ],
    },
    {
      type: "p",
      text: "For the chance of a large loss on individual trades, use the risk of ruin calculator; for a deterministic plan, the compound interest calculator.",
    },
  ],
  faq: [
    { q: "What is a Monte Carlo simulation?", a: "It runs thousands of randomized future scenarios using your expected return and volatility, then shows the spread of outcomes instead of a single guess." },
    { q: "Why do the numbers change each time?", a: "Each run draws fresh random paths, so results wobble a little. The percentiles stay in a stable range — that range is the point." },
    { q: "How do I run a Monte Carlo simulation for a crypto portfolio?", a: "Enter your starting amount, any monthly contribution, an expected annual return, an annual volatility (crypto has often been 60% or more) and the number of years. The tool simulates 1,000 paths and shows the median and the range of outcomes." },
    { q: "What return and volatility should I use?", a: "Use realistic long-run estimates. Crypto historically has very high volatility (60%+ annually), which widens the range of outcomes dramatically." },
  ],
};

export default tool;
