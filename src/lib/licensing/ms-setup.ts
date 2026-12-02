import type { Prisma, SoftwareQuote } from "@prisma/client";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { idFromSignedToken, signedToken } from "@/lib/licensing/clarify";
import { MCA_URL } from "@/lib/licensing/microsoft-terms";
import { readQuotedItems } from "@/lib/licensing/quotes";
import { msTenantGaps, needsAzureOwner, type MsTenant, type RequestedItem } from "@/data/license-guide";

/**
 * Microsoft activation details.
 *
 * A Microsoft subscription can only be created once the customer's tenant is
 * linked to us and the customer has accepted the Microsoft Customer Agreement.
 * Instead of collecting that by phone, the customer (or their IT admin) gets an
 * official letter with a link to a page that explains each step in plain words
 * and records the answers on the quote.
 *
 * The distributor and its portal are never named to the customer.
 */

export const msSetupToken = (id: string) => signedToken("mssetup", id);
export const idFromMsSetupToken = (token: string) => idFromSignedToken("mssetup", token);
export const msSetupUrl = (id: string) => `${siteConfig.url}/software/ms-setup/${msSetupToken(id)}`;

export const readMsTenant = (q: Pick<SoftwareQuote, "msTenant">): MsTenant =>
  q.msTenant && typeof q.msTenant === "object" && !Array.isArray(q.msTenant) ? (q.msTenant as unknown as MsTenant) : {};

/** Does anything on the request or the quotation look like Azure? */
export function quoteNeedsAzure(q: Pick<SoftwareQuote, "requestedItems" | "quotedItems" | "products">): boolean {
  const requested = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  if (needsAzureOwner(requested)) return true;
  if (readQuotedItems(q).some((l) => l.vendorSlug === "microsoft" && /azure/i.test(l.name))) return true;
  return /azure/i.test(q.products ?? "");
}

export const msSetupGaps = (q: SoftwareQuote) => msTenantGaps(readMsTenant(q), { azure: quoteNeedsAzure(q) });

/** Where to find the Tenant ID — shown on the page and in the letter. */
export const TENANT_ID_HOWTO = [
  "Microsoft 365 admin center (admin.microsoft.com) → Settings → Org settings → Organization profile → «Tenant ID».",
  "Эсвэл Microsoft Entra admin center (entra.microsoft.com) → Overview → «Tenant ID».",
  "Tenant ID нь 8-4-4-4-12 тэмдэгттэй код (жишээ: 1a2b3c4d-1234-5678-9abc-1234567890ab) — домэйн нэр биш.",
];

/** Official letter with the link. Goes to the global admin when we know them, the contact in copy. */
export async function sendMsSetupRequest(quoteId: string, opts: { by?: "admin" | "auto" } = {}): Promise<{ sent: boolean; to?: string }> {
  const q = await db.softwareQuote.findUnique({ where: { id: quoteId } });
  if (!q) return { sent: false };
  const t = readMsTenant(q);
  const to = t.adminEmail || q.email;
  const cc = to.toLowerCase() !== q.email.toLowerCase() ? q.email : undefined;
  const e = escapeHtml;
  const link = msSetupUrl(q.id);
  const azure = quoteNeedsAzure(q);

  const steps = [
    t.has === "NO"
      ? "Танай байгууллагын Microsoft бүртгэлийг (tenant) бид шинээр үүсгэнэ — хүссэн нэрээ (company → company.onmicrosoft.com) холбоосоор бичнэ үү."
      : "Танай Microsoft 365 бүртгэлийн домэйн, Tenant ID, Global admin-ий имэйлийг холбоосоор бичнэ үү.",
    "Global admin эрхтэй хүн Нүүл Дижиталыг танай байгууллагын лицензийн борлуулагч (reseller)-аар баталгаажуулах урилгыг зөвшөөрнө. Урилгын холбоосыг бид тусад нь илгээнэ.",
    "Байгууллагын хаяг, хот, шуудангийн код — Microsoft-д бүртгэгдэх мэдээлэлд заавал.",
    ...(azure ? ["Azure-ийг удирдах 1–2 хүний имэйл (танай домэйн дээрх) — тэд Owner эрх авна."] : []),
    "Байгууллагын нэрийн өмнөөс Microsoft Customer Agreement (MCA)-ыг зөвшөөрнө. Энэ нь Microsoft-ын шаардлага бөгөөд зөвшөөрөлгүйгээр лиценз идэвхжихгүй.",
  ];

  await sendEmail({
    to,
    ...(cc ? { cc } : {}),
    sign: "person",
    replyTo: siteConfig.email,
    subject: `Microsoft лицензийг идэвхжүүлэхэд шаардлагатай мэдээлэл — ${q.company}`,
    html: `
      <div style="font-family:sans-serif;max-width:620px;color:#111;line-height:1.6">
        <p>Сайн байна уу${t.adminEmail ? "" : `, ${e(q.contactName)}`}.</p>
        <p>${e(q.company)}-ийн Microsoft лицензийг албан ёсны сувгаар (Microsoft Cloud Solution Provider) идэвхжүүлэхийн тулд дараах ${steps.length} алхам шаардлагатай:</p>
        <ol style="padding-left:20px">${steps.map((s) => `<li>${e(s)}</li>`).join("")}</ol>
        <p><strong>Tenant ID хаанаас олох вэ:</strong></p>
        <ul style="padding-left:20px;color:#333">${TENANT_ID_HOWTO.map((s) => `<li>${e(s)}</li>`).join("")}</ul>
        <p style="margin:24px 0">
          <a href="${link}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Мэдээлэл оруулах (3 минут)</a>
        </p>
        <p style="color:#555;font-size:13px">Нууц үг, нэвтрэх код бидэнд хэзээ ч бүү илгээ — шаардлагагүй. MCA-ийн бүрэн эх: <a href="${MCA_URL}">${MCA_URL}</a>. Асуулт байвал энэ имэйлд хариу бичих эсвэл ${e(siteConfig.phone)} дугаарт залгана уу.</p>
      </div>`,
  });

  const tenant = { ...t, setupSentAt: new Date().toISOString() };
  await db.softwareQuote.update({ where: { id: q.id }, data: { msTenant: tenant as unknown as Prisma.InputJsonValue } });
  await logActivity({
    action: "UPDATE",
    entity: "SoftwareQuote",
    entityId: q.id,
    summary: `${opts.by === "auto" ? "Автоматаар" : "Гараар"} Microsoft идэвхжүүлэх мэдээллийн хүсэлт илгээсэн (${to})`,
  });
  return { sent: true, to };
}

/** Sends the reseller invitation link we received to the customer's global admin. */
export async function sendMsInvite(quoteId: string): Promise<{ sent: boolean; reason?: string }> {
  const q = await db.softwareQuote.findUnique({ where: { id: quoteId } });
  if (!q) return { sent: false, reason: "not-found" };
  const t = readMsTenant(q);
  if (!t.inviteUrl) return { sent: false, reason: "no-invite" };
  const to = t.adminEmail || q.email;
  const cc = to.toLowerCase() !== q.email.toLowerCase() ? q.email : undefined;
  const e = escapeHtml;
  await sendEmail({
    to,
    ...(cc ? { cc } : {}),
    sign: "person",
    replyTo: siteConfig.email,
    subject: `Microsoft: Нүүл Дижиталыг борлуулагчаар баталгаажуулах урилга — ${q.company}`,
    html: `
      <div style="font-family:sans-serif;max-width:620px;color:#111;line-height:1.6">
        <p>Сайн байна уу.</p>
        <p>${e(q.company)}-ийн Microsoft лицензийг идэвхжүүлэхийн өмнө танай байгууллагын Global admin Нүүл Дижиталыг лицензийн борлуулагчаар (reseller) зөвшөөрөх шаардлагатай.</p>
        <ol style="padding-left:20px">
          <li>Global admin эрхтэй бүртгэлээрээ <a href="https://admin.microsoft.com">admin.microsoft.com</a>-д нэвтэрнэ.</li>
          <li>Тэр хөтөч дээрээ доорх урилгыг нээгээд зөвшөөрнө (Accept).</li>
          <li>Зөвшөөрсний дараа энэ имэйлд «зөвшөөрлөө» гэж хариу бичнэ үү — бид лицензийг идэвхжүүлнэ (ихэвчлэн 1 цагийн дотор).</li>
        </ol>
        <p style="margin:24px 0">
          <a href="${e(t.inviteUrl)}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Урилгыг нээх</a>
        </p>
        <p style="color:#555;font-size:13px">Урилга нь Microsoft-ын албан ёсны хуудсан дээр нээгдэж, лиценз худалдан авах харилцааг баталгаажуулна. Нууц үг, нэвтрэх кодоо хэнд ч бүү илгээ.</p>
      </div>`,
  });
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: q.id, summary: `Microsoft reseller урилгыг илгээсэн (${to})` });
  return { sent: true };
}
