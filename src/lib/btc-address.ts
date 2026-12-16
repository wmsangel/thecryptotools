/**
 * Bitcoin address balance maths for /bitcoin-address-balance-checker.
 * Pure functions, so they are unit-tested; the network call lives in the page.
 *
 * Data shape: mempool.space REST API `GET /api/address/:address`
 * (https://mempool.space/docs/api/rest#get-address). Amounts are in satoshis.
 */
export const SATS_PER_BTC = 100_000_000;

export interface AddressStats {
  funded_txo_sum: number;
  spent_txo_sum: number;
  tx_count: number;
}
export interface AddressResponse {
  address: string;
  chain_stats: AddressStats;
  mempool_stats: AddressStats;
}

export interface AddressSummary {
  confirmedSats: number;
  pendingSats: number; // net unconfirmed change, can be negative
  receivedSats: number;
  sentSats: number;
  txCount: number;
}

/** Format check only — it does not prove the checksum, the API does that. */
export function looksLikeBitcoinAddress(raw: string): boolean {
  const a = raw.trim();
  if (/^(bc1)[02-9ac-hj-np-z]{11,87}$/.test(a)) return true; // bech32 / bech32m (lower case)
  if (/^BC1[02-9AC-HJ-NP-Z]{11,87}$/.test(a)) return true; // bech32 is also valid all upper case
  return /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(a); // legacy P2PKH / P2SH (base58)
}

export function summarize(r: AddressResponse): AddressSummary {
  const c = r.chain_stats;
  const m = r.mempool_stats;
  return {
    confirmedSats: c.funded_txo_sum - c.spent_txo_sum,
    pendingSats: m.funded_txo_sum - m.spent_txo_sum,
    receivedSats: c.funded_txo_sum,
    sentSats: c.spent_txo_sum,
    txCount: c.tx_count + m.tx_count,
  };
}

export const satsToBtc = (sats: number) => sats / SATS_PER_BTC;
