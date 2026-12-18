/**
 * Squarified treemap (Bruls, Huizing, van Wijk 2000). Lays weighted items into
 * a rectangle so that every tile is as close to a square as possible and the
 * tile areas are proportional to the weights.
 */
export interface TreemapInput<T> {
  item: T;
  value: number;
}
export interface TreemapTile<T> {
  item: T;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function squarify<T>(input: TreemapInput<T>[], width: number, height: number): TreemapTile<T>[] {
  const items = input.filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  const total = items.reduce((s, i) => s + i.value, 0);
  if (!items.length || width <= 0 || height <= 0 || total <= 0) return [];
  const scale = (width * height) / total;
  const nodes = items.map((i) => ({ item: i.item, area: i.value * scale }));
  const out: TreemapTile<T>[] = [];
  let x = 0;
  let y = 0;
  let w = width;
  let h = height;
  let i = 0;

  const worst = (row: number[], side: number) => {
    const sum = row.reduce((s, a) => s + a, 0);
    const max = Math.max(...row);
    const min = Math.min(...row);
    return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
  };

  while (i < nodes.length) {
    const side = Math.min(w, h);
    const row: number[] = [];
    let j = i;
    while (j < nodes.length) {
      const next = [...row, nodes[j].area];
      if (row.length && worst(next, side) > worst(row, side)) break;
      row.push(nodes[j].area);
      j++;
    }
    const sum = row.reduce((s, a) => s + a, 0);
    if (w >= h) {
      const colW = sum / h;
      let yy = y;
      for (let k = 0; k < row.length; k++) {
        const th = row[k] / colW;
        out.push({ item: nodes[i + k].item, x, y: yy, w: colW, h: th });
        yy += th;
      }
      x += colW;
      w -= colW;
    } else {
      const rowH = sum / w;
      let xx = x;
      for (let k = 0; k < row.length; k++) {
        const tw = row[k] / rowH;
        out.push({ item: nodes[i + k].item, x: xx, y, w: tw, h: rowH });
        xx += tw;
      }
      y += rowH;
      h -= rowH;
    }
    i = j;
  }
  return out;
}

/** Heat colour: red ← 0 → green, saturating at ±cap percent. Returns an hsl() string. */
export function heatColor(pct: number, cap = 5): string {
  const t = Math.max(-1, Math.min(1, pct / cap));
  if (Math.abs(t) < 0.02) return "hsl(220 12% 34%)";
  const hue = t > 0 ? 148 : 2;
  const light = 30 - Math.abs(t) * 4 + 4;
  const sat = 35 + Math.abs(t) * 45;
  return `hsl(${hue} ${sat.toFixed(0)}% ${light.toFixed(0)}%)`;
}
