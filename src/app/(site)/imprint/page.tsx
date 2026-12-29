import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const path = "/imprint";

export const metadata: Metadata = {
  title: "Imprint (Legal Notice)",
  description: "Who runs TheCryptoTools: operator name, postal address and contact email.",
  alternates: { canonical: absoluteUrl(path) },
};

export default function ImprintPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Breadcrumbs trail={[{ name: "Imprint", path }]} />
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Imprint</h1>
      <p className="muted mt-4 leading-relaxed">TheCryptoTools (thecryptotools.com) is run by:</p>
      <address className="mt-4 not-italic leading-relaxed">
        Igor Nikolaevich Zagorodnyi, individual entrepreneur
        <br />
        Dzhal-29 microdistrict, building 7
        <br />
        Bishkek, Kyrgyz Republic
        <br />
        Email: <a href="mailto:info@thecryptotools.com" className="underline">info@thecryptotools.com</a>
      </address>
      <p className="muted mt-6 leading-relaxed">
        See also the <Link href="/privacy" className="underline">privacy policy</Link>, the{" "}
        <Link href="/terms" className="underline">terms</Link> and the{" "}
        <Link href="/affiliate-disclosure" className="underline">affiliate disclosure</Link>.
      </p>
    </div>
  );
}
