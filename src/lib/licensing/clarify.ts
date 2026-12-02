import { createHmac, timingSafeEqual } from "node:crypto";
import type { SoftwareQuote } from "@prisma/client";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { assessRequest } from "@/data/license-guide";

/**
 * Holding back vague requests.
 *
 * The distributor can only price an exact line: product, edition, licence
 * model, quantity (and for renewals, the licence being renewed). When a
 * request is missing any of that, it does not go to the distributor. The
 * buyer gets the exact questions and a link to a page where they pick the
 * missing pieces; once complete, the request is sent on automatically.
 */

function secret(): string {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "nuul-clarify";
}

/** Signed link token — no extra column, cannot be guessed from the id. */
export function signedToken(kind: "clarify" | "distributor" | "brief" | "mssetup", id: string): string {
  const sig = createHmac("sha256", secret()).update(`${kind}:${id}`).digest("base64url").slice(0, 22);
  // "-" not ".": the middleware skips any path with a dot (it treats it as a
  // file), so a dotted token never reached the localized page. cuids have no "-".
  return `${id}-${sig}`;
}

export function idFromSignedToken(kind: "clarify" | "distributor" | "brief" | "mssetup", token: string): string | null {
  const cut = token.search(/[-.]/);
  if (cut < 1) return null;
  const id = token.slice(0, cut);
  const sig = token.slice(cut + 1);
  const expected = signedToken(kind, id).slice(id.length + 1);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

export const clarifyToken = (id: string) => signedToken("clarify", id);
export const idFromClarifyToken = (token: string) => idFromSignedToken("clarify", token);
export const distributorToken = (id: string) => signedToken("distributor", id);
export const idFromDistributorToken = (token: string) => idFromSignedToken("distributor", token);
export const distributorUrl = (id: string) => `${siteConfig.url}/distributor/rfq/${distributorToken(id)}`;

export function clarifyUrl(id: string): string {
  return `${siteConfig.url}/software/clarify/${clarifyToken(id)}`;
}

export function assessQuote(q: SoftwareQuote) {
  return assessRequest(q);
}

/** Emails the buyer the exact questions and marks the request CLARIFY. */
export async function sendClarificationRequest(
  quoteId: string,
  opts: { by?: "auto" | "admin" } = {}
): Promise<{ sent: boolean; questions: string[] }> {
  const q = await db.softwareQuote.findUnique({ where: { id: quoteId } });
  if (!q) return { sent: false, questions: [] };
  const { questions } = assessRequest(q);
  if (!questions.length) return { sent: false, questions };
  const e = escapeHtml;
  const link = clarifyUrl(q.id);

  await sendEmail({
    to: q.email,
    sign: "person",
    replyTo: siteConfig.email,
    subject: `Үнийн санал гаргахад ${questions.length} зүйл тодруулах хэрэгтэй — ${siteConfig.name}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;color:#111">
        <p>Сайн байна уу, ${e(q.contactName)}.</p>
        <p>${e(q.company)}-ийн лицензийн хүсэлтийг хүлээн авлаа. Дистрибьютороос яг тохирох үнийг авахын тулд дараах мэдээлэл дутуу байна:</p>
        <ol style="padding-left:20px;line-height:1.6">
          ${questions.map((x) => `<li>${e(x)}</li>`).join("")}
        </ol>
        <p style="margin:24px 0">
          <a href="${link}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Сонгоод илгээх (2 минут)</a>
        </p>
        <p style="color:#666;font-size:13px">Эсвэл энэ имэйлд хариу бичих, ${siteConfig.phone} дугаарт залгаж болно. Хариу ирмэгц үнийн саналыг бэлтгэнэ.</p>
      </div>`,
  });

  await db.softwareQuote.update({
    where: { id: q.id },
    data: { stage: "CLARIFY", clarifySentAt: new Date() },
  });
  await logActivity({
    action: "UPDATE",
    entity: "SoftwareQuote",
    entityId: q.id,
    summary: `${opts.by === "admin" ? "Гараар" : "Автоматаар"} харилцагчаас ${questions.length} зүйл тодруулахаар асуусан`,
  });
  return { sent: true, questions };
}
