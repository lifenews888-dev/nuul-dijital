import { SectionReveal } from "@/components/motion/section-reveal";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { BrandFilm } from "@/components/home/brand-film";
import { SocialLinks } from "@/components/shared/social-links";
import { CTASection } from "@/components/sections/cta-section";
import { Counter } from "@/components/motion/counter";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Avatar } from "@/components/shared/avatar";
import { getTeam, getStats, getValues } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

const Accent = (c: React.ReactNode) => <span className="text-gradient-accent">{c}</span>;

export const metadata = buildMetadata({
  title: "Бидний тухай",
  description:
    "Nuul Digital бол вэбсайт, вэб систем бүтээж, албан ёсны програм хангамжийн лицензийг нийлүүлдэг Улаанбаатарын технологийн компани.",
  path: "/about",
});

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [team, stats, values, t] = await Promise.all([
    getTeam(),
    getStats(),
    getValues(),
    getTranslations("pages.about"),
  ]);
  return (
    <>
      <PageHeader
        label={t("label")}
        title={t.rich("title", { accent: Accent })}
        description={t("description")}
      />

      {/* Mission */}
      <section className="container-wide pb-16">
        <BrandFilm />
      </section>

      <SectionReveal motion="rise">
        <section className="container-wide py-16">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <h2 className="text-display-lg font-light tracking-[-0.035em]">
                {t.rich("missionTitle", { accent: Accent })}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex flex-col gap-4 text-lg leading-relaxed text-muted-foreground">
                <p>{t("missionP1")}</p>
                <p>{t("missionP2")}</p>
              </div>
            </Reveal>
          </div>
        </section>
      </SectionReveal>

      {/* Stats */}
      {stats.length > 0 && (
      <SectionReveal motion="clip">
        <section className="container-wide py-12">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-fg/10 bg-fg/5 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-card p-8 text-center">
                <Counter to={s.value} suffix={s.suffix} className="text-4xl font-light" />
                <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      </SectionReveal>
      )}

      {/* Values */}
      <SectionReveal motion="left">
        <section className="container-wide py-16">
          <Reveal>
            <h2 className="text-display-lg font-light tracking-[-0.035em]">{t("valuesTitle")}</h2>
          </Reveal>
          <Stagger className="mt-10 grid gap-5 md:grid-cols-2">
            {values.map((v) => (
              <StaggerItem key={v.title}>
                <div className="h-full rounded-3xl border border-fg/10 bg-card p-8">
                  <h3 className="text-xl font-semibold">{v.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{v.description}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      </SectionReveal>

      {/* Team — only when the admin has added members and switched them on */}
      {team.length > 0 && (
      <SectionReveal motion="blur">
        <section className="container-wide py-16">
          <Reveal>
            <h2 className="text-display-lg font-light tracking-[-0.035em]">
              {t.rich("teamTitle", { accent: Accent })}
            </h2>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">{t("teamDesc")}</p>
          </Reveal>
          <Stagger className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {team.map((m) => (
              <StaggerItem key={m.name}>
                <div className="group text-center">
                  <Avatar
                    src={m.avatar}
                    name={m.name}
                    sizes="200px"
                    className="mx-auto aspect-square rounded-3xl border border-fg/10 text-3xl"
                    imageClassName="grayscale transition-all duration-500 group-hover:grayscale-0"
                  />
                  <div className="mt-4 font-semibold">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.role}</div>
                  <SocialLinks links={m.socials} name={m.name} />
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      </SectionReveal>
      )}

      <SectionReveal motion="right">
        <CTASection />
      </SectionReveal>
    </>
  );
}
