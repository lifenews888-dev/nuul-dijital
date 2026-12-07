import { randomBytes } from "node:crypto";
import { mntInWords } from "@/lib/amount-words";
import { officialLicenceEmailHtml } from "@/data/official-licence";
import type { Prisma, SoftwareQuote } from "@prisma/client";
import { db } from "@/lib/db";
import { escapeHtml, row, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { getCompanyProfile } from "@/lib/company-profile";
import { clampSeats, resolveOfferFresh } from "@/lib/licensing/catalog";
import { formatMnt, splitLineName, termLabel } from "@/lib/licensing/price";
import { getAutomationSettings } from "@/lib/licensing/automation";
import { microsoftTerms } from "@/lib/licensing/microsoft-terms";

/**
 * Instant licence quotations.
 *
 * When every requested SKU has a live price, the site writes the quotation
 * itself — numbered, dated, with an expiry — instead of waiting for someone to
 * answer an enquiry by hand. The quotation lives at an unguessable URL the
 * buyer can print to PDF or forward to their accountant, and the row lands in
 * the same SoftwareQuote list admins already work from.
 */

export type QuotedItem = {
  sku: string;
  name: string;
  vendorSlug: string;
  seats: number;
  termMonths: number;
  /** Per seat per term, VAT included. */
  unitMnt: number;
  amountMnt: number;
};

export class InstantQuoteError extends Error {
  constructor(
    public readonly code: "DB_UNAVAILABLE" | "UNPRICED",
    message: string,
    public readonly unpriced: string[] = []
  ) {
    super(message);
    this.name = "InstantQuoteError";
  }
}

const SUFFIX = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function quoteNumber(d = new Date()): string {
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
  let s = "";
  for (let i = 0; i < 4; i++) s += SUFFIX[Math.floor(Math.random() * SUFFIX.length)];
  return `NQ-${ymd}-${s}`;
}

export function quoteUrl(token: string): string {
  return `${siteConfig.url}/software/quote/${token}`;
}

export function readQuotedItems(q: Pick<SoftwareQuote, "quotedItems">): QuotedItem[] {
  return Array.isArray(q.quotedItems) ? (q.quotedItems as unknown as QuotedItem[]) : [];
}

export type InstantQuoteInput = {
  items: { sku: string; seats: number }[];
  company: string;
  regNumber?: string;
  contactName: string;
  email: string;
  phone: string;
  position?: string;
  message?: string;
  source?: "instant" | "chat";
};

export async function createInstantQuote(input: InstantQuoteInput): Promise<SoftwareQuote> {
  if (!process.env.DATABASE_URL) {
    throw new InstantQuoteError("DB_UNAVAILABLE", "Өгөгдлийн сан холбогдоогүй байна");
  }

  const items: QuotedItem[] = [];
  const unpriced: string[] = [];
  for (const req of input.items) {
    const offer = await resolveOfferFresh(req.sku);
    if (!offer || offer.unitMnt == null) {
      unpriced.push(req.sku);
      continue;
    }
    const seats = clampSeats(offer, req.seats);
    items.push({
      sku: offer.sku,
      name: offer.edition ? `${offer.name} ${offer.edition}` : offer.name,
      vendorSlug: offer.vendorSlug,
      seats,
      termMonths: offer.termMonths,
      unitMnt: offer.unitMnt,
      amountMnt: offer.unitMnt * seats,
    });
  }
  if (unpriced.length || !items.length) {
    throw new InstantQuoteError("UNPRICED", "Зарим бүтээгдэхүүний үнэ тогтоогдоогүй байна", unpriced);
  }

  const profile = await getCompanyProfile();
  const totalMnt = items.reduce((s, i) => s + i.amountMnt, 0);
  const validUntil = new Date(Date.now() + profile.quoteValidDays * 86_400_000);
  const accessToken = randomBytes(18).toString("base64url");

  let quote: SoftwareQuote | null = null;
  for (let attempt = 0; attempt < 5 && !quote; attempt++) {
    try {
      quote = await db.softwareQuote.create({
        data: {
          company: input.company.trim(),
          regNumber: input.regNumber?.trim() || null,
          contactName: input.contactName.trim(),
          email: input.email.trim().toLowerCase(),
          phone: input.phone.trim(),
          position: input.position?.trim() || null,
          message: input.message?.trim() || null,
          vendor: [...new Set(items.map((i) => i.vendorSlug))].join(", "),
          products: items.map((i) => `${i.name} × ${i.seats}`).join("; "),
          seats: items.reduce((s, i) => s + i.seats, 0),
          term: [...new Set(items.map((i) => termLabel(i.termMonths)))].join(", "),
          purchaseType: "NEW",
          source: input.source ?? "instant",
          quoteNumber: quoteNumber(),
          accessToken,
          quotedItems: items as unknown as Prisma.InputJsonValue,
          totalMnt,
          validUntil,
          // An instant quote is answered the moment it exists.
          status: "CONTACTED",
          stage: "QUOTED",
        },
      });
    } catch (err) {
      if ((err as { code?: string })?.code !== "P2002") throw err;
    }
  }
  if (!quote) throw new Error("quote number conflict");

  await sendQuotationEmails(quote, items, totalMnt, validUntil);

  return db.softwareQuote.update({ where: { id: quote.id }, data: { ackSentAt: new Date() } });
}


/**
 * Email a finished quotation to the buyer (with the link to its page) and a
 * copy of the numbers to the team. Used by instant quotes and by quotes priced
 * from a distributor's reply alike.
 */
function msTermsHtml(items: QuotedItem[]): string {
  const terms = microsoftTerms(items);
  if (!terms.length) return "";
  return `<div style="background:#f3f4f6;border-radius:10px;padding:10px 14px;margin:12px 0;font-size:13px;color:#333"><strong>Microsoft-ын нөхцөл</strong><ul style="margin:6px 0 0;padding-left:18px">${terms
    .map((t) => `<li>${escapeHtml(t)}</li>`)
    .join("")}</ul></div>`;
}

export async function sendQuotationEmails(
  quote: SoftwareQuote,
  items: QuotedItem[],
  totalMnt: number,
  validUntil: Date
): Promise<void> {
  const accessToken = quote.accessToken!;
  const link = quoteUrl(accessToken);
  const e = escapeHtml;
  const lines = items
    .map(
      (i) =>
      {
        const { title, detail } = splitLineName(i.name);
        return `<tr style="border-top:1px solid #eee"><td style="padding:6px 12px"><strong>${e(title)}</strong>${detail ? `<br/><span style="font-size:12px;color:#666">${e(detail)}</span>` : ""}</td><td style="padding:6px 12px">${e(termLabel(i.termMonths))}</td><td style="padding:6px 12px;text-align:right">${i.seats}</td><td style="padding:6px 12px;text-align:right;white-space:nowrap">${formatMnt(i.unitMnt)}</td><td style="padding:6px 12px;text-align:right;white-space:nowrap">${formatMnt(i.amountMnt)}</td></tr>`;
      }
    )
    .join("");

  await sendEmail({
    to: quote.email,
    sign: "person",
    replyTo: siteConfig.email,
    subject: `Үнийн санал ${quote.quoteNumber} — ${siteConfig.name}`,
    html: `
      <div style="font-family:sans-serif;max-width:640px;color:#111">
        <h2 style="color:#2563EB;margin:0 0 12px">Таны үнийн санал бэлэн боллоо</h2>
        <p>Сайн байна уу, ${e(quote.contactName)}.</p>
        <p>${e(quote.company)}-д зориулсан <strong>${e(quote.quoteNumber!)}</strong> дугаартай үнийн санал:</p>
        <table style="border-collapse:collapse;font-size:14px;margin:12px 0">
          <tr style="color:#666"><th style="padding:6px 12px;text-align:left">Бүтээгдэхүүн</th><th style="padding:6px 12px;text-align:left">Хугацаа</th><th style="padding:6px 12px;text-align:right">Тоо</th><th style="padding:6px 12px;text-align:right">Нэгж үнэ<br/><span style="font-size:11px;font-weight:400">1 хэрэглэгч, 1 хугацаа</span></th><th style="padding:6px 12px;text-align:right">Дүн</th></tr>
          ${lines}
          <tr><td colspan="4" style="padding:8px 12px;font-weight:700">Нийт</td><td style="padding:8px 12px;text-align:right;font-weight:700">${formatMnt(totalMnt)}</td></tr>
          <tr><td colspan="5" style="padding:0 12px 8px;text-align:right;font-size:12px;font-style:italic;color:#555">(${mntInWords(totalMnt)})</td></tr>
        </table>
        <p>Хүчинтэй хугацаа: <strong>${validUntil.toISOString().slice(0, 10)}</strong> хүртэл.</p>
        ${msTermsHtml(items)}
        ${officialLicenceEmailHtml(siteConfig.url)}
        <p><a href="${link}" style="display:inline-block;background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">Үнийн санал нээх / PDF хадгалах</a></p>
        <p style="color:#666;font-size:13px">Энэ холбоосоор онлайнаар төлөх, эсвэл нэхэмжлэхээр шилжүүлэх боломжтой. Асуулт байвал энэ имэйлд хариулах эсвэл ${siteConfig.phone} дугаарт залгаарай.</p>
      </div>`,
  });

  await sendEmail({
    subject: `Үнийн санал илгээгдлээ ${quote.quoteNumber} — ${quote.company}`,
    replyTo: quote.email,
    html: `
      <h2 style="font-family:sans-serif">Үнийн санал харилцагчид илгээгдлээ</h2>
      <table style="font-family:sans-serif;border-collapse:collapse">
        ${row("Дугаар", quote.quoteNumber!)}
        ${row("Байгууллага", quote.company)}
        ${row("ТТД", quote.regNumber ?? undefined)}
        ${row("Холбоо барих", `${quote.contactName} · ${quote.phone} · ${quote.email}`)}
        ${row("Бүтээгдэхүүн", quote.products)}
        ${row("Нийт", formatMnt(totalMnt))}
        ${row("Эх сурвалж", quote.source ?? "")}
      </table>
      <p style="font-family:sans-serif"><a href="${link}">Үнийн санал харах</a></p>`,
  });

}

/** Sent the moment a hand-answered enquiry arrives, so nobody waits in silence. */
export async function sendEnquiryAcknowledgement(q: SoftwareQuote): Promise<void> {
  const e = escapeHtml;
  await sendEmail({
    to: q.email,
    sign: "person",
    replyTo: siteConfig.email,
    subject: `Таны лицензийн хүсэлтийг хүлээн авлаа — ${siteConfig.name}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;color:#111">
        <h2 style="color:#2563EB;margin:0 0 12px">Хүсэлтийг хүлээн авлаа</h2>
        <p>Сайн байна уу, ${e(q.contactName)}.</p>
        <p>${e(q.company)}-ийн <strong>${e(q.products)}</strong> лицензийн хүсэлтийг бүртгэлээ. Дистрибьютороос үнэ баталгаажуулаад албан ёсны үнийн санал илгээнэ — ихэвчлэн ажлын 1 өдрийн дотор.</p>
        <p>Үнэ нь сайтад тавигдсан бүтээгдэхүүнийг <a href="${siteConfig.url}/software/pricing">үнийн жагсаалтаас</a> шууд захиалж болно.</p>
        <p style="color:#666;font-size:13px">Яаралтай бол ${siteConfig.phone} дугаарт залгаарай.</p>
      </div>`,
  });
  await db.softwareQuote.update({ where: { id: q.id }, data: { ackSentAt: new Date() } });
}

export type FollowUpResult = {
  adminAlerts: number;
  distributorAlerts: number;
  customerFollowUps: number;
  renewalReminders: number;
};

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/**
 * Licence-sales automation (runs hourly during the working day):
 *  1. An enquiry nobody has answered within 4 hours → one alert to the team.
 *  2. An instant quote three days old with no order behind it → one friendly
 *     nudge to the buyer, while the quotation is still valid.
 *  3. A licence subscription ending within 30 days → one heads-up to the
 *     customer (the renewal invoice itself follows at 7 days, from billing).
 * Every step stamps the row, so a rerun never sends twice.
 */
export async function runLicensingFollowUps(now = new Date()): Promise<FollowUpResult> {
  const result: FollowUpResult = { adminAlerts: 0, distributorAlerts: 0, customerFollowUps: 0, renewalReminders: 0 };
  if (!process.env.DATABASE_URL) return result;
  const e = escapeHtml;
  const auto = await getAutomationSettings();

  // 1. Unanswered enquiries (an enquiry already sent to the distributor is not "unanswered")
  const stale = !auto.adminAlerts ? [] : await db.softwareQuote.findMany({
    where: {
      status: "NEW",
      adminAlertedAt: null,
      OR: [{ stage: null }, { stage: "NEW" }],
      createdAt: { lt: new Date(now.getTime() - 4 * HOUR) },
    },
    orderBy: { createdAt: "asc" },
    take: 50,
  });
  if (stale.length) {
    await sendEmail({
      subject: `⏰ ${stale.length} лицензийн хүсэлт хариугүй байна`,
      html: `
        <h2 style="font-family:sans-serif">Хариулаагүй лицензийн хүсэлт</h2>
        <ul style="font-family:sans-serif;line-height:1.7">
          ${stale
            .map(
              (q) =>
                `<li><a href="${siteConfig.url}/admin/software-quotes/${q.id}">${e(q.company)}</a> — ${e(q.products)} (${q.createdAt.toISOString().slice(0, 16).replace("T", " ")})</li>`
            )
            .join("")}
        </ul>`,
    });
    await db.softwareQuote.updateMany({
      where: { id: { in: stale.map((q) => q.id) } },
      data: { adminAlertedAt: now },
    });
    result.adminAlerts = stale.length;
  }

  // 1b. Distributor silent for 24h after a price request
  const silent = !auto.adminAlerts ? [] : await db.softwareQuote.findMany({
    where: {
      stage: "RFQ_SENT",
      distributorRepliedAt: null,
      rfqAlertedAt: null,
      rfqSentAt: { lt: new Date(now.getTime() - DAY) },
    },
    take: 50,
  });
  if (silent.length) {
    await sendEmail({
      subject: `⏰ Дистрибьютор ${silent.length} хүсэлтэд 24 цагт үнэ ирүүлээгүй`,
      html: `
        <h2 style="font-family:sans-serif">Дистрибьюторын хариу хүлээгдэж байна</h2>
        <p style="font-family:sans-serif">sales@monttech.mn руу утсаар сануулах эсвэл админ дээрээс дахин илгээнэ үү.</p>
        <ul style="font-family:sans-serif;line-height:1.7">
          ${silent
            .map(
              (q) =>
                `<li><a href="${siteConfig.url}/admin/software-quotes/${q.id}">${e(q.company)}</a> — ${e(q.products)}</li>`
            )
            .join("")}
        </ul>`,
    });
    await db.softwareQuote.updateMany({
      where: { id: { in: silent.map((q) => q.id) } },
      data: { rfqAlertedAt: now },
    });
    result.distributorAlerts = silent.length;

    // One reminder to the distributor itself: sales desk, key account manager in copy.
    if (auto.distributorNudge && auto.distributorEmails.length) {
      const { distributorRecipients } = await import("@/lib/licensing/automation");
      const { distributorUrl } = await import("@/lib/licensing/clarify");
      const { rfqReference } = await import("@/lib/licensing/rfq");
      for (const q of silent) {
        const who = distributorRecipients(auto, { microsoft: /microsoft/i.test(q.vendor ?? ""), escalate: true });
        await sendEmail({
          to: who.to,
          sign: "person",
          cc: who.cc.length ? who.cc : undefined,
          replyTo: process.env.RFQ_REPLY_TO || "munkhbat.b@nuul.digital",
          subject: `Сануулга: үнийн хүсэлт хүлээгдэж байна — ${rfqReference(q)}`,
          html: `<div style="font-family:sans-serif;max-width:640px;color:#111">
            <p>Сайн байна уу,</p>
            <p>${e(rfqReference(q))} (${e(q.products)}) хүсэлтэд үнэ хараахан ирээгүй байна. Эцсийн хэрэглэгч хүлээж байгаа тул боломжтой бол өнөөдөртөө үнэ эсвэл тодруулах асуултаа доорх холбоосоор илгээнэ үү.</p>
            <p style="margin:20px 0"><a href="${distributorUrl(q.id)}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Үнэ оруулах / асуух</a></p>
          </div>`,
        }).catch(() => undefined);
      }
    }
  }

  // 2. Quotations awaiting a decision
  const quiet = !auto.quoteFollowUp ? [] : await db.softwareQuote.findMany({
    where: {
      accessToken: { not: null },
      followUpSentAt: null,
      status: "CONTACTED",
      createdAt: { lt: new Date(now.getTime() - 3 * DAY) },
      validUntil: { gt: now },
    },
    take: 50,
  });
  for (const q of quiet) {
    const ordered = await db.serviceOrder.count({
      where: { serviceType: "LICENSE", customerEmail: q.email, createdAt: { gte: q.createdAt } },
    });
    if (!ordered) {
      await sendEmail({
        to: q.email,
        sign: "person",
        replyTo: siteConfig.email,
        subject: `Үнийн санал ${q.quoteNumber} — асуух зүйл байна уу?`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;color:#111">
            <p>Сайн байна уу, ${e(q.contactName)}.</p>
            <p>${e(q.company)}-д илгээсэн <strong>${e(q.quoteNumber ?? "")}</strong> үнийн санал ${q.validUntil!.toISOString().slice(0, 10)} хүртэл хүчинтэй. Хувилбар, тоо ширхэг, гэрээ эсвэл нэхэмжлэхийн талаар тодруулах зүйл байвал энэ имэйлд хариулаарай.</p>
            <p><a href="${quoteUrl(q.accessToken!)}">Үнийн санал нээх</a></p>
          </div>`,
      });
      result.customerFollowUps++;
    }
    await db.softwareQuote.update({ where: { id: q.id }, data: { followUpSentAt: now } });
  }

  // 3. Licences ending within 30 days
  const ending = !auto.renewalReminder ? [] : await db.subscription.findMany({
    where: {
      serviceType: "LICENSE",
      status: { in: ["ACTIVE", "PAST_DUE"] },
      cancelAtPeriodEnd: false,
      currentPeriodEnd: { gt: now, lte: new Date(now.getTime() + 30 * DAY) },
    },
    include: {
      organization: { select: { billingEmail: true, name: true } },
      serviceOrder: { select: { provisionDetails: true, orderNumber: true } },
    },
    take: 100,
  });
  for (const sub of ending) {
    const meta =
      sub.metadata && typeof sub.metadata === "object" && !Array.isArray(sub.metadata)
        ? (sub.metadata as Record<string, unknown>)
        : {};
    const periodKey = sub.currentPeriodEnd.toISOString().slice(0, 10);
    if (meta.reminder30For === periodKey) continue;

    const pd = sub.serviceOrder?.provisionDetails as { license?: { productName?: string; seats?: number } } | null;
    const label = pd?.license?.productName
      ? `${pd.license.productName}${pd.license.seats ? ` × ${pd.license.seats}` : ""}`
      : sub.planKey;

    await sendEmail({
      to: sub.organization.billingEmail,
      sign: "person",
      replyTo: siteConfig.email,
      subject: `Лицензийн хугацаа ${periodKey}-нд дуусна — ${label}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;color:#111">
          <p>Сайн байна уу, ${e(sub.organization.name)}.</p>
          <p><strong>${e(label)}</strong> лицензийн хугацаа <strong>${periodKey}</strong>-нд дуусна. Ажил тасалдахгүйн тулд сунгалтын нэхэмжлэх дуусахаас 7 хоногийн өмнө автоматаар ирнэ.</p>
          <p>Хэрэглэгчийн тоо, хувилбараа өөрчлөх бол одоо хариулаарай — шинэ нөхцлөөр нэхэмжлэх гаргая.</p>
          <p><a href="${siteConfig.url}/app/billing">Төлбөрийн хэсэг рүү орох</a></p>
        </div>`,
    });
    await db.subscription.update({
      where: { id: sub.id },
      data: { metadata: { ...meta, reminder30For: periodKey } },
    });
    result.renewalReminders++;
  }

  return result;
}
