import { ArrowRight } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSoftwareCatalogue } from "@/lib/content";
import { getLicenseOffers } from "@/lib/licensing/catalog";
import { formatMnt, termLabel } from "@/lib/licensing/price";
import { PageHeader } from "@/components/shared/page-header";
import { CTASection } from "@/components/sections/cta-section";
import { TrustStrip } from "@/components/software/trust-strip";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Программ хангамжийн лицензийн үнэ",
  description:
    "Microsoft 365, Kaspersky болон бусад лицензийн шууд үнэ — НӨАТ орсон, төгрөгөөр. Онлайнаар захиалж QPay-ээр төлөх, эсвэл албан үнийн санал татах.",
  path: "/software/pricing",
  keywords: ["лицензийн үнэ", "Microsoft 365 үнэ", "Kaspersky үнэ", "программ хангамж үнэ Монгол"],
});

/**
 * The whole priced catalogue on one page: scannable by a buyer, readable by a
 * search engine, linkable from the AI assistant. Each row deep-links to the
 * vendor page with the SKU preselected.
 */
export default async function SoftwarePricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [offers, { vendors }] = await Promise.all([getLicenseOffers(), getSoftwareCatalogue()]);
  const vendorName = new Map(vendors.map((v) => [v.slug, v.name]));
  const groups = new Map<string, typeof offers>();
  for (const o of offers) {
    const list = groups.get(o.vendorSlug) ?? [];
    list.push(o);
    groups.set(o.vendorSlug, list);
  }

  return (
    <>
      <PageHeader
        label="Үнийн жагсаалт"
        title={
          <>
            Лицензийн <span className="text-gradient-accent">шууд үнэ</span>
          </>
        }
        description="Үнэ НӨАТ орсон, нэг хэрэглэгч (төхөөрөмж) нэг хугацаанд. Сонгоод шууд захиалах, эсвэл албан үнийн санал татаж аваарай. Жагсаалтад байхгүй бүтээгдэхүүнд 24 цагийн дотор үнийн санал илгээнэ."
      />

      <section className="container-wide">
        <TrustStrip />
      </section>

      <section className="container-wide py-14">
        {groups.size === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-card p-10 text-center">
            <p className="text-muted-foreground">Үнийн жагсаалт удахгүй нэмэгдэнэ. Одоогоор үнийн санал хүснэ үү.</p>
            <Button asChild variant="gradient" className="mt-6">
              <Link href="/software/request">
                Үнийн санал авах <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-12">
            {[...groups.entries()].map(([slug, list]) => (
              <div key={slug}>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-2xl font-bold tracking-tight">{vendorName.get(slug) ?? slug}</h2>
                  <Link href={`/software/${slug}`} className="text-sm text-accent hover:underline">
                    Дэлгэрэнгүй →
                  </Link>
                </div>
                <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">Бүтээгдэхүүн</th>
                        <th className="px-4 py-3 font-medium">Хугацаа</th>
                        <th className="px-4 py-3 text-right font-medium">Үнэ / хэрэглэгч</th>
                        <th className="px-4 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {list.map((o) => (
                        <tr key={o.sku} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {o.image && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={o.image} alt="" className="size-10 shrink-0 rounded-lg object-cover" loading="lazy" />
                              )}
                              <div>
                            <div className="font-medium">{o.edition ? `${o.name} ${o.edition}` : o.name}</div>
                            {o.description && (
                              <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{o.description}</div>
                            )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{termLabel(o.termMonths)}</td>
                          <td className="px-4 py-3 text-right font-semibold">
                            {o.unitMnt != null ? formatMnt(o.unitMnt) : <span className="font-normal text-muted-foreground">Үнийн санал</span>}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Link
                              href={`/software/${slug}?sku=${encodeURIComponent(o.sku)}`}
                              className="whitespace-nowrap text-accent hover:underline"
                            >
                              {o.instantBuy ? "Захиалах" : "Санал авах"}
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          Үнэ валютын ханш, дистрибьюторын үнийн өөрчлөлтөөр шинэчлэгдэж болно; захиалга хийх үеийн үнэ мөрдөгдөнө.
          Дурдсан бүтээгдэхүүний нэр, барааны тэмдэг нь тухайн эрх эзэмшигчийн өмч юм.
        </p>
      </section>

      <CTASection />
    </>
  );
}
