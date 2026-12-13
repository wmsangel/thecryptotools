"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";

/**
 * Internal, non-partner replacement for the exchange blocks that used to sit on
 * the fake wallet / fake portfolio generators (decision 2026-12-11). Pairs with a
 * `cta_click{placement}` event so the click is still measured.
 */
export function SafetyGuideLink({ placement, className = "" }: { placement: string; className?: string }) {
  return (
    <div className={`card p-5 ${className}`}>
      <div className="text-sm font-bold">Holding real crypto? Keep it safe</div>
      <p className="muted mt-1.5 text-sm leading-relaxed">
        Sample data is only for mockups. For a real wallet, read how seed phrases, hardware wallets and
        approval scams actually work before you move any funds.
      </p>
      <Link
        href="/guides/crypto-wallet-security"
        onClick={() => track("cta_click", { placement, platform: "internal" })}
        className="mt-3 inline-block text-sm font-semibold text-brand-ink hover:underline"
      >
        Crypto wallet security guide →
      </Link>
    </div>
  );
}
