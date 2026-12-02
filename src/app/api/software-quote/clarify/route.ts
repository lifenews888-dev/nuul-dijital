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
import { customerAnswers } from "@/lib/licensing/rfq-thread";

const bodySchema = z.object({
  token: z.string().min(10).max(200),
  items: softwareQuoteSchema.shape.items.unwrap().min(1).optional(),
  answer: z.string().max(4000).optional(),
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

    if (!d.items && !d.answer?.trim()) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    let q = existing;
    if (d.items) {
      q = await db.softwareQuote.update({
        where: { id },
        data: {
          requestedItems: d.items,
          orgType: d.orgType ?? existing.orgType,
          existingLicense: d.existingLicense?.trim() || existing.existingLicense,
          products: itemsSummary(d.items).slice(0, 2000),
          seats: d.items.reduce((n, i) => n + (i.qty ?? 0), 0) || existing.seats,
        },
      });
      await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: "Харилцагч лицензийн мэдээллээ шинэчилсэн" });
    }

    let rfq = false;
    if (d.answer?.trim()) {
      // An answer to the distributor's question goes straight back to them.
      const text = d.items ? `${d.answer.trim()}\n\n(Шинэчилсэн жагсаалт: ${q.products})` : d.answer.trim();
      await customerAnswers(id, text);
      rfq = true;
    } else {
      const { ready } = assessRequest(q);
      const auto = await getAutomationSettings();
      if (ready && auto.autoRfq) {
        rfq = (await sendDistributorRfq(id, { by: "auto" }).catch(() => ({ sent: false }))).sent;
      }
      await sendEmail({
        subject: `Лицензийн хүсэлт тодорлоо — ${q.company}`,
        adminPath: `/admin/software-quotes/${id}`,
        html: `<p style="font-family:sans-serif">${escapeHtml(q.company)} хүсэлтээ тодрууллаа: <strong>${escapeHtml(q.products)}</strong>.<br/>${
          rfq ? "Дистрибьютор руу автоматаар үнийн хүсэлт илгээсэн." : "Админ дээрээс шалгаж дистрибьютор руу илгээнэ үү."
        }</p>`,
      }).catch(() => undefined);
    }

    return NextResponse.json({ ok: true, rfq });
  } catch (err) {
    console.error("[software-quote/clarify]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
