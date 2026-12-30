"use client";

import { useEffect, useState } from "react";
import { isChunkLoadError } from "@/lib/chunk-guard";

/**
 * Replaces Next's bare "Application error" screen. A missing chunk gets one
 * guarded reload (lib/chunk-guard.ts, installed from <head>); anything else, or
 * a chunk that is still missing after the retries, gets a button.
 *
 * Styles are inline: the stylesheet may be the very thing that failed to load.
 */
export default function GlobalError({ error }: { error: Error }) {
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    const reload = (window as { __tctChunkReload?: () => boolean }).__tctChunkReload;
    if (isChunkLoadError(error) && reload) setReloading(reload());
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "20vh 24px" }}>
        {reloading ? (
          <p role="status">Loading the latest version…</p>
        ) : (
          <>
            <p>This page did not load correctly.</p>
            <button type="button" onClick={() => window.location.reload()} style={{ padding: "8px 20px" }}>
              Reload
            </button>
          </>
        )}
      </body>
    </html>
  );
}
