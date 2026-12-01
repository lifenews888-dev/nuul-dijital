import { unstable_cache } from "next/cache";
import type { SoftwareProduct } from "@prisma/client";
import { db } from "@/lib/db";
import { CONTENT_TAG } from "@/lib/content";
import { SETTINGS_TAG } from "@/lib/settings";
import { priceProduct, type LicensePricingSettings } from "@/lib/licensing/price";
import { readPricingSettings } from "@/lib/licensing/pricing";

/**
 * A SKU as the public site sees it: what it is, and what it costs right now.
 * `unitMnt` is per seat for one term, VAT included; null means "ask for a quote".
 * Cost, margin and override never leave the server.
 */
export type LicenseOffer = {
  sku: string;
  vendorSlug: string;
  name: string;
  edition: string | null;
  description: string | null;
  image: string | null;
  termMonths: number;
  minSeats: number;
  maxSeats: number;
  instantBuy: boolean;
  featured: boolean;
  unitMnt: number | null;
  netMnt: number | null;
  vatMnt: number | null;
};

export function toOffer(p: SoftwareProduct, s: LicensePricingSettings): LicenseOffer {
  // Vendor markup only: a price shown on the site must be the price charged,
  // so the bulk rate and the profit floor apply to custom quotations alone.
  const price = priceProduct(p, s, { vendorSlug: p.vendorSlug });
  return {
    sku: p.sku,
    vendorSlug: p.vendorSlug,
    name: p.name,
    edition: p.edition,
    description: p.description,
    image: p.image,
    termMonths: p.termMonths,
    minSeats: p.minSeats,
    maxSeats: p.maxSeats,
    // A SKU we cannot price cannot be bought on the spot, whatever the flag says.
    instantBuy: p.instantBuy && price != null,
    featured: p.featured,
    unitMnt: price?.unitMnt ?? null,
    netMnt: price?.netMnt ?? null,
    vatMnt: price?.vatMnt ?? null,
  };
}

async function loadOffers(): Promise<LicenseOffer[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    const [rows, settings] = await Promise.all([
      db.softwareProduct.findMany({
        where: { active: true },
        orderBy: [{ vendorSlug: "asc" }, { order: "asc" }, { name: "asc" }],
      }),
      readPricingSettings(),
    ]);
    return rows.map((r) => toOffer(r, settings));
  } catch {
    // Table not migrated yet, or the database is away: the site falls back to
    // the quote-only catalogue it had before prices existed.
    return [];
  }
}

/** Every active SKU with its live price. Cached; admin writes revalidate both tags. */
export const getLicenseOffers = unstable_cache(loadOffers, ["license-offers"], {
  tags: [CONTENT_TAG, SETTINGS_TAG],
  revalidate: 300,
});

export async function getVendorOffers(vendorSlug: string): Promise<LicenseOffer[]> {
  const all = await getLicenseOffers();
  return all.filter((o) => o.vendorSlug === vendorSlug);
}

/**
 * Uncached, for anything that charges money: the price a buyer pays is the
 * price at the moment of the order, never a five-minute-old cache entry.
 */
export async function resolveOfferFresh(sku: string): Promise<LicenseOffer | null> {
  if (!process.env.DATABASE_URL) return null;
  const [row, settings] = await Promise.all([
    db.softwareProduct.findUnique({ where: { sku } }),
    readPricingSettings(),
  ]);
  if (!row || !row.active) return null;
  return toOffer(row, settings);
}

export function clampSeats(offer: Pick<LicenseOffer, "minSeats" | "maxSeats">, seats: number): number {
  const n = Number.isFinite(seats) ? Math.round(seats) : offer.minSeats;
  return Math.min(Math.max(n, offer.minSeats), offer.maxSeats);
}
