import { termLabel } from "@/lib/licensing/price";
import type { Prisma, SoftwareQuote } from "@prisma/client";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { distributorRecipients, getAutomationSettings } from "@/lib/licensing/automation";
import { scrubForDistributor } from "@/lib/licensing/end-user";
import { clarifyUrl, distributorUrl } from "@/lib/licensing/clarify";
import { assessRequest } from "@/data/license-guide";
import { requestedTerms } from "@/lib/licensing/requested-term";
import { listCheckText, overListLines, priceDistributorLines, quoteFromDistributor, rfqReference, type DistributorLine } from "@/lib/licensing/rfq";

/**
 * The hands-off loop between the distributor, the buyer and us.
 *
 *   RFQ email ──► distributor opens its reply page (signed link, no login)
 *     ├─ enters prices ──► quotation priced with our margin goes to the buyer
 *     └─ asks a question ──► buyer gets it by email, answers on its page
 *                            ──► answer goes back to the distributor
 *
 * Every message is kept on the request (rfqThread) so the admin sees the
 * whole conversation, and a copy of each step lands in the team inbox.
 */

export type ThreadMsg = {
  from: "distributor" | "customer" | "nuul";
  text: string;
  at: string;
  /** Who the message was for, when it isn't the obvious other side. */
  to?: "customer" | "distributor" | "nuul";
  /** "price": the distributor entered prices — a record for us, never a question to the buyer. */
  kind?: "price";
};

/** Price entries, including older ones saved as plain "Үнийн тайлбар: …" notes. */
export const isPriceEntry = (m: ThreadMsg) =>
  m.kind === "price" || (m.from === "distributor" && !m.to && m.text.startsWith("Үнийн тайлбар:"));

/** A message the buyer is expected to answer. */
const asksCustomer = (m: ThreadMsg) =>
  !isPriceEntry(m) && ((m.from === "distributor" && m.to !== "nuul") || (m.from === "nuul" && m.to === "customer"));

export function readThread(q: Pick<SoftwareQuote, "rfqThread">): ThreadMsg[] {
  return Array.isArray(q.rfqThread) ? (q.rfqThread as unknown as ThreadMsg[]) : [];
}

/** Questions from the distributor the buyer has not answered yet. */
export function openQuestions(q: Pick<SoftwareQuote, "rfqThread">): ThreadMsg[] {
  const t = readThread(q);
  const lastCustomer = t.map((m) => m.from).lastIndexOf("customer");
  return t.filter((m, i) => asksCustomer(m) && i > lastCustomer);
}

/** Our questions to the distributor that it has not answered in words yet. */
export function questionsForDistributor(q: Pick<SoftwareQuote, "rfqThread">): ThreadMsg[] {
  const t = readThread(q);
  const lastAnswer = t.map((m) => m.from === "distributor" && m.to === "nuul" && !isPriceEntry(m)).lastIndexOf(true);
  return t.filter((m, i) => i > lastAnswer && m.from === "nuul" && m.to === "distributor");
}

async function append(id: string, msg: Omit<ThreadMsg, "at">, data: Prisma.SoftwareQuoteUpdateInput = {}) {
  const q = await db.softwareQuote.findUnique({ where: { id }, select: { rfqThread: true } });
  const thread = [...readThread({ rfqThread: q?.rfqThread ?? null }), { ...msg, at: new Date().toISOString() }];
  return db.softwareQuote.update({
    where: { id },
    data: { ...data, rfqThread: thread as unknown as Prisma.InputJsonValue },
  });
}

const box = (text: string) =>
  `<div style="white-space:pre-line;background:#f3f4f6;border-radius:10px;padding:12px 14px;margin:12px 0">${escapeHtml(text)}</div>`;
const button = (href: string, label: string) =>
  `<p style="margin:20px 0"><a href="${href}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">${label}</a></p>`;

/** Distributor asks the buyer something → straight to the buyer. */
export async function distributorAsks(id: string, question: string): Promise<void> {
  const q = await append(id, { from: "distributor", text: question }, { stage: "CLARIFY", clarifySentAt: new Date() });
  const ref = rfqReference(q);
  await sendEmail({
    to: q.email,
    sign: "person",
    replyTo: siteConfig.email,
    subject: `Таны лицензийн хүсэлтэд тодруулга хэрэгтэй — ${ref}`,
    html: `<div style="font-family:sans-serif;max-width:600px;color:#111">
      <p>Сайн байна уу, ${escapeHtml(q.contactName)}.</p>
      <p>${escapeHtml(q.company)}-ийн <strong>${escapeHtml(q.products)}</strong> хүсэлтэд үнийн санал гаргахын тулд дистрибьютор дараах зүйлийг тодруулахыг хүсэж байна:</p>
      ${box(question)}
      ${button(clarifyUrl(q.id), "Хариулт өгөх")}
      <p style="color:#666;font-size:13px">Эсвэл ${siteConfig.phone} дугаарт залгаарай.</p>
    </div>`,
  });
  await sendEmail({
    subject: `MONT асуулт → харилцагч (${q.company}) — ${ref}`,
    adminPath: `/admin/software-quotes/${id}`,
    html: `<p style="font-family:sans-serif">${escapeHtml(q.company)}-д автоматаар илгээсэн:</p>${box(question)}`,
  }).catch(() => undefined);
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `MONT тодруулга асуусан → харилцагч руу илгээсэн (${ref})` });
}

/** We ask the buyer something ourselves (from the admin). */
export async function nuulAsksCustomer(id: string, question: string): Promise<void> {
  const q = await append(id, { from: "nuul", to: "customer", text: question }, { stage: "CLARIFY", clarifySentAt: new Date() });
  const ref = rfqReference(q);
  await sendEmail({
    to: q.email,
    sign: "person",
    replyTo: siteConfig.email,
    subject: `Таны лицензийн хүсэлтийн талаар — ${ref}`,
    html: `<div style="font-family:sans-serif;max-width:600px;color:#111">
      <p>Сайн байна уу, ${escapeHtml(q.contactName)}.</p>
      <p>${escapeHtml(q.company)}-ийн лицензийн хүсэлтэд танд хамгийн тохирох саналыг бэлтгэхийн тулд нэг зүйл тодруулъя:</p>
      ${box(question)}
      ${button(clarifyUrl(q.id), "Хариулт өгөх")}
      <p style="color:#666;font-size:13px">Эсвэл энэ имэйлд хариу бичих, ${siteConfig.phone} дугаарт залгаж болно.</p>
    </div>`,
  });
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `Нүүл харилцагчаас асуусан (${ref})` });
}

/** We write to the distributor ourselves (from the admin); it answers on its reply page. */
export async function nuulAsksDistributor(id: string, question: string): Promise<boolean> {
  const auto = await getAutomationSettings();
  if (!auto.distributorEmails.length) return false;
  const q = await append(id, { from: "nuul", to: "distributor", text: question });
  const ref = rfqReference(q);
  const who = distributorRecipients(auto, { microsoft: /microsoft/i.test(q.vendor ?? "") });
  await sendEmail({
    to: who.to,
    sign: "person",
    cc: who.cc.length ? who.cc : undefined,
    replyTo: process.env.RFQ_REPLY_TO || "munkhbat.b@nuul.digital",
    subject: `Тодруулга — ${ref}`,
    html: `<div style="font-family:sans-serif;max-width:640px;color:#111">
      <p>Сайн байна уу,</p>
      <p>${ref} хүсэлтийн талаар Нүүл Дижитал ХХК (D000165)-аас:</p>
      ${box(scrubForDistributor(question, q))}
      ${button(distributorUrl(q.id), "Хариулах / үнэ оруулах")}
      <p style="color:#666;font-size:13px">Энэ имэйлд шууд хариу бичиж ч болно.</p>
    </div>`,
  });
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `Нүүл MONT-оос асуусан (${ref})` });
  return true;
}

/** Distributor answers us (not the buyer) from its reply page. */
export async function distributorRepliesNuul(id: string, text: string): Promise<void> {
  const q = await append(id, { from: "distributor", to: "nuul", text });
  const ref = rfqReference(q);
  await sendEmail({
    subject: `MONT хариулсан (${q.company}) — ${ref}`,
    adminPath: `/admin/software-quotes/${id}`,
    html: `<div style="font-family:sans-serif"><p>${escapeHtml(q.company)}-ийн хүсэлтийн талаар MONT бичсэн:</p>${box(text)}</div>`,
  }).catch(() => undefined);
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `MONT Нүүлд хариулсан (${ref})` });
}

/** Buyer answers → back to whoever asked (the distributor, or us). */
export async function customerAnswers(id: string, answer: string): Promise<void> {
  const q = await append(id, { from: "customer", text: answer }, { stage: "RFQ_SENT", rfqSentAt: new Date(), rfqAlertedAt: null });
  const auto = await getAutomationSettings();
  const ref = rfqReference(q);
  const lastAsk = readThread(q).filter(asksCustomer).at(-1);
  const asked = lastAsk?.text;
  if (lastAsk?.from === "nuul") {
    // We asked, so the answer comes to us, not to the distributor.
    await sendEmail({
      subject: `Харилцагч хариулсан (${q.company}) — ${ref}`,
      adminPath: `/admin/software-quotes/${id}`,
      html: `<div style="font-family:sans-serif">${asked ? `<p style="color:#666;margin-bottom:0">Таны асуулт:</p>${box(asked)}` : ""}<p style="color:#666;margin-bottom:0">Хариулт:</p>${box(answer)}</div>`,
    }).catch(() => undefined);
    await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `Харилцагч Нүүлийн асуултад хариулсан (${ref})` });
    return;
  }
  if (auto.distributorEmails.length) {
    const who = distributorRecipients(auto, { microsoft: /microsoft/i.test(q.vendor ?? "") });
    await sendEmail({
      to: who.to,
      sign: "person",
      cc: who.cc.length ? who.cc : undefined,
      replyTo: process.env.RFQ_REPLY_TO || "munkhbat.b@nuul.digital",
      subject: `Харилцагчийн тодруулга — ${ref}`,
      html: `<div style="font-family:sans-serif;max-width:640px;color:#111">
        <p>Сайн байна уу,</p>
        <p>${ref} хүсэлтийн талаарх таны асуултад эцсийн хэрэглэгч хариулсан байна.</p>
        ${asked ? `<p style="color:#666;margin-bottom:0">Асуулт:</p>${box(asked)}` : ""}
        <p style="color:#666;margin-bottom:0">Хариулт:</p>${box(scrubForDistributor(answer, q))}
        ${button(distributorUrl(q.id), "Үнэ оруулах / дахин асуух")}
      </div>`,
    });
  }
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `Харилцагч хариулсан → MONT руу илгээсэн (${ref})` });
}

/** Distributor enters its prices → quotation to the buyer (or to the admin first). */
export async function distributorPrices(
  id: string,
  lines: DistributorLine[],
  note: string | undefined,
  vendorSlug: string | undefined
): Promise<{ quoted: boolean; reason?: string }> {
  // Every price entry goes into the thread — with or without a note — so the
  // admin can see when MONT answered and with what.
  const summary = lines
    .map((l) => `• ${l.name} × ${l.seats} — ${l.cost.toLocaleString("en-US")} ${l.currency} / ${termLabel(l.termMonths)} (1 хэрэглэгчийн өртөг)`)
    .join("\n");
  await append(id, {
    from: "distributor",
    to: "nuul",
    kind: "price",
    text: note?.trim() ? `${summary}\n\nТайлбар: ${note.trim()}` : summary,
  });
  const auto = await getAutomationSettings();
  const q0 = await db.softwareQuote.findUnique({ where: { id } });
  if (!q0) return { quoted: false, reason: "not found" };
  const ref = rfqReference(q0);

  // Never send a buyer a price above the vendor's own public price without a
  // human looking at it first.
  const slug = vendorSlug || q0.vendor?.split(",")[0]?.trim().toLowerCase() || undefined;
  const over = overListLines(await priceDistributorLines(lines, slug).catch(() => []));

  // A human checks before the buyer sees it when the request itself was
  // unclear, when the distributor's term differs from what was asked, or when
  // a line is monthly (vendors rarely sell monthly through the channel, so a
  // "monthly" price is usually a yearly one mislabelled).
  const asked = requestedTerms(q0);
  const termHold = lines.some((l, i) => {
    const want = asked[i] ?? asked[0] ?? null;
    return l.termMonths === 1 || (want != null && want !== l.termMonths);
  });
  const unclear = !assessRequest(q0).ready;
  const hold = over.length > 0 || termHold || unclear;

  if (auto.autoQuote && !hold) {
    try {
      const q = await quoteFromDistributor(id, lines, { vendorSlug, saveAsSku: true });
      await sendEmail({
        subject: `MONT үнэ ирж, үнийн санал автоматаар илгээгдлээ — ${q.company} (${ref})`,
        adminPath: `/admin/software-quotes/${id}`,
        html: `<p style="font-family:sans-serif">${escapeHtml(q.company)}: ${q.totalMnt?.toLocaleString("en-US")}₮ — №${q.quoteNumber}.</p>`,
      }).catch(() => undefined);
      await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `MONT үнэ оруулсан → үнийн санал автоматаар илгээгдсэн (${ref})` });
      return { quoted: true };
    } catch (err) {
      console.error("[rfq-thread] auto quote", err);
      // fall through: keep the prices for the admin
    }
  }
  await db.softwareQuote.update({
    where: { id },
    data: {
      distributorItems: lines as unknown as Prisma.InputJsonValue,
      distributorRepliedAt: new Date(),
    },
  });
  await sendEmail({
    subject: `MONT үнэ ирлээ — баталгаажуулж илгээнэ үү (${q0.company}, ${ref})`,
    adminPath: `/admin/software-quotes/${id}`,
    html: `<p style="font-family:sans-serif">${escapeHtml(q0.company)}-ийн хүсэлтэд MONT үнэ оруулсан. Админ → Лицензийн хүсэлт дээр шалгаад харилцагч руу илгээнэ үү.${
      over.length
        ? " Автоматаар илгээгээгүй: манай үнэ үйлдвэрлэгчийн албан үнээс өндөр гарч байна."
        : termHold
          ? ` Автоматаар илгээгээгүй: MONT-ын үнийн хугацаа (${lines.map((l) => termLabel(l.termMonths)).join(", ")}) хүссэн хугацаатай таарахгүй эсвэл сарын үнэ байна — хугацааг шалгана уу.`
          : unclear
            ? " Автоматаар илгээгээгүй: хүсэлт бүрэн тодорхой биш байна."
            : auto.autoQuote
          ? " (Автомат илгээлт амжилтгүй — USD ханш тохируулсан эсэхийг шалгана уу.)"
          : ""
    }</p>${
      over.length
        ? `<ul style="font-family:sans-serif">${over.map((l) => `<li>${escapeHtml(l.name)}: ${escapeHtml(listCheckText(l) ?? "")}</li>`).join("")}</ul>`
        : ""
    }`,
  }).catch(() => undefined);
  await logActivity({
    action: "UPDATE",
    entity: "SoftwareQuote",
    entityId: id,
    summary: over.length
      ? `MONT үнэ оруулсан — албан үнээс өндөр тул автоматаар илгээгээгүй (${ref})`
      : termHold
        ? `MONT үнэ оруулсан — хугацаа шалгах шаардлагатай тул автоматаар илгээгээгүй (${ref})`
        : unclear
          ? `MONT үнэ оруулсан — хүсэлт тодорхойгүй тул автоматаар илгээгээгүй (${ref})`
          : `MONT үнэ оруулсан — админ баталгаажуулна (${ref})`,
  });
  return {
    quoted: false,
    reason: over.length ? "above list price" : termHold ? "term check" : unclear ? "unclear request" : auto.autoQuote ? "pricing failed" : "manual",
  };
}

/**
 * The distributor answered by email (their own quotation table) instead of on
 * the reply page: record it so the request stops counting as unanswered and
 * the price shows in the conversation.
 */
export async function recordDistributorEmailReply(id: string, summary: string): Promise<void> {
  await append(
    id,
    { from: "distributor", to: "nuul", kind: "price", text: `Имэйлээр үнийн санал ирүүлсэн:\n${summary}`.slice(0, 4000) },
    { distributorRepliedAt: new Date() }
  );
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: "MONT имэйлээр үнэ ирүүлсэн — админ оруулсан" });
}
