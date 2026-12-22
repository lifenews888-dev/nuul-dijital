"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { CONTENT_TAG } from "@/lib/content";
import { str, optStr, num, bool, lines, requirePermission } from "@/lib/admin";
import { logActivity } from "@/lib/activity";

/**
 * Catalogue mutations — services, software vendors and software categories.
 *
 * These sit in their own file rather than the main actions module because the
 * catalogue is a distinct area with its own routes. Every write revalidates the
 * content tag, which is what flips the public pages from the bundled fallback
 * to the database rows.
 */

/**
 * Clearable optional text fields (image, videoUrl, priceNote) save as null when
 * emptied — `undefined` would make Prisma skip the column and keep the old value,
 * so a removed picture used to stay on the site.
 */

/** An empty numeric field means "no price", not zero. */
const optNum = (fd: FormData, k: string): number | null => {
  const raw = str(fd, k);
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

// ---------------- Services ----------------

export async function saveService(formData: FormData) {
  await requirePermission("content", "update");
  const id = optStr(formData, "id");
  const data = {
    slug: str(formData, "slug"),
    title: str(formData, "title"),
    short: str(formData, "short"),
    description: str(formData, "description"),
    features: lines(formData, "features"),
    deliverables: lines(formData, "deliverables"),
    icon: str(formData, "icon"),
    accent: optStr(formData, "accent"),
    image: optStr(formData, "image") ?? null,
    gallery: lines(formData, "gallery"),
    videoUrl: optStr(formData, "videoUrl") ?? null,
    priceMnt: optNum(formData, "priceMnt"),
    priceNote: optStr(formData, "priceNote") ?? null,
    featured: bool(formData, "featured"),
    order: num(formData, "order", 0),
    active: bool(formData, "active"),
  };
  const saved = id
    ? await db.service.update({ where: { id }, data })
    : await db.service.create({ data });
  await logActivity({
    action: id ? "UPDATE" : "CREATE",
    entity: "Service",
    entityId: saved.id,
    summary: `Үйлчилгээ: ${data.title}`,
  });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/services");
  redirect("/admin/catalogue/services");
}

export async function deleteService(formData: FormData) {
  await requirePermission("content", "delete");
  const id = str(formData, "id");
  await db.service.delete({ where: { id } });
  await logActivity({ action: "DELETE", entity: "Service", entityId: id, summary: "Үйлчилгээ устгасан" });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/services");
}

// ---------------- Software vendors ----------------

export async function saveSoftwareVendor(formData: FormData) {
  await requirePermission("content", "update");
  const id = optStr(formData, "id");
  const categorySlugs = formData.getAll("categories").map(String).filter(Boolean);
  const data = {
    slug: str(formData, "slug"),
    name: str(formData, "name"),
    tagline: str(formData, "tagline"),
    description: str(formData, "description"),
    products: lines(formData, "products"),
    editions: lines(formData, "editions"),
    audience: str(formData, "audience"),
    focus: str(formData, "focus"),
    icon: str(formData, "icon"),
    accent: optStr(formData, "accent"),
    image: optStr(formData, "image") ?? null,
    gallery: lines(formData, "gallery"),
    videoUrl: optStr(formData, "videoUrl") ?? null,
    priceMnt: optNum(formData, "priceMnt"),
    priceNote: optStr(formData, "priceNote") ?? null,
    featured: bool(formData, "featured"),
    priority: num(formData, "priority", 0),
    active: bool(formData, "active"),
  };
  const links = categorySlugs.map((slug) => ({ slug }));
  const saved = id
    ? // `set` replaces the links wholesale, so unticking a box removes it.
      await db.softwareVendor.update({ where: { id }, data: { ...data, categories: { set: links } } })
    : await db.softwareVendor.create({ data: { ...data, categories: { connect: links } } });
  await logActivity({
    action: id ? "UPDATE" : "CREATE",
    entity: "SoftwareVendor",
    entityId: saved.id,
    summary: `Үйлдвэрлэгч: ${data.name}`,
  });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/software");
  redirect("/admin/catalogue/software");
}

export async function deleteSoftwareVendor(formData: FormData) {
  await requirePermission("content", "delete");
  const id = str(formData, "id");
  await db.softwareVendor.delete({ where: { id } });
  await logActivity({
    action: "DELETE",
    entity: "SoftwareVendor",
    entityId: id,
    summary: "Үйлдвэрлэгч устгасан",
  });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/software");
}

// ---------------- Software categories ----------------

export async function saveSoftwareCategory(formData: FormData) {
  await requirePermission("content", "update");
  const id = optStr(formData, "id");
  const data = {
    slug: str(formData, "slug"),
    title: str(formData, "title"),
    description: str(formData, "description"),
    group: str(formData, "group"),
    order: num(formData, "order", 0),
    active: bool(formData, "active"),
  };
  const saved = id
    ? await db.softwareCategory.update({ where: { id }, data })
    : await db.softwareCategory.create({ data });
  await logActivity({
    action: id ? "UPDATE" : "CREATE",
    entity: "SoftwareCategory",
    entityId: saved.id,
    summary: `Ангилал: ${data.title}`,
  });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/categories");
  redirect("/admin/catalogue/categories");
}

export async function deleteSoftwareCategory(formData: FormData) {
  await requirePermission("content", "delete");
  const id = str(formData, "id");
  await db.softwareCategory.delete({ where: { id } });
  await logActivity({
    action: "DELETE",
    entity: "SoftwareCategory",
    entityId: id,
    summary: "Ангилал устгасан",
  });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/categories");
}

// ---------------- Priced licences (SKUs) ----------------

function licenseData(formData: FormData) {
  const term = num(formData, "termMonths", 12);
  return {
    sku: str(formData, "sku").replace(/\s+/g, "-").toLowerCase(),
    vendorSlug: str(formData, "vendorSlug"),
    name: str(formData, "name"),
    edition: optStr(formData, "edition") ?? null,
    description: optStr(formData, "description") ?? null,
    image: optStr(formData, "image") ?? null,
    termMonths: term === 1 ? 1 : Math.max(1, Math.round(term)),
    costPrice: optNum(formData, "costPrice"),
    costCurrency: str(formData, "costCurrency") === "MNT" ? "MNT" : "USD",
    marginPct: optNum(formData, "marginPct"),
    priceMntOverride: (() => {
      const v = optNum(formData, "priceMntOverride");
      return v == null ? null : Math.round(v);
    })(),
    minSeats: Math.max(1, num(formData, "minSeats", 1)),
    maxSeats: Math.max(1, num(formData, "maxSeats", 1000)),
    instantBuy: bool(formData, "instantBuy"),
    featured: bool(formData, "featured"),
    order: num(formData, "order", 0),
    active: bool(formData, "active"),
  };
}

export async function saveLicenseProduct(formData: FormData) {
  await requirePermission("content", "update");
  const id = optStr(formData, "id");
  const data = licenseData(formData);
  if (!data.sku || !data.vendorSlug || !data.name) throw new Error("SKU, үйлдвэрлэгч, нэр заавал");
  const saved = id
    ? await db.softwareProduct.update({ where: { id }, data })
    : await db.softwareProduct.create({ data });
  await logActivity({
    action: id ? "UPDATE" : "CREATE",
    entity: "SoftwareProduct",
    entityId: saved.id,
    summary: `Лиценз SKU: ${data.sku}`,
  });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/licenses");
  redirect("/admin/catalogue/licenses");
}

export async function deleteLicenseProduct(formData: FormData) {
  await requirePermission("content", "delete");
  const id = str(formData, "id");
  await db.softwareProduct.delete({ where: { id } });
  await logActivity({ action: "DELETE", entity: "SoftwareProduct", entityId: id, summary: "Лиценз SKU устгасан" });
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/licenses");
}

/**
 * Paste a distributor price list and update the whole catalogue in one go.
 *
 * One SKU per line, comma or tab separated:
 *   sku, vendorSlug, name, termMonths, cost, currency[, edition[, minSeats, maxSeats[, fixedPriceMnt[, quote]]]]
 * Existing SKUs get the new cost (name and term too); new ones are created
 * active. Lines that do not parse are reported back, not guessed at.
 *
 * The optional tail is for vendor list prices published before we know our
 * distributor cost: minSeats/maxSeats set the seat range, fixedPriceMnt pins
 * the per-seat price (VAT included; an empty cell clears a pinned price), and
 * "quote" sends buyers to a quotation instead of checkout.
 */
export async function importLicensePriceList(
  _prev: { ok: number; errors: string[] } | null,
  formData: FormData
): Promise<{ ok: number; errors: string[] }> {
  await requirePermission("content", "update");
  const rows = str(formData, "rows")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !/^sku[\s,\t]/i.test(l));

  let ok = 0;
  const errors: string[] = [];
  for (const [i, line] of rows.entries()) {
    const cells = line.split(/\t|,/).map((c) => c.trim());
    const [sku, vendorSlug, name, termRaw, costRaw, currencyRaw, edition, minRaw, maxRaw, fixedRaw, flag] = cells;
    const termMonths = Number(termRaw);
    const costPrice = Number(String(costRaw ?? "").replace(/[\s₮$]/g, ""));
    const costCurrency = (currencyRaw || "USD").toUpperCase();
    if (!sku || !vendorSlug || !name || !Number.isFinite(termMonths) || termMonths < 1 || !Number.isFinite(costPrice) || costPrice <= 0 || !["USD", "MNT"].includes(costCurrency)) {
      errors.push(`${i + 1}-р мөр: "${line.slice(0, 80)}"`);
      continue;
    }
    const int = (v?: string) => (v && /^\d+$/.test(v.replace(/\s/g, "")) ? Number(v.replace(/\s/g, "")) : null);
    const extra: { minSeats?: number; maxSeats?: number; priceMntOverride?: number | null; instantBuy?: boolean } = {};
    if (cells.length > 7) {
      const minSeats = int(minRaw);
      const maxSeats = int(maxRaw);
      if (minSeats != null) extra.minSeats = Math.max(1, minSeats);
      if (maxSeats != null) extra.maxSeats = Math.max(extra.minSeats ?? 1, maxSeats);
    }
    if (cells.length > 9) extra.priceMntOverride = int(fixedRaw);
    if (cells.length > 10) extra.instantBuy = !/^quote$/i.test(flag ?? "");
    const key = sku.replace(/\s+/g, "-").toLowerCase();
    await db.softwareProduct.upsert({
      where: { sku: key },
      update: { vendorSlug, name, termMonths, costPrice, costCurrency, ...(edition ? { edition } : {}), ...extra },
      create: { sku: key, vendorSlug, name, termMonths, costPrice, costCurrency, edition: edition || null, ...extra },
    });
    ok++;
  }
  if (ok) {
    await logActivity({
      action: "UPDATE",
      entity: "SoftwareProduct",
      summary: `Үнийн жагсаалт импортлосон: ${ok} SKU`,
    });
    revalidateTag(CONTENT_TAG);
    revalidatePath("/admin/catalogue/licenses");
  }
  return { ok, errors };
}

export async function saveLicensePricing(formData: FormData) {
  await requirePermission("settings", "update");
  const { PRICING_KEYS } = await import("@/lib/licensing/pricing");
  const { SETTINGS_TAG } = await import("@/lib/settings");
  for (const [field, key] of Object.entries(PRICING_KEYS)) {
    if (field === "vendorMargins") continue;
    const raw = str(formData, field);
    if (raw === "") continue;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) continue;
    await db.siteSetting.upsert({
      where: { key },
      update: { value: String(n) },
      create: { key, value: String(n) },
    });
  }
  // Per-vendor markups arrive as vm_<slug>; an empty field drops that vendor
  // back to the default.
  const vendorMargins: Record<string, number> = {};
  for (const [name, value] of formData.entries()) {
    if (!name.startsWith("vm_")) continue;
    const n = Number(String(value));
    if (String(value).trim() !== "" && Number.isFinite(n) && n >= 0) vendorMargins[name.slice(3)] = n;
  }
  if ([...formData.keys()].some((k) => k.startsWith("vm_"))) {
    const value = JSON.stringify(vendorMargins);
    await db.siteSetting.upsert({
      where: { key: PRICING_KEYS.vendorMargins },
      update: { value },
      create: { key: PRICING_KEYS.vendorMargins, value },
    });
  }
  await logActivity({ action: "UPDATE", entity: "SiteSetting", summary: "Лицензийн үнийн тохиргоо шинэчилсэн" });
  revalidateTag(SETTINGS_TAG);
  revalidateTag(CONTENT_TAG);
  revalidatePath("/admin/catalogue/licenses");
}

/** Saves the project-estimate rate card (admin → Үнэлгээний тариф). */
export async function saveEstimateRates(formData: FormData) {
  await requirePermission("settings", "update");
  const { DEFAULT_RATES, normalizeRates } = await import("@/lib/estimate");
  const { ESTIMATE_RATES_KEY, readEstimateRates } = await import("@/lib/estimate-rates");
  const { SETTINGS_TAG } = await import("@/lib/settings");
  if (str(formData, "reset") === "1") {
    await db.siteSetting.deleteMany({ where: { key: ESTIMATE_RATES_KEY } });
  } else {
    const current = await readEstimateRates();
    const n = (field: string, fallback: number) => {
      const v = Number(str(formData, field).replace(/[,\s]/g, ""));
      return Number.isFinite(v) && v >= 0 ? v : fallback;
    };
    const services = Object.fromEntries(
      Object.entries(current.services).map(([name, s], i) => [
        name,
        { base: n(`svc_${i}_base`, s.base), includes: formData.getAll(`svc_${i}_inc`).map(String) },
      ])
    );
    const next = normalizeRates({
      ...current,
      services,
      lightFeature: n("lightFeature", current.lightFeature),
      heavyFeature: n("heavyFeature", current.heavyFeature),
      heavyFeatures: formData.getAll("heavy").map(String),
      extraPage: n("extraPage", current.extraPage),
      pagesIncluded: n("pagesIncluded", current.pagesIncluded),
      branding: n("branding", current.branding),
      bundleDiscountPct: n("bundleDiscountPct", current.bundleDiscountPct),
      spreadPct: n("spreadPct", current.spreadPct),
      roundTo: n("roundTo", current.roundTo) || DEFAULT_RATES.roundTo,
    });
    const value = JSON.stringify(next);
    await db.siteSetting.upsert({
      where: { key: ESTIMATE_RATES_KEY },
      update: { value },
      create: { key: ESTIMATE_RATES_KEY, value },
    });
  }
  await logActivity({ action: "UPDATE", entity: "SiteSetting", summary: "Төслийн үнэлгээний тариф шинэчилсэн" });
  revalidateTag(SETTINGS_TAG);
  revalidatePath("/admin/catalogue/estimate-rates");
  revalidatePath("/admin/briefs");
}
