/**
 * Paper-trading account for /crypto-trading-simulator. Pure functions: the page
 * keeps one Account in localStorage and applies orders at the live spot price.
 * No slippage and no order book — a market order fills at the price shown.
 */
export const START_CASH = 10_000;
export const DEFAULT_FEE_PCT = 0.1;

export interface Trade {
  t: number; // epoch ms
  side: "buy" | "sell";
  symbol: string;
  qty: number;
  price: number;
  fee: number; // USD
}

export interface Account {
  v: 1;
  cash: number;
  qty: Record<string, number>;
  /** Total USD paid for the coins currently held (fees included), per symbol. */
  cost: Record<string, number>;
  trades: Trade[];
  realized: number;
}

export const newAccount = (): Account => ({ v: 1, cash: START_CASH, qty: {}, cost: {}, trades: [], realized: 0 });

export type OrderResult = { ok: true; account: Account } | { ok: false; error: string };

const EPS = 1e-12;

/** Buy `usd` dollars of `symbol` at `price`; the fee comes out of the same dollars. */
export function buy(a: Account, symbol: string, usd: number, price: number, feePct: number, now: number): OrderResult {
  if (!(usd > 0) || !(price > 0)) return { ok: false, error: "Enter an amount above zero." };
  if (usd > a.cash + EPS) return { ok: false, error: "Not enough cash for that order." };
  const fee = usd * (feePct / 100);
  const qty = (usd - fee) / price;
  return {
    ok: true,
    account: {
      ...a,
      cash: a.cash - usd,
      qty: { ...a.qty, [symbol]: (a.qty[symbol] ?? 0) + qty },
      cost: { ...a.cost, [symbol]: (a.cost[symbol] ?? 0) + usd },
      trades: [...a.trades, { t: now, side: "buy", symbol, qty, price, fee }],
    },
  };
}

/** Sell `qty` coins of `symbol` at `price`; the fee is taken from the proceeds. */
export function sell(a: Account, symbol: string, qty: number, price: number, feePct: number, now: number): OrderResult {
  const held = a.qty[symbol] ?? 0;
  if (!(qty > 0) || !(price > 0)) return { ok: false, error: "Enter an amount above zero." };
  if (qty > held + EPS) return { ok: false, error: `You only hold ${held} ${symbol}.` };
  const q = Math.min(qty, held);
  const gross = q * price;
  const fee = gross * (feePct / 100);
  const costShare = held > 0 ? (a.cost[symbol] ?? 0) * (q / held) : 0;
  const left = held - q;
  const nextQty = { ...a.qty };
  const nextCost = { ...a.cost };
  if (left <= EPS) {
    delete nextQty[symbol];
    delete nextCost[symbol];
  } else {
    nextQty[symbol] = left;
    nextCost[symbol] = (a.cost[symbol] ?? 0) - costShare;
  }
  return {
    ok: true,
    account: {
      ...a,
      cash: a.cash + gross - fee,
      qty: nextQty,
      cost: nextCost,
      realized: a.realized + (gross - fee - costShare),
      trades: [...a.trades, { t: now, side: "sell", symbol, qty: q, price, fee }],
    },
  };
}

/** Cash plus every position at the given prices; coins with no price count at cost. */
export function equity(a: Account, prices: Record<string, number>): number {
  let total = a.cash;
  for (const [sym, q] of Object.entries(a.qty)) total += q * (prices[sym] ?? (q > 0 ? (a.cost[sym] ?? 0) / q : 0));
  return total;
}

export function tradesToCsv(trades: Trade[]): string {
  const rows = ["time_utc,side,symbol,quantity,price_usd,fee_usd"];
  for (const t of trades) {
    rows.push([new Date(t.t).toISOString(), t.side, t.symbol, t.qty, t.price, t.fee.toFixed(4)].join(","));
  }
  return rows.join("\n") + "\n";
}

/** Defensive load: anything that is not a well-formed v1 account becomes a fresh one. */
export function parseAccount(raw: string | null): Account {
  if (!raw) return newAccount();
  try {
    const o = JSON.parse(raw) as Account;
    if (o && o.v === 1 && typeof o.cash === "number" && o.cash >= 0 && o.qty && o.cost && Array.isArray(o.trades)) {
      return { ...o, realized: typeof o.realized === "number" ? o.realized : 0 };
    }
  } catch {
    /* fall through */
  }
  return newAccount();
}
