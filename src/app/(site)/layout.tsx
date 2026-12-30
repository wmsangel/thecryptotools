import type { Metadata, Viewport } from "next";
import "../globals.css";
import { buildBaseMetadata, websiteJsonLd, organizationJsonLd } from "@/lib/seo";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PriceTicker } from "@/components/PriceTicker";
import { ChunkGuardScript } from "@/components/ChunkGuardScript";
import { ThemeScript } from "@/components/ThemeScript";
import { site } from "@/lib/site";
import { ConsentModeScript } from "@/components/ConsentModeScript";
import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { IznBeacon } from "@/components/analytics/IznBeacon";
import { CookieConsent } from "@/components/CookieConsent";
import { DonateButton } from "@/components/DonateButton";
import { NewYearBanner } from "@/components/layout/NewYearBanner";
import { OutboundTracker } from "@/components/analytics/OutboundTracker";
import { ServiceWorker } from "@/components/ServiceWorker";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = buildBaseMetadata();

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#16b378" },
    { media: "(prefers-color-scheme: dark)", color: "#070b14" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Warm up the two hosts every page hits immediately: the price ticker
            fires a CoinGecko/Binance fetch on mount. preconnect opens the TLS
            connection early; the ad/analytics hosts are deferred, so a cheaper
            dns-prefetch is enough for them. */}
        <link rel="preconnect" href="https://api.coingecko.com" />
        <link rel="preconnect" href="https://api.binance.com" />
        <link rel="dns-prefetch" href="https://api.coingecko.com" />
        <link rel="dns-prefetch" href="https://api.binance.com" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <ChunkGuardScript />
        <ThemeScript />
        {site.adsenseClient ? (
          <meta name="google-adsense-account" content={site.adsenseClient} />
        ) : null}
        <AdSenseScript />
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      </head>
      <body className="min-h-screen font-sans">
        {/* Consent Mode v2 defaults: first child of <body>, not <head>. An inline
            script in <head> next to adsbygoogle.js (which injects its own script at
            the top of <head>) breaks hydration (React #418). It still runs at parse
            time, long before the async AdSense/GA tags finish loading. */}
        <ConsentModeScript />
        <GoogleAnalytics />
        <IznBeacon />
        {/* First tab stop on every page: the header alone is ~15 links, and a
            keyboard or screen-reader user should not walk them to reach the
            calculator they came for. */}
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <Header />
        <PriceTicker />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <DonateButton />
        <NewYearBanner />
        <CookieConsent />
        <OutboundTracker />
        <ServiceWorker />
      </body>
    </html>
  );
}
