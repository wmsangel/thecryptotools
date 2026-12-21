/**
 * Data for morning-brief.py: the releases on/after a day, straight from the calendar.
 * Usage (project root): npx --yes tsx social/scripts/brief-calendar.ts [YYYY-MM-DD]
 * Exit 3: calendar data older than 30 days. Exit 4: no upcoming releases.
 */
import { releases, SOURCES, KIND_META, CHECKED_ON, utcLabel, etZone } from "../../src/lib/macro/releases";

const day = process.argv[2] || new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
if (days(CHECKED_ON, day) > 30) process.exit(3);

const events = releases.filter((r) => r.date >= day).slice(0, 14).map((r) => ({
  kind: r.kind,
  short: KIND_META[r.kind].short,
  date: r.date,
  covers: r.covers,
  time: r.timeEt ? `${r.timeEt} ${etZone(r.date, r.timeEt)}` : "",
  utc: r.timeEt ? `${utcLabel(r.date, r.timeEt)} UTC` : "",
  inDays: days(day, r.date),
  publisher: SOURCES[r.kind].publisher,
}));
if (!events.length) process.exit(4);
console.log(JSON.stringify({ day, checkedOn: CHECKED_ON, events }));
