"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import {
  DEFAULT_FEE_PCT, START_CASH, buy, equity, newAccount, parseAccount, sell, tradesToCsv, type Account,
} from "@/lib/trading-sim";

const COINS = [
  { symbol: "BTC", pair: "BTCUSDT" },
  { symbol: "ETH", pair: "ETHUSDT" },
  { symbol: "SOL", pair: "SOLUSDT" },
  { symbol: "BNB", pair: "BNBUSDT" },
  { symbol: "XRP", pair: "XRPUSDT" },
  { symbol: "DOGE", pair: "DOGEUSDT" },
  { symbol: "ADA", pair: "ADAUSDT" },
];
const KEY = "tct-sim-v1";
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 8 });
const signed = (n: number) => (n > 0 ? "+" : "") + usd(n);

export function Simulator() {
  const [acct, setAcct] = useState<Account>(newAccount);
  const [ready, setReady] = useState(false);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [priceErr, setPriceErr] = useState(false);
  const [symbol, setSymbol] = useState("BTC");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("1000");
  const [feePct, setFeePct] = useState(String(DEFAULT_FEE_PCT));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setAcct(parseAccount(localStorage.getItem(KEY)));
    setReady(true);
    track("tool_used", { tool_slug: "crypto-trading-simulator", action: "view", tool_category: "trading" });
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(acct));
  }, [acct, ready]);

  const load = useCallback(async () => {
    try {
      const symbols = encodeURIComponent(JSON.stringify(COINS.map((c) => c.pair)));
      const r = await fetch(`https://api.binance.com/api/v3/ticker/price?symbols=${symbols}`);
      if (!r.ok) throw new Error(String(r.status));
      const rows = (await r.json()) as { symbol: string; price: string }[];
      const next: Record<string, number> = {};
      for (const c of COINS) {
        const row = rows.find((x) => x.symbol === c.pair);
        if (row && Number(row.price) > 0) next[c.symbol] = Number(row.price);
      }
      setPrices(next);
      setPriceErr(false);
    } catch {
      setPriceErr(true);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 20_000);
    return () => clearInterval(id);
  }, [load]);

  const price = prices[symbol];
  const fee = Math.max(0, Math.min(5, Number(feePct) || 0));
  const total = useMemo(() => equity(acct, prices), [acct, prices]);
  const held = acct.qty[symbol] ?? 0;
  const priced = Object.keys(prices).length > 0;

  function order() {
    setMsg(null);
    if (!price) return setMsg({ ok: false, text: "Waiting for a live price. Try again in a moment." });
    const value = Number(amount);
    const r = side === "buy" ? buy(acct, symbol, value, price, fee, Date.now()) : sell(acct, symbol, value, price, fee, Date.now());
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    setAcct(r.account);
    setMsg({
      ok: true,
      text:
        side === "buy"
          ? `Bought ${symbol} for ${usd(value)} at ${usd(price)}.`
          : `Sold ${num(value)} ${symbol} at ${usd(price)}.`,
    });
    track("tool_used", { tool_slug: "crypto-trading-simulator", action: side, tool_category: "trading" });
  }

  function quick(pct: number) {
    if (side === "buy") setAmount(String(Math.floor(acct.cash * pct) / 1 || 0));
    else setAmount(String(held * pct));
  }

  function reset() {
    if (!confirm("Reset the account to $10,000 and clear the trade history?")) return;
    setAcct(newAccount());
    setMsg({ ok: true, text: "Account reset." });
    track("tool_used", { tool_slug: "crypto-trading-simulator", action: "reset", tool_category: "trading" });
  }

  function exportCsv() {
    const blob = new Blob([tradesToCsv(acct.trades)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "paper-trades.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    track("sim_csv_export", { tool_slug: "crypto-trading-simulator" });
  }

  const pnl = total - START_CASH;
  const positions = Object.entries(acct.qty);

  return (
    <div className="mt-8 space-y-6">
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Account value", priced ? usd(total) : "—"],
          ["Profit / loss", priced ? `${signed(pnl)} (${((pnl / START_CASH) * 100).toFixed(2)}%)` : "—"],
          ["Cash", usd(acct.cash)],
          ["Realised profit", signed(acct.realized)],
        ].map(([k, v]) => (
          <div key={k} className="card p-4">
            <div className="muted text-xs">{k}</div>
            <div className="mt-1 text-xl font-extrabold tracking-tight">{v}</div>
          </div>
        ))}
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold">Place an order</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <label className="text-sm font-semibold">
            Coin
            <select className="input-field mt-1 w-full" value={symbol} onChange={(e) => setSymbol(e.target.value)}>
              {COINS.map((c) => (
                <option key={c.symbol} value={c.symbol}>{c.symbol}</option>
              ))}
            </select>
          </label>
          <div className="text-sm font-semibold">
            Side
            <div className="mt-1 flex gap-2">
              {(["buy", "sell"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setSide(s); setAmount(s === "buy" ? "1000" : String(held || "")); }}
                  aria-pressed={side === s}
                  className={`btn-primary flex-1 px-3 ${side === s ? "" : "opacity-50"}`}
                >
                  {s === "buy" ? "Buy" : "Sell"}
                </button>
              ))}
            </div>
          </div>
          <label className="text-sm font-semibold">
            {side === "buy" ? "Amount (USD)" : `Quantity (${symbol})`}
            <input className="input-field mt-1 w-full" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <label className="text-sm font-semibold">
            Fee per trade (%)
            <input className="input-field mt-1 w-full" inputMode="decimal" value={feePct} onChange={(e) => setFeePct(e.target.value)} />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {[0.25, 0.5, 1].map((p) => (
            <button key={p} type="button" className="rounded-full border px-3 py-1" onClick={() => quick(p)}>
              {p * 100}%
            </button>
          ))}
          <span className="muted">
            {price ? `${symbol} live price ${usd(price)}` : priceErr ? "Live price unavailable — retrying" : "Loading live price…"}
            {side === "sell" ? ` · you hold ${num(held)} ${symbol}` : ""}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary px-6" onClick={order} disabled={!price}>
            {side === "buy" ? `Buy ${symbol}` : `Sell ${symbol}`}
          </button>
          {msg && (
            <span role="status" className={`text-sm ${msg.ok ? "" : "text-red-600"}`}>{msg.text}</span>
          )}
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold">Your positions</h2>
        {positions.length === 0 ? (
          <p className="muted mt-2 text-sm">No open positions. Everything is in cash.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="muted text-xs">
                <tr><th className="py-1 pr-4">Coin</th><th className="pr-4">Quantity</th><th className="pr-4">Avg cost</th><th className="pr-4">Value</th><th>Unrealised P/L</th></tr>
              </thead>
              <tbody>
                {positions.map(([sym, q]) => {
                  const cost = acct.cost[sym] ?? 0;
                  const p = prices[sym];
                  const value = p ? q * p : null;
                  return (
                    <tr key={sym} className="border-t">
                      <td className="py-2 pr-4 font-semibold">{sym}</td>
                      <td className="pr-4">{num(q)}</td>
                      <td className="pr-4">{usd(cost / q)}</td>
                      <td className="pr-4">{value === null ? "—" : usd(value)}</td>
                      <td>{value === null ? "—" : signed(value - cost)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Trade history</h2>
          <div className="flex gap-2 text-sm">
            <button type="button" className="rounded-full border px-3 py-1" onClick={exportCsv} disabled={acct.trades.length === 0}>Export CSV</button>
            <button type="button" className="rounded-full border px-3 py-1" onClick={reset}>Reset account</button>
          </div>
        </div>
        {acct.trades.length === 0 ? (
          <p className="muted mt-2 text-sm">No trades yet. Your first order will appear here.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="muted text-xs">
                <tr><th className="py-1 pr-4">Time</th><th className="pr-4">Side</th><th className="pr-4">Coin</th><th className="pr-4">Quantity</th><th className="pr-4">Price</th><th>Fee</th></tr>
              </thead>
              <tbody>
                {[...acct.trades].reverse().slice(0, 50).map((t, i) => (
                  <tr key={t.t + "-" + i} className="border-t">
                    <td className="py-2 pr-4">{new Date(t.t).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}</td>
                    <td className="pr-4 font-semibold">{t.side}</td>
                    <td className="pr-4">{t.symbol}</td>
                    <td className="pr-4">{num(t.qty)}</td>
                    <td className="pr-4">{usd(t.price)}</td>
                    <td>{usd(t.fee)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
