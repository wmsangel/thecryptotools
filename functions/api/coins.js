/**
 * /api/coins — top-100 coin table for the heatmap, proxied from the CoinGecko
 * public API so the browser never talks to CoinGecko itself (its free tier
 * rate-limits browsers and blocks cross-origin calls from some networks).
 *
 * Two edge cache entries:
 *   fresh — 3 minutes: serves almost every visitor, one upstream call per 3 min.
 *   last  — 24 hours: the last successful answer. When CoinGecko refuses, this is
 *           returned with stale:true and its original fetchedAt, so the page can
 *           show the real age of the numbers. Nothing is ever invented: with no
 *           cached answer and no upstream answer the endpoint returns 503.
 */
const UPSTREAM =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&price_change_percentage=1h,24h,7d";

const json = (body, status, cacheControl) =>
  new Response(body, {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheControl,
      "access-control-allow-origin": "*",
    },
  });

export async function onRequestGet({ request, waitUntil }) {
  const cache = caches.default;
  const freshKey = new Request(new URL("/api/coins?k=fresh", request.url).toString());
  const lastKey = new Request(new URL("/api/coins?k=last", request.url).toString());

  const hit = await cache.match(freshKey);
  if (hit) return hit;

  let why = "none";
  try {
    const r = await fetch(UPSTREAM, {
      headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; thecryptotools-heatmap/1.0)" },
    });
    if (!r.ok) {
      why = `upstream ${r.status}`;
      throw new Error(why);
    }
    const data = await r.json();
    if (!Array.isArray(data) || data.length < 20) throw new Error("upstream shape");
    const body = JSON.stringify({
      source: "CoinGecko",
      fetchedAt: new Date().toISOString(),
      stale: false,
      coins: data,
    });
    waitUntil(cache.put(freshKey, json(body, 200, "public, max-age=180")));
    waitUntil(cache.put(lastKey, json(body, 200, "public, max-age=86400")));
    return json(body, 200, "public, max-age=180");
  } catch (e) {
    if (why === "none") why = String(e && e.message ? e.message : e).slice(0, 80);
    const last = await cache.match(lastKey);
    if (last) {
      const o = await last.json();
      return json(JSON.stringify({ ...o, stale: true }), 200, "public, max-age=30");
    }
    return json(JSON.stringify({ error: "unavailable", detail: why }), 503, "no-store");
  }
}
