import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { guardMutation } from "@/lib/security";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { logActivity } from "@/lib/activity";
import { softwareQuoteSchema } from "@/lib/validations";
import { idFromClarifyToken } from "@/lib/licensing/clarify";
import { getAutomationSettings } from "@/lib/licensing/automation";
import { sendDistributorRfq } from "@/lib/licensing/rfq";
import { assessRequest, itemsSummary } from "@/data/license-guide";

const bodySchema = z.object({
  token: z.string().min(10).max(200),
  items: softwareQuoteSchema.shape.items.unwrap().min(1),
  orgType: softwareQuoteSchema.shape.orgType,
  existingLicense: z.string().max(2000).optional(),
});

/** The buyer completes a vague request from the link in the clarification email. */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "software-clarify", limit: 10, windowMs: 60_000 });
  if (response) return response;
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    const d = parsed.data;
    const id = idFromClarifyToken(d.token);
    if (!id) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const existing = await db.softwareQuote.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Once priced, the request is closed to edits from the link.
    if (["QUOTED", "WON", "LOST"].includes(existing.stage ?? "")) {
      return NextResponse.json({ error: "Closed" }, { status: 409 });
    }

    const q = await db.softwareQuote.update({
      where: { id },
      data: {
        requestedItems: d.items,
        orgType: d.orgType ?? existing.orgType,
        existingLicense: d.existingLicense?.trim() || existing.existingLicense,
        products: itemsSummary(d.items).slice(0, 2000),
        seats: d.items.reduce((n, i) => n + (i.qty ?? 0), 0) || existing.seats,
        stage: "NEW",
      },
    });
    await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: "Харилцагч лицензийн хүсэлтээ тодруулсан" });

    const { ready } = assessRequest(q);
    const auto = await getAutomationSettings();
    let rfq = false;
    if (ready && auto.autoRfq) {
      rfq = (await sendDistributorRfq(id, { by: "auto" }).catch(() => ({ sent: false }))).sent;
    }
    await sendEmail({
      subject: `Лицензийн хүсэлт тодорлоо — ${q.company}`,
      html: `<p style="font-family:sans-serif">${escapeHtml(q.company)} хүсэлтээ тодрууллаа: <strong>${escapeHtml(q.products)}</strong>.<br/>${
        rfq ? "Дистрибьютор руу автоматаар үнийн хүсэлт илгээсэн." : "Админ дээрээс шалгаж дистрибьютор руу илгээнэ үү."
      }</p>`,
    }).catch(() => undefined);

    return NextResponse.json({ ok: true, rfq });
  } catch (err) {
    console.error("[software-quote/clarify]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
