import type { Coin } from "@/lib/coins/types";
import { toolInsight } from "@/lib/coins/tool-insights";

/**
 * Renders the unique, data-derived insight for one coin on one tool. Server
 * component — `toolInsight` reads price history from disk at build time. Renders
 * nothing when there is no data (e.g. a coin with no price series), so the page
 * simply falls back to its templated body.
 */
export function CoinToolInsight({
  coin,
  toolSlug,
  className = "",
}: {
  coin: Coin;
  toolSlug: string;
  className?: string;
}) {
  const insight = toolInsight(coin, toolSlug);
  if (!insight) return null;

  return (
    <section className={className}>
      <h2 className="text-2xl font-extrabold tracking-tight">{insight.heading}</h2>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {insight.stats.map((s) => (
          <div key={s.label} className="card p-4">
            <dt className="muted text-xs uppercase tracking-wide">{s.label}</dt>
            <dd className="mt-1 text-lg font-bold tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>

      {insight.paragraphs.map((p, i) => (
        <p key={i} className="mt-4 leading-relaxed text-[var(--text)]/90">
          {p}
        </p>
      ))}

      {insight.scenarios && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="muted mb-3 text-left text-sm">{insight.scenarios.caption}</caption>
            <thead>
              <tr className="muted text-left text-xs uppercase tracking-wide">
                <th className="py-2 pr-3">Bought</th>
                <th className="py-2 pr-3">Buy → sell</th>
                <th className="py-2 pr-3">Net</th>
                <th className="py-2">
                  <span className="sr-only">Load into the calculator</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {insight.scenarios.rows.map((r) => (
                <tr key={r.days} className="border-t border-[var(--border)]">
                  <td className="py-2 pr-3">
                    {r.days} days before<span className="muted block text-xs">{r.boughtOn}</span>
                  </td>
                  <td className="py-2 pr-3">
                    {r.buy} → {r.sell}
                  </td>
                  <td className={`py-2 pr-3 font-bold ${r.up ? "text-emerald-600" : "text-red-600"}`}>
                    {r.result}
                    <span className="block text-xs">{r.roi}</span>
                  </td>
                  <td className="py-2">
                    {/* Full page load on purpose: the calculator reads the query string once, on mount. */}
                    <a href={r.href} rel="nofollow" className="font-semibold underline">
                      Try it
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="muted mt-4 text-xs">
        {insight.window ? `${insight.window} ` : ""}
        Figures are derived from {coin.symbol}&apos;s own daily closes and are
        bounded by that window — not all-time values. Prices move; treat them as context, not a forecast.
      </p>
    </section>
  );
}
