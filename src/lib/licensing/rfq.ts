import { randomBytes } from "node:crypto";
import type { Prisma, SoftwareQuote } from "@prisma/client";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { escapeHtml, sendEmail } from "@/lib/mail";
import { siteConfig } from "@/lib/site";
import { getCompanyProfile } from "@/lib/company-profile";
import { getAutomationSettings } from "@/lib/licensing/automation";
import { readPricingSettings } from "@/lib/licensing/pricing";
import { applyProfitFloor, priceProduct } from "@/lib/licensing/price";
import { checkAgainstList, listCheckMessage, type ListCheck } from "@/data/list-prices";
import { sendQuotationEmails, type QuotedItem } from "@/lib/licensing/quotes";
import { distributorUrl } from "@/lib/licensing/clarify";
import { guideFor, orgTypeLabel, rfqItems, type RequestedItem } from "@/data/license-guide";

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
  const e = escapeHtml;
  const line = (label: string, value?: string | number | null) =>
    value ? `<tr><td style="padding:4px 14px 4px 0;color:#666">${label}</td><td style="padding:4px 0">${e(String(value))}</td></tr>` : "";

  const allItems = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  // Microsoft and Kaspersky are priced from the MONT portal: a line whose
  // portal price is already loaded as a SKU stays out of the automatic
  // request. A line with no SKU yet still goes to MONT, otherwise nobody
  // would price it. When the admin presses the button, everything goes.
  let items = allItems;
  if (opts.by !== "admin") {
    const portal = allItems.filter((i) => !rfqItems([i]).length);
    const skus = portal.length
      ? await db.softwareProduct
          .findMany({ where: { active: true, vendorSlug: { in: [...new Set(portal.map((l) => l.vendor))] } } })
          .catch(() => [])
      : [];
    items = allItems.filter((i) => rfqItems([i]).length || !skus.some((p) => skuMatchesItem(p, i)));
  }
  if (allItems.length && !items.length) {
    await logActivity({
      action: "UPDATE",
      entity: "SoftwareQuote",
      entityId: q.id,
      summary: "Бүх мөр MONT порталын үнэтэй (Microsoft/Kaspersky) — RFQ илгээгээгүй, SKU үнээр санал гаргана",
    });
    return { sent: false, reason: "portal" };
  }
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
              <td style="${td}"><strong>${e(product)}</strong>${g ? `<br/><span style="color:#666;font-size:12px">${e(it.product)}</span>` : ""}${it.note ? `<br/><span style="color:#666;font-size:12px">${e(it.note)}</span>` : ""}</td>
              <td style="${td}">${e(it.model ?? "")}</td>
              <td style="${td};text-align:right">${it.qty ?? ""} ${e(unit)}</td>
              <td style="${td}">${it.purchase === "RENEWAL" ? "Сунгалт" : "Шинэ"}</td>
            </tr>`;
          })
          .join("")}</tbody></table>`
    : "";

  await sendEmail({
    to: auto.distributorEmails,
    cc: RFQ_REPLY_TO,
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
          ${line("Одоогийн лиценз", q.existingLicense)}
          ${line("Хэзээ хэрэгтэй", q.neededBy)}
          ${line("Эцсийн хэрэглэгч", q.company)}
          ${line("Эцсийн хэрэглэгчийн ТТД", q.regNumber)}
          ${line("Худалдан авалтын хэлбэр", q.procurement === "TENDER" ? "Тендер" : q.procurement === "DIRECT" ? "Шууд" : null)}
        </table>
        ${q.message ? `<p style="color:#666;margin-bottom:4px">Эцсийн хэрэглэгчийн тайлбар:</p><div style="white-space:pre-line;background:#f3f4f6;border-radius:10px;padding:10px 12px">${e(q.message)}</div>` : ""}
        <p style="margin:22px 0"><a href="${distributorUrl(q.id)}" style="background:#2563EB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Үнэ оруулах эсвэл тодруулга асуух</a></p>
        <p style="color:#444;font-size:13px">Дээрх холбоосоор үнээ оруулбал эцсийн хэрэглэгчид үнийн санал автоматаар очно. Тодруулах зүйл байвал тэнд бичихэд эцсийн хэрэглэгч рүү шууд илгээгдэж, хариулт нь танд ирнэ. Энэ имэйлд (${RFQ_REPLY_TO}) хариу бичиж ч болно.</p>
        <p>Хүндэтгэсэн,<br/>${e(company.legalName || "Нүүл Дижитал ХХК")}<br/>${siteConfig.phone}</p>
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
    summary: `${opts.by === "admin" ? "Гараар" : "Автоматаар"} дистрибьютороос үнэ асуусан (${ref}) → ${auto.distributorEmails.join(", ")}`,
  });
  return { sent: true };
}

/** Same rule the admin page uses to show portal SKU matches. */
export function skuMatchesItem(p: { name: string; edition: string | null; vendorSlug: string }, r: RequestedItem): boolean {
  if (p.vendorSlug !== r.vendor) return false;
  const full = `${p.name} ${p.edition ?? ""}`.toLowerCase().trim();
  const want = (r.edition || r.product || "").toLowerCase().trim();
  return Boolean(want) && (full.includes(want) || want.includes(full));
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
      { costPrice: l.cost, costCurrency: l.currency, marginPct: l.marginPct ?? null, priceMntOverride: null },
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
      taxPct: settings.vatPct,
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
  return `${base || "item"}-${termMonths === 12 ? "y" : `${termMonths}m`}`;
}

/**
 * Turn a distributor's reply into a quotation for the buyer.
 * Refuses if any line cannot be priced (e.g. a USD cost with no rate set).
 */
export async function quoteFromDistributor(
  quoteId: string,
  lines: DistributorLine[],
  opts: { saveAsSku?: boolean; vendorSlug?: string } = {}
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
  const validUntil = new Date(Date.now() + profile.quoteValidDays * 86_400_000);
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
      const sku = skuFor(vendorSlug, l.name, l.termMonths);
      await db.softwareProduct.upsert({
        where: { sku },
        update: { costPrice: l.cost, costCurrency: l.currency, marginPct: l.marginPct ?? null },
        create: {
          sku,
          vendorSlug,
          name: l.name,
          termMonths: l.termMonths,
          costPrice: l.cost,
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
