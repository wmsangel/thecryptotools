"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { fetchLiveQuotes, type LiveQuote } from "@/lib/market/live";
import { releases, KIND_META, SOURCES, etLabel, utcLabel } from "@/lib/macro/releases";
import weekEvents from "@/lib/macro/week-events.json";
import fearGreed from "@/lib/fear-greed/snapshot.json";
import { longDate } from "@/lib/events/format";

type IssueId = "morning" | "macro" | "evening" | "tools";

const ISSUES: { id: IssueId; emoji: string; label: string }[] = [
  { id: "morning", emoji: "☀️", label: "Morning" },
  { id: "macro", emoji: "🏛️", label: "Macro" },
  { id: "evening", emoji: "🌙", label: "Evening" },
  { id: "tools", emoji: "🧮", label: "Tools" },
];

const TOOL_CARDS = [
  { href: "/tools/trade-cost-calculator", title: "What does one trade cost?", text: "Fees, spread and slippage in one number, and the price move that only breaks even." },
  { href: "/grid-trading-backtest", title: "Would a grid bot have worked?", text: "Run a grid over real daily closes and compare it with just holding." },
  { href: "/crypto-tax-deadlines", title: "When is your crypto tax due?", text: "The next filing date for ten countries, each with its official source." },
  { href: "/crypto-heatmap", title: "The market in one picture", text: "Top coins as a treemap: size is market cap, color is the change." },
];

interface Slide {
  title: string;
  body: ReactNode;
  foot: string;
  cta: { href: string; label: string };
}

const price = (p: number) =>
  p.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: p >= 1000 ? 0 : p >= 1 ? 2 : 4 });

function QuoteRows({ rows }: { rows: LiveQuote[] }) {
  return (
    <ul className="space-y-4">
      {rows.map((q) => (
        <li key={q.symbol} className="flex items-baseline justify-between gap-3">
          <span className="text-xl font-bold">{q.symbol}</span>
          <span className="text-right">
            <span className="block text-2xl font-extrabold tabular-nums">{price(q.price)}</span>
            <span className={`text-sm tabular-nums ${q.change >= 0 ? "text-gain" : "text-loss"}`}>
              {q.change >= 0 ? "▲" : "▼"} {Math.abs(q.change).toFixed(2)}% in 24h
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

const noData = <p className="muted">No live prices right now. Try again in a minute.</p>;

function priceFoot(at: string) {
  return at ? `CoinGecko (Binance if unavailable), read ${at}` : "CoinGecko (Binance if unavailable)";
}

function slidesFor(issue: IssueId, quotes: LiveQuote[] | null, at: string, today: string): Slide[] {
  const heatmap = { href: "/crypto-heatmap", label: "Open the heatmap" };
  const calendar = { href: "/economic-calendar", label: "Full economic calendar" };
  const loading = <p className="muted">Loading prices…</p>;

  if (issue === "morning") {
    const fg = fearGreed.data[0];
    const fgDay = new Date(fg.timestamp * 1000).toISOString().slice(0, 10);
    const pick = (s: string[]) => (quotes ?? []).filter((q) => s.includes(q.symbol));
    return [
      { title: "Bitcoin and Ether", body: quotes === null ? loading : quotes.length ? <QuoteRows rows={pick(["BTC", "ETH"])} /> : noData, foot: priceFoot(at), cta: heatmap },
      { title: "Other large coins", body: quotes === null ? loading : quotes.length ? <QuoteRows rows={pick(["SOL", "BNB", "XRP", "DOGE", "ADA"])} /> : noData, foot: priceFoot(at), cta: heatmap },
      {
        title: "Fear & Greed",
        body: (
          <div className="text-center">
            <div className="text-7xl font-extrabold tabular-nums">{fg.value}</div>
            <div className="mt-2 text-xl font-semibold">{fg.classification}</div>
            <p className="muted mt-3 text-sm">on a scale of 0 to 100</p>
          </div>
        ),
        foot: `alternative.me, value for ${longDate(fgDay)}`,
        cta: { href: "/fear-and-greed-index", label: "See the history" },
      },
    ];
  }

  if (issue === "macro") {
    const rel = releases.filter((r) => r.date >= today).slice(0, 3);
    const other = weekEvents.events.filter((e) => e.date >= today).slice(0, 4);
    const slides: Slide[] = rel.map((r) => ({
      title: r.date === today ? "Today" : longDate(r.date),
      body: (
        <div>
          <p className="text-2xl font-extrabold leading-snug">{KIND_META[r.kind].name}</p>
          <p className="muted mt-2 text-sm">{r.covers}</p>
          <p className="mt-4 text-lg font-semibold">{r.timeEt ? `${etLabel(r)} · ${utcLabel(r.date, r.timeEt)}` : "No fixed time"}</p>
          <p className="muted mt-4 text-sm leading-relaxed">{KIND_META[r.kind].blurb}</p>
        </div>
      ),
      foot: `${SOURCES[r.kind].publisher}, checked ${longDate(SOURCES[r.kind].checkedOn)}`,
      cta: calendar,
    }));
    if (other.length) {
      slides.unshift({
        title: "Also this week",
        body: (
          <ul className="space-y-3">
            {other.map((e) => (
              <li key={`${e.date}-${e.name}`}>
                <span className="block text-sm font-semibold">{longDate(e.date)}{e.time ? ` · ${e.time}` : ""}</span>
                <span className="muted text-sm">{e.name} ({e.source})</span>
              </li>
            ))}
          </ul>
        ),
        foot: `Checked ${longDate(weekEvents.checkedOn)}`,
        cta: calendar,
      });
    }
    return slides;
  }

  if (issue === "evening") {
    const sorted = [...(quotes ?? [])].sort((a, b) => b.change - a.change);
    const body = (rows: LiveQuote[]) => (quotes === null ? loading : rows.length ? <QuoteRows rows={rows} /> : noData);
    return [
      { title: "Strongest in 24h", body: body(sorted.slice(0, 3)), foot: `Among BTC, ETH, SOL, BNB, XRP, DOGE, ADA. ${priceFoot(at)}`, cta: heatmap },
      { title: "Weakest in 24h", body: body(sorted.slice(-3).reverse()), foot: `Among BTC, ETH, SOL, BNB, XRP, DOGE, ADA. ${priceFoot(at)}`, cta: heatmap },
    ];
  }

  return TOOL_CARDS.map((t) => ({
    title: t.title,
    body: <p className="text-xl leading-relaxed">{t.text}</p>,
    foot: "Free, no sign-up",
    cta: { href: t.href, label: "Open the tool" },
  }));
}

export function Stories({ buildDate }: { buildDate: string }) {
  const [issue, setIssue] = useState<IssueId>("morning");
  const [index, setIndex] = useState(0);
  const [quotes, setQuotes] = useState<LiveQuote[] | null>(null);
  const [at, setAt] = useState("");
  const [today, setToday] = useState(buildDate);

  useEffect(() => {
    const now = new Date();
    setToday(now.toISOString().slice(0, 10));
    // A link can open a given issue: /crypto-stories/?issue=macro
    const wanted = new URLSearchParams(window.location.search).get("issue");
    const known = ISSUES.find((i) => i.id === wanted);
    setIssue(known ? known.id : now.getHours() >= 17 ? "evening" : "morning");
    track("tool_used", { action: "view", tool_slug: "crypto-stories" });
    fetchLiveQuotes()
      .then((q) => {
        setQuotes(q);
        setAt(`${new Date().toISOString().slice(11, 16)} UTC`);
      })
      .catch(() => setQuotes([]));
  }, []);

  const slides = slidesFor(issue, quotes, at, today);
  const i = Math.min(index, slides.length - 1);
  const slide = slides[i];

  const go = useCallback(
    (step: number) => {
      setIndex((n) => Math.max(0, Math.min(slides.length - 1, n + step)));
      track("tool_used", { action: "compute", tool_slug: "crypto-stories" });
    },
    [slides.length],
  );

  const open = (id: IssueId) => {
    setIssue(id);
    setIndex(0);
    track("tool_used", { action: "compute", tool_slug: "crypto-stories" });
  };

  return (
    <div
      className="mx-auto w-full max-w-[340px]"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="flex justify-between gap-2" role="tablist" aria-label="Story issues">
        {ISSUES.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={issue === s.id} onClick={() => open(s.id)} className="flex flex-1 flex-col items-center gap-1 text-xs font-semibold">
            <span className={`flex h-14 w-14 items-center justify-center rounded-full border-2 text-2xl ${issue === s.id ? "border-brand-500" : "border-[var(--border)]"}`} aria-hidden>
              {s.emoji}
            </span>
            {s.label}
          </button>
        ))}
      </div>

      <article className="card mt-4 flex aspect-[9/16] w-full flex-col p-5" aria-live="polite">
        <div className="flex gap-1" aria-hidden>
          {slides.map((_, n) => (
            <span key={n} className={`h-1 flex-1 rounded-full ${n <= i ? "bg-brand-500" : "bg-[var(--border)]"}`} />
          ))}
        </div>
        <h2 className="mt-5 text-2xl font-extrabold tracking-tight">{slide.title}</h2>
        <div className="my-auto overflow-y-auto py-4">{slide.body}</div>
        <p className="muted text-xs leading-relaxed">{slide.foot}</p>
        <Link href={slide.cta.href} className="btn-primary mt-3 w-full text-center" onClick={() => track("cta_click", { placement: `story-${issue}` })}>
          {slide.cta.label}
        </Link>
      </article>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" className="btn-ghost" onClick={() => go(-1)} disabled={i === 0}>
          Back
        </button>
        <span className="muted text-sm tabular-nums">{i + 1} / {slides.length}</span>
        <button type="button" className="btn-ghost" onClick={() => go(1)} disabled={i === slides.length - 1}>
          Next
        </button>
      </div>
    </div>
  );
}
