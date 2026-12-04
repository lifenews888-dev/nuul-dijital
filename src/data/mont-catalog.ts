/**
 * Typed view over the MONT Tech reseller catalogue (src/data/mont-catalog.json —
 * the single copy of the data, also used by the licence request picker in
 * src/data/license-guide.ts).
 *
 * Public pages may show: title, intro and each line's name / desc / sectors.
 * Everything else (detail, trigger, buyer, question, poc, watch) is internal
 * sales guidance — admin only. SKU, edition, availability and licensing are
 * always confirmed with MONT before a quotation.
 */
import montCatalog from "@/data/mont-catalog.json";

export type MontProductLine = {
  name: string;
  /** Customer-facing one-liner. */
  desc: string;
  /** Sectors it suits — customer-facing. */
  sectors: string;
  /** Internal: what to check before quoting. */
  detail: string;
};

export type MontPage = {
  /**
   * Stable id: vendor slug + its 1-based position among that vendor's pages
   * (microsoft-1, microsoft-2…). Names the catalogue picture
   * (/media/catalog/<key>.webp|.jpg) and the admin presentation.
   */
  key: string;
  /** Our vendor slug in src/data/software.ts. */
  vendorSlug: string;
  vendorName: string;
  /** MONT category id — see MONT_CATEGORIES. */
  category: number;
  title: string;
  intro: string;
  lines: MontProductLine[];
  /** Internal: the buying signal to listen for. */
  trigger: string;
  /** Internal: who signs off. */
  buyer: string;
  /** Internal: the discovery question to ask. */
  question: string;
  /** Internal: how to run a demo / proof of concept. */
  poc: string;
  /** Internal: what to watch for when quoting. */
  watch: string;
  /** Internal: official vendor documentation links to verify against. */
  sources: string[];
};

export type MontCategory = {
  id: number;
  title: string;
  mn: string;
  /** What the customer needs in this category. */
  need?: string;
  /** Vendors MONT carries in this category. */
  vendors?: string;
};

type RawPage = {
  vendor: string;
  slug: string;
  cat: number;
  title: string;
  intro: string;
  products: MontProductLine[];
  trigger: string;
  buyer: string;
  question: string;
  poc: string;
  watch: string;
  sources?: string[];
};

const raw = montCatalog as { updated: string; categories: MontCategory[]; pages: RawPage[] };

export const MONT_CATALOG_EDITION = raw.updated;

export const MONT_CATEGORIES: MontCategory[] = raw.categories;

const seen = new Map<string, number>();

export const MONT_PAGES: MontPage[] = raw.pages.map((p) => ({
  key: `${p.slug}-${seen.set(p.slug, (seen.get(p.slug) ?? 0) + 1).get(p.slug)}`,
  vendorSlug: p.slug,
  vendorName: p.vendor,
  category: p.cat,
  title: p.title,
  intro: p.intro,
  lines: p.products,
  trigger: p.trigger,
  buyer: p.buyer,
  question: p.question,
  poc: p.poc,
  watch: p.watch,
  sources: p.sources ?? [],
}));

export const montPagesForVendor = (slug: string): MontPage[] =>
  MONT_PAGES.filter((p) => p.vendorSlug === slug);

export const montCategory = (id: number): MontCategory | undefined =>
  MONT_CATEGORIES.find((c) => c.id === id);

/** Catalogue picture for a page — webp for the site, jpg for PowerPoint. */
export const montPageImage = (key: string, format: "webp" | "jpg" = "webp") => `/media/catalog/${key}.${format}`;

export const montPageByKey = (key: string): MontPage | undefined => MONT_PAGES.find((p) => p.key === key);
