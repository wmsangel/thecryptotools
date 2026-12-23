import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ToolEngine } from "@/components/ToolEngine";
import { getCoin } from "@/lib/coins/registry";
import { pagesForCoin } from "@/lib/coins/pairs";
import type { LandingContent } from "@/lib/intl/bitcoin-calculator";
import { ViewTracker } from "./ViewTracker";

/**
 * Localised landing page around the existing Bitcoin calculators. The calculator
 * widget itself stays English (shared with /coins/bitcoin/); everything around it
 * is written in the page language, with `lang`/`dir` set on the content wrapper so
 * the site header and footer keep their own direction.
 */
export function BitcoinCalculatorLanding({ c }: { c: LandingContent }) {
  const coin = getCoin("bitcoin");
  if (!coin) return null;
  const profitSpec = pagesForCoin(coin).find((p) => p.spec.slug === "profit-calculator")?.spec;
  const url = absoluteUrl(c.path);
  const align = c.dir === "rtl" ? "text-right" : "text-left";

  return (
    <div lang={c.lang} dir={c.dir} className={`mx-auto max-w-4xl px-4 py-10 ${align}`}>
      <ViewTracker tool={`bitcoin-calculator-${c.lang}`} category="calculator" />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: c.lang,
            mainEntity: c.faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: c.h1,
            url,
            inLanguage: c.lang,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
        ]}
      />
      <div dir="ltr">
        <Breadcrumbs trail={[{ name: c.crumbName, path: c.path }]} />
      </div>

      <header>
        <div className="eyebrow">{c.eyebrow}</div>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{c.h1}</h1>
        <p className="muted mt-4 text-lg leading-relaxed">{c.lead}</p>
        <p className="muted mt-3 text-sm leading-relaxed">{c.uiNote}</p>
      </header>

      <section className="mt-10" aria-labelledby="conv">
        <h2 id="conv" className="text-2xl font-extrabold tracking-tight">{c.convertH}</h2>
        <p className="muted mt-2 text-sm leading-relaxed">{c.convertP}</p>
        <div className="mt-4" dir="ltr" lang="en">
          <ToolEngine
            slug="crypto-price-converter"
            overrides={{ amount: 1 }}
            prefill={{ coingeckoId: coin.coingeckoId, binance: coin.binance, symbol: coin.symbol, fields: { price: 1 } }}
          />
        </div>
      </section>

      {profitSpec && (
        <section className="mt-12" aria-labelledby="profit">
          <h2 id="profit" className="text-2xl font-extrabold tracking-tight">{c.profitH}</h2>
          <p className="muted mt-2 text-sm leading-relaxed">{c.profitP}</p>
          <div className="mt-4" dir="ltr" lang="en">
            <ToolEngine
              slug="profit-calculator"
              overrides={profitSpec.overrides(coin)}
              prefill={{ coingeckoId: coin.coingeckoId, binance: coin.binance, symbol: coin.symbol, fields: profitSpec.priceFields }}
            />
          </div>
        </section>
      )}

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">{c.stepsH}</h2>
        <ol className="mt-3 list-decimal space-y-2 ps-6 leading-relaxed">
          {c.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">{c.fieldsH}</h2>
        <dl className="mt-3 space-y-3">
          {c.fields.map((f) => (
            <div key={f.name} className="card p-4">
              <dt className="font-mono text-sm font-bold" dir="ltr">{f.name}</dt>
              <dd className="muted mt-1 text-sm leading-relaxed">{f.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">{c.formulaH}</h2>
        {c.formulaP.map((p) => (
          <p key={p} className="muted mt-3 leading-relaxed">{p}</p>
        ))}
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">{c.privacyH}</h2>
        <p className="muted mt-3 leading-relaxed">{c.privacyP}</p>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-5 text-2xl font-extrabold tracking-tight">{c.faqH}</h2>
        <div className="space-y-3">
          {c.faq.map((f) => (
            <details key={f.q} className="card group px-5 py-4">
              <summary className="cursor-pointer list-none font-medium marker:content-none">{f.q}</summary>
              <p className="muted mt-2 text-sm leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold tracking-tight">{c.relatedH}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {c.related.map((r) => (
            <Link key={r.href} href={r.href} className="card card-hover p-4" dir="ltr" lang="en">
              <span className="block font-semibold">{r.title}</span>
              <span className="muted mt-0.5 block text-xs" dir={c.dir} lang={c.lang}>{r.note}</span>
            </Link>
          ))}
        </div>
        <p className="mt-5 text-sm" dir="ltr">
          <Link href="/coins/bitcoin" className="font-semibold text-brand-ink hover:underline">{c.langSwitch} →</Link>
        </p>
      </section>

      <p className="muted mt-12 text-xs leading-relaxed">{c.disclaimer}</p>
    </div>
  );
}
