import { describe, expect, it } from "vitest";
import { CHECKED_ON, SOURCES, buildIcs, etToUtc, etZone, releases, utcLabel, weekday } from "@/lib/macro/releases";

describe("macro releases", () => {
  it("converts New York time to UTC across EST and EDT", () => {
    // 13 Jan 2027 08:30 EST = 13:30 UTC; 14 Jul 2027 08:30 EDT = 12:30 UTC.
    expect(utcLabel("2027-01-13", "08:30")).toBe("13:30");
    expect(utcLabel("2027-07-14", "08:30")).toBe("12:30");
    // FOMC 9 Dec 2026 14:00 EST = 19:00 UTC; 28 Jul 2027 14:00 EDT = 18:00 UTC.
    expect(utcLabel("2026-12-09", "14:00")).toBe("19:00");
    expect(utcLabel("2027-07-28", "14:00")).toBe("18:00");
    expect(etZone("2027-01-13", "08:30")).toBe("EST");
    expect(etZone("2027-07-14", "08:30")).toBe("EDT");
  });
  it("handles the DST switch days (14 Mar 2027 in the US)", () => {
    expect(utcLabel("2027-03-12", "08:30")).toBe("13:30"); // Friday before: EST
    expect(utcLabel("2027-03-17", "14:00")).toBe("18:00"); // after: EDT
    expect(etToUtc("2027-04-13", "08:30").toISOString()).toBe("2027-04-13T12:30:00.000Z");
  });
  it("has unique ids and valid, sorted, weekday dates", () => {
    expect(new Set(releases.map((r) => r.id)).size).toBe(releases.length);
    const sorted = [...releases].sort((a, b) => a.date.localeCompare(b.date));
    expect(releases.map((r) => r.date)).toEqual(sorted.map((r) => r.date));
    for (const r of releases) {
      expect(r.date >= CHECKED_ON, r.id).toBe(true);
      expect(["Mon", "Tue", "Wed", "Thu", "Fri"], r.id).toContain(weekday(r.date));
    }
  });
  it("every kind has a source with an https url and a publisher", () => {
    for (const k of new Set(releases.map((r) => r.kind))) {
      expect(SOURCES[k].url.startsWith("https://")).toBe(true);
      expect(SOURCES[k].publisher.length).toBeGreaterThan(3);
    }
  });
  it("FOMC decisions fall on the second meeting day (Tue/Wed) and counts match the publishers", () => {
    const f = releases.filter((r) => r.kind === "fomc");
    expect(f.length).toBe(9);
    for (const r of f) expect(["Tue", "Wed"]).toContain(weekday(r.date));
    expect(releases.filter((r) => r.kind === "cpi").length).toBe(13);
    expect(releases.filter((r) => r.kind === "ppi").length).toBe(13);
    expect(releases.filter((r) => r.kind === "jobs").length).toBe(12);
  });
  it("builds a valid-looking ICS with one VEVENT per release and no placeholder words", () => {
    const ics = buildIcs(releases);
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
    expect(ics.split("BEGIN:VEVENT").length - 1).toBe(releases.length);
    expect(ics).toContain("DTSTART:20270113T133000Z");
    expect(/lorem|todo|fixme|tbd|placeholder|coming soon/i.test(ics)).toBe(false);
  });
});
