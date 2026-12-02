import { NextResponse } from "next/server";
import { softwareQuoteSchema } from "@/lib/validations";
import { sendEmail, row } from "@/lib/mail";
import { guardMutation } from "@/lib/security";
import { persist } from "@/lib/persist";
import { sendEnquiryAcknowledgement } from "@/lib/licensing/quotes";
import { getAutomationSettings } from "@/lib/licensing/automation";
import { sendDistributorRfq } from "@/lib/licensing/rfq";
import { itemsSummary, orgTypeLabel } from "@/data/license-guide";
import { profileLines } from "@/data/license-advisory";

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
      adminPath: saved ? `/admin/software-quotes/${saved.id}` : "/admin/software-quotes",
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
          ${profileLines(d.requestProfile ?? null).map(([k, v]) => row(k, v)).join("")}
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
      await persist((db) =>
        db.softwareQuote.update({
          where: { id: saved.id },
          data: {
            orgType: d.orgType,
            requestedItems: items.length ? items : undefined,
            msTenant: d.msTenant ?? undefined,
          },
        })
      );
      // Environment answers: newest column, its own write for the same reason.
      if (d.requestProfile && Object.keys(d.requestProfile).length) {
        await persist((db) =>
          db.softwareQuote.update({
            where: { id: saved.id },
            data: { requestProfile: d.requestProfile },
          })
        );
      }
      const auto = await getAutomationSettings();
      if (auto.ackEmail) {
        await sendEnquiryAcknowledgement(saved).catch((err) =>
          console.error("[software-quote] ack", err)
        );
      }
      // Everything goes to the distributor; if they need more detail they ask
      // on their reply page and the question reaches the buyer automatically.
      if (auto.autoRfq) {
        await sendDistributorRfq(saved.id, { by: "auto" }).catch((err) =>
          console.error("[software-quote] rfq", err)
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[software-quote]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
