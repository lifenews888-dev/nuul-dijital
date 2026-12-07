import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { getInboxItems } from "@/lib/admin-inbox";
import { loadQuoteViews, quoteViewLabel } from "@/lib/licensing/quote-views";

/** SiteSetting key: "off" stops the 09:00 summary; anything else (or unset) = on. */
export const DIGEST_KEY = "adminDigest";

export async function digestEnabled(): Promise<boolean> {
  if (!process.env.DATABASE_URL) return false;
  const row = await db.siteSetting.findUnique({ where: { key: DIGEST_KEY } }).catch(() => null);
  return row?.value !== "off";
}

type Row = { label: string; title: string; detail?: string; href: string; since?: Date };
type Section = { title: string; hint: string; rows: Row[] };

async function safe<T>(fn: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fn();
  } catch (err) {
    console.error("[digest]", err);
    return [];
  }
}

function age(d?: Date): string {
  if (!d) return "";
  const min = Math.floor((Date.now() - d.getTime()) / 60_000);
  if (min < 60) return min < 2 ? "дөнгөж сая" : `${min} мин`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} цаг`;
  return `${Math.floor(h / 24)} хоног`;
}

/** Everything that is waiting on us right now, grouped by what to do about it. */
export async function buildDigest(): Promise<{ sections: Section[]; arrived: number; waiting: number }> {
  const dayAgo = new Date(Date.now() - 86_400_000);
  const [newQuotes, priced, silent, clarify, contacts, leads, briefs, meetings, toFulfil, tickets, arrived] = await Promise.all([
    safe(() => db.softwareQuote.findMany({ where: { status: "NEW", rfqSentAt: null, OR: [{ stage: null }, { stage: "NEW" }] }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true, company: true, products: true, createdAt: true } })),
    safe(() =>
      db.softwareQuote.findMany({
        where: { distributorRepliedAt: { not: null }, totalMnt: null, status: { not: "LOST" } },
        orderBy: { distributorRepliedAt: "asc" },
        take: 20,
        select: { id: true, company: true, distributorRepliedAt: true },
      })
    ),
    safe(() =>
      db.softwareQuote.findMany({
        where: { stage: "RFQ_SENT", distributorRepliedAt: null, rfqSentAt: { lt: dayAgo }, status: { not: "LOST" } },
        orderBy: { rfqSentAt: "asc" },
        take: 20,
        select: { id: true, company: true, rfqSentAt: true },
      })
    ),
    safe(() =>
      db.softwareQuote.findMany({
        where: { stage: "CLARIFY", status: { not: "LOST" } },
        orderBy: { clarifySentAt: "asc" },
        take: 20,
        select: { id: true, company: true, clarifySentAt: true },
      })
    ),
    safe(() => db.contactMessage.findMany({ where: { read: false }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true, name: true, company: true, createdAt: true } })),
    safe(() => db.lead.findMany({ where: { status: "NEW" }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true, name: true, company: true, createdAt: true } })),
    safe(() => db.projectBrief.findMany({ where: { status: "NEW" }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true, name: true, company: true, createdAt: true } })),
    safe(() => db.meeting.findMany({ where: { status: "REQUESTED" }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true, name: true, company: true, createdAt: true } })),
    safe(async () => {
      const [s, d] = await Promise.all([
        db.serviceOrder.findMany({ where: { status: { in: ["PAID", "FULFILLING"] } }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true, orderNumber: true, customerName: true, company: true, createdAt: true } }),
        db.domainOrder.findMany({ where: { status: { in: ["PAID", "FULFILLING"] } }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true, orderNumber: true, domainName: true, createdAt: true } }),
      ]);
      return [
        ...s.map((o) => ({ label: "Үйлчилгээ / лиценз", title: `${o.orderNumber} · ${o.company || o.customerName}`, href: `/admin/services/orders/${o.id}`, since: o.createdAt })),
        ...d.map((o) => ({ label: "Домэйн", title: `${o.domainName} · ${o.orderNumber}`, href: `/admin/domains/orders/${o.id}`, since: o.createdAt })),
      ];
    }),
    safe(() =>
      db.supportTicket.findMany({
        where: { status: { in: ["NEW", "ASSIGNED", "INVESTIGATING"] } },
        orderBy: { createdAt: "asc" },
        take: 20,
        select: { id: true, number: true, subject: true, status: true, slaDueAt: true, firstResponseAt: true, createdAt: true, organization: { select: { name: true } } },
      })
    ),
    getInboxItems({ limit: 50, days: 1 }).catch(() => []),
  ]);
  // Quotations out with the buyer: did they open them?
  const quotedOut = await safe(() =>
    db.softwareQuote.findMany({
      where: { stage: "QUOTED", accessToken: { not: null }, validUntil: { gt: new Date() }, status: { notIn: ["WON", "LOST"] } },
      orderBy: { validUntil: "asc" },
      take: 20,
      select: { id: true, company: true, quoteNumber: true },
    })
  );
  const quoteViews = await loadQuoteViews(quotedOut.map((q) => q.id));
  type B = { id: string; name: string; company: string | null; clarifySentAt: Date | null; clarifyAnsweredAt: Date | null; quoteSentAt: Date | null; status: string };
  const briefClarify = (await safe(() =>
    db.projectBrief.findMany({
      where: { clarifySentAt: { not: null }, status: { notIn: ["WON", "LOST"] } } as unknown as Prisma.ProjectBriefWhereInput,
      take: 30,
    })
  )) as unknown as B[];
  const briefAnswered = briefClarify.filter((b) => b.clarifyAnsweredAt && !b.quoteSentAt);
  const briefWaiting = briefClarify.filter((b) => !b.clarifyAnsweredAt);

  const who = (name: string, company?: string | null) => (company ? `${name} · ${company}` : name);
  const now = Date.now();
  const sections: Section[] = [
    {
      title: "Лицензийн хүсэлт — бидний алхам",
      hint: "Үнэ ирсэн бол шалгаад илгээх, шинэ бол MONT руу асуух.",
      rows: [
        ...priced.map((q) => ({ label: "MONT үнэ ирүүлсэн — илгээгээгүй", title: q.company, href: `/admin/software-quotes/${q.id}`, since: q.distributorRepliedAt ?? undefined })),
        ...newQuotes.map((q) => ({ label: "Шинэ хүсэлт", title: q.company, detail: q.products.slice(0, 80), href: `/admin/software-quotes/${q.id}`, since: q.createdAt })),
      ],
    },
    {
      title: "Лицензийн хүсэлт — бусдаас хүлээж буй",
      hint: "24 цагаас удсан бол утсаар сануулах нь хурдан.",
      rows: [
        ...silent.map((q) => ({ label: "MONT хариугүй", title: q.company, href: `/admin/software-quotes/${q.id}`, since: q.rfqSentAt ?? undefined })),
        ...clarify.map((q) => ({ label: "Харилцагчаас тодруулж буй", title: q.company, href: `/admin/software-quotes/${q.id}`, since: q.clarifySentAt ?? undefined })),
      ],
    },
    {
      title: "Үнийн санал илгээсэн — хариу хүлээж буй",
      hint: "Нээсэн ч хариугүй бол утсаар залгах цаг; нээгээгүй бол имэйл нь хүрсэн эсэхийг шалгах.",
      rows: quotedOut.map((q) => {
        const v = quoteViews.get(q.id);
        return {
          label: v ? "Нээсэн, хариугүй" : "Нээгээгүй",
          title: q.company,
          detail: `${q.quoteNumber ?? ""} · ${quoteViewLabel(v)}`,
          href: `/admin/software-quotes/${q.id}`,
          since: v?.last ?? undefined,
        };
      }),
    },
    {
      title: "Төслийн хүсэлт — тодруулга",
      hint: "Хариулсан бол шийдлийн санал, үнэлгээ бэлтгэх; хариугүй бол утсаар холбогдох.",
      rows: [
        ...briefAnswered.map((b) => ({ label: "Хариулсан — санал бэлтгэх", title: who(b.name, b.company), href: `/admin/briefs/${b.id}`, since: b.clarifyAnsweredAt ?? undefined })),
        ...briefWaiting.map((b) => ({ label: "Тодруулгын хариу хүлээж буй", title: who(b.name, b.company), href: `/admin/briefs/${b.id}`, since: b.clarifySentAt ?? undefined })),
      ],
    },
    {
      title: "Төлбөр орсон — тохируулах",
      hint: "Харилцагч төлсөн, үйлчилгээг идэвхжүүлэх.",
      rows: toFulfil,
    },
    {
      title: "Дэмжлэгийн хүсэлт",
      hint: "SLA хэтэрсэн нь эхэндээ.",
      rows: tickets
        .map((t) => ({
          label: t.slaDueAt && !t.firstResponseAt && t.slaDueAt.getTime() < now ? "🔴 SLA хэтэрсэн" : t.status === "NEW" ? "Шинэ" : "Хийгдэж буй",
          title: `${t.number} · ${t.organization.name}`,
          detail: t.subject,
          href: `/admin/support/${t.id}`,
          since: t.createdAt,
        }))
        .sort((a, b) => (a.label.startsWith("🔴") === b.label.startsWith("🔴") ? 0 : a.label.startsWith("🔴") ? -1 : 1)),
    },
    {
      title: "Хариу хүлээж буй харилцагчид",
      hint: "Маягтаар бичсэн хүмүүс.",
      rows: [
        ...contacts.map((c) => ({ label: "Холбоо барих", title: who(c.name, c.company), href: "/admin/contacts", since: c.createdAt })),
        ...leads.map((c) => ({ label: "Үнийн санал хүсэлт", title: who(c.name, c.company), href: "/admin/leads", since: c.createdAt })),
        ...briefs.map((c) => ({ label: "Төслийн бриф", title: who(c.name, c.company), href: `/admin/briefs/${c.id}`, since: c.createdAt })),
        ...meetings.map((c) => ({ label: "Уулзалт", title: who(c.name, c.company), href: "/admin/meetings", since: c.createdAt })),
      ],
    },
  ].filter((s) => s.rows.length > 0);

  const waiting = sections.reduce((n, s) => n + s.rows.length, 0);
  return { sections, arrived: arrived.length, waiting };
}

function render({ sections, arrived, waiting }: Awaited<ReturnType<typeof buildDigest>>): string {
  const base = siteConfig.url;
  const body = sections
    .map(
      (s) => `
      <h3 style="margin:24px 0 4px;font-size:16px">${escapeHtml(s.title)} <span style="color:#2563eb">(${s.rows.length})</span></h3>
      <div style="color:#666;font-size:13px;margin-bottom:8px">${escapeHtml(s.hint)}</div>
      <table style="border-collapse:collapse;width:100%;font-size:14px">
        ${s.rows
          .map(
            (r) => `<tr>
              <td style="padding:6px 8px;border-top:1px solid #eee;color:#666;white-space:nowrap;vertical-align:top">${escapeHtml(r.label)}</td>
              <td style="padding:6px 8px;border-top:1px solid #eee"><a href="${base}${r.href}" style="color:#111;font-weight:600;text-decoration:none">${escapeHtml(r.title)}</a>${
                r.detail ? `<div style="color:#666;font-size:12px">${escapeHtml(r.detail)}</div>` : ""
              }</td>
              <td style="padding:6px 8px;border-top:1px solid #eee;color:#999;white-space:nowrap;text-align:right;vertical-align:top">${age(r.since)}</td>
            </tr>`
          )
          .join("")}
      </table>`
    )
    .join("");
  return `<div style="font-family:sans-serif;max-width:640px;color:#111">
    <h2 style="margin:0 0 4px">Өглөөний мэнд! Өнөөдөр хүлээгдэж буй: ${waiting}</h2>
    <div style="color:#666">Сүүлийн 24 цагт ${arrived} зүйл ирсэн.</div>
    ${body || `<p>Хүлээгдэж буй зүйл алга. 👍</p>`}
  </div>`;
}

/** Send the summary to the admin inboxes. Skips quietly when nothing waits and nothing arrived. */
export async function sendDigest({ force = false } = {}): Promise<{ sent: boolean; waiting: number; arrived: number; reason?: string }> {
  if (!force && !(await digestEnabled())) return { sent: false, waiting: 0, arrived: 0, reason: "off" };
  const d = await buildDigest();
  if (!force && d.waiting === 0 && d.arrived === 0) return { sent: false, ...countOnly(d), reason: "nothing" };
  const res = await sendEmail({
    subject: `☀️ Өглөөний тойм — ${d.waiting} хүлээгдэж буй${d.arrived ? `, ${d.arrived} шинэ` : ""}`,
    adminPath: "/admin/inbox",
    html: render(d),
  });
  return { sent: "sent" in res ? Boolean(res.sent) : false, ...countOnly(d) };
}

function countOnly(d: { waiting: number; arrived: number }) {
  return { waiting: d.waiting, arrived: d.arrived };
}
