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

const PAPRIKA = "https://api.coinpaprika.com/v1/tickers?quotes=USD";

/**
 * Second source, used only when CoinGecko refuses (its free tier answers 429 to
 * shared cloud addresses). CoinPaprika needs no key and returns the same fields;
 * it is mapped to the CoinGecko row shape and labelled as its own source in the
 * payload so the page never claims CoinGecko data it did not get. It carries no
 * logo images, so tiles simply have none in this mode.
 */
async function fromPaprika() {
  const r = await fetch(PAPRIKA, { headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; thecryptotools-heatmap/1.0)" } });
  if (!r.ok) throw new Error(`paprika ${r.status}`);
  const all = await r.json();
  if (!Array.isArray(all)) throw new Error("paprika shape");
  const num = (v) => (typeof v === "number" && isFinite(v) ? v : null);
  const top = all
    .map((c) => ({ c, q: c && c.quotes && c.quotes.USD }))
    .filter((x) => x.q && num(x.q.market_cap) > 0 && num(x.q.price) !== null)
    .sort((a, b) => b.q.market_cap - a.q.market_cap)
    .slice(0, 100);
  if (top.length < 20) throw new Error("paprika short");
  return top.map(({ c, q }, i) => ({
    id: String(c.id).replace(/^[^-]+-/, ""),
    symbol: String(c.symbol || "").toLowerCase(),
    name: c.name,
    image: "",
    market_cap_rank: i + 1,
    current_price: q.price,
    market_cap: q.market_cap,
    price_change_percentage_1h_in_currency: num(q.percent_change_1h),
    price_change_percentage_24h_in_currency: num(q.percent_change_24h),
    price_change_percentage_7d_in_currency: num(q.percent_change_7d),
  }));
}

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
    return await respond(data, "CoinGecko");
  } catch (e) {
    if (why === "none") why = String(e && e.message ? e.message : e).slice(0, 80);
    try {
      return await respond(await fromPaprika(), "CoinPaprika (CoinGecko is rate-limiting)");
    } catch (e2) {
      why += `; ${String(e2 && e2.message ? e2.message : e2).slice(0, 60)}`;
    }
    const last = await cache.match(lastKey);
    if (last) {
      const o = await last.json();
      return json(JSON.stringify({ ...o, stale: true }), 200, "public, max-age=30");
    }
    return json(JSON.stringify({ error: "unavailable", detail: why }), 503, "no-store");
  }

  async function respond(data, source) {
    const body = JSON.stringify({
      source,
      fetchedAt: new Date().toISOString(),
      stale: false,
      coins: data,
    });
    waitUntil(cache.put(freshKey, json(body, 200, "public, max-age=180")));
    waitUntil(cache.put(lastKey, json(body, 200, "public, max-age=86400")));
    return json(body, 200, "public, max-age=180");
  }
}
