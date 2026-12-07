/**
 * Pure licence-price maths — no database, safe to import from client components.
 * See pricing.ts for where the inputs come from.
 */
export type LicensePricingSettings = {
  /** ₮ per 1 USD. 0 = unset. Updated daily from the Bank of Mongolia when auto-rate is on. */
  usdRate: number;
  /**
   * Added on top of the official rate, in percent. The official rate sits below
   * what a commercial bank sells dollars for, and the distributor's invoice
   * follows the market — this keeps the margin from leaking into the spread.
   */
  fxBufferPct: number;
  /** Default markup over distributor cost, in percent. */
  marginPct: number;
  /** VAT added on top of the net price, in percent. */
  vatPct: number;
  /** Round the per-seat price up to this many ₮. */
  roundTo: number;
  /** Markup per vendor slug, in percent — overrides marginPct for that vendor. */
  vendorMargins: Record<string, number>;
  /** From this many seats on a line, bulkMarginPct applies instead (0 = off). */
  bulkSeats: number;
  bulkMarginPct: number;
  /**
   * Least gross profit per quotation, in ₮ before VAT. A one-seat order costs
   * us the same emails, distributor calls and activation as a fifty-seat one;
   * when the markup earns less than this, the shortfall is spread over the
   * lines' unit prices. 0 = off.
   */
  minProfitMnt: number;
};

export const DEFAULT_PRICING: LicensePricingSettings = {
  usdRate: 0,
  fxBufferPct: 0,
  marginPct: 15,
  vatPct: 10,
  roundTo: 100,
  vendorMargins: { microsoft: 15, adobe: 18, autodesk: 18, kaspersky: 25 },
  bulkSeats: 50,
  bulkMarginPct: 10,
  minProfitMnt: 50_000,
};

export type PriceContext = { vendorSlug?: string | null; seats?: number };

/**
 * Which markup applies: the SKU's own, else the bulk rate for a large line,
 * else the vendor's, else the default.
 */
export function marginFor(
  p: { marginPct: number | null },
  s: LicensePricingSettings,
  ctx: PriceContext = {}
): number {
  if (p.marginPct != null) return p.marginPct;
  if (s.bulkSeats > 0 && s.bulkMarginPct > 0 && (ctx.seats ?? 0) >= s.bulkSeats) return s.bulkMarginPct;
  const v = ctx.vendorSlug?.toLowerCase();
  if (v && s.vendorMargins?.[v] != null) return s.vendorMargins[v];
  return s.marginPct;
}

export type PriceableProduct = {
  costPrice: number | null;
  costCurrency: string;
  marginPct: number | null;
  priceMntOverride: number | null;
};

export type PriceBreakdown = {
  /** Per seat per term, VAT included. */
  unitMnt: number;
  /** Per seat per term, before VAT. */
  netMnt: number;
  vatMnt: number;
  /** Our cost per seat in ₮ (null for a fixed-price SKU) — for the profit floor. */
  costMnt: number | null;
  /** The markup actually used, in percent. */
  marginPct: number | null;
};

/**
 * Per-seat price for one term, or null when the SKU cannot be priced yet
 * (no cost, or a USD cost with no rate set).
 */
export function priceProduct(
  p: PriceableProduct,
  s: LicensePricingSettings,
  ctx: PriceContext = {}
): PriceBreakdown | null {
  const vatRate = s.vatPct / 100;

  if (p.priceMntOverride != null && p.priceMntOverride > 0) {
    const unitMnt = Math.round(p.priceMntOverride);
    const netMnt = Math.round(unitMnt / (1 + vatRate));
    return { unitMnt, netMnt, vatMnt: unitMnt - netMnt, costMnt: null, marginPct: null };
  }

  if (p.costPrice == null || p.costPrice <= 0) return null;

  const currency = p.costCurrency.toUpperCase();
  let costMnt: number;
  if (currency === "MNT") costMnt = p.costPrice;
  else if (currency === "USD" && s.usdRate > 0) costMnt = p.costPrice * effectiveUsdRate(s);
  else return null;

  const marginPct = marginFor(p, s, ctx);
  const gross = costMnt * (1 + marginPct / 100) * (1 + vatRate);
  const unitMnt = Math.ceil(gross / s.roundTo) * s.roundTo;
  const netMnt = Math.round(unitMnt / (1 + vatRate));
  return { unitMnt, netMnt, vatMnt: unitMnt - netMnt, costMnt, marginPct };
}

/**
 * Lift unit prices so the whole quotation earns at least minProfitMnt
 * (before VAT). The shortfall is shared by line value and rounded up, so
 * the result is a plain per-seat price with no extra fee line.
 * Lines with an unknown cost are left alone and not counted.
 */
export function applyProfitFloor<T extends { seats: number; unitMnt: number; costMnt: number | null }>(
  lines: T[],
  s: LicensePricingSettings
): T[] {
  if (!s.minProfitMnt || s.minProfitMnt <= 0) return lines;
  const vat = 1 + s.vatPct / 100;
  const known = lines.filter((l) => l.costMnt != null && l.seats > 0);
  if (!known.length) return lines;
  const profit = known.reduce((sum, l) => sum + (l.unitMnt / vat - l.costMnt!) * l.seats, 0);
  const shortfall = s.minProfitMnt - profit;
  if (shortfall <= 0) return lines;
  const value = known.reduce((sum, l) => sum + l.unitMnt * l.seats, 0) || 1;
  return lines.map((l) => {
    if (l.costMnt == null || l.seats <= 0) return l;
    const share = (shortfall * vat * (l.unitMnt * l.seats)) / value;
    const unitMnt = Math.ceil((l.unitMnt + share / l.seats) / s.roundTo) * s.roundTo;
    return { ...l, unitMnt };
  });
}

/** The rate prices are actually built on: official rate plus the FX buffer. */
export function effectiveUsdRate(s: Pick<LicensePricingSettings, "usdRate" | "fxBufferPct">): number {
  return s.usdRate * (1 + (s.fxBufferPct || 0) / 100);
}

export function termLabel(months: number): string {
  if (months <= 0) return "Байнгын (нэг удаагийн)";
  if (months === 12) return "1 жил";
  if (months % 12 === 0) return `${months / 12} жил`;
  return months === 1 ? "1 сар" : `${months} сар`;
}

export function formatMnt(amount: number): string {
  return `${Math.round(amount).toLocaleString("mn-MN")}₮`;
}

/**
 * Split a line name like "Adobe Creative Cloud Pro for teams (бүх апп: Photoshop, …)"
 * into the product name and the bracketed detail, so quotation tables show a
 * short bold name with the detail on a smaller line underneath.
 */
export function splitLineName(name: string): { title: string; detail: string | null } {
  const m = name.trim().match(/^(.+?)\s*\(([^()]+)\)\s*$/);
  if (!m) return { title: name.trim(), detail: null };
  return { title: m[1].trim(), detail: m[2].trim() };
}
