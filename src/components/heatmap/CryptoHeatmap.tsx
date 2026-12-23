"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
const OTHERS = "__others";

interface CoinsPayload {
  source?: string;
  fetchedAt: string;
  stale: boolean;
  coins: Array<Record<string, unknown>>;
}

function toRows(data: Array<Record<string, unknown>>): Row[] {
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

/**
 * Our own edge endpoint first (cached, keeps the last good answer when CoinGecko
 * refuses). Only if that is unreachable do we try CoinGecko straight from the
 * browser, so a Functions outage does not blank the page.
 */
async function loadCoins(): Promise<CoinsPayload> {
  try {
    const res = await fetch("/api/coins");
    if (res.ok) {
      const j = (await res.json()) as CoinsPayload;
      if (Array.isArray(j.coins) && j.coins.length) return j;
    }
  } catch {
    /* fall through to the direct call */
  }
  const res = await fetch(
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&price_change_percentage=1h,24h,7d",
  );
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
  return { source: "CoinGecko", fetchedAt: new Date().toISOString(), stale: false, coins: (await res.json()) as Array<Record<string, unknown>> };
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
const pctClass = (v: number | null) => (v === null ? "muted" : v >= 0 ? "text-gain" : "text-loss");

/** Tokenised real-world assets are not ordinary coins; say so on the tile and in the card. */
function rwaNote(r: Row): string | null {
  return /heloc/i.test(r.id + r.symbol)
    ? "Tokenised real-world asset (a home-equity line of credit), not an ordinary cryptocurrency. Its price tracks the loan product, not market speculation."
    : null;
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
      className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-ink)] ${
        on
          ? "border-brand-500 bg-brand-500/20 text-brand-ink ring-1 ring-brand-500"
          : "border-[var(--border)] bg-[var(--bg-elevated)] hover:border-brand-500/70 hover:bg-brand-500/10 hover:text-brand-ink"
      }`}
    >
      {children}
    </button>
  );
}

export function CryptoHeatmap({ slugs }: { slugs: Record<string, string> }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("crypto");
  const [frame, setFrame] = useState<Frame>("24h");
  const [count, setCount] = useState<50 | 100>(50);
  const [query, setQuery] = useState("");
  const [zoomOthers, setZoomOthers] = useState(false);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<string>("");
  const [stale, setStale] = useState(false);
  const [source, setSource] = useState("CoinGecko");
  const [markets, setMarkets] = useState<MarketsPayload | null>(null);
  const [marketsError, setMarketsError] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 960, h: 560 });
  const pointer = useRef<string>("mouse");
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverEvt = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    track("tool_used", { tool_slug: "crypto-heatmap", action: "view", tool_category: "market" });
  }, []);

  // One request feeds every button: frame, count and tab switches only re-slice
  // the rows already in memory. A failed refresh never clears the drawn map.
  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const p = await loadCoins();
        const r = toRows(p.coins);
        if (live && r.length) {
          setRows(r);
          setFetchedAt(p.fetchedAt);
          setStale(Boolean(p.stale));
          setSource(p.source || "CoinGecko");
          setError(false);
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

  const loadMarkets = useCallback(() => {
    setMarketsError(false);
    fetchMarkets().then(setMarkets).catch(() => setMarketsError(true));
  }, []);
  useEffect(() => {
    if (tab === "markets" && !markets) loadMarkets();
  }, [tab, markets, loadMarkets]);

  // The map box stays mounted when the Markets tab is open (it is only hidden),
  // so the observer keeps its element and a zero-width reading while hidden is
  // ignored instead of collapsing the map.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (w <= 0) return;
      setSize({ w, h: w < 640 ? Math.max(420, Math.round(w * 1.3)) : Math.max(380, Math.round(Math.min(640, w * 0.6))) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const q = query.trim().toLowerCase();

  const { tiles, smallCount } = useMemo(() => {
    if (!rows) return { tiles: [], smallCount: 0 };
    const list = rows.slice(0, count).filter((r) => r.ch[frame] !== null && r.marketCap > 0);
    const full = squarify(list.map((r) => ({ item: r, value: r.marketCap })), size.w, size.h);
    const isSmall = (t: { w: number; h: number }) => t.w < 64 || t.h < 44;
    const small = full.filter(isSmall).map((t) => t.item);
    if (small.length < 4) return { tiles: full, smallCount: 0 };
    if (zoomOthers) {
      return { tiles: squarify(small.map((r) => ({ item: r, value: r.marketCap })), size.w, size.h), smallCount: small.length };
    }
    const smallIds = new Set(small.map((r) => r.id));
    const big = list.filter((r) => !smallIds.has(r.id));
    const cap = small.reduce((a, r) => a + r.marketCap, 0);
    const avg = (f: Frame) => {
      const w = small.filter((r) => r.ch[f] !== null);
      const c = w.reduce((a, r) => a + r.marketCap, 0);
      return c > 0 ? w.reduce((a, r) => a + (r.ch[f] as number) * r.marketCap, 0) / c : null;
    };
    const others: Row = {
      id: OTHERS,
      symbol: `+${small.length}`,
      name: `${small.length} smaller coins`,
      image: "",
      rank: 0,
      price: 0,
      marketCap: cap,
      ch: { "1h": avg("1h"), "24h": avg("24h"), "7d": avg("7d") },
    };
    const items = [...big, others].map((r) => ({ item: r, value: r.marketCap }));
    return { tiles: squarify(items, size.w, size.h), smallCount: small.length };
  }, [rows, count, frame, size, zoomOthers]);

  const choose = useCallback((action: string, fn: () => void) => {
    fn();
    setActive(null);
    track("tool_used", { tool_slug: "crypto-heatmap", action, tool_category: "market" });
  }, []);

  const select = useCallback((id: string | null, how: "hover" | "tap") => {
    setActive(id);
    if (!id) return;
    if (hoverEvt.current) clearTimeout(hoverEvt.current);
    // One event per settled look (1s), not one per tile the cursor crosses.
    hoverEvt.current = setTimeout(
      () => track("tool_used", { tool_slug: "crypto-heatmap", action: how === "tap" ? "tile-tap" : "tile-hover", tool_category: "market" }),
      1000,
    );
  }, []);

  const keepCard = () => leaveTimer.current && clearTimeout(leaveTimer.current);
  const dropCard = () => {
    keepCard();
    leaveTimer.current = setTimeout(() => setActive(null), 160);
  };

  const marketsByGroup = useMemo(() => {
    const m = new Map<string, MarketsPayload["items"]>();
    for (const i of markets?.items ?? []) m.set(i.group, [...(m.get(i.group) ?? []), i]);
    return [...m.entries()];
  }, [markets]);

  const activeTile = tiles.find((t) => t.item.id === active) ?? null;
  const card = (() => {
    if (!activeTile) return null;
    const r = activeTile.item;
    const W = 248;
    const H = r.id === OTHERS ? 150 : 232;
    let left = activeTile.x + activeTile.w + 8;
    if (left + W > size.w) left = activeTile.x - W - 8;
    if (left < 4) left = Math.max(4, Math.min(size.w - W - 4, activeTile.x + activeTile.w / 2 - W / 2));
    let top = activeTile.y + activeTile.h / 2 - H / 2;
    top = Math.max(4, Math.min(size.h - H - 4, top));
    return { r, left, top, W };
  })();

  const matches = (r: Row) => !q || r.name.toLowerCase().includes(q) || r.symbol.toLowerCase().includes(q);
  const open = (r: Row) => {
    const slug = slugs[r.id];
    if (!slug) return;
    track("cta_click", { placement: "heatmap-tile" });
    router.push(`/coins/${slug}/`);
  };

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
            <Btn on={count === 50} onClick={() => choose("top-50", () => { setCount(50); setZoomOthers(false); })}>Top 50</Btn>
            <Btn on={count === 100} onClick={() => choose("top-100", () => { setCount(100); setZoomOthers(false); })}>Top 100</Btn>
            <label className="ml-auto block w-full sm:w-52">
              <span className="sr-only">Find a coin</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a coin…"
                className="input-field !py-1.5 text-sm"
              />
            </label>
          </>
        )}
      </div>

      <div className={tab === "crypto" ? "" : "hidden"}>
        {zoomOthers && (
          <button
            type="button"
            onClick={() => choose("others-back", () => setZoomOthers(false))}
            className="mt-3 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-semibold hover:border-brand-500/70 hover:text-brand-ink"
          >
            ← Back to the full map
          </button>
        )}
        <div
          ref={boxRef}
          className="relative mt-4 w-full overflow-hidden rounded-2xl border border-line bg-surface"
          style={{ height: size.h, minHeight: 380 }}
          role="group"
          aria-label={`Crypto market heatmap, top ${count} coins by market cap, ${frame} price change`}
          onClick={(e) => e.target === e.currentTarget && setActive(null)}
        >
          {!rows && !error && <div className="muted absolute inset-0 grid place-items-center text-sm">Loading live data…</div>}
          {error && !rows && (
            <div className="absolute inset-0 grid place-items-center px-4 text-center text-sm">
              Coin data is unavailable right now. The map will fill in as soon as the source answers.
            </div>
          )}
          {tiles.map((t) => {
            const r = t.item;
            const v = r.ch[frame];
            const isOthers = r.id === OTHERS;
            const hit = matches(r);
            const logo = t.w > 70 && t.h > 56 ? 26 : t.w > 48 && t.h > 40 ? 16 : 0;
            const big = t.w > 90 && t.h > 62;
            const mid = t.w > 52 && t.h > 36;
            const isActive = active === r.id;
            return (
              <div
                key={r.id}
                role="button"
                tabIndex={0}
                aria-label={`${r.name}${isOthers ? "" : ` (${r.symbol})`}, ${frame} ${fmtPct(v)}${isOthers ? ", click to zoom in" : ""}`}
                onPointerDown={(e) => { pointer.current = e.pointerType; }}
                onPointerEnter={(e) => { pointer.current = e.pointerType; if (e.pointerType === "mouse") { keepCard(); select(r.id, "hover"); } }}
                onPointerLeave={(e) => e.pointerType === "mouse" && dropCard()}
                onFocus={() => select(r.id, "hover")}
                onClick={() => {
                  if (isOthers) return choose("others-zoom", () => setZoomOthers(true));
                  if (pointer.current === "mouse" && slugs[r.id]) return open(r);
                  select(isActive ? null : r.id, "tap");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); isOthers ? setZoomOthers(true) : open(r); }
                  if (e.key === "Escape") setActive(null);
                }}
                className="absolute cursor-pointer outline-none"
                style={{ left: t.x, top: t.y, width: t.w, height: t.h, padding: 2, opacity: hit ? 1 : 0.18, transition: "opacity .15s" }}
              >
                <div
                  className={`flex h-full w-full flex-col items-center justify-center gap-0.5 overflow-hidden rounded-lg text-center leading-tight text-white transition duration-150 ${
                    isActive ? "scale-[0.97] brightness-125 ring-2 ring-white/80" : "hover:brightness-110"
                  }`}
                  style={{
                    background: v === null ? "hsl(220 12% 34%)" : heatColor(v, frame === "1h" ? 1.5 : frame === "24h" ? 5 : 12),
                    textShadow: "0 1px 2px rgba(0,0,0,.45)",
                  }}
                >
                  {logo > 0 && r.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.image} alt="" width={logo} height={logo} loading="lazy" className="rounded-full bg-white/90" style={{ width: logo, height: logo }} />
                  )}
                  {mid && <span className={`font-extrabold ${big ? "text-base sm:text-lg" : "text-xs"}`}>{r.symbol}</span>}
                  {mid && <span className={`tabular-nums ${big ? "text-sm" : "text-[11px]"} opacity-95`}>{fmtPct(v)}</span>}
                  {big && t.h > 100 && !isOthers && <span className="text-[11px] opacity-85">{fmtPrice(r.price)}</span>}
                  {big && t.h > 100 && rwaNote(r) && <span className="rounded bg-black/30 px-1 text-[10px] font-semibold uppercase tracking-wide">RWA</span>}
                  {isOthers && mid && <span className="text-[10px] opacity-90">tap to zoom</span>}
                </div>
              </div>
            );
          })}

          {card && (
            <div
              role="dialog"
              aria-label={`${card.r.name} details`}
              onPointerEnter={keepCard}
              onPointerLeave={dropCard}
              className="absolute z-10 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 text-sm shadow-2xl"
              style={{ left: card.left, top: card.top, width: card.W }}
            >
              <div className="flex items-center gap-2.5">
                {card.r.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={card.r.image} alt="" width={32} height={32} className="rounded-full" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{card.r.name}</div>
                  <div className="muted text-xs">{card.r.id === OTHERS ? `${smallCount} coins, combined` : `${card.r.symbol} · rank #${card.r.rank}`}</div>
                </div>
                <button type="button" aria-label="Close" onClick={() => setActive(null)} className="muted -mr-1 -mt-1 h-7 w-7 rounded-md text-lg hover:text-brand-ink">×</button>
              </div>
              {card.r.id !== OTHERS && <div className="mt-2.5 text-xl font-extrabold tabular-nums">{fmtPrice(card.r.price)}</div>}
              <dl className="mt-2 grid grid-cols-3 gap-1 text-center text-xs">
                {FRAMES.map((f) => (
                  <div key={f.id} className={`rounded-md bg-[var(--bg-subtle)] px-1 py-1 ${f.id === frame ? "ring-1 ring-brand-500" : ""}`}>
                    <dt className="muted">{f.label}</dt>
                    <dd className={`font-semibold tabular-nums ${pctClass(card.r.ch[f.id])}`}>{fmtPct(card.r.ch[f.id])}</dd>
                  </div>
                ))}
              </dl>
              <div className="muted mt-2 text-xs">Market cap {fmtCap(card.r.marketCap)}</div>
              {rwaNote(card.r) && <p className="muted mt-2 text-[11px] leading-snug">{rwaNote(card.r)}</p>}
              {card.r.id === OTHERS ? (
                <button type="button" onClick={() => choose("others-zoom", () => { setZoomOthers(true); })} className="mt-2.5 block w-full rounded-lg bg-brand-500/15 px-3 py-1.5 text-center text-xs font-semibold text-brand-ink hover:bg-brand-500/25">
                  Zoom into these coins
                </button>
              ) : slugs[card.r.id] ? (
                <Link href={`/coins/${slugs[card.r.id]}/`} onClick={() => track("cta_click", { placement: "heatmap-card" })} className="mt-2.5 block rounded-lg bg-brand-500/15 px-3 py-1.5 text-center text-xs font-semibold text-brand-ink hover:bg-brand-500/25">
                  Open {card.r.name} page →
                </Link>
              ) : null}
            </div>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1" aria-label="Colour scale">
            <span className="muted">Down</span>
            {[-5, -3, -1, 0, 1, 3, 5].map((p) => (
              <span key={p} className="h-3 w-7 rounded-sm" style={{ background: heatColor(p) }} />
            ))}
            <span className="muted">Up</span>
          </div>
          <div className="muted">Tile size = market cap · colour = price change. Hover or tap a tile for details.</div>
          <div className="muted">
            {source} · {fetchedAt ? `data from ${new Date(fetchedAt).toLocaleTimeString()}` : "loading…"}
            {stale && " · source is not answering, showing the last saved data"}
          </div>
        </div>
      </div>

      {tab === "markets" && (
        <div className="mt-4">
          {!markets && !marketsError && <p className="muted text-sm">Loading delayed quotes…</p>}
          {marketsError && (
            <p className="text-sm">
              Delayed market quotes are unavailable right now.{" "}
              <button type="button" onClick={loadMarkets} className="font-semibold text-brand-ink underline">Try again</button>
            </p>
          )}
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
