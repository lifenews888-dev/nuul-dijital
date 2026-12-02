import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission, safe } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { clarifyOf, type BriefWithClarify } from "@/lib/brief-clarify";
import { BRIEF_QUESTIONS, answerText } from "@/data/brief-questions";

export const dynamic = "force-dynamic";

/**
 * What clients answer, question by question — the data behind better
 * questions, better defaults and better first proposals.
 */
export default async function BriefInsightsPage() {
  await requirePermission("leads", "read");
  const briefs = (await safe(() => db.projectBrief.findMany({ orderBy: { createdAt: "desc" }, take: 500 }), [])) as BriefWithClarify[];

  const stats = BRIEF_QUESTIONS.map((q) => {
    let asked = 0;
    let answered = 0;
    let unsure = 0;
    const counts = new Map<string, number>();
    const texts: { text: string; who: string; id: string }[] = [];
    for (const b of briefs) {
      const c = clarifyOf(b);
      if (!c) continue;
      if (c.questions.some((x) => x.id === q.id) || c.answers[q.id]) asked++;
      const a = c.answers[q.id];
      if (!a) continue;
      answered++;
      if (a.unsure) unsure++;
      if (Array.isArray(a.value)) a.value.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
      else if (q.kind === "choice" && a.value) counts.set(a.value, (counts.get(a.value) ?? 0) + 1);
      if (q.kind === "text" || a.other) {
        const t = answerText(a);
        if (t) texts.push({ text: t, who: b.company || b.name, id: b.id });
      }
    }
    const top = [...counts.entries()].sort((x, y) => y[1] - x[1]);
    return { q, asked, answered, unsure, top, texts: texts.slice(0, 5) };
  });

  const withClarify = briefs.filter((b) => clarifyOf(b)?.sentAt).length;
  const withAnswers = briefs.filter((b) => Object.keys(clarifyOf(b)?.answers ?? {}).length > 0).length;

  return (
    <div className="max-w-5xl">
      <Link href="/admin/briefs" className="mb-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
        <ArrowLeft className="size-4" /> Төслийн хүсэлтүүд
      </Link>
      <AdminHeader
        title="Тодруулгын өгөгдөл"
        description={`Асуулт тус бүрийн хариултын статистик. ${withClarify} хүсэлтэд тодруулга илгээж, ${withAnswers} нь хариулсан. «Мэдэхгүй» олон байгаа асуултыг илүү энгийн болгох, түгээмэл хариултыг анхны санал болгох боломжтой.`}
      />
      <div className="grid gap-4">
        {stats.map(({ q, asked, answered, unsure, top, texts }) => (
          <div key={q.id} className="rounded-2xl border border-white/10 bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wide text-accent">{q.topic}</div>
                <div className="font-medium">{q.text}</div>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <div>
                  Асуусан {asked} · Хариулсан {answered}
                  {asked ? ` (${Math.round((answered / asked) * 100)}%)` : ""}
                </div>
                {unsure > 0 && <div className="text-warning">Зөвлөгөө хүссэн {unsure}</div>}
              </div>
            </div>
            {top.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {top.slice(0, 6).map(([label, n]) => (
                  <div key={label} className="flex items-center gap-3 text-sm">
                    <div className="w-56 shrink-0 truncate text-muted-foreground">{label}</div>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round((n / Math.max(1, answered)) * 100)}%` }} />
                    </div>
                    <div className="w-8 text-right tabular-nums">{n}</div>
                  </div>
                ))}
              </div>
            )}
            {texts.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm">
                {texts.map((t, i) => (
                  <li key={i} className="text-muted-foreground">
                    <Link href={`/admin/briefs/${t.id}`} className="text-foreground hover:underline">{t.who}</Link>: {t.text}
                  </li>
                ))}
              </ul>
            )}
            {asked === 0 && <div className="mt-2 text-xs text-muted-foreground">Одоохондоо асуугдаагүй.</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
