import { describe, expect, it } from "vitest";
import { looksLikeBitcoinAddress, satsToBtc, summarize } from "@/lib/btc-address";

describe("looksLikeBitcoinAddress", () => {
  it("accepts the three address families", () => {
    expect(looksLikeBitcoinAddress("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa")).toBe(true);
    expect(looksLikeBitcoinAddress("3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy")).toBe(true);
    expect(looksLikeBitcoinAddress("bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq")).toBe(true);
    expect(looksLikeBitcoinAddress("  bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq  ")).toBe(true);
  });
  it("rejects other chains and junk", () => {
    expect(looksLikeBitcoinAddress("0x52908400098527886E0F7030069857D2E4169EE7")).toBe(false);
    expect(looksLikeBitcoinAddress("xpub6CUGRUonZSQ4TWtTMmzXdrXDtypWKiKrhko4egpiMZbpiaQL2jkwSB1icqYh2cfDfVxdx4df189oLKnC5fSwqPfgyP3hooxujYzAu3fDVmz")).toBe(false);
    expect(looksLikeBitcoinAddress("hello")).toBe(false);
    expect(looksLikeBitcoinAddress("")).toBe(false);
    expect(looksLikeBitcoinAddress("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNO")).toBe(false); // O is not base58
  });
});

describe("summarize", () => {
  it("balance is funded minus spent, pending is the net mempool change", () => {
    const s = summarize({
      address: "x",
      chain_stats: { funded_txo_sum: 500_000_000, spent_txo_sum: 120_000_000, tx_count: 4 },
      mempool_stats: { funded_txo_sum: 0, spent_txo_sum: 30_000_000, tx_count: 1 },
    });
    expect(s.confirmedSats).toBe(380_000_000);
    expect(s.pendingSats).toBe(-30_000_000);
    expect(s.receivedSats).toBe(500_000_000);
    expect(s.sentSats).toBe(120_000_000);
    expect(s.txCount).toBe(5);
    expect(satsToBtc(s.confirmedSats)).toBe(3.8);
  });
});
