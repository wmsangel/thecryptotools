"use client";

import { useEffect, useState } from "react";
import { fetchMarkets, type MarketQuote } from "@/lib/market/markets-api";
import fng from "@/lib/fear-greed/snapshot.json";

interface Tile { name: string; value: string; pct: number | null; }

const IDS = ["spx", "ndx", "gold", "brent", "us10y", "dxy"];

/** Live strip: BTC/ETH from CoinGecko, markets from /api/markets, Fear & Greed from the daily snapshot. */
export function MarketNow() {
  const [crypto, setCrypto] = useState<Tile[]>([]);
  const [markets, setMarkets] = useState<MarketQuote[]>([]);
  const [asOf, setAsOf] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true")
      .then((r) => r.json())
      .then((d) => {
        const t = (name: string, k: string): Tile[] =>
          typeof d?.[k]?.usd === "number"
            ? [{ name, value: `$${d[k].usd.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, pct: d[k].usd_24h_change ?? null }]
            : [];
        if (live) setCrypto([...t("BTC", "bitcoin"), ...t("ETH", "ethereum")]);
      })
      .catch(() => live && setFailed(true));
    fetchMarkets()
      .then((p) => {
        if (!live) return;
        setMarkets(p.items.filter((i) => IDS.includes(i.id)).sort((a, b) => IDS.indexOf(a.id) - IDS.indexOf(b.id)));
        setAsOf(new Date(p.fetchedAt).toUTCString().slice(17, 22));
      })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);

  const tiles: Tile[] = [
    ...crypto,
    ...markets.map((m) => ({ name: m.name, value: `${m.price.toLocaleString("en-US", { maximumFractionDigits: m.price >= 100 ? 0 : 2 })}${m.unit}`, pct: m.changePct })),
  ];
  const last = fng.data?.[0];

  return (
    <section aria-label="Market now" className="mt-8">
      <h2 className="text-2xl font-extrabold tracking-tight">Market now</h2>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.name} className="card p-3">
            <div className="muted text-xs font-semibold">{t.name}</div>
            <div className="mt-0.5 text-lg font-extrabold tabular-nums">{t.value}</div>
            <div className={`text-sm tabular-nums ${t.pct === null ? "muted" : t.pct >= 0 ? "text-gain" : "text-loss"}`}>
              {t.pct === null ? "no change data" : `${t.pct >= 0 ? "▲" : "▼"} ${Math.abs(t.pct).toFixed(2)}%`}
            </div>
          </div>
        ))}
        {last && (
          <div className="card p-3">
            <div className="muted text-xs font-semibold">Fear &amp; Greed</div>
            <div className="mt-0.5 text-lg font-extrabold tabular-nums">{last.value}/100</div>
            <div className="muted text-sm">{last.classification}</div>
          </div>
        )}
      </div>
      <p className="muted mt-2 text-xs">
        BTC and ETH: CoinGecko (24h change). Indices, gold, Brent, US 10-year yield and DXY: Yahoo Finance delayed quotes
        (change vs previous close){asOf ? `, fetched ${asOf} UTC` : ""}. Fear &amp; Greed: alternative.me, {new Date(fng.updated).toUTCString().slice(5, 16)}.
        {failed ? " Some sources did not answer; their tiles are left out." : ""} ETF flows are not shown: we have no reliable free source for them.
      </p>
    </section>
  );
}
