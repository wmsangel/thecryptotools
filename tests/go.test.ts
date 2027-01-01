import { describe, expect, it } from "vitest";
import { goProps } from "@/lib/go-link";
import { GO_TOKEN_TTL_S, goSig, goTokenValid, goUrl } from "@/lib/go-token";
import { platforms } from "@/lib/platforms";
import goMap from "@/lib/go-map.generated.json";

/** Manual /go offers that live outside platforms.ts (see scripts/build-go-redirects.ts EXTRA). */
const MANUAL_OFFER_SLUGS = new Set(["commodity-radar", "2ndnumber", "ishosting", "protonvpn", "expressvpn", "amazon"]);

describe("go-token signed round-trip", () => {
  const id = "binance";
  const slug = "exchanges";
  const now = Date.UTC(2026, 11, 4, 12, 0, 0); // fixed clock

  it("accepts a freshly signed token", () => {
    const url = goUrl(id, slug, undefined, now);
    const u = new URL(url, "https://thecryptotools.com");
    expect(u.pathname).toBe(`/go/${id}`);
    expect(
      goTokenValid(id, slug, "", u.searchParams.get("t"), u.searchParams.get("k"), now),
    ).toBe(true);
  });

  it("rejects a tampered id", () => {
    const url = goUrl(id, slug, undefined, now);
    const u = new URL(url, "https://thecryptotools.com");
    expect(
      goTokenValid("bybit", slug, "", u.searchParams.get("t"), u.searchParams.get("k"), now),
    ).toBe(false);
  });

  it("rejects a tampered slug", () => {
    const t = Math.floor(now / 1000).toString(36);
    const k = goSig(id, slug, t, "");
    expect(goTokenValid(id, "other-placement", "", t, k, now)).toBe(false);
  });

  it("rejects a tampered time component that breaks the signature", () => {
    const t = Math.floor(now / 1000).toString(36);
    const k = goSig(id, slug, t, "");
    // Same signature but wrong t string → fail.
    const otherT = Math.floor(now / 1000 + 1).toString(36);
    expect(goTokenValid(id, slug, "", otherT, k, now + 1000)).toBe(false);
  });

  it("rejects an expired token (>15 min)", () => {
    const url = goUrl(id, slug, undefined, now);
    const u = new URL(url, "https://thecryptotools.com");
    const later = now + (GO_TOKEN_TTL_S + 60) * 1000;
    expect(
      goTokenValid(id, slug, "", u.searchParams.get("t"), u.searchParams.get("k"), later),
    ).toBe(false);
  });
});

describe("goProps()", () => {
  it('returns href="#" with data-go / data-go-s and no partner URL', () => {
    const props = goProps("binance", "tool-cta");
    expect(props.href).toBe("#");
    expect(props["data-go"]).toBe("binance");
    expect(props["data-go-s"]).toBe("tool-cta");
    expect(props.rel).toContain("sponsored");
    const blob = JSON.stringify(props);
    expect(blob).not.toMatch(/https?:\/\//);
    expect(blob).not.toContain("/go/");
    expect(blob).not.toMatch(/binance\.com|bybit\.com|tp\.media|indoleads/i);
  });
});

describe("go-map.generated.json", () => {
  const platformSlugs = new Set(platforms.map((p) => p.slug));

  it("every key is a known platform slug or a manual offer", () => {
    for (const key of Object.keys(goMap)) {
      const ok = platformSlugs.has(key) || MANUAL_OFFER_SLUGS.has(key);
      expect(ok, `unknown go-map key: ${key}`).toBe(true);
    }
  });

  it("every destination URL is https and never contains /go/", () => {
    for (const [key, entry] of Object.entries(goMap) as [string, { u?: string; n: string }][]) {
      if (!entry.u) {
        // amazon has no fixed URL (built per click)
        expect(key).toBe("amazon");
        continue;
      }
      expect(entry.u.startsWith("https://"), key).toBe(true);
      expect(entry.u.includes("/go/"), key).toBe(false);
    }
  });
});
