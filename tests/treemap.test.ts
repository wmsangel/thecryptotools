import { describe, expect, it } from "vitest";
import { squarify, heatColor } from "../src/lib/treemap";

describe("squarify", () => {
  it("fills the rectangle and keeps areas proportional", () => {
    const tiles = squarify([{ item: "a", value: 6 }, { item: "b", value: 3 }, { item: "c", value: 1 }], 100, 50);
    const area = tiles.reduce((s, t) => s + t.w * t.h, 0);
    expect(area).toBeCloseTo(5000, 3);
    const a = tiles.find((t) => t.item === "a")!;
    expect(a.w * a.h).toBeCloseTo(3000, 3);
    for (const t of tiles) {
      expect(t.x).toBeGreaterThanOrEqual(-1e-9);
      expect(t.x + t.w).toBeLessThanOrEqual(100 + 1e-9);
      expect(t.y + t.h).toBeLessThanOrEqual(50 + 1e-9);
    }
  });
  it("ignores empty weights", () => {
    expect(squarify([{ item: "x", value: 0 }], 10, 10)).toEqual([]);
  });
  it("colours by sign", () => {
    expect(heatColor(4)).toContain("148");
    expect(heatColor(-4)).toContain("hsl(2 ");
  });
});
