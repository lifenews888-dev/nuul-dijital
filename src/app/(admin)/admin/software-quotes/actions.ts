"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { requirePermission, str, bool } from "@/lib/admin";
import { logActivity } from "@/lib/activity";
import { CONTENT_TAG } from "@/lib/content";
import { SETTINGS_TAG } from "@/lib/settings";
import { AUTOMATION_KEYS, parseEmailList, syncUsdRate } from "@/lib/licensing/automation";
import {
  priceDistributorLines,
  quoteFromDistributor,
  sendDistributorRfq,
  type DistributorLine,
  type PricedLine,
} from "@/lib/licensing/rfq";

function requireMail() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("Имэйл тохируулаагүй байна (RESEND_API_KEY). Илгээгдээгүй.");
  }
}

/** Ask the distributor for a price now (first time or again). */
export async function adminSendRfq(formData: FormData) {
  await requirePermission("leads", "update");
  requireMail();
  const id = str(formData, "id");
  await sendDistributorRfq(id, { by: "admin" });
  revalidatePath(`/admin/software-quotes/${id}`);
  revalidatePath("/admin/software-quotes");
  revalidatePath("/admin/licensing");
}

export async function setQuoteStage(formData: FormData) {
  await requirePermission("leads", "update");
  const id = str(formData, "id");
  const stage = str(formData, "stage");
  if (!["NEW", "CLARIFY", "RFQ_SENT", "QUOTED", "WON", "LOST"].includes(stage)) return;
  await db.softwareQuote.update({
    where: { id },
    data: {
      stage,
      ...(stage === "WON" ? { status: "WON" as const } : stage === "LOST" ? { status: "LOST" as const } : {}),
    },
  });
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: `Шат: ${stage}` });
  revalidatePath(`/admin/software-quotes/${id}`);
  revalidatePath("/admin/software-quotes");
  revalidatePath("/admin/licensing");
}

function cleanLines(lines: DistributorLine[]): DistributorLine[] {
  return lines
    .map((l) => ({
      name: String(l.name ?? "").trim().slice(0, 200),
      seats: Math.max(1, Math.round(Number(l.seats) || 1)),
      // 0 = perpetual (one-time licence); anything unreadable falls back to a year.
      termMonths: Number.isFinite(Number(l.termMonths)) && Number(l.termMonths) >= 0 ? Math.round(Number(l.termMonths)) : 12,
      cost: Number(l.cost),
      currency: (l.currency === "MNT" ? "MNT" : "USD") as "USD" | "MNT",
      marginPct: l.marginPct == null || String(l.marginPct) === "" ? null : Number(l.marginPct),
      partNumber: l.partNumber ? String(l.partNumber).trim().slice(0, 60) : null,
      feePct: Number(l.feePct) > 0 ? Math.min(Number(l.feePct), 20) : null,
    }))
    .filter((l) => l.name && Number.isFinite(l.cost) && l.cost > 0);
}

/** Live preview of the selling price for the distributor's cost lines. */
export async function previewDistributorQuote(lines: DistributorLine[], vendorSlug?: string): Promise<PricedLine[]> {
  await requirePermission("leads", "update");
  return priceDistributorLines(cleanLines(lines), vendorSlug);
}

/** Price the enquiry from the distributor's reply and send the quotation. */
export async function sendDistributorQuote(
  id: string,
  lines: DistributorLine[],
  opts: { saveAsSku: boolean; vendorSlug?: string; distributorValidUntil?: string | null }
): Promise<{ ok: true; quoteNumber: string | null } | { ok: false; error: string }> {
  await requirePermission("leads", "update");
  if (!process.env.RESEND_API_KEY) return { ok: false, error: "RESEND_API_KEY тохируулаагүй — имэйл явахгүй." };
  try {
    const q = await quoteFromDistributor(id, cleanLines(lines), opts);
    if (opts.saveAsSku) revalidateTag(CONTENT_TAG);
    revalidatePath(`/admin/software-quotes/${id}`);
    revalidatePath("/admin/software-quotes");
    revalidatePath("/admin/licensing");
    return { ok: true, quoteNumber: q.quoteNumber };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Алдаа гарлаа" };
  }
}

export async function saveAutomationSettings(formData: FormData) {
  await requirePermission("settings", "update");
  const toggles = ["ackEmail", "autoRfq", "autoQuote", "adminAlerts", "quoteFollowUp", "renewalReminder", "fxAuto", "distributorNudge"] as const;
  const upsert = (key: string, value: string) =>
    db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  for (const t of toggles) await upsert(AUTOMATION_KEYS[t], bool(formData, t) ? "true" : "false");
  const emails = parseEmailList(str(formData, "distributorEmails"));
  await upsert(AUTOMATION_KEYS.distributorEmails, emails.join(", "));
  await upsert(AUTOMATION_KEYS.distributorChannelEmails, parseEmailList(str(formData, "distributorChannelEmails")).join(", "));
  await upsert(AUTOMATION_KEYS.distributorAccountEmails, parseEmailList(str(formData, "distributorAccountEmails")).join(", "));
  await logActivity({ action: "UPDATE", entity: "SiteSetting", summary: "Лицензийн автоматжуулалтын тохиргоо шинэчилсэн" });
  revalidatePath("/admin/licensing");
}

export async function syncRateNow() {
  await requirePermission("settings", "update");
  const r = await syncUsdRate();
  if (!r.ok) throw new Error(`Ханш татаж чадсангүй: ${r.reason}`);
  revalidateTag(SETTINGS_TAG);
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/licensing");
  revalidatePath("/admin/catalogue/licenses");
}

/** Email the buyer the exact questions the distributor needs answered. */
export async function adminSendClarify(formData: FormData) {
  await requirePermission("leads", "update");
  requireMail();
  const id = str(formData, "id");
  const { sendClarificationRequest } = await import("@/lib/licensing/clarify");
  await sendClarificationRequest(id, { by: "admin" });
  revalidatePath(`/admin/software-quotes/${id}`);
  revalidatePath("/admin/software-quotes");
}

/** Admin fills in the exact lines (e.g. after the buyer answered by phone or email). */
export async function adminSaveRequestItems(formData: FormData) {
  await requirePermission("leads", "update");
  const { softwareQuoteSchema } = await import("@/lib/validations");
  const { itemsSummary } = await import("@/data/license-guide");
  const id = str(formData, "id");
  let raw: unknown = [];
  try {
    raw = JSON.parse(str(formData, "items") || "[]");
  } catch {
    return;
  }
  const parsed = softwareQuoteSchema.shape.items.safeParse(raw);
  if (!parsed.success || !parsed.data?.length) return;
  const items = parsed.data;
  const orgType = softwareQuoteSchema.shape.orgType.safeParse(str(formData, "orgType"));
  const existingLicense = str(formData, "existingLicense").trim();
  await db.softwareQuote.update({
    where: { id },
    data: {
      requestedItems: items,
      products: itemsSummary(items).slice(0, 2000),
      seats: items.reduce((n, i) => n + (i.qty ?? 0), 0) || undefined,
      ...(orgType.success && orgType.data ? { orgType: orgType.data } : {}),
      ...(existingLicense ? { existingLicense } : {}),
    },
  });
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: "Лицензийн мөрүүдийг тодорхой болгосон" });
  revalidatePath(`/admin/software-quotes/${id}`);
  revalidatePath("/admin/software-quotes");
}

/** Record a Microsoft Customer Agreement acceptance confirmed by phone or email. */
export async function adminMarkMca(formData: FormData) {
  const session = await requirePermission("leads", "update");
  const id = str(formData, "id");
  const note = str(formData, "note").trim().slice(0, 200);
  const q = await db.softwareQuote.findUnique({ where: { id }, select: { msTenant: true, contactName: true, email: true } });
  if (!q) return;
  const tenant = {
    ...((q.msTenant ?? {}) as Record<string, unknown>),
    mcaAcceptedAt: new Date().toISOString(),
    mcaAcceptedBy: note || `${q.contactName} · ${q.email}`,
    mcaVia: "admin",
  };
  await db.softwareQuote.update({ where: { id }, data: { msTenant: tenant } });
  await logActivity({
    action: "UPDATE",
    entity: "SoftwareQuote",
    entityId: id,
    summary: `Microsoft MCA зөвшөөрлийг гараар бүртгэсэн${note ? ` (${note})` : ""}${session?.email ? ` — ${session.email}` : ""}`,
  });
  revalidatePath(`/admin/software-quotes/${id}`);
}

/** Admin writes its own question to the buyer or to MONT; it joins the request's thread. */
export async function adminAskCustomer(formData: FormData) {
  formData.set("to", "customer");
  return adminAskThread(formData);
}
export async function adminAskDistributor(formData: FormData) {
  formData.set("to", "distributor");
  return adminAskThread(formData);
}

async function adminAskThread(formData: FormData) {
  await requirePermission("leads", "update");
  requireMail();
  const id = str(formData, "id");
  const to = str(formData, "to");
  const text = str(formData, "text").trim().slice(0, 4000);
  if (!id || !text) return;
  const { nuulAsksCustomer, nuulAsksDistributor } = await import("@/lib/licensing/rfq-thread");
  if (to === "customer") await nuulAsksCustomer(id, text);
  else if (to === "distributor") await nuulAsksDistributor(id, text);
  revalidatePath(`/admin/software-quotes/${id}`);
}

/** Official letter asking the customer / their IT admin for Microsoft activation details. */
export async function adminSendMsSetup(formData: FormData) {
  await requirePermission("leads", "update");
  requireMail();
  const id = str(formData, "id");
  const { sendMsSetupRequest } = await import("@/lib/licensing/ms-setup");
  await sendMsSetupRequest(id, { by: "admin" });
  revalidatePath(`/admin/software-quotes/${id}`);
}

/** Saves the reseller invitation link (from the distributor's import email); optionally sends it at once. */
export async function adminSaveMsInvite(formData: FormData) {
  await requirePermission("leads", "update");
  const id = str(formData, "id");
  const raw = str(formData, "inviteUrl").trim();
  let url: URL | null = null;
  try {
    url = new URL(raw);
  } catch {
    url = null;
  }
  // Only Microsoft's own pages: anything else in a letter to an admin would look like phishing.
  const host = url?.hostname.toLowerCase() ?? "";
  const ok =
    url?.protocol === "https:" &&
    (host === "microsoft.com" || host.endsWith(".microsoft.com") || host.endsWith(".office.com") || host === "office.com");
  if (!ok) throw new Error("Урилгын холбоос https://…microsoft.com эсвэл …office.com байх ёстой.");
  const q = await db.softwareQuote.findUnique({ where: { id }, select: { msTenant: true } });
  if (!q) return;
  const tenant = { ...((q.msTenant ?? {}) as Record<string, unknown>), inviteUrl: url!.toString() };
  await db.softwareQuote.update({ where: { id }, data: { msTenant: tenant } });
  await logActivity({ action: "UPDATE", entity: "SoftwareQuote", entityId: id, summary: "Microsoft reseller урилгын холбоос хадгалсан" });
  if (bool(formData, "send")) {
    requireMail();
    const { sendMsInvite } = await import("@/lib/licensing/ms-setup");
    await sendMsInvite(id);
  }
  revalidatePath(`/admin/software-quotes/${id}`);
}

/**
 * Company confidential: disclose the end user's name to the distributor (or
 * hide it again). Needs a reason; every change is logged.
 */
export async function adminSetEndUserDisclosure(formData: FormData) {
  const user = await requirePermission("leads", "update");
  const id = str(formData, "id");
  const disclose = str(formData, "disclose") === "1";
  const reason = str(formData, "reason").trim();
  const note = str(formData, "note").trim();
  if (disclose && !reason) throw new Error("Нэрийг нээх шалтгааныг сонгоно уу.");
  if (disclose && reason === "OTHER" && !note) throw new Error("«Бусад» шалтгаанд тайлбар бичнэ үү.");
  const value = disclose
    ? { disclosed: true, reason: reason === "OTHER" ? `OTHER: ${note}` : reason, at: new Date().toISOString(), by: user.email ?? user.id }
    : { disclosed: false, at: new Date().toISOString(), by: user.email ?? user.id };
  await db.softwareQuote.update({
    where: { id },
    data: { endUserDisclosure: value } as unknown as Prisma.SoftwareQuoteUpdateInput,
  });
  await logActivity({
    action: "UPDATE",
    entity: "SoftwareQuote",
    entityId: id,
    summary: disclose
      ? `Байгууллагын нууц: эцсийн хэрэглэгчийн нэрийг MONT-д нээсэн (${value.reason})`
      : "Байгууллагын нууц: эцсийн хэрэглэгчийн нэрийг MONT-оос дахин нууцалсан",
  });
  revalidatePath(`/admin/software-quotes/${id}`);
}

/**
 * Copy a request so a second option (e.g. a perpetual licence next to a
 * yearly one) gets its own quotation number, total and payment. The copy is
 * marked as already acknowledged, asked and answered, so no automation emails
 * the buyer or the distributor again.
 */
export async function adminDuplicateQuote(formData: FormData) {
  await requirePermission("leads", "update");
  const id = str(formData, "id");
  const q = await db.softwareQuote.findUnique({ where: { id } });
  if (!q) throw new Error("Хүсэлт олдсонгүй");
  const now = new Date();
  const json = (v: unknown) => (v == null ? undefined : (v as Prisma.InputJsonValue));
  const copy = await db.softwareQuote.create({
    data: {
      company: q.company,
      regNumber: q.regNumber,
      contactName: q.contactName,
      email: q.email,
      phone: q.phone,
      vendor: q.vendor,
      products: q.products,
      seats: q.seats,
      term: q.term,
      message: `Хувилбар — ${q.quoteNumber ?? q.id.slice(-6)} хүсэлтийн хуулбар.${q.message ? `\n\n${q.message}` : ""}`,
      purchaseType: q.purchaseType,
      existingLicense: q.existingLicense,
      position: q.position,
      neededBy: q.neededBy,
      procurement: q.procurement,
      orgType: q.orgType,
      requestedItems: json(q.requestedItems),
      msTenant: json(q.msTenant),
      // Not in the locally generated client yet; the column exists in Neon.
      endUserDisclosure: json((q as unknown as { endUserDisclosure?: unknown }).endUserDisclosure),
      source: "admin-copy",
      clarifySentAt: q.clarifySentAt,
      ackSentAt: now,
      adminAlertedAt: now,
      rfqSentAt: q.rfqSentAt ?? now,
      rfqAlertedAt: now,
      distributorRepliedAt: now,
      stage: "RFQ_SENT",
      status: q.status,
    } as unknown as Prisma.SoftwareQuoteUncheckedCreateInput,
  });
  await logActivity({
    action: "CREATE",
    entity: "SoftwareQuote",
    entityId: copy.id,
    summary: `${q.company} — хүсэлтийн хувилбар үүсгэсэн (${id})`,
  });
  revalidatePath("/admin/software-quotes");
  const { redirect } = await import("next/navigation");
  redirect(`/admin/software-quotes/${copy.id}`);
}

/** MONT answered by email: mark the request answered and keep the table in the thread. */
export async function adminRecordDistributorEmail(id: string, summary: string): Promise<void> {
  await requirePermission("leads", "update");
  const { recordDistributorEmailReply } = await import("@/lib/licensing/rfq-thread");
  await recordDistributorEmailReply(id, summary);
  revalidatePath(`/admin/software-quotes/${id}`);
  revalidatePath("/admin/software-quotes");
}
