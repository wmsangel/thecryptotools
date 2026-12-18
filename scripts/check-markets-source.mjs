#!/usr/bin/env node
/**
 * Monitoring for the delayed-quotes source behind /api/markets (Yahoo Finance
 * via our edge function). Exit 0 = healthy; exit 1 = degraded or down.
 * Usage: node scripts/check-markets-source.mjs [baseUrl]
 */
const base = process.argv[2] || "https://thecryptotools.com";
const MIN_ITEMS = 12;
try {
  const res = await fetch(`${base}/api/markets?probe=${Date.now()}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const j = await res.json();
  const n = j.items?.length ?? 0;
  const missing = ["spx", "ndx", "gold", "wti", "dxy", "us10y"].filter((id) => !j.items.some((i) => i.id === id));
  const ageMin = (Date.now() - Date.parse(j.fetchedAt)) / 60000;
  const problems = [];
  if (n < MIN_ITEMS) problems.push(`only ${n} of 15 quotes`);
  if (missing.length) problems.push(`missing: ${missing.join(", ")}`);
  if (!(ageMin < 30)) problems.push(`stale: fetched ${ageMin.toFixed(0)} min ago`);
  if (problems.length) {
    console.error(`MARKETS SOURCE DEGRADED: ${problems.join("; ")}`);
    process.exit(1);
  }
  console.log(`markets source ok: ${n}/15 quotes, ${ageMin.toFixed(1)} min old`);
} catch (e) {
  console.error(`MARKETS SOURCE DOWN: ${e.message}`);
  process.exit(1);
}
