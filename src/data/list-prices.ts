/**
 * Vendors' own public list prices (USD, per user, per year, before tax).
 *
 * The ceiling a buyer can check for themselves: whatever the distributor
 * charges us, our price should not end up above the vendor's own price plus
 * the 10% tax uplift. Checked on vendor sites in Dec 2026 — update here when
 * a vendor changes its price list. Order matters: more specific names first.
 */
export type ListPrice = {
  vendor: string;
  /** Lower-case fragments; all must appear in the product name. */
  match: string[];
  usdPerYear: number;
  label: string;
  source: string;
};

export const LIST_PRICES_CHECKED = "2026-12-01";

/**
 * Tax a buyer in Mongolia pays on top of a vendor's list price (VAT 10%).
 * Fixed here on purpose: our own "tax uplift" setting describes our costs
 * (0 when the distributor's price already includes VAT) and must not move
 * the ceiling we compare against.
 */
export const LIST_TAX_PCT = 10;

export const LIST_PRICES: ListPrice[] = [
  // Microsoft — microsoft.com, annual commitment, from 1 July 2026
  { vendor: "microsoft", match: ["business basic"], usdPerYear: 84, label: "Microsoft 365 Business Basic $7/сар", source: "microsoft.com" },
  { vendor: "microsoft", match: ["business standard"], usdPerYear: 168, label: "Microsoft 365 Business Standard $14/сар", source: "microsoft.com" },
  { vendor: "microsoft", match: ["business premium"], usdPerYear: 264, label: "Microsoft 365 Business Premium $22/сар", source: "microsoft.com" },
  { vendor: "microsoft", match: ["apps for business"], usdPerYear: 120, label: "Microsoft 365 Apps for business $10/сар", source: "microsoft.com" },
  { vendor: "microsoft", match: ["office 365 e3"], usdPerYear: 312, label: "Office 365 E3 $26/сар", source: "microsoft.com" },
  { vendor: "microsoft", match: ["office 365 e1"], usdPerYear: 120, label: "Office 365 E1 $10/сар", source: "microsoft.com" },
  { vendor: "microsoft", match: ["365 e5"], usdPerYear: 720, label: "Microsoft 365 E5 $60/сар", source: "microsoft.com" },
  { vendor: "microsoft", match: ["365 e3"], usdPerYear: 468, label: "Microsoft 365 E3 $39/сар", source: "microsoft.com" },
  // Adobe — adobe.com, teams, annual billed monthly
  { vendor: "adobe", match: ["creative cloud pro"], usdPerYear: 1199.88, label: "Creative Cloud Pro for teams $99.99/сар", source: "adobe.com" },
  { vendor: "adobe", match: ["acrobat pro"], usdPerYear: 287.88, label: "Acrobat Pro for teams $23.99/сар", source: "adobe.com" },
  { vendor: "adobe", match: ["photoshop"], usdPerYear: 455.88, label: "Photoshop for teams $37.99/сар", source: "adobe.com" },
  { vendor: "adobe", match: ["illustrator"], usdPerYear: 455.88, label: "Illustrator for teams $37.99/сар", source: "adobe.com" },
  { vendor: "adobe", match: ["premiere"], usdPerYear: 455.88, label: "Premiere for teams $37.99/сар", source: "adobe.com" },
  { vendor: "adobe", match: ["after effects"], usdPerYear: 455.88, label: "After Effects for teams $37.99/сар", source: "adobe.com" },
  // Kaspersky — partner price list for Mongolia (STAN, USD, before VAT), effective 17 Feb 2025; 1-year base licence, 5–9 band
  { vendor: "kaspersky", match: ["endpoint security cloud pro"], usdPerYear: 62.15, label: "KES Cloud Pro $62.15/жил", source: "Kaspersky United прайс-лист (STAN)" },
  { vendor: "kaspersky", match: ["endpoint security cloud plus"], usdPerYear: 39.6, label: "KES Cloud Plus $39.60/жил", source: "Kaspersky United прайс-лист (STAN)" },
  { vendor: "kaspersky", match: ["endpoint security cloud"], usdPerYear: 32.34, label: "KES Cloud $32.34/жил", source: "Kaspersky United прайс-лист (STAN)" },
  { vendor: "kaspersky", match: ["select"], usdPerYear: 40.92, label: "KESB Select $40.92/жил", source: "Kaspersky United прайс-лист (STAN)" },
  { vendor: "kaspersky", match: ["advanced"], usdPerYear: 49.39, label: "KESB Advanced $49.39/жил", source: "Kaspersky United прайс-лист (STAN)" },
  { vendor: "kaspersky", match: ["total security for business"], usdPerYear: 93.61, label: "Total Security for Business $93.61/жил", source: "Kaspersky United прайс-лист (STAN)" },
  { vendor: "kaspersky", match: ["edr", "optimum"], usdPerYear: 58.41, label: "EDR for Business Optimum $58.41/жил", source: "Kaspersky United прайс-лист (STAN)" },
  { vendor: "kaspersky", match: ["small office security"], usdPerYear: 20.9, label: "KSOS $20.90/хэрэглэгч/жил", source: "Kaspersky United прайс-лист (STAN)" },
  // Autodesk — autodesk.com annual single-user subscription
  { vendor: "autodesk", match: ["autocad lt"], usdPerYear: 540, label: "AutoCAD LT $540/жил", source: "autodesk.com (MSRP)" },
  { vendor: "autodesk", match: ["autocad"], usdPerYear: 2095, label: "AutoCAD $2,095/жил", source: "autodesk.com" },
];

export function findListPrice(name: string, vendor?: string | null): ListPrice | null {
  const n = name.toLowerCase();
  const v = vendor?.toLowerCase();
  return (
    LIST_PRICES.find((p) => (!v || p.vendor === v || n.includes(p.vendor)) && p.match.every((m) => n.includes(m))) ??
    null
  );
}

export type ListCheck = {
  list: ListPrice;
  /** Vendor list price for this term in ₮, before tax */
  listMnt: number;
  /** The most we should charge: list + the tax uplift */
  ceilingMnt: number;
  /** Our selling price vs the ceiling, % (positive = above the vendor's price) */
  overPct: number;
  /** Distributor cost vs list, % (positive = cost below list — our room) */
  costDiscountPct: number | null;
  status: "ok" | "over" | "thin";
};

/**
 * Compare one line with the vendor's list price.
 * "over"  — we would charge more than the vendor itself does.
 * "thin"  — the distributor's cost is within 5% of list: little room left.
 */
export function checkAgainstList(input: {
  name: string;
  vendor?: string | null;
  termMonths: number;
  unitMnt: number;
  costMnt?: number | null;
  usdRate: number;
  taxPct: number;
}): ListCheck | null {
  const list = findListPrice(input.name, input.vendor);
  // List prices are yearly subscriptions; a perpetual licence is not comparable.
  if (!list || !input.usdRate || input.termMonths <= 0) return null;
  // Vendors charge about 20% more for a month-to-month term than the annual
  // price split by twelve (Microsoft: monthly term = annual × 1.2).
  const monthlyPremium = input.termMonths < 12 ? 1.2 : 1;
  const listMnt = (list.usdPerYear * input.termMonths * input.usdRate * monthlyPremium) / 12;
  const ceilingMnt = listMnt * (1 + input.taxPct / 100);
  const overPct = Math.round(((input.unitMnt - ceilingMnt) / ceilingMnt) * 1000) / 10;
  const costDiscountPct =
    input.costMnt != null ? Math.round((1 - input.costMnt / listMnt) * 1000) / 10 : null;
  const status = overPct > 2 ? "over" : costDiscountPct != null && costDiscountPct < 5 ? "thin" : "ok";
  return { list, listMnt, ceilingMnt, overPct, costDiscountPct, status };
}

/** One line of plain words for the admin. */
export function listCheckMessage(c: ListCheck | null): string | null {
  if (!c) return null;
  const fmt = (n: number) => `${Math.round(n).toLocaleString("en-US")}₮`;
  const base = `Албан үнэ: ${c.list.label} (${c.list.source}) → ${fmt(c.ceilingMnt)} татвартай`;
  if (c.status === "over") return `⚠ Манай үнэ албан үнээс ${c.overPct}% өндөр. ${base}`;
  if (c.status === "thin") return `MONT-ын өртөг албан үнэтэй бараг тэнцүү (${c.costDiscountPct}% хямд) — ашиг багатай. ${base}`;
  return `✓ Албан үнээс доогуур. ${base}`;
}
