import { describe, expect, it } from "vitest";
import { tools } from "@/lib/tools/registry";
import type { ToolInputs } from "@/lib/tools/types";

function defaultsOf(tool: (typeof tools)[number]): ToolInputs {
  const inputs: ToolInputs = {};
  for (const input of tool.inputs) {
    if (input.default !== undefined) inputs[input.name] = input.default;
  }
  return inputs;
}

function zerosOf(tool: (typeof tools)[number]): ToolInputs {
  const inputs: ToolInputs = {};
  for (const input of tool.inputs) {
    if (input.type === "number") inputs[input.name] = 0;
    else if (input.type === "select" && input.options?.[0]) inputs[input.name] = input.options[0].value;
    else inputs[input.name] = "";
  }
  return inputs;
}

function headline(result: unknown): string {
  if (result == null) return String(result);
  if (typeof result === "number" || typeof result === "string") return String(result);
  if (typeof result === "object" && "value" in (result as object)) {
    return String((result as { value: unknown }).value);
  }
  return String(result);
}

const withCompute = tools.filter((t) => typeof t.compute === "function");

describe("compute(defaults) for every tool with compute", () => {
  it("registry has compute tools to exercise", () => {
    expect(withCompute.length).toBeGreaterThan(10);
  });

  for (const tool of withCompute) {
    it(`${tool.slug}: defaults do not throw and return a finite-looking value`, () => {
      let result: unknown;
      expect(() => {
        result = tool.compute!(defaultsOf(tool));
      }).not.toThrow();
      const v = headline(result);
      expect(v.length, tool.slug).toBeGreaterThan(0);
      expect(v).not.toBe("NaN");
      expect(v).not.toBe("Infinity");
      expect(v).not.toBe("undefined");
      expect(v.toLowerCase()).not.toBe("nan");
    });

    // BUG: max-drawdown-calculator throws on empty/zero text input instead of
    // returning a StructuredResult note. See docs/test-findings.md.
    const zeroTest = tool.slug === "max-drawdown-calculator" ? it.fails : it;
    zeroTest(`${tool.slug}: all-zero inputs do not throw`, () => {
      expect(() => tool.compute!(zerosOf(tool))).not.toThrow();
    });
  }
});
