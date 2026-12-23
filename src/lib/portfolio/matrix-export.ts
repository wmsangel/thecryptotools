import type { CorrelationMatrix } from "./types";

/** CSV of a correlation matrix: a header row of symbols, then one row per asset. */
export function matrixToCsv(m: CorrelationMatrix): string {
  const rows = [["asset", ...m.symbols].join(",")];
  m.symbols.forEach((s, i) => rows.push([s, ...m.values[i].map((v) => v.toFixed(4))].join(",")));
  rows.push("");
  rows.push(`# Pearson correlation of daily returns, ${m.from} to ${m.to}, ${m.days} days. thecryptotools.com/portfolio/correlation/`);
  return rows.join("\n");
}

/** Same tint as the on-page heatmap (green for positive, indigo for negative). */
function tint(v: number): string {
  const a = (0.12 + Math.abs(v) * 0.6).toFixed(3);
  return v >= 0 ? `rgba(16, 185, 129, ${a})` : `rgba(99, 102, 241, ${a})`;
}

/** Draws the matrix to a canvas and returns a PNG blob. Browser only. */
export function matrixToPng(m: CorrelationMatrix, title: string): Promise<Blob | null> {
  const n = m.symbols.length;
  const cell = 64;
  const left = 84;
  const top = 120;
  const w = left + n * cell + 24;
  const h = top + n * cell + 64;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const c = canvas.getContext("2d");
  if (!c) return Promise.resolve(null);
  c.scale(scale, scale);
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#0f172a";
  c.font = "700 20px system-ui, sans-serif";
  c.textBaseline = "alphabetic";
  c.fillText(title, 24, 40);
  c.font = "400 13px system-ui, sans-serif";
  c.fillStyle = "#475569";
  c.fillText(`Correlation of daily returns, ${m.from} to ${m.to} (${m.days.toLocaleString("en-US")} days)`, 24, 64);
  c.textAlign = "center";
  c.font = "600 13px system-ui, sans-serif";
  m.symbols.forEach((s, j) => {
    c.fillStyle = "#0f172a";
    c.fillText(s, left + j * cell + cell / 2, top - 12);
  });
  m.symbols.forEach((s, i) => {
    c.textAlign = "right";
    c.fillStyle = "#0f172a";
    c.font = "600 13px system-ui, sans-serif";
    c.fillText(s, left - 10, top + i * cell + cell / 2 + 5);
    m.values[i].forEach((v, j) => {
      c.fillStyle = "#ffffff";
      c.fillRect(left + j * cell, top + i * cell, cell, cell);
      c.fillStyle = tint(v);
      c.fillRect(left + j * cell + 1, top + i * cell + 1, cell - 2, cell - 2);
      c.fillStyle = "#0f172a";
      c.textAlign = "center";
      c.font = "500 14px ui-monospace, monospace";
      c.fillText(i === j ? "—" : v.toFixed(2), left + j * cell + cell / 2, top + i * cell + cell / 2 + 5);
    });
  });
  c.textAlign = "left";
  c.font = "400 12px system-ui, sans-serif";
  c.fillStyle = "#475569";
  c.fillText("1.00 = moved together every day, 0 = unrelated, below 0 = moved apart. thecryptotools.com/portfolio/correlation/", 24, h - 22);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

export function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
