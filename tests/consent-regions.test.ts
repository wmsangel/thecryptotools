import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONSENT_DENIED_REGIONS } from "@/lib/consent-regions";

describe("consent regions", () => {
  it("functions/region.js lists exactly the same regions", () => {
    const js = readFileSync("functions/region.js", "utf8");
    const block = js.slice(js.indexOf("const DENIED"), js.indexOf("];") );
    const codes = [...block.matchAll(/"([A-Z]{2})"/g)].map((m) => m[1]).sort();
    expect(codes).toEqual([...CONSENT_DENIED_REGIONS].sort());
  });
  it("covers EU27 + IS LI NO + GB + CH and no duplicates", () => {
    expect(CONSENT_DENIED_REGIONS.length).toBe(32);
    expect(new Set(CONSENT_DENIED_REGIONS).size).toBe(32);
    for (const c of ["DE", "FR", "GB", "CH", "NO"]) expect(CONSENT_DENIED_REGIONS).toContain(c as never);
    for (const c of ["US", "CA", "AU", "RU"]) expect(CONSENT_DENIED_REGIONS).not.toContain(c as never);
  });
});
