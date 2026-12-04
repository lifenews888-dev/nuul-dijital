import { setRequestLocale } from "next-intl/server";
import { catalogueStats } from "@/data/software";
import { MONT_CATALOG_EDITION, MONT_CATEGORIES, MONT_PAGES, montPageImage } from "@/data/mont-catalog";
import { getSoftwareCatalogue } from "@/lib/content";
import { getLicenseOffers } from "@/lib/licensing/catalog";
import { CatalogBook, type BookChapter } from "@/components/software/catalog-book";
import { CatalogBrowser } from "@/components/software/catalog-browser";
import { CTASection } from "@/components/sections/cta-section";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Програм хангамжийн каталог",
  description:
    "Nuul Digital-ийн албан ёсны програм хангамжийн каталог: 8 бүлэг, 36 үйлдвэрлэгч, 200 гаруй бүтээгдэхүүн. Хайж олоод үнийн санал аваарай, PDF болгон хэвлэж болно.",
  path: "/software/catalog",
  keywords: ["программ хангамжийн каталог", "лицензийн жагсаалт", "SIEM", "DLP", "XDR", "MDM", "Microsoft 365", "Kaspersky"],
});

/**
 * Plain-Mongolian chapter names. The distributor's own category labels mix
 * English and Mongolian for resellers; a customer reads these instead, with
 * the English category kept underneath as a subtitle.
 */
const CHAPTER_TITLES: Record<number, string> = {
  1: "Оффис ба бизнесийн програм",
  2: "Дизайн ба инженерчлэл",
  3: "Програм хөгжүүлэлт",
  4: "Кибер аюулгүй байдал",
  5: "Мэдээллийн хамгаалалт",
  6: "Хандалт ба эрхийн удирдлага",
  7: "Нөөцлөл, сэргээлт ба клауд",
  8: "Сүлжээ ба төхөөрөмж",
};

const CHAPTER_NEEDS: Record<number, string> = {
  1: "Имэйл, баримт бичиг, хамтын ажиллагаа болон бизнесийн процессын програмууд.",
  2: "График дизайн, CAD/BIM зураг төсөл, рендер, барилгын тооцооны програмууд.",
  3: "Төсөл, код, тест болон аюулгүй хөгжүүлэлтийн хэрэгслүүд.",
  4: "Компьютер, сервер, сүлжээг халдлагаас хамгаалж, эмзэг байдлыг илрүүлэх шийдлүүд.",
  5: "Нууц мэдээлэл алдагдахаас сэргийлж, хянах шийдлүүд.",
  6: "Хэн, ямар эрхээр систем рүү хандаж байгааг удирдах, хянах шийдлүүд.",
  7: "Өгөгдлөө нөөцлөх, гэмтлээс сэргээх, клауд дэд бүтцийн шийдлүүд.",
  8: "Сүлжээ, гар утас, төхөөрөмжийн тасралтгүй, найдвартай ажиллагааны шийдлүүд.",
};

export default async function SoftwareCatalogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [catalogue, offers] = await Promise.all([getSoftwareCatalogue(), getLicenseOffers()]);
  const stats = catalogueStats(catalogue);

  const known = new Set(catalogue.vendors.map((v) => v.slug));
  const minPrice = new Map<string, number>();
  for (const o of offers) {
    if (o.unitMnt == null) continue;
    const cur = minPrice.get(o.vendorSlug);
    if (cur == null || o.unitMnt < cur) minPrice.set(o.vendorSlug, o.unitMnt);
  }

  // Public fields only (title, intro, line name/desc/sectors) — the sales
  // guidance in the same data stays in the admin.
  const chapters: BookChapter[] = MONT_CATEGORIES.map((c) => ({
    id: c.id,
    title: CHAPTER_TITLES[c.id] ?? c.mn,
    subtitle: c.title,
    need: CHAPTER_NEEDS[c.id] ?? c.mn,
    entries: MONT_PAGES.filter((p) => p.category === c.id).map((p) => ({
      key: p.key,
      image: montPageImage(p.key),
      vendorSlug: p.vendorSlug,
      vendorName: p.vendorName,
      title: p.title,
      intro: p.intro,
      lines: p.lines.map((l) => ({ name: l.name, desc: l.desc, sectors: l.sectors })),
      hasPage: known.has(p.vendorSlug),
      fromMnt: minPrice.get(p.vendorSlug) ?? null,
    })),
  })).filter((c) => c.entries.length > 0);

  const vendorCount = new Set(MONT_PAGES.map((p) => p.vendorSlug)).size;
  const lineCount = MONT_PAGES.reduce((n, p) => n + p.lines.length, 0);

  return (
    <>
      <section className="container-wide pb-16 pt-32 lg:pt-36">
        <CatalogBook
          chapters={chapters}
          edition={MONT_CATALOG_EDITION}
          vendorCount={vendorCount}
          lineCount={lineCount}
        />
      </section>

      {/* The index at the back of the book: every category, by vendor */}
      <section className="no-print container-wide pb-24">
        <div className="mb-8 border-t border-fg/10 pt-12">
          <div className="font-mono text-xs uppercase tracking-[0.25em] text-accent-cyan">Индекс</div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">
            {stats.categories} ангиллаар хайх
          </h2>
          <p className="mt-2 text-muted-foreground">
            Хэрэгцээт шийдлийн төрлөөр нь {stats.vendors} үйлдвэрлэгчийг эрэмбэлэв.
          </p>
        </div>
        <CatalogBrowser catalogue={catalogue} />
      </section>

      <div className="no-print">
        <CTASection />
      </div>
    </>
  );
}
