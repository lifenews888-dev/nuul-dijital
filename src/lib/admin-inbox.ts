import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { DOMAIN_ORDER_STATUS_LABELS } from "@/lib/domains/order-status";
import { SERVICE_TYPE_LABELS } from "@/lib/services/order-status";

/**
 * One feed of everything that arrived from outside — forms, orders, licence
 * requests and their replies, support tickets, chats. Read from the existing
 * tables (no separate notification table), newest first.
 */
export type InboxKind =
  | "contact"
  | "lead"
  | "brief"
  | "meeting"
  | "licence"
  | "licenceReply"
  | "order"
  | "domain"
  | "support"
  | "chat"
  | "job"
  | "subscriber";

export type InboxItem = {
  key: string;
  kind: InboxKind;
  label: string;
  title: string;
  detail?: string;
  at: string; // ISO
  href: string;
  /** Needs someone today: shown in red in the bell. */
  urgent?: boolean;
};

export const INBOX_KIND_LABELS: Record<InboxKind, string> = {
  contact: "Холбоо барих",
  lead: "Үнийн санал хүсэлт",
  brief: "Төслийн бриф",
  meeting: "Уулзалт",
  licence: "Лицензийн хүсэлт",
  licenceReply: "Лицензийн хүсэлтийн хариу",
  order: "Үйлчилгээ / лицензийн захиалга",
  domain: "Домэйн захиалга",
  support: "Дэмжлэгийн хүсэлт",
  chat: "AI чат",
  job: "Ажлын анкет",
  subscriber: "Имэйл бүртгэл",
};

async function safe<T>(fn: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fn();
  } catch (err) {
    console.error("[inbox]", err);
    return [];
  }
}

const cut = (s: string | null | undefined, n = 90) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};

type ThreadMsg = { from?: string; to?: string; text?: string; at?: string; kind?: string };

const ORDER_STATUS_MN: Record<string, string> = DOMAIN_ORDER_STATUS_LABELS;

export async function getInboxItems({ limit = 30, days = 30 }: { limit?: number; days?: number } = {}): Promise<InboxItem[]> {
  if (!process.env.DATABASE_URL) return [];
  const since = new Date(Date.now() - days * 86_400_000);
  const take = Math.min(limit, 50);
  const recent = { createdAt: { gte: since } };
  const newest = { createdAt: "desc" as const };

  const [contacts, leads, briefs, meetings, quotes, threads, services, domains, tickets, chats, jobs, subs, briefAnswers] = await Promise.all([
    safe(() => db.contactMessage.findMany({ where: recent, orderBy: newest, take, select: { id: true, name: true, company: true, message: true, createdAt: true } })),
    safe(() => db.lead.findMany({ where: recent, orderBy: newest, take, select: { id: true, name: true, company: true, services: true, createdAt: true } })),
    safe(() => db.projectBrief.findMany({ where: recent, orderBy: newest, take, select: { id: true, name: true, company: true, createdAt: true } })),
    safe(() => db.meeting.findMany({ where: recent, orderBy: newest, take, select: { id: true, name: true, company: true, createdAt: true } })),
    safe(() => db.softwareQuote.findMany({ where: recent, orderBy: newest, take, select: { id: true, company: true, products: true, seats: true, source: true, createdAt: true } })),
    // Replies inside a licence request (MONT, the buyer) live in its thread.
    safe(() =>
      db.softwareQuote.findMany({
        where: { OR: [{ rfqSentAt: { gte: since } }, { clarifySentAt: { gte: since } }, { distributorRepliedAt: { gte: since } }] },
        orderBy: newest,
        take: 40,
        select: { id: true, company: true, rfqThread: true, distributorRepliedAt: true, totalMnt: true },
      })
    ),
    safe(() => db.serviceOrder.findMany({ where: recent, orderBy: newest, take, select: { id: true, orderNumber: true, serviceType: true, customerName: true, company: true, status: true, createdAt: true } })),
    safe(() => db.domainOrder.findMany({ where: recent, orderBy: newest, take, select: { id: true, orderNumber: true, domainName: true, customerName: true, status: true, createdAt: true } })),
    safe(() =>
      db.supportTicketMessage.findMany({
        where: { authorKind: "CUSTOMER", isInternal: false, createdAt: { gte: since } },
        orderBy: newest,
        take,
        select: {
          id: true,
          body: true,
          createdAt: true,
          ticket: { select: { id: true, number: true, subject: true, priority: true, createdAt: true, organization: { select: { name: true } } } },
        },
      })
    ),
    safe(() =>
      db.chatSession.findMany({
        where: { updatedAt: { gte: since }, OR: [{ email: { not: null } }, { phone: { not: null } }] },
        orderBy: { updatedAt: "desc" },
        take,
        select: { id: true, email: true, phone: true, messageCount: true, updatedAt: true },
      })
    ),
    safe(() => db.jobApplication.findMany({ where: recent, orderBy: newest, take, select: { id: true, jobId: true, name: true, createdAt: true } })),
    safe(() => db.subscriber.findMany({ where: recent, orderBy: newest, take: 10, select: { id: true, email: true, createdAt: true } })),
    safe(async () =>
      (await db.projectBrief.findMany({
        where: { clarifyAnsweredAt: { gte: since } } as unknown as Prisma.ProjectBriefWhereInput,
        take: 20,
      })) as unknown as { id: string; name: string; company: string | null; clarifyAnsweredAt: Date }[]
    ),
  ]);

  const items: InboxItem[] = [];
  const push = (i: Omit<InboxItem, "label"> & { label?: string }) =>
    items.push({ ...i, label: i.label ?? INBOX_KIND_LABELS[i.kind] });

  for (const c of contacts)
    push({ key: `contact:${c.id}`, kind: "contact", title: c.company ? `${c.name} · ${c.company}` : c.name, detail: cut(c.message), at: c.createdAt.toISOString(), href: "/admin/contacts" });
  for (const l of leads)
    push({ key: `lead:${l.id}`, kind: "lead", title: l.company ? `${l.name} · ${l.company}` : l.name, detail: cut(l.services.join(", ")), at: l.createdAt.toISOString(), href: "/admin/leads" });
  for (const b of briefs)
    push({ key: `brief:${b.id}`, kind: "brief", title: b.company ? `${b.name} · ${b.company}` : b.name, at: b.createdAt.toISOString(), href: `/admin/briefs/${b.id}` });
  for (const b of briefAnswers)
    push({
      key: `brief-answer:${b.id}:${b.clarifyAnsweredAt.getTime()}`,
      kind: "brief",
      label: "Төслийн тодруулгад хариулсан",
      title: b.company ? `${b.name} · ${b.company}` : b.name,
      at: b.clarifyAnsweredAt.toISOString(),
      href: `/admin/briefs/${b.id}`,
      urgent: true,
    });
  for (const m of meetings)
    push({ key: `meeting:${m.id}`, kind: "meeting", title: m.company ? `${m.name} · ${m.company}` : m.name, at: m.createdAt.toISOString(), href: "/admin/meetings" });
  for (const q of quotes)
    push({
      key: `licence:${q.id}`,
      kind: "licence",
      label: q.source === "chat" ? "Лицензийн хүсэлт (AI чат)" : undefined,
      title: q.company,
      detail: cut(`${q.products}${q.seats ? ` · ${q.seats} хэрэглэгч` : ""}`),
      at: q.createdAt.toISOString(),
      href: `/admin/software-quotes/${q.id}`,
    });
  for (const q of threads) {
    const thread = Array.isArray(q.rfqThread) ? (q.rfqThread as ThreadMsg[]) : [];
    // Older price notes were saved as plain "Үнийн тайлбар: …" messages.
    const isPrice = (m: ThreadMsg) =>
      m?.kind === "price" || (m?.from === "distributor" && !m.to && (m.text ?? "").startsWith("Үнийн тайлбар:"));
    const hasPriceEntries = thread.some((m) => m?.kind === "price");
    thread.forEach((m, i) => {
      if (!m?.at || m.from === "nuul") return;
      if (new Date(m.at) < since) return;
      const price = isPrice(m);
      push({
        key: `thread:${q.id}:${i}`,
        kind: "licenceReply",
        label: price ? "MONT үнэ оруулсан" : m.from === "distributor" ? "MONT хариулсан" : "Харилцагч хариулсан",
        urgent: price && !q.totalMnt,
        title: q.company,
        detail: cut(m.text),
        at: new Date(m.at).toISOString(),
        href: `/admin/software-quotes/${q.id}`,
      });
    });
    // Older requests have no price entry in the thread — use the timestamp.
    if (!hasPriceEntries && q.distributorRepliedAt && q.distributorRepliedAt >= since)
      push({
        key: `price:${q.id}:${q.distributorRepliedAt.getTime()}`,
        kind: "licenceReply",
        label: "MONT үнэ ирүүлсэн",
        title: q.company,
        detail: q.totalMnt ? "Үнийн санал гарсан" : "Шалгаад харилцагч руу илгээнэ үү",
        at: q.distributorRepliedAt.toISOString(),
        href: `/admin/software-quotes/${q.id}`,
        urgent: !q.totalMnt,
      });
  }
  for (const o of services)
    push({
      key: `order:${o.id}`,
      kind: "order",
      title: `${o.orderNumber} · ${o.company || o.customerName}`,
      detail: `${SERVICE_TYPE_LABELS[o.serviceType] ?? o.serviceType} — ${ORDER_STATUS_MN[o.status] ?? o.status}`,
      at: o.createdAt.toISOString(),
      href: `/admin/services/orders/${o.id}`,
      urgent: o.status === "PAID",
    });
  for (const o of domains)
    push({
      key: `domain:${o.id}`,
      kind: "domain",
      title: `${o.domainName} · ${o.customerName}`,
      detail: `${o.orderNumber} — ${ORDER_STATUS_MN[o.status] ?? o.status}`,
      at: o.createdAt.toISOString(),
      href: `/admin/domains/orders/${o.id}`,
      urgent: o.status === "PAID",
    });
  for (const m of tickets) {
    const opening = Math.abs(m.createdAt.getTime() - m.ticket.createdAt.getTime()) < 10_000;
    push({
      key: `support:${m.id}`,
      kind: "support",
      label: opening ? "Шинэ дэмжлэгийн хүсэлт" : "Тикетэд хариулсан",
      title: `${m.ticket.number} · ${m.ticket.organization.name}`,
      detail: cut(`${m.ticket.subject} — ${m.body}`),
      at: m.createdAt.toISOString(),
      href: `/admin/support/${m.ticket.id}`,
      urgent: m.ticket.priority === "URGENT" || m.ticket.priority === "HIGH",
    });
  }
  for (const c of chats)
    push({
      key: `chat:${c.id}:${c.messageCount}`,
      kind: "chat",
      label: "AI чат — холбоо барих үлдээсэн",
      title: [c.email, c.phone].filter(Boolean).join(" · "),
      detail: `${c.messageCount} зурвас`,
      at: c.updatedAt.toISOString(),
      href: `/admin/chats/${c.id}`,
    });
  for (const j of jobs)
    push({ key: `job:${j.id}`, kind: "job", title: j.name, at: j.createdAt.toISOString(), href: `/admin/careers/${j.jobId}` });
  for (const s of subs)
    push({ key: `subscriber:${s.id}`, kind: "subscriber", title: s.email, at: s.createdAt.toISOString(), href: "/admin" });

  items.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  return items.slice(0, limit);
}
