import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Домэйн бүртгэлийн нөхцөл",
  path: "/legal/domain-registration",
  description: "Домэйн бүртгэлийн нөхцөл: бүртгэгчийн үүрэг, .mn домэйны бодлого, сунгалт ба хугацаа, буцаалт, Nuul Digital-ийн хариуцлага.",
});

export default async function DomainRegistrationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.legal");
  const sections = t.raw("domainRegistration") as { h: string; p: string }[];
  return (
    <>
      <PageHeader label={t("label")} title={t("domainRegistrationTitle")} />
      <section className="container-wide pb-24">
        <div className="mx-auto flex max-w-3xl flex-col gap-8">
          {sections.map((s) => (
            <div key={s.h}>
              <h2 className="text-xl font-bold">{s.h}</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">{s.p}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}