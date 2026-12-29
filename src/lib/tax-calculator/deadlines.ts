/**
 * Next filing / payment dates for individuals, one row per date. Each row was
 * read at its source on DEADLINES_CHECKED. `basis` says whether the authority
 * has printed that exact date or it follows from a standing rule, so a derived
 * date is never passed off as an announcement. DE and PL are deliberately
 * absent: their sources were not re-verified.
 */
export const DEADLINES_CHECKED = "2026-12-29";

export interface TaxDeadline {
  country: string;
  flag: string;
  /** Slug of /crypto-tax-calculator/<slug>. */
  slug: string;
  date: string;
  what: string;
  taxYear: string;
  basis: "published" | "rule";
  note: string;
  source: { label: string; url: string };
}

const irishCgt = {
  label: "Revenue: when and how to pay and file CGT",
  url: "https://www.revenue.ie/en/gains-gifts-and-inheritance/transfering-an-asset/when-and-how-do-you-pay-and-file-cgt.aspx",
};

export const taxDeadlines: TaxDeadline[] = [
  {
    country: "South Africa", flag: "🇿🇦", slug: "south-africa", date: "2027-01-22",
    what: "Return for provisional taxpayers", taxYear: "2026 year of assessment (1 Mar 2025 – 28 Feb 2026)", basis: "published",
    note: "Non-provisional individuals had until 23 October 2026. Dates for the next filing season are not announced yet.",
    source: { label: "SARS: filing season", url: "https://www.sars.gov.za/types-of-tax/personal-income-tax/filing-season/" },
  },
  {
    country: "United Kingdom", flag: "🇬🇧", slug: "united-kingdom", date: "2027-01-31",
    what: "Online Self Assessment return and payment", taxYear: "6 Apr 2025 – 5 Apr 2026", basis: "published",
    note: "31 January 2027 is a Sunday; GOV.UK still gives it as the deadline. Paper returns were due 31 October 2026.",
    source: { label: "GOV.UK: Self Assessment deadlines", url: "https://www.gov.uk/self-assessment-tax-returns/deadlines" },
  },
  {
    country: "Ireland", flag: "🇮🇪", slug: "ireland", date: "2027-01-31",
    what: "CGT payment on December disposals", taxYear: "1 – 31 December 2026", basis: "rule",
    note: "Payment only; the return follows by 31 October 2027.", source: irishCgt,
  },
  {
    country: "United States", flag: "🇺🇸", slug: "united-states", date: "2027-04-15",
    what: "Federal return and payment (Form 1040)", taxYear: "Calendar year 2026", basis: "rule",
    note: "An extension gives more time to file, not to pay. State deadlines differ.",
    source: { label: "IRS: when to file", url: "https://www.irs.gov/filing/individuals/when-to-file" },
  },
  {
    country: "Canada", flag: "🇨🇦", slug: "canada", date: "2027-04-30",
    what: "Return and balance owing", taxYear: "Calendar year 2026", basis: "rule",
    note: "Self-employed people and their spouses file by 15 June, but still pay by 30 April.",
    source: { label: "CRA: due dates, personal income tax", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/important-dates-individuals.html" },
  },
  {
    country: "Spain", flag: "🇪🇸", slug: "spain", date: "2027-06-30",
    what: "Renta return, filed online", taxYear: "Calendar year 2026", basis: "published",
    note: "The window opens on 6 April. With payment by direct debit, file by 25 June.",
    source: { label: "Agencia Tributaria: calendario 2027", url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2027/calendario-anual/abril/6-abril-hasta-30-junio.html" },
  },
  {
    country: "Portugal", flag: "🇵🇹", slug: "portugal", date: "2027-06-30",
    what: "IRS return (Modelo 3)", taxYear: "Calendar year 2026", basis: "rule",
    note: "Filed online between 1 April and 30 June, whether or not those are working days (CIRS article 60).",
    source: { label: "Portal das Finanças: CIRS art. 60", url: "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs60.aspx" },
  },
  {
    country: "New Zealand", flag: "🇳🇿", slug: "new-zealand", date: "2027-07-07",
    what: "Individual return (IR3)", taxYear: "1 Apr 2026 – 31 Mar 2027", basis: "rule",
    note: "Later if you have a tax agent or an extension of time.",
    source: { label: "Inland Revenue: IR3", url: "https://www.ird.govt.nz/income-tax/income-tax-for-individuals/what-happens-at-the-end-of-the-tax-year/individual-income-tax-return---ir3" },
  },
  {
    country: "India", flag: "🇮🇳", slug: "india", date: "2027-07-31",
    what: "Return for individuals filing ITR-1 or ITR-2", taxYear: "Tax year 2026-27 (1 Apr 2026 – 31 Mar 2027)", basis: "rule",
    note: "Business income without audit (ITR-3, ITR-4) was proposed to move to 31 August in the Finance Bill 2026. Check which form applies to you.",
    source: { label: "Finance Bill 2026, explanatory memorandum", url: "https://www.indiabudget.gov.in/doc/memo.pdf" },
  },
  {
    country: "Ireland", flag: "🇮🇪", slug: "ireland", date: "2027-10-31",
    what: "CGT return", taxYear: "Calendar year 2026", basis: "rule",
    note: "31 October 2027 is a Sunday. Check Revenue for any later date when filing through ROS.", source: irishCgt,
  },
  {
    country: "Australia", flag: "🇦🇺", slug: "australia", date: "2027-11-01",
    what: "Return lodged by yourself", taxYear: "1 Jul 2026 – 30 Jun 2027", basis: "rule",
    note: "The usual date is 31 October; in 2027 it is a Sunday, so it moves to the next business day. A registered tax agent has later dates.",
    source: { label: "ATO: preparing your tax return", url: "https://www.ato.gov.au/individuals-and-families/your-tax-return/before-you-prepare-your-tax-return/preparing-your-tax-return" },
  },
  {
    country: "Ireland", flag: "🇮🇪", slug: "ireland", date: "2027-12-15",
    what: "CGT payment on January–November disposals", taxYear: "1 January – 30 November 2027", basis: "rule",
    note: "The tax is due in the same year as the sale.", source: irishCgt,
  },
];
