import { getGuide } from "@/lib/guides/registry";
import { longDate } from "@/lib/events/format";

/**
 * Primary sources for a tax calculator page: the tax authority pages the rules
 * were checked against, with the date of the last check. Both come from the
 * country guide (`sources`, `reviewedAt`), so the guide and the calculator can
 * never show different dates.
 */
/** Guides whose headline rules could not be re-read on the authority's own site at the last check. */
const NOT_REVERIFIED: Record<string, string> = {
  "crypto-taxes-germany": "the Federal Ministry of Finance site blocked our automated check",
  "crypto-taxes-poland": "the tax administration site blocked our automated check",
};

export function TaxSources({ guideSlugs, country }: { guideSlugs: { slug: string; name: string }[]; country?: string }) {
  const rows = guideSlugs
    .map(({ slug, name }) => {
      const g = getGuide(slug);
      if (!g || !g.sources?.length) return null;
      return { name, sources: g.sources, checked: g.reviewedAt ?? g.updatedAt, note: NOT_REVERIFIED[slug] };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  if (rows.length === 0) return null;
  return (
    <section className="mt-10 max-w-3xl" aria-label="Sources">
      <h2 className="text-xl font-bold">Sources{country ? ` for ${country}` : ""}</h2>
      <p className="muted mt-2 text-sm leading-relaxed">
        Rates, allowances and holding periods on this page come from the tax authority material
        below. Rules change and depend on your circumstances; this is not tax advice.
      </p>
      <div className="mt-4 space-y-4">
        {rows.map((r) => (
          <div key={r.name}>
            {rows.length > 1 && <div className="text-sm font-semibold">{r.name}</div>}
            <ul className="mt-1 space-y-1 text-sm">
              {r.sources.map((s) => (
                <li key={s.url}>
                  {s.publisher}:{" "}
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-ink hover:underline">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="muted mt-1 text-xs">
              {r.note
                ? `Rules last confirmed ${longDate(r.checked)}. Not re-verified on the official page since: ${r.note}. Check the source before you file.`
                : `Rules last checked ${longDate(r.checked)}.`}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
