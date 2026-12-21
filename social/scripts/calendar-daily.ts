/**
 * Daily Instagram post from the economic calendar (src/lib/macro/releases.ts).
 * Usage (project root): npx --yes tsx social/scripts/calendar-daily.ts [YYYY-MM-DD]
 * Writes social/daily/<date>.json (a post object like those in posts.js).
 * Only data from the calendar file: dates/times copied from the publishers'
 * schedules. Exit 3 when the calendar's CHECKED_ON is older than 30 days
 * (stale data must not be posted).
 */
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { releases as allReleases, SOURCES, KIND_META, CHECKED_ON, utcLabel, etZone, weekday } from "../../src/lib/macro/releases";

const bishkek = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
const day = process.argv[2] || bishkek;
// This older slide format is US-only.
const releases = allReleases.filter((r) => r.kind !== "ecb" && r.kind !== "boj");
const UTM = "utm_source=instagram&utm_medium=social";
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

if (days(CHECKED_ON, day) > 30) {
  console.error(`STALE: calendar checked ${CHECKED_ON}, more than 30 days before ${day}`);
  process.exit(3);
}

const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const line = (r: (typeof releases)[number]) =>
  `${KIND_META[r.kind].short} (${r.covers}) · ${r.timeEt} ${etZone(r.date, r.timeEt)} / ${utcLabel(r.date, r.timeEt)} UTC`;
const src = (kinds: string[]) =>
  [...new Set(kinds.map((k) => SOURCES[k as keyof typeof SOURCES].publisher))].join(", ");

const today = releases.filter((r) => r.date === day);
const next = releases.filter((r) => r.date > day).slice(0, 3);
const sourceNote = `Dates from the publishers' schedules, last checked ${CHECKED_ON}.`;
let post: Record<string, unknown>;

if (today.length) {
  post = {
    id: `cal-${day}`, date: day, format: "carousel", rubric: "Calendar", page: "/economic-calendar",
    slides: [
      { type: "cover", eyebrow: `${weekday(day)} ${fmt(day)} · US macro`, title: today.length === 1 ? `Today: ${KIND_META[today[0].kind].name}` : `Today: ${today.map((r) => KIND_META[r.kind].short).join(" + ")}` },
      ...today.map((r, i) => ({ type: "text", n: i + 1, title: `${KIND_META[r.kind].short} · ${r.covers}`, body: `${r.timeEt} ${etZone(r.date, r.timeEt)} = ${utcLabel(r.date, r.timeEt)} UTC. Source: ${SOURCES[r.kind].publisher}.` })),
      { type: "cta", title: "Full US macro calendar", sub: `${sourceNote} Add any date to your calendar (.ics).`, action: "thecryptotools.com/economic-calendar" },
    ],
    caption: { en: `Today on the US macro calendar: ${today.map(line).join("; ")}. Source: ${src(today.map((r) => r.kind))}. ${sourceNote} Full calendar with .ics download: thecryptotools.com/economic-calendar/?${UTM}&utm_campaign=cal-daily (link in bio).` },
    hashtags: { en: "#crypto #bitcoin #macro #fomc #cpi #economiccalendar #cryptotrading #cryptotools" },
  };
} else if (next.length) {
  const first = next[0];
  post = {
    id: `cal-${day}`, date: day, format: "carousel", rubric: "Calendar", page: "/economic-calendar",
    slides: [
      { type: "cover", eyebrow: `${weekday(day)} ${fmt(day)} · US macro`, title: "No major US release today. Next up:" },
      ...next.map((r, i) => ({ type: "text", n: i + 1, title: `${weekday(r.date)} ${fmt(r.date)} · ${KIND_META[r.kind].short}`, body: `${r.covers}. ${r.timeEt} ${etZone(r.date, r.timeEt)} = ${utcLabel(r.date, r.timeEt)} UTC (in ${days(day, r.date)} days). Source: ${SOURCES[r.kind].publisher}.` })),
      { type: "cta", title: "Full US macro calendar", sub: `${sourceNote} Add any date to your calendar (.ics).`, action: "thecryptotools.com/economic-calendar" },
    ],
    caption: { en: `No FOMC, CPI, PPI or jobs release today. Next: ${next.map((r) => `${weekday(r.date)} ${fmt(r.date)} ${line(r)}`).join("; ")}. Source: ${src(next.map((r) => r.kind))}. ${sourceNote} Full calendar with .ics download: thecryptotools.com/economic-calendar/?${UTM}&utm_campaign=cal-daily (link in bio).` },
    hashtags: { en: "#crypto #bitcoin #macro #fomc #cpi #economiccalendar #cryptotrading #cryptotools" },
  };
  void first;
} else {
  console.error("NO-DATA: calendar has no upcoming releases; update src/lib/macro/releases.ts");
  process.exit(4);
}

mkdirSync(path.join("social", "daily"), { recursive: true });
writeFileSync(path.join("social", "daily", `${day}.json`), JSON.stringify(post, null, 2));
console.log(JSON.stringify({ id: post.id, today: today.length, next: next.length }));
