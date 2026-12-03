import { ArrowRight } from "lucide-react";
import { RegistryIcon } from "@/components/shared/registry-icon";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { CTASection } from "@/components/sections/cta-section";
import { ProcessSection } from "@/components/sections/process-section";
import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { SectionReveal } from "@/components/motion/section-reveal";
import { serviceImage } from "@/lib/service-media";
import { getProcessSteps, getServices } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata = buildMetadata({
  title: "Үйлчилгээ",
  description:
    "Вэб хөгжүүлэлт, AI чатбот, автоматжуулалт, e-commerce, мобайл апп, дизайн, брэндинг, cloud болон дижитал маркетингийн цогц үйлчилгээ.",
  path: "/services",
});

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, steps, services] = await Promise.all([
    getTranslations(),
    getProcessSteps(),
    getServices(),
  ]);
  return (
    <>
      <PageHeader
        label={t("pages.services.label")}
        title={t.rich("pages.services.title", {
          accent: (c) => <span className="text-gradient-accent">{c}</span>,
        })}
        description={t("pages.services.description")}
      />

      <section className="container-wide pb-24">
        <div className="grid gap-6 md:grid-cols-2">
          {services.map((s, i) => {
            const img = serviceImage(s, i === 0 ? "lg" : "sm");
            const lead = i === 0;
            return (
              <Reveal key={s.slug} delay={lead ? 0 : (i % 2) * 0.08} className={lead ? "md:col-span-2" : ""}>
                <Link
                  href={`/services/${s.slug}`}
                  className={cn(
                    "group relative flex h-full overflow-hidden rounded-[2rem] border border-fg/10 bg-card shadow-sm shadow-black/5 transition-all duration-700 hover:-translate-y-1 hover:border-fg/20 hover:shadow-xl hover:shadow-accent/10 dark:shadow-black/40",
                    lead ? "flex-col lg:flex-row" : "flex-col"
                  )}
                >
                  {img && (
                    <div
                      className={cn(
                        "dark-island relative overflow-hidden bg-[#0a1430]",
                        lead ? "aspect-[4/3] lg:aspect-auto lg:w-[55%]" : "aspect-[16/10]"
                      )}
                    >
                      <Image
                        src={img}
                        alt=""
                        fill
                        sizes={lead ? "(max-width: 1024px) 100vw, 55vw" : "(max-width: 768px) 100vw, 50vw"}
                        priority={lead}
                        className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/30 px-3 py-1 font-mono text-[11px] tracking-widest text-white/80 backdrop-blur-md">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                  )}
                  <div className={cn("flex flex-1 flex-col p-8", lead && "lg:justify-center lg:p-12")}>
                    <div
                      className={cn(
                        "flex size-11 items-center justify-center rounded-xl",
                        s.accent === "cyan" ? "bg-accent-cyan/10 text-accent-cyan" : "bg-accent/10 text-accent"
                      )}
                    >
                      <RegistryIcon name={s.icon} className="size-5" />
                    </div>
                    <h2
                      className={cn(
                        "mt-5 font-light tracking-[-0.035em]",
                        lead ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"
                      )}
                    >
                      {s.title}
                    </h2>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{s.description}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.features.slice(0, lead ? 5 : 3).map((f) => (
                        <li
                          key={f}
                          className="rounded-full border border-fg/10 bg-fg/[0.03] px-3 py-1 text-xs text-muted-foreground"
                        >
                          {f}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-medium text-foreground">
                      <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-500 group-hover:translate-x-1">
                        <ArrowRight className="size-4" />
                      </span>
                      {t("common.learnMore")}
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <SectionReveal motion="clip">
        <ProcessSection steps={steps} />
      </SectionReveal>
      <SectionReveal motion="blur">
        <CTASection />
      </SectionReveal>
    </>
  );
}
