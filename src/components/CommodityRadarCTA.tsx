import { goProps } from "@/lib/go-link";

/**
 * Disclosed CTA for Commodity-Radar.com (Admitad). Program rules: label it as
 * advertising, say "Not investment advice", never call the prices live or
 * real-time (they are delayed daily closes), quote no price we have not checked.
 * Free-plan wording checked on commodity-radar.com/en/pricing, 2027-01-01.
 */
export function CommodityRadarCTA({ placement, className = "" }: { placement: string; className?: string }) {
  return (
    <section className={`mt-12 max-w-3xl rounded-2xl border border-brand-500/30 bg-brand-500/5 p-6 ${className}`}>
      <div className="text-xs font-semibold uppercase tracking-wide text-brand-ink">Partner · Ad</div>
      <h2 className="mt-1 text-xl font-bold">Bitcoin price against mining costs</h2>
      <p className="muted mt-1 text-sm leading-relaxed">
        Commodity-Radar.com draws an estimated production cost line on its bitcoin chart. Its free plan covers up to
        5 years of history. Prices there are delayed daily closes.
      </p>
      <a {...goProps("commodity-radar", placement)} className="btn-primary mt-4">
        Open the chart on Commodity-Radar.com →
      </a>
      <p className="muted mt-3 text-[11px] leading-snug">
        Partner link: we may earn a commission at no extra cost to you. See our{" "}
        <a href="/affiliate-disclosure" className="underline hover:text-brand-ink">affiliate disclosure</a>. Not
        investment advice.
      </p>
    </section>
  );
}
