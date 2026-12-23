import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { clampDescription } from "@/lib/meta-description";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { AdSlot } from "@/components/ads/AdSlot";
import { FaqSection } from "@/components/FaqSection";
import { CryptoHeatmap } from "@/components/heatmap/CryptoHeatmap";
import { coins } from "@/lib/coins/registry";

const TITLE = "Crypto Heatmap — Live Market Map of the Top 100 Coins";
const DESCRIPTION =
  "A live crypto heatmap: the top 50 or 100 coins as colored squares sized by market cap and colored by the 1h, 24h or 7d price change. Plus a markets tab with indices, gold, oil, the dollar and yields. Free.";
const PATH = "/crypto-heatmap";

export const metadata: Metadata = {
  title: TITLE,
  description: clampDescription(DESCRIPTION),
  keywords: ["crypto heatmap", "crypto market heatmap", "cryptocurrency heat map", "crypto market map", "crypto treemap", "coin heatmap 24h", "crypto market overview"],
  alternates: { canonical: absoluteUrl(PATH) },
  openGraph: {
    type: "website",
    title: TITLE,
    description: "Live market map: tile size is market cap, colour is the price change over 1h, 24h or 7d.",
    url: absoluteUrl(PATH),
    images: [ogImage("crypto-heatmap", "Crypto heatmap")],
  },
};

const FAQS = [
  {
    q: "What is a crypto heatmap?",
    a: "A crypto heatmap draws every coin as a rectangle. Here the area of a rectangle is the coin's market capitalisation and its colour is the price change over the period you pick: green for a rise, red for a fall, and a stronger shade for a bigger move. You see in one glance which large coins drive the market and whether the day is broadly up or down.",
  },
  {
    q: "How do I read the colours?",
    a: "Grey means almost no change. Greens and reds deepen as the move grows; the scale saturates at about 1.5% for the 1-hour view, 5% for 24 hours and 12% for 7 days, so the same shade means a larger move on a longer window. The legend under the map shows the scale, and hovering a tile shows the exact number.",
  },
  {
    q: "Where does the data come from?",
    a: "Coin prices, market caps and the 1h, 24h and 7d changes come from the CoinGecko public API, fetched through our server and cached for about three minutes, and the page re-checks every minute. If CoinGecko stops answering, the last saved data stays on the map and is labelled as such. The Markets tab uses delayed quotes from Yahoo Finance, fetched through our server and cached for five minutes. The time of the data is printed under each view. Hover a tile, or tap it on a phone, for the price, the three changes and the market cap; the smallest coins are grouped into one tile you can zoom into, and the search box highlights a coin.",
  },
  {
    q: "Why does a coin I know look so small?",
    a: "Tile size follows market capitalisation, which is price times circulating supply. A coin can have a high price and a small cap. Bitcoin and Ethereum take a large share of the map, and most coins in the top 100 are only a few pixels wide on a phone. Use Top 50 on small screens.",
  },
  {
    q: "What does the Markets tab show?",
    a: "Major stock indices (S&P 500, Nasdaq 100, Dow, DAX, FTSE, Nikkei), the VIX, gold, silver, WTI and Brent oil, the US Dollar Index, the US 10-year yield and two currency pairs, each coloured by its change against the previous close. Quotes are delayed. A tile is left out when the source returns nothing for it; we never fill the gap with an estimate.",
  },
  {
    q: "Can I click a coin?",
    a: "Yes. For the coins that have a page on this site, a click opens that coin's hub with a price converter, profit, DCA and staking calculators prefilled with the live price. Coins without a page show their numbers on hover.",
  },
  {
    q: "Is this financial advice?",
    a: "No. A heatmap shows what already happened and is not a signal to buy or sell. A red tile is not a bargain and a green one is not a reason to chase. Past price moves do not predict future returns.",
  },
];

const link = "font-semibold text-brand-ink hover:underline";

export default function Page() {
  const slugs: Record<string, string> = {};
  for (const c of coins) slugs[c.coingeckoId] = c.slug;
  return (
    <div className="mx-auto max-w-content px-4 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Crypto Heatmap",
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          url: absoluteUrl(PATH),
          description: DESCRIPTION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <Breadcrumbs trail={[{ name: "Crypto heatmap", path: PATH }]} />
      <header className="mb-6">
        <div className="eyebrow">Live market</div>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Crypto heatmap <span className="text-gradient">of the top 100 coins</span>
        </h1>
        <p className="muted mt-3 max-w-2xl text-lg leading-relaxed">
          Every coin is a square: the bigger the market cap, the bigger the square; the greener, the
          more it rose; the redder, the more it fell. Switch between 1 hour, 24 hours and 7 days, or
          open the Markets tab for indices, gold, oil, the dollar and yields.
        </p>
      </header>

      <CryptoHeatmap slugs={slugs} />

      <p className="muted mt-4 text-xs">
        Sources: coin data from the CoinGecko public API via our server (cached about three minutes; the time of the data is printed under the map);
        indices, commodities, FX and yields from Yahoo Finance delayed quotes via our server (cached five
        minutes). For information only, not financial advice.
      </p>

      <AdSlot slot="heatmap-below" className="my-10" />

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">How to use the heatmap</h2>
        <ol className="muted mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Pick a window. <strong>1h</strong> shows what is moving right now, <strong>24h</strong> is the daily mood, <strong>7d</strong> separates a real trend from one noisy day.</li>
          <li>Look at the biggest squares first. Bitcoin and Ethereum carry most of the weight, so when both are one colour the whole map usually follows.</li>
          <li>Hover a tile for the price, rank, market cap and exact change, or click it to open the coin&apos;s page with calculators filled in at the live price.</li>
          <li>Open <strong>Markets</strong> to see whether stocks, gold, oil and the dollar are moving the same way as crypto.</li>
        </ol>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">What a heatmap tells you, and what it does not</h2>
        <p className="muted mt-3 leading-relaxed">
          A heatmap is a breadth gauge. If most large squares are green the move is broad; if only one
          or two are bright and the rest are grey, one coin is carrying the day. It also shows
          dispersion: a map with deep green and deep red side by side means coins are decoupling from
          Bitcoin, which is when{" "}
          <Link href="/portfolio/correlation" className={link}>correlation</Link> is low and diversification does something.
        </p>
        <p className="muted mt-3 leading-relaxed">
          It does not tell you why prices moved or what happens next. For the why, check the{" "}
          <Link href="/economic-calendar" className={link}>economic calendar</Link> for rate decisions and inflation
          prints, the <Link href="/fear-and-greed-index" className={link}>Fear &amp; Greed index</Link> for
          sentiment and the <Link href="/unlocks" className={link}>token unlock calendar</Link> for scheduled supply. For the numbers behind a
          tile, the <Link href="/prices" className={link}>live prices table</Link> lists price, volume and 7-day change for the same coins.
        </p>
      </section>

      <div className="max-w-3xl">
        <FaqSection faq={FAQS} />
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold tracking-tight">Next steps</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/prices" className="card card-hover p-4">
            <div className="font-semibold">Live prices table</div>
            <p className="muted mt-1 text-xs leading-relaxed">The same top 100 as a sortable, searchable list.</p>
          </Link>
          <Link href="/economic-calendar" className="card card-hover p-4">
            <div className="font-semibold">Economic calendar</div>
            <p className="muted mt-1 text-xs leading-relaxed">FOMC, CPI and jobs dates in ET and UTC.</p>
          </Link>
          <Link href="/crypto-trading-simulator" className="card card-hover p-4">
            <div className="font-semibold">Trading simulator</div>
            <p className="muted mt-1 text-xs leading-relaxed">Practice on live prices with $10,000 of fake money.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
