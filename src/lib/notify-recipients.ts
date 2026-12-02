import { db } from "./db";
import { siteConfig } from "./site";

/** SiteSetting key holding the inboxes that receive "new request" alerts. */
export const NOTIFY_EMAILS_KEY = "adminNotifyEmails";

const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

/** Split a comma / semicolon / newline separated list into unique valid addresses. */
export function parseEmailList(raw: string | null | undefined): string[] {
  if (!raw) return [];
  const out: string[] = [];
  for (const part of raw.split(/[\s,;]+/)) {
    const e = part.trim().toLowerCase();
    if (EMAIL_RE.test(e) && !out.includes(e)) out.push(e);
  }
  return out.slice(0, 10);
}

/** Where admin alerts go when nothing is saved in the admin settings. */
export function defaultAdminRecipients(): string[] {
  const env = parseEmailList(process.env.CONTACT_TO_EMAIL);
  return env.length ? env : [siteConfig.email];
}

/**
 * Inboxes for admin alerts: the list saved in Admin → Тохиргоо, or the
 * deployment default. Never throws — a missing DB must not stop a form.
 */
export async function adminRecipients(): Promise<string[]> {
  if (process.env.DATABASE_URL) {
    try {
      const row = await db.siteSetting.findUnique({ where: { key: NOTIFY_EMAILS_KEY } });
      const saved = parseEmailList(row?.value);
      if (saved.length) return saved;
    } catch {
      // fall through to the default
    }
  }
  return defaultAdminRecipients();
}
