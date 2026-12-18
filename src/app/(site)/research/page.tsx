import { clampDescription } from "@/lib/meta-description";
import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, ogImage } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { getCorrelationStudy } from "@/lib/research/crypto-correlation";
import { getDrawdownStudy } from "@/lib/research/crypto-drawdowns";
import { getUnlockStudy } from "@/lib/research/token-unlocks";
import { getSeasonalityStudy } from "@/lib/research/crypto-seasonality";

const TITLE = "Crypto Research & Data Studies";
const DESCRIPTION =
  "Original crypto market research computed from real daily price data — correlation, diversification, volatility and drawdown studies you can cite. Free and updated as new data arrives.";

export const metadata: Metadata = {
  title: TITLE,
  description: clampDescription(DESCRIPTION),
  keywords: ["crypto research", "crypto data study", "crypto market data", "crypto correlation research"],
  alternates: { canonical: absoluteUrl("/research") },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/research"),
    images: [ogImage("research", "Crypto research & data studies")],
  },
};

export default function Page() {
  const study = getCorrelationStudy();
  const drawdowns = getDrawdownStudy();
  const unlocks = getUnlockStudy();
  const seasonality = getSeasonalityStudy();
  const avgDepth = drawdowns ? Math.round(drawdowns.avgWorstDepth) : 80;

  const studies = [
    {
      href: "/research/crypto-correlation",
      title: "How correlated is the crypto market?",
      blurb: study
        ? `The ${study.assetCount} largest cryptocurrencies moved together at an average correlation of ${study.rho.toFixed(2)} over the last year. What that means for diversification.`
        : "How closely the largest cryptocurrencies actually move together, from real daily closes.",
      stat: study ? study.rho.toFixed(2) : "0.80",
      statLabel: "avg correlation",
      updated: study?.through,
    },
    {
      href: "/research/crypto-drawdowns",
      title: "How deep do crypto crashes go?",
      blurb: drawdowns
        ? `The ${drawdowns.count} largest cryptocurrencies have fallen an average of ${avgDepth}% from their peak, and spent ~${Math.round(drawdowns.avgUnderwater)}% of their life underwater. How deep, and how long recovery takes.`
        : "How far the largest cryptocurrencies fall from their peaks, and how long recovery takes.",
      stat: `−${avgDepth}%`,
      statLabel: "avg worst drawdown",
      updated: drawdowns?.through,
    },
    {
      href: "/research/token-unlocks",
      title: "The biggest token unlocks of the next 12 months",
      blurb: unlocks
        ? `${unlocks.over10} tokens release more than 10% of their circulating supply in a single cliff over the next year. Ranked by share of float — the number that actually predicts impact — not dollars.`
        : "Upcoming token unlocks ranked by share of circulating supply, not dollars.",
      stat: unlocks ? String(unlocks.over10) : "—",
      statLabel: "unlocks >10% of supply",
      updated: unlocks?.asOf,
    },
    {
      href: "/research/crypto-seasonality",
      title: "Crypto seasonality: the best and worst months",
      blurb: seasonality
        ? `Bitcoin's strongest month over ${seasonality.years} years is ${seasonality.bitcoin.best.name}; its weakest is ${seasonality.bitcoin.worst.name}. Is September really bad and Q4 really good? The monthly numbers, measured.`
        : "Average crypto return by calendar month, for Bitcoin and the largest coins.",
      stat: seasonality ? seasonality.bitcoin.best.short : "—",
      statLabel: "BTC's best month",
      updated: seasonality?.through,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Research", path: "/research" }]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: TITLE,
            url: absoluteUrl("/research"),
            description: DESCRIPTION,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: studies.length,
              itemListElement: studies.map((s, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: s.title,
                url: absoluteUrl(s.href),
              })),
            },
          },
        ]}
      />

      <header>
        <div className="eyebrow">Research</div>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Crypto research &amp; data studies
        </h1>
        <p className="muted mt-4 max-w-2xl text-lg leading-relaxed">
          We ship a lot of calculators, and they run on real market data. These studies turn that same
          data into findings worth citing — measured, dated, and free to quote with a link back.
        </p>
      </header>

      <div className="mt-10 space-y-4">
        {studies.map((s) => (
          <Link key={s.href} href={s.href} className="card card-hover flex flex-wrap items-center gap-6 p-6">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">{s.title}</h2>
              <p className="muted mt-1.5 leading-relaxed">{s.blurb}</p>
              {s.updated && (
                <p className="muted mt-2 text-xs">
                  Updated <time dateTime={s.updated}>{s.updated}</time>
                </p>
              )}
            </div>
            <div className="text-right">
              <div className="text-3xl font-extrabold tracking-tight text-brand-ink">{s.stat}</div>
              <div className="muted text-xs uppercase tracking-wide">{s.statLabel}</div>
            </div>
          </Link>
        ))}
      </div>

      <p className="muted mt-10 text-sm">
        Working on a story and need a specific cut of the data? The{" "}
        <Link href="/portfolio/correlation" className="font-semibold text-brand-ink hover:underline">
          correlation tool
        </Link>{" "}
        and{" "}
        <Link href="/prices" className="font-semibold text-brand-ink hover:underline">
          live market table
        </Link>{" "}
        are open to everyone, and more studies are on the way.
      </p>
    </div>
  );
}
