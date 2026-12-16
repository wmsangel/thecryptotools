import type { ToolConfig } from "../types";
import { fmtUsd, fmtPct } from "@/lib/format";

const tool: ToolConfig = {
  slug: "profit-calculator",
  updatedAt: "2026-12-16",
  title: "Crypto Profit Calculator",
  description:
    "Calculate profit, loss and ROI from any crypto trade using your buy price, sell price and position size — including trading fees.",
  category: "trading",
  featured: true,
  popular: true,
  source: "builtin",
  seo: {
    title: "Crypto Profit Calculator — See Profit & ROI in Dollars",
    keywords: [
      "crypto profit calculator",
      "crypto calculator profit in dollars",
      "crypto profit calculator in usd",
      "crypto trade calculator",
      "crypto trading calculator",
      "roi crypto",
      "trading profit calculator",
      "bitcoin profit calculator",
      "crypto gain calculator",
    ],
    description:
      "Free crypto profit calculator. Enter buy price, sell price and amount to see profit, loss and ROI in dollars after fees, for BTC, ETH and any coin.",
  },
  inputs: [
    { name: "buyPrice", label: "Buy Price", type: "number", suffix: "USD", default: 20000, min: 0, step: 0.01 },
    { name: "sellPrice", label: "Sell Price", type: "number", suffix: "USD", default: 30000, min: 0, step: 0.01, livePrice: true },
    { name: "amount", label: "Amount (coins)", type: "number", default: 0.5, min: 0, step: 0.0001 },
    { name: "feePct", label: "Fee (each side)", type: "number", suffix: "%", default: 0.1, min: 0, step: 0.01, optional: true },
  ],
  resultLabel: "Net profit",
  resultUnit: "USD",
  compute: (i) => {
    const buy = Number(i.buyPrice);
    const sell = Number(i.sellPrice);
    const amount = Number(i.amount);
    const feePct = Number(i.feePct) || 0;

    const cost = buy * amount;
    const proceeds = sell * amount;
    const fees = (cost + proceeds) * (feePct / 100);
    const grossProfit = proceeds - cost;
    const netProfit = grossProfit - fees;
    const roi = cost > 0 ? (netProfit / cost) * 100 : 0;

    return {
      value: fmtUsd(netProfit),
      label: netProfit >= 0 ? "Net profit" : "Net loss",
      breakdown: [
        { label: "Total cost", value: fmtUsd(cost) },
        { label: "Total proceeds", value: fmtUsd(proceeds) },
        { label: "Gross profit", value: fmtUsd(grossProfit) },
        { label: "Fees paid", value: fmtUsd(fees) },
        { label: "ROI", value: fmtPct(roi), emphasis: true },
      ],
    };
  },
  article: [
    { type: "h2", text: "The crypto profit formula" },
    { type: "p", text: "Every spot trade comes down to three numbers: what you paid, what you received and what the exchange took. The calculator uses the same formula you can do by hand:" },
    { type: "ul", items: [
      "Cost = buy price × amount",
      "Proceeds = sell price × amount",
      "Fees = (cost + proceeds) × fee rate",
      "Net profit = proceeds − cost − fees, which equals amount × (sell price − buy price) − fees",
      "ROI = net profit ÷ cost × 100",
    ] },
    { type: "h2", text: "Worked example (the default inputs)" },
    { type: "p", text: "Buy 0.5 coins at $20,000 and sell at $30,000 with a 0.1% fee on each side. Cost is $10,000 and proceeds are $15,000, so the gross profit is $5,000. Fees are ($10,000 + $15,000) × 0.1% = $25, which leaves a net profit of $4,975 and an ROI of 49.75%. These are example inputs for the arithmetic, not a price forecast." },
    { type: "h2", text: "Break-even price" },
    { type: "p", text: "Because the fee is charged when you buy and again when you sell, you need to sell slightly above your entry to end at zero: break-even = buy price × (1 + fee) ÷ (1 − fee). At $20,000 and 0.1% per side that is about $20,040. Use this before placing a tight take-profit order; the smaller the target, the more the fee matters." },
    { type: "h2", text: "What the number does not include" },
    { type: "ul", items: [
      "Taxes: profit here is before tax. Rules differ by country; start with the crypto tax calculator.",
      "Spread and slippage: the price you actually get can differ from the quoted one, especially on market orders.",
      "Funding and borrow costs on leveraged positions: use the liquidation and funding-rate calculators for those.",
      "Network and withdrawal fees if you moved coins between wallets.",
    ] },
  ],
  faq: [
    { q: "How is crypto profit calculated?", a: "Profit = (sell price − buy price) × amount, minus trading fees on both the buy and sell sides." },
    { q: "What is ROI?", a: "Return on investment is your net profit divided by your total cost, expressed as a percentage." },
    { q: "What is the formula for crypto profit?", a: "Net profit = amount × (sell price − buy price) − fees, where fees = (cost + proceeds) × fee rate. ROI = net profit ÷ cost × 100. The worked example on this page shows each step with numbers." },
    { q: "What sell price do I need just to break even?", a: "Fees are charged on both sides, so break-even is buy price × (1 + fee) ÷ (1 − fee). With a 0.1% fee per side that is about 0.2% above your entry price." },
    { q: "Does this calculator include taxes?", a: "No. It shows pre-tax profit. Tax depends on your country and holding period; see our crypto tax calculator and country guides for rules and their official sources." },
    { q: "Are fees included?", a: "Yes — enter your exchange fee per side (e.g. 0.1%) and it's applied to both entry and exit." },
  ],
};

export default tool;
