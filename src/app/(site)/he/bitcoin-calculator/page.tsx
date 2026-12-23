import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { BitcoinCalculatorLanding } from "@/components/intl/BitcoinCalculatorLanding";
import { HE } from "@/lib/intl/bitcoin-calculator";
import { bitcoinCalculatorLanguages } from "@/lib/intl/hreflang";

export const metadata: Metadata = {
  title: HE.title,
  description: HE.description,
  keywords: HE.keywords,
  alternates: { canonical: absoluteUrl(HE.path), languages: bitcoinCalculatorLanguages() },
  openGraph: {
    type: "website",
    locale: "he_IL",
    title: HE.title,
    description: HE.description,
    url: absoluteUrl(HE.path),
    images: [ogImage("coins/bitcoin", HE.title)],
  },
};

export default function Page() {
  return <BitcoinCalculatorLanding c={HE} />;
}
