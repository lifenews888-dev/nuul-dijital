import { setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { CTASection } from "@/components/sections/cta-section";
import { SectionReveal } from "@/components/motion/section-reveal";
import { PLATFORMS, SERVICE_META, SERVICE_LINES, type Platform } from "@/data/service-lines";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Технологийн платформууд",
  description:
    "Nuul Digital-ийн ажилд ашигладаг, MCP-ээр холбогдсон дэлхийн AI, дизайн, хөгжүүлэлтийн платформууд ба албан ёсны түншлэл.",
  path: "/platforms",
});

const GROUPS: { status: Platform["status"]; title: string; note: string }[] = [
  { status: "partner", title: "Албан ёсны түншлэл", note: "Гэрээ, эрхтэйгээр дамжуулан борлуулдаг." },
  {
    status: "connected",
    title: "Холбогдсон платформ",
    note: "AI агентаар (MCP) шууд удирддаг — зураг, видео, дизайн, мэдээлэл автоматаар.",
  },
  { status: "used", title: "Өдөр тутмын технологи", note: "Бүтээгдэхүүнээ бүтээж ажиллуулдаг суурь." },
];

/** Which of our lines use a platform — so the page says what it is for. */
function linesFor(id: string) {
  const ids = new Set(
    Object.values(SERVICE_META)
      .filter((m) => m.platforms.includes(id as never))
      .map((m) => m.line)
  );
  return SERVICE_LINES.filter((l) => ids.has(l.id)).map((l) => l.title);
}

export default async function PlatformsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const all = Object.values(PLATFORMS);
  return (
    <>
      <PageHeader
        label="Технологи"
        title="Дэлхийн платформыг нэг урсгалд"
        description="Бид AI, дизайн, хөгжүүлэлтийн шилдэг платформуудыг AI агентаар холбож, Монгол бизнест бэлэн үр дүн болгон хүргэдэг. Гэрээ байгуулсан түншлэлийг л «түнш» гэж бичнэ."
      />
      <div className="container-wide space-y-20 pb-24">
        {GROUPS.map((g, gi) => {
          const items = all.filter((p) => p.status === g.status);
          if (!items.length) return null;
          return (
            <SectionReveal key={g.status} motion={gi % 2 ? "left" : "rise"}>
              <section>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-fg/10 pb-5">
                  <h2 className="text-3xl font-light tracking-[-0.035em]">{g.title}</h2>
                  <p className="max-w-md text-sm text-muted-foreground">{g.note}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((p) => {
                    const lines = linesFor(p.id);
                    return (
                      <article key={p.id} className="rounded-2xl border border-fg/10 bg-card p-5">
                        <h3 className="text-lg font-medium">{p.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.use}</p>
                        {lines.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {lines.map((l) => (
                              <span key={l} className="rounded-md bg-accent/[0.08] px-2 py-0.5 text-[11px] text-accent">
                                {l}
                              </span>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            </SectionReveal>
          );
        })}
      </div>
      <SectionReveal motion="blur">
        <CTASection />
      </SectionReveal>
    </>
  );
}
