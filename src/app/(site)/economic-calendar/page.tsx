import { clampDescription } from "@/lib/meta-description";
import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, site } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { AdSlot } from "@/components/ads/AdSlot";
import { KIND_META, SOURCES, releases } from "@/lib/macro/releases";
import { longDate } from "@/lib/events/format";
import { EconomicCalendarView } from "./EconomicCalendarView";
import { WeekEvents } from "./WeekEvents";
import { MarketNow } from "./MarketNow";
import snapshot from "@/lib/macro/snapshot.json";
import type { ReleaseKind } from "@/lib/macro/releases";
import type { SnapshotValue } from "@/lib/macro/meta";

export const metadata: Metadata = {
  title: "Economic Calendar: FOMC, CPI, PCE, GDP, ECB and BoJ Dates",
  description: clampDescription(
    "Official FOMC, ECB and Bank of Japan decision dates plus US CPI, PCE, GDP, PPI and jobs report releases through 2027, in ET and UTC, with .ics download."),
  keywords: [
    "economic calendar",
    "FOMC schedule",
    "FOMC meeting dates 2027",
    "CPI release dates",
    "CPI release date 2027",
    "jobs report release date",
    "PPI release dates",
    "PCE release date",
    "GDP release date",
    "ECB meeting dates 2027",
    "Bank of Japan meeting dates 2027",
    "fed meeting dates",
    "economic calendar crypto",
  ],
  alternates: { canonical: absoluteUrl("/economic-calendar") },
  openGraph: {
    type: "website",
    title: "Economic Calendar — FOMC, CPI, PCE, GDP, ECB, BoJ",
    description: "Official macro release and rate decision dates with ET and UTC times and an .ics download.",
    url: absoluteUrl("/economic-calendar"),
    images: [ogImage("calendar", "Economic calendar")],
  },
};

const VALUES = snapshot.values as Partial<Record<ReleaseKind | "boe", SnapshotValue>>;

function CentralBanks() {
  const today = new Date().toISOString().slice(0, 10);
  const nextOf = (k: ReleaseKind) => releases.find((r) => r.kind === k && r.date >= today);
  const banks: { name: string; rate?: SnapshotValue; next?: string }[] = [
    { name: "🇺🇸 Federal Reserve (FOMC)", rate: VALUES.fomc, next: nextOf("fomc") && longDate(nextOf("fomc")!.date) },
    { name: "🇪🇺 European Central Bank", rate: VALUES.ecb, next: nextOf("ecb") && longDate(nextOf("ecb")!.date) },
    { name: "🇬🇧 Bank of England", rate: VALUES.boe },
    { name: "🇯🇵 Bank of Japan", next: nextOf("boj") && longDate(nextOf("boj")!.date) },
  ];
  return (
    <section aria-label="Central bank rates" className="mt-10">
      <h2 className="text-2xl font-extrabold tracking-tight">Central banks</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left">
              <th className="py-2 pr-3 font-semibold">Bank</th>
              <th className="py-2 pr-3 font-semibold">Current rate</th>
              <th className="py-2 font-semibold">Next decision</th>
            </tr>
          </thead>
          <tbody>
            {banks.map((b) => (
              <tr key={b.name} className="border-b border-[var(--border)] align-top">
                <td className="py-2 pr-3 font-semibold">{b.name}</td>
                <td className="py-2 pr-3">
                  {b.rate ? (
                    <>
                      <strong>{b.rate.value}</strong>{" "}
                      <span className="muted">{b.rate.unit}{b.rate.asOf ? `, ${b.rate.asOf}` : ""} · <a href={b.rate.url} target="_blank" rel="noopener noreferrer" className="underline">{b.rate.source}</a></span>
                    </>
                  ) : (
                    <span className="muted">not shown: no machine-readable official source</span>
                  )}
                </td>
                <td className="py-2">{b.next ?? <span className="muted">see the Bank of England&apos;s schedule</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted mt-2 text-xs">Rates read from the publishers on {longDate(snapshot.updated.slice(0, 10))}.</p>
    </section>
  );
}

const FAQ = [
  {
    q: "When is the next FOMC meeting?",
    a: "The Federal Reserve's published calendar has the next meeting of the table above on 26–27 January 2027, with the decision at 2:00 p.m. Eastern on 27 January. The December 2026 meeting ended on 9 December. The Fed marks each date tentative until it is confirmed at the previous meeting.",
  },
  {
    q: "What time are CPI, PPI and the jobs report released?",
    a: "All three are published by the Bureau of Labor Statistics at 8:30 a.m. Eastern. That is 13:30 UTC in winter (EST) and 12:30 UTC in summer (EDT), and the table shows the UTC time for each date separately because the offset changes in March and November.",
  },
  {
    q: "What time is an FOMC decision released?",
    a: "The policy statement is published at 2:00 p.m. Eastern on the second day of the meeting, which is 19:00 UTC in winter and 18:00 UTC in summer. The press conference follows at 2:30 p.m. Eastern.",
  },
  {
    q: "When are the next PCE and GDP releases?",
    a: "The Bureau of Economic Analysis publishes GDP and Personal Income and Outlays at 8:30 a.m. Eastern. The next pair in the table is 23 December 2026 (third quarter GDP, third estimate, and November income and outlays), then 28 January 2027.",
  },
  {
    q: "What time do the ECB and the Bank of Japan announce decisions?",
    a: "The European Central Bank publishes at 14:15 Frankfurt time, which is usually 8:15 a.m. Eastern and shifts by an hour in the weeks when US and European clock changes differ. The Bank of Japan does not fix a time in advance, so the table shows none.",
  },
  {
    q: "Where do these dates come from?",
    a: "Straight from the publishers: the Federal Reserve Board for FOMC meetings, the U.S. Bureau of Labor Statistics for CPI, PPI and the Employment Situation, the Bureau of Economic Analysis for GDP and PCE, and the European Central Bank and Bank of Japan meeting calendars. The sources section lists each page and the date we last checked it. Nothing is estimated.",
  },
  {
    q: "Can dates change?",
    a: "Yes. BLS updates its calendar as needed, and the Fed can add or move meetings. If a date here differs from the publisher, the publisher is right; check the linked source before trading around it.",
  },
  {
    q: "How do I add these to my calendar?",
    a: "Press Download .ics above the table. The file contains the releases currently shown by your filter, with times in UTC so Google Calendar, Apple Calendar and Outlook convert them to your own time zone. You can also use the static file at /economic-calendar.ics.",
  },
  {
    q: "Why do crypto traders watch these releases?",
    a: "Rate decisions and inflation or jobs data move expectations for interest rates and the dollar, and bitcoin and other major coins have often shown larger price swings around them. The calendar tells you when; it does not tell you which way the market will go.",
  },
];

export default function Page() {
  const first = releases[0];
  const last = releases[releases.length - 1];
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Economic Calendar",
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            url: absoluteUrl("/economic-calendar"),
            description: "Macro release dates: FOMC, ECB, Bank of Japan, CPI, PCE, GDP, PPI and jobs report, with ET and UTC times.",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />

      <Breadcrumbs trail={[{ name: "Economic calendar", path: "/economic-calendar" }]} />

      <header>
        <div className="eyebrow">Macro dates</div>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Economic calendar: FOMC, CPI, PCE, GDP, ECB and BoJ
        </h1>
        <p className="muted mt-3 text-lg leading-relaxed">
          {releases.length} scheduled releases and rate decisions from {longDate(first.date)} to {longDate(last.date)},
          copied from the Federal Reserve, the Bureau of Labor Statistics, the Bureau of Economic Analysis, the European
          Central Bank and the Bank of Japan, with the time in New York and in UTC. Filter by type and download the list
          as an .ics file for your calendar.
        </p>
        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-sm">
          <span className="font-semibold">{site.editorial.author}</span>
          <p className="muted mt-1.5 text-xs leading-relaxed">
            Dates checked against the publishers&rsquo; own schedule pages; the date of each check is listed under Sources.
            No forecasts and no consensus numbers: schedule dates, the last published values and central bank rates, each with its source.
          </p>
        </div>
      </header>

      {/* Rendered from the build date first so hydration matches the exported HTML; see the view. */}
      <EconomicCalendarView releases={releases} buildDate={new Date().toISOString().slice(0, 10)} />

      <MarketNow />

      <CentralBanks />

      <WeekEvents buildDate={new Date().toISOString().slice(0, 10)} />

      <AdSlot slot="calendar-below" className="my-10" />

      <section className="mt-8">
        <h2 className="text-2xl font-extrabold tracking-tight">What each release is</h2>
        {(Object.keys(KIND_META) as (keyof typeof KIND_META)[]).map((k) => (
          <p key={k} className="muted mt-3 leading-relaxed">
            <strong className="text-[var(--fg)]">{KIND_META[k].name}.</strong> {KIND_META[k].blurb}
          </p>
        ))}

        <h2 className="mt-8 text-2xl font-extrabold tracking-tight">Reading the times</h2>
        <p className="muted mt-3 leading-relaxed">
          Every release is scheduled in New York time, so the UTC hour moves by one when the US changes its clocks, which
          happens on a different weekend from Europe. The table converts each date on its own: CPI on 13 January 2027 is
          13:30 UTC, while CPI on 14 July 2027 is 12:30 UTC, both at 8:30 a.m. in New York.
        </p>

        <h2 className="mt-8 text-2xl font-extrabold tracking-tight">Why it matters for crypto</h2>
        <p className="muted mt-3 leading-relaxed">
          Crypto trades around the clock, but these announcements land at fixed moments, and liquidity and volatility can
          change quickly around them. Some traders reduce leverage before a release, others wait for the first reaction to
          settle. This page only gives you the timing. To size a position before a volatile moment, try the{" "}
          <Link href="/tools/position-size-calculator" className="font-semibold text-brand-ink hover:underline">
            position size calculator
          </Link>{" "}
          or the{" "}
          <Link href="/tools/liquidation-calculator" className="font-semibold text-brand-ink hover:underline">
            liquidation calculator
          </Link>
          . For the crypto-specific side, see the{" "}
          <Link href="/calendar" className="font-semibold text-brand-ink hover:underline">
            crypto calendar
          </Link>{" "}
          (tax deadlines, halvings, regulation) and{" "}
          <Link href="/fear-and-greed-index" className="font-semibold text-brand-ink hover:underline">
            the Fear &amp; Greed Index
          </Link>
          .
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-extrabold tracking-tight">Sources</h2>
        <p className="muted mt-3 text-sm leading-relaxed">Each list shows the day it was last compared with the publisher.</p>
        <ul className="mt-3 space-y-2 text-sm">
          {Object.values(SOURCES).map((s) => (
            <li key={s.label}>
              {s.publisher}:{" "}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-ink hover:underline">
                {s.label}
              </a>{" "}
              <span className="muted">(checked {longDate(s.checkedOn)})</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-extrabold tracking-tight">FAQ</h2>
        <div className="mt-4 space-y-5">
          {FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="font-bold">{f.q}</h3>
              <p className="muted mt-1.5 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
