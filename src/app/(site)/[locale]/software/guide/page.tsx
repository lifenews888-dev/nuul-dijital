import { setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { CTASection } from "@/components/sections/cta-section";
import { SectionReveal } from "@/components/motion/section-reveal";
import { LicenseKnowledgeView } from "@/components/licensing/license-knowledge-view";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Лицензийн гарын авлага",
  description:
    "Байнгын ба захиалгат лиценз, OEM, шинэчлэл, хууль ёсны болгох (GGWA), CAL — ялгаа, онцлог, зөв сонгох арга энгийн тайлбартай.",
  path: "/software/guide",
});

export default async function LicenseGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHeader
        label="Гарын авлага"
        title="Лицензийн ялгааг энгийнээр"
        description="Лиценз бол программ биш, ашиглах эрх. Аль төрөл танд тохирох, яагаад гэдгийг эндээс ойлгоод, үлдсэнийг бидэнд даатгаарай."
      />
      <SectionReveal motion="rise">
        <div className="container-wide pb-24">
          <LicenseKnowledgeView audience="public" />
        </div>
      </SectionReveal>
      <SectionReveal motion="blur">
        <CTASection />
      </SectionReveal>
    </>
  );
}
