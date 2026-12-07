import { clampDescription } from "@/lib/meta-description";
import type { Metadata } from "next";
import { site, absoluteUrl } from "./site";
import type { ToolConfig } from "./tools/types";
import { type Category } from "./categories";

/**
 * Share cards. The PNGs are rendered after `next build` by scripts/generate-og.mjs
 * straight into `out/og/` — see that file for why they are not a Next
 * opengraph-image route. Any page whose metadata sets `openGraph` must repeat
 * the images field, because Next replaces the whole object rather than merging.
 */
export const OG_DEFAULT = {
  url: absoluteUrl("/og/default.png"),
  width: 1200,
  height: 630,
  alt: `${site.name} — free crypto calculators and tools`,
};

/** Share card for a generated per-page PNG, e.g. ogImage("tools/dca-calculator"). */
export function ogImage(path: string, alt: string) {
  return { url: absoluteUrl(`/og/${path}.png`), width: 1200, height: 630, alt };
}

/** Base metadata applied at the root layout; pages override pieces of it. */
export function buildBaseMetadata(): Metadata {
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name} — ${site.tagline}`,
      // No " | TheCryptoTools" suffix: it added 17 chars to every page title and
      // pushed ~155 of them past the ~60-char limit (Bing "Title too long").
      // The brand still shows as the domain in the SERP; the title keeps the query.
      template: `%s`,
    },
    description: site.description,
    keywords: [...site.keywords],
    applicationName: site.name,
    authors: [{ name: site.organization.name }],
    creator: site.organization.name,
    publisher: site.organization.name,
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
      shortcut: [{ url: "/favicon.ico" }],
    },
    category: "finance",
    alternates: { canonical: site.url },
    formatDetection: { telephone: false, email: false, address: false },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: site.url,
      title: `${site.name} — ${site.tagline}`,
      description: site.description,
      images: [OG_DEFAULT],
    },
    twitter: {
      // No `site`/`creator`: there is no X account, and pointing the card at a
      // handle we do not own would credit someone else on every share.
      //
      // Deliberately ONLY `card` here — no title/description/images. Next
      // replaces the whole `twitter` object rather than merging it, so anything
      // set at the base is inherited by every page that overrides only
      // `openGraph` (which is nearly all of them), pinning the card to the
      // generic homepage title even on a specific guide. With title/description/
      // image all absent, X falls back to the og:* equivalents — which ARE set
      // per page — so every page gets its own card for free. Pages that need a
      // distinct Twitter card still set the whole `twitter` object themselves.
      card: "summary_large_image",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

/** Per-tool metadata: unique title, description, canonical, OG + Twitter. */
export function buildToolMetadata(tool: ToolConfig): Metadata {
  const url = absoluteUrl(`/tools/${tool.slug}`);
  const title = tool.seo.title ?? tool.title;
  // Bing flags very short meta descriptions. Pad the short ones with a true,
  // useful tail rather than shipping a 90-character snippet.
  const rawDescription = tool.seo.description || tool.description;
  const description = clampDescription(
    rawDescription.length >= 120
      ? rawDescription
      : `${rawDescription.replace(/\s+$/, "")} Free, no sign-up — it runs entirely in your browser.`,
  );
  return {
    title,
    description,
    keywords: tool.seo.keywords,
    // Off-topic utilities are crawlable but kept out of the index so they do not
    // drag the site's content-quality signal; links out of them are still followed.
    robots: tool.noindex ? { index: false, follow: true } : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${title} | ${site.name}`,
      description,
      images: [ogImage(`tools/${tool.slug}`, title)],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage(`tools/${tool.slug}`, title).url],
    },
  };
}

export function buildCategoryMetadata(category: Category): Metadata {
  const url = absoluteUrl(`/category/${category.id}`);
  return {
    title: category.title,
    description: category.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${category.title} | ${site.name}`,
      description: category.description,
      images: [ogImage(`category/${category.id}`, category.title)],
    },
  };
}

// --- JSON-LD builders -------------------------------------------------------

/**
 * schema.org markup for a tool page. We emit a `WebApplication` (the tool
 * itself) plus a `FAQPage` when the tool has FAQ entries. Both help rich
 * results in Google Search.
 */
export function toolJsonLd(tool: ToolConfig): Record<string, unknown>[] {
  const url = absoluteUrl(`/tools/${tool.slug}`);
  const blocks: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: tool.title,
      url,
      description: tool.seo.description || tool.description,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      isAccessibleForFree: true,
      publisher: {
        "@type": "Organization",
        name: site.organization.name,
        url: site.url,
      },
    },
  ];

  if (tool.faq.length > 0) {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tool.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  return blocks;
}

/**
 * BreadcrumbList for any page that shows a breadcrumb trail.
 *
 * Tool and category pages built their own inline; everything else — all 54
 * guides, the hubs, the static pages — had a visible trail in the HTML and
 * nothing machine-readable behind it, so Google rendered the bare URL in the
 * result instead of a path. Pass the trail WITHOUT Home (added here) and
 * without the current page's own item URL if it is the last crumb.
 *
 * @param trail e.g. [{ name: "Guides", path: "/guides" }, { name: guide.title, path: `/guides/${slug}` }]
 */
/**
 * Dataset schema for our data pages (indices, indicators, studies). These pages
 * publish numeric series derived from our own data, so Dataset is the correct
 * type — it makes them eligible for Google Dataset Search and, increasingly,
 * easier for AI answer engines to cite. Mirrors the research studies.
 */
export function datasetJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  variableMeasured: string;
  temporalCoverage?: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    creator: { "@type": "Organization", name: site.organization.name, url: site.url },
    license: "https://creativecommons.org/licenses/by/4.0/",
    isAccessibleForFree: true,
    variableMeasured: opts.variableMeasured,
    ...(opts.temporalCoverage ? { temporalCoverage: opts.temporalCoverage } : {}),
  };
}

export function breadcrumbJsonLd(
  trail: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      ...trail.map((c, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: c.name,
        item: absoluteUrl(c.path),
      })),
    ],
  };
}

/** Stable @id for the one Organization node, so other nodes can reference it. */
export const ORGANIZATION_ID = `${site.url}/#organization`;

/**
 * The single site-wide Organization node, emitted once in the root layout.
 * Carries the logo and `sameAs` that the nested publisher references lacked, so
 * Google can tie the brand together for a knowledge panel. Everything else that
 * needs a publisher can point at ORGANIZATION_ID instead of repeating this.
 */
export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: site.organization.name,
    url: site.url,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(site.organization.logo),
    },
    sameAs: [...site.organization.sameAs],
    // Who built it — name and site only (no address or phone), so search engines
    // and AI answers can credit the right person.
    founder: { "@type": "Person", name: "Igor Zagorodnyi", url: "https://izagorodnyi.dev" },
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
    publisher: { "@id": ORGANIZATION_ID },
    potentialAction: {
      "@type": "SearchAction",
      // Trailing slash: next.config sets trailingSlash:true, so /tools 301s to
      // /tools/ — targeting the un-slashed form would bounce the searchbox
      // through a redirect. ToolsExplorer reads this `q` on mount.
      target: `${site.url}/tools/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/** ItemList of tools + breadcrumbs for a category landing page. */
export function categoryJsonLd(
  category: Category,
  tools: ToolConfig[],
): Record<string, unknown>[] {
  const url = absoluteUrl(`/category/${category.id}`);
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: category.title,
      url,
      description: category.description,
      isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: tools.length,
        itemListElement: tools.map((t, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: t.title,
          url: absoluteUrl(`/tools/${t.slug}`),
        })),
      },
    },
  ];
}

/** CollectionPage + ItemList for the homepage / all-tools index. */
export function collectionJsonLd(tools: ToolConfig[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${site.name} — all crypto tools`,
    url: site.url,
    description: site.description,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: tools.length,
      itemListElement: tools.slice(0, 30).map((t, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: t.title,
        url: absoluteUrl(`/tools/${t.slug}`),
      })),
    },
  };
}
