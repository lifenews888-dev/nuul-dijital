import type { ServiceOrder } from "@prisma/client";
import { termLabel } from "@/lib/licensing/price";

/**
 * What a licence order carries in ServiceOrder.provisionDetails.license.
 * Pure — no database — so client components and public summaries can use it.
 */
export type LicenseOrderDetails = {
  sku: string;
  productName: string;
  vendorSlug: string;
  edition: string | null;
  seats: number;
  /** Per seat per term, VAT included. */
  unitMnt: number;
  termMonths: number;
  regNumber?: string | null;
  /** Set when the order pays a quotation; paying it marks the quote won. */
  quoteId?: string | null;
  /** Microsoft Customer Agreement acceptance, recorded at checkout. */
  mca?: { acceptedAt: string; acceptedBy: string } | null;
};

export function readLicenseDetails(order: Pick<ServiceOrder, "provisionDetails">): LicenseOrderDetails | null {
  const pd = order.provisionDetails;
  if (!pd || typeof pd !== "object" || Array.isArray(pd)) return null;
  const lic = (pd as Record<string, unknown>).license;
  if (!lic || typeof lic !== "object") return null;
  return lic as LicenseOrderDetails;
}

/** "Microsoft 365 Business Standard × 10 (1 жил)" */
export function licenseLine(d: Pick<LicenseOrderDetails, "productName" | "seats" | "termMonths">): string {
  return `${d.productName} × ${d.seats} (${termLabel(d.termMonths)})`;
}
