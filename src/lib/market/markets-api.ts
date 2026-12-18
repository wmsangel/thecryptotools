/** Client for the /api/markets edge function (delayed quotes for indices, gold, oil, DXY, yields). */
export interface MarketQuote {
  id: string;
  name: string;
  group: string;
  unit: string;
  price: number;
  changePct: number | null;
  asOf: string | null;
}
export interface MarketsPayload {
  source: string;
  fetchedAt: string;
  items: MarketQuote[];
}

export async function fetchMarkets(): Promise<MarketsPayload> {
  const res = await fetch("/api/markets");
  if (!res.ok) throw new Error(`markets ${res.status}`);
  return (await res.json()) as MarketsPayload;
}
