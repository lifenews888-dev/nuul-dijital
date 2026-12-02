import { NextResponse } from "next/server";
import { getAppContext } from "@/lib/app";
import { getBankSettings } from "@/lib/domains/bank-settings";
import { escapeHtml, row, sendEmail } from "@/lib/mail";
import {
  createLicenseOrder,
  createLicenseOrderFromQuote,
  LicenseOrderError,
  licenseLine,
} from "@/lib/licensing/orders";
import { formatMnt } from "@/lib/licensing/price";
import { buildServiceBankTransferHtml } from "@/lib/services/receipt";
import { guardMutation } from "@/lib/security";
import { licenseOrderSchema } from "@/lib/validations/licensing";

export const runtime = "nodejs";

/**
 * Buy a priced licence on the spot. The price is recomputed here from the
 * database — whatever the browser showed is only a preview.
 */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "license-order", limit: 5, windowMs: 60_000 });
  if (response) return response;

  const parsed = licenseOrderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ctx = await getAppContext();
  if (!ctx) {
    return NextResponse.json(
      { error: "AUTH_REQUIRED", message: "Захиалахын өмнө бүртгэлдээ нэвтэрнэ үү." },
      { status: 401 }
    );
  }

  try {
    const { acceptTerms: _accept, sku, seats, quoteToken, ...rest } = parsed.data;
    const who = { ...rest, customerEmail: ctx.user.email, orgId: ctx.organization.id, userId: ctx.user.id };
    const { order, payment, details } = quoteToken
      ? await createLicenseOrderFromQuote({ ...who, quoteToken })
      : await createLicenseOrder({ ...who, sku: sku!, seats: seats! });
    const line = licenseLine(details);

    await sendEmail({
      subject: `Шинэ лицензийн захиалга — ${order.orderNumber}`,
      adminPath: `/admin/services/orders/${order.id}`,
      replyTo: order.customerEmail,
      html: `
        <h2 style="font-family:sans-serif">Шинэ лицензийн захиалга</h2>
        <table style="font-family:sans-serif;border-collapse:collapse">
          ${row("Захиалга", order.orderNumber)}
          ${row("Лиценз", line)}
          ${row("Дүн", formatMnt(order.totalAmount))}
          ${row("Төлбөр", payment.method)}
          ${row("Байгууллага", order.company ?? undefined)}
          ${row("ТТД", details.regNumber ?? undefined)}
          ${row("Microsoft MCA", details.mca ? `Зөвшөөрсөн ${details.mca.acceptedAt.slice(0, 16).replace("T", " ")} · ${details.mca.acceptedBy}` : undefined)}
          ${row("Холбоо барих", `${order.customerName} · ${order.customerPhone} · ${order.customerEmail}`)}
        </table>`,
    });

    const bank = payment.method === "BANK_TRANSFER" ? await getBankSettings() : null;
    await sendEmail({
      to: order.customerEmail,
      subject: `Лицензийн захиалга ${order.orderNumber} — Nuul Digital`,
      html:
        bank
          ? buildServiceBankTransferHtml(order, bank, line)
          : `
        <h2 style="font-family:sans-serif">Захиалга үүслээ</h2>
        <p style="font-family:sans-serif"><strong>${escapeHtml(line)}</strong></p>
        <p style="font-family:sans-serif">Захиалгын дугаар: <strong>${escapeHtml(order.orderNumber)}</strong> · Нийт: <strong>${formatMnt(order.totalAmount)}</strong></p>
        <p style="font-family:sans-serif">QPay-ээр 24 цагийн дотор төлнө үү. Төлбөр орсны дараа лицензийг идэвхжүүлэх мэдээлэл имэйлээр ирнэ.</p>`,
    });

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      label: line,
      payment: { id: payment.id, method: payment.method, status: payment.status },
    });
  } catch (err) {
    if (err instanceof LicenseOrderError) {
      return NextResponse.json({ error: err.code, message: err.message }, { status: 400 });
    }
    console.error("[software/orders]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
