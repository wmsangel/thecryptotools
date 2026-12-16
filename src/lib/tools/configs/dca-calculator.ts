import type { ToolConfig } from "../types";
import { fmtUsd, fmtNumber } from "@/lib/format";

const tool: ToolConfig = {
  slug: "dca-calculator",
  updatedAt: "2026-12-16",
  title: "Crypto DCA Calculator",
  description:
    "Model a dollar-cost averaging strategy: see your average entry price, total coins accumulated and portfolio value across recurring buys.",
  category: "trading",
  featured: true,
  popular: true,
  source: "builtin",
  seo: {
    title: "Crypto DCA Calculator — Average Entry, Coins & ROI",
    keywords: [
      "dca calculator",
      "free crypto dca calculator",
      "dollar cost averaging calculator",
      "crypto dca calculator",
      "bitcoin dca calculator",
      "average cost calculator",
      "dca bot calculator",
    ],
    description:
      "Free crypto DCA calculator. Enter contribution, number of buys and average price to see accumulated coins, average entry and portfolio value.",
  },
  inputs: [
    { name: "contribution", label: "Amount per buy", type: "number", suffix: "USD", default: 100, min: 0, step: 1 },
    { name: "periods", label: "Number of buys", type: "number", default: 12, min: 1, step: 1 },
    { name: "avgPrice", label: "Average buy price", type: "number", suffix: "USD", default: 25000, min: 0, step: 0.01 },
    { name: "currentPrice", label: "Current price", type: "number", suffix: "USD", default: 30000, min: 0, step: 0.01, livePrice: true },
  ],
  resultLabel: "Portfolio value",
  resultUnit: "USD",
  compute: (i) => {
    const contribution = Number(i.contribution);
    const periods = Number(i.periods);
    const avgPrice = Number(i.avgPrice);
    const current = Number(i.currentPrice);

    const invested = contribution * periods;
    const coins = avgPrice > 0 ? invested / avgPrice : 0;
    const value = coins * current;
    const profit = value - invested;
    const roi = invested > 0 ? (profit / invested) * 100 : 0;

    return {
      value: fmtUsd(value),
      breakdown: [
        { label: "Total invested", value: fmtUsd(invested) },
        { label: "Coins accumulated", value: fmtNumber(coins, 6) },
        { label: "Average entry", value: fmtUsd(avgPrice) },
        { label: "Profit / loss", value: fmtUsd(profit) },
        { label: "ROI", value: `${fmtNumber(roi)}%`, emphasis: true },
      ],
    };
  },
  relatedSlugs: ["dca-bot-calculator", "dca-vs-lump-sum-calculator", "average-entry-calculator"],
  article: [
    { type: "h2", text: "The DCA formula" },
    { type: "p", text: "Dollar-cost averaging means buying a fixed dollar amount on a schedule. The maths is short:" },
    { type: "ul", items: [
      "Total invested = amount per buy × number of buys",
      "Coins accumulated = total invested ÷ average buy price",
      "Portfolio value = coins × current price",
      "Profit = portfolio value − total invested; ROI = profit ÷ total invested × 100",
    ] },
    { type: "h2", text: "Worked example (the default inputs)" },
    { type: "p", text: "Twelve buys of $100 add up to $1,200 invested. At an average price of $25,000 that is 0.048 coins. If the current price is $30,000, the position is worth $1,440, a profit of $240 and an ROI of 20%. The prices are example inputs for the arithmetic, not a forecast." },
    { type: "h2", text: "How to get your average buy price" },
    { type: "p", text: "Do not average the prices. Divide the total dollars you spent by the total coins you received. Three hypothetical $100 buys at $20,000, $25,000 and $40,000 give 0.005 + 0.004 + 0.0025 = 0.0115 coins for $300, so the average cost is about $26,087, below the simple average of $28,333. That gap is the effect people mean when they say DCA buys more when prices are low." },
    { type: "h2", text: "What DCA does and does not do" },
    { type: "ul", items: [
      "It spreads entry timing, so no single purchase decides the outcome.",
      "It does not guarantee profit: if the price keeps falling, a DCA position keeps losing.",
      "Fees are paid on every buy, so many small buys cost more than a few large ones; add them to your average price.",
      "To compare with a single purchase, use the DCA vs lump-sum calculator; to automate buys, see the DCA bot calculator.",
    ] },
  ],
  faq: [
    { q: "What is dollar-cost averaging?", a: "DCA means investing a fixed amount at regular intervals regardless of price, smoothing out volatility over time." },
    { q: "How is the average entry calculated?", a: "Average entry = total invested ÷ total coins accumulated. This calculator uses your provided average buy price." },
    { q: "What is the DCA formula?", a: "Total invested = amount per buy × number of buys. Coins = total invested ÷ average buy price. Portfolio value = coins × current price. Profit = value − invested, and ROI = profit ÷ invested × 100." },
    { q: "Why is my average entry lower than the average of the prices?", a: "A fixed dollar amount buys more coins when the price is low and fewer when it is high, so your average cost is the harmonic mean of the prices, always at or below their simple average." },
    { q: "Does this include fees or taxes?", a: "No. Enter an average price that already includes fees if you want them counted. Tax depends on your country; see the crypto tax calculator for rules and sources." },
    { q: "Is DCA good for crypto?", a: "DCA reduces timing risk and emotional decisions, which is why it's popular for volatile assets like crypto." },
  ],
};

export default tool;
