#!/usr/bin/env node
/**
 * Build gate (network rule 2026-12-08): the build fails when any exported page shows
 * placeholder words in VISIBLE text, or when a data page has no source line.
 * Input attributes (placeholder="...") and scripts/JSON are ignored.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2] || "out";
const WORDS = /\b(lorem ipsum|todo|fixme|tbd|coming soon|replace before launch|before launch|placeholder)\b/i;
// Pages that state figures from an authority and must carry a visible source line.
const NEEDS_SOURCE = [/^\/crypto-tax-calculator\/[^/]+\/$/, /^\/economic-calendar\/$/, /^\/crypto-heatmap\/$/, /^\/bitcoin-address-balance-checker\/$/, /^\/crypto-trading-simulator\/$/, /^\/coins\/[^/]+\/staking-calculator\/$/];

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    statSync(p).isDirectory() ? walk(p, out) : n === "index.html" && out.push(p);
  }
  return out;
}

function visibleText(html) {
  const body = html.slice(html.indexOf("<body"));
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ");
}

const problems = [];
let n = 0;
for (const f of walk(OUT)) {
  n++;
  const url = f.slice(OUT.length).replace(/index\.html$/, "") || "/";
  const text = visibleText(readFileSync(f, "utf8"));
  const m = WORDS.exec(text);
  if (m) problems.push(`${url}: «${text.slice(Math.max(0, m.index - 40), m.index + 50)}»`);
  if (NEEDS_SOURCE.some((re) => re.test(url)) && !/\b(sources?|per [A-Z][\w ]+, checked|checked 20\d\d|editable example value)/i.test(text)) {
    problems.push(`${url}: data page without a visible source line`);
  }
}
if (problems.length) {
  console.error(`check-placeholders: ${problems.length} problem(s) in ${n} pages`);
  for (const p of problems.slice(0, 40)) console.error("  " + p);
  process.exit(1);
}
console.log(`check-placeholders: ${n} pages clean`);
