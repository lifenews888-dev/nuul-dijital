import { NextResponse } from "next/server";
import { z } from "zod";
import { envAdminEmail, isStaffRole, passwordVersion } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { createAdminResetToken, normalizeLookupEmail } from "@/lib/domains/order-lookup";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { guardMutation } from "@/lib/security";
import { siteConfig } from "@/lib/site";

export const runtime = "nodejs";

const schema = z.object({ email: z.string().trim().email().max(254) });

/**
 * POST /api/admin/auth/forgot — emails a one-hour admin reset link.
 * Always answers { ok: true } so it never reveals which emails are admins.
 */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, {
    key: "admin-auth-forgot",
    limit: 5,
    windowMs: 15 * 60_000,
  });
  if (response) return response;

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const email = normalizeLookupEmail(parsed.data.email);

    let version: string | null = null;
    if (process.env.DATABASE_URL) {
      const user = await db.user.findUnique({
        where: { email },
        select: { role: true, active: true, passwordHash: true },
      });
      if (user && isStaffRole(user.role) && user.active) {
        version = passwordVersion(user.passwordHash);
      }
    }
    if (!version && email === envAdminEmail()) version = passwordVersion(null);

    if (version) {
      const token = createAdminResetToken(email, version);
      const base = siteConfig.url.replace(/\/$/, "");
      const link = `${base}/admin/reset-password?token=${encodeURIComponent(token)}`;
      const html = `
        <h2 style="font-family:sans-serif">Админы нууц үг сэргээх</h2>
        <p style="font-family:sans-serif">${escapeHtml(email)} хаягийн Nuul Digital админ нууц үгийг шинэчлэх хүсэлт ирлээ.
        Доорх холбоосоор шинэ нууц үг тохируулна уу. Холбоос 1 цагийн дараа, эсвэл нэг удаа ашиглагдмагц хүчингүй болно.</p>
        <p style="font-family:sans-serif"><a href="${escapeHtml(link)}">Нууц үг шинэчлэх</a></p>
        <p style="font-family:sans-serif;color:#666;font-size:13px">Хэрэв та хүсээгүй бол энэ имэйлийг үл тоомсорлоно уу — нууц үг өөрчлөгдөхгүй.</p>`;
      const subject = "Nuul Digital — админы нууц үг сэргээх";

      const recipients = new Set([email]);
      const recovery = process.env.ADMIN_RECOVERY_EMAIL?.trim();
      if (recovery) recipients.add(normalizeLookupEmail(recovery));
      for (const to of recipients) {
        await sendEmail({ to, subject, html });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/auth/forgot]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
