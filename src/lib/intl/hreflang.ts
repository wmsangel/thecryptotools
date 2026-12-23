import { absoluteUrl } from "@/lib/site";
import { HE, RU } from "./bitcoin-calculator";

/** hreflang cluster for the Bitcoin calculator: English hub plus the he and ru landings. */
export function bitcoinCalculatorLanguages(): Record<string, string> {
  return {
    en: absoluteUrl("/coins/bitcoin"),
    he: absoluteUrl(HE.path),
    ru: absoluteUrl(RU.path),
    "x-default": absoluteUrl("/coins/bitcoin"),
  };
}
