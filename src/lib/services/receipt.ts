import type { ServiceOrder } from "@prisma/client";
import { formatDomainPrice } from "@/lib/domains/format";
import { isBankConfigured, type BankSettings } from "@/lib/domains/bank-settings";
import { escapeHtml, row } from "@/lib/mail";
import { SERVICE_TYPE_LABELS } from "@/lib/services/order-status";

type ServiceOrderReceipt = Pick<
  ServiceOrder,
  | "orderNumber"
  | "serviceType"
  | "planKey"
  | "domainName"
  | "customerName"
  | "customerEmail"
  | "totalAmount"
  | "billingMonths"
>;

export function buildServiceBankTransferHtml(
  order: ServiceOrderReceipt,
  bank: BankSettings,
  /** Human label for what was bought; defaults to the plan key. */
  planLabel?: string
): string {
  const plan = planLabel ?? order.planKey;
  const serviceLabel = SERVICE_TYPE_LABELS[order.serviceType];
  const priceLabel = formatDomainPrice(order.totalAmount, "mn");

  return `
    <h2 style="font-family:sans-serif">Банкны шилжүүлгийн заавар</h2>
    <p style="font-family:sans-serif">${escapeHtml(serviceLabel)} — <strong>${escapeHtml(plan)}</strong> — төлбөр <strong>${escapeHtml(priceLabel)}</strong>.</p>
    ${isBankConfigured(bank) ? "" : `<p style="font-family:sans-serif"><strong>Дансны мэдээллийг бид танд тусад нь имэйлээр илгээнэ.</strong></p>`}
    <table style="font-family:sans-serif;border-collapse:collapse">
      ${isBankConfigured(bank) ? row("Банк", bank.bankName) : ""}
      ${isBankConfigured(bank) ? row("Дансны дугаар", bank.bankAccountNumber) : ""}
      ${isBankConfigured(bank) ? row("Дансны эзэмшигч", bank.bankAccountName) : ""}
      ${isBankConfigured(bank) && bank.bankIban ? row("IBAN", bank.bankIban) : ""}
      ${row("Гүйлгээний утга", order.orderNumber)}
      ${row("Дүн", priceLabel)}
      ${row("Үйлчилгээ", `${serviceLabel} / ${plan}`)}
      ${row("Домэйн", order.domainName ?? undefined)}
    </table>
    <p style="font-family:sans-serif">Төлбөр баталгаажмагц бид танд имэйлээр мэдэгдэнэ. 24 цагийн дотор төлнө үү.</p>`;
}