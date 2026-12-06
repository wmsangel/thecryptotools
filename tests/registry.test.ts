import { describe, expect, it } from "vitest";
import { categories } from "@/lib/categories";
import { getTool, tools } from "@/lib/tools/registry";

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe("tool registry invariants", () => {
  it("has at least one tool", () => {
    expect(tools.length).toBeGreaterThan(10);
  });

  it("every slug is unique", () => {
    const slugs = tools.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every slug is kebab-case", () => {
    for (const t of tools) {
      expect(t.slug, t.slug).toMatch(KEBAB);
    }
  });

  it("every tool has a non-empty title and description", () => {
    for (const t of tools) {
      expect(t.title.trim().length, t.slug).toBeGreaterThan(0);
      expect(t.description.trim().length, t.slug).toBeGreaterThan(0);
    }
  });

  it("every tool category exists in categories.ts", () => {
    for (const t of tools) {
      expect(categories[t.category], `${t.slug} → ${t.category}`).toBeDefined();
    }
  });

  // BUG: several configs ship seo.description > 160 chars (Bing/Google SERP truncates ~155–160).
  // Listed in docs/test-findings.md. Do not "fix" here — product code is out of scope.
  it.fails("seo.description is ≤ 160 chars when set", () => {
    const offenders = tools
      .filter((t) => (t.seo?.description?.length ?? 0) > 160)
      .map((t) => `${t.slug}:${t.seo.description.length}`);
    expect(offenders, offenders.join(", ")).toEqual([]);
  });

  it("every tool has ≥1 FAQ with non-empty q/a", () => {
    for (const t of tools) {
      expect(t.faq?.length, t.slug).toBeGreaterThanOrEqual(1);
      for (const item of t.faq) {
        expect(item.q.trim().length, `${t.slug} faq.q`).toBeGreaterThan(0);
        expect(item.a.trim().length, `${t.slug} faq.a`).toBeGreaterThan(0);
      }
    }
  });

  // BUG: dca-calculator.relatedSlugs includes "dca-vs-lumpsum-calculator" but the real
  // slug is "dca-vs-lump-sum-calculator". See docs/test-findings.md.
  it.fails("every relatedSlugs entry resolves to an existing tool", () => {
    const broken: string[] = [];
    for (const t of tools) {
      for (const slug of t.relatedSlugs ?? []) {
        if (!getTool(slug)) broken.push(`${t.slug}→${slug}`);
      }
    }
    expect(broken, broken.join(", ")).toEqual([]);
  });

  it("every numeric input default is within its own min/max", () => {
    for (const t of tools) {
      for (const input of t.inputs) {
        if (input.type !== "number") continue;
        if (typeof input.default !== "number") continue;
        if (typeof input.min === "number") {
          expect(input.default, `${t.slug}.${input.name} >= min`).toBeGreaterThanOrEqual(input.min);
        }
        if (typeof input.max === "number") {
          expect(input.default, `${t.slug}.${input.name} <= max`).toBeLessThanOrEqual(input.max);
        }
      }
    }
  });

  it("every tool has a compute function or an expression string", () => {
    for (const t of tools) {
      const ok = typeof t.compute === "function" || typeof t.expression === "string";
      expect(ok, t.slug).toBe(true);
    }
  });
});
