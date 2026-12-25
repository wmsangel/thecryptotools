import { clampDescription } from "@/lib/meta-description";
import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { ogImage, breadcrumbJsonLd, datasetJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { getStrategyGroups } from "@/lib/dca/build-snapshot";
import { StrategyClient } from "./StrategyClient";

export const dynamicParams = false;

export function generateStaticParams() {
  return getStrategyGroups().map((g) => ({ strategy: g.slug }));
}

function find(slug: string) {
  return getStrategyGroups().find((g) => g.slug === slug) ?? null;
}

export function generateMetadata({ params }: { params: { strategy: string } }): Metadata {
  const g = find(params.strategy);
  const name = g?.name ?? "DCA strategy";
  const coins = g?.coins ?? 0;
  // Strategy families share a name and a coin count, so the title carries the parameters
  // that actually differ. Configs identical even in those get a "variant" letter.
  const rep = g?.variants[0];
  const knobs = rep ? `TP ${Number((rep.take_profit_pct ?? 0).toFixed(2))}%, ${rep.safety_orders ?? 0} SO` : "";
  const twins = g
    ? getStrategyGroups()
        .filter((x) => x.name === g.name && x.subtitle === g.subtitle)
        .map((x) => x.slug)
        .sort()
    : [];
  const variant = g && twins.length > 1 ? ` (variant ${String.fromCharCode(65 + twins.indexOf(g.slug))})` : "";
  const grid = g && /even-step/.test(g.subtitle) ? ", even grid" : "";
  const title = g ? `${name}: ${knobs}${grid}${variant} — live results` : "DCA strategy — live results";
  const description = g
    ? clampDescription(`${name}${variant}: ${g.subtitle}. Live results across ${coins} ${coins === 1 ? "coin" : "coins"}: ROI, drawdown and closed deals. Not financial advice.`)
    : "Live DCA strategy — real-market test results.";
  return {
    title,
    description,
    // I1 (25.12.2026): zero impressions in Google and Bing over 90 days on ~37 live-strategy pages;
    // the hub /dca stays indexed, these leave the index and the sitemap.
    robots: { index: false, follow: true },
    alternates: { canonical: absoluteUrl(`/dca/${params.strategy}`) },
    openGraph: { title, description, url: absoluteUrl(`/dca/${params.strategy}`), images: [ogImage(`dca/${params.strategy}`, name)] },
  };
}

export default function StrategyPage({ params }: { params: { strategy: string } }) {
  const g = find(params.strategy);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: "DCA strategy lab", path: "/dca" },
        { name: g?.name ?? "Strategy", path: `/dca/${params.strategy}` },
      ])} />
      {g && (
        <JsonLd data={datasetJsonLd({
          name: `${g.name} — live DCA strategy results`,
          description: `Live real-market results for the ${g.name} DCA-grid strategy across ${g.coins} coins: ROI, realized and unrealized P&L, win rate, drawdown and closed-deal history, updated continuously.`,
          path: `/dca/${params.strategy}`,
          variableMeasured: "ROI, realized P&L, unrealized P&L, win rate, drawdown, deals",
        })} />
      )}
      <div className="mx-auto max-w-5xl px-4 py-10">
        <StrategyClient slug={params.strategy} initial={g} />
      </div>
    </>
  );
}
