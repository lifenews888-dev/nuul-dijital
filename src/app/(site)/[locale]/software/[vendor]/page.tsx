import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { findVendor, categoriesForVendor } from "@/data/software";
import { getSoftwareCatalogue } from "@/lib/content";
import { PageHeader } from "@/components/shared/page-header";
import { CTASection } from "@/components/sections/cta-section";
import { Reveal } from "@/components/motion/reveal";
import { MediaShowcase } from "@/components/shared/media-showcase";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";
import { getVendorOffers } from "@/lib/licensing/catalog";
import { LicenseConfigurator } from "@/components/software/license-configurator";
import { TrustStrip } from "@/components/software/trust-strip";
import { OfficialLicenceSection } from "@/components/software/official-licence";
import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig } from "@/lib/site";
import { montPageImage, montPagesForVendor } from "@/data/mont-catalog";
import { faqForVendor, faqJsonLd, hasVendorFaq } from "@/data/product-faq";
import { FaqAccordion } from "@/components/sections/faq-accordion";

export async function generateStaticParams() {
  const { vendors } = await getSoftwareCatalogue();
  return vendors.map((v) => ({ vendor: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ vendor: string }>;
}): Promise<Metadata> {
  const { vendor } = await params;
  const { vendors } = await getSoftwareCatalogue();
  const v = findVendor(vendors, vendor);
  if (!v) return {};
  return buildMetadata({
    title: `${v.name} лиценз Монголд`,
    description: v.description,
    path: `/software/${v.slug}`,
    keywords: [`${v.name} лиценз`, `${v.name} Монгол`, "программ хангамжийн лиценз"],
  });
}

export default async function SoftwareVendorPage({
  params,
}: {
  params: Promise<{ locale: string; vendor: string }>;
}) {
  const { locale, vendor } = await params;
  setRequestLocale(locale);
  const catalogue = await getSoftwareCatalogue();
  const v = findVendor(catalogue.vendors, vendor);
  if (!v) notFound();
  const categories = categoriesForVendor(catalogue.categories, v.slug);
  const offers = await getVendorOffers(v.slug);
  const priced = offers.filter((o) => o.unitMnt != null);
  // Product lines from the distributor's portfolio: what each line does and
  // which sectors it suits. Internal quoting notes stay in the admin guide.
  const lines = montPagesForVendor(v.slug);
  const faq = faqForVendor(v.slug);

  return (
    <>
      <PageHeader
        label={v.tagline}
        title={
          <>
            {v.name} <span className="text-gradient-accent">лиценз</span>
          </>
        }
        description={v.description}
      />

      <section className="container-wide">
        <Link
          href="/software"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Бүх үйлдвэрлэгч
        </Link>
      </section>

      {offers.length > 0 && (
        <section className="container-wide pt-10">
          <LicenseConfigurator offers={offers} vendorName={v.name} />
          <TrustStrip className="mt-6" />
          {priced.length > 0 && (
            <JsonLd
              data={{
                "@context": "https://schema.org",
                "@type": "ItemList",
                name: `${v.name} лиценз — үнэ`,
                itemListElement: priced.map((o, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  item: {
                    "@type": "Product",
                    name: o.edition ? `${o.name} ${o.edition}` : o.name,
                    brand: { "@type": "Brand", name: v.name },
                    sku: o.sku,
                    ...(o.image ? { image: o.image } : {}),
                    offers: {
                      "@type": "Offer",
                      price: o.unitMnt,
                      priceCurrency: "MNT",
                      availability: "https://schema.org/InStock",
                      url: `${siteConfig.url}/software/${v.slug}?sku=${encodeURIComponent(o.sku)}`,
                      seller: { "@type": "Organization", name: siteConfig.name },
                    },
                  },
                })),
              }}
            />
          )}
        </section>
      )}

      <section className="container-wide py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <MediaShowcase
              image={v.image}
              gallery={v.gallery}
              videoUrl={v.videoUrl}
              title={v.name}
              className="mb-12 flex flex-col gap-5"
            />

            {lines.length > 0 ? (
              <>
                <h2 className="text-2xl font-bold tracking-tight">Бүтээгдэхүүний шугам</h2>
                <div className="mt-6 flex flex-col gap-10">
                  {lines.map((group, gi) => (
                    <div key={group.title}>
                      {/* One picture per product-line group (public/media/catalog/<key>.webp,
                          the same art the catalogue page and decks use). */}
                      <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-3xl border border-fg/10 bg-fg/[0.03]">
                        <Image
                          src={montPageImage(group.key)}
                          alt={group.title}
                          fill
                          sizes="(min-width: 1024px) 760px, 100vw"
                          className="object-cover"
                          priority={gi === 0 && !v.image && !(v.gallery && v.gallery.length)}
                        />
                      </div>
                      <h3 className="text-lg font-semibold">{group.title}</h3>
                      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {group.intro}
                      </p>
                      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                        {group.lines.map((line, i) => (
                          <Reveal key={line.name} delay={(i % 4) * 0.04}>
                            <li className="h-full rounded-2xl border border-fg/10 bg-card px-4 py-3.5">
                              <div className="flex items-start gap-2.5">
                                <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                                <div>
                                  <div className="text-sm font-semibold text-foreground">
                                    {line.name}
                                  </div>
                                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                    {line.desc}
                                  </p>
                                  {line.sectors && (
                                    <p className="mt-2 text-xs text-muted-foreground/80">
                                      <span className="font-medium text-foreground/70">Тохирох салбар:</span>{" "}
                                      {line.sectors}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </li>
                          </Reveal>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold tracking-tight">Бүтээгдэхүүн</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {v.products.map((p, i) => (
                    <Reveal key={p} delay={(i % 4) * 0.04}>
                      <li className="flex items-start gap-2.5 rounded-2xl border border-fg/10 bg-card px-4 py-3">
                        <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                        <span className="text-sm text-muted-foreground">{p}</span>
                      </li>
                    </Reveal>
                  ))}
                </ul>
              </>
            )}

            {v.editions && (
              <>
                <h2 className="mt-14 text-2xl font-bold tracking-tight">Лицензийн хувилбар</h2>
                {/* One shared note rather than the same sentence repeated under
                    each edition — until we carry real per-edition detail, saying
                    it once reads as considered instead of padded. */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {v.editions.map((e) => (
                    <span
                      key={e}
                      className="rounded-full border border-fg/10 bg-card px-4 py-2 text-sm font-medium"
                    >
                      {e}
                    </span>
                  ))}
                </div>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Хувилбарууд эрхийн түвшин, хэрэглэгчийн тоо, нэмэлт боломжоороо ялгаатай.
                  Танай багт аль нь тохирохыг үнийн саналын хамт зөвлөнө.
                </p>
              </>
            )}

            {categories.length > 0 && (
              <>
                <h2 className="mt-14 text-2xl font-bold tracking-tight">
                  Хамрах чиглэл{" "}
                  <span className="text-muted-foreground">({categories.length})</span>
                </h2>
                <div className="mt-6 flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/software/category/${c.slug}`}
                      className="rounded-full border border-fg/10 bg-fg/[0.03] px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-fg/25 hover:text-foreground"
                    >
                      {c.title}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            {v.priceMnt != null && (
              <div className="mb-5 rounded-3xl border border-accent/25 bg-accent/[0.07] p-6">
                <div className="text-3xl font-bold text-accent">
                  {v.priceMnt.toLocaleString("mn-MN")}₮
                </div>
                {v.priceNote && (
                  <p className="mt-1 text-sm text-muted-foreground">{v.priceNote}</p>
                )}
              </div>
            )}

            <div className="rounded-3xl border border-fg/10 bg-fg/[0.02] p-6">
              <h3 className="font-semibold">Хэнд тохиромжтой вэ</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.audience}</p>
            </div>

            <div className="mt-5 flex flex-col gap-3">
              {/* The label carries the vendor's name, and Button is nowrap by
                  default, so a long one ("Admin by Request лицензийн үнийн
                  санал") could not shrink and pushed the page sideways on a
                  phone. Let it wrap and let the button grow to fit. */}
              <Button
                asChild
                variant="gradient"
                className="h-auto min-h-11 whitespace-normal py-2.5 text-center"
              >
                <Link href={`/software/request?vendor=${v.slug}`}>
                  {v.name} лицензийн үнийн санал <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/contact">Зөвлөгөө авах</Link>
              </Button>
            </div>

            <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
              Дурдсан бүтээгдэхүүний нэр, барааны тэмдэг нь тухайн эрх эзэмшигчийн өмч юм. Nuul
              Digital нь эдгээр лицензийг албан ёсны дистрибьюторын сувгаар нийлүүлнэ.
            </p>
          </aside>
        </div>
      </section>

      <section className="container-wide pb-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-2xl font-bold tracking-tight">Түгээмэл асуулт</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {hasVendorFaq(v.slug)
                ? `${v.name}-ийн лиценз, хувилбарын талаар хамгийн их асуудаг асуултууд. Хариултыг үйлдвэрлэгчийн албан ёсны баримт бичигт тулгуурлан бэлтгэсэн.`
                : "Лиценз захиалах, төлөх, сунгах талаар хамгийн их асуудаг асуултууд."}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Хариулт олдсонгүй юу?{" "}
              <Link href="/contact" className="font-medium text-foreground underline-offset-4 hover:underline">
                Бидэнтэй холбогдоорой
              </Link>
            </p>
          </div>
          <FaqAccordion faqs={faq.map((f) => ({ question: f.q, answer: f.a, category: f.product ?? "" }))} />
        </div>
        <JsonLd data={faqJsonLd(faq)} />
      </section>

      <OfficialLicenceSection />

      <CTASection />
    </>
  );
}
