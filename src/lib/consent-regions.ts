/**
 * Regions where analytics and advertising storage stay DENIED until the visitor
 * opts in: the EEA (EU 27 + Iceland, Liechtenstein, Norway), the United Kingdom
 * and Switzerland. Everywhere else the defaults are granted and the visitor can
 * still refuse at any time; a Global Privacy Control signal is honoured worldwide.
 *
 * Format follows Google Consent Mode: `region` takes ISO 3166-1 alpha-2 codes
 * (https://developers.google.com/tag-platform/security/guides/consent#region-specific_behavior);
 * the most specific default wins. functions/region.js repeats this list for the
 * server-side check — tests/consent-regions.test.ts keeps the two identical.
 */
export const CONSENT_DENIED_REGIONS = [
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE",
  "IS","LI","NO","GB","CH",
] as const;
