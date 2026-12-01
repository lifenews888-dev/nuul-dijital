import type { Invoice, InvoiceLineItem, Prisma, Subscription } from "@prisma/client";
import { licenseLine, readLicenseDetails } from "@/lib/licensing/details";
import type { PublicInvoiceSummary, PublicSubscriptionSummary } from "@/lib/billing/types";

type InvoiceWithLines = Invoice & { lineItems: InvoiceLineItem[] };
type SubscriptionWithOrder = Subscription & {
  serviceOrder?: { domainName: string | null; provisionDetails?: Prisma.JsonValue } | null;
};

export function toPublicSubscriptionSummary(
  sub: SubscriptionWithOrder
): PublicSubscriptionSummary {
  return {
    id: sub.id,
    serviceType: sub.serviceType,
    planKey: sub.planKey,
    status: sub.status,
    unitPriceMnt: sub.unitPriceMnt,
    billingMonths: sub.billingMonths,
    currency: sub.currency,
    currentPeriodStart: sub.currentPeriodStart.toISOString(),
    currentPeriodEnd: sub.currentPeriodEnd.toISOString(),
    cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
    serviceOrderId: sub.serviceOrderId,
    domainName: sub.serviceOrder?.domainName ?? null,
    planLabel: (() => {
      if (sub.serviceType !== "LICENSE" || !sub.serviceOrder) return null;
      const lic = readLicenseDetails({ provisionDetails: sub.serviceOrder.provisionDetails ?? null });
      return lic ? licenseLine(lic) : null;
    })(),
  };
}

export function toPublicInvoiceSummary(invoice: InvoiceWithLines): PublicInvoiceSummary {
  const payable =
    Boolean(invoice.subscriptionId) &&
    (invoice.status === "OPEN" || invoice.status === "OVERDUE");

  return {
    id: invoice.id,
    number: invoice.number,
    status: invoice.status,
    subtotalMnt: invoice.subtotalMnt,
    taxMnt: invoice.taxMnt,
    totalMnt: invoice.totalMnt,
    currency: invoice.currency,
    dueAt: invoice.dueAt.toISOString(),
    paidAt: invoice.paidAt?.toISOString() ?? null,
    createdAt: invoice.createdAt.toISOString(),
    serviceOrderId: invoice.serviceOrderId,
    domainOrderId: invoice.domainOrderId,
    subscriptionId: invoice.subscriptionId,
    payable,
    lineItems: invoice.lineItems
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPriceMnt: item.unitPriceMnt,
        amountMnt: item.amountMnt,
      })),
  };
}