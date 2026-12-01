import { createHash } from "crypto";
import { db } from "@/lib/db";
import { normalizeLookupEmail } from "@/lib/domains/order-lookup";
import { verifyPassword } from "@/lib/password";

/** Roles allowed into /admin. */
export const STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(role: string | null | undefined): role is StaffRole {
  return !!role && (STAFF_ROLES as readonly string[]).includes(role);
}

/** The bootstrap admin email from the environment, normalised. */
export function envAdminEmail(): string | null {
  const raw = process.env.ADMIN_EMAIL?.trim();
  return raw ? normalizeLookupEmail(raw) : null;
}

/** Fingerprint of a password hash — binds reset links to the password they replace. */
export function passwordVersion(passwordHash: string | null | undefined): string {
  return createHash("sha256")
    .update(passwordHash ?? "env")
    .digest("base64url")
    .slice(0, 16);
}

type AdminIdentity = { id: string; name: string; email: string; role: StaffRole };

/**
 * Verifies admin credentials.
 *
 * 1. A staff user in the database with a password (set through
 *    "Нууц үг мартсан" or the users screen) — this always wins once it exists.
 * 2. Otherwise the bootstrap ADMIN_EMAIL / ADMIN_PASSWORD from the environment.
 *    Email is compared case-insensitively and with surrounding spaces trimmed.
 */
export async function verifyAdminCredentials(
  emailInput: string,
  password: string
): Promise<AdminIdentity | null> {
  const email = normalizeLookupEmail(emailInput);
  if (!email || !password) return null;

  if (process.env.DATABASE_URL) {
    try {
      const user = await db.user.findUnique({ where: { email } });
      if (user?.passwordHash && isStaffRole(user.role)) {
        if (!user.active) return null;
        const ok = await verifyPassword(password, user.passwordHash);
        return ok
          ? { id: user.id, name: user.name ?? "Admin", email: user.email, role: user.role }
          : null;
      }
    } catch (err) {
      console.error("[admin-auth] DB lookup failed, falling back to env admin", err);
    }
  }

  const adminEmail = envAdminEmail();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword && email === adminEmail && password === adminPassword) {
    return { id: "admin", name: "Super Admin", email, role: "SUPER_ADMIN" };
  }
  return null;
}
