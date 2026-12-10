/**
 * GET /region — tells the page whether the visitor is in a region where consent
 * must be opted into first (EEA, UK, Switzerland). Uses Cloudflare's own country
 * lookup for the request; nothing is stored or logged and no IP is returned.
 * Keep the list identical to src/lib/consent-regions.ts (a test checks it).
 */
const DENIED = [
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE",
  "IS","LI","NO","GB","CH",
];

export function onRequestGet({ request }) {
  const country = (request.cf && request.cf.country) || "";
  // Unknown country (e.g. Tor, "T1", "XX") is treated as regulated: the safe side.
  const regulated = !country || country === "T1" || country === "XX" || DENIED.includes(country);
  return new Response(JSON.stringify({ regulated }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
