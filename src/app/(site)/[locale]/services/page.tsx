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
import { groupByLine, PLATFORMS, serviceMeta } from "@/data/service-lines";
import { PackagesGrid } from "@/components/services/packages-grid";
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
  const groups = groupByLine(services);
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
        {/* Fixed-price packages first: the fastest way to start */}
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs tracking-widest text-accent">ТОГТМОЛ ҮНЭ</div>
              <h2 className="mt-2 text-3xl font-light tracking-[-0.035em] md:text-5xl">Шууд захиалах багцууд</h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Тодорхой үр дүн, тогтмол үнэ, хугацаа. Жишээ болгож манай өөрийн бүтээлийг харуулав.{" "}
              <Link href="/platforms" className="underline underline-offset-4 hover:text-accent">
                Ашигладаг платформууд →
              </Link>
            </p>
          </div>
        </Reveal>
        <div className="mb-24">
          <PackagesGrid />
        </div>

        {/* Line index — jump to a direction */}
        <nav className="mb-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map(({ line, items }, gi) => (
            <a
              key={line.id}
              href={`#${line.id}`}
              className="group rounded-2xl border border-fg/10 bg-card p-5 transition-colors hover:border-accent/40"
            >
              <div className="font-mono text-[11px] tracking-widest text-muted-foreground">
                {String(gi + 1).padStart(2, "0")} · {items.length} үйлчилгээ
              </div>
              <div className="mt-2 text-lg font-light tracking-tight group-hover:text-accent">{line.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">{line.tagline}</div>
            </a>
          ))}
        </nav>

        <div className="space-y-24">
          {groups.map(({ line, items }, gi) => (
            <div key={line.id} id={line.id} className="scroll-mt-28">
              <Reveal>
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-fg/10 pb-6">
                  <div>
                    <div className="font-mono text-xs tracking-widest text-accent">{String(gi + 1).padStart(2, "0")}</div>
                    <h2 className="mt-2 text-3xl font-light tracking-[-0.035em] md:text-5xl">{line.title}</h2>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{line.promise}</p>
                </div>
              </Reveal>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((s, i) => {
                  const img = serviceImage(s, "sm");
                  const meta = serviceMeta(s.slug);
                  const price = s.priceMnt ?? meta.fromMnt ?? null;
                  return (
                    <Reveal key={s.slug} delay={(i % 3) * 0.07}>
                      <Link
                        href={`/services/${s.slug}`}
                        className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-fg/10 bg-card shadow-sm shadow-black/5 transition-all duration-700 hover:-translate-y-1 hover:border-fg/20 hover:shadow-xl hover:shadow-accent/10 dark:shadow-black/40"
                      >
                        {img && (
                          <div className="dark-island relative aspect-[16/10] overflow-hidden bg-[#0a1430]">
                            <Image
                              src={img}
                              alt=""
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                            />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col p-6">
                          <div className="flex items-center gap-3">
                            <span
                              className={cn(
                                "flex size-9 items-center justify-center rounded-lg",
                                s.accent === "cyan" ? "bg-accent-cyan/10 text-accent-cyan" : "bg-accent/10 text-accent"
                              )}
                            >
                              <RegistryIcon name={s.icon} className="size-4" />
                            </span>
                            <h3 className="text-xl font-light tracking-[-0.03em]">{s.title}</h3>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.short || s.description}</p>
                          {meta.platforms.length > 0 && (
                            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Ашигладаг платформ">
                              {meta.platforms.map((p) => (
                                <li
                                  key={p}
                                  className="rounded-md border border-fg/10 bg-fg/[0.03] px-2 py-0.5 text-[11px] text-muted-foreground"
                                >
                                  {PLATFORMS[p].name}
                                </li>
                              ))}
                            </ul>
                          )}
                          <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                            <span className="text-sm">
                              {price ? (
                                <>
                                  <span className="font-medium">{price.toLocaleString("mn-MN")}₮</span>
                                  <span className="text-muted-foreground">{s.priceMnt ? "" : "-аас"}</span>
                                </>
                              ) : (
                                <span className="text-muted-foreground">Үнийн санал</span>
                              )}
                            </span>
                            <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-500 group-hover:translate-x-1">
                              <ArrowRight className="size-4" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
                {line.id === "infra" && (
                  <Reveal delay={0.1}>
                    <Link
                      href="/software"
                      className="group flex h-full flex-col justify-between rounded-[1.75rem] border border-dashed border-fg/15 p-6 transition-colors hover:border-accent/50"
                    >
                      <div>
                        <h3 className="text-xl font-light tracking-[-0.03em]">Албан ёсны лиценз</h3>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                          Microsoft, Adobe, Autodesk, Kaspersky болон бусад — албан ёсны дистрибьютороор, нэхэмжлэх, И-баримттай.
                        </p>
                      </div>
                      <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium group-hover:text-accent">
                        Лиценз үзэх <ArrowRight className="size-4" />
                      </span>
                    </Link>
                  </Reveal>
                )}
              </div>
            </div>
          ))}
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
