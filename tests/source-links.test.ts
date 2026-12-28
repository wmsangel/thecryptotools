import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import verified from "./verified-sources.json";

/** Same exclusions the list was built with: our network, APIs, analytics, referral links. */
const SKIP =
  /(thecryptotools\.com|schema\.org|w3\.org|izntools\.com|izngames|iznkit|izagorodnyi|calclumen|costtrek|ocrsnip|prodom-expert|24zdorovie|pawdget|foldoutkit|testsweep|foundaday|dasha-motion|bilimjol|^https:\/\/t\.me\/|localhost|api\.|googletagmanager|googlesyndication|googleapis|mailerlite|workers\.dev|developers\.google|creativecommons|gettracker|i05o\.xyz|o10o\.xyz|qbzdl|xcdus|ntzgd|[?&](ref|refcode|fpr|atid|via|rcode|promocode|invite_code|r)=|\/invite|\/join\/|\/register\?|referral|partner\.bitget|refr\.cc|mempool\.space\/(api|docs))/;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : [],
  );
}

describe("cited source links", () => {
  it("every external link in src has been opened and checked", () => {
    const known = new Set(verified.urls);
    const unchecked = files(join(process.cwd(), "src")).flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(/["'`](https:\/\/[^"'`\s<>]+)["'`]/g)]
        .map((m) => m[1])
        .filter((u) => !u.includes("${") && !SKIP.test(u) && !known.has(u)),
    );
    expect(unchecked).toEqual([]);
  });
});
