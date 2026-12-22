import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { AdSlot } from "@/components/ads/AdSlot";
import { FaqSection } from "@/components/FaqSection";
import { SafetyGuideLink } from "@/components/SafetyGuideLink";
import { GuideAffiliateCTA } from "@/components/guides/GuideAffiliateCTA";
import { BalanceChecker } from "./BalanceChecker";

const TITLE = "Bitcoin Address Balance Checker — BTC Balance & USD Value";
const DESCRIPTION =
  "Paste any public Bitcoin address to see its confirmed balance, unconfirmed change, total received and sent, and the USD value. Free, no signup, nothing stored.";
const PATH = "/bitcoin-address-balance-checker";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "bitcoin address balance checker",
    "bitcoin wallet balance checker",
    "check bitcoin address balance",
    "btc address balance",
    "bitcoin address lookup",
    "check btc wallet balance",
    "bitcoin balance by address",
  ],
  alternates: { canonical: absoluteUrl(PATH) },
  openGraph: {
    type: "website",
    title: TITLE,
    description: "Look up the balance of any public Bitcoin address in dollars and BTC. Free and private.",
    url: absoluteUrl(PATH),
    images: [ogImage("bitcoin-address-balance-checker", "Bitcoin Address Balance Checker")],
  },
};

const FAQS = [
  {
    q: "How do I check the balance of a Bitcoin address?",
    a: "Paste the public address (it starts with 1, 3 or bc1) into the box and press Check balance. The page asks the public mempool.space service for that address and shows the confirmed balance, any unconfirmed change, the total ever received and sent, the number of transactions and the dollar value at the current Bitcoin price.",
  },
  {
    q: "How is the balance calculated?",
    a: "Bitcoin has no account balance field. An address owns unspent outputs, so its balance is the sum of everything ever sent to it minus everything that has been spent from it. The checker shows exactly that: total received − total sent = confirmed balance. Unconfirmed transactions are shown separately until they enter a block.",
  },
  {
    q: "Is it safe to paste my address here?",
    a: "A Bitcoin address is public by design and cannot be used to move funds. The address is sent from your browser to mempool.space to read the balance, so that service (and its network provider) can see your IP address and the address you looked up; we run no server and store nothing. The thing you must never paste anywhere is a seed phrase or a private key.",
  },
  {
    q: "Why does an exchange deposit address show a strange balance?",
    a: "Exchanges reuse and sweep deposit addresses internally, so an address they gave you often shows zero or a number that has nothing to do with your account balance. Your exchange balance lives in the exchange's own database, not on that address.",
  },
  {
    q: "Can I check an xpub, an Ethereum address or Lightning?",
    a: "No. This tool reads single Bitcoin addresses on the main chain. An extended public key (xpub) covers many addresses and reveals your whole wallet history to whoever receives it, so it is deliberately not accepted. Ethereum and other chains use different address formats and need a different data source. Lightning balances are not visible on-chain.",
  },
  {
    q: "Why is the confirmed balance different from my wallet app?",
    a: "A wallet usually owns many addresses (a fresh one for every receive and a change address for every spend), so one address is only a slice of your balance. Add the addresses together, or look at the wallet's own total. Unconfirmed transactions also change the wallet total before they change the confirmed balance here.",
  },
  {
    q: "Where does the dollar value come from?",
    a: "The BTC amount comes from mempool.space and the price from CoinGecko, both read live in your browser when you press the button, and the result shows when it was read. If the price service does not answer, the BTC balance is still shown and the USD line says it is unavailable.",
  },
];

const link = "font-semibold text-brand-ink hover:underline";

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Bitcoin Address Balance Checker",
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          url: absoluteUrl(PATH),
          description: DESCRIPTION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />

      <Breadcrumbs trail={[{ name: "Bitcoin address balance checker", path: PATH }]} />

      <header>
        <div className="eyebrow">Wallet tools</div>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Bitcoin address balance checker
        </h1>
        <p className="muted mt-3 max-w-2xl text-lg leading-relaxed">
          Paste a public Bitcoin address and see what it holds right now: confirmed balance in BTC and
          dollars, what is still waiting in the mempool, and how much has ever moved through it. No
          signup, and we store nothing.
        </p>
      </header>

      <BalanceChecker />

      <p className="muted mt-3 text-sm">
        Source: on-chain data from the mempool.space public REST API, price from the CoinGecko public
        API; both are read live in your browser and the result shows the time it was read.
      </p>

      <AdSlot slot="btc-balance-below" className="my-10" />

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">How to check a Bitcoin balance</h2>
        <ol className="muted mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Copy the address from your wallet&apos;s Receive screen, a block explorer or an invoice. It starts with 1, 3 or bc1.</li>
          <li>Paste it above and press Check balance. The format is checked in your browser first, so a pasted seed phrase or an Ethereum address is rejected before anything is sent.</li>
          <li>Read the confirmed balance, then the unconfirmed change and the totals. The line under the result states when the data was read.</li>
        </ol>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">What the numbers mean</h2>
        <p className="muted mt-3 leading-relaxed">
          Bitcoin does not keep a balance per address the way a bank does. Every payment creates an
          output locked to an address, and spending it destroys that output and creates new ones. The
          balance of an address is therefore a sum: everything it has ever received minus everything it
          has ever spent. That is why this page shows the three numbers side by side. An address that
          received 1 BTC and sent 1 BTC has a balance of zero but a history of 1 BTC received.
        </p>
        <p className="muted mt-3 leading-relaxed">
          Confirmed means the transactions are in a block. Unconfirmed change is the net effect of
          transactions that were broadcast but not yet mined; it can be positive (a payment on its way
          in) or negative (a spend waiting to confirm), and it can disappear if the transaction is
          replaced or dropped. Treat only the confirmed figure as settled.
        </p>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">What this tool cannot tell you</h2>
        <ul className="muted mt-3 list-disc space-y-2 pl-5 leading-relaxed">
          <li>Who owns the address. An address is a pseudonym, and this page does not try to identify anyone.</li>
          <li>The balance of a whole wallet. One wallet normally spreads funds over many addresses.</li>
          <li>Anything about Ethereum, Solana or other chains, or Lightning channels.</li>
          <li>
            Your profit or loss. For that, use the{" "}
            <Link href="/tools/profit-calculator" className={link}>crypto profit calculator</Link> or the{" "}
            <Link href="/tools/average-entry-calculator" className={link}>average entry calculator</Link>.
          </li>
        </ul>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">Privacy: what leaves your browser</h2>
        <p className="muted mt-3 leading-relaxed">
          This site is a set of static files and has no server that could receive your address. Your
          browser sends the address straight to mempool.space to read the balance and asks CoinGecko for
          the price, so those two services see your IP address and the request, like any website you
          visit. Looking up an address does not link it to you on our side, because we never see it.
          Only the fact that the tool was used is counted, in the same anonymous way as every other
          page. See the{" "}
          <Link href="/privacy" className={link}>privacy policy</Link> for the full list of third parties.
        </p>
      </section>

      <SafetyGuideLink placement="tool-btc-balance-safety" className="mt-10 max-w-3xl" />

      <div className="max-w-3xl">
        <GuideAffiliateCTA kind="wallet" placement="tool-bitcoin-address-balance-checker" />
      </div>

      <FaqSection faq={FAQS} />

      <section className="mt-14">
        <h2 className="text-2xl font-extrabold tracking-tight">Related</h2>
        <ul className="mt-3 space-y-2">
          <li><Link href="/guides/crypto-wallet-security" className={link}>Crypto wallet security: the complete self-custody guide</Link></li>
          <li><Link href="/tools/dca-calculator" className={link}>Crypto DCA calculator</Link></li>
          <li><Link href="/crypto-tax-calculator" className={link}>Crypto tax calculator</Link></li>
          <li><Link href="/coins/bitcoin" className={link}>Bitcoin calculators and live price</Link></li>
        </ul>
      </section>
    </div>
  );
}
