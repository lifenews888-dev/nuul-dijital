"use server";

import type { DomainOrderStatus, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/activity";
import { getSessionUser, optStr, requirePermission, str } from "@/lib/admin";
import { assertCan } from "@/lib/rbac";
import { db } from "@/lib/db";
import {
  canTransition,
  requiresManagePermission,
} from "@/lib/domains/order-status";
import { markServiceOrderPaid } from "@/lib/services/mark-paid";
async function resolveProvisionedById(): Promise<string | null> {
  const session = await getSessionUser();
  if (!session?.email || !process.env.DATABASE_URL) return null;
  try {
    const user = await db.user.findUnique({ where: { email: session.email }, select: { id: true } });
    return user?.id ?? null;
  } catch {
    return null;
  }
}

export async function updateServiceOrderStatus(formData: FormData) {
  const user = await requirePermission("domains", "update");
  const id = str(formData, "id");
  const nextStatus = str(formData, "status") as DomainOrderStatus;

  const order = await db.serviceOrder.findUnique({
    where: { id },
    include: { payment: true },
  });

  if (!order) throw new Error("Захиалга олдсонгүй");

  if (!canTransition(order.status, nextStatus)) {
    throw new Error(`Төлөв шилжүүлэх боломжгүй: ${order.status} → ${nextStatus}`);
  }

  if (requiresManagePermission(nextStatus)) {
    assertCan(user.role, "domains", "manage");
  }

  const updateData: Prisma.ServiceOrderUpdateInput = { status: nextStatus };

  if (nextStatus === "COMPLETED") {
    updateData.provisionedAt = new Date();
    const provisionedById = await resolveProvisionedById();
    if (provisionedById) {
      updateData.provisionedBy = { connect: { id: provisionedById } };
    }

    const merged = mergeProvisionDetails(order.provisionDetails, formData);
    if (merged) updateData.provisionDetails = merged;
  }

  const saved = await db.serviceOrder.update({ where: { id }, data: updateData });

  // A delivered licence is announced to the buyer the moment it is marked
  // done, with whatever activation details the admin entered.
  if (nextStatus === "COMPLETED" && saved.serviceType === "LICENSE") {
    await notifyLicenseDelivered(saved);
  }

  await logActivity({
    action: "UPDATE",
    entity: "ServiceOrder",
    entityId: id,
    summary: `Төлөв: ${order.status} → ${nextStatus} (${order.orderNumber})`,
    metadata: {
      serviceType: order.serviceType,
      planKey: order.planKey,
      from: order.status,
      to: nextStatus,
    },
  });

  revalidatePath("/admin/services/orders");
  revalidatePath(`/admin/services/orders/${id}`);
  revalidatePath("/admin");
}

export async function saveServiceProvisionDetails(formData: FormData) {
  await requirePermission("domains", "update");
  const id = str(formData, "id");

  const current = await db.serviceOrder.findUnique({
    where: { id },
    select: { provisionDetails: true },
  });

  await db.serviceOrder.update({
    where: { id },
    data: {
      adminNotes: optStr(formData, "adminNotes") ?? null,
      provisionDetails: mergeProvisionDetails(current?.provisionDetails ?? null, formData),
    },
  });

  await logActivity({
    action: "UPDATE",
    entity: "ServiceOrder",
    entityId: id,
    summary: "Үйлчилгээний тэмдэглэл хадгалагдлаа",
  });

  revalidatePath(`/admin/services/orders/${id}`);
}

export async function adminMarkServiceOrderPaid(formData: FormData) {
  const user = await requirePermission("domains", "update");
  const id = str(formData, "id");
  const transactionId = optStr(formData, "transactionId");

  const order = await db.serviceOrder.findUnique({
    where: { id },
    include: { payment: true },
  });

  if (!order) throw new Error("Захиалга олдсонгүй");
  if (order.status !== "PENDING_PAYMENT") {
    throw new Error("Зөвхөн төлбөр хүлээгдэж буй захиалгыг баталгаажуулна");
  }
  if (!order.payment || order.payment.status !== "PENDING") {
    throw new Error("Төлбөрийн мэдээлэл олдсонгүй эсвэл аль хэдийн төлөгдсөн");
  }

  const result = await markServiceOrderPaid(id, {
    transactionId: transactionId ?? `manual-${Date.now()}`,
    metadata: {
      markedBy: user.email ?? "admin",
      method: order.payment.method,
    },
  });

  if (!result) throw new Error("Төлбөр баталгаажуулахад алдаа гарлаа");

  revalidatePath("/admin/services/orders");
  revalidatePath(`/admin/services/orders/${id}`);
  revalidatePath("/admin");
}

/**
 * Merge the admin's provisioning fields into what the order already carries.
 * Replacing the object outright would drop a licence order's `license` block —
 * the record of what the customer actually bought.
 */
function mergeProvisionDetails(
  existing: Prisma.JsonValue | null,
  formData: FormData
): Prisma.InputJsonValue | undefined {
  const base =
    existing && typeof existing === "object" && !Array.isArray(existing)
      ? { ...(existing as Record<string, unknown>) }
      : {};
  let changed = false;
  for (const key of [
    "cpanelUrl",
    "cpanelUser",
    "licenseKeys",
    "tenantDomain",
    "licenseNote",
    "mcdSubscriptionId",
    "vendorSubscriptionId",
    "mcdStatus",
    "mcdActivatedAt",
  ]) {
    const v = optStr(formData, key);
    if (v) {
      base[key] = v;
      changed = true;
    }
  }
  const mailboxCount = optStr(formData, "mailboxCount");
  if (mailboxCount) {
    base.mailboxCount = Number(mailboxCount);
    changed = true;
  }
  return changed ? (base as Prisma.InputJsonValue) : undefined;
}

async function notifyLicenseDelivered(order: {
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  provisionDetails: Prisma.JsonValue | null;
}) {
  const { sendEmail, escapeHtml } = await import("@/lib/mail");
  const { siteConfig } = await import("@/lib/site");
  const { readLicenseDetails, licenseLine } = await import("@/lib/licensing/orders");
  const pd = (order.provisionDetails ?? {}) as Record<string, unknown>;
  const lic = readLicenseDetails(order);
  const e = escapeHtml;
  const extra = [
    pd.tenantDomain ? `<p><strong>Tenant / бүртгэл:</strong> ${e(String(pd.tenantDomain))}</p>` : "",
    pd.licenseKeys
      ? `<p><strong>Лицензийн түлхүүр / идэвхжүүлэх мэдээлэл:</strong></p><pre style="background:#f4f4f5;padding:12px;border-radius:8px;white-space:pre-wrap">${e(String(pd.licenseKeys))}</pre>`
      : "",
    pd.licenseNote ? `<p>${e(String(pd.licenseNote))}</p>` : "",
  ].join("");
  await sendEmail({
    to: order.customerEmail,
    replyTo: siteConfig.email,
    subject: `Лиценз идэвхжлээ — ${order.orderNumber}`,
    html: `
      <div style="font-family:sans-serif;max-width:620px;color:#111">
        <h2 style="color:#2563EB">Лиценз хүлээлгэн өглөө</h2>
        <p>Сайн байна уу, ${e(order.customerName)}.</p>
        <p>${lic ? `<strong>${e(licenseLine(lic))}</strong>` : "Таны лиценз"} (${e(order.orderNumber)}) бэлэн боллоо.</p>
        ${extra}
        <p style="color:#666;font-size:13px">Суулгах, тохируулахад тусламж хэрэгтэй бол энэ имэйлд хариулах эсвэл ${siteConfig.phone} дугаарт залгаарай.</p>
      </div>`,
  });
}
