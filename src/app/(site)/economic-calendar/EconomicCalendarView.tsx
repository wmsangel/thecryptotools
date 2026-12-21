"use client";

import { useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { KIND_META, buildIcs, etLabel, utcLabel, weekday, type MacroRelease, type ReleaseKind } from "@/lib/macro/releases";
import { daysUntil, longDate } from "@/lib/events/format";
import { FLAG, IMPORTANCE, WHY, actualFor, type SnapshotValue } from "@/lib/macro/meta";
import { etToUtc } from "@/lib/macro/releases";
import snapshot from "@/lib/macro/snapshot.json";

const VALUES = snapshot.values as Partial<Record<ReleaseKind, SnapshotValue>>;

function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`importance ${n} of 3`} title={`Importance ${n} of 3`} className="whitespace-nowrap text-amber-500">
      {"●".repeat(n)}
      <span className="opacity-30">{"●".repeat(3 - n)}</span>
    </span>
  );
}

function localLabel(r: MacroRelease): string {
  if (!r.timeEt) return "time not fixed";
  return etToUtc(r.date, r.timeEt).toLocaleString("en-US", { weekday: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
}

const KINDS: ReleaseKind[] = ["fomc", "cpi", "ppi", "jobs", "pce", "gdp", "ecb", "boj"];

/**
 * Same hydration rule as /calendar: the first render uses the build date so it
 * matches the exported HTML (crawlers get the full list), then an effect swaps in
 * the visitor's real today and drops releases that have already happened.
 */
export function EconomicCalendarView({ releases, buildDate }: { releases: MacroRelease[]; buildDate: string }) {
  const [today, setToday] = useState(buildDate);
  const [local, setLocal] = useState(false);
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
      {(() => {
        const end = new Date(Date.parse(`${today}T00:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10);
        const week = releases.filter((r) => r.date >= today && r.date <= end);
        const list = week.length ? week : releases.filter((r) => r.date >= today).slice(0, 3);
        const recentFrom = new Date(Date.parse(`${today}T00:00:00Z`) - 14 * 864e5).toISOString().slice(0, 10);
        const recent = releases.filter((r) => r.date < today && r.date >= recentFrom && actualFor(r, VALUES));
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-extrabold tracking-tight">{week.length ? "This week" : "Next releases"}</h2>
              <button type="button" aria-pressed={local} onClick={() => { setLocal((v) => !v); track("tool_used", { tool_slug: "economic-calendar", action: "local-time", tool_category: "market" }); }} className={`rounded-full border px-3 py-1 text-sm font-semibold ${local ? "border-brand-500 bg-brand-500/10 text-brand-ink" : "border-[var(--border)] muted"}`}>
                Show my local time
              </button>
            </div>
            <ul className="mt-3 space-y-3">
              {list.map((r) => {
                const d = daysUntil(r.date, today);
                const v = VALUES[r.kind];
                return (
                  <li key={r.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span aria-label={FLAG[r.kind].country} title={FLAG[r.kind].country} className="text-lg">{FLAG[r.kind].flag}</span>
                      <span className="font-bold">{KIND_META[r.kind].name}</span>
                      <span className="muted text-sm">{r.covers}</span>
                      <span className="ml-auto"><Stars n={IMPORTANCE[r.kind]} /></span>
                    </div>
                    <div className="mt-1 text-sm">
                      {weekday(r.date)}, {longDate(r.date)} · {r.timeEt ? `${etLabel(r)} · ${utcLabel(r.date, r.timeEt)} UTC` : "time not fixed"}
                      {local && r.timeEt ? <strong> · {localLabel(r)}</strong> : null}
                      <span className="muted">{d === 0 ? " · today" : d === 1 ? " · tomorrow" : ` · in ${d} days`}</span>
                    </div>
                    <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                      <div>
                        <span className="muted">Previous: </span>
                        {v ? <><strong>{v.value}</strong> <span className="muted">({v.period ?? v.asOf ?? "current"}, <a href={v.url} target="_blank" rel="noopener noreferrer" className="underline">{v.source}</a>)</span></> : <span className="muted">no open data source; see the publisher</span>}
                      </div>
                      <div><span className="muted">Actual: </span><span className="muted">after the release</span></div>
                    </div>
                    <p className="muted mt-2 text-sm leading-relaxed">{WHY[r.kind]}</p>
                  </li>
                );
              })}
            </ul>
            {recent.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xl font-extrabold tracking-tight">Just released</h2>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[30rem] text-sm">
                    <thead><tr className="border-b border-[var(--border)] text-left"><th className="py-2 pr-3">Release</th><th className="py-2 pr-3">Previous</th><th className="py-2">Actual</th></tr></thead>
                    <tbody>
                      {recent.map((r) => {
                        const v = actualFor(r, VALUES)!;
                        return (
                          <tr key={r.id} className="border-b border-[var(--border)] align-top">
                            <td className="py-2 pr-3">{FLAG[r.kind].flag} <strong>{KIND_META[r.kind].short}</strong> <span className="muted">{r.covers}, {longDate(r.date)}</span></td>
                            <td className="py-2 pr-3 muted">{v.prior ?? "not published for the prior period"}</td>
                            <td className="py-2"><strong>{v.value}</strong> <a href={v.url} target="_blank" rel="noopener noreferrer" className="muted underline">{v.source}</a></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        );
      })()}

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
              {local && <th className="py-2 pr-3 font-semibold">Local</th>}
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
                {local && <td className="whitespace-nowrap py-2 pr-3">{localLabel(r)}</td>}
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
