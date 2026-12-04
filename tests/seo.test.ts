import { describe, expect, it } from "vitest";
import { organizationJsonLd } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";

describe("organizationJsonLd()", () => {
  it('has founder Person "Igor Zagorodnyi"', () => {
    const json = organizationJsonLd();
    expect(json["@type"]).toBe("Organization");
    const founder = json.founder as { "@type": string; name: string };
    expect(founder["@type"]).toBe("Person");
    expect(founder.name).toBe("Igor Zagorodnyi");
  });
});

describe("absoluteUrl()", () => {
  it("adds the site domain", () => {
    const url = absoluteUrl("/tools/dca-calculator");
    expect(url.startsWith(site.url)).toBe(true);
  });

  it("keeps the trailing-slash policy for pages", () => {
    // next.config trailingSlash: true → pages get a trailing slash
    expect(absoluteUrl("/tools/dca-calculator")).toBe(`${site.url}/tools/dca-calculator/`);
    expect(absoluteUrl("/tools/dca-calculator/")).toBe(`${site.url}/tools/dca-calculator/`);
  });

  it("leaves file paths (with an extension) unsuffixed", () => {
    expect(absoluteUrl("/sitemap.xml")).toBe(`${site.url}/sitemap.xml`);
  });
});
