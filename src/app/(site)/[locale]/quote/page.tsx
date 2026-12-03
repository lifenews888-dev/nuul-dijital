import { SectionReveal } from "@/components/motion/section-reveal";
import { getTranslations } from "next-intl/server";
import { getServices } from "@/lib/content";
import { PageHeader } from "@/components/shared/page-header";
import { QuoteWizard } from "@/components/forms/quote-wizard";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Үнийн санал авах",
  description:
    "Зорилго, шийдэл, дэд бүтэц, дэмжлэгээ хэдхэн алхамд сонгоод үе шаттай үнийн санал аваарай.",
  path: "/quote",
});

function normalizeDomain(raw: string): string {
  return raw
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .toLowerCase()
    .trim();
}

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string; journey?: string }>;
}) {
  const [{ domain, journey }, t, services] = await Promise.all([
    searchParams,
    getTranslations("pages.quote"),
    getServices(),
  ]);

  const initial = domain
    ? { domainStatus: "HAVE" as const, domainName: normalizeDomain(domain) }
    : undefined;

  return (
    <>
      <PageHeader
        label={t("label")}
        title={t.rich("title", { accent: (c) => <span className="text-gradient-accent">{c}</span> })}
        description={t("description")}
      />
      <SectionReveal motion="rise">
        <section className="container-wide pb-24">
          <div className="mx-auto max-w-4xl">
            <QuoteWizard initial={initial} journeyId={journey} services={services} />
          </div>
        </section>
      </SectionReveal>
    </>
  );
}
