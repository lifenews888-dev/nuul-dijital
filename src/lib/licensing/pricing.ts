import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { SETTINGS_TAG } from "@/lib/settings";
import { DEFAULT_PRICING, type LicensePricingSettings } from "@/lib/licensing/price";

export { DEFAULT_PRICING, priceProduct, applyProfitFloor, marginFor, termLabel, formatMnt, effectiveUsdRate } from "@/lib/licensing/price";
export type { LicensePricingSettings, PriceBreakdown, PriceableProduct } from "@/lib/licensing/price";

/**
 * How a licence price is made.
 *
 *   distributor cost × exchange rate × (1 + margin) × (1 + VAT), rounded up
 *
 * The inputs that change often — the USD rate, the default margin — live in
 * SiteSetting so an admin can move them without a deploy, and every SKU follows.
 * A SKU with priceMntOverride ignores the formula entirely.
 *
 * No invented defaults for the rate: with no rate set, a USD-costed SKU has no
 * price and the site sends the buyer to a quote instead of showing a number we
 * would have to walk back.
 */
export const PRICING_KEYS = {
  usdRate: "licenseUsdRate",
  fxBufferPct: "licenseFxBufferPct",
  marginPct: "licenseMarginPct",
  vatPct: "licenseVatPct",
  roundTo: "licenseRoundTo",
  vendorMargins: "licenseVendorMargins",
  bulkSeats: "licenseBulkSeats",
  bulkMarginPct: "licenseBulkMarginPct",
  minProfitMnt: "licenseMinProfitMnt",
} as const;

function parseVendorMargins(raw: string | undefined): Record<string, number> {
  if (raw == null) return DEFAULT_PRICING.vendorMargins;
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(obj).filter(([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0) as [string, number][]
    );
  } catch {
    return DEFAULT_PRICING.vendorMargins;
  }
}

function parse(value: string | undefined, fallback: number, min = 0): number {
  const n = Number.parseFloat(value ?? "");
  return Number.isFinite(n) && n >= min ? n : fallback;
}

export async function readPricingSettings(): Promise<LicensePricingSettings> {
  if (!process.env.DATABASE_URL) return DEFAULT_PRICING;
  try {
    const rows = await db.siteSetting.findMany({
      where: { key: { in: Object.values(PRICING_KEYS) } },
    });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      usdRate: parse(map[PRICING_KEYS.usdRate], DEFAULT_PRICING.usdRate),
      fxBufferPct: parse(map[PRICING_KEYS.fxBufferPct], DEFAULT_PRICING.fxBufferPct),
      marginPct: parse(map[PRICING_KEYS.marginPct], DEFAULT_PRICING.marginPct),
      vatPct: parse(map[PRICING_KEYS.vatPct], DEFAULT_PRICING.vatPct),
      roundTo: Math.max(1, parse(map[PRICING_KEYS.roundTo], DEFAULT_PRICING.roundTo, 1)),
      vendorMargins: parseVendorMargins(map[PRICING_KEYS.vendorMargins]),
      bulkSeats: parse(map[PRICING_KEYS.bulkSeats], DEFAULT_PRICING.bulkSeats),
      bulkMarginPct: parse(map[PRICING_KEYS.bulkMarginPct], DEFAULT_PRICING.bulkMarginPct),
      minProfitMnt: parse(map[PRICING_KEYS.minProfitMnt], DEFAULT_PRICING.minProfitMnt),
    };
  } catch {
    return DEFAULT_PRICING;
  }
}

/** Cached for public pages; admin writes revalidate SETTINGS_TAG. */
export const getPricingSettings = unstable_cache(readPricingSettings, ["license-pricing"], {
  tags: [SETTINGS_TAG],
  revalidate: 300,
});
