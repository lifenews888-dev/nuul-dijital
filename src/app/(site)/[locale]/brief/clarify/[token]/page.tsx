import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { BriefClarifyForm, type ClarifyQuestionView } from "@/components/forms/brief-clarify-form";
import { db } from "@/lib/db";
import { clarifyOf, idFromBriefClarifyToken, type BriefWithClarify } from "@/lib/brief-clarify";
import { questionById } from "@/data/brief-questions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Төслийн тодруулга — Нүүл Дижитал", robots: { index: false, follow: false } };

/** The client's page for our clarifying questions — reached only through the emailed link. */
export default async function BriefClarifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token: raw } = await params;
  const token = decodeURIComponent(raw);
  const id = idFromBriefClarifyToken(token);
  if (!id) notFound();
  const b = (await db.projectBrief.findUnique({ where: { id } }).catch(() => null)) as BriefWithClarify | null;
  if (!b) notFound();
  const c = clarifyOf(b);

  const questions: ClarifyQuestionView[] = (c?.questions ?? [])
    .map((q) => {
      const def = questionById(q.id);
      if (!def) return null;
      const prev = c?.answers[q.id];
      return {
        id: def.id,
        topic: def.topic,
        text: def.text,
        why: def.why,
        kind: def.kind,
        options: def.options ?? [],
        allowOther: Boolean(def.allowOther),
        placeholder: def.placeholder ?? "",
        recommend: def.recommend ?? "",
        initial: prev ? { value: prev.value, other: prev.other ?? "", unsure: Boolean(prev.unsure) } : null,
      };
    })
    .filter((q): q is ClarifyQuestionView => q !== null);

  const scope = [...b.services, ...b.projectTypes].filter(Boolean).join(" · ");

  return (
    <>
      <PageHeader
        label="Төслийн тодруулга"
        title={
          <>
            Танай төслийг <span className="text-gradient-accent">зөв төлөвлөе</span>
          </>
        }
        description="Доорх асуултууд нь танай бизнест хамгийн тохирох шийдэл, бодит хугацаа, үнэлгээ гаргахад хэрэгтэй. Асуулт бүрийн дор яагаад асууж байгаа, манай зөвлөмжийг бичсэн."
      />
      <section className="container-wide pb-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 rounded-2xl border border-white/10 bg-card p-5 text-sm">
            <div className="font-semibold">{b.company || b.name}</div>
            {scope && <div className="mt-1 text-muted-foreground">{scope}</div>}
            {b.goal && <div className="mt-1 text-muted-foreground">Зорилго: {b.goal}</div>}
          </div>
          {questions.length ? (
            <BriefClarifyForm token={token} questions={questions} />
          ) : (
            <div className="rounded-2xl border border-white/10 bg-card p-8 text-center text-muted-foreground">
              Одоогоор хариулах асуулт алга. Бид удахгүй тантай холбогдоно.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
