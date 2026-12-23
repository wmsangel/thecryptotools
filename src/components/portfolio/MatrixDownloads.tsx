"use client";

import type { CorrelationMatrix } from "@/lib/portfolio/types";
import { matrixToCsv, matrixToPng, saveBlob } from "@/lib/portfolio/matrix-export";
import { track } from "@/lib/analytics";

/** CSV and PNG download buttons for one correlation matrix. Nothing leaves the browser. */
export function MatrixDownloads({ matrix, label }: { matrix: CorrelationMatrix; label: string }) {
  const base = `crypto-correlation-${label}-${matrix.symbols.length}-assets-${matrix.to}`;
  const csv = () => {
    saveBlob(new Blob([matrixToCsv(matrix)], { type: "text/csv;charset=utf-8" }), `${base}.csv`);
    track("correlation_download", { format: "csv", window: label });
  };
  const png = async () => {
    const blob = await matrixToPng(matrix, "Crypto correlation matrix & heatmap");
    if (blob) saveBlob(blob, `${base}.png`);
    track("correlation_download", { format: "png", window: label });
  };
  const cls =
    "rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold transition hover:border-brand-500/50";
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button type="button" onClick={csv} className={cls}>Download CSV</button>
      <button type="button" onClick={png} className={cls}>Download PNG</button>
      <span className="muted text-xs">Built in your browser; nothing is uploaded.</span>
    </div>
  );
}
