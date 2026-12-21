import type { ReleaseKind, MacroRelease } from "./releases";

export const IMPORTANCE: Record<ReleaseKind, 1 | 2 | 3> = { fomc: 3, cpi: 3, jobs: 3, pce: 2, gdp: 2, ecb: 2, boj: 2, ppi: 1 };

export const FLAG: Record<ReleaseKind, { flag: string; country: string }> = {
  fomc: { flag: "🇺🇸", country: "United States" },
  cpi: { flag: "🇺🇸", country: "United States" },
  ppi: { flag: "🇺🇸", country: "United States" },
  jobs: { flag: "🇺🇸", country: "United States" },
  pce: { flag: "🇺🇸", country: "United States" },
  gdp: { flag: "🇺🇸", country: "United States" },
  ecb: { flag: "🇪🇺", country: "Euro area" },
  boj: { flag: "🇯🇵", country: "Japan" },
};

/** Our own explanation of why crypto traders watch each event. No figures, no predictions. */
export const WHY: Record<ReleaseKind, string> = {
  fomc: "The Fed sets the price of dollar money. A surprise in the decision, the statement or the press conference can move risk assets, crypto included, within seconds.",
  cpi: "Inflation data changes what traders expect from the Fed. A hotter print usually means rates stay higher for longer; a cooler one the opposite. The first reaction is often reversed.",
  ppi: "Producer prices are an early look at cost pressure. Usually a smaller mover than CPI, but it feeds into estimates for the PCE index the Fed targets.",
  jobs: "Payrolls and unemployment show whether the economy is cooling. Weak data raises hopes of easier policy and also fear of recession, so the reaction can cut both ways.",
  pce: "PCE is the Fed's preferred inflation measure. It comes later than CPI, so large surprises are less common but they matter for the next meeting.",
  gdp: "Growth data frames the backdrop: it rarely moves crypto on its own, but revisions can shift rate expectations.",
  ecb: "The ECB's decision moves the euro and European bond yields, which changes the dollar's strength and global risk appetite.",
  boj: "A change from the Bank of Japan can move the yen and the carry trade that funds positions worldwide, including in crypto.",
};

export interface SnapshotValue {
  period?: string;
  value: string;
  prior?: string | null;
  asOf?: string;
  unit: string;
  source: string;
  url: string;
  fetchedAt: string;
}

/** Published value that answers this release, only if it covers the same period. */
export function actualFor(r: MacroRelease, values: Partial<Record<ReleaseKind, SnapshotValue>>): SnapshotValue | null {
  const v = values[r.kind];
  return v && v.period === r.covers ? v : null;
}
