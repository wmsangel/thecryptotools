import { getGuide } from "@/lib/guides/registry";
import { longDate } from "@/lib/events/format";

/**
 * Primary sources for a tax calculator page: the tax authority pages the rules
 * were checked against, with the date of the last check. Both come from the
 * country guide (`sources`, `reviewedAt`), so the guide and the calculator can
 * never show different dates.
 */
export function TaxSources({ guideSlugs, country }: { guideSlugs: { slug: string; name: string }[]; country?: string }) {
  const rows = guideSlugs
    .map(({ slug, name }) => {
      const g = getGuide(slug);
      if (!g || !g.sources?.length) return null;
      return { name, sources: g.sources, checked: g.reviewedAt ?? g.updatedAt };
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
            <div className="muted mt-1 text-xs">Rules last checked {longDate(r.checked)}.</div>
          </div>
        ))}
      </div>
    </section>
  );
}
