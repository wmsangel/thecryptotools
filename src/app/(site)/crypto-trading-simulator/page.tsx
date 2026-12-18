import { clampDescription } from "@/lib/meta-description";
import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { AdSlot } from "@/components/ads/AdSlot";
import { FaqSection } from "@/components/FaqSection";
import { SafetyGuideLink } from "@/components/SafetyGuideLink";
import { Simulator } from "./Simulator";

const TITLE = "Crypto Trading Simulator — Practice With $10,000 of Fake Money";
const DESCRIPTION =
  "Free crypto trading simulator: start with $10,000 of fake money, buy and sell BTC, ETH, SOL and more at live prices, track profit and loss, export trades. No signup.";
const PATH = "/crypto-trading-simulator";

export const metadata: Metadata = {
  title: TITLE,
  description: clampDescription(DESCRIPTION),
  keywords: [
    "crypto trading simulator",
    "fake crypto simulator",
    "fake bitcoin simulator",
    "crypto paper trading",
    "crypto simulator fake money",
    "bitcoin trading simulator",
    "practice crypto trading",
    "crypto demo trading",
  ],
  alternates: { canonical: absoluteUrl(PATH) },
  openGraph: {
    type: "website",
    title: TITLE,
    description: "Practice crypto trading with $10,000 of fake money at live prices. Free, no signup, saved in your browser.",
    url: absoluteUrl(PATH),
    images: [ogImage("crypto-trading-simulator", "Crypto Trading Simulator")],
  },
};

const FAQS = [
  {
    q: "What is a crypto trading simulator?",
    a: "A practice account that behaves like an exchange but uses fake money. You get $10,000 in cash, buy and sell coins at the current market price, and the page tracks your positions and your profit or loss, so you can learn how trades, fees and price swings affect a balance without risking a cent.",
  },
  {
    q: "Are the prices real?",
    a: "Yes. The prices come from the public spot ticker of the Binance exchange, read live in your browser and refreshed about every 20 seconds while the page is open. Only the money is fake. If the price service does not answer, orders are paused until it does.",
  },
  {
    q: "Is it free and do I need an account?",
    a: "It is free and there is no signup. Your account, positions and trade history are stored in your own browser (localStorage), so nothing is sent to us. The flip side: clearing site data or switching browser starts a new account, and the history does not sync between devices.",
  },
  {
    q: "How are fees handled?",
    a: "Each order pays a fee, 0.1% by default, which you can change from 0 to 5%. On a buy the fee comes out of the dollars you spend, on a sell it comes out of the proceeds. It is a fixed simulated fee, not a quote from any particular exchange, and it is why buying and selling straight away at the same price leaves you slightly down.",
  },
  {
    q: "Why does a real trade turn out worse than the simulator?",
    a: "The simulator fills every order instantly at the displayed price. Real markets have a spread between buy and sell, slippage on larger orders, partial fills, funding costs on leveraged products and, above all, the stress of real money. Treat the results as a way to practise mechanics and discipline, not as a prediction of what you would earn.",
  },
  {
    q: "Can I export my trades?",
    a: "Yes. Export CSV downloads every simulated trade with its UTC time, side, coin, quantity, price and fee. The file is created in your browser and is not uploaded.",
  },
  {
    q: "Does it support leverage, shorting or limit orders?",
    a: "Not in this version. It supports market buys and sells of spot coins from a cash balance, so you cannot lose more than you hold. To see how leverage changes risk, use the liquidation and position size calculators.",
  },
];

const link = "font-semibold text-brand-ink hover:underline";

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Crypto Trading Simulator",
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          url: absoluteUrl(PATH),
          description: DESCRIPTION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />

      <Breadcrumbs trail={[{ name: "Crypto trading simulator", path: PATH }]} />

      <header>
        <div className="eyebrow">Practice</div>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Crypto trading simulator
        </h1>
        <p className="muted mt-3 max-w-2xl text-lg leading-relaxed">
          Start with $10,000 of fake money and trade Bitcoin, Ethereum, Solana and four more coins at
          live market prices. See your positions, your profit and loss and every trade you made, and
          keep going tomorrow: the account is saved in your browser.
        </p>
      </header>

      <Simulator />

      <p className="muted mt-4 text-sm">
        Source: coin prices from the Binance public spot ticker, read live in your browser. The money,
        orders and fees are simulated; no real trade is placed and nothing is stored on our servers.
      </p>

      <AdSlot slot="trading-sim-below" className="my-10" />

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">How to use the simulator</h2>
        <ol className="muted mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Pick a coin and press Buy, then enter how many dollars to spend. The 25%, 50% and 100% buttons use your cash.</li>
          <li>Watch the account value and profit or loss move with the live price. The positions table shows your average cost and unrealised profit for each coin.</li>
          <li>Press Sell and enter a quantity (or use the percentage buttons) to close all or part of a position. The realised profit counts only what you have sold.</li>
          <li>Export the history as CSV, or reset the account to $10,000 to try a different approach.</li>
        </ol>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">What to practise</h2>
        <p className="muted mt-3 leading-relaxed">
          The useful lessons are not about picking winners. Buy in two or three steps instead of all at
          once and compare the average cost with a single purchase. Decide before you click how much of
          the account one coin may take, and notice how a 20% drop in a position that is a third of the
          account moves the total. Sell half and keep half, then see what the realised and unrealised
          lines tell you. Do a round trip at the same price and look at what the two fees cost.
        </p>
        <p className="muted mt-3 leading-relaxed">
          When you want to size a real trade, move to the{" "}
          <Link href="/tools/position-size-calculator" className={link}>position size calculator</Link>, check the
          exit with the <Link href="/tools/risk-reward-calculator" className={link}>risk/reward calculator</Link> and
          work out the result with the <Link href="/tools/profit-calculator" className={link}>profit calculator</Link>.
          To see how a regular-buying plan would have played out over history, use the{" "}
          <Link href="/investment-calculator" className={link}>what-if backtest</Link>.
        </p>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">What the simulator leaves out</h2>
        <ul className="muted mt-3 list-disc space-y-2 pl-5 leading-relaxed">
          <li>Slippage and the order book: every order fills in full at the displayed price.</li>
          <li>Leverage, shorting, futures and limit or stop orders.</li>
          <li>Taxes. Real trades can create a taxable event; see the <Link href="/crypto-tax-calculator" className={link}>crypto tax calculator</Link>.</li>
          <li>Emotion. Fake losses do not feel like real ones, so be honest with yourself about how you would act.</li>
        </ul>
      </section>

      <SafetyGuideLink placement="tool-trading-sim-safety" className="mt-10 max-w-3xl" />

      <FaqSection faq={FAQS} />

      <section className="mt-14">
        <h2 className="text-2xl font-extrabold tracking-tight">Related</h2>
        <ul className="mt-3 space-y-2">
          <li><Link href="/tools/fake-wallet-generator" className={link}>Fake crypto wallet generator for mockups</Link></li>
          <li><Link href="/grid-trading-backtest" className={link}>Grid trading backtest</Link></li>
          <li><Link href="/tools/dca-calculator" className={link}>Crypto DCA calculator</Link></li>
          <li><Link href="/bitcoin-address-balance-checker" className={link}>Bitcoin address balance checker</Link></li>
        </ul>
      </section>
    </div>
  );
}
