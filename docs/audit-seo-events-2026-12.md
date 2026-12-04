# Audit — SEO, events, /go, CSP, landings (2026-12)

**Repo:** `~/Sites/izn.crypto` (thecryptotools.com)  
**Branch:** `cursor/seo-events-audit`  
**Build:** `npx next build` → exit 0 (`/tmp/cursor-aud-build.log`)  
**Corpus:** `out/sitemap.xml` = **772** URLs; HTML pages in sitemap audited = **772**  
**Method:** throwaway parser `/tmp/cursor-aud-seo.py` (not in repo); events via `rg` on `src/` + glossary `~/Sites/izn.project.stats/events-glossary.json` (read-only).  
**Scope:** report only — no product code changed.

---

## 1. SEO invariants (sitemap HTML)

| Check | Pass | Fail | Notes |
|---|---:|---:|---|
| Exactly one `<title>` | 772 | 0 | — |
| `<title>` ≤ 65 chars | 743 | **29** | see offenders |
| Exactly one `<h1>` | 772 | 0 | — |
| Meta description present | 772 | 0 | — |
| Meta description 70–160 chars | 476 | **296** (27 short + 269 long) | see offenders |
| Self-referential canonical + trailing slash | 772 | 0 | — |
| `noindex` on a sitemap URL | — | **0** | clean |
| JSON-LD parses | 772 | 0 | — |
| Tool pages: WebApplication + FAQPage + BreadcrumbList | 74/75 tools | **1** | `/tools/` index only — expected (not a tool) |
| OG tags present | 772 | 0 | — |
| Twitter tags present | 772 | 0 | — |

### Title > 65 (29) — up to 20 offenders
1. `/coins/artificial-superintelligence-alliance/average-price-calculator/` (66)
2. `/coins/artificial-superintelligence-alliance/liquidation-calculator/` (66)
3. `/crypto-halving-countdown/` (66)
4. `/crypto-tax-report/` (69)
5. `/guides/bitcoin-halving-explained/` (66)
6. `/guides/crypto-lending-and-borrowing/` (66)
7. `/guides/crypto-mining-profitability/` (77)
8. `/guides/crypto-portfolio-diversification/` (73)
9. `/guides/crypto-tax-loss-harvesting/` (73)
10. `/guides/crypto-taxes-australia/` (73)
11. `/guides/crypto-taxes-canada/` (69)
12. `/guides/crypto-taxes-germany/` (69)
13. `/guides/crypto-taxes-united-kingdom/` (77)
14. `/guides/crypto-taxes-united-states/` (73)
15. `/guides/how-to-calculate-liquidation-price/` (69)
16. `/guides/how-to-read-funding-rates/` (66)
17. `/guides/impermanent-loss-explained/` (66)
18. `/guides/position-sizing-and-kelly-criterion/` (73)
19. `/guides/what-is-apy-vs-apr-in-crypto/` (66)
20. `/investment-calculator/artificial-superintelligence-alliance/` (66)

**Fix:** shorten `seo.title` / guide frontmatter titles in the matching page module under `src/app/(site)/…` or guide MD; keep brand out of the title (already the site policy in `src/lib/seo.ts`).

### Meta description length
- **Short (<70, 27):** mostly `/glossary/*` and a few `/category/*` (e.g. `/glossary/dca/` 65, `/category/converters/` 58).  
  **Fix:** pad glossary blurbs in the glossary data source / page generator.
- **Long (>160, 269):** dominated by long coin+tool templates and some tool `seo.description` values (same set flagged by vitest on `cursor/lib-tests`).  
  **Fix:** trim `seo.description` in `src/lib/tools/configs/<slug>.ts` and coin-page description builders to ≤155.

### Duplicate titles (6 groups) — all `/dca/*` strategy variants
Examples:
- `Classic DCA grid — live results across 6 coins` → 9 URLs  
- `Classic DCA grid — live results across 1 coins` → 5 URLs  
- `Trend-filter DCA grid — live results across 6 coins` → 5 URLs  

**Fix:** include distinctive strategy params (TP / SO / coverage) in `<title>` in `src/app/(site)/dca/…`.

### Duplicate descriptions (2 groups)
Near-identical DCA strategy twins (`…-1f0c9` vs `…-1lcs3`, `…-1dpwr` vs `…-njtxy`).  
**Fix:** same as titles — uniquify copy or consolidate duplicates / noindex clones.

### noindex pages absent from sitemap
**142** noindex HTML pages found; none of them appear in the sitemap (correct). Sample: `/404/`, `/offline/`, low-demand `/coins/<coin>/<tool>/` variants.

---

## 2. Internal links

| Metric | Count |
|---|---:|
| Broken internal `href` (no file + no `public/_redirects` rule) | **0** |
| Orphan sitemap pages (0 inbound internal links) | **1** |

### Orphans (1)
1. `/ethereum-staking-comparison/`

**Fix:** add to homepage/tools/related links or `relatedSlugs` / spotlight; file: `src/app/(site)/ethereum-staking-comparison/` + nav/registry consumers.

---

## 3. `/go` invariants

| Check | Result |
|---|---|
| Raw partner URLs in static HTML `href` (tp.media, indoleads, admitad, amazon, binance ref, tracker hosts…) | **0** |
| Literal `/go/<id>` in static HTML `href` | **0** (only `data-go`) |
| Every `data-go` id ∈ `src/lib/go-map.generated.json` | **pass** |
| Affiliate anchors `rel` contains `sponsored` + `nofollow` | **pass** |

Markup path: `goProps()` in `src/lib/go-link.ts` → `OutboundTracker` signs at click time (`src/lib/go-token.ts` + `functions/go/[[path]].js`).

---

## 4. Events

### What the engine / main page types emit

| Surface | Events (GA4 `track` → beacon via `sendBeacon`) |
|---|---|
| Config tools (`ToolEngine`) | `tool_used{action:view}` → beacon **`tool_opened{tool}`**; after first real edit + **1.2s debounce**, one `tool_used{action:compute}` → beacon **`tool_used{tool,action:run}`**; copy/share actions as `tool_used{action:…}` |
| Fake studio | `tool_used` view/compute/download/copy_result → download maps to beacon **`download{tool,format}`** |
| Search (`SearchBar`) | `search{len,results,kind}` → beacon **`search{len,kind}`** (never query text) |
| Affiliate / outbound | `affiliate_click{platform,placement}`, `cta_view{…}`, `outbound_click{host}` |
| Portfolio / backtests / tax | `portfolio_run`, `backtest_run`, `grid_backtest_run`, `harvest_plan_built`, `cost_basis_compared`, `tax_report_built`, `tax_report_export` → mapped to tool_used/download |
| Misc | `consent_choice`, `favorite_toggle`, `category_filter`, `live_price_click/error`, `guide_scroll`, `share_click`, `donate_*`, `embed_copy`, filters |

### Vs network standard
| Standard | Status |
|---|---|
| `tool_opened{tool}` | OK (via `tool_used` action=view) |
| `tool_used{tool,…}` | OK (debounced compute) |
| `download{tool,format}` | OK where download exists |
| `print` | **Missing** — no `track("print")` anywhere |
| `affiliate_click{network,placement}` | OK (`platform` mirrored to network in beacon) |
| `cta_click{placement}` | **Gap** — glossary lists `cta_click`; code uses `cta_view` + `donate_cta_click`, not `cta_click` |
| `outbound_click{host}` | OK |
| `search` (len/results/kind only) | OK |

### Flags
| Flag | Finding | Severity |
|---|---|---|
| Free text / user input in events | **None found** in `track()` call sites; search sends length only; CSV loader explicitly avoids file names (`CsvIntake.tsx`) | — |
| PII-ish params | No emails/ids/filenames in event payloads reviewed | — |
| CTA / download without event | Generic non-affiliate buttons (e.g. plain “Copy” beyond ToolEngine) mostly covered; **no print tracking**; glossary `cta_click` unused | low–med |
| `tool_used` on every keystroke | **Mitigated** in `ToolEngine.tsx`: `trackedUse` + **1200ms** debounce after first interaction | OK |

---

## 5. CSP / headers

**Confirm:** `public/_headers` sets nosniff, Referrer-Policy, HSTS, Permissions-Policy, cache rules — **no Content-Security-Policy**.  
`functions/_middleware.js` only forces host → `thecryptotools.com` (301). **No CSP there either.**

### Proposed Report-Only header
Add under `/*` in `public/_headers` (do **not** enforce until hashes verified on prod):

```
Content-Security-Policy-Report-Only: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: https:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://fundingchoicesmessages.google.com https://b.izntools.com; connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://b.izntools.com https://api.coingecko.com https://api.binance.com; frame-src https://googleads.g.doubleclick.net https://tpc.doubleclick.net https://*.googlesyndication.com; report-uri https://b.izntools.com/csp
```

Replace `'unsafe-inline'` in `script-src` with hashes once stable (homepage `out/index.html`, first body inline scripts, Asia/Bishkek build of 2026-12-04):

| Role | Component | sha256 (base64) |
|---|---|---|
| Consent Mode + gtag stub | `src/components/ConsentModeScript.tsx` | `sha256-z/5nSUObNAXZj1XeeYy0JygDGN69Q2M9O91ev2zdLjc=` |
| GA4 loader inline | `src/components/analytics/GoogleAnalytics.tsx` | `sha256-BIhtIqW4VC/l++aKoM2Mc7Mwf3XubBsXiTbwlcg++hg=` |
| `iznTrack` stub | `src/components/analytics/IznBeacon.tsx` | `sha256-CAf5j45h7XXw/M3813Cc/IpT6p0n43vxTNtO6jlLnso=` |

Also allow Next.js flight payloads (`self.__next_f…`) via additional hashes or keep a temporary `'unsafe-inline'` until a nonce pipeline exists. JSON-LD blocks are `type=application/ld+json` (not executed).

---

## 6. Tool landing quality

Visible HTML word counts include chrome (nav/footer), so **config `article` + FAQ** is the right quality signal.

**75** tool configs. **72** lack a ≥350-word article and/or have &lt;3 FAQ (most have exactly 3 FAQ and no `article`).

### 15 weakest to enrich (do not write content here)
1. `average-entry-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/average-entry-calculator.ts`
2. `base64-encoder-decoder` — article_words=0, faq=3 → `src/lib/tools/configs/base64-encoder.ts` *(noindex candidate already possible)*
3. `bitcoin-halving-countdown` — article_words=0, faq=3 → `src/lib/tools/configs/halving-countdown.ts`
4. `black-scholes-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/black-scholes-calculator.ts`
5. `break-even-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/break-even-calculator.ts`
6. `crypto-airdrop-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/crypto-airdrop-calculator.ts`
7. `crypto-loan-ltv-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/crypto-loan-ltv-calculator.ts`
8. `crypto-price-converter` — article_words=0, faq=3 → `src/lib/tools/configs/crypto-price-converter.ts`
9. `crypto-tax-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/crypto-tax-calculator.ts`
10. `dca-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/dca-calculator.ts` *(high traffic — priority)*
11. `dca-vs-lump-sum-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/dca-vs-lumpsum-calculator.ts`
12. `eth-unit-converter` — article_words=0, faq=3 → `src/lib/tools/configs/eth-unit-converter.ts`
13. `funding-rate-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/funding-rate-calculator.ts`
14. `futures-pnl-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/futures-pnl-calculator.ts`
15. `gas-fee-calculator` — article_words=0, faq=3 → `src/lib/tools/configs/gas-fee-calculator.ts`

Also short-but-present articles (&lt;350 words): `nft-mint-cost-calculator` (107), `hodl-vs-sell-calculator` (112), `bridge-fee-calculator` (118), `stablecoin-interest-calculator` (155), `apy-calculator` (306).

---

## 7. Performance quick wins (from build output only)

### Largest HTML (built `out/`)
| Page | Size |
|---|---:|
| `/bitcoin-rainbow-chart/` | 351 KB |
| `/portfolio/correlation/` | 288 KB |
| `/coins/` | 265 KB |
| `/exchanges/` | 256 KB |
| `/guides/` | 249 KB |
| `/glossary/` | 215 KB |
| `/tools/profit-calculator/` | 200 KB |
| `/` | 199 KB |

### Largest First Load JS (`next build` table)
| Route | Page JS | First Load JS |
|---|---:|---:|
| `/tools/[slug]` | 8.69 KB | **198 KB** |
| `/coins/[coin]/[tool]` | 0.6 KB | 190 KB |
| `/` | 2.76 KB | 186 KB |
| `/tools` | 2.2 KB | 174 KB |
| `/dca` | 4.31 KB | 149 KB |
| `/tax-loss-harvesting` | **12.7 KB** | 132 KB |

### Images without width/height
**0** in sitemap HTML (good).

### Render-blocking `<script>` in `<head>` (non-async)
Next polyfills + inline runtime appear without `async`/`defer` on essentially every page (~sitewide). AdSense async tag is already excluded.  
**Fix (long):** rely on Cloudflare early hints / keep polyfill as-is (Next default); not a one-line win. Prefer CSP + fewer third parties over fighting the polyfill.

---

## Finding → severity → file → effort

| # | Finding | Severity | File to change | Effort |
|---|---|---|---|---|
| 1 | 269 meta descriptions >160 chars (tools + coin pages) | high | `src/lib/tools/configs/*.ts`, coin description builders | M |
| 2 | Most tool landings lack ≥350-word `article` (72/75) | high | `src/lib/tools/configs/<slug>.ts` (start with DCA / profit / position-size) | L |
| 3 | Duplicate DCA strategy titles/descriptions | high | `src/app/(site)/dca/` title/description builders | M |
| 4 | 29 titles >65 chars | med | guide MD / page `seo.title` modules | S |
| 5 | 27 meta descriptions &lt;70 (glossary/category) | med | glossary content source | S |
| 6 | No CSP at all | med | `public/_headers` (Report-Only first) | M |
| 7 | Orphan `/ethereum-staking-comparison/` | med | layout/nav + internal links | S |
| 8 | Glossary `cta_click` unused; only `cta_view` / `donate_cta_click` | med | `src/lib/analytics.ts` + CTA components **or** glossary | S |
| 9 | No `print` event | low | print handlers if any UI adds print | S |
| 10 | `/tools/[slug]` First Load JS 198 KB | med | ToolEngine / shared layout splitting | L |
| 11 | Rainbow chart HTML 351 KB | med | `src/app/(site)/bitcoin-rainbow-chart/` data inlining | M |
| 12 | Correlation page HTML 288 KB | med | portfolio correlation data payload | M |
| 13 | Sitewide Next polyfill blocking in `<head>` | low | framework constraint — document only | L |
| 14 | Short articles (&lt;350) on newer tools (nft-mint, bridge-fee, …) | med | matching configs | M |
| 15 | `dca-calculator` relatedSlug typo (`dca-vs-lumpsum` vs `dca-vs-lump-sum`) | med | `src/lib/tools/configs/dca-calculator.ts` | S |
| 16 | Several `seo.description` >160 (also in vitest findings) | med | same as #1 | S |
| 17 | `max-drawdown-calculator` throws on empty input | high | `src/lib/tools/configs/max-drawdown-calculator.ts` | S |
| 18 | Coin pages with long ASI alliance titles | low | coin display-name shortening in title template | S |
| 19 | `/crypto-tax-report/` title 69 chars | low | page metadata | S |
| 20 | Beacon/GA/AdSense need CSP allowlist before enforce | med | `public/_headers` + hash refresh on script edits | M |
| 21 | DCA twin URLs with identical meta (possible soft-duplicate) | med | consolidate or noindex weaker twin | M |
| 22 | Category pages thin descriptions | low | category copy in `src/lib/categories.ts` / pages | S |
| 23 | Tax CSV events OK (no filename) — keep invariant in review | low | `src/components/taxreport/CsvIntake.tsx` | S |
| 24 | `/exchanges/` & `/guides/` index HTML heavy | low | list pagination / less JSON-LD repetition | M |
| 25 | Confirm Report-Only CSP does not break AdSense Funding Choices | med | validate in staging with CF | M |

Sorted roughly by severity then impact. Items 15–17 overlap the `cursor/lib-tests` `docs/test-findings.md` list — promote those to CRM first (already proven by failing tests).
