import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { BitcoinCalculatorLanding } from "@/components/intl/BitcoinCalculatorLanding";
import { RU } from "@/lib/intl/bitcoin-calculator";
import { bitcoinCalculatorLanguages } from "@/lib/intl/hreflang";

export const metadata: Metadata = {
  title: RU.title,
  description: RU.description,
  keywords: RU.keywords,
  alternates: { canonical: absoluteUrl(RU.path), languages: bitcoinCalculatorLanguages() },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    title: RU.title,
    description: RU.description,
    url: absoluteUrl(RU.path),
    images: [ogImage("coins/bitcoin", RU.title)],
  },
};

export default function Page() {
  return <BitcoinCalculatorLanding c={RU} />;
}
