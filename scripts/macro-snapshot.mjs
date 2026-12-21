#!/usr/bin/env node
/**
 * Latest published values for the economic calendar, written at build time to
 * src/lib/macro/snapshot.json. Sources: BLS public API (CPI, PPI, jobs), NY Fed
 * (FOMC target range), ECB key-rate page, Bank of England database. A source
 * that fails keeps its previous value (with its old fetchedAt); nothing is
 * estimated. No forecasts.
 */
import { readFileSync, writeFileSync } from "node:fs";

const OUT = "src/lib/macro/snapshot.json";
let prev = { values: {} };
try { prev = JSON.parse(readFileSync(OUT, "utf8")); } catch {}
const values = { ...prev.values };
const now = new Date().toISOString();
const get = async (url, opts = {}) => {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status}`);
  return r;
};
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const step = async (name, fn) => {
  try { await fn(); } catch (e) { console.log(`macro-snapshot: ${name} failed (${e.message}) — kept previous`); }
};

await step("BLS", async () => {
  const y = new Date().getUTCFullYear();
  const ids = ["CUUR0000SA0", "WPUFD4", "CES0000000001", "LNS14000000"];
  const j = await (await get("https://api.bls.gov/publicAPI/v2/timeseries/data/", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ seriesid: ids, startyear: String(y - 1), endyear: String(y) }),
  })).json();
  if (j.status !== "REQUEST_SUCCEEDED") throw new Error(j.message?.[0] || j.status);
  const series = Object.fromEntries(j.Results.series.map((s) => [s.seriesID, s.data.filter((d) => isFinite(Number(d.value)))]));
  const label = (d) => `${MONTHS[Number(d.period.slice(1)) - 1]} ${d.year}`;
  const find = (data, year, period) => data.find((d) => d.year === String(year) && d.period === period);
  const yoy = (data, i) => {
    const cur = data[i]; const ago = find(data, Number(cur.year) - 1, cur.period);
    return ago ? ((Number(cur.value) / Number(ago.value)) - 1) * 100 : null;
  };
  const inflation = (id, key, name) => {
    const data = series[id]; if (!data?.length) return;
    const v = yoy(data, 0); if (v === null) return;
    values[key] = { period: label(data[0]), value: `${v.toFixed(1)}% y/y`, prior: yoy(data, 1) === null ? null : `${yoy(data, 1).toFixed(1)}% y/y`, unit: name, source: "U.S. Bureau of Labor Statistics", url: `https://data.bls.gov/timeseries/${id}`, fetchedAt: now };
  };
  inflation("CUUR0000SA0", "cpi", "CPI-U, all items");
  inflation("WPUFD4", "ppi", "PPI final demand");
  const p = series.CES0000000001, u = series.LNS14000000;
  if (p?.length > 2 && u?.length > 1) {
    const d = (i) => Math.round(Number(p[i].value) - Number(p[i + 1].value));
    const sign = (n) => (n >= 0 ? `+${n}k` : `${n}k`);
    values.jobs = { period: label(p[0]), value: `${sign(d(0))} jobs, ${u[0].value}% unemployment`, prior: `${sign(d(1))} jobs, ${u[1].value}% unemployment`, unit: "Nonfarm payrolls change and unemployment rate", source: "U.S. Bureau of Labor Statistics", url: "https://data.bls.gov/timeseries/CES0000000001", fetchedAt: now };
  }
});

await step("NY Fed", async () => {
  const j = await (await get("https://markets.newyorkfed.org/api/rates/unsecured/effr/last/1.json")).json();
  const r = j.refRates[0];
  values.fomc = { value: `${r.targetRateFrom.toFixed(2)}–${r.targetRateTo.toFixed(2)}%`, asOf: r.effectiveDate, unit: "Federal funds target range", source: "Federal Reserve Bank of New York", url: "https://www.newyorkfed.org/markets/reference-rates/effr", fetchedAt: now };
});

await step("ECB", async () => {
  const html = await (await get("https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html", { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  const cells = [...html.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map((m) => m[1].trim());
  const [date, dep] = cells;
  if (!/^\d{1,2} [A-Z][a-z]{2}\.?$/.test(date) || !isFinite(Number(dep))) throw new Error("page layout changed");
  values.ecb = { value: `${Number(dep).toFixed(2)}%`, asOf: `effective ${date.replace(".", "")}`, unit: "Deposit facility rate (latest decision)", source: "European Central Bank", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html", fetchedAt: now };
});

await step("Bank of England", async () => {
  const csv = await (await get("https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=01/Jan/2026&Dateto=now&SeriesCodes=IUDBEDR&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N", { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  const [date, v] = csv.trim().split("\n").pop().split(",");
  if (!isFinite(Number(v))) throw new Error("unexpected CSV");
  values.boe = { value: `${Number(v).toFixed(2)}%`, asOf: date, unit: "Bank Rate", source: "Bank of England", url: "https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate", fetchedAt: now };
});

writeFileSync(OUT, JSON.stringify({ updated: now, values }, null, 2) + "\n");
console.log(`macro-snapshot: ${Object.keys(values).join(", ")}`);
