"use client";

import { useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { KIND_META, buildIcs, etLabel, utcLabel, weekday, type MacroRelease, type ReleaseKind } from "@/lib/macro/releases";
import { daysUntil, longDate } from "@/lib/events/format";

const KINDS: ReleaseKind[] = ["fomc", "cpi", "ppi", "jobs", "pce", "gdp", "ecb", "boj"];

/**
 * Same hydration rule as /calendar: the first render uses the build date so it
 * matches the exported HTML (crawlers get the full list), then an effect swaps in
 * the visitor's real today and drops releases that have already happened.
 */
export function EconomicCalendarView({ releases, buildDate }: { releases: MacroRelease[]; buildDate: string }) {
  const [today, setToday] = useState(buildDate);
  const [active, setActive] = useState<Set<ReleaseKind>>(() => new Set(KINDS));

  useEffect(() => {
    const now = new Date().toISOString().slice(0, 10);
    if (now !== buildDate) setToday(now);
    track("tool_used", { tool_slug: "economic-calendar", action: "view", tool_category: "market" });
  }, [buildDate]);

  const shown = useMemo(
    () => releases.filter((r) => r.date >= today && active.has(r.kind)),
    [releases, today, active],
  );
  const next = shown[0];

  const toggle = (k: ReleaseKind) => {
    setActive((prev) => {
      const n = new Set(prev);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n.size === 0 ? new Set(KINDS) : n;
    });
    track("tool_used", { tool_slug: "economic-calendar", action: "filter", tool_category: "market" });
  };

  const download = () => {
    const blob = new Blob([buildIcs(shown)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "economic-calendar.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    track("economic_calendar_ics", { tool_slug: "economic-calendar" });
  };

  return (
    <section aria-label="Upcoming macro releases" className="mt-8">
      {next && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-brand-ink">Next up</div>
          <div className="mt-1 text-lg font-bold">
            {KIND_META[next.kind].name} — {next.covers}
          </div>
          <div className="muted mt-0.5 text-sm">
            {weekday(next.date)}, {longDate(next.date)} ·{" "}
            {next.timeEt ? `${etLabel(next)} · ${utcLabel(next.date, next.timeEt)} UTC` : "time not fixed"}
            {(() => {
              const d = daysUntil(next.date, today);
              return d === 0 ? " · today" : d === 1 ? " · tomorrow" : ` · in ${d} days`;
            })()}
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by release type">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={active.has(k)}
            onClick={() => toggle(k)}
            className={`rounded-full border px-3 py-1 text-sm font-semibold ${
              active.has(k) ? "border-brand bg-brand/10 text-brand-ink" : "border-[var(--border)] muted"
            }`}
          >
            {KIND_META[k].short}
          </button>
        ))}
        <button type="button" onClick={download} className="btn-primary ml-auto rounded-lg px-3 py-1.5 text-sm font-semibold">
          Download .ics ({shown.length})
        </button>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left">
              <th className="py-2 pr-3 font-semibold">Date</th>
              <th className="py-2 pr-3 font-semibold">ET</th>
              <th className="py-2 pr-3 font-semibold">UTC</th>
              <th className="py-2 pr-3 font-semibold">Release</th>
              <th className="py-2 font-semibold">Covers</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-[var(--border)] align-top">
                <td className="whitespace-nowrap py-2 pr-3">
                  {weekday(r.date)}, {longDate(r.date)}
                </td>
                <td className="whitespace-nowrap py-2 pr-3">
                  {etLabel(r)}
                </td>
                <td className="whitespace-nowrap py-2 pr-3">{utcLabel(r.date, r.timeEt)}</td>
                <td className="py-2 pr-3 font-semibold">{KIND_META[r.kind].short}</td>
                <td className="py-2 muted">{r.covers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
