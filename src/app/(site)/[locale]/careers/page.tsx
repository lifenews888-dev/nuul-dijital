import { SectionReveal } from "@/components/motion/section-reveal";
import { ArrowRight, MapPin, Briefcase, Check } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { perks } from "@/data/jobs";
import { getJobs } from "@/lib/content";
import { PageHeader } from "@/components/shared/page-header";
import { CTASection } from "@/components/sections/cta-section";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Ажлын байр",
  description: "Nuul Digital-д нэгдээрэй. Олон улсын түвшний төсөл, чадварлаг баг, хөгжих боломж.",
  path: "/careers",
});

export default async function CareersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [jobs, t] = await Promise.all([getJobs(), getTranslations()]);
  return (
    <>
      <PageHeader
        label={t("pages.careers.label")}
        title={t.rich("pages.careers.title", {
          accent: (c) => <span className="text-gradient-accent">{c}</span>,
        })}
        description={t("pages.careers.description")}
      />

      {/* Perks */}
      <SectionReveal motion="rise">
        <section className="container-wide py-12">
          <Reveal>
            <h2 className="text-2xl font-light tracking-[-0.035em]">{t("pages.careers.whyTitle")}</h2>
          </Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {perks.map((perk, i) => (
              <Reveal key={perk} delay={(i % 3) * 0.05}>
                <div className="flex items-center gap-3 rounded-2xl border border-fg/10 bg-card p-5">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Check className="size-5" />
                  </div>
                  <span className="font-medium">{perk}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </SectionReveal>

      {/* Open roles */}
      <SectionReveal motion="clip">
        <section className="container-wide py-12 pb-24">
          <h2 className="text-2xl font-light tracking-[-0.035em]">{t("pages.careers.openRoles")}</h2>
          <div className="mt-6 flex flex-col gap-4">
            {jobs.length === 0 && (
              <p className="rounded-2xl border border-fg/10 bg-card p-6 text-muted-foreground">
                Одоогоор нээлттэй ажлын байр алга. Хамтран ажиллах сонирхолтой бол{" "}
                <a href="mailto:hello@nuul.digital" className="text-accent hover:underline">hello@nuul.digital</a> хаягаар танилцуулгаа илгээгээрэй.
              </p>
            )}
            {jobs.map((job) => (
              <Reveal key={job.slug}>
                <Link
                  href={`/careers/${job.slug}`}
                  className="group flex flex-col gap-4 rounded-3xl border border-fg/10 bg-card p-6 transition-all duration-300 hover:border-fg/20 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="accent">{job.department}</Badge>
                      <Badge>{job.level}</Badge>
                    </div>
                    <h3 className="mt-3 text-xl font-light tracking-[-0.035em]">{job.title}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-4" /> {job.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Briefcase className="size-4" /> {job.type}
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    {t("common.learnMore")}{" "}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      </SectionReveal>

      <SectionReveal motion="left">
        <CTASection />
      </SectionReveal>
    </>
  );
}
