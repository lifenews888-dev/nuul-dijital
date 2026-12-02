import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Printer, Mail, Calculator, Check, Terminal, AlertTriangle, CircleCheck, MessagesSquare, Send } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser, safe } from "@/lib/admin";
import { saveQuote, sendQuoteEmail, setBriefStatus, deleteBrief, sendBriefClarificationAction } from "@/app/(admin)/admin/actions";
import { briefClarifyUrl, clarifyMarkdown, clarifyOf, type BriefWithClarify } from "@/lib/brief-clarify";
import { answerText, questionById, questionsFor } from "@/data/brief-questions";
import { estimateBrief, budgetFit, phaseOnePlan, formatMnt } from "@/lib/estimate";
import { readEstimateRates } from "@/lib/estimate-rates";
import { buildDevPrompt, parseSpec, promptGaps, SPEC_FIELDS } from "@/lib/dev-prompt";
import { CopyPrompt } from "@/components/admin/copy-prompt";
import { AdminHeader } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusSelect } from "@/components/admin/status-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS = [
  { value: "NEW", label: "Шинэ" },
  { value: "CONTACTED", label: "Холбогдсон" },
  { value: "QUALIFIED", label: "Шалгарсан" },
  { value: "WON", label: "Хожсон" },
  { value: "LOST", label: "Алдсан" },
];
const yn = (v: boolean | null) => (v === true ? "Тийм" : v === false ? "Үгүй" : "—");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  if (children == null || children === "" || (Array.isArray(children) && children.length === 0)) return null;
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-sm">{children}</div>
    </div>
  );
}

export default async function BriefDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const b = await safe(() => db.projectBrief.findUnique({ where: { id } }), null);
  if (!b) notFound();

  const rates = await readEstimateRates();
  const est = estimateBrief(b, rates);
  const fit = budgetFit(est, b.budget);
  const phase = phaseOnePlan(b, b.budget, rates);
  const { spec, rest: otherNotes } = parseSpec(b.notes);
  const bc = b as BriefWithClarify;
  const clarify = clarifyOf(bc);
  const answers = clarify?.answers ?? {};
  const nextQuestions = questionsFor(b, answers);
  // A gap the client has answered through the clarifying questions is closed.
  const GAP_QUESTION: Record<string, string> = {
    "Хэн хэрэглэх вэ": "spec_users",
    "Гол үйлдлүүд — алхам алхмаар": "spec_flows",
    "Заавал байх ёстой 3 зүйл": "spec_must",
    "Жишээ сайт": "references_detail",
    "Лого": "brand_assets",
    "Өнгө, хэв маяг": "brand_assets",
  };
  const gaps = promptGaps(b).filter((g) => !(GAP_QUESTION[g.label] && answers[GAP_QUESTION[g.label]]));
  const prompt = buildDevPrompt(b) + clarifyMarkdown(bc);
  const fitTone =
    fit.status === "fits" ? "border-success/30 bg-success/10 text-success"
    : fit.status === "tight" ? "border-warning/30 bg-warning/10 text-warning"
    : fit.status === "over" ? "border-error/30 bg-error/10 text-error"
    : "border-white/10 bg-white/[0.03] text-muted-foreground";

  return (
    <div className="max-w-5xl">
      <Link href="/admin/briefs" className="mb-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
        <ArrowLeft className="size-4" /> Бүх хүсэлт
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{b.name}</h1>
            {b.projectTypes.map((t) => <Badge key={t} variant="accent">{t}</Badge>)}
            {b.quoteSentAt && <Badge variant="cyan">Илгээсэн</Badge>}
          </div>
          <div className="mt-1 text-sm text-muted-foreground">
            {b.email} · {b.phone}{b.company ? ` · ${b.company}` : ""}{b.location ? ` · ${b.location}` : ""}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">{formatDate(b.createdAt)}</div>
        </div>
        <div className="flex items-center gap-2">
          <StatusSelect action={setBriefStatus} id={b.id} value={b.status} options={STATUS} />
          <DeleteButton action={deleteBrief} id={b.id} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Brief details */}
        <div className="rounded-2xl border border-white/10 bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Харилцагчийн хүсэлт</h2>
          <div className="flex flex-col gap-4">
            <Field label="Үйлчилгээ">{b.services.join(", ")}</Field>
            <Field label="Танилцуулга">{b.about}</Field>
            <Field label="Гол зорилго">{b.goal}</Field>
            <Field label="Хуудаснууд">{b.pages.join(", ")}</Field>
            <Field label="Функцууд">{b.features.join(", ")}</Field>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span>Домэйн: <span className="text-foreground">{b.domainStatus ?? "—"}{b.domainName ? ` (${b.domainName})` : ""}</span></span>
              <span>Хостинг: <span className="text-foreground">{yn(b.hosting)}</span></span>
              <span>Лого: <span className="text-foreground">{yn(b.hasLogo)}</span></span>
              <span>Бүртгэл: <span className="text-foreground">{yn(b.needsAuth)}</span></span>
            </div>
            <Field label="Өнгө">{b.colors}</Field>
            <Field label="Хугацаа / Төсөв">{[b.timeline, b.budget].filter(Boolean).join(" · ")}</Field>
            {b.references.length > 0 && (
              <Field label="Лавлагаа">
                {b.references.map((r, i) => (
                  <a key={i} href={r} target="_blank" rel="noreferrer" className="mr-2 text-accent hover:underline">{r}</a>
                ))}
              </Field>
            )}
            <Field label="Тэмдэглэл"><span className="whitespace-pre-line">{otherNotes}</span></Field>
          </div>
          {/* Customer's own description of the system */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <h3 className="mb-3 text-sm font-semibold">Системийн тайлбар (харилцагчийн үгээр)</h3>
            <div className="flex flex-col gap-3">
              {SPEC_FIELDS.map((f) => (
                <div key={f.key}>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">{f.label}</div>
                  {spec[f.key] ? (
                    <div className="mt-0.5 whitespace-pre-line text-sm">{spec[f.key]}</div>
                  ) : (
                    <div className="mt-0.5 text-sm text-warning/80">— хариулаагүй{f.required ? " (шаардлагатай)" : ""}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Estimate + quote */}
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-white/10 bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Calculator className="size-5 text-accent" /> Автомат урьдчилсан үнэлгээ
            </h2>
            <div className="text-2xl font-bold text-accent-cyan">
              {formatMnt(est.min)} <span className="text-muted-foreground">–</span> {formatMnt(est.max)}
            </div>
            <div className="mt-4 divide-y divide-white/5 text-sm">
              {est.items.map((it, i) => (
                <div key={i} className="flex items-center justify-between py-1.5">
                  <span className="min-w-0 text-muted-foreground">
                    {it.label}
                    {it.note && <span className="ml-1 text-xs text-accent-cyan">({it.note})</span>}
                  </span>
                  <span className="shrink-0 pl-3">{it.max ? `${formatMnt(it.min)} – ${formatMnt(it.max)}` : "0₮"}</span>
                </div>
              ))}
            </div>
            <div className={`mt-4 rounded-xl border px-3 py-2 text-sm ${fitTone}`}>
              <span className="font-medium">Төсөв: {b.budget || "заагаагүй"}</span> — {fit.message}
            </div>
            {phase && (
              <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-sm">
                <div className="font-medium">1-р үе шатны санал: {formatMnt(phase.estimate.min)} – {formatMnt(phase.estimate.max)}</div>
                <div className="mt-1 text-muted-foreground">Одоо: {phase.now.length ? phase.now.join(", ") : "зөвхөн үндсэн багц"}</div>
                {phase.later.length > 0 && <div className="text-muted-foreground">Дараагийн шатанд: {phase.later.join(", ")}</div>}
                {phase.baseOverBudget && (
                  <div className="mt-1 text-warning">Үндсэн багц өөрөө төсвөөс их — жижиг багц (жишээ нь энгийн вэб + QPay) санал болгох эсвэл төсвийг тодруулна.</div>
                )}
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Багцад багтсан функцийг дахин тооцохгүй. Тарифыг{" "}
              <Link href="/admin/catalogue/estimate-rates" className="text-accent hover:underline">Үнэлгээний тариф</Link>
              {" "}хэсгээс өөрчилнө. Эцсийн дүнг доор баталгаажуулна.
            </p>
          </div>

          {/* Final quote form */}
          <form action={saveQuote} className="rounded-2xl border border-white/10 bg-card p-6">
            <input type="hidden" name="id" value={b.id} />
            <h2 className="mb-4 text-lg font-semibold">Эцсийн үнэлгээ ба уулзалт</h2>
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium">Эцсийн дүн (₮)</span>
                <Input name="finalQuote" defaultValue={b.finalQuote ?? ""} placeholder={`${est.min} - ${est.max}`} inputMode="numeric" />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium">Тэмдэглэл (харилцагчид харагдана)</span>
                <Textarea name="quoteNote" defaultValue={b.quoteNote ?? ""} rows={3} placeholder="Үнэлгээний тайлбар, хамрах хүрээ..." />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium">Уулзалтын өдөр / цаг</span>
                <Input name="meetingAt" defaultValue={b.meetingAt ?? ""} placeholder="Жишээ: 6/5, 14:00 цаг" />
              </label>
              <Button type="submit" variant="default" className="self-start">
                <Check className="size-4" /> Хадгалах / Батлах
              </Button>
            </div>
          </form>

          {/* Actions */}
          <div className="rounded-2xl border border-white/10 bg-card p-6">
            <h2 className="mb-4 text-lg font-semibold">Үйлдэл</h2>
            {b.quoteSentAt && (
              <p className="mb-3 text-sm text-accent-cyan">✓ Имэйл илгээгдсэн: {formatDate(b.quoteSentAt)}</p>
            )}
            <div className="flex flex-wrap gap-3">
              <form action={sendQuoteEmail}>
                <input type="hidden" name="id" value={b.id} />
                <Button type="submit" variant="gradient">
                  <Mail className="size-4" /> Харилцагч руу имэйлээр илгээх
                </Button>
              </form>
              <Button asChild variant="outline">
                <Link href={`/admin/briefs/${b.id}/print`} target="_blank">
                  <Printer className="size-4" /> Албан ёсны баримт хэвлэх
                </Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Имэйл илгээхээс өмнө эцсийн дүнгээ хадгална уу. Дүн оруулаагүй бол урьдчилсан хязгаар илгээгдэнэ.
            </p>
          </div>
        </div>
      </div>
      {/* Clarifying questions — sent automatically, answers stored as data */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-card p-6">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MessagesSquare className="size-5 text-accent" />
            <h2 className="text-lg font-semibold">Тодруулга</h2>
          </div>
          <div className="text-xs text-muted-foreground">
            {clarify?.sentAt
              ? `${clarify.round}-р шат илгээсэн ${formatDate(clarify.sentAt)} · ${Object.keys(answers).length} хариулт${clarify.answeredAt ? ` · сүүлд ${formatDate(clarify.answeredAt)}` : ""}`
              : "Тодруулга хараахан илгээгээгүй"}
          </div>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Харилцагчид мэргэжлийн асуулт илгээж, хариултыг бүтэцтэй хадгална. Хариулт промпт, үнэлгээ, асуултын статистикт ашиглагдана.
        </p>

        {clarify && clarify.questions.length > 0 && (
          <div className="mb-4 divide-y divide-white/5 rounded-xl border border-white/10">
            {[...new Map([...clarify.questions.map((q) => [q.id, q] as const), ...Object.keys(answers).map((id) => [id, { id, text: questionById(id)?.text ?? id, topic: questionById(id)?.topic ?? "" }] as const)]).values()].map((q) => {
              const a = answers[q.id];
              return (
                <div key={q.id} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[1fr_1fr] sm:gap-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{q.topic}</div>
                    <div>{q.text}</div>
                  </div>
                  <div className={a ? (a.unsure ? "text-warning" : "text-foreground") : "text-muted-foreground"}>
                    {a ? answerText(a) : "— хариулаагүй"}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {nextQuestions.length > 0 ? (
            <form action={sendBriefClarificationAction}>
              <input type="hidden" name="id" value={b.id} />
              <Button type="submit" variant={clarify?.sentAt ? "outline" : "gradient"} size="sm">
                <Send className="size-4" /> {clarify?.sentAt ? "Дараагийн шат илгээх" : "Тодруулга илгээх"} ({nextQuestions.length} асуулт)
              </Button>
            </form>
          ) : (
            <span className="text-sm text-success">✓ Асуух шаардлагатай зүйл үлдээгүй</span>
          )}
          {clarify?.sentAt && (
            <a href={briefClarifyUrl(b.id)} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline">
              Харилцагчийн хуудас →
            </a>
          )}
        </div>
        {nextQuestions.length > 0 && (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-muted-foreground">Илгээгдэх асуултууд</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
              {nextQuestions.map((q) => <li key={q.id}>{q.text}</li>)}
            </ol>
          </details>
        )}
      </div>

      {/* Development prompt built from the customer's answers */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-card p-6">
        <div className="mb-1 flex items-center gap-2">
          <Terminal className="size-5 text-accent" />
          <h2 className="text-lg font-semibold">Хөгжүүлэлтийн промпт</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Харилцагчийн хариултаас автоматаар бүрдсэн даалгавар — Claude Code эсвэл хөгжүүлэгчид шууд өгнө.
        </p>
        {gaps.length > 0 ? (
          <div className="mb-4 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm">
            <div className="mb-2 flex items-center gap-2 font-medium text-warning">
              <AlertTriangle className="size-4" /> Харилцагчаас тодруулах {gaps.length} зүйл
            </div>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              {gaps.map((g) => <li key={g.label}>{g.question}</li>)}
            </ul>
          </div>
        ) : (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-2 text-sm text-success">
            <CircleCheck className="size-4" /> Промпт бүрэн — хөгжүүлэлт эхлүүлэхэд бэлэн.
          </div>
        )}
        <CopyPrompt text={prompt} />
      </div>
    </div>
  );
}
