import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { MsSetupForm } from "@/components/software/ms-setup-form";
import { db } from "@/lib/db";
import { MCA_URL } from "@/lib/licensing/microsoft-terms";
import { TENANT_ID_HOWTO, idFromMsSetupToken, quoteNeedsAzure, readMsTenant } from "@/lib/licensing/ms-setup";

export const dynamic = "force-dynamic";
export const metadata = { title: "Microsoft лиценз идэвхжүүлэх", robots: { index: false, follow: false } };

export default async function MsSetupPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = idFromMsSetupToken(decodeURIComponent(token));
  if (!id) notFound();
  const q = await db.softwareQuote.findUnique({ where: { id } }).catch(() => null);
  if (!q) notFound();
  const t = readMsTenant(q);
  const azure = quoteNeedsAzure(q);

  return (
    <>
      <PageHeader
        label="Албан ёсны Microsoft лиценз"
        title={
          <>
            Лицензийг <span className="text-gradient-accent">идэвхжүүлэх</span>
          </>
        }
        description={`${q.company} — Microsoft-ын албан ёсны сувгаар (Cloud Solution Provider) лиценз идэвхжүүлэхэд доорх мэдээлэл хэрэгтэй.`}
      />
      <section className="container-wide pb-24">
        <div className="grid max-w-5xl gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="rounded-3xl border border-white/10 bg-card p-8 sm:p-10">
            <MsSetupForm
              token={decodeURIComponent(token)}
              azure={azure}
              initial={{
                has: t.has === "YES" || t.has === "NO" ? t.has : "",
                domain: t.domain ?? "",
                tenantId: t.tenantId ?? "",
                adminEmail: t.adminEmail ?? "",
                azureOwners: t.azureOwners?.join(", ") ?? "",
                address: t.profile?.address ?? "",
                city: t.profile?.city ?? "Улаанбаатар",
                postalCode: t.profile?.postalCode ?? "",
              }}
              mcaAccepted={t.mcaAcceptedAt ? (t.mcaAcceptedBy ?? "Зөвшөөрсөн") : null}
              mcaUrl={MCA_URL}
              needReg={!q.regNumber}
            />
          </div>
          <aside className="flex flex-col gap-4 text-sm">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
              <div className="font-semibold">Tenant ID хаанаас олох вэ</div>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
                {TENANT_ID_HOWTO.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
              <div className="font-semibold">Дараа нь юу болох вэ</div>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-muted-foreground">
                <li>Бид танай бүртгэлийг холбох урилгыг Global admin-д илгээнэ.</li>
                <li>Global admin admin.microsoft.com-д нэвтэрсэн байдалтай урилгыг нээж зөвшөөрнө.</li>
                <li>Холболт баталгаажмагц (ихэвчлэн 1 цаг) лиценз танай бүртгэлд идэвхжинэ.</li>
              </ol>
            </div>
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5 text-muted-foreground">
              Нууц үг, нэвтрэх код бидэнд хэзээ ч бүү илгээ — шаардлагагүй.
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
