import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { CHUNK_GUARD_SCRIPT, isChunkLoadError } from "@/lib/chunk-guard";

const CHUNK = "https://thecryptotools.com/_next/static/chunks/app/(site)/layout-abc.js";

/** One page load: a fresh window sharing the tab's sessionStorage. */
function load(store = new Map<string, string>(), opts: { onLine?: boolean; noStorage?: boolean; now?: number } = {}) {
  const listeners: Record<string, (e: unknown) => void> = {};
  const delays: number[] = [];
  let reloads = 0;
  const window = {
    navigator: { onLine: opts.onLine ?? true },
    sessionStorage: {
      getItem: (k: string) => {
        if (opts.noStorage) throw new Error("SecurityError");
        return store.get(k) ?? null;
      },
      setItem: (k: string, v: string) => void store.set(k, v),
    },
    location: { reload: () => void reloads++ },
    setTimeout: (fn: () => void, ms: number) => {
      delays.push(ms);
      fn();
    },
    addEventListener: (type: string, fn: (e: unknown) => void) => void (listeners[type] = fn),
  };
  runInNewContext(CHUNK_GUARD_SCRIPT, { window, Date: { now: () => opts.now ?? 1000 }, JSON });
  return {
    store,
    delays,
    reloads: () => reloads,
    failScript: (src = CHUNK) => listeners.error!({ target: { tagName: "SCRIPT", src } }),
    emit: (type: string, e: unknown) => listeners[type]!(e),
  };
}

describe("chunk guard", () => {
  it("reloads once when several chunks of one page fail", () => {
    const page = load();
    page.failScript();
    page.failScript();
    expect(page.reloads()).toBe(1);
  });

  it("stops after two attempts, so a file that is gone cannot loop", () => {
    const store = new Map<string, string>();
    const results = [1, 2, 3, 4].map(() => {
      const page = load(store);
      page.failScript();
      return [page.reloads(), ...page.delays];
    });
    expect(results).toEqual([[1, 1000], [1, 5000], [0], [0]]);
  });

  it("allows a new attempt for a later deploy", () => {
    const store = new Map<string, string>();
    for (let i = 0; i < 3; i++) load(store).failScript();
    const later = load(store, { now: 500_000 });
    later.failScript();
    expect(later.reloads()).toBe(1);
  });

  it("handles stylesheets and rejected lazy imports", () => {
    const css = load();
    css.emit("error", { target: { tagName: "LINK", rel: "stylesheet", href: "/_next/static/css/a.css" } });
    const lazy = load();
    lazy.emit("unhandledrejection", { reason: { name: "ChunkLoadError" } });
    expect([css.reloads(), lazy.reloads()]).toEqual([1, 1]);
  });

  it("ignores failures that a reload would not fix", () => {
    const page = load();
    page.failScript("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js");
    page.emit("error", { target: { tagName: "IMG", src: "/_next/static/media/a.png" } });
    page.emit("error", { target: {} });
    page.emit("unhandledrejection", { reason: new TypeError("fetch failed") });
    expect(page.reloads()).toBe(0);
  });

  it("never reloads offline or without sessionStorage to count in", () => {
    const offline = load(new Map(), { onLine: false });
    offline.failScript();
    const locked = load(new Map(), { noStorage: true });
    locked.failScript();
    expect([offline.reloads(), locked.reloads()]).toEqual([0, 0]);
  });

  it("recognises webpack chunk errors", () => {
    expect(isChunkLoadError({ name: "ChunkLoadError" })).toBe(true);
    expect(isChunkLoadError({ message: "Loading CSS chunk 12 failed." })).toBe(true);
    expect(isChunkLoadError(new TypeError("x is undefined"))).toBe(false);
  });

  it.each(["src/app/(site)/layout.tsx", "src/app/(embed)/layout.tsx"])("is installed by %s", (file) => {
    expect(readFileSync(file, "utf8")).toContain("<ChunkGuardScript />");
  });
});
