import type { Payment, Prisma, ServiceOrder } from "@prisma/client";
import { db } from "@/lib/db";
import { formatServiceOrderNumber } from "@/lib/services/orders";
import { clampSeats, resolveOfferFresh } from "@/lib/licensing/catalog";
import { licenseLine, type LicenseOrderDetails } from "@/lib/licensing/details";
import { hasMicrosoft } from "@/lib/licensing/microsoft-terms";
import type { MsTenant } from "@/data/license-guide";

export { licenseLine, readLicenseDetails, type LicenseOrderDetails } from "@/lib/licensing/details";

/**
 * Licence orders ride on the service-order rails — the same Payment, QPay
 * invoice, paid-invoice, subscription and renewal machinery hosting uses.
 *
 * Mapping onto ServiceOrder:
 *   serviceType   LICENSE
 *   planKey       the SKU
 *   billingMonths the licence term (1 or 12)
 *   unitPrice     the whole term for all seats — so a renewal invoices the
 *                 same amount again (renewal.ts treats LICENSE that way)
 *   provisionDetails.license  what was bought, in words a human can read
 */
const PAYMENT_TTL_MS = 24 * 60 * 60 * 1000;

export class LicenseOrderError extends Error {
  constructor(
    public readonly code: "DB_UNAVAILABLE" | "NOT_FOUND" | "NOT_BUYABLE" | "ORDER_NUMBER_CONFLICT" | "MCA_REQUIRED",
    message: string
  ) {
    super(message);
    this.name = "LicenseOrderError";
  }
}

export type CreateLicenseOrderInput = {
  sku: string;
  seats: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  company?: string;
  regNumber?: string;
  paymentMethod: "QPAY" | "BANK_TRANSFER";
  /** Buyer ticked the Microsoft Customer Agreement box. */
  acceptMca?: boolean;
  orgId?: string;
  userId?: string;
};

/**
 * Pay a quotation online. The amount is the quotation's own total — the price
 * the buyer was promised — as long as it has not expired.
 */
export async function createLicenseOrderFromQuote(
  input: Omit<CreateLicenseOrderInput, "sku" | "seats"> & { quoteToken: string }
): Promise<{ order: ServiceOrder; payment: Payment; details: LicenseOrderDetails }> {
  if (!process.env.DATABASE_URL) {
    throw new LicenseOrderError("DB_UNAVAILABLE", "Өгөгдлийн сан холбогдоогүй байна");
  }
  const q = await db.softwareQuote.findUnique({ where: { accessToken: input.quoteToken } });
  const items = q && Array.isArray(q.quotedItems) ? (q.quotedItems as unknown as { name: string; seats: number; termMonths: number; vendorSlug: string }[]) : [];
  if (!q || !items.length || !q.totalMnt) throw new LicenseOrderError("NOT_FOUND", "Үнийн санал олдсонгүй");
  if (q.validUntil && q.validUntil < new Date()) {
    throw new LicenseOrderError("NOT_BUYABLE", "Үнийн саналын хугацаа дууссан байна — шинэчилсэн санал авна уу");
  }
  const microsoft = hasMicrosoft(items);
  const mca = microsoft ? requireMca(input) : null;
  const details: LicenseOrderDetails = {
    sku: q.quoteNumber ?? q.id,
    productName: items.length === 1 ? items[0].name : items.map((i) => `${i.name} ×${i.seats}`).join(", "),
    vendorSlug: items[0].vendorSlug,
    edition: null,
    seats: items.reduce((s, i) => s + i.seats, 0),
    unitMnt: q.totalMnt,
    termMonths: items.every((i) => i.termMonths === items[0].termMonths) ? items[0].termMonths : 12,
    regNumber: input.regNumber?.trim() || q.regNumber,
    quoteId: q.id,
    mca,
  };
  if (mca) {
    // Keep it beside the tenant details the admin works from in MCD.
    const tenant = { ...((q.msTenant ?? {}) as MsTenant), mcaAcceptedAt: mca.acceptedAt, mcaAcceptedBy: mca.acceptedBy, mcaVia: "checkout" as const };
    await db.softwareQuote.update({ where: { id: q.id }, data: { msTenant: tenant as unknown as Prisma.InputJsonValue } });
  }
  return insertLicenseOrder(input, details, q.totalMnt, q.quoteNumber ?? q.id);
}

export async function createLicenseOrder(
  input: CreateLicenseOrderInput
): Promise<{ order: ServiceOrder; payment: Payment; details: LicenseOrderDetails }> {
  if (!process.env.DATABASE_URL) {
    throw new LicenseOrderError("DB_UNAVAILABLE", "Өгөгдлийн сан холбогдоогүй байна");
  }

  const offer = await resolveOfferFresh(input.sku);
  if (!offer) throw new LicenseOrderError("NOT_FOUND", "Бүтээгдэхүүн олдсонгүй");
  if (!offer.instantBuy || offer.unitMnt == null) {
    throw new LicenseOrderError(
      "NOT_BUYABLE",
      "Энэ бүтээгдэхүүнийг үнийн саналаар захиална уу"
    );
  }

  const seats = clampSeats(offer, input.seats);
  const total = offer.unitMnt * seats;
  const details: LicenseOrderDetails = {
    sku: offer.sku,
    productName: offer.edition ? `${offer.name} ${offer.edition}` : offer.name,
    vendorSlug: offer.vendorSlug,
    edition: offer.edition,
    seats,
    unitMnt: offer.unitMnt,
    termMonths: offer.termMonths,
    regNumber: input.regNumber?.trim() || null,
    mca: offer.vendorSlug === "microsoft" ? requireMca(input) : null,
  };
  return insertLicenseOrder(input, details, total, offer.sku);
}

function requireMca(input: { acceptMca?: boolean; customerName: string; customerEmail: string; company?: string }) {
  if (!input.acceptMca) {
    throw new LicenseOrderError(
      "MCA_REQUIRED",
      "Microsoft-ын лиценз авахын тулд Microsoft Customer Agreement-ыг зөвшөөрнө үү"
    );
  }
  const who = [input.customerName.trim(), input.customerEmail.trim(), input.company?.trim()].filter(Boolean).join(" · ");
  return { acceptedAt: new Date().toISOString(), acceptedBy: who };
}

async function insertLicenseOrder(
  input: Omit<CreateLicenseOrderInput, "sku" | "seats">,
  details: LicenseOrderDetails,
  total: number,
  planKey: string
): Promise<{ order: ServiceOrder; payment: Payment; details: LicenseOrderDetails }> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const orderNumber = formatServiceOrderNumber();
    try {
      return await db.$transaction(async (tx) => {
        const order = await tx.serviceOrder.create({
          data: {
            orderNumber,
            serviceType: "LICENSE",
            planKey,
            unitPrice: total,
            totalAmount: total,
            billingMonths: details.termMonths,
            customerName: input.customerName.trim(),
            customerEmail: input.customerEmail.trim().toLowerCase(),
            customerPhone: input.customerPhone.trim(),
            company: input.company?.trim() || null,
            orgId: input.orgId || null,
            userId: input.userId || null,
            status: "PENDING_PAYMENT",
            provisionDetails: { license: details } as unknown as Prisma.InputJsonValue,
          },
        });

        const payment = await tx.payment.create({
          data: {
            serviceOrderId: order.id,
            method: input.paymentMethod,
            amount: total,
            status: "PENDING",
            expiresAt: new Date(Date.now() + PAYMENT_TTL_MS),
          },
        });

        const lead = await tx.lead.create({
          data: {
            name: order.customerName,
            email: order.customerEmail,
            phone: order.customerPhone,
            company: order.company,
            services: ["Программ хангамжийн лиценз"],
            details: [
              `Захиалга: ${order.orderNumber}`,
              `Лиценз: ${licenseLine(details)}`,
              details.regNumber ? `ТТД: ${details.regNumber}` : null,
            ]
              .filter(Boolean)
              .join("\n"),
            status: "NEW",
          },
        });

        const linked = await tx.serviceOrder.update({
          where: { id: order.id },
          data: { leadId: lead.id },
        });
        return { order: linked, payment, details };
      });
    } catch (err) {
      if ((err as { code?: string })?.code === "P2002" && attempt < 4) continue;
      throw err;
    }
  }
  throw new LicenseOrderError("ORDER_NUMBER_CONFLICT", "Захиалгын дугаар үүсгэж чадсангүй");
}
