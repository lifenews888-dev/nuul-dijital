import { ArrowRight, SearchCheck } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { CTASection } from "@/components/sections/cta-section";
import { TrustStrip } from "@/components/software/trust-strip";
import { OfficialLicenceComparison, OfficialLicencePoints } from "@/components/software/official-licence";
import { Button } from "@/components/ui/button";
import { OFFICIAL_CHECKS, OFFICIAL_PATH } from "@/data/official-licence";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Албан ёсны лиценз ба хэт хямд түлхүүрийн ялгаа",
  description:
    "Microsoft 365, Adobe, Autodesk, Kaspersky лицензийг байгууллагын нэр дээр, нэхэмжлэх ба И-баримттай авах нь яагаад чухал вэ. Лиценз албан ёсны эсэхийг шалгах арга.",
  path: OFFICIAL_PATH,
  keywords: ["албан ёсны лиценз", "жинхэнэ лиценз", "Adobe лиценз Монгол", "AutoCAD лиценз", "Microsoft 365 байгууллага", "лиценз шалгах"],
});

export default async function OfficialLicencePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <PageHeader
        label="Албан ёсны лиценз"
        title={
          <>
            Хямд лиценз үнэтэй <span className="text-gradient-accent">эрсдэл</span> дагуулдаг
          </>
        }
        description="Албан үнээс хэд дахин хямд санал ихэвчлэн өөр хүний бүртгэл, боловсролын эрх эсвэл дундын түлхүүр байдаг. Ийм лиценз хэзээ ч хаагдаж, файл, өгөгдөлд хандах эрхийг тань алдагдуулж, аудитад тэнцэхгүй. Бидний нийлүүлэх лиценз бүр танай байгууллагын нэр дээр бүртгэгдэнэ."
      />

      <section className="container-wide">
        <TrustStrip link={false} />
      </section>

      <section className="container-wide py-14">
        <h2 className="text-2xl font-bold tracking-tight">Бид юу баталдаг вэ</h2>
        <OfficialLicencePoints className="mt-6" />
      </section>

      <section className="container-wide pb-14">
        <h2 className="text-2xl font-bold tracking-tight">Ялгаа</h2>
        <OfficialLicenceComparison className="mt-6" />
      </section>

      <section className="container-wide pb-14">
        <div className="rounded-3xl border border-white/10 bg-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <SearchCheck className="size-6 text-accent" aria-hidden />
            <h2 className="text-2xl font-bold tracking-tight">Лиценз албан ёсны эсэхийг яаж шалгах вэ</h2>
          </div>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {OFFICIAL_CHECKS.map((c) => (
              <div key={c.vendor} className="rounded-2xl border border-white/10 p-4">
                <dt className="font-semibold">{c.vendor}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.how}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-muted-foreground">
            Одоо ашиглаж буй лицензээ шалгуулах уу? Хүсэлт илгээхдээ «одоогийн лиценз» хэсэгт мэдээллээ бичээрэй — бид шалгаж, албан
            ёсны хувилбарт шилжих зардлыг тооцож өгнө.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="gradient">
              <Link href="/software/request">
                Албан ёсны үнийн санал авах <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/software/pricing">Шууд үнийн жагсаалт</Link>
            </Button>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
