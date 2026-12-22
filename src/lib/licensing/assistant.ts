import { LICENSE_GUIDES } from "@/data/license-guide";
import { OFFICIAL_ASSISTANT_RULES } from "@/data/official-licence";
import { MCD_ASSISTANT_RULES } from "@/data/mcd-guide";
import { licenseKnowledgeRules } from "@/data/license-knowledge";
import { faqKnowledgeFor } from "@/data/product-faq";
import { db } from "@/lib/db";
import { getSoftwareCatalogue } from "@/lib/content";
import { getLicenseOffers } from "@/lib/licensing/catalog";
import { formatMnt, termLabel } from "@/lib/licensing/price";
import { escapeHtml, row, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";

/**
 * What the AI assistant knows about licences, rebuilt from the live catalogue
 * so a price changed in the admin is the price the assistant quotes.
 * Kept compact: a model reads every token of it on every message.
 */
export async function licenseKnowledge(conversation = ""): Promise<string> {
  const [offers, { vendors }] = await Promise.all([
    getLicenseOffers().catch(() => []),
    getSoftwareCatalogue().catch(() => ({ vendors: [] as { slug: string; name: string }[] })),
  ]);

  // Product lines and the one question that picks the right edition, from
  // the MONT catalogue — so the assistant narrows "Microsoft 365" to an edition.
  const guideLines = LICENSE_GUIDES.slice(0, 40)
    .map((g) => `${g.name}: ${g.families.map((f) => `${f.name} [${f.editions.map((e) => e.name).join(", ")}]${f.question ? ` — асуух: ${f.question}` : ""}`).join("; ")}`)
    .join("\n");
  const faqBlock = faqKnowledgeFor(
    conversation,
    Object.fromEntries(vendors.map((v) => [v.slug, v.name]))
  );
  const vendorLine = vendors.map((v) => `${v.name} (/software/${v.slug})`).join(", ");
  const priced = offers.filter((o) => o.unitMnt != null).slice(0, 60);
  const priceLines = priced
    .map((o) => {
      const name = o.edition ? `${o.name} ${o.edition}` : o.name;
      const buy = `/software/${o.vendorSlug}?sku=${o.sku}`;
      return `- ${name} — ${formatMnt(o.unitMnt!)} / хэрэглэгч / ${termLabel(o.termMonths)}${o.instantBuy ? "" : " (үнийн саналаар)"} → ${buy}`;
    })
    .join("\n");

  return `
ПРОГРАММ ХАНГАМЖИЙН ЛИЦЕНЗ (албан ёсны дистрибьютороор, төгрөгөөр, нэхэмжлэх ба И-баримттай; Нүүл Дижитал НӨАТ төлөгч биш тул "НӨАТ" гэж бүү хэл; Nuul Digital нь Adobe Certified Reseller, мөн Microsoft AI Cloud Partner Program-ийн гишүүн; түншлэлийг «Adobe Certified Reseller» гэж бүтэн нэрээр нь хэл, «онцгой/албан ганц/хамгийн том түнш» гэж бүү хэл):
Үйлдвэрлэгчид: ${vendorLine || "Microsoft, Adobe, Autodesk, Kaspersky гэх мэт"}.
${priceLines ? `ШУУД ҮНЭ (эцсийн үнэ):\n${priceLines}\nБүх үнэ: /software/pricing` : "Одоогоор шууд үнэ тавигдаагүй — бүх лицензийг үнийн саналаар."}

ЛИЦЕНЗИЙН ДҮРЭМ:
- Үнэ асуувал дээрх жагсаалтаас яг тэр үнийг хэл; хэрэглэгчийн тоо хэлсэн бол нийт дүнг тооцоод хэл (нэгж үнэ × тоо).
- Захиалах холбоосыг тоогоор нь өг: жишээ нь /software/microsoft?sku=КОД&seats=10 — тэнд шууд QPay-ээр төлөх эсвэл албан үнийн санал (PDF) татах боломжтой.
- Жагсаалтад үнэгүй бүтээгдэхүүнд үнэ зохиож бүү хэл — /software/request хуудсаар үнийн санал авахыг санал болго.
- Хувилбар сонгоход тусал: хэдэн хэрэглэгч, ямар ажилд (оффис, дизайн, аюулгүй байдал) хэрэгтэйг асуу.
- Хэрэглэгч ерөнхий нэр хэлбэл (жишээ нь "Microsoft 365", "Adobe", "антивирус") доорх жагсаалтаас яг аль хувилбар болохыг тодруул — хувилбар, тоо, хугацаа, шинэ/сунгалт, байгууллагын төрөл (арилжааны/төрийн/боловсрол) мэдэгдэхгүйгээр үнийн санал гарахгүй.

${OFFICIAL_ASSISTANT_RULES}

${MCD_ASSISTANT_RULES}

${licenseKnowledgeRules()}
${faqBlock ? `\n${faqBlock}\n` : ""}
БҮТЭЭГДЭХҮҮНИЙ ЖАГСААЛТ (каталог):
${guideLines}
- Байгууллагын нэр, утас эсвэл имэйлээ үлдээвэл манай мэргэжилтэн холбогдоно гэж хэл.`;
}

const LICENSE_RE =
  /(лиценз|license|licence|microsoft|office|365|windows|adobe|photoshop|acrobat|autodesk|autocad|kaspersky|антивирус|eset|программ)/i;
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_RE = /(?:\+?976[\s-]?)?\d{8}/;

/**
 * A chat that talks licences and leaves a contact becomes a licence enquiry
 * in the admin — once per conversation — instead of a transcript nobody reads.
 */
export async function captureChatLicenseLead(
  sessionId: string,
  history: { role: string; content: string }[]
): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  const userText = history.filter((m) => m.role === "user").map((m) => m.content).join("\n");
  if (!LICENSE_RE.test(userText)) return;
  const email = userText.match(EMAIL_RE)?.[0];
  const phone = userText.match(PHONE_RE)?.[0];
  if (!email && !phone) return;

  const marker = `chat:${sessionId}`;
  const exists = await db.softwareQuote.findFirst({ where: { source: "chat", message: { startsWith: marker } }, select: { id: true } });
  if (exists) return;

  const summary = userText.slice(-1500);
  const quote = await db.softwareQuote.create({
    data: {
      company: "AI чатаас",
      contactName: "AI чатын зочин",
      email: email ?? "",
      phone: phone ?? "",
      products: summary.split("\n").find((l) => LICENSE_RE.test(l))?.slice(0, 300) ?? "Лиценз",
      message: `${marker}\n${summary}`,
      source: "chat",
    },
  });

  await sendEmail({
    subject: "AI чатаас лицензийн сонирхол ирлээ",
    adminPath: `/admin/software-quotes/${quote.id}`,
    replyTo: email,
    html: `
      <h2 style="font-family:sans-serif">AI чат → лицензийн лид</h2>
      <table style="font-family:sans-serif;border-collapse:collapse">
        ${row("Имэйл", email)}
        ${row("Утас", phone)}
      </table>
      <pre style="font-family:sans-serif;white-space:pre-wrap;background:#f4f4f5;padding:12px;border-radius:8px">${escapeHtml(summary)}</pre>
      <p style="font-family:sans-serif"><a href="${siteConfig.url}/admin/software-quotes/${quote.id}">Админ дээр нээх</a> · <a href="${siteConfig.url}/admin/chats/${sessionId}">Чат харах</a></p>`,
  });
}
