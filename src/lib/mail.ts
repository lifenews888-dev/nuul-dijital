import { Resend } from "resend";
import { siteConfig } from "./site";
import { adminRecipients } from "./notify-recipients";
import { htmlToPreview, sendAdminPush } from "./push";
import { wrapOfficial, type Signature } from "./official-email";

const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

type SendArgs = {
  subject: string;
  html: string;
  replyTo?: string;
  to?: string | string[];
  cc?: string | string[];
  /** Admin alerts only: the admin page to open (path like /admin/leads). */
  adminPath?: string;
  /**
   * Outgoing mail (with `to`) goes on letterhead. "person" signs with the
   * signatory's name and title (letters, quotations), "company" with the legal
   * name only (receipts, codes). `plain: true` skips the letterhead.
   */
  sign?: Signature;
  plain?: boolean;
};

/** Subject prefix on every admin alert, so a mail filter can catch them all. */
export const ADMIN_ALERT_PREFIX = "[Nuul]";

function adminFooter(path: string): string {
  const url = `${siteConfig.url}${path}`;
  const all = `${siteConfig.url}/admin/inbox`;
  return `
    <div style="font-family:sans-serif;margin-top:24px;padding-top:16px;border-top:1px solid #eee">
      <a href="${url}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600">Админд нээх →</a>
      ${path !== "/admin/inbox" ? `<a href="${all}" style="margin-left:12px;color:#2563eb">Бүх ирсэн хүсэлт</a>` : ""}
    </div>`;
}

/**
 * Sends a transactional email via Resend.
 * If RESEND_API_KEY is missing (e.g. local dev), it logs instead of failing,
 * so forms still work end-to-end during development.
 * `to` overrides the default inbox (used to email quotes to customers).
 */
export async function sendEmail({ subject, html, replyTo, to, cc, adminPath, sign, plain }: SendArgs) {
  // No `to` → an alert for us: send it to every inbox set in Admin → Тохиргоо,
  // tag the subject, and add a button straight to the admin page.
  const isAdminAlert = !to;
  if (isAdminAlert) {
    // Phones and desktops that turned on push get the same alert at once.
    await sendAdminPush({
      title: subject.replace(ADMIN_ALERT_PREFIX, "").trim(),
      body: htmlToPreview(html),
      url: adminPath ?? "/admin/inbox",
    });
    if (!subject.startsWith(ADMIN_ALERT_PREFIX)) subject = `${ADMIN_ALERT_PREFIX} ${subject}`;
    html = `${html}${adminFooter(adminPath ?? "/admin/inbox")}`;
  } else if (!plain) {
    html = await wrapOfficial(html, sign ?? "company");
  }
  if (!resend) {
    console.info("[mail] RESEND_API_KEY not set — email skipped:", subject);
    return { skipped: true };
  }
  const result = await resend.emails.send({
    from: process.env.CONTACT_FROM_EMAIL ?? "Nuul Digital <noreply@nuul.digital>",
    to: to ?? (await adminRecipients()),
    subject,
    html,
    ...(replyTo ? { replyTo } : {}),
    ...(cc ? { cc } : {}),
  });
  // Resend reports failures in the result instead of throwing — surface them,
  // otherwise a rejected alert disappears without a trace.
  if (result.error) {
    console.error("[mail] send failed:", subject, result.error);
    return { sent: false, error: result.error.message };
  }
  return { sent: true };
}

/**
 * Escape user-controlled text before interpolating it into email HTML.
 * Form submissions (name, message, notes, …) are untrusted — without this they
 * would render as live markup in the recipient's inbox (HTML/script injection).
 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );
}

export function row(label: string, value?: string | string[]) {
  if (!value || (Array.isArray(value) && value.length === 0)) return "";
  const v = Array.isArray(value) ? value.join(", ") : value;
  return `<tr><td style="padding:6px 12px;color:#666;font-weight:600">${escapeHtml(
    label
  )}</td><td style="padding:6px 12px">${escapeHtml(v)}</td></tr>`;
}
