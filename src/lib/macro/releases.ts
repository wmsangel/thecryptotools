/**
 * Macro release calendar: FOMC, ECB and Bank of Japan rate decisions, the BLS
 * releases crypto traders watch (CPI, PPI, Employment Situation) and BEA's GDP
 * and Personal Income and Outlays (PCE).
 *
 * EVERY date below was copied from the publisher's own schedule page on
 * CHECKED_ON — nothing is estimated or inferred. When a publisher moves a date
 * (BLS updates its calendar "as needed"; the Fed marks each meeting tentative
 * until it is confirmed at the previous one) this file must be updated and the
 * source's checkedOn changed; the page prints that date next to every source.
 * CHECKED_ON is the oldest of those dates.
 */

export type ReleaseKind = "fomc" | "cpi" | "ppi" | "jobs" | "pce" | "gdp" | "ecb" | "boj";

export interface MacroSource {
  publisher: string;
  label: string;
  url: string;
  /** Day the dates were last compared with the publisher's page. */
  checkedOn: string;
}

export interface MacroRelease {
  id: string;
  kind: ReleaseKind;
  /** Release day in New York (FOMC, ECB: the decision day; Bank of Japan: the last meeting day in Tokyo). */
  date: string;
  /** Local New York time, "HH:MM"; "" when the publisher fixes no time (Bank of Japan). */
  timeEt: string;
  /** What the figure covers, e.g. "November 2026". FOMC: the meeting days. */
  covers: string;
}

export const CHECKED_ON = "2026-12-09";
const ADDED_ON = "2026-12-21";

export const SOURCES: Record<ReleaseKind, MacroSource> = {
  fomc: {
    publisher: "Federal Reserve Board",
    label: "FOMC meeting calendars and information",
    url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
    checkedOn: CHECKED_ON,
  },
  cpi: {
    publisher: "U.S. Bureau of Labor Statistics",
    label: "Schedule of releases for the Consumer Price Index",
    url: "https://www.bls.gov/schedule/news_release/cpi.htm",
    checkedOn: CHECKED_ON,
  },
  ppi: {
    publisher: "U.S. Bureau of Labor Statistics",
    label: "Schedule of releases for the Producer Price Index",
    url: "https://www.bls.gov/schedule/news_release/ppi.htm",
    checkedOn: CHECKED_ON,
  },
  jobs: {
    publisher: "U.S. Bureau of Labor Statistics",
    label: "Schedule of releases for the Employment Situation",
    url: "https://www.bls.gov/schedule/news_release/empsit.htm",
    checkedOn: CHECKED_ON,
  },
  pce: {
    publisher: "U.S. Bureau of Economic Analysis",
    label: "Release schedule: Personal Income and Outlays",
    url: "https://www.bea.gov/news/schedule",
    checkedOn: ADDED_ON,
  },
  gdp: {
    publisher: "U.S. Bureau of Economic Analysis",
    label: "Release schedule: Gross Domestic Product",
    url: "https://www.bea.gov/news/schedule",
    checkedOn: ADDED_ON,
  },
  ecb: {
    publisher: "European Central Bank",
    label: "Governing Council meeting calendar",
    url: "https://www.ecb.europa.eu/press/calendars/mgcgc/html/index.en.html",
    checkedOn: ADDED_ON,
  },
  boj: {
    publisher: "Bank of Japan",
    label: "Schedule of Monetary Policy Meetings",
    url: "https://www.boj.or.jp/en/mopo/mpmsche_minu/index.htm",
    checkedOn: ADDED_ON,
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
  pce: {
    name: "Personal Income and Outlays (PCE)",
    short: "PCE",
    blurb: "BEA monthly report on income and spending, including the PCE price index, published at 8:30 a.m. ET.",
  },
  gdp: {
    name: "Gross Domestic Product (GDP)",
    short: "GDP",
    blurb: "BEA quarterly estimate of US output, published at 8:30 a.m. ET as an advance, second and third estimate.",
  },
  ecb: {
    name: "ECB rate decision",
    short: "ECB",
    blurb: "The European Central Bank publishes its monetary policy decision at 14:15 Frankfurt time on the second day of the meeting.",
  },
  boj: {
    name: "Bank of Japan rate decision",
    short: "BoJ",
    blurb: "The Bank of Japan decides policy at the end of a two-day meeting. It does not fix a release time in advance, so none is shown; the date is the Tokyo date.",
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

const bea = (kind: "gdp" | "pce", date: string, covers: string): MacroRelease => ({ id: `${kind}-${date}`, kind, date, timeEt: "08:30", covers });

/** Copied from the BEA release schedule (GDP estimates and Personal Income and Outlays share each day). */
const BEA: MacroRelease[] = (
  [
    ["2026-12-23", "Q3 2026, third estimate", "November 2026"],
    ["2027-01-28", "Q4 and year 2026, advance estimate", "December 2026"],
    ["2027-02-25", "Q4 and year 2026, second estimate", "January 2027"],
    ["2027-03-31", "Q4 and year 2026, third estimate", "February 2027"],
    ["2027-04-29", "Q1 2027, advance estimate", "March 2027"],
    ["2027-05-27", "Q1 2027, second estimate", "April 2027"],
    ["2027-06-25", "Q1 2027, third estimate", "May 2027"],
    ["2027-07-29", "Q2 2027, advance estimate", "June 2027"],
    ["2027-08-25", "Q2 2027, second estimate", "July 2027"],
    ["2027-09-30", "Q2 2027, third estimate", "August 2027"],
    ["2027-10-28", "Q3 2027, advance estimate", "September 2027"],
    ["2027-11-24", "Q3 2027, second estimate", "October 2027"],
    ["2027-12-22", "Q3 2027, third estimate", "November 2027"],
  ] as const
).flatMap(([date, gdp, pce]) => [bea("gdp", date, gdp), bea("pce", date, pce)]);

/** Decision days from the ECB Governing Council calendar; published 14:15 Frankfurt time. */
const ECB: MacroRelease[] = (
  [
    ["2027-02-04", "3–4 February 2027"],
    ["2027-03-18", "17–18 March 2027"],
    ["2027-04-29", "28–29 April 2027"],
    ["2027-06-10", "9–10 June 2027"],
    ["2027-07-22", "21–22 July 2027"],
    ["2027-09-09", "8–9 September 2027"],
    ["2027-10-28", "27–28 October 2027"],
    ["2027-12-16", "15–16 December 2027"],
  ] as const
).map(([date, covers]) => ({ id: `ecb-${date}`, kind: "ecb" as const, date, timeEt: newYorkTime(date, "14:15", "Europe/Berlin"), covers }));

/** Last meeting day from the Bank of Japan's 2027 schedule; no fixed time. */
const BOJ: MacroRelease[] = (
  [
    ["2027-01-22", "21–22 January 2027"],
    ["2027-03-18", "17–18 March 2027"],
    ["2027-04-28", "27–28 April 2027"],
    ["2027-06-11", "10–11 June 2027"],
    ["2027-07-22", "21–22 July 2027"],
    ["2027-09-22", "21–22 September 2027"],
    ["2027-10-29", "28–29 October 2027"],
    ["2027-12-17", "16–17 December 2027"],
  ] as const
).map(([date, covers]) => ({ id: `boj-${date}`, kind: "boj" as const, date, timeEt: "", covers }));

export const releases: MacroRelease[] = [...FOMC, ...CPI, ...PPI, ...JOBS, ...BEA, ...ECB, ...BOJ].sort((a, b) =>
  a.date === b.date ? a.timeEt.localeCompare(b.timeEt) : a.date.localeCompare(b.date),
);

/** Local wall time in a time zone → the UTC instant. Handles summer time by looking the offset up for that date. */
function zonedToUtc(date: string, time: string, timeZone: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wanted = Date.UTC(y, m - 1, d, hh, mm);
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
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

/** New York local wall time → the UTC instant. */
export function etToUtc(date: string, timeEt: string): Date {
  return zonedToUtc(date, timeEt, "America/New_York");
}

/** A wall time elsewhere, as "HH:MM" in New York. */
function newYorkTime(date: string, time: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).format(
    zonedToUtc(date, time, timeZone),
  );
}

/** "08:30 EST", or "not fixed" when the publisher sets no time. */
export function etLabel(r: { date: string; timeEt: string }): string {
  return r.timeEt ? `${r.timeEt} ${etZone(r.date, r.timeEt)}` : "not fixed";
}

export function utcLabel(date: string, timeEt: string): string {
  if (!timeEt) return "—";
  const u = etToUtc(date, timeEt);
  return `${String(u.getUTCHours()).padStart(2, "0")}:${String(u.getUTCMinutes()).padStart(2, "0")}`;
}

/** "EST" in winter, "EDT" in summer — as New York shows it on that date. */
export function etZone(date: string, timeEt: string): "EST" | "EDT" {
  const z = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", timeZoneName: "short" })
    .formatToParts(etToUtc(date, timeEt || "12:00"))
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
export function buildIcs(list: MacroRelease[], calName = "Macro releases (ET + UTC)"): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TheCryptoTools//Economic Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(calName)}`,
  ];
  for (const r of list) {
    const meta = KIND_META[r.kind];
    const src = SOURCES[r.kind];
    const day = r.date.replace(/-/g, "");
    let when: string[];
    if (r.timeEt) {
      const start = etToUtc(r.date, r.timeEt);
      when = [`DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 30 * 60_000))}`];
    } else {
      // No fixed time: an all-day entry.
      when = [`DTSTART;VALUE=DATE:${day}`];
    }
    const at = r.timeEt ? `${etLabel(r)} / ${utcLabel(r.date, r.timeEt)} UTC` : "Time not fixed by the publisher";
    lines.push(
      "BEGIN:VEVENT",
      `UID:${r.id}@thecryptotools.com`,
      `DTSTAMP:${stamp(new Date(`${src.checkedOn}T00:00:00Z`))}`,
      ...when,
      `SUMMARY:${esc(["fomc", "ecb", "boj"].includes(r.kind) ? `${meta.name} (${r.covers})` : `${meta.short}: ${r.covers}`)}`,
      `DESCRIPTION:${esc(`${meta.name}. ${at}. Source: ${src.publisher}, ${src.url} (checked ${src.checkedOn}). Dates can change; confirm with the publisher.`)}`,
      `URL:${src.url}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
