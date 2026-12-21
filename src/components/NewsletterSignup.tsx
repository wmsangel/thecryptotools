"use client";

import { useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { NEWSLETTER } from "@/lib/newsletter";

type Ml = ((...args: unknown[]) => void) & { q?: unknown[] };

/** MailerLite's script is third-party, so it loads only after the reader asks for the form. */
function loadMailerLite() {
  const w = window as unknown as { ml?: Ml };
  if (w.ml) return;
  const ml: Ml = (...args) => {
    (ml.q = ml.q || []).push(args);
  };
  w.ml = ml;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://assets.mailerlite.com/js/universal.js";
  document.head.appendChild(s);
  ml("account", NEWSLETTER.account);
}

export function NewsletterSignup() {
  const [open, setOpen] = useState(false);
  if (!NEWSLETTER.live) return null;

  return (
    <div className="mb-10 border-b border-[var(--border)] pb-8">
      <h2 className="text-lg font-bold">New tools and guides by email</h2>
      <p className="muted mt-1 text-sm">
        We send a confirmation link first; nothing else arrives until you click it. Your address is stored and
        processed by MailerLite, see our{" "}
        <Link href="/privacy" className="underline hover:text-brand-ink">
          privacy policy
        </Link>
        .
      </p>
      {open ? (
        <div className="mt-4 max-w-md" onSubmitCapture={() => track("cta_click", { placement: "newsletter-subscribe" })}>
          <div className="ml-embedded" data-form={NEWSLETTER.form} />
        </div>
      ) : (
        <button
          type="button"
          className="mt-4 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white"
          onClick={() => {
            track("cta_click", { placement: "newsletter-open" });
            loadMailerLite();
            setOpen(true);
          }}
        >
          Subscribe by email
        </button>
      )}
    </div>
  );
}
