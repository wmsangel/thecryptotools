/**
 * /api/markets — delayed quotes for the "Markets" tab of the heatmap and the
 * "Market now" strip of the economic calendar.
 *
 * Source: Yahoo Finance public chart endpoint (no key, delayed quotes, no CORS
 * for browsers — hence this server-side proxy). The response is cached at the
 * edge for 5 minutes so one request per symbol per 5 minutes reaches Yahoo no
 * matter how many visitors there are. Nothing is stored and nothing about the
 * visitor is forwarded. If a symbol fails it is simply left out; the page shows
 * "no data" for it instead of an estimate.
 */
const SYMBOLS = [
  { id: "spx", name: "S&P 500", group: "Indices", sym: "^GSPC" },
  { id: "ndx", name: "Nasdaq 100", group: "Indices", sym: "^NDX" },
  { id: "dji", name: "Dow Jones", group: "Indices", sym: "^DJI" },
  { id: "dax", name: "DAX", group: "Indices", sym: "^GDAXI" },
  { id: "ftse", name: "FTSE 100", group: "Indices", sym: "^FTSE" },
  { id: "n225", name: "Nikkei 225", group: "Indices", sym: "^N225" },
  { id: "vix", name: "VIX", group: "Volatility", sym: "^VIX" },
  { id: "gold", name: "Gold", group: "Commodities", sym: "GC=F" },
  { id: "silver", name: "Silver", group: "Commodities", sym: "SI=F" },
  { id: "wti", name: "WTI crude oil", group: "Commodities", sym: "CL=F" },
  { id: "brent", name: "Brent crude oil", group: "Commodities", sym: "BZ=F" },
  { id: "dxy", name: "US Dollar Index (DXY)", group: "Rates & FX", sym: "DX-Y.NYB" },
  { id: "us10y", name: "US 10-year yield", group: "Rates & FX", sym: "^TNX", unit: "%" },
  { id: "eurusd", name: "EUR/USD", group: "Rates & FX", sym: "EURUSD=X" },
  { id: "usdjpy", name: "USD/JPY", group: "Rates & FX", sym: "JPY=X" },
];

async function quote(s) {
  try {
    const r = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s.sym)}?interval=1d&range=5d`,
      { headers: { "User-Agent": "Mozilla/5.0 (compatible; thecryptotools-markets/1.0)" } },
    );
    if (!r.ok) return null;
    const j = await r.json();
    const m = j?.chart?.result?.[0]?.meta;
    if (!m || typeof m.regularMarketPrice !== "number") return null;
    const prev = m.chartPreviousClose ?? m.previousClose;
    const change = typeof prev === "number" && prev > 0 ? ((m.regularMarketPrice - prev) / prev) * 100 : null;
    return {
      id: s.id,
      name: s.name,
      group: s.group,
      unit: s.unit ?? "",
      price: m.regularMarketPrice,
      changePct: change,
      asOf: typeof m.regularMarketTime === "number" ? new Date(m.regularMarketTime * 1000).toISOString() : null,
    };
  } catch {
    return null;
  }
}

export async function onRequestGet({ request, waitUntil }) {
  const cache = caches.default;
  const key = new Request(new URL("/api/markets", request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const items = (await Promise.all(SYMBOLS.map(quote))).filter(Boolean);
  const body = JSON.stringify({ source: "Yahoo Finance (delayed quotes)", fetchedAt: new Date().toISOString(), items });
  const res = new Response(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=300",
      "access-control-allow-origin": "*",
    },
  });
  if (items.length >= 5) waitUntil(cache.put(key, res.clone()));
  return res;
}
