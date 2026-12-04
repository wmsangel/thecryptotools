import { describe, expect, it } from "vitest";
import { exchangesForCountry, platformLink } from "@/lib/affiliate";
import { platforms } from "@/lib/platforms";

const US_BLOCKED = [
  "binance",
  "bybit",
  "okx",
  "kucoin",
  "mexc",
  "gate-io",
  "htx",
  "bitfinex",
  "bitget",
  "crypto-com",
];

describe("platforms.ts", () => {
  it("every platform slug is unique", () => {
    const slugs = platforms.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every platform has a name and a url", () => {
    for (const p of platforms) {
      expect(p.name.trim().length, p.slug).toBeGreaterThan(0);
      expect(p.url.trim().length, p.slug).toBeGreaterThan(0);
      expect(p.url, p.slug).toMatch(/^https?:\/\//);
    }
  });
});

describe("affiliate.platformLink / exchangesForCountry", () => {
  it("platformLink returns /go/<slug> + sponsored=true exactly for referral URLs", () => {
    for (const p of platforms) {
      const link = platformLink(p);
      if (link.sponsored) {
        expect(link.href).toBe(`/go/${p.slug}`);
      } else {
        expect(link.href).toBe(p.url);
        expect(link.href.startsWith("/go/")).toBe(false);
      }
    }
  });

  it('exchangesForCountry("US") never returns blocked overseas venues', () => {
    const list = exchangesForCountry("US", 20);
    const blocked = new Set(US_BLOCKED);
    for (const p of list) {
      expect(blocked.has(p.slug), p.slug).toBe(false);
    }
  });
});
