/**
 * US macro release calendar: FOMC rate decisions plus the BLS releases crypto
 * traders watch (CPI, PPI, Employment Situation).
 *
 * EVERY date below was copied from the publisher's own schedule page on
 * CHECKED_ON — nothing is estimated or inferred. When a publisher moves a date
 * (BLS updates its calendar "as needed"; the Fed marks each meeting tentative
 * until it is confirmed at the previous one) this file must be updated and
 * CHECKED_ON changed; the page prints that date next to every source.
 */

export type ReleaseKind = "fomc" | "cpi" | "ppi" | "jobs";

export interface MacroSource {
  publisher: string;
  label: string;
  url: string;
}

export interface MacroRelease {
  id: string;
  kind: ReleaseKind;
  /** Release day in New York (for FOMC: the second day, when the decision is published). */
  date: string;
  /** Local New York time, "HH:MM". */
  timeEt: string;
  /** What the figure covers, e.g. "November 2026". FOMC: the meeting days. */
  covers: string;
}

export const CHECKED_ON = "2026-12-09";

export const SOURCES: Record<ReleaseKind, MacroSource> = {
  fomc: {
    publisher: "Federal Reserve Board",
    label: "FOMC meeting calendars and information",
    url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
  },
  cpi: {
    publisher: "U.S. Bureau of Labor Statistics",
    label: "Schedule of releases for the Consumer Price Index",
    url: "https://www.bls.gov/schedule/news_release/cpi.htm",
  },
  ppi: {
    publisher: "U.S. Bureau of Labor Statistics",
    label: "Schedule of releases for the Producer Price Index",
    url: "https://www.bls.gov/schedule/news_release/ppi.htm",
  },
  jobs: {
    publisher: "U.S. Bureau of Labor Statistics",
    label: "Schedule of releases for the Employment Situation",
    url: "https://www.bls.gov/schedule/news_release/empsit.htm",
  },
};

export const KIND_META: Record<ReleaseKind, { name: string; short: string; blurb: string }> = {
  fomc: {
    name: "FOMC rate decision",
    short: "FOMC",
    blurb: "The Federal Open Market Committee announces its policy rate decision at 2:00 p.m. ET on the second day of each meeting.",
  },
  cpi: {
    name: "Consumer Price Index (CPI)",
    short: "CPI",
    blurb: "BLS measure of the change in prices paid by urban consumers, published monthly at 8:30 a.m. ET.",
  },
  ppi: {
    name: "Producer Price Index (PPI)",
    short: "PPI",
    blurb: "BLS measure of the change in prices received by domestic producers, published monthly at 8:30 a.m. ET.",
  },
  jobs: {
    name: "Employment Situation (jobs report)",
    short: "Jobs",
    blurb: "BLS monthly report on payroll employment and the unemployment rate, published at 8:30 a.m. ET.",
  },
};

const fomc = (id: string, date: string, covers: string): MacroRelease => ({ id, kind: "fomc", date, timeEt: "14:00", covers });
const bls = (kind: Exclude<ReleaseKind, "fomc">, date: string, covers: string): MacroRelease => ({
  id: `${kind}-${date}`,
  kind,
  date,
  timeEt: "08:30",
  covers,
});

/** Copied from the Fed's 2026 and 2027 FOMC calendar (remaining 2026 meeting, then 2027). */
const FOMC: MacroRelease[] = [
  fomc("fomc-2026-12", "2026-12-09", "8–9 December 2026"),
  fomc("fomc-2027-01", "2027-01-27", "26–27 January 2027"),
  fomc("fomc-2027-03", "2027-03-17", "16–17 March 2027"),
  fomc("fomc-2027-04", "2027-04-28", "27–28 April 2027"),
  fomc("fomc-2027-06", "2027-06-09", "8–9 June 2027"),
  fomc("fomc-2027-07", "2027-07-28", "27–28 July 2027"),
  fomc("fomc-2027-09", "2027-09-15", "14–15 September 2027"),
  fomc("fomc-2027-10", "2027-10-27", "26–27 October 2027"),
  fomc("fomc-2027-11", "2027-11-17", "16–17 November 2027"),
];

/** Copied from the BLS CPI release schedule. */
const CPI: MacroRelease[] = [
  bls("cpi", "2026-12-10", "November 2026"),
  bls("cpi", "2027-01-13", "December 2026"),
  bls("cpi", "2027-02-11", "January 2027"),
  bls("cpi", "2027-03-10", "February 2027"),
  bls("cpi", "2027-04-13", "March 2027"),
  bls("cpi", "2027-05-12", "April 2027"),
  bls("cpi", "2027-06-10", "May 2027"),
  bls("cpi", "2027-07-14", "June 2027"),
  bls("cpi", "2027-08-11", "July 2027"),
  bls("cpi", "2027-09-14", "August 2027"),
  bls("cpi", "2027-10-14", "September 2027"),
  bls("cpi", "2027-11-10", "October 2027"),
  bls("cpi", "2027-12-10", "November 2027"),
];

/** Copied from the BLS PPI release schedule. */
const PPI: MacroRelease[] = [
  bls("ppi", "2026-12-15", "November 2026"),
  bls("ppi", "2027-01-14", "December 2026"),
  bls("ppi", "2027-02-12", "January 2027"),
  bls("ppi", "2027-03-12", "February 2027"),
  bls("ppi", "2027-04-14", "March 2027"),
  bls("ppi", "2027-05-13", "April 2027"),
  bls("ppi", "2027-06-11", "May 2027"),
  bls("ppi", "2027-07-15", "June 2027"),
  bls("ppi", "2027-08-10", "July 2027"),
  bls("ppi", "2027-09-10", "August 2027"),
  bls("ppi", "2027-10-15", "September 2027"),
  bls("ppi", "2027-11-12", "October 2027"),
  bls("ppi", "2027-12-15", "November 2027"),
];

/** Copied from the BLS Employment Situation release schedule. */
const JOBS: MacroRelease[] = [
  bls("jobs", "2027-01-08", "December 2026"),
  bls("jobs", "2027-02-05", "January 2027"),
  bls("jobs", "2027-03-05", "February 2027"),
  bls("jobs", "2027-04-02", "March 2027"),
  bls("jobs", "2027-05-07", "April 2027"),
  bls("jobs", "2027-06-04", "May 2027"),
  bls("jobs", "2027-07-02", "June 2027"),
  bls("jobs", "2027-08-06", "July 2027"),
  bls("jobs", "2027-09-03", "August 2027"),
  bls("jobs", "2027-10-08", "September 2027"),
  bls("jobs", "2027-11-05", "October 2027"),
  bls("jobs", "2027-12-03", "November 2027"),
];

export const releases: MacroRelease[] = [...FOMC, ...CPI, ...PPI, ...JOBS].sort((a, b) =>
  a.date === b.date ? a.timeEt.localeCompare(b.timeEt) : a.date.localeCompare(b.date),
);

const NY = "America/New_York";

/** New York local wall time → the UTC instant. Handles EST/EDT by looking the offset up for that date. */
export function etToUtc(date: string, timeEt: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = timeEt.split(":").map(Number);
  const wanted = Date.UTC(y, m - 1, d, hh, mm);
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: NY,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(new Date(guess));
    const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const shown = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
    guess += wanted - shown;
  }
  return new Date(guess);
}

export function utcLabel(date: string, timeEt: string): string {
  const u = etToUtc(date, timeEt);
  return `${String(u.getUTCHours()).padStart(2, "0")}:${String(u.getUTCMinutes()).padStart(2, "0")}`;
}

/** "EST" in winter, "EDT" in summer — as New York shows it on that date. */
export function etZone(date: string, timeEt: string): "EST" | "EDT" {
  const z = new Intl.DateTimeFormat("en-US", { timeZone: NY, timeZoneName: "short" })
    .formatToParts(etToUtc(date, timeEt))
    .find((p) => p.type === "timeZoneName")?.value;
  return z === "EDT" ? "EDT" : "EST";
}

export function weekday(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** RFC 5545 calendar for the given releases. Times are UTC; each event carries its source link. */
export function buildIcs(list: MacroRelease[], calName = "US macro releases (ET + UTC)"): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TheCryptoTools//Economic Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(calName)}`,
  ];
  const stampNow = stamp(new Date(`${CHECKED_ON}T00:00:00Z`));
  for (const r of list) {
    const start = etToUtc(r.date, r.timeEt);
    const end = new Date(start.getTime() + 30 * 60_000);
    const meta = KIND_META[r.kind];
    const src = SOURCES[r.kind];
    lines.push(
      "BEGIN:VEVENT",
      `UID:${r.id}@thecryptotools.com`,
      `DTSTAMP:${stampNow}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(r.kind === "fomc" ? `${meta.name} (${r.covers})` : `${meta.short}: ${r.covers}`)}`,
      `DESCRIPTION:${esc(`${meta.name}. ${r.timeEt} ${etZone(r.date, r.timeEt)} / ${utcLabel(r.date, r.timeEt)} UTC. Source: ${src.publisher}, ${src.url} (checked ${CHECKED_ON}). Dates can change; confirm with the publisher.`)}`,
      `URL:${src.url}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
