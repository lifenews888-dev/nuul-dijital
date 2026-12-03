import { setRequestLocale } from "next-intl/server";
import { VideoHero } from "@/components/home/video-hero";
import { StatsBand } from "@/components/home/stats-band";
import { SectionReveal } from "@/components/motion/section-reveal";
import { Pillars } from "@/components/home/pillars";
import { BuildSequence } from "@/components/home/build-sequence";
import { LicenceRail, type RailVendor } from "@/components/home/licence-rail";
import { OwnPlatforms } from "@/components/home/own-platforms";
import { WhoWeAre } from "@/components/home/who-we-are";
import { BrandFilm } from "@/components/home/brand-film";
import { getCompanyProfile } from "@/lib/company-profile";
import { getOwnPlatforms } from "@/lib/brand-settings";
import { getLicenseOffers } from "@/lib/licensing/catalog";
import { TrustedBy } from "@/components/sections/trusted-by";
import { WhyNuul } from "@/components/sections/why-nuul";
import { PortfolioShowcase } from "@/components/sections/portfolio-showcase";
import { AISolutions } from "@/components/sections/ai-solutions";
import { InstantEstimate } from "@/components/sections/instant-estimate";
import { getEstimateRates } from "@/lib/estimate-rates";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { FaqSection } from "@/components/sections/faq-section";
import { ContactSection } from "@/components/sections/contact-section";
import {
  getTestimonials,
  getProjects,
  getStats,
  getValues,
  getServices,
  getSoftwareCatalogue,
} from "@/lib/content";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [testimonials, allProjects, stats, values, services, estimateRates, platforms, catalogue, offers, company] =
    await Promise.all([
      getTestimonials(),
      getProjects(),
      getStats(),
      getValues(),
      getServices(),
      getEstimateRates(),
      getOwnPlatforms(),
      getSoftwareCatalogue(),
      getLicenseOffers(),
      getCompanyProfile(),
    ]);
  const featured = allProjects.filter((p) => p.featured);
  const showcaseProjects = featured.length ? featured : allProjects.slice(0, 3);

  // Licence rail: featured vendors first, each with its lowest live price.
  const minPrice = new Map<string, number>();
  for (const o of offers) {
    if (o.unitMnt == null) continue;
    const cur = minPrice.get(o.vendorSlug);
    if (cur == null || o.unitMnt < cur) minPrice.set(o.vendorSlug, o.unitMnt);
  }
  const railVendors: RailVendor[] = [...catalogue.vendors]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.priority - b.priority)
    .slice(0, 10)
    .map((v) => ({
      slug: v.slug,
      name: v.name,
      tagline: v.tagline,
      icon: v.icon,
      accent: v.accent,
      fromMnt: minPrice.get(v.slug) ?? null,
    }));

  return (
    <>
      {/* The story, top to bottom: who we are (hero + company card) -> what we sell (two
          pillars) -> how a site gets built -> the licences, priced -> proof
          (our own platforms, then client work) -> price -> objections -> ask. */}
      <VideoHero />
      <StatsBand stats={stats} />
      <section className="container-wide pt-16 lg:pt-24">
        <BrandFilm />
      </section>
      <SectionReveal motion="rise">
        <WhoWeAre
          legalName={company.legalName || "Нүүл Дижитал ХХК"}
          regNumber={company.regNumber}
          address="Логос төв, 701 тоот, Улаанбаатар"
        />
      </SectionReveal>
      <SectionReveal motion="fade">
        <TrustedBy />
      </SectionReveal>
      <SectionReveal motion="clip">
        <Pillars services={services} />
      </SectionReveal>
      <SectionReveal motion="left">
        <BuildSequence />
      </SectionReveal>
      <SectionReveal motion="right">
        <LicenceRail vendors={railVendors} />
      </SectionReveal>
      <SectionReveal motion="blur">
        <AISolutions />
      </SectionReveal>
      <SectionReveal motion="tilt">
        <OwnPlatforms platforms={platforms} />
      </SectionReveal>
      <SectionReveal motion="rise">
        <WhyNuul values={values} />
      </SectionReveal>
      <SectionReveal motion="clip">
        <PortfolioShowcase projects={showcaseProjects} />
      </SectionReveal>
      <SectionReveal motion="blur">
        <TestimonialsSection items={testimonials} />
      </SectionReveal>
      <SectionReveal motion="scale">
        <InstantEstimate services={services} rates={estimateRates} />
      </SectionReveal>

      {/* Objections answered last, immediately before the ask. The JSON-LD is
          left to /contact so three pages do not all claim to be the FAQ. */}
      <SectionReveal motion="fade">
        <FaqSection emitJsonLd={false} />
      </SectionReveal>
      <SectionReveal motion="rise">
        <ContactSection />
      </SectionReveal>
    </>
  );
}
