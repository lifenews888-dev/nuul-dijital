import { getCompanyProfile, type CompanyProfile } from "./company-profile";
import { siteConfig } from "./site";

/**
 * Every email that leaves for a customer or a partner goes out on letterhead:
 * logo, legal name and ТТД on top, the signatory under the text, the company's
 * legal details at the foot. Email-client safe: tables and inline styles only.
 */
export type Signature = "person" | "company" | false;

const esc = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function signatureHtml(c: CompanyProfile, kind: Signature): string {
  if (!kind) return "";
  const legal = c.legalName || siteConfig.name;
  const person = kind === "person" && (c.signatoryName || c.signatoryTitle);
  return `<table role="presentation" style="margin-top:28px;font-size:14px;color:#111;border-collapse:collapse"><tr><td style="padding:0">
    Хүндэтгэсэн,<br/>
    ${person ? `<strong>${esc(c.signatoryName)}</strong><br/>${c.signatoryTitle ? `${esc(c.signatoryTitle)}<br/>` : ""}` : ""}
    <strong>${esc(legal)}</strong>
  </td></tr></table>`;
}

export function officialEmailLayout(body: string, c: CompanyProfile, sign: Signature): string {
  const legal = c.legalName || siteConfig.name;
  const web = siteConfig.url.replace(/^https?:\/\//, "");
  const ids = [c.regNumber && `ТТД ${esc(c.regNumber)}`].filter(Boolean).join(" · ");
  return `<!doctype html><html lang="mn"><body style="margin:0;padding:0;background:#f4f5f7">
  <table role="presentation" width="100%" style="background:#f4f5f7;border-collapse:collapse"><tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="640" style="max-width:640px;width:100%;background:#ffffff;border-radius:12px;border-collapse:separate;overflow:hidden;font-family:Arial,Helvetica,sans-serif">
      <tr><td style="padding:22px 28px 16px;border-bottom:3px solid #2563EB">
        <table role="presentation" width="100%" style="border-collapse:collapse"><tr>
          <td style="vertical-align:middle;width:52px"><img src="${siteConfig.url}/admin-icon-192.png" width="44" height="44" alt="" style="display:block;border-radius:10px"/></td>
          <td style="vertical-align:middle;padding-left:10px">
            <div style="font-size:17px;font-weight:800;color:#0B1020">${esc(legal)}</div>
            ${ids ? `<div style="font-size:12px;color:#6b7280">${ids}</div>` : ""}
          </td>
          <td style="vertical-align:middle;text-align:right;font-size:11px;line-height:1.5;color:#6b7280">
            ${esc(siteConfig.phone)}<br/>${esc(siteConfig.email)}<br/>${esc(web)}
          </td>
        </tr></table>
      </td></tr>
      <tr><td style="padding:24px 28px 8px;font-size:14px;line-height:1.6;color:#111">
        ${body}
        ${signatureHtml(c, sign)}
      </td></tr>
      <tr><td style="padding:16px 28px 22px;border-top:1px solid #e5e7eb;font-size:11px;line-height:1.6;color:#6b7280">
        <strong style="color:#374151">${esc(legal)}</strong>${c.regNumber ? ` · ТТД ${esc(c.regNumber)}` : ""}<br/>
        ${esc(siteConfig.address)}<br/>
        ${esc(siteConfig.phone)} · <a href="mailto:${siteConfig.email}" style="color:#6b7280">${esc(siteConfig.email)}</a> · <a href="${siteConfig.url}" style="color:#6b7280">${esc(web)}</a>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

export async function wrapOfficial(body: string, sign: Signature): Promise<string> {
  return officialEmailLayout(body, await getCompanyProfile(), sign);
}
