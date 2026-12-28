/**
 * Appends the days missing since each series' `end` to public/data/history/<slug>.json
 * and rewrites history-index.ts. Unlike generate-history.mjs it never deletes a file
 * and never shortens a series: a source that does not answer leaves that coin as it was.
 *
 *   npm run history:extend
 */
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "data", "history");
const TMP = path.join(ROOT, ".next", "cache", "history-coins");
const DAY = 86_400_000;
const require = createRequire(import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
/** Today's candle is still open, so the last day we store is yesterday (UTC). */
const lastClosed = Math.floor(Date.now() / DAY) - 1;

function loadCoins() {
  execFileSync(
    path.join(ROOT, "node_modules", ".bin", "tsc"),
    ["src/lib/coins/registry.ts", "--outDir", TMP, "--rootDir", "src/lib/coins",
     "--module", "commonjs", "--target", "es2020", "--moduleResolution", "node", "--skipLibCheck"],
    { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] },
  );
  return require(path.join(TMP, "registry.js")).coins;
}

async function getJson(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "history-updater/1.0" }, signal: AbortSignal.timeout(20000) });
      if (res.status === 429) { await sleep(8000 * (attempt + 1)); continue; }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      await sleep(1500);
    }
  }
  return null;
}

/** [utcDay, close][] from `fromDay` on, from the source the series was built from. */
async function fetchSince(source, coin, fromDay) {
  const start = fromDay * DAY;
  if (source === "Binance" && coin.binance) {
    const rows = await getJson(`https://api.binance.com/api/v3/klines?symbol=${coin.binance}&interval=1d&startTime=${start}&limit=1000`);
    return Array.isArray(rows) ? rows.map((r) => [Math.floor(r[0] / DAY), Number(r[4])]) : [];
  }
  if (source === "Bitstamp") {
    const j = await getJson(`https://www.bitstamp.net/api/v2/ohlc/${coin.symbol.toLowerCase()}usd/?step=86400&limit=1000&start=${start / 1000}`);
    return (j?.data?.ohlc ?? []).map((r) => [Math.floor(Number(r.timestamp) / 86400), Number(r.close)]);
  }
  await sleep(6000); // CoinGecko public rate limit
  const j = await getJson(`https://api.coingecko.com/api/v3/coins/${coin.coingeckoId}/market_chart?vs_currency=usd&days=365`);
  return (j?.prices ?? []).map(([t, p]) => [Math.floor(t / DAY), Number(p)]);
}

const coins = loadCoins();
const index = [];
let extended = 0;
const stale = [];
for (const coin of coins) {
  const file = path.join(OUT, `${coin.slug}.json`);
  let h;
  try { h = JSON.parse(await readFile(file, "utf8")); } catch { continue; }
  const endDay = Math.floor(Date.parse(`${h.end}T00:00:00Z`) / DAY);
  if (endDay < lastClosed) {
    const byDay = new Map();
    for (const [d, p] of await fetchSince(h.source, coin, endDay + 1)) {
      if (d > endDay && d <= lastClosed && Number.isFinite(p) && p > 0) byDay.set(d, p);
    }
    const last = byDay.size ? Math.max(...byDay.keys()) : endDay;
    // A hole longer than a week means the source stopped or renamed the pair: do not paint it flat.
    let prev = endDay, gap = 0;
    for (const d of [...byDay.keys()].sort((a, b) => a - b)) { gap = Math.max(gap, d - prev); prev = d; }
    if (byDay.size && gap <= 7) {
      let carried = h.prices[h.prices.length - 1];
      for (let d = endDay + 1; d <= last; d++) {
        carried = byDay.get(d) ?? carried;
        h.prices.push(Number(carried.toPrecision(6)));
      }
      h.end = iso(last * DAY);
      await writeFile(file, JSON.stringify(h));
      extended++;
    }
    await sleep(250);
  }
  if (Math.floor(Date.parse(`${h.end}T00:00:00Z`) / DAY) < lastClosed - 3) stale.push(`${coin.slug} (${h.end}, ${h.source})`);
  index.push({ slug: coin.slug, symbol: coin.symbol, source: h.source, start: h.start, end: h.end, days: h.prices.length });
}

await writeFile(path.join(OUT, "index.json"), JSON.stringify(index));
const tsFile = path.join(ROOT, "src", "lib", "backtest", "history-index.ts");
let ts = await readFile(tsFile, "utf8");
ts = ts
  .replace(/export const historyIndex: HistoryMeta\[\] = [\s\S]*?\n\];/, () => `export const historyIndex: HistoryMeta[] = ${JSON.stringify(index, null, 2)};`)
  .replace(/export const historyThrough: string = [^\n]*;/, () => `export const historyThrough: string = ${JSON.stringify(index.map((h) => h.end).sort().pop() ?? "")};`);
await writeFile(tsFile, ts);
await rm(TMP, { recursive: true, force: true });
console.log(`extend-history: ${extended} extended, ${index.length} indexed; still stale: ${stale.join(", ") || "none"}`);
