"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { squarify, heatColor } from "@/lib/treemap";
import { fetchMarkets, type MarketsPayload } from "@/lib/market/markets-api";
import { track } from "@/lib/analytics";

type Frame = "1h" | "24h" | "7d";
type Tab = "crypto" | "markets";

interface Row {
  id: string;
  symbol: string;
  name: string;
  image: string;
  rank: number;
  price: number;
  marketCap: number;
  ch: Record<Frame, number | null>;
}

const REFRESH_MS = 60_000;

async function fetchRows(): Promise<Row[]> {
  const res = await fetch(
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&price_change_percentage=1h,24h,7d",
  );
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
  const data = (await res.json()) as Array<Record<string, unknown>>;
  const n = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);
  return data.map((c) => ({
    id: String(c.id ?? ""),
    symbol: String(c.symbol ?? "").toUpperCase(),
    name: String(c.name ?? ""),
    image: String(c.image ?? ""),
    rank: Number(c.market_cap_rank ?? 0),
    price: Number(c.current_price ?? 0),
    marketCap: Number(c.market_cap ?? 0),
    ch: {
      "1h": n(c.price_change_percentage_1h_in_currency),
      "24h": n(c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h),
      "7d": n(c.price_change_percentage_7d_in_currency),
    },
  }));
}

function fmtPct(v: number | null): string {
  if (v === null) return "n/a";
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}
function fmtPrice(p: number): string {
  const d = p >= 1000 ? 0 : p >= 1 ? 2 : p >= 0.01 ? 4 : 6;
  return p.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: d, maximumFractionDigits: d });
}
function fmtCap(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 });
}

const FRAMES: { id: Frame; label: string }[] = [
  { id: "1h", label: "1h" },
  { id: "24h", label: "24h" },
  { id: "7d", label: "7d" },
];

function Btn({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
        on ? "border-brand bg-brand text-white" : "border-line bg-surface hover:border-brand"
      }`}
    >
      {children}
    </button>
  );
}

export function CryptoHeatmap({ slugs }: { slugs: Record<string, string> }) {
  const [tab, setTab] = useState<Tab>("crypto");
  const [frame, setFrame] = useState<Frame>("24h");
  const [count, setCount] = useState<50 | 100>(50);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [updated, setUpdated] = useState("");
  const [markets, setMarkets] = useState<MarketsPayload | null>(null);
  const [marketsError, setMarketsError] = useState(false);
  const [hover, setHover] = useState<Row | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 960, h: 560 });

  useEffect(() => {
    track("tool_used", { tool_slug: "crypto-heatmap", action: "view", tool_category: "market" });
  }, []);

  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const r = await fetchRows();
        if (live && r.length) {
          setRows(r);
          setError(false);
          setUpdated(new Date().toLocaleTimeString());
        }
      } catch {
        if (live) setError(true);
      }
    };
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (tab !== "markets" || markets) return;
    fetchMarkets().then(setMarkets).catch(() => setMarketsError(true));
  }, [tab, markets]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setSize({ w, h: w < 640 ? Math.round(w * 1.25) : Math.round(Math.min(640, w * 0.6)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tiles = useMemo(() => {
    if (!rows) return [];
    const list = rows.slice(0, count).filter((r) => r.ch[frame] !== null);
    return squarify(list.map((r) => ({ item: r, value: r.marketCap })), size.w, size.h);
  }, [rows, count, frame, size]);

  const choose = useCallback((action: string, fn: () => void) => {
    fn();
    track("tool_used", { tool_slug: "crypto-heatmap", action, tool_category: "market" });
  }, []);

  const marketsByGroup = useMemo(() => {
    const m = new Map<string, MarketsPayload["items"]>();
    for (const i of markets?.items ?? []) m.set(i.group, [...(m.get(i.group) ?? []), i]);
    return [...m.entries()];
  }, [markets]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Btn on={tab === "crypto"} onClick={() => choose("tab-crypto", () => setTab("crypto"))}>Crypto</Btn>
        <Btn on={tab === "markets"} onClick={() => choose("tab-markets", () => setTab("markets"))}>Markets</Btn>
        {tab === "crypto" && (
          <>
            <span className="mx-2 hidden h-6 w-px bg-line sm:block" aria-hidden />
            {FRAMES.map((f) => (
              <Btn key={f.id} on={frame === f.id} onClick={() => choose(`frame-${f.id}`, () => setFrame(f.id))}>{f.label}</Btn>
            ))}
            <span className="mx-2 hidden h-6 w-px bg-line sm:block" aria-hidden />
            <Btn on={count === 50} onClick={() => choose("top-50", () => setCount(50))}>Top 50</Btn>
            <Btn on={count === 100} onClick={() => choose("top-100", () => setCount(100))}>Top 100</Btn>
          </>
        )}
      </div>

      {tab === "crypto" && (
        <>
          <div
            ref={boxRef}
            className="relative mt-4 w-full overflow-hidden rounded-xl border border-line bg-surface"
            style={{ height: size.h }}
            role="img"
            aria-label={`Crypto market heatmap, top ${count} coins by market cap, ${frame} price change`}
          >
            {!rows && !error && <div className="muted absolute inset-0 grid place-items-center text-sm">Loading live data…</div>}
            {error && !rows && <div className="absolute inset-0 grid place-items-center px-4 text-center text-sm">Live data from CoinGecko is unavailable right now. Try again in a minute.</div>}
            {tiles.map((t) => {
              const r = t.item;
              const v = r.ch[frame] as number;
              const big = t.w > 90 && t.h > 62;
              const mid = t.w > 52 && t.h > 36;
              const slug = slugs[r.id];
              const inner = (
                <div
                  className="flex h-full w-full flex-col items-center justify-center gap-0.5 overflow-hidden text-center leading-tight text-white"
                  style={{ background: heatColor(v, frame === "1h" ? 1.5 : frame === "24h" ? 5 : 12) }}
                >
                  {mid && <span className={`font-extrabold ${big ? "text-base sm:text-xl" : "text-xs"}`}>{r.symbol}</span>}
                  {mid && <span className={`tabular-nums ${big ? "text-sm" : "text-[11px]"} opacity-95`}>{fmtPct(v)}</span>}
                  {big && t.h > 90 && <span className="text-[11px] opacity-80">{fmtPrice(r.price)}</span>}
                </div>
              );
              const style = { position: "absolute" as const, left: t.x, top: t.y, width: t.w, height: t.h, padding: 1 };
              const common = {
                style,
                onMouseEnter: () => setHover(r),
                onMouseLeave: () => setHover(null),
                title: `${r.name} (${r.symbol}) ${fmtPct(v)} · ${fmtPrice(r.price)} · cap ${fmtCap(r.marketCap)}`,
              };
              return slug ? (
                <Link key={r.id} href={`/coins/${slug}/`} {...common} onClick={() => track("cta_click", { placement: "heatmap-tile" })}>
                  {inner}
                </Link>
              ) : (
                <div key={r.id} {...common}>{inner}</div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1" aria-label="Colour scale">
              <span className="muted">Down</span>
              {[-5, -3, -1, 0, 1, 3, 5].map((p) => (
                <span key={p} className="h-3 w-7 rounded-sm" style={{ background: heatColor(p) }} />
              ))}
              <span className="muted">Up</span>
            </div>
            <div className="muted min-h-[1rem]">
              {hover
                ? `${hover.name} · #${hover.rank} · ${fmtPrice(hover.price)} · cap ${fmtCap(hover.marketCap)} · ${frame} ${fmtPct(hover.ch[frame])}`
                : "Tile size = market cap · colour = price change"}
            </div>
            <div className="muted">CoinGecko · refreshed {updated || "…"}</div>
          </div>
        </>
      )}

      {tab === "markets" && (
        <div className="mt-4">
          {!markets && !marketsError && <p className="muted text-sm">Loading delayed quotes…</p>}
          {marketsError && <p className="text-sm">Delayed market quotes are unavailable right now. Try again in a few minutes.</p>}
          {marketsByGroup.map(([group, items]) => (
            <section key={group} className="mb-5">
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide muted">{group}</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((i) => (
                  <div
                    key={i.id}
                    className="rounded-xl p-4 text-white"
                    style={{ background: i.changePct === null ? "hsl(220 12% 34%)" : heatColor(i.changePct, 2) }}
                  >
                    <div className="text-sm font-semibold opacity-95">{i.name}</div>
                    <div className="mt-1 text-xl font-extrabold tabular-nums">
                      {i.price.toLocaleString("en-US", { maximumFractionDigits: i.price >= 100 ? 0 : 3 })}
                      {i.unit}
                    </div>
                    <div className="tabular-nums text-sm">{fmtPct(i.changePct)} vs prior close</div>
                  </div>
                ))}
              </div>
            </section>
          ))}
          {markets && (
            <p className="muted text-xs">
              Source: {markets.source}, fetched {new Date(markets.fetchedAt).toUTCString().slice(5, 25)} UTC. Quotes are delayed and
              refreshed at most every five minutes. A tile is missing when the source returned no value for it.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
