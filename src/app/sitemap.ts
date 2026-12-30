import { DEADLINES_CHECKED } from "@/lib/tax-calculator/deadlines";
import { CHECKED_ON as MACRO_CHECKED_ON } from "@/lib/macro/releases";
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { getActiveCategories, tools, getTool } from "@/lib/tools/registry";
import { guides } from "@/lib/guides/registry";
import { glossaryTerms } from "@/lib/glossary/terms";
import { staticPages } from "@/lib/pages/registry";
import { sortedCoins } from "@/lib/coins/registry";
import { allCoinToolPages } from "@/lib/coins/pairs";
import { coinToolNoindex } from "@/lib/coins/indexing";
import { historyThrough } from "@/lib/backtest/history-index";
import { CHECKED_ON } from "@/lib/compare/data";
import { pairSlug, validPairs } from "@/lib/compare/pairs";
import { unlocksAsOf } from "@/lib/unlocks/meta";
import { halvingsComputedAt } from "@/lib/events/halvings";
import { countryCalculators } from "@/lib/tax-calculator/countries";
import { HE, RU } from "@/lib/intl/bitcoin-calculator";

/**
 * ============================================================================
 * Auto-generated sitemap.
 * ============================================================================
 * Covers home, /tools, every category, tool, guide, coin, coin×tool page and
 * the indexable static pages. Scales as content is added — no manual edits.
 *
 * `lastModified` is the one field here Google actually reads, and it used to
 * be `new Date()` for almost every URL. That meant every rebuild told Google
 * all ~290 pages had just changed, including 67 calculators whose formulas had
 * not been touched in weeks. A lastmod that is obviously the build clock is
 * worse than none: Google learns to discount the signal for the whole site.
 *
 * So each URL now derives its date from the content it renders, and any page
 * we cannot honestly date OMITS lastModified entirely rather than asserting
 * today. `lastmod` is optional in the protocol; a missing one costs nothing,
 * while a wrong one costs trust in every other one.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const coins = sortedCoins();

  /** Newest of a set of ISO dates, ignoring the ones that aren't set. */
  const latest = (dates: (string | undefined)[]): Date | undefined => {
    const known = dates.filter((d): d is string => !!d).sort();
    return known.length ? new Date(known[known.length - 1]) : undefined;
  };

  const toolDate = (slug: string) => getTool(slug)?.updatedAt;
  const coinDate = (slug: string) => coins.find((c) => c.slug === slug)?.supplyAsOf;

  const newestTool = latest(tools.map((t) => t.updatedAt));
  const newestGuide = latest(guides.map((g) => g.reviewedAt ?? g.updatedAt));
  const newestCoin = latest(coins.map((c) => c.supplyAsOf));

  // An index page is exactly as fresh as the newest thing it lists.
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: latest([
        newestTool?.toISOString(),
        newestGuide?.toISOString(),
        newestCoin?.toISOString(),
      ]),
      changeFrequency: "daily",
      priority: 1,
    },
    { url: absoluteUrl("/tools"), lastModified: newestTool, changeFrequency: "daily", priority: 0.9 },
    // Calculator hub — a head-term landing that lists existing calculators, so
    // it is as fresh as the newest tool it points to (same reasoning as /tools).
    { url: absoluteUrl("/crypto-calculator"), lastModified: newestTool, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/guides"), lastModified: newestGuide, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/coins"), lastModified: newestCoin, changeFrequency: "weekly", priority: 0.8 },
    // Dated by the price history it replays, not by the build — the page's
    // content genuinely changes only when `npm run history` is re-run.
    {
      url: absoluteUrl("/investment-calculator"),
      lastModified: historyThrough ? new Date(historyThrough) : undefined,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Same reasoning as the investment calculator: these two are computed from
    // the price snapshot, so they change when `npm run history` runs and not
    // when the site is rebuilt.
    {
      url: absoluteUrl("/portfolio"),
      lastModified: historyThrough ? new Date(historyThrough) : undefined,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/portfolio/correlation"),
      lastModified: historyThrough ? new Date(historyThrough) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // The embed builder. The widgets themselves (/embed/<tool>/) are absent on
    // purpose — they are noindex duplicates of the tool pages, and listing them
    // would ask Google to crawl 67 pages we have told it to ignore.
    { url: absoluteUrl("/widgets"), lastModified: newestTool, changeFrequency: "monthly", priority: 0.6 },
    // Dated by when the platform facts were last checked, not by the build.
    { url: absoluteUrl("/compare"), lastModified: new Date(CHECKED_ON), changeFrequency: "monthly", priority: 0.8 },
    // Dated by the snapshot, not the build — the schedule only moves when
    // `npm run unlocks` is re-run.
    { url: absoluteUrl("/unlocks"), lastModified: new Date(unlocksAsOf), changeFrequency: "weekly", priority: 0.8 },
    // The dates themselves are rules (annual deadlines) or law, so the only
    // thing that actually moves is the halving estimate — date the page from
    // when those block heights were read, not from the build.
    {
      url: absoluteUrl("/calendar"),
      lastModified: latest([halvingsComputedAt, newestGuide?.toISOString()]),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Dated by when the publishers' schedules were last checked.
    {
      url: absoluteUrl("/economic-calendar"),
      lastModified: new Date(MACRO_CHECKED_ON),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/crypto-trading-simulator"),
      lastModified: new Date("2026-12-17"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // Live market map; data is fetched in the visitor's browser.
    {
      url: absoluteUrl("/crypto-heatmap"),
      lastModified: new Date("2026-12-18"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // Live on-chain lookup in the visitor's browser; the page itself is static.
    {
      url: absoluteUrl("/bitcoin-address-balance-checker"),
      lastModified: new Date("2026-12-16"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // Dated from the block heights it was computed from, like /calendar.
    {
      url: absoluteUrl("/crypto-halving-countdown"),
      lastModified: new Date(halvingsComputedAt),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // No content date exists for these four. /prices and the ticker are live
    // data fetched in the browser — the HTML itself does not change — so even
    // "today" would be a claim about the wrong thing.
    { url: absoluteUrl("/exchanges"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/prices"), changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/crypto-tax-report"), changeFrequency: "weekly", priority: 0.9 },
    // Per-country tax calculator cluster. No honest single date for these, so
    // lastModified is omitted (see the note above) rather than asserting today.
    { url: absoluteUrl("/imprint"), lastModified: new Date("2026-12-29"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/crypto-stories"), lastModified: new Date("2026-12-29"), changeFrequency: "daily", priority: 0.7 },
    { url: absoluteUrl("/crypto-tax-deadlines"), lastModified: new Date(DEADLINES_CHECKED), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/crypto-tax-calculator"), changeFrequency: "monthly", priority: 0.8 },
    ...countryCalculators.map((c) => ({
      url: absoluteUrl(`/crypto-tax-calculator/${c.meta.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // Same reasoning as the tax report: the page is a client-side calculator
    // over the visitor's own file, so its HTML has no content date to claim.
    { url: absoluteUrl("/tax-loss-harvesting"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/cost-basis-method-calculator"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/fear-and-greed-index"), changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/glossary"), lastModified: newestGuide, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/bitcoin-rainbow-chart"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/pi-cycle-top-indicator"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/bitcoin-stock-to-flow"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/grid-trading-backtest"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/ethereum-staking-comparison"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/research"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/research/crypto-correlation"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/research/crypto-drawdowns"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/research/token-unlocks"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/research/crypto-seasonality"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/donate"), changeFrequency: "monthly", priority: 0.4 },
  ];

  const coinRoutes: MetadataRoute.Sitemap = coins.map((c) => ({
    url: absoluteUrl(`/coins/${c.slug}`),
    lastModified: c.supplyAsOf ? new Date(c.supplyAsOf) : undefined,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // A coin×tool page moves when either half of it moves.
  const coinToolRoutes: MetadataRoute.Sitemap = allCoinToolPages()
    .filter(({ coin }) => !coinToolNoindex(coin.slug)) // keep noindexed pages out of the sitemap
    .map(({ coin, spec }) => ({
    url: absoluteUrl(`/coins/${coin.slug}/${spec.slug}`),
    // Include historyThrough: each coin×tool page renders a CoinToolInsight block
    // derived from that price history, so its content genuinely moves with it —
    // and the tool's own updatedAt was stale (stuck at 2026-07-31), starving the
    // re-crawl signal Google needs to re-evaluate the trailing-slash canonical.
    lastModified: latest([coinDate(coin.slug), toolDate(spec.toolSlug), historyThrough]),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // /investment-calculator/<coin> pages are noindex since 2026-12-25 (I1: no impressions), so they
  // are not listed; the hub /investment-calculator stays in staticRoutes.
  const backtestRoutes: MetadataRoute.Sitemap = [];

  const compareRoutes: MetadataRoute.Sitemap = validPairs().map((pair) => ({
    url: absoluteUrl(`/compare/${pairSlug(pair)}`),
    lastModified: new Date(CHECKED_ON),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // Localised landings around the Bitcoin calculator (he, ru). No lastModified:
  // the pages hold no dated data of their own.
  const intlRoutes: MetadataRoute.Sitemap = [HE, RU].map((l) => ({
    url: absoluteUrl(l.path),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  const pageRoutes: MetadataRoute.Sitemap = staticPages
    .filter((p) => !p.noindex)
    .map((p) => ({
      url: absoluteUrl(`/${p.slug}`),
      lastModified: new Date(p.updatedAt),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    }));

  const guideRoutes: MetadataRoute.Sitemap = guides.map((g) => ({
    url: absoluteUrl(`/guides/${g.slug}`),
    // Re-confirming a tax rate against HMRC makes the page newly useful even
    // when not a word of it changed, so the review date wins when it is later.
    lastModified: latest([g.updatedAt, g.reviewedAt]),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // One page per glossary term. No per-term date exists, so no lastModified —
  // the /glossary hub carries the freshness signal.
  const glossaryRoutes: MetadataRoute.Sitemap = glossaryTerms.map((t) => ({
    url: absoluteUrl(`/glossary/${t.slug}`),
    ...(t.updatedAt ? { lastModified: new Date(t.updatedAt) } : {}),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = getActiveCategories().map((c) => ({
    url: absoluteUrl(`/category/${c.id}`),
    lastModified: latest(tools.filter((t) => t.category === c.id).map((t) => t.updatedAt)),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const toolRoutes: MetadataRoute.Sitemap = tools
    .filter((t) => !t.noindex)
    .map((t) => ({
      url: absoluteUrl(`/tools/${t.slug}`),
      lastModified: t.updatedAt ? new Date(t.updatedAt) : undefined,
      changeFrequency: "weekly",
      priority: t.featured ? 0.9 : 0.8,
    }));

  // DCA strategy lab: the hub plus one page per live strategy (from the
  // build-time snapshot of the strategies feed). Volatile numbers, but each
  // page is a unique strategy with its own coins/params — worth crawling.
  const dcaRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/dca"), changeFrequency: "daily", priority: 0.8 },
    // /dca/<strategy> pages are noindex since 2026-12-25 (I1), so only the hub is listed.
  ];

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...guideRoutes,
    ...glossaryRoutes,
    ...toolRoutes,
    ...coinRoutes,
    ...coinToolRoutes,
    ...backtestRoutes,
    ...compareRoutes,
    ...pageRoutes,
    ...intlRoutes,
    ...dcaRoutes,
  ];
}
