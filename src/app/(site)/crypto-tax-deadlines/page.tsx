import type { Metadata } from "next";
import Link from "next/link";
import { site, absoluteUrl } from "@/lib/site";
import { ogImage, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { FaqSection } from "@/components/FaqSection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AdSlot } from "@/components/ads/AdSlot";
import { longDate } from "@/lib/events/format";
import { taxDeadlines, DEADLINES_CHECKED } from "@/lib/tax-calculator/deadlines";

const path = "/crypto-tax-deadlines";
const title = "Crypto Tax Deadlines 2027 by Country";
const description =
  "When crypto tax returns are due in 2027 in the US, UK, Canada, Australia, Ireland, Spain, Portugal, New Zealand, India and South Africa, each with its official source.";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["crypto tax deadline 2027", "when are crypto taxes due", "crypto tax return due date by country"],
  alternates: { canonical: absoluteUrl(path) },
  openGraph: { type: "website", url: absoluteUrl(path), title: `${title} | ${site.name}`, description, images: [ogImage("tax-report", title)] },
};

const FAQ = [
  { q: "When are crypto taxes due in 2027?", a: "There is no separate crypto deadline: gains go on your ordinary income tax or capital gains return. The next dates are 31 January 2027 in the UK, 15 April in the US, 30 April in Canada, 30 June in Spain and Portugal, 7 July in New Zealand, 31 July in India and 1 November in Australia for self-lodgers." },
  { q: "When is the US crypto tax deadline for 2026 gains?", a: "15 April 2027 for calendar-year filers. An extension moves the filing date, not the date the tax must be paid." },
  { q: "When is the UK deadline for crypto gains from 2025/26?", a: "31 January 2027 for the online Self Assessment return and the payment, covering 6 April 2025 to 5 April 2026." },
  { q: "Why are Germany and Poland not in the table?", a: "We list a country only after re-reading its official source for this page. Those two have not been re-verified yet, so they are left out instead of guessed." },
  { q: "Is this tax advice?", a: "No. These are general dates for individuals, not tax advice. Extensions, tax agents, business income and special circumstances can change your date, so confirm it at the source." },
];

export default function CryptoTaxDeadlinesPage() {
  return (
    <div className="mx-auto max-w-content px-4 py-10">
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Crypto tax deadlines", path }]),
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
        ]}
      />
      <Breadcrumbs trail={[{ name: "Crypto tax deadlines", path }]} />

      <header className="max-w-3xl">
        <h1 className="mt-2 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title}</h1>
        <p className="muted mt-3 text-sm">Updated {longDate(DEADLINES_CHECKED)} · estimate for general information, not tax advice</p>
        <p className="mt-4 text-lg leading-relaxed">
          Crypto has no deadline of its own: gains are declared on your normal return. The nearest dates are 22 January 2027 in
          South Africa (provisional taxpayers), 31 January 2027 in the UK and 15 April 2027 in the United States. The table lists
          the next date for ten countries, the tax year it covers and the official source it comes from.
        </p>
      </header>

      <div className="mt-8 rounded-2xl border border-[var(--border)]">
        <table className="block w-full text-left text-sm md:table">
          <thead className="hidden bg-[var(--bg-subtle)] md:table-header-group">
            <tr>
              <th className="px-4 py-3">Deadline</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">What is due</th>
              <th className="px-4 py-3">Tax year</th>
              <th className="px-4 py-3">Source</th>
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {taxDeadlines.map((d) => (
              <tr key={`${d.slug}-${d.date}`} className="block border-t border-[var(--border)] py-2 align-top first:border-t-0 md:table-row md:py-0 md:first:border-t">
                <td className="block px-4 py-1 text-base font-semibold md:table-cell md:whitespace-nowrap md:py-3 md:text-sm">
                  {longDate(d.date)}
                  <span className="muted block text-xs font-normal">{d.basis === "published" ? "date published" : "from the standing rule"}</span>
                </td>
                <td className="block px-4 py-1 md:table-cell md:whitespace-nowrap md:py-3">
                  <Link href={`/crypto-tax-calculator/${d.slug}`} className="underline">{d.flag} {d.country}</Link>
                </td>
                <td className="block px-4 py-1 md:table-cell md:py-3">
                  {d.what}
                  <span className="muted block text-xs leading-relaxed">{d.note}</span>
                </td>
                <td className="block px-4 py-1 md:table-cell md:py-3">{d.taxYear}</td>
                <td className="block px-4 py-1 md:table-cell md:py-3">
                  <a href={d.source.url} target="_blank" rel="noopener noreferrer" className="underline">{d.source.label}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted mt-3 max-w-3xl text-xs leading-relaxed">
        All sources read on {longDate(DEADLINES_CHECKED)}. &ldquo;Date published&rdquo; means the authority prints that exact date;
        &ldquo;from the standing rule&rdquo; means we applied its yearly rule to 2027, so check for changes before you file.
      </p>

      <AdSlot slot="tax-hub" className="mt-10" />

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">Before the deadline</h2>
        <ol className="muted mt-4 list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Download the full transaction history from every exchange and wallet you used in the tax year.</li>
          <li>
            Work out gains with your country&rsquo;s rules: the{" "}
            <Link href="/crypto-tax-report" className="underline">CSV tax report</Link> runs in your browser, or estimate one sale with the{" "}
            <Link href="/crypto-tax-calculator" className="underline">calculator for your country</Link>.
          </li>
          <li>
            Still inside the tax year? See what realising a loss would change with{" "}
            <Link href="/tax-loss-harvesting" className="underline">tax-loss harvesting</Link>.
          </li>
        </ol>
        <p className="muted mt-4 leading-relaxed">
          Halvings, tax year ends and regulation dates are on the <Link href="/calendar" className="underline">crypto calendar</Link>.
        </p>
      </section>

      <div className="max-w-3xl">
        <FaqSection faq={FAQ} />
      </div>
    </div>
  );
}
