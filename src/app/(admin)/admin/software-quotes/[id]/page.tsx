import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/admin";
import {
  sendSoftwareQuoteReply,
  setSoftwareQuoteStatus,
  deleteSoftwareQuote,
} from "@/app/(admin)/admin/actions";
import { AdminHeader } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusSelect } from "@/components/admin/status-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { getCompanyProfile, isProfileComplete } from "@/lib/company-profile";
import { getSoftwareCatalogue } from "@/lib/content";
import { getAutomationSettings } from "@/lib/licensing/automation";
import { rfqReference, type DistributorLine } from "@/lib/licensing/rfq";
import { adminSendRfq, adminSendClarify, adminSaveRequestItems, setQuoteStage } from "@/app/(admin)/admin/software-quotes/actions";
import { RequestItemsForm } from "@/components/admin/request-items-form";
import { assessRequest, emptyItem, guideFor, orgTypeLabel, type RequestedItem } from "@/data/license-guide";
import { clarifyUrl } from "@/lib/licensing/clarify";
import { DistributorPriceForm } from "@/components/admin/distributor-price-form";
import { STAGES, effectiveStage } from "@/lib/licensing/stages";

export const dynamic = "force-dynamic";

const STATUS = [
  { value: "NEW", label: "Шинэ" },
  { value: "CONTACTED", label: "Холбогдсон" },
  { value: "QUALIFIED", label: "Шалгарсан" },
  { value: "WON", label: "Хожсон" },
  { value: "LOST", label: "Алдсан" },
];

// The intake stores the machine value; these are what a person reads.
const PURCHASE: Record<string, string> = {
  NEW: "Шинээр авах",
  RENEWAL: "Сунгах",
  BOTH: "Шинэ + сунгалт",
};
const PROCUREMENT: Record<string, string> = {
  DIRECT: "Шууд худалдан авалт",
  TENDER: "Тендер",
  RESEARCH: "Үнийн судалгаа",
};

function Field({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 whitespace-pre-line">{value}</div>
    </div>
  );
}

export default async function SoftwareQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const q = await db.softwareQuote.findUnique({ where: { id } });
  if (!q) notFound();

  // Read at render so the page can say plainly whether pressing send will do
  // anything, instead of letting an admin find out by getting no reply.
  const mailConfigured = Boolean(process.env.RESEND_API_KEY);

  // A corporate buyer checks who is quoting before what it costs, so surface a
  // missing legal identity here rather than letting it go out incomplete.
  const [company, { vendors }, automation] = await Promise.all([
    getCompanyProfile(),
    getSoftwareCatalogue(),
    getAutomationSettings(),
  ]);
  const stage = effectiveStage(q);
  const vendorGuess =
    vendors.find((v) => q.vendor?.toLowerCase().includes(v.slug) || q.vendor?.toLowerCase().includes(v.name.toLowerCase()))?.slug ??
    "other";
  const requested = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  const assessment = assessRequest(q);
  const termMonths = (model?: string) => (model?.includes("3 жил") ? 36 : model?.includes("2 жил") ? 24 : 12);
  const initialLines: DistributorLine[] = Array.isArray(q.distributorItems)
    ? (q.distributorItems as unknown as DistributorLine[])
    : requested.length
      ? requested.map((r) => ({
          name: [guideFor(r.vendor)?.name ?? r.vendorName, r.edition || r.product].filter(Boolean).join(" ").slice(0, 200),
          seats: r.qty ?? 1,
          termMonths: termMonths(r.model),
          cost: 0,
          currency: "USD" as const,
          marginPct: null,
        }))
      : [{ name: q.products.slice(0, 200), seats: q.seats ?? 1, termMonths: 12, cost: 0, currency: "USD", marginPct: null }];
  const profileComplete = isProfileComplete(company);
  const ref = `NUUL-SW-${q.id.slice(-6).toUpperCase()}`;
  const validUntil = new Date(Date.now() + company.quoteValidDays * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const draft = [
    `Танай "${q.company}" байгууллагаас ирүүлсэн ${q.vendor ?? "программ хангамжийн"} лицензийн хүсэлтэд баярлалаа.`,
    ...(q.purchaseType ? [``, `Худалдан авалтын төрөл: ${PURCHASE[q.purchaseType] ?? q.purchaseType}`] : []),
    ``,
    `Хүсэлтийн дагуу дараах үнийн саналыг хүргүүлж байна:`,
    ``,
    `[Бүтээгдэхүүн / лицензийн төрөл]`,
    `[Хугацаа: ${q.term ?? "—"}]`,
    `[Хэрэглэгчийн тоо: ${q.seats ?? "—"}]`,
    `[Нийт үнэ: ₮]`,
    ``,
    `Үнийн санал ... хүртэл хүчинтэй. Асуух зүйл байвал энэ имэйлд хариулах эсвэл ${siteConfig.phone} дугаараар холбогдоорой.`,
  ].join("\n");

  return (
    <div>
      <Link
        href="/admin/software-quotes"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Бүх лицензийн хүсэлт
      </Link>

      <AdminHeader title={q.company} description={`Хүсэлт ирсэн: ${formatDate(q.createdAt)}`} />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <StatusSelect
          action={setSoftwareQuoteStatus}
          id={q.id}
          value={q.status}
          options={STATUS}
        />
        <DeleteButton action={deleteSoftwareQuote} id={q.id} />
        {q.accessToken && (
          <a
            href={`/software/quote/${q.accessToken}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center rounded-full border border-accent/40 px-4 text-sm text-accent hover:bg-accent/10"
          >
            Автомат үнийн санал {q.quoteNumber} →
          </a>
        )}
        {q.source && (
          <span className="text-xs text-muted-foreground">
            Эх сурвалж: {q.source === "instant" ? "сайтын шууд үнэ" : q.source === "chat" ? "AI чат" : "форм"}
            {q.ackSentAt ? " · баталгаажуулах имэйл очсон" : ""}
          </span>
        )}
      </div>

      {/* What exactly they want — the distributor can only price exact lines */}
      <div className={`mb-6 rounded-2xl border p-6 ${assessment.ready ? "border-success/30 bg-card" : "border-warning/40 bg-warning/[0.04]"}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Яг юу хүсэж байна</h2>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${assessment.ready ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>
            {assessment.ready ? "Бүрэн — дистрибьютор үнэлэх боломжтой" : `${assessment.questions.length} зүйл тодорхойгүй`}
          </span>
        </div>
        {requested.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="py-2 pr-3">Үйлдвэрлэгч</th><th className="py-2 pr-3">Бүтээгдэхүүн / хувилбар</th><th className="py-2 pr-3">Хэлбэр</th><th className="py-2 pr-3 text-right">Тоо</th><th className="py-2">Төрөл</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {requested.map((r, n) => (
                  <tr key={n}>
                    <td className="py-2 pr-3">{guideFor(r.vendor)?.name ?? r.vendorName ?? r.vendor}</td>
                    <td className="py-2 pr-3"><span className="font-medium">{r.edition || "— хувилбар сонгоогүй"}</span><div className="text-xs text-muted-foreground">{r.product}{r.note ? ` · ${r.note}` : ""}</div></td>
                    <td className="py-2 pr-3">{r.model || "—"}</td>
                    <td className="py-2 pr-3 text-right">{r.qty ?? "—"}</td>
                    <td className="py-2">{r.purchase === "RENEWAL" ? "Сунгалт" : "Шинэ"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm">Харилцагч чөлөөт текстээр бичсэн: <span className="font-medium">«{q.products}»</span></p>
        )}
        <p className="mt-2 text-sm text-muted-foreground">Байгууллагын төрөл: {orgTypeLabel(q.orgType) || "—"}</p>
        {!assessment.ready && (
          <div className="mt-4">
            <div className="mb-2 text-sm font-medium text-warning">Харилцагчаас асуух:</div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {assessment.questions.map((x) => <li key={x}>{x}</li>)}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <form action={adminSendClarify}>
                <input type="hidden" name="id" value={q.id} />
                <Button type="submit" size="sm" variant="gradient" disabled={!mailConfigured}>
                  <Mail className="size-4" /> {q.clarifySentAt ? "Асуултыг дахин илгээх" : "Асуултыг харилцагч руу илгээх"}
                </Button>
              </form>
              {q.clarifySentAt && <span className="text-xs text-muted-foreground">Асуусан: {formatDate(q.clarifySentAt)}</span>}
              <a href={clarifyUrl(q.id)} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">Харилцагчийн бөглөх хуудас →</a>
            </div>
          </div>
        )}
        <details className="mt-5">
          <summary className="cursor-pointer text-sm font-medium text-accent">Мөрүүдийг гараар засах (утсаар/имэйлээр тодруулсан бол)</summary>
          <div className="mt-4">
            <RequestItemsForm
              id={q.id}
              initial={requested.length ? requested : [{ ...emptyItem(q.vendor?.split(",")[0]?.trim() ?? ""), qty: q.seats ?? undefined }]}
              orgType={q.orgType ?? ""}
              existingLicense={q.existingLicense ?? ""}
              vendors={vendors.map((v) => ({ slug: v.slug, name: v.name }))}
              action={adminSaveRequestItems}
            />
          </div>
        </details>
      </div>

      {/* Sales pipeline: where this enquiry stands and the next automatic step */}
      <div className="mb-6 space-y-4 rounded-2xl border border-white/10 bg-card p-6">
        <div className="flex flex-wrap items-center gap-2">
          {STAGES.map((s) => (
            <form key={s.value} action={setQuoteStage}>
              <input type="hidden" name="id" value={q.id} />
              <input type="hidden" name="stage" value={s.value} />
              <button
                type="submit"
                className={
                  s.value === stage
                    ? "rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white"
                    : "rounded-full border border-white/10 px-3 py-1 text-xs text-muted-foreground hover:border-white/25"
                }
              >
                {s.label}
              </button>
            </form>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span>
            Дистрибьютор: {automation.distributorEmails.join(", ") || "тохируулаагүй"} · лавлах {rfqReference(q)}
          </span>
          {q.rfqSentAt && <span>· үнэ асуусан {formatDate(q.rfqSentAt)}</span>}
          {q.distributorRepliedAt && <span>· үнэ ирсэн {formatDate(q.distributorRepliedAt)}</span>}
          <form action={adminSendRfq}>
            <input type="hidden" name="id" value={q.id} />
            <Button type="submit" variant="outline" size="sm" disabled={!mailConfigured}>
              <Mail className="size-4" /> {q.rfqSentAt ? "MONT TECH-ээс дахин асуух" : "MONT TECH-ээс үнэ асуух"}
            </Button>
          </form>
          {!assessment.ready && (
            <span className="text-xs text-warning">Хүсэлт тодорхойгүй хэвээр — эхлээд харилцагчаас тодруулахыг зөвлөж байна.</span>
          )}
        </div>
      </div>

      {stage !== "WON" && stage !== "LOST" && (
        <div className="mb-6">
          <DistributorPriceForm
            quoteId={q.id}
            initial={initialLines}
            vendorSlug={vendorGuess}
            vendors={vendors.map((v) => ({ slug: v.slug, name: v.name }))}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        {/* What they asked for */}
        <div className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-card p-6">
          <h2 className="text-lg font-semibold">Хүсэлтийн мэдээлэл</h2>
          <Field label="Байгууллага" value={q.company} />
          <Field label="ТТД" value={q.regNumber} />
          <Field label="Холбоо барих" value={q.contactName} />
          <Field label="Албан тушаал" value={q.position} />
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Имэйл</div>
            <a
              href={`mailto:${q.email}`}
              className="mt-1 block break-all text-accent hover:underline"
            >
              {q.email}
            </a>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Утас</div>
            <a href={`tel:${q.phone}`} className="mt-1 block hover:text-accent">
              {q.phone}
            </a>
          </div>
          {q.vendor && (
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                Үйлдвэрлэгч
              </div>
              <Badge variant="accent" className="mt-1.5">
                {q.vendor}
              </Badge>
            </div>
          )}
          <Field label="Бүтээгдэхүүн" value={q.products} />
          <Field label="Хэрэглэгчийн тоо" value={q.seats ? String(q.seats) : null} />
          <Field label="Хугацаа" value={q.term} />
          <Field label="Худалдан авалт" value={q.purchaseType ? PURCHASE[q.purchaseType] : null} />
          <Field label="Одоогийн лицензийн дугаар" value={q.existingLicense} />
          <Field label="Хэзээ шаардлагатай" value={q.neededBy} />
          <Field label="Хэлбэр" value={q.procurement ? PROCUREMENT[q.procurement] : null} />
          <Field label="Нэмэлт тайлбар" value={q.message} />
        </div>

        {/* Reply */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-card p-6">
          <div>
            <h2 className="text-lg font-semibold">Хариу илгээх</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {q.email} хаяг руу {siteConfig.name} нэрээр илгээгдэнэ. Хариу нь{" "}
              {siteConfig.email} руу ирнэ.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span>
                Үнийн санал №<span className="font-medium text-foreground">{ref}</span>
              </span>
              <span>
                Хүчинтэй: <span className="font-medium text-foreground">{validUntil}</span> хүртэл
              </span>
            </div>
          </div>

          {q.procurement === "TENDER" && (
            <div className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-accent" />
              <div>
                <div className="font-medium text-accent">Тендерийн хүсэлт</div>
                <p className="mt-1 text-muted-foreground">
                  Тендерт оруулах үнийн саналд ихэвчлэн тамга, гарын үсэг, компанийн
                  гэрчилгээ шаардагддаг. Энэ имэйлийг илгээхээс гадна албан бичгээр
                  баталгаажуулах эсэхийг нягтлаарай.
                </p>
              </div>
            </div>
          )}

          {!mailConfigured && (
            <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" />
              <div>
                <div className="font-medium text-warning">Имэйл тохируулаагүй байна</div>
                <p className="mt-1 text-muted-foreground">
                  <code>RESEND_API_KEY</code> болон <code>CONTACT_FROM_EMAIL</code> орчны
                  хувьсагчийг тохируулах хүртэл энэ товч ажиллахгүй. Одоохондоо дээрх имэйл
                  хаяг дээр дарж өөрийн шуудангаар хариулна уу.
                </p>
              </div>
            </div>
          )}

          {!profileComplete && (
            <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" />
              <div>
                <div className="font-medium text-warning">Компанийн хуулийн мэдээлэл дутуу</div>
                <p className="mt-1 text-muted-foreground">
                  Албан ёсны нэр, ТТД байхгүй бол үнийн саналын толгойд харагдахгүй.
                  Байгууллагын худалдан авагч үүнийг шалгадаг —{" "}
                  <Link href="/admin/settings" className="text-accent hover:underline">
                    Тохиргоо
                  </Link>{" "}
                  хэсгээс нөхөөрэй.
                </p>
              </div>
            </div>
          )}

          <form action={sendSoftwareQuoteReply} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={q.id} />
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Гарчиг</span>
              <Input
                name="subject"
                required
                defaultValue={`${q.vendor ?? "Программ хангамж"} лицензийн үнийн санал — ${siteConfig.name}`}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Захидал</span>
              {/* Prefilled from the enquiry so the reply starts from their own
                  numbers rather than a blank box. The bracketed lines are meant
                  to be replaced before sending. */}
              <Textarea name="body" required rows={14} defaultValue={draft} />
            </label>
            <Button type="submit" variant="gradient" disabled={!mailConfigured} className="self-start">
              <Mail className="size-4" /> Илгээх
            </Button>
          </form>

          <p className="text-xs text-muted-foreground">
            Захидалд компанийн хуулийн мэдээлэл, үнийн саналын дугаар, хүчинтэй хугацаа,
            нийлүүлэлтийн нөхцөл, төлбөрийн данс автоматаар нэмэгдэнэ. Илгээсний дараа төлөв
            «Холбогдсон» болж, үйл ажиллагааны бүртгэлд тэмдэглэгдэнэ.
          </p>
        </div>
      </div>
    </div>
  );
}
