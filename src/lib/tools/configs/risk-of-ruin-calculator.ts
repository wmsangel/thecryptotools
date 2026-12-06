import type { ToolConfig } from "../types";
import { fmtNumber } from "@/lib/format";

const tool: ToolConfig = {
  slug: "risk-of-ruin-calculator",
  updatedAt: "2026-12-06",
  title: "Risk of Ruin Calculator",
  description:
    "Estimate the probability that a trading strategy blows up, from your win rate, risk per trade and reward-to-risk ratio via Monte Carlo.",
  category: "trading",
  source: "builtin",
  seo: {
    title: "Risk of Ruin Calculator — Crypto & Trading Account Blow-Up Odds",
    keywords: [
      "risk of ruin calculator",
      "crypto risk of ruin calculation",
      "risk of ruin formula trading",
      "losing streak probability calculator",
      "trading risk of ruin",
      "probability of ruin",
      "risk management calculator",
      "blow up probability trading",
    ],
    description:
      "Free risk of ruin calculator for crypto: enter win rate, risk per trade and reward:risk to see the odds of a 50% drawdown and the losing streak behind it.",
  },
  inputs: [
    { name: "winRate", label: "Win rate", type: "number", suffix: "%", default: 50, min: 0, max: 100, step: 1 },
    { name: "risk", label: "Risk per trade", type: "number", suffix: "%", default: 2, min: 0.01, step: 0.1 },
    { name: "rr", label: "Reward : risk", type: "number", suffix: ": 1", default: 2, min: 0.01, step: 0.1 },
    { name: "ruin", label: "Ruin drawdown", type: "number", suffix: "%", default: 50, min: 1, max: 99, step: 1, optional: true },
    { name: "trades", label: "Trades simulated", type: "number", default: 200, min: 1, step: 10, optional: true },
  ],
  resultLabel: "Risk of ruin",
  compute: (i) => {
    const winRate = Number(i.winRate) / 100;
    const risk = Number(i.risk) / 100;
    const rr = Number(i.rr);
    const ruinDD = (Number(i.ruin) || 50) / 100;
    const trades = Math.max(1, Math.round(Number(i.trades) || 200));

    // Seeded generator (mulberry32): the same inputs always give the same answer, so the
    // figure on the page is reproducible instead of wobbling between runs.
    let seed = 0x9e3779b9;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const sims = 5000;
    const ruinLevel = 1 - ruinDD;
    let ruined = 0;
    for (let s = 0; s < sims; s++) {
      let cap = 1;
      for (let t = 0; t < trades; t++) {
        cap *= rand() < winRate ? 1 + risk * rr : 1 - risk;
        if (cap <= ruinLevel) {
          ruined++;
          break;
        }
      }
    }
    const ror = (ruined / sims) * 100;
    // Losing-streak view: how many losses in a row reach the ruin drawdown, and how likely
    // such a streak is at least once in the simulated trades (union bound, capped at 100%).
    const lossesToRuin = risk > 0 && risk < 1 ? Math.ceil(Math.log(ruinLevel) / Math.log(1 - risk)) : NaN;
    const lossProb = 1 - winRate;
    const streakOdds =
      Number.isFinite(lossesToRuin) && lossProb > 0 && lossProb < 1
        ? Math.min(1, Math.pow(lossProb, lossesToRuin) * (1 + Math.max(0, trades - lossesToRuin) * winRate))
        : NaN;
    const evPerTrade = (winRate * risk * rr - (1 - winRate) * risk) * 100;

    return {
      value: `${fmtNumber(ror, 1)}%`,
      note: `Monte Carlo over 5,000 sequences of ${trades} trades. "Ruin" = a ${fmtNumber(ruinDD * 100, 0)}% drawdown.`,
      breakdown: [
        { label: "Expected value / trade", value: `${fmtNumber(evPerTrade, 3)}% of capital`, emphasis: true },
        { label: "Losses in a row to hit ruin", value: Number.isFinite(lossesToRuin) ? fmtNumber(lossesToRuin, 0) : "—" },
        { label: "Chance of such a streak (rough)", value: Number.isFinite(streakOdds) ? (streakOdds * 100 < 0.01 ? "<0.01%" : `${fmtNumber(streakOdds * 100, 2)}%`) : "—" },
        { label: "Win rate", value: `${fmtNumber(winRate * 100, 0)}%` },
        { label: "Risk per trade", value: `${fmtNumber(risk * 100)}%` },
        { label: "Reward : risk", value: `${fmtNumber(rr)} : 1` },
      ],
    };
  },
  article: [
    { type: "h2", text: "What risk of ruin means for a crypto trader" },
    {
      type: "p",
      text: "Risk of ruin is the probability that a run of losing trades takes your account down to a level you treat as game over — here a drawdown you choose, 50% by default. It depends on three things you control: how often you win, how much you win and lose per trade, and how much of the account you put at risk each time. A strategy can have a positive edge and still carry a real chance of blowing up if the position size is too large for it.",
    },
    { type: "h2", text: "How the calculation works" },
    {
      type: "p",
      text: "The calculator simulates 5,000 sequences of trades. Each trade wins with your win rate and gains risk × reward:risk percent of the account, or loses the risk percent. A sequence counts as ruined if the account ever falls by the ruin drawdown. The share of ruined sequences is the risk of ruin. It uses a fixed seed, so the same inputs always give the same number. Alongside it you get the expected value per trade and the number of consecutive losses that would reach your ruin level.",
    },
    { type: "h2", text: "Worked example" },
    {
      type: "p",
      text: "With a 50% win rate, 2% risk per trade and 2:1 reward:risk, the expected value is +1% of the account per trade and reaching a 50% drawdown takes 35 losses in a row — very unlikely over 200 trades, so ruin risk is near zero. Raise the risk to 10% per trade and only 7 losses in a row are enough: the same edge now carries a far higher chance of ruin. Position size, not win rate, usually decides it.",
    },
    { type: "h2", text: "How to lower your risk of ruin" },
    {
      type: "ul",
      items: [
        "Cut the risk per trade first — it has the biggest effect, because ruin needs fewer losses in a row when each loss is larger.",
        "Raise reward:risk or win rate only if you have evidence for it; do not tune them to make the result look safe.",
        "Avoid leverage that turns one bad candle into a large share of the account.",
        "Treat the output as an estimate: it assumes independent trades and a constant edge, which real markets do not guarantee.",
      ],
    },
    {
      type: "p",
      text: "To size positions from your risk budget use the position size calculator; to test a long-term portfolio instead of single trades, the Monte Carlo portfolio simulator.",
    },
  ],
  faq: [
    { q: "What is risk of ruin?", a: "The probability that a string of losses drags your account down to a level you define as 'ruined' (here, a chosen drawdown). Even a profitable edge can have meaningful ruin risk if you bet too big." },
    { q: "How do I lower it?", a: "Risk less per trade, improve your win rate or reward-to-risk, and avoid over-leveraging. Halving your risk per trade usually cuts ruin risk sharply." },
    { q: "Is the result the same every time?", a: "Yes. The simulation uses a fixed seed, so the same inputs return the same figure. It is still an estimate from 5,000 simulated sequences, not an exact probability." },
    { q: "How do I calculate risk of ruin for crypto trading?", a: "Enter your win rate, the percent of the account you risk per trade, your average reward-to-risk ratio and the drawdown you call ruin. The calculator simulates thousands of trade sequences and reports the share that hit that drawdown, plus the losing streak needed to get there." },
    { q: "What is a good risk of ruin?", a: "Most traders aim for close to 0% at their chosen ruin level. Risking 1–2% per trade with a real edge usually keeps it very low; risking 10% or more per trade usually does not." },
    { q: "Does a high win rate protect me from ruin?", a: "Not on its own. A 70% win rate with small wins and large losses can still blow up. What matters is the combination of win rate, reward-to-risk and position size." },
  ],
};

export default tool;
