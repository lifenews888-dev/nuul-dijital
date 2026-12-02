import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { guardMutation } from "@/lib/security";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { logActivity } from "@/lib/activity";
import { idFromMsSetupToken, msSetupGaps, readMsTenant } from "@/lib/licensing/ms-setup";
import { GUID_RE, splitEmails, type MsTenant } from "@/data/license-guide";

const bodySchema = z.object({
  token: z.string().min(10).max(200),
  has: z.enum(["YES", "NO"]),
  domain: z.string().trim().max(200).optional(),
  tenantId: z.string().trim().max(60).optional(),
  adminEmail: z.string().trim().email().max(200).optional().or(z.literal("")),
  azureOwners: z.string().max(400).optional(),
  mcaAccept: z.boolean().optional(),
  mcaName: z.string().trim().max(120).optional(),
  mcaTitle: z.string().trim().max(120).optional(),
});

/** The customer (or their IT admin) sends Microsoft activation details from /software/ms-setup/[token]. */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "software-ms-setup", limit: 10, windowMs: 60_000 });
  if (response) return response;
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    const d = parsed.data;
    const id = idFromMsSetupToken(d.token);
    if (!id) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const q = await db.softwareQuote.findUnique({ where: { id } });
    if (!q) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (q.stage === "LOST") return NextResponse.json({ error: "Closed" }, { status: 409 });

    const tenantId = d.tenantId?.trim() || undefined;
    if (tenantId && !GUID_RE.test(tenantId)) {
      return NextResponse.json({ error: "tenantId" }, { status: 422 });
    }
    if (d.mcaAccept && (!d.mcaName || !d.mcaTitle)) {
      return NextResponse.json({ error: "mca" }, { status: 422 });
    }

    const prev = readMsTenant(q);
    const owners = splitEmails(d.azureOwners ?? "");
    const now = new Date().toISOString();
    const next: MsTenant = {
      ...prev,
      has: d.has,
      domain: d.domain || prev.domain,
      tenantId: tenantId ?? prev.tenantId,
      adminEmail: d.adminEmail || prev.adminEmail,
      ...(owners.length ? { azureOwners: owners } : {}),
      setupSubmittedAt: now,
      // Acceptance is recorded once, with who accepted and in what role.
      ...(d.mcaAccept && !prev.mcaAcceptedAt
        ? { mcaAcceptedAt: now, mcaAcceptedBy: `${d.mcaName}, ${d.mcaTitle}`, mcaVia: "setup" as const }
        : {}),
    };
    const saved = await db.softwareQuote.update({
      where: { id },
      data: { msTenant: next as unknown as Prisma.InputJsonValue },
    });

    await logActivity({
      action: "UPDATE",
      entity: "SoftwareQuote",
      entityId: id,
      summary: `Харилцагч Microsoft идэвхжүүлэх мэдээллээ илгээсэн${d.mcaAccept && !prev.mcaAcceptedAt ? " (MCA зөвшөөрсөн)" : ""}`,
    });

    const gaps = msSetupGaps(saved);
    const e = escapeHtml;
    await sendEmail({
      subject: `Microsoft идэвхжүүлэх мэдээлэл ирлээ — ${q.company}`,
      adminPath: `/admin/software-quotes/${id}`,
      html: `<div style="font-family:sans-serif">
        <p>${e(q.company)} Microsoft tenant-ийн мэдээллээ илгээлээ.</p>
        <p>Домэйн: <strong>${e(next.domain ?? "—")}</strong> · Tenant ID: <strong>${e(next.tenantId ?? "—")}</strong> · Admin: <strong>${e(next.adminEmail ?? "—")}</strong>${
          next.azureOwners?.length ? ` · Azure owner: <strong>${e(next.azureOwners.join(", "))}</strong>` : ""
        }</p>
        <p>MCA: ${next.mcaAcceptedAt ? `✓ ${e(next.mcaAcceptedBy ?? "")}` : "зөвшөөрөөгүй"}</p>
        ${gaps.length ? `<p>Дутуу: ${gaps.map(e).join("; ")}</p>` : "<p>Бүрэн — MCD-д профайл импортлоход бэлэн.</p>"}
      </div>`,
    }).catch(() => undefined);

    return NextResponse.json({ ok: true, gaps: gaps.length });
  } catch (err) {
    console.error("[software-quote/ms-setup]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
