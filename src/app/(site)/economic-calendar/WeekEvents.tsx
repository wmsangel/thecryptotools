"use client";

import { useEffect, useState } from "react";
import { longDate } from "@/lib/events/format";
import { weekday } from "@/lib/macro/releases";
import data from "@/lib/macro/week-events.json";

/** One-off events around the releases above. Hand-checked, short-lived: past rows drop out on their own. */
export function WeekEvents({ buildDate }: { buildDate: string }) {
  const [today, setToday] = useState(buildDate);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const rows = data.events.filter((e) => e.date >= today && !("page" in e && e.page === false));
  if (!rows.length) return null;

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-extrabold tracking-tight">Also on the schedule</h2>
      <p className="muted mt-3 text-sm leading-relaxed">
        Surveys, other releases and US market closures for the days ahead, checked on {longDate(data.checkedOn)}. Bond
        market hours are SIFMA recommendations. These are not included in the .ics file.
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {rows.map((e) => (
          <li key={`${e.date}-${e.name}`}>
            <span className="font-semibold">
              {weekday(e.date)}, {longDate(e.date)}
              {e.time ? ` · ${e.time}` : ""}
            </span>{" "}
            {e.name}{" "}
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="muted underline">
              {e.source}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
