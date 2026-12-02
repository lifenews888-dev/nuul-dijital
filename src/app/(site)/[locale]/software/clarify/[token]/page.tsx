import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { ClarifyForm } from "@/components/software/clarify-form";
import { db } from "@/lib/db";
import { getSoftwareCatalogue } from "@/lib/content";
import { idFromClarifyToken } from "@/lib/licensing/clarify";
import { openQuestions } from "@/lib/licensing/rfq-thread";
import { assessRequest, emptyItem, pickerVendors, type RequestedItem } from "@/data/license-guide";

export const dynamic = "force-dynamic";
export const metadata = { title: "Лицензийн хүсэлт тодруулах", robots: { index: false, follow: false } };

export default async function ClarifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = idFromClarifyToken(decodeURIComponent(token));
  if (!id) notFound();
  const q = await db.softwareQuote.findUnique({ where: { id } }).catch(() => null);
  if (!q) notFound();
  const { vendors } = await getSoftwareCatalogue();
  const open = openQuestions(q);
  const asked = open.map((m) => m.text);
  const askedBy = open.some((m) => m.from === "distributor") ? "Дистрибьюторын асуулт:" : "Нүүл Дижиталын асуулт:";
  const { questions: gaps } = assessRequest(q);
  const questions = asked.length ? asked : gaps;
  const saved = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  const firstVendor = q.vendor?.split(",")[0]?.trim() ?? "";
  const items = saved.length ? saved : [{ ...emptyItem(firstVendor), qty: q.seats ?? undefined }];

  return (
    <>
      <PageHeader
        label="Үнийн санал"
        title={
          <>
            Хүсэлтээ <span className="text-gradient-accent">тодруулах</span>
          </>
        }
        description={`${q.company} — дистрибьютороос яг тохирох үнийг авахад доорх мэдээлэл хэрэгтэй.`}
      />
      <section className="container-wide pb-24">
        <div className="max-w-2xl rounded-3xl border border-white/10 bg-card p-8 sm:p-10">
          <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm">
            <div className="text-muted-foreground">Таны бичсэн:</div>
            <div className="mt-1">{q.products}</div>
            {questions.length > 0 && (
              <>
                <div className="mt-3 text-muted-foreground">{asked.length ? askedBy : "Тодруулах зүйл:"}</div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-warning">
                  {questions.map((x) => <li key={x} className="whitespace-pre-line">{x}</li>)}
                </ul>
              </>
            )}
          </div>
          <ClarifyForm
            token={decodeURIComponent(token)}
            questions={asked}
            initialItems={items}
            initialOrgType={q.orgType ?? ""}
            initialExisting={q.existingLicense ?? ""}
            vendors={pickerVendors(vendors.map((v) => ({ slug: v.slug, name: v.name })))}
          />
        </div>
      </section>
    </>
  );
}
