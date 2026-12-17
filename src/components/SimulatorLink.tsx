"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";

/** Internal next step from the fake-data generators to the paper-trading page. */
export function SimulatorLink({ placement, className = "" }: { placement: string; className?: string }) {
  return (
    <div className={`card p-5 ${className}`}>
      <div className="text-sm font-bold">Want to practise trading, not just mock it up?</div>
      <p className="muted mt-1.5 text-sm leading-relaxed">
        Get $10,000 of fake money and trade BTC, ETH, SOL and more at live prices. Positions, profit and
        loss and trade history are saved in your browser.
      </p>
      <Link
        href="/crypto-trading-simulator"
        onClick={() => track("cta_click", { placement, platform: "internal" })}
        className="mt-3 inline-block text-sm font-semibold text-brand-ink hover:underline"
      >
        Open the crypto trading simulator →
      </Link>
    </div>
  );
}
