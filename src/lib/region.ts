"use client";

import { useEffect, useState } from "react";

/** Global Privacy Control: a browser-level "do not sell/share" signal, honoured everywhere. */
export function gpcOn(): boolean {
  return typeof navigator !== "undefined" && (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

let cached: Promise<boolean> | null = null;

/** true = consent must be opted into first (EEA/UK/CH or unknown). Fails closed. */
export function fetchRegulated(): Promise<boolean> {
  if (!cached) {
    cached = fetch("/region", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { regulated: true }))
      .then((j) => j.regulated !== false)
      .catch(() => true);
  }
  return cached;
}

/** undefined until the lookup answers. */
export function useRegulated(): boolean | undefined {
  const [v, setV] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    let live = true;
    fetchRegulated().then((r) => live && setV(r));
    return () => {
      live = false;
    };
  }, []);
  return v;
}
