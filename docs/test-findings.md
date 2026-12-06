# Test findings (vitest)

Branch: `cursor/lib-tests`. Product code was **not** changed; defects are marked
`it.fails(...)` with a `// BUG:` comment in the suite.

## Confirmed bugs

| Area | Observation | Severity | Suggested fix (not applied) |
|---|---|---|---|
| `seo.description` length | 15 tools exceed 160 chars: `profit-calculator` (199), `grid-calculator` (168), `fake-wallet-generator` (237), `fake-portfolio-generator` (247), `json-generator` (186), `lp-value-calculator` (185), `bitcoin-fire-calculator` (178), `staking-rewards-calculator` (188), `token-vesting-dilution-calculator` (167), `win-rate-calculator` (203), `tokenomics-calculator` (161), `tax-loss-harvesting-calculator` (177), `take-profit-ladder-calculator` (166), `margin-calculator` (171), `token-burn-calculator` (168) | med | Trim each `seo.description` in the matching `src/lib/tools/configs/<slug>.ts` to ≤155 chars |
| `relatedSlugs` | `dca-calculator` links to `dca-vs-lumpsum-calculator`, but the registered slug is `dca-vs-lump-sum-calculator` | med | Fix the typo in `src/lib/tools/configs/dca-calculator.ts` (`relatedSlugs`) |
| `max-drawdown-calculator` | `compute` **throws** `Error: Enter at least two values…` on empty/zero inputs instead of returning `{ value: "—", note }` | high | Catch invalid input inside `src/lib/tools/configs/max-drawdown-calculator.ts` and return a structured note (engine should never see a thrown Error from a tool) |

## Notes

- `go-map.generated.json` values are `{ u?: string, n: string }`, not bare URL
  strings. The `amazon` entry has no `u` (destination built per click). Tests
  assert that shape.
- Manual `/go` offers outside `platforms.ts`: `2ndnumber`, `ishosting`,
  `protonvpn`, `expressvpn`, plus `amazon`.

## Resolved 2026-12-06
All three findings fixed on main (descriptions trimmed to <=160, dca-calculator related slug, max-drawdown returns a note); the it.fails markers were switched to regular tests.
