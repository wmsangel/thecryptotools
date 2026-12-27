import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Owner decision 27.12.2026 (SEO audit): no sitewide list of the owner's other sites.
// The footer and every layout component may link only to the maker's site izagorodnyi.dev;
// the one allowed cross-promo (house ad) renders on "/" and "/about" only, as sponsored nofollow.
const SIBLINGS = [
  "calclumen.com", "costtrek.com", "almanackit.com", "izntools.com", "pawdget.com",
  "prodom-expert.ru", "prodom-expert.com", "24zdorovie.com", "ocrsnip.com", "testsweep.com",
  "bilimjol.com", "foundaday.com", "foldoutkit.com", "iznkit.com", "izngames.com",
  "gamerscalc.com", "rightweekend.com", "printmathsheets.com", "dasha-motion.com",
];

describe("no sitewide network links", () => {
  const dir = join(process.cwd(), "src/components/layout");
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".tsx"))) {
    it(`${f} has no sibling-site link`, () => {
      const src = readFileSync(join(dir, f), "utf8");
      for (const host of SIBLINGS) expect(src, `${f} links ${host}`).not.toContain(host);
    });
  }

  it("house ads stay on the home page and /about only", () => {
    const src = readFileSync(join(process.cwd(), "src/components/ads/AdSlot.tsx"), "utf8");
    expect(src).toContain('new Set(["/", "/about"])');
    expect(src).toContain("sponsored nofollow");
  });
});
