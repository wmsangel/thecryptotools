"use client";

/**
 * Manually-placed ad slots.
 *
 * Renders a real AdSense <ins> unit only when BOTH are true: ads are enabled
 * (NEXT_PUBLIC_ENABLE_ADS) and the slot was given a numeric `adUnitId` from the
 * AdSense dashboard. Without an id it stays a labelled placeholder — an <ins>
 * with no valid slot id logs errors and can count against the account.
 *
 * Note this is separate from Auto ads, which Google places itself via the
 * loader script in <head> (see AdSenseScript) and which needs nothing here.
 *
 * Consent-aware: nothing that could set an advertising cookie may render before
 * the visitor has answered the banner. Personalisation follows their answer via
 * Google Consent Mode (see ConsentModeScript) and the data-npa attribute below.
 */

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gpcOn, useRegulated } from "@/lib/region";
import { CONSENT_CHANGED_EVENT, readConsent, type Consent } from "@/lib/consent";
import { site } from "@/lib/site";
import { defaultHouseAd, houseAdFor, type HouseAd as HouseAdData } from "@/lib/house-ads";
import { exchangesForContext, type TradeContext } from "@/lib/affiliate";
import { goProps } from "@/lib/go-link";

const adsEnabled = process.env.NEXT_PUBLIC_ENABLE_ADS === "true";

/**
 * The one responsive display unit created in the AdSense dashboard
 * (thecryptotools-responsive). Every manually-placed slot uses it unless a
 * callsite passes its own `adUnitId`. Overridable via env for other envs.
 */
const DEFAULT_AD_UNIT_ID = process.env.NEXT_PUBLIC_ADSENSE_SLOT || "4816673325";

/** Current consent, kept in sync with the banner. `undefined` = not decided. */
function useConsent(): Consent | undefined {
  const [consent, setConsent] = useState<Consent | undefined>(undefined);

  useEffect(() => {
    setConsent(readConsent() ?? undefined);
    const onChange = (e: Event) => setConsent((e as CustomEvent<Consent>).detail);
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
  }, []);

  return consent;
}

export function AdSlot({
  slot = "responsive",
  adUnitId,
  className = "",
}: {
  slot?: string;
  /** Numeric ad unit id from the AdSense dashboard, e.g. "1234567890". */
  adUnitId?: string;
  className?: string;
}) {
  const consent = useConsent();
  const regulated = useRegulated();
  // Outside the EEA/UK/Switzerland the slot does not wait for the banner: ads load
  // as soon as the region is known, personalised unless the visitor said no or sent
  // Global Privacy Control. Inside those regions (and when the region is unknown)
  // nothing is requested until the visitor decides.
  const openRegion = consent === undefined && regulated === false;
  const adsOk = consent ? consent.ads : openRegion && !gpcOn();
  const unitId = adUnitId ?? DEFAULT_AD_UNIT_ID;
  // Undecided (or SSR): show the neutral placeholder, never an ad request.
  const live = adsEnabled && (consent !== undefined || openRegion) && Boolean(unitId) && Boolean(site.adsenseClient);
  const pushed = useRef(false);

  useEffect(() => {
    if (!live || pushed.current) return;
    pushed.current = true;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      // A blocked or not-yet-loaded tag must never break the page.
    }
  }, [live]);

  if (live) {
    return (
      <div data-ad-slot={slot} data-npa={adsOk ? undefined : "1"} className={className}>
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={site.adsenseClient}
          data-ad-slot={unitId}
          data-ad-format="auto"
          data-full-width-responsive="true"
          {...(adsOk ? {} : { "data-npa-on-unfilled-ad": "true", "data-npa": "1" })}
        />
      </div>
    );
  }

  // AdSense not live for this slot: a cross-promo of a sister site — but ONLY on
  // the home page and /about (owner decision 2026-11-24: links to other sites of
  // the network must not run sitewide). Everywhere else the slot stays empty until
  // AdSense fills it. Never sets a cookie, so no consent gate.
  return <HouseAdOnAllowedPage slot={slot} className={className} />;
}

/** House ads are allowed on the home page and /about only. */
const HOUSE_AD_PATHS = new Set(["/", "/about"]);

function HouseAdOnAllowedPage({ slot, className = "" }: { slot: string; className?: string }) {
  const path = (usePathname() || "/").replace(/\/+$/, "") || "/";
  if (!HOUSE_AD_PATHS.has(path)) return null;
  return <HouseAd slot={slot} className={className} />;
}

/**
 * A cross-promo for one of our own sites. First render (and the static export)
 * shows the English default so hydration matches; after mount we swap in a
 * Russian ad for Russian-speaking visitors. See src/lib/house-ads.ts.
 */
function HouseAd({ slot, className = "" }: { slot: string; className?: string }) {
  const [ad, setAd] = useState<HouseAdData>(defaultHouseAd);

  useEffect(() => {
    // Client-only: navigator.language is unavailable during the static export,
    // and Math.random() here is safe because the first paint already committed.
    setAd(houseAdFor(navigator.language, Math.random()));
  }, []);

  return (
    <a
      href={ad.href}
      target="_blank"
      rel="sponsored nofollow noopener noreferrer"
      data-ad-slot={slot}
      data-house-ad={ad.id}
      data-house-ad-placement={slot}
      className={`group card card-hover relative flex min-h-[96px] flex-col justify-center gap-1.5 overflow-hidden border-l-[3px] border-l-brand-500 p-4 pl-5 ${className}`}
    >
      {/* Honest, unobtrusive marker: these are cross-promos of our own network. */}
      <span className="absolute right-3 top-3 text-[9px] font-medium uppercase tracking-wider muted opacity-70">
        Our network
      </span>
      <span className="w-fit rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-ink">
        {ad.eyebrow}
      </span>
      <span className="text-sm font-bold leading-snug">{ad.title}</span>
      <span className="muted text-xs leading-snug">{ad.description}</span>
      <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-ink">
        {ad.cta}
        <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">→</span>
      </span>
    </a>
  );
}

/**
 * A real, disclosed exchange call-to-action. Renders the best-fitting partner
 * exchange for the page (derivatives vs spot) from platforms.ts, and nothing at
 * all if no exchange has a real referral link configured — never a placeholder.
 */
export function AffiliateBanner({
  className = "",
  context = "spot",
  coinSymbol,
  placement = "sidebar",
}: {
  className?: string;
  context?: TradeContext;
  /** When set, the CTA reads "Trade BTC on …" instead of the generic verb. */
  coinSymbol?: string;
  /** GA attribution for which slot converted. */
  placement?: string;
}) {
  const picks = exchangesForContext(context, 3);
  if (picks.length === 0) return null;
  const [primary, ...alts] = picks;
  const verb = coinSymbol ? `Trade ${coinSymbol}` : "Start trading";

  return (
    <div className={`card p-5 ${className}`}>
      <div className="text-xs font-semibold uppercase tracking-wide text-brand-ink">Partner</div>
      <div className="mt-1 font-semibold">{verb} on {primary.name}</div>
      <p className="muted mt-1 text-xs leading-relaxed">{primary.bonus}</p>
      <a {...goProps(primary.slug, placement)} className="btn-primary mt-3 w-full">
        {verb} on {primary.name} →
      </a>
      {alts.length > 0 && (
        <p className="muted mt-3 text-xs">
          Also:{" "}
          {alts.map((a, i) => (
            <span key={a.slug}>
              {i > 0 && " · "}
              <a
                {...goProps(a.slug, placement)}
                className="font-semibold text-brand-ink hover:underline"
              >
                {a.name}
              </a>
            </span>
          ))}
        </p>
      )}
      <p className="muted mt-3 text-[11px] leading-snug">
        Partner links — we may earn a commission at no extra cost to you. See our{" "}
        <a href="/affiliate-disclosure" className="underline hover:text-brand-ink">affiliate disclosure</a>.
      </p>
    </div>
  );
}

export function SponsoredSlot({ className = "" }: { className?: string }) {
  return (
    <div className={`card border-dashed p-4 ${className}`}>
      <div className="text-xs font-semibold uppercase tracking-wide muted">Sponsored tool</div>
      <p className="muted mt-1 text-xs">Highlight a sponsored tool here.</p>
    </div>
  );
}
