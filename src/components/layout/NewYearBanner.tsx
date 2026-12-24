"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { CONSENT_CHANGED_EVENT, readConsent } from "@/lib/consent";

/**
 * New-Year greeting card: 24 Dec – 10 Jan by the VISITOR's date (static export,
 * so the check runs on the client) and gone by itself afterwards. A small fixed
 * card in the bottom-left corner, mounted only after hydration and only once the
 * cookie banner has been answered, so it never shifts layout, never covers the
 * tool area for long and never stacks on the consent banner. Closing it is
 * remembered. Colours are set explicitly (same in both themes), nothing loads
 * from the network, and the entrance animation is dropped under
 * prefers-reduced-motion. Hidden in print.
 */
const KEY = "ny2027-dismissed";

function inSeason(d: Date): boolean {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return (m === 12 && day >= 24) || (m === 1 && day <= 10);
}

export function NewYearBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!inSeason(new Date())) return;
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      /* storage blocked: show it, it just will not be remembered */
    }
    const decide = () => setShow(readConsent() !== null);
    decide();
    window.addEventListener(CONSENT_CHANGED_EVENT, decide);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, decide);
  }, []);

  if (!show) return null;

  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
  };

  return (
    <aside
      aria-label="New Year greeting"
      className="ny-banner fixed bottom-4 left-4 z-30 print:hidden"
      style={{
        maxWidth: "min(320px, calc(100vw - 6.5rem))",
        background: "linear-gradient(135deg,#0d3b3a 0%,#1a2c63 100%)",
        color: "#f4fbff",
        border: "1px solid rgba(127,240,200,.35)",
        borderRadius: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        padding: "14px 44px 14px 16px",
      }}
    >
      <div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.25 }}>🎄 Happy New Year!</div>
      <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.45, color: "#d6e6f2" }}>
        Thank you for using TheCryptoTools in 2026. May 2027 bring you calmer charts and clearer numbers.
      </p>
      <Link
        href="/calendar/"
        onClick={() => track("cta_click", { placement: "newyear" })}
        style={{ display: "inline-block", marginTop: 8, fontSize: 13, fontWeight: 700, color: "#7ff0c8", textDecoration: "underline" }}
      >
        See the January crypto calendar →
      </Link>
      <button
        type="button"
        onClick={close}
        aria-label="Close greeting"
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 44,
          height: 44,
          fontSize: 22,
          lineHeight: 1,
          color: "#f4fbff",
          background: "transparent",
          border: 0,
          cursor: "pointer",
        }}
      >
        ×
      </button>
    </aside>
  );
}
