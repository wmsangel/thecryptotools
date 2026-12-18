import { clampDescription } from "@/lib/meta-description";
import type { Metadata } from "next";
import Link from "next/link";
import { site, absoluteUrl } from "@/lib/site";
import { ogImage, breadcrumbJsonLd } from "@/lib/seo";
import { PricesTable } from "@/components/PricesTable";
import { AdSlot } from "@/components/ads/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { FaqSection } from "@/components/FaqSection";

const TITLE = "Top 100 Crypto by Market Cap — Live Prices (CoinGecko Data)";
const DESC =
  "The top 100 cryptocurrencies ranked by market cap — live prices from CoinGecko data with 24h and 7d change, volume and a sortable, searchable table that updates automatically.";

export const metadata: Metadata = {
  title: TITLE,
  description: clampDescription(DESC),
  keywords: [
    "top 100 crypto",
    "top 100 cryptocurrencies by market cap",
    "top 100 coins",
    "coingecko top 100",
    "live crypto prices",
    "cryptocurrency prices",
    "crypto market cap",
    "krypto top 100",
  ],
  alternates: { canonical: absoluteUrl("/prices") },
  openGraph: {
    title: "Top 100 Crypto by Market Cap — Live Prices",
    description:
      "Live top-100 crypto ranking by market cap with 24h/7d change and volume. Search and sort in real time.",
    url: absoluteUrl("/prices"),
    images: [ogImage("prices", "Live crypto prices")],
  },
};

const FAQ = [
  {
    q: "What are the top 100 cryptocurrencies?",
    a: "The 100 coins with the largest market capitalisation — price multiplied by circulating supply. The table above ranks them live, from Bitcoin at the top down to #100, and lets you re-sort by price, 24h change, 7d change, market cap or volume.",
  },
  {
    q: "Where does the data come from?",
    a: "Prices, market caps, volumes and changes come from CoinGecko's public market data and are fetched in your browser every time the page loads and then refreshed automatically. We do not store or alter the figures, so they match what CoinGecko shows for the same coins.",
  },
  {
    q: "How is the top-100 ranking decided?",
    a: "By market capitalisation: current price × circulating supply. A coin with a small price but a very large supply can outrank an expensive coin with few units in circulation, which is why price alone is a poor way to compare coins. Fully diluted valuation (FDV) uses the maximum supply instead and is a different measure.",
  },
  {
    q: "How often do the prices update?",
    a: "The table refreshes automatically while the page is open. Public market data is itself cached for short intervals, so figures can lag an exchange's order book by a minute or more — treat them as a reference, not as an execution price.",
  },
  {
    q: "Why does the ranking change?",
    a: "Market cap moves with price and with supply changes — token unlocks, burns and new issuance. A coin climbs the list when its price rises faster than its neighbours', or when new supply comes into circulation. Stablecoins hold steady positions because their price barely moves.",
  },
  {
    q: "Is this financial advice?",
    a: "No. Rankings and prices are information only. A high market-cap rank is not a recommendation, and past performance does not predict future returns. Crypto assets are volatile and you can lose money.",
  },
];

export default function PricesPage() {
  const jsonLd = [
    breadcrumbJsonLd([{ name: "Live prices", path: "/prices" }]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="mx-auto max-w-content px-4 py-10">
      <JsonLd data={jsonLd} />
      <header className="mb-6">
        <div className="eyebrow">Live market</div>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Top 100 crypto <span className="text-gradient">by market cap</span>
        </h1>
        <p className="muted mt-3 max-w-2xl text-lg">
          The top 100 cryptocurrencies ranked by market cap, with live prices, 24h and 7d change
          and volume. Search, sort, and watch it update automatically — powered by CoinGecko data.
        </p>
      </header>

      <PricesTable />

      <p className="muted mt-4 text-xs">
        Data from CoinGecko, refreshed in your browser. For information only — not
        financial advice. {site.name} doesn&apos;t guarantee accuracy or timeliness.
      </p>

      <AdSlot slot="prices-footer" className="mt-10" />

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">How to read the top-100 list</h2>
        <p className="muted mt-4 leading-relaxed">
          Coins are ranked by <Link href="/glossary/market-cap" className="underline hover:text-brand-ink">market cap</Link>{" "}
          — the current price times the{" "}
          <Link href="/glossary/circulating-supply" className="underline hover:text-brand-ink">circulating supply</Link>.
          That is why a coin trading at a fraction of a cent can sit far above one priced in the
          thousands: what counts is the total value of the coins in circulation, not the price of
          one. Use it to see which assets the market values most, but not to judge which is
          &ldquo;cheap&rdquo;.
        </p>
        <p className="muted mt-4 leading-relaxed">
          Three columns do most of the work. <strong>24h and 7d change</strong> show momentum over
          a day and a week — a coin up 40% in a day is a very different story from one up 40% over
          a month. <strong>Volume</strong> is how much traded in the last 24 hours; a high market
          cap with thin volume means the price can move on small orders. And the{" "}
          <strong>rank</strong> itself shifts as supply changes through unlocks and issuance — see
          the{" "}
          <Link href="/unlocks" className="underline hover:text-brand-ink">token unlock calendar</Link>{" "}
          for the dilution that is already scheduled.
        </p>
      </section>

      <div className="max-w-3xl">
        <FaqSection faq={FAQ} />
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold tracking-tight">Next steps</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/tools/market-cap-calculator" className="card card-hover p-4">
            <div className="font-semibold">Market cap calculator</div>
            <p className="muted mt-1 text-xs leading-relaxed">What a coin would cost at a target market cap.</p>
          </Link>
          <Link href="/coins" className="card card-hover p-4">
            <div className="font-semibold">Calculators by coin</div>
            <p className="muted mt-1 text-xs leading-relaxed">Profit, DCA and staking preloaded with each coin&apos;s live price.</p>
          </Link>
          <Link href="/fear-and-greed-index" className="card card-hover p-4">
            <div className="font-semibold">Fear &amp; Greed index</div>
            <p className="muted mt-1 text-xs leading-relaxed">The market&apos;s mood next to the prices.</p>
          </Link>
          <Link href="/tools/crypto-price-converter" className="card card-hover p-4">
            <div className="font-semibold">Crypto price converter</div>
            <p className="muted mt-1 text-xs leading-relaxed">Convert between coins and fiat at live prices.</p>
          </Link>
          <Link href="/portfolio" className="card card-hover p-4">
            <div className="font-semibold">Portfolio analyzer</div>
            <p className="muted mt-1 text-xs leading-relaxed">How your own mix of these coins has behaved.</p>
          </Link>
          <Link href="/crypto-calculator" className="card card-hover p-4">
            <div className="font-semibold">All crypto calculators</div>
            <p className="muted mt-1 text-xs leading-relaxed">Profit, interest, DCA and position size in one place.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
