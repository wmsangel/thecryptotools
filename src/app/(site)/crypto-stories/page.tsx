import type { Metadata } from "next";
import Link from "next/link";
import { site, absoluteUrl } from "@/lib/site";
import { ogImage, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { FaqSection } from "@/components/FaqSection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Stories } from "./Stories";

const path = "/crypto-stories";
const title = "Crypto Today in Stories";
const description =
  "Today's crypto market as swipeable cards: prices and Fear & Greed in the morning, US macro releases with times, the day's strongest and weakest large coins.";

export const metadata: Metadata = {
  title: `${title}: Prices, Macro and Movers`,
  description,
  keywords: ["crypto today", "daily crypto summary", "crypto market today", "crypto macro calendar today"],
  alternates: { canonical: absoluteUrl(path) },
  openGraph: { type: "website", url: absoluteUrl(path), title: `${title} | ${site.name}`, description, images: [ogImage("tax-report", title)] },
};

const FAQ = [
  { q: "How often do the stories update?", a: "Prices are read from your browser when you open the page. The Fear & Greed value and the macro dates are refreshed with the site, and each card prints the date it was read or checked." },
  { q: "Where do the numbers come from?", a: "Prices and 24-hour changes: CoinGecko, or Binance if CoinGecko is unavailable. Fear & Greed: alternative.me. Release dates: the publisher's own schedule, such as the Federal Reserve, BLS, BEA, ECB or Bank of Japan." },
  { q: "Can I link to one issue?", a: "Yes: add ?issue=morning, macro, evening or tools to the address." },
  { q: "Is this investment advice?", a: "No. The cards report prices and scheduled events and do not suggest buying or selling anything." },
];

export default function CryptoStoriesPage() {
  return (
    <div className="mx-auto max-w-content px-4 py-10">
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: title, path }]),
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
        ]}
      />
      <Breadcrumbs trail={[{ name: title, path }]} />
      <header className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        <p className="muted mt-3 leading-relaxed">
          Four short issues in 9:16 cards. Morning: live prices and the Fear &amp; Greed value. Macro: the next rate decisions
          and US releases with New York and UTC times. Evening: the strongest and weakest of seven large coins over 24 hours.
          Tools: what you can calculate here.
        </p>
      </header>

      <div className="mt-8">
        <Stories buildDate={new Date().toISOString().slice(0, 10)} />
      </div>

      <section className="mx-auto mt-12 max-w-2xl">
        <h2 className="text-2xl font-extrabold tracking-tight">What you get from each issue</h2>
        <p className="muted mt-3 leading-relaxed">
          The morning cards answer where the market stands: Bitcoin and Ether first, then SOL, BNB, XRP, DOGE and ADA, each
          with its 24-hour change. The macro cards show what is scheduled next, for example an FOMC decision or a CPI release,
          what the figure covers and when it comes out. The full list with previous and actual values is on the{" "}
          <Link href="/economic-calendar" className="underline">economic calendar</Link>.
        </p>
        <p className="muted mt-3 leading-relaxed">
          The evening cards rank the same seven coins by their 24-hour change. A day&rsquo;s move says nothing about the next
          one; for the wider market open the <Link href="/crypto-heatmap" className="underline">heatmap</Link> or the{" "}
          <Link href="/prices" className="underline">price table</Link>.
        </p>
      </section>

      <div className="mx-auto max-w-2xl">
        <FaqSection faq={FAQ} />
      </div>
    </div>
  );
}
