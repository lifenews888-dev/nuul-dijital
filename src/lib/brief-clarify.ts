import type { Prisma, ProjectBrief } from "@prisma/client";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { idFromSignedToken, signedToken } from "@/lib/licensing/clarify";
import {
  answerText,
  questionById,
  questionsFor,
  readClarify,
  type Answer,
  type BriefQuestion,
  type ClarifyData,
} from "@/data/brief-questions";

/**
 * Clarifying questions for project briefs.
 *
 * A brief arrives → we pick the questions this project still needs (see
 * src/data/brief-questions.ts) → the client gets them on letterhead with a link
 * to a page where they answer → answers are stored as structured data on the
 * brief and flow into the admin view, the development prompt and the
 * per-question statistics.
 */

/** The three clarify columns (typed here so code compiles with an older generated client). */
export type BriefWithClarify = ProjectBrief & {
  clarify?: Prisma.JsonValue | null;
  clarifySentAt?: Date | null;
  clarifyAnsweredAt?: Date | null;
};

export const BRIEF_AUTO_CLARIFY_KEY = "briefAutoClarify";

export const briefClarifyToken = (id: string) => signedToken("brief", id);
export const idFromBriefClarifyToken = (token: string) => idFromSignedToken("brief", token);
export const briefClarifyUrl = (id: string) => `${siteConfig.url}/brief/clarify/${briefClarifyToken(id)}`;

export async function briefAutoClarifyOn(): Promise<boolean> {
  const row = await db.siteSetting.findUnique({ where: { key: BRIEF_AUTO_CLARIFY_KEY } }).catch(() => null);
  return row?.value !== "off";
}

export function clarifyOf(b: BriefWithClarify): ClarifyData | null {
  return readClarify(b.clarify ?? null);
}

async function save(id: string, data: Record<string, unknown>) {
  await db.projectBrief.update({ where: { id }, data: data as unknown as Prisma.ProjectBriefUpdateInput });
}

const TOPIC_ORDER = ["Зорилго", "Хэрэглэгч", "Систем", "Одоогийн байдал", "Онлайн худалдаа", "Цаг захиалга", "Гар утасны апп", "AI чатбот", "Бүртгэл, нэвтрэлт", "Холболт", "Агуулга", "Дизайн", "Дэд бүтэц", "Ашиглалт", "Төсөв"];

/** The clarification email body (letterhead and signature are added by sendEmail). */
export function clarificationEmailBody(first: string, qs: BriefQuestion[], round: number, link: string, minutes: number): string {
  const e = escapeHtml;
  const groups = TOPIC_ORDER.map((t) => ({ t, list: qs.filter((q) => q.topic === t) })).filter((g) => g.list.length);
  return `
      <p>Сайн байна уу, ${e(first)}.</p>
      <p>${round === 1 ? "Таны төслийн хүсэлтийг хүлээн авлаа. Баярлалаа." : "Өмнөх хариултад тань баярлалаа."} Танай бизнест хамгийн оновчтой шийдэл, бодит хугацаа, үнэлгээ гаргахын тулд дараах асуултуудад хариулна уу. Ойролцоогоор ${minutes} минут шаардагдана.</p>
      ${groups
        .map((g, gi) => {
          // One running number across the topic groups.
          const start = groups.slice(0, gi).reduce((n, x) => n + x.list.length, 0) + 1;
          return `<p style="margin:14px 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b7280">${e(g.t)}</p>
          <ol start="${start}" style="margin:0;padding-left:22px">${g.list.map((q) => `<li style="margin:3px 0">${e(q.text)}</li>`).join("")}</ol>`;
        })
        .join("")}
      <p style="margin:22px 0"><a href="${link}" style="display:inline-block;background:#2563EB;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:600">Асуултад хариулах</a></p>
      <p style="font-size:13px;color:#4b5563">Асуулт бүрийн дор яагаад асууж байгаа, манай зөвлөмжийг бичсэн. Мэдэхгүй асуултаа «зөвлөгөө хэрэгтэй» гэж тэмдэглэж болно — уулзалтаар хамт шийднэ. Хариултыг тань хүлээн авмагц бид шийдлийн санал, үнэлгээг бэлтгэнэ.</p>`;
}

/**
 * Pick the next round of questions and email them. Without questions left, a
 * plain acknowledgement goes out instead (when `ackIfNone`).
 */
export async function sendBriefClarification(
  briefId: string,
  opts: { by: "auto" | "admin"; ackIfNone?: boolean } = { by: "auto" }
): Promise<{ sent: boolean; count: number }> {
  const b = (await db.projectBrief.findUnique({ where: { id: briefId } })) as BriefWithClarify | null;
  if (!b) return { sent: false, count: 0 };
  const prev = clarifyOf(b);
  const qs = questionsFor(b, prev?.answers ?? {});
  const first = b.name.split(/\s+/)[0] || b.name;
  const e = escapeHtml;

  if (!qs.length) {
    if (opts.ackIfNone) {
      await sendEmail({
        to: b.email,
        sign: "person",
        replyTo: siteConfig.email,
        subject: `Таны төслийн хүсэлтийг хүлээн авлаа — ${siteConfig.name}`,
        html: `<p>Сайн байна уу, ${e(first)}.</p>
          <p>Таны төслийн хүсэлтийг хүлээн авлаа. Мэдээлэл тань хангалттай дэлгэрэнгүй байгаа тул бид шийдлийн санал, урьдчилсан үнэлгээг бэлтгэж, ажлын 1–2 өдөрт холбогдоно.</p>`,
      });
    }
    return { sent: false, count: 0 };
  }

  const round = (prev?.round ?? 0) + 1;
  const now = new Date().toISOString();
  const data: ClarifyData = {
    round,
    questions: qs.map((q) => ({ id: q.id, text: q.text, topic: q.topic })),
    answers: prev?.answers ?? {},
    sentAt: now,
    answeredAt: prev?.answeredAt,
  };
  await save(briefId, { clarify: data as unknown as Prisma.InputJsonValue, clarifySentAt: new Date(now) });

  const link = briefClarifyUrl(briefId);
  const minutes = Math.max(3, Math.round(qs.length * 0.7));

  await sendEmail({
    to: b.email,
    sign: "person",
    replyTo: siteConfig.email,
    subject: round === 1
      ? `Таны төслийн хүсэлт — шийдлийг тодорхойлох ${qs.length} асуулт`
      : `Төслийн нэмэлт тодруулга (${qs.length} асуулт) — ${siteConfig.name}`,
    html: clarificationEmailBody(first, qs, round, link, minutes),
  });

  await logActivity({
    action: "UPDATE",
    entity: "ProjectBrief",
    entityId: briefId,
    summary: `${opts.by === "auto" ? "Автоматаар" : "Гараар"} тодруулга илгээсэн (${qs.length} асуулт, ${round}-р шат) → ${b.email}`,
  });
  return { sent: true, count: qs.length };
}

/** Store the client's answers; tell the team. */
export async function saveBriefAnswers(briefId: string, input: Record<string, Omit<Answer, "at">>): Promise<number> {
  const b = (await db.projectBrief.findUnique({ where: { id: briefId } })) as BriefWithClarify | null;
  if (!b) throw new Error("NOT_FOUND");
  const prev = clarifyOf(b) ?? { round: 1, questions: [], answers: {} };
  const asked = new Set(prev.questions.map((q) => q.id));
  const now = new Date().toISOString();
  const fresh: Record<string, Answer> = {};
  for (const [id, a] of Object.entries(input)) {
    if (!asked.has(id) || !questionById(id)) continue;
    const value = Array.isArray(a.value) ? a.value.map((v) => String(v).slice(0, 200)).slice(0, 12) : String(a.value ?? "").slice(0, 3000);
    const empty = Array.isArray(value) ? value.length === 0 : !value.trim();
    if (empty && !a.unsure && !a.other?.trim()) continue;
    fresh[id] = { value, other: a.other?.slice(0, 500) || undefined, unsure: Boolean(a.unsure) || undefined, at: now };
  }
  const count = Object.keys(fresh).length;
  if (!count) return 0;
  const data: ClarifyData = { ...prev, answers: { ...prev.answers, ...fresh }, answeredAt: now };
  await save(briefId, { clarify: data as unknown as Prisma.InputJsonValue, clarifyAnsweredAt: new Date(now), status: b.status === "NEW" ? "CONTACTED" : b.status });

  const e = escapeHtml;
  await sendEmail({
    subject: `Төслийн тодруулгад хариулсан — ${b.name}${b.company ? ` (${b.company})` : ""}`,
    replyTo: b.email,
    adminPath: `/admin/briefs/${briefId}`,
    html: `<h2 style="font-family:sans-serif">Харилцагч ${count} асуултад хариулсан</h2>
      <table style="font-family:sans-serif;border-collapse:collapse;font-size:14px">${Object.entries(fresh)
        .map(([id, a]) => `<tr><td style="padding:6px 10px;color:#666;vertical-align:top;width:40%">${e(questionById(id)?.text ?? id)}</td><td style="padding:6px 10px">${e(answerText(a))}</td></tr>`)
        .join("")}</table>`,
  }).catch(() => undefined);
  await logActivity({ action: "UPDATE", entity: "ProjectBrief", entityId: briefId, summary: `Харилцагч тодруулгад хариулсан (${count} асуулт)` });
  return count;
}

/** Q&A as Markdown for the development prompt. */
export function clarifyMarkdown(b: BriefWithClarify): string {
  const c = clarifyOf(b);
  if (!c) return "";
  const lines = Object.entries(c.answers).map(([id, a]) => `- **${questionById(id)?.text ?? id}** — ${answerText(a)}`);
  return lines.length ? `\n## Тодруулгын хариулт (харилцагчаас)\n${lines.join("\n")}\n` : "";
}
