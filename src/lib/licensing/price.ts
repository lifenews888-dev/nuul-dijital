/**
 * Pure licence-price maths — no database, safe to import from client components.
 * See pricing.ts for where the inputs come from.
 */
export type LicensePricingSettings = {
  /** ₮ per 1 USD. 0 = unset. */
  usdRate: number;
  /** Default markup over distributor cost, in percent. */
  marginPct: number;
  /** VAT added on top of the net price, in percent. */
  vatPct: number;
  /** Round the per-seat price up to this many ₮. */
  roundTo: number;
};

export const DEFAULT_PRICING: LicensePricingSettings = {
  usdRate: 0,
  marginPct: 15,
  vatPct: 10,
  roundTo: 100,
};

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
};

/**
 * Per-seat price for one term, or null when the SKU cannot be priced yet
 * (no cost, or a USD cost with no rate set).
 */
export function priceProduct(
  p: PriceableProduct,
  s: LicensePricingSettings
): PriceBreakdown | null {
  const vatRate = s.vatPct / 100;

  if (p.priceMntOverride != null && p.priceMntOverride > 0) {
    const unitMnt = Math.round(p.priceMntOverride);
    const netMnt = Math.round(unitMnt / (1 + vatRate));
    return { unitMnt, netMnt, vatMnt: unitMnt - netMnt };
  }

  if (p.costPrice == null || p.costPrice <= 0) return null;

  const currency = p.costCurrency.toUpperCase();
  let costMnt: number;
  if (currency === "MNT") costMnt = p.costPrice;
  else if (currency === "USD" && s.usdRate > 0) costMnt = p.costPrice * s.usdRate;
  else return null;

  const margin = (p.marginPct ?? s.marginPct) / 100;
  const gross = costMnt * (1 + margin) * (1 + vatRate);
  const unitMnt = Math.ceil(gross / s.roundTo) * s.roundTo;
  const netMnt = Math.round(unitMnt / (1 + vatRate));
  return { unitMnt, netMnt, vatMnt: unitMnt - netMnt };
}

export function termLabel(months: number): string {
  if (months === 12) return "1 жил";
  if (months % 12 === 0) return `${months / 12} жил`;
  return months === 1 ? "1 сар" : `${months} сар`;
}

export function formatMnt(amount: number): string {
  return `${Math.round(amount).toLocaleString("mn-MN")}₮`;
}
