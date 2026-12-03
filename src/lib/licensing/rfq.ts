import { randomBytes } from "node:crypto";
import type { Prisma, SoftwareQuote } from "@prisma/client";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { getCompanyProfile } from "@/lib/company-profile";
import { endUserForDistributor, scrubForDistributor } from "@/lib/licensing/end-user";
import { getAutomationSettings, distributorRecipients } from "@/lib/licensing/automation";
import { readPricingSettings } from "@/lib/licensing/pricing";
import { applyProfitFloor, priceProduct } from "@/lib/licensing/price";
import { LIST_TAX_PCT, checkAgainstList, listCheckMessage, type ListCheck } from "@/data/list-prices";
import { sendQuotationEmails, type QuotedItem } from "@/lib/licensing/quotes";
import { distributorUrl } from "@/lib/licensing/clarify";
import { guideFor, orgTypeLabel, type RequestedItem } from "@/data/license-guide";

/**
 * Distributor price requests — for everything the catalogue cannot price on
 * its own (Adobe, Autodesk and the rest).
 *
 *   buyer enquiry ──► RFQ email to the distributor (sales@ + account managers)
 *                     stage RFQ_SENT
 *   distributor reply ──► admin types their cost per line
 *                     the system adds FX buffer, margin and VAT
 *                     quotation goes to the buyer, stage QUOTED
 *                     optionally each line becomes a catalogue SKU, so the
 *                     next buyer of the same thing is priced instantly
 *
 * The RFQ carries what the distributor needs to price — products, seats,
 * term, renewal numbers, the end customer's organisation — and none of the
 * buyer's personal contact details.
 */

/** Our partner code at the distributor, printed on every request. */
const DEALER_CODE = "D000165";
/** Replies land in the company inbox the team already reads. */
const RFQ_REPLY_TO = process.env.RFQ_REPLY_TO || "munkhbat.b@nuul.digital";

export function rfqReference(q: Pick<SoftwareQuote, "id">): string {
  return `NUUL-RFQ-${q.id.slice(-6).toUpperCase()}`;
}

const PURCHASE: Record<string, string> = { NEW: "Шинэ худалдан авалт", RENEWAL: "Сунгалт", BOTH: "Шинэ + сунгалт" };

export async function sendDistributorRfq(
  quoteId: string,
  opts: { by?: "auto" | "admin" } = {}
): Promise<{ sent: boolean; reason?: string }> {
  const q = await db.softwareQuote.findUnique({ where: { id: quoteId } });
  if (!q) return { sent: false, reason: "not found" };
  const auto = await getAutomationSettings();
  if (!auto.distributorEmails.length) return { sent: false, reason: "no distributor email" };

  const company = await getCompanyProfile();
  const ref = rfqReference(q);
  // Company confidential: the distributor sees the kind of organisation, not who it is.
  const endUser = endUserForDistributor(q);
  const scrub = (t: string | null | undefined) => scrubForDistributor(t, q);
  const e = escapeHtml;
  const line = (label: string, value?: string | number | null) =>
    value ? `<tr><td style="padding:4px 14px 4px 0;color:#666">${label}</td><td style="padding:4px 0">${e(String(value))}</td></tr>` : "";

  const allItems = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  // Every requested line goes to MONT, Microsoft and Kaspersky included:
  // nothing prices a request from a portal SKU automatically, so leaving a
  // line out of the request left it unpriced forever.
  const items = allItems;
  const td = "padding:6px 10px;border:1px solid #ddd;vertical-align:top";
  const itemsTable = items.length
    ? `<table style="font-size:14px;border-collapse:collapse;margin:12px 0;width:100%">
        <thead><tr style="background:#f3f4f6">
          <th style="${td};text-align:left">#</th><th style="${td};text-align:left">Үйлдвэрлэгч</th>
          <th style="${td};text-align:left">Бүтээгдэхүүн / хувилбар</th><th style="${td};text-align:left">Лицензийн хэлбэр</th>
          <th style="${td};text-align:right">Тоо</th><th style="${td};text-align:left">Төрөл</th>
        </tr></thead>
        <tbody>${items
          .map((it, n) => {
            const g = guideFor(it.vendor);
            const unit = g?.families.find((f) => f.name === it.product)?.unit ?? g?.unit ?? "";
            const product = it.edition && g ? it.edition : [it.product, it.edition].filter(Boolean).join(" — ");
            return `<tr>
              <td style="${td}">${n + 1}</td>
              <td style="${td}">${e(g?.name ?? it.vendorName ?? it.vendor)}</td>
              <td style="${td}"><strong>${e(product)}</strong>${g ? `<br/><span style="color:#666;font-size:12px">${e(it.product)}</span>` : ""}${it.note ? `<br/><span style="color:#666;font-size:12px">${e(scrub(it.note))}</span>` : ""}</td>
              <td style="${td}">${e(it.model ?? "")}</td>
              <td style="${td};text-align:right">${it.qty ?? ""} ${e(unit)}</td>
              <td style="${td}">${it.purchase === "RENEWAL" ? "Сунгалт" : "Шинэ"}</td>
            </tr>`;
          })
          .join("")}</tbody></table>`
    : "";

  const microsoft = allItems.some((i) => i.vendor === "microsoft") || /microsoft/i.test(q.vendor ?? "");
  const who = distributorRecipients(auto, { microsoft });
  await sendEmail({
    to: who.to,
    sign: "person",
    cc: [...who.cc, RFQ_REPLY_TO],
    replyTo: RFQ_REPLY_TO,
    subject: `Үнийн санал хүсэх — ${company.legalName || "Нүүл Дижитал ХХК"} (${DEALER_CODE}) — ${ref}`,
    html: `
      <div style="font-family:sans-serif;max-width:640px;color:#111">
        <p>Сайн байна уу,</p>
        <p>${e(company.legalName || "Нүүл Дижитал ХХК")} (дилерийн код ${DEALER_CODE}) дараах лицензийн дилерийн үнийг ирүүлнэ үү.</p>
        ${itemsTable}
        <table style="font-size:14px;border-collapse:collapse;margin:12px 0">
          ${line("Лавлах дугаар", ref)}
          ${items.length ? "" : line("Бүтээгдэхүүн", q.products)}
          ${items.length ? "" : line("Үйлдвэрлэгч", q.vendor)}
          ${items.length ? "" : line("Хэрэглэгч / төхөөрөмжийн тоо", q.seats)}
          ${items.length ? "" : line("Хугацаа", q.term)}
          ${line("Байгууллагын төрөл", orgTypeLabel(q.orgType))}
          ${line("Худалдан авалт", q.purchaseType ? PURCHASE[q.purchaseType] ?? q.purchaseType : null)}
          ${line("Одоогийн лиценз", scrub(q.existingLicense))}
          ${line("Хэзээ хэрэгтэй", q.neededBy)}
          ${line("Эцсийн хэрэглэгч", endUser.name)}
          ${line("Эцсийн хэрэглэгчийн ТТД", endUser.regNumber)}
          ${line("Худалдан авалтын хэлбэр", q.procurement === "TENDER" ? "Тендер" : q.procurement === "DIRECT" ? "Шууд" : null)}
        </table>
        ${q.message ? `<p style="color:#666;margin-bottom:4px">Эцсийн хэрэглэгчийн тайлбар:</p><div style="white-space:pre-line;background:#f3f4f6;border-radius:10px;padding:10px 12px">${e(scrub(q.message))}</div>` : ""}
        <p style="margin:22px 0"><a href="${distributorUrl(q.id)}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Үнэ оруулах эсвэл тодруулга асуух</a></p>
        <p style="color:#444;font-size:13px">Дээрх холбоосоор үнээ оруулбал эцсийн хэрэглэгчид үнийн санал автоматаар очно. Тодруулах зүйл байвал тэнд бичихэд эцсийн хэрэглэгч рүү шууд илгээгдэж, хариулт нь танд ирнэ. Энэ имэйлд (${RFQ_REPLY_TO}) хариу бичиж ч болно.</p>
      </div>`,
  });

  await db.softwareQuote.update({
    where: { id: q.id },
    data: { stage: "RFQ_SENT", rfqSentAt: new Date(), rfqAlertedAt: null },
  });
  await logActivity({
    action: "UPDATE",
    entity: "SoftwareQuote",
    entityId: q.id,
    summary: `${opts.by === "admin" ? "Гараар" : "Автоматаар"} дистрибьютороос үнэ асуусан (${ref}) → ${who.to.join(", ")}${who.cc.length ? ` (cc ${who.cc.join(", ")})` : ""}`,
  });
  return { sent: true };
}

export type DistributorLine = {
  name: string;
  seats: number;
  termMonths: number;
  /** Distributor cost for ONE seat for the term. */
  cost: number;
  currency: "USD" | "MNT";
  /** Overrides the default margin for this line. */
  marginPct?: number | null;
  /** Distributor's part number (e.g. CFQ7TTC0LGTX-0004-P1YY) — for ordering and the catalogue. */
  partNumber?: string | null;
  /** Distributor service fee on top of cost, % (MONT's "Service fee 1%"). */
  feePct?: number | null;
};

export type PricedLine = DistributorLine & {
  unitMnt: number | null;
  amountMnt: number | null;
  /** Comparison with the vendor's own public list price, when we know it. */
  list?: ListCheck | null;
};

/**
 * Preview: what each distributor line sells for after FX buffer, markup
 * (SKU → bulk → vendor → default) and VAT, then lifted to the per-quotation
 * profit floor.
 */
export async function priceDistributorLines(lines: DistributorLine[], vendorSlug?: string): Promise<PricedLine[]> {
  const settings = await readPricingSettings();
  const base = lines.map((l) => {
    const p = priceProduct(
      { costPrice: l.cost * (1 + (l.feePct ?? 0) / 100), costCurrency: l.currency, marginPct: l.marginPct ?? null, priceMntOverride: null },
      settings,
      { vendorSlug, seats: l.seats }
    );
    return { ...l, unitMnt: p?.unitMnt ?? 0, costMnt: p?.costMnt ?? null, ok: p != null };
  });
  if (base.some((b) => !b.ok)) {
    return base.map(({ ok, costMnt: _c, ...l }) => ({ ...l, unitMnt: ok ? l.unitMnt : null, amountMnt: ok ? l.unitMnt * l.seats : null }));
  }
  return applyProfitFloor(base, settings).map(({ ok: _o, costMnt, ...l }) => ({
    ...l,
    unitMnt: l.unitMnt,
    amountMnt: l.unitMnt * l.seats,
    list: checkAgainstList({
      name: l.name,
      vendor: vendorSlug,
      termMonths: l.termMonths,
      unitMnt: l.unitMnt,
      costMnt,
      usdRate: settings.usdRate,
      taxPct: LIST_TAX_PCT,
    }),
  }));
}

/** Lines priced above the vendor's own list price (plus the tax uplift). */
export function overListLines(lines: PricedLine[]): PricedLine[] {
  return lines.filter((l) => l.list?.status === "over");
}

export function listCheckText(l: PricedLine): string | null {
  return listCheckMessage(l.list ?? null);
}

function skuFor(vendorSlug: string, name: string, termMonths: number): string {
  const base = `${vendorSlug}-${name}`
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "item"}-${termMonths <= 0 ? "perp" : termMonths === 12 ? "y" : `${termMonths}m`}`;
}

/**
 * Turn a distributor's reply into a quotation for the buyer.
 * Refuses if any line cannot be priced (e.g. a USD cost with no rate set).
 */
export async function quoteFromDistributor(
  quoteId: string,
  lines: DistributorLine[],
  opts: { saveAsSku?: boolean; vendorSlug?: string; distributorValidUntil?: string | null } = {}
): Promise<SoftwareQuote> {
  const q = await db.softwareQuote.findUnique({ where: { id: quoteId } });
  if (!q) throw new Error("Хүсэлт олдсонгүй");
  if (!lines.length) throw new Error("Дор хаяж нэг мөр оруулна уу");

  const vendorSlugForPrice = opts.vendorSlug || q.vendor?.split(",")[0]?.trim().toLowerCase() || undefined;
  const priced = await priceDistributorLines(lines, vendorSlugForPrice);
  if (priced.some((l) => l.unitMnt == null)) {
    throw new Error("Зарим мөрийн үнийг бодож чадсангүй — USD ханш тохируулсан эсэхийг шалгана уу");
  }

  const vendorSlug = opts.vendorSlug || q.vendor?.split(",")[0]?.trim().toLowerCase() || "other";
  const items: QuotedItem[] = priced.map((l) => ({
    sku: skuFor(vendorSlug, l.name, l.termMonths),
    name: l.name,
    vendorSlug,
    seats: l.seats,
    termMonths: l.termMonths,
    unitMnt: l.unitMnt!,
    amountMnt: l.amountMnt!,
  }));
  const totalMnt = items.reduce((s, i) => s + i.amountMnt, 0);
  const profile = await getCompanyProfile();
  // Never promise a price longer than the distributor holds theirs.
  let validUntil = new Date(Date.now() + profile.quoteValidDays * 86_400_000);
  if (opts.distributorValidUntil) {
    const dist = new Date(`${opts.distributorValidUntil}T23:59:59+08:00`);
    if (!Number.isNaN(dist.getTime()) && dist < validUntil) validUntil = dist;
  }
  const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  const updated = await db.softwareQuote.update({
    where: { id: q.id },
    data: {
      quoteNumber: q.quoteNumber ?? `NQ-${ymd}-${q.id.slice(-4).toUpperCase()}`,
      accessToken: q.accessToken ?? randomBytes(18).toString("base64url"),
      quotedItems: items as unknown as Prisma.InputJsonValue,
      distributorItems: lines as unknown as Prisma.InputJsonValue,
      distributorRepliedAt: q.distributorRepliedAt ?? new Date(),
      totalMnt,
      validUntil,
      followUpSentAt: null,
      stage: "QUOTED",
      status: "CONTACTED",
    },
  });

  await sendQuotationEmails(updated, items, totalMnt, validUntil);

  if (opts.saveAsSku) {
    for (const l of lines) {
      // The distributor's part number is the stable key when we have it.
      const sku = l.partNumber
        ? `${vendorSlug}-${l.partNumber}`.toLowerCase().replace(/[^a-z0-9-]+/g, "-")
        : skuFor(vendorSlug, l.name, l.termMonths);
      const cost = l.cost * (1 + (l.feePct ?? 0) / 100);
      await db.softwareProduct.upsert({
        where: { sku },
        update: { costPrice: cost, costCurrency: l.currency, marginPct: l.marginPct ?? null },
        create: {
          sku,
          vendorSlug,
          name: l.name,
          termMonths: l.termMonths,
          costPrice: cost,
          costCurrency: l.currency,
          marginPct: l.marginPct ?? null,
        },
      });
    }
  }

  await logActivity({
    action: "UPDATE",
    entity: "SoftwareQuote",
    entityId: q.id,
    summary: `Дистрибьюторын үнээр санал илгээсэн ${updated.quoteNumber}: ${totalMnt.toLocaleString("mn-MN")}₮${opts.saveAsSku ? " (каталогт нэмсэн)" : ""}`,
  });
  return updated;
}
