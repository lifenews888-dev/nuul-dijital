import { NextResponse } from "next/server";
import { softwareQuoteSchema } from "@/lib/validations";
import { sendEmail, row } from "@/lib/mail";
import { guardMutation } from "@/lib/security";
import { persist } from "@/lib/persist";
import { sendEnquiryAcknowledgement } from "@/lib/licensing/quotes";
import { getAutomationSettings } from "@/lib/licensing/automation";
import { sendDistributorRfq } from "@/lib/licensing/rfq";
import { sendClarificationRequest } from "@/lib/licensing/clarify";
import { assessRequest, itemsSummary, orgTypeLabel } from "@/data/license-guide";

export async function POST(req: Request) {
  const { response } = await guardMutation(req, {
    key: "software-quote",
    limit: 5,
    windowMs: 60_000,
  });
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = softwareQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const { website, ...d } = parsed.data;
    // A filled honeypot means a bot: accept the request so it stops retrying,
    // but drop it before it reaches the inbox or the database.
    if (website) return NextResponse.json({ ok: true });
    const items = d.items ?? [];
    const products = (d.products?.trim() || itemsSummary(items)).slice(0, 2000);
    if (products.length < 2) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const saved = await persist((db) =>
      db.softwareQuote.create({
        data: {
          company: d.company,
          regNumber: d.regNumber,
          contactName: d.contactName,
          email: d.email,
          phone: d.phone,
          vendor: d.vendor,
          products,
          seats: d.seats,
          term: d.term,
          message: d.message,
          purchaseType: d.purchaseType,
          existingLicense: d.existingLicense,
          position: d.position,
          neededBy: d.neededBy,
          procurement: d.procurement,
        },
      })
    );

    await sendEmail({
      subject: `Лицензийн хүсэлт — ${d.company}`,
      replyTo: d.email,
      html: `
        <h2 style="font-family:sans-serif">Программ хангамжийн лицензийн хүсэлт</h2>
        <table style="font-family:sans-serif;border-collapse:collapse">
          ${row("Байгууллага", d.company)}
          ${row("ТТД", d.regNumber)}
          ${row("Холбоо барих", d.contactName)}
          ${row("Имэйл", d.email)}
          ${row("Утас", d.phone)}
          ${row("Үйлдвэрлэгч", d.vendor)}
          ${row("Байгууллагын төрөл", orgTypeLabel(d.orgType))}
          ${row("Бүтээгдэхүүн", products)}
          ${row("Хэрэглэгчийн тоо", d.seats ? String(d.seats) : undefined)}
          ${row("Хугацаа", d.term)}
          ${row("Худалдан авалт", d.purchaseType)}
          ${row("Одоогийн лиценз", d.existingLicense)}
          ${row("Албан тушаал", d.position)}
          ${row("Хэзээ", d.neededBy)}
          ${row("Хэлбэр", d.procurement)}
          ${row("Нэмэлт", d.message)}
        </table>`,
    });

    // Tell the buyer straight away that a person has it — the silence between
    // "submit" and a reply is where enquiries go cold.
    if (saved) {
      // Separate write: if the automation columns are not migrated yet, the
      // enquiry itself is still saved above.
      await persist((db) =>
        db.softwareQuote.update({ where: { id: saved.id }, data: { source: "form", stage: "NEW" } })
      );
      // The structured lines live in newer columns; same reasoning.
      const updated = await persist((db) =>
        db.softwareQuote.update({
          where: { id: saved.id },
          data: {
            orgType: d.orgType,
            requestedItems: items.length ? items : undefined,
            msTenant: d.msTenant ?? undefined,
          },
        })
      );
      const assessment = assessRequest(updated ?? { ...saved, requestedItems: items, orgType: d.orgType ?? null });
      const auto = await getAutomationSettings();
      // The clarification email already acknowledges the request — one email, not two.
      if (auto.ackEmail && (assessment.ready || !auto.autoRfq)) {
        await sendEnquiryAcknowledgement(saved).catch((err) =>
          console.error("[software-quote] ack", err)
        );
      }
      // A request the distributor can price goes straight to them; one that
      // is still vague goes back to the buyer with the exact questions first.
      if (auto.autoRfq) {
        if (assessment.ready) {
          await sendDistributorRfq(saved.id, { by: "auto" }).catch((err) =>
            console.error("[software-quote] rfq", err)
          );
        } else {
          await sendClarificationRequest(saved.id, { by: "auto" }).catch((err) =>
            console.error("[software-quote] clarify", err)
          );
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[software-quote]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
