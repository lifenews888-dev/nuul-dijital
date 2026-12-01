"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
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
  if (!["NEW", "RFQ_SENT", "QUOTED", "WON", "LOST"].includes(stage)) return;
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
      termMonths: Math.max(1, Math.round(Number(l.termMonths) || 12)),
      cost: Number(l.cost),
      currency: (l.currency === "MNT" ? "MNT" : "USD") as "USD" | "MNT",
      marginPct: l.marginPct == null || String(l.marginPct) === "" ? null : Number(l.marginPct),
    }))
    .filter((l) => l.name && Number.isFinite(l.cost) && l.cost > 0);
}

/** Live preview of the selling price for the distributor's cost lines. */
export async function previewDistributorQuote(lines: DistributorLine[]): Promise<PricedLine[]> {
  await requirePermission("leads", "update");
  return priceDistributorLines(cleanLines(lines));
}

/** Price the enquiry from the distributor's reply and send the quotation. */
export async function sendDistributorQuote(
  id: string,
  lines: DistributorLine[],
  opts: { saveAsSku: boolean; vendorSlug?: string }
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
  const toggles = ["ackEmail", "autoRfq", "adminAlerts", "quoteFollowUp", "renewalReminder", "fxAuto"] as const;
  const upsert = (key: string, value: string) =>
    db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  for (const t of toggles) await upsert(AUTOMATION_KEYS[t], bool(formData, t) ? "true" : "false");
  const emails = parseEmailList(str(formData, "distributorEmails"));
  await upsert(AUTOMATION_KEYS.distributorEmails, emails.join(", "));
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
