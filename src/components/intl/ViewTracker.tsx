"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Fires the network-standard tool_opened event once when a landing page is viewed. */
export function ViewTracker({ tool, category }: { tool: string; category: string }) {
  useEffect(() => {
    track("tool_used", { tool_slug: tool, action: "view", tool_category: category });
  }, [tool, category]);
  return null;
}
