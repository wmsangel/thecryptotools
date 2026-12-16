"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { fetchCoinSpot } from "@/lib/market/live";
import { looksLikeBitcoinAddress, satsToBtc, summarize, type AddressResponse } from "@/lib/btc-address";

const EXAMPLE = "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa";
const API = "https://mempool.space/api/address/";

interface Result {
  address: string;
  confirmed: number;
  pending: number;
  received: number;
  sent: number;
  txCount: number;
  usd: number | null;
  price: number | null;
  readAt: string;
}

const btc = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 8 });
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export function BalanceChecker() {
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [res, setRes] = useState<Result | null>(null);

  async function check(raw: string) {
    const a = raw.trim();
    setError("");
    setRes(null);
    if (!looksLikeBitcoinAddress(a)) {
      setError(
        "That does not look like a Bitcoin address. Paste an address that starts with 1, 3 or bc1 (no seed phrase, no private key, no xpub).",
      );
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(API + encodeURIComponent(a));
      if (!r.ok) throw new Error(r.status === 400 ? "bad" : "down");
      const data = (await r.json()) as AddressResponse;
      const s = summarize(data);
      let price: number | null = null;
      try {
        const spot = await fetchCoinSpot("bitcoin", "BTCUSDT");
        price = typeof spot === "number" ? spot : null;
      } catch {
        price = null;
      }
      const confirmed = satsToBtc(s.confirmedSats);
      setRes({
        address: a,
        confirmed,
        pending: satsToBtc(s.pendingSats),
        received: satsToBtc(s.receivedSats),
        sent: satsToBtc(s.sentSats),
        txCount: s.txCount,
        price,
        usd: price === null ? null : confirmed * price,
        readAt: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
      });
      track("tool_used", { tool_slug: "bitcoin-address-balance-checker", action: "compute", tool_category: "wallet" });
    } catch (e) {
      setError(
        (e as Error).message === "bad"
          ? "The network could not read that address — the checksum is probably wrong. Re-copy it and try again."
          : "The public Bitcoin data service did not answer. Try again in a minute; nothing was stored.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card mt-8 p-5 sm:p-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void check(address);
        }}
      >
        <label htmlFor="btc-address" className="text-sm font-bold">
          Bitcoin address
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="btc-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="bc1q… or 1… or 3…"
            className="input-field flex-1 font-mono text-sm"
          />
          <button type="submit" disabled={busy} className="btn-primary px-5">
            {busy ? "Checking…" : "Check balance"}
          </button>
        </div>
        <p className="muted mt-2 text-xs">
          Public addresses only. Never paste a seed phrase or private key into any website.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              setAddress(EXAMPLE);
              void check(EXAMPLE);
            }}
          >
            Try an example address
          </button>
        </p>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 p-3 text-sm">
          {error}
        </p>
      )}

      {res && (
        <div className="mt-6" aria-live="polite">
          <div className="text-sm font-bold">Confirmed balance</div>
          <div className="mt-1 text-3xl font-extrabold tracking-tight">{btc(res.confirmed)} BTC</div>
          <div className="muted mt-1">
            {res.usd !== null && res.price !== null
              ? `≈ ${usd(res.usd)} at ${usd(res.price)} per BTC`
              : "USD value unavailable right now (price service did not answer)"}
          </div>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="muted">Unconfirmed change (mempool)</dt>
              <dd className="font-semibold">
                {res.pending > 0 ? "+" : ""}
                {btc(res.pending)} BTC
              </dd>
            </div>
            <div>
              <dt className="muted">Transactions</dt>
              <dd className="font-semibold">{res.txCount.toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt className="muted">Total ever received</dt>
              <dd className="font-semibold">{btc(res.received)} BTC</dd>
            </div>
            <div>
              <dt className="muted">Total ever sent</dt>
              <dd className="font-semibold">{btc(res.sent)} BTC</dd>
            </div>
          </dl>
          <p className="muted mt-4 break-all text-xs">
            Address {res.address}. Read from the mempool.space public API on {res.readAt}; price from CoinGecko.
          </p>
        </div>
      )}
    </div>
  );
}
