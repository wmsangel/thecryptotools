import type { CoinStaking } from "./types";

/**
 * How to phrase a staking rate. A range with a published source and a check date
 * may be stated as a fact; one without is only an editable example value.
 */
export function rateWording(st: CoinStaking): string {
  return st.source
    ? `${st.range}, per ${st.source.label}, checked ${st.source.checkedOn}`
    : "an editable example value, not a quoted yield";
}
