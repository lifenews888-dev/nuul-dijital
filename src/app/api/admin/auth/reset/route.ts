import { NextResponse } from "next/server";
import { z } from "zod";
import { envAdminEmail, isStaffRole, passwordVersion } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { verifyAdminResetToken } from "@/lib/domains/order-lookup";
import { hashPassword } from "@/lib/password";
import { guardMutation } from "@/lib/security";

export const runtime = "nodejs";

const schema = z
  .object({
    token: z.string().min(10).max(2000),
    newPassword: z.string().min(10).max(200),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { path: ["confirmPassword"] });

/** POST /api/admin/auth/reset — sets a new admin password from an emailed link. */
export async function POST(req: Request) {
  const { response } = await guardMutation(req, {
    key: "admin-auth-reset",
    limit: 10,
    windowMs: 15 * 60_000,
  });
  if (response) return response;

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "NO_DATABASE" }, { status: 500 });
  }

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "WEAK_OR_MISMATCH" }, { status: 400 });
    }
    const claim = verifyAdminResetToken(parsed.data.token);
    if (!claim) return NextResponse.json({ error: "INVALID_TOKEN" }, { status: 400 });

    const user = await db.user.findUnique({ where: { email: claim.email } });
    const isEnvAdmin = claim.email === envAdminEmail();

    // The link must still match the password currently in force (single use).
    const current = user && isStaffRole(user.role) ? user.passwordHash : null;
    if (passwordVersion(current) !== claim.version) {
      return NextResponse.json({ error: "INVALID_TOKEN" }, { status: 400 });
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);

    if (user && isStaffRole(user.role)) {
      if (!user.active) return NextResponse.json({ error: "INVALID_TOKEN" }, { status: 400 });
      await db.user.update({ where: { id: user.id }, data: { passwordHash } });
    } else if (isEnvAdmin) {
      // First reset for the bootstrap admin: create (or promote) its DB record.
      await db.user.upsert({
        where: { email: claim.email },
        update: { role: "SUPER_ADMIN", active: true, passwordHash },
        create: { email: claim.email, name: "Super Admin", role: "SUPER_ADMIN", passwordHash },
      });
    } else {
      return NextResponse.json({ error: "INVALID_TOKEN" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/auth/reset]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
