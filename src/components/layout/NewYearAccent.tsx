"use client";

import { useEffect, useState } from "react";

/**
 * Light New-Year accent for the header: a string of lights along the bottom edge
 * and a few drifting snowflakes. Shown 10 Dec – 10 Jan by the VISITOR's date
 * (the site is a static export, so the date check must run on the client) and
 * switches itself off afterwards — no manual removal.
 *
 * Absolutely positioned inside the sticky header and only mounted after
 * hydration, so it cannot shift layout (no CLS). No network requests, no images:
 * CSS only (see .ny-* in globals.css). Snowflake motion is disabled under
 * prefers-reduced-motion; the lights stay as a static strip.
 */
function inSeason(d: Date): boolean {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return (m === 12 && day >= 10) || (m === 1 && day <= 10);
}

export function NewYearAccent() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(inSeason(new Date()));
  }, []);
  if (!on) return null;
  return (
    <div className="ny-accent" aria-hidden="true">
      <span className="ny-lights" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`ny-flake ny-flake-${i}`}>❄</span>
      ))}
    </div>
  );
}
