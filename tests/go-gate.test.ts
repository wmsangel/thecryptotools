import { beforeAll, describe, expect, it, vi } from "vitest";
import { goUrl } from "@/lib/go-token";
// @ts-ignore — Cloudflare Pages function, plain JS
import { onRequest } from "../functions/go/[[path]].js";

const ORIGIN = "https://thecryptotools.com";
const UA = {
  safariMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  safariIos:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  chromeIos:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.0.0 Mobile/15E148 Safari/604.1",
  chrome:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

async function hit(headers: Record<string, string>) {
  const request = new Request(ORIGIN + goUrl("binance", "exchanges"), { headers });
  const res: Response = await onRequest({ request, params: { path: ["binance"] }, waitUntil: () => {} });
  return res.status;
}

describe("/go gate", () => {
  beforeAll(() => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(null))));
  });

  const webkit = ["safariMac", "safariIos", "chromeIos"] as const;

  it.each(webkit)("%s passes without Sec-Fetch-User when the click is from us", async (k) => {
    const base = { "user-agent": UA[k], "sec-fetch-mode": "navigate" };
    expect(await hit({ ...base, "sec-fetch-site": "same-origin" })).toBe(302);
    expect(await hit({ "user-agent": UA[k], referer: ORIGIN + "/exchanges/" })).toBe(302);
  });

  it.each(webkit)("%s is refused without our Referer or Sec-Fetch-Site", async (k) => {
    expect(await hit({ "user-agent": UA[k] })).toBe(204);
    expect(await hit({ "user-agent": UA[k], "sec-fetch-site": "cross-site", referer: ORIGIN + "/" })).toBe(204);
    expect(await hit({ "user-agent": UA[k], referer: "https://example.com/" })).toBe(204);
  });

  it("Chromium still needs the user gesture", async () => {
    const base = { "user-agent": UA.chrome, "sec-fetch-mode": "navigate", "sec-fetch-site": "same-origin" };
    expect(await hit(base)).toBe(204);
    expect(await hit({ ...base, "sec-fetch-user": "?1" })).toBe(302);
  });

  it("a prefetch from Safari is still refused", async () => {
    expect(
      await hit({ "user-agent": UA.safariIos, "sec-fetch-site": "same-origin", "sec-purpose": "prefetch" }),
    ).toBe(204);
  });
});
