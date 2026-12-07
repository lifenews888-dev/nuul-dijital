import Link from "next/link";
import { ThreadLegend, ThreadView } from "@/components/licensing/thread-view";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, AlertCircle, ShieldCheck } from "lucide-react";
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
import { adminSendRfq, adminSendClarify, adminSaveRequestItems, adminMarkMca, adminSendMsSetup, adminSaveMsInvite, adminSetEndUserDisclosure, adminAskCustomer, adminAskDistributor, setQuoteStage, adminDuplicateQuote } from "@/app/(admin)/admin/software-quotes/actions";
import { RequestItemsForm } from "@/components/admin/request-items-form";
import {
  assessRequest,
  emptyItem,
  guideFor,
  isPortalPriced,
  msTenantGaps,
  needsMsTenant,
  orgTypeLabel,
  pickerVendors,
  type MsTenant,
  type RequestedItem,
} from "@/data/license-guide";
import { readPricingSettings } from "@/lib/licensing/pricing";
import { priceProduct, formatMnt as formatLicenseMnt } from "@/lib/licensing/price";
import { clarifyUrl, distributorUrl } from "@/lib/licensing/clarify";
import { msSetupUrl, quoteNeedsAzure } from "@/lib/licensing/ms-setup";
import { MS_CSP_READY } from "@/data/mcd-guide";
import {
  DISCLOSE_REASONS,
  discloseReasonLabel,
  disclosureSuggestions,
  endUserForDistributor,
  readDisclosure,
} from "@/lib/licensing/end-user";
import { readThread } from "@/lib/licensing/rfq-thread";
import { DistributorPriceForm } from "@/components/admin/distributor-price-form";
import { STAGES, effectiveStage } from "@/lib/licensing/stages";
import { buildAdvice } from "@/lib/licensing/advisor";
import { getLicenseOffers } from "@/lib/licensing/catalog";
import { profileLines } from "@/data/license-advisory";
import { loadRequestProfile } from "@/lib/licensing/request-profile";
import { loadQuoteView, quoteViewLabel } from "@/lib/licensing/quote-views";
import { LicenseAdvisor } from "@/components/admin/license-advisor";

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
  const [company, { vendors }, automation, offers] = await Promise.all([
    getCompanyProfile(),
    getSoftwareCatalogue(),
    getAutomationSettings(),
    getLicenseOffers(),
  ]);
  const stage = effectiveStage(q);
  const vendorGuess =
    vendors.find((v) => q.vendor?.toLowerCase().includes(v.slug) || q.vendor?.toLowerCase().includes(v.name.toLowerCase()))?.slug ??
    "other";
  const requested = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  const assessment = assessRequest(q);
  // Older rows (and databases before the requestProfile migration) have none.
  const requestProfile = await loadRequestProfile(q.id);
  const quoteView = q.accessToken ? await loadQuoteView(q.id) : null;
  const advice = buildAdvice({
    items: requested,
    profile: requestProfile,
    orgType: q.orgType,
    procurement: q.procurement,
    offers: offers.map((o) => ({ name: [o.name, o.edition].filter(Boolean).join(" "), vendorSlug: o.vendorSlug, unitMnt: o.unitMnt, termMonths: o.termMonths })),
  });
  const thread = readThread(q);
  const msTenant = (q.msTenant ?? null) as MsTenant | null;
  const showMs =
    needsMsTenant(requested) ||
    (Array.isArray(q.quotedItems) && (q.quotedItems as { vendorSlug?: string }[]).some((l) => l.vendorSlug === "microsoft"));
  const azure = quoteNeedsAzure(q);
  const portalLines = requested.filter(isPortalPriced);
  // Catalogue SKUs that look like the requested portal-priced editions.
  const [skuRows, pricing] = portalLines.length
    ? await Promise.all([
        db.softwareProduct
          .findMany({ where: { active: true, vendorSlug: { in: [...new Set(portalLines.map((l) => l.vendor))] } } })
          .catch(() => []),
        readPricingSettings(),
      ])
    : [[], null];
  const skuMatches = (r: RequestedItem) =>
    skuRows.filter((p) => {
      const full = `${p.name} ${p.edition ?? ""}`.toLowerCase();
      const want = (r.edition || r.product).toLowerCase();
      return full.includes(want) || want.includes(full.trim());
    });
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
  const ref = q.quoteNumber && q.totalMnt ? q.quoteNumber : `NUUL-SW-${q.id.slice(-6).toUpperCase()}`;
  const validUntil = (q.quoteNumber && q.totalMnt && q.validUntil ? q.validUntil : new Date(Date.now() + company.quoteValidDays * 86_400_000))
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
        {q.accessToken && (
          <span className={quoteView ? "text-xs font-medium text-success" : "text-xs text-muted-foreground"}>
            {quoteViewLabel(quoteView)}
          </span>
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
                    <td className="py-2 pr-3"><span className="font-medium">{r.edition || "— хувилбар сонгоогүй"}</span><div className="text-xs text-muted-foreground">{r.product}{r.note ? ` · ${r.note}` : ""}</div>{(() => { const w = guideFor(r.vendor)?.families.find((f) => f.name === r.product)?.watch; return w ? <div className="mt-1 text-xs text-warning">Шалгах: {w}</div> : null; })()}</td>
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
        {portalLines.length > 0 && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm">
            <div className="font-medium">MONT порталд үнэ нь харагддаг мөр ({portalLines.length})</div>
            <p className="mt-1 text-muted-foreground">
              Эдгээр мөр бусдын адил MONT руу үнийн хүсэлтээр явна. Хүлээхгүйгээр хурдан санал гаргах бол portal.monttech.mn → Catalog-оос өртгийг харж доорх «Дистрибьюторын үнэ» формд оруулна.
            </p>
            <ul className="mt-2 space-y-1">
              {portalLines.map((r, n) => {
                const hits = skuMatches(r);
                return (
                  <li key={n}>
                    <span className="font-medium">{r.edition || r.product}</span> × {r.qty ?? "?"} —{" "}
                    {hits.length ? (
                      hits.map((h) => {
                        const pr = pricing ? priceProduct(h, pricing, { vendorSlug: h.vendorSlug }) : null;
                        return (
                          <span key={h.sku} className="mr-2 text-success">
                            {h.sku} {pr ? `${formatLicenseMnt(pr.unitMnt)}/нэгж` : "(үнэгүй)"}
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-warning">SKU алга — порталаас үнийг оруулна</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {showMs && (
          <div className="mt-4 rounded-xl border border-accent/20 bg-accent/[0.04] p-4 text-sm">
            <div className="font-medium">Microsoft tenant (MCD-д идэвхжүүлэхэд)</div>
            <div className="mt-1 grid gap-x-6 gap-y-1 text-muted-foreground sm:grid-cols-2">
              <span>Tenant байгаа: <span className="text-foreground">{msTenant?.has === "YES" ? "Тийм" : msTenant?.has === "NO" ? "Үгүй — шинээр үүсгэнэ" : "Тодорхойгүй"}</span></span>
              <span>Домэйн: <span className="text-foreground">{msTenant?.domain || "—"}</span></span>
              <span>Tenant ID: <span className="text-foreground">{msTenant?.tenantId || "—"}</span></span>
              <span>Global admin: <span className="text-foreground">{msTenant?.adminEmail || "—"}</span></span>
              {azure && (
                <span className="sm:col-span-2">
                  Azure owner: <span className="text-foreground">{msTenant?.azureOwners?.join(", ") || "—"}</span>
                </span>
              )}
              <span className="sm:col-span-2">
                MCA (Microsoft Customer Agreement):{" "}
                {msTenant?.mcaAcceptedAt ? (
                  <span className="text-success">
                    ✓ зөвшөөрсөн {formatDate(new Date(msTenant.mcaAcceptedAt))} · {msTenant.mcaAcceptedBy}
                    {msTenant.mcaVia === "admin" ? " (гараар бүртгэсэн)" : msTenant.mcaVia === "setup" ? " (идэвхжүүлэх хуудсаар)" : " (төлбөр хийхдээ)"}
                  </span>
                ) : (
                  <span className="text-warning">зөвшөөрөөгүй</span>
                )}
              </span>
            </div>
            {!MS_CSP_READY && (
              <p className="mt-3 rounded-lg border border-amber-400/30 bg-amber-400/[0.06] p-2 text-xs text-warning">
                Манай MPA / CSP Indirect Reseller бүртгэл дуусаагүй — MCD-д захиалга үүсгэх боломжгүй байж магадгүй. Идэвхжүүлэх хугацааг амлахаас өмнө{" "}
                <Link href="/admin/licensing/mcd" className="underline">шалгах жагсаалтыг</Link> хар.
              </p>
            )}
            <details className="mt-3 rounded-lg border border-white/10 p-3">
              <summary className="cursor-pointer text-xs font-medium text-accent">MCD-д хуулах мэдээлэл (Customer, Profile for Vendor, MCA)</summary>
              <dl className="mt-2 grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
                {[
                  ["Customer name / Company name", q.company],
                  ["INN (Tax ID) — регистр", q.regNumber || "— дутуу"],
                  ["Profile email", q.email],
                  ["Овог нэр (First / Last name)", q.contactName],
                  ["Phone", q.phone],
                  ["Address", msTenant?.profile?.address || "— дутуу"],
                  ["City", msTenant?.profile?.city || "— дутуу"],
                  ["Postal code", msTenant?.profile?.postalCode || "— дутуу"],
                  ["Country", "Mongolia"],
                  ["Domain prefix", msTenant?.domain || "—"],
                  ["Educational organization", q.orgType === "EDUCATION" ? "Тийм (support-оор батлуулна)" : "Үгүй"],
                  ["Microsoft ID (Tenant ID)", msTenant?.tenantId || "—"],
                  [
                    "MCA: Name / Surname / E-mail / Telephone",
                    msTenant?.mcaAcceptor
                      ? `${msTenant.mcaAcceptor.firstName} / ${msTenant.mcaAcceptor.lastName} / ${msTenant.mcaAcceptor.email} / ${msTenant.mcaAcceptor.phone ?? "—"}`
                      : msTenant?.mcaAcceptedAt
                        ? msTenant.mcaAcceptedBy ?? "—"
                        : "— зөвшөөрөөгүй",
                  ],
                  ["MCA Date of Agreement", msTenant?.mcaAcceptedAt ? formatDate(new Date(msTenant.mcaAcceptedAt)) : "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <dt className="text-muted-foreground">{k}:</dt>
                    <dd className={String(v).startsWith("—") ? "text-warning" : "select-all text-foreground"}>{v}</dd>
                  </div>
                ))}
              </dl>
            </details>
            {!msTenant?.mcaAcceptedAt && (
              <form action={adminMarkMca} className="mt-2 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={q.id} />
                <input
                  name="note"
                  placeholder="Хэн, яаж зөвшөөрсөн (жишээ: Хулан, утсаар 12/02)"
                  className="h-8 min-w-[260px] flex-1 rounded-md border border-border bg-background px-2 text-xs"
                />
                <Button type="submit" variant="outline" size="sm">MCA зөвшөөрснийг бүртгэх</Button>
              </form>
            )}
            {msTenantGaps(msTenant, { azure }).length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-warning">
                {msTenantGaps(msTenant, { azure }).map((g) => <li key={g}>{g}</li>)}
              </ul>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <form action={adminSendMsSetup}>
                <input type="hidden" name="id" value={q.id} />
                <Button type="submit" size="sm" variant="outline" disabled={!mailConfigured}>
                  <Mail className="size-4" /> {msTenant?.setupSentAt ? "Идэвхжүүлэх мэдээллийн хүсэлтийг дахин илгээх" : "Идэвхжүүлэх мэдээлэл + MCA-г албан бичгээр асуух"}
                </Button>
              </form>
              <a href={msSetupUrl(q.id)} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">Харилцагчийн хуудас →</a>
              {msTenant?.setupSentAt && <span className="text-xs text-muted-foreground">Асуусан: {formatDate(new Date(msTenant.setupSentAt))}</span>}
              {msTenant?.setupSubmittedAt && <span className="text-xs text-success">Хариулсан: {formatDate(new Date(msTenant.setupSubmittedAt))}</span>}
            </div>
            {msTenant?.has !== "NO" && (
              <form action={adminSaveMsInvite} className="mt-3 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={q.id} />
                <input
                  name="inviteUrl"
                  defaultValue={msTenant?.inviteUrl ?? ""}
                  placeholder="MCD импортын имэйлээр ирсэн reseller урилгын холбоос (https://admin.microsoft.com/…)"
                  className="h-8 min-w-[320px] flex-1 rounded-md border border-border bg-background px-2 text-xs"
                />
                <label className="flex items-center gap-1 text-xs text-muted-foreground">
                  <input type="checkbox" name="send" /> Global admin-д албан бичгээр илгээх
                </label>
                <Button type="submit" variant="outline" size="sm">Хадгалах</Button>
              </form>
            )}
            <ol className="mt-3 list-decimal space-y-0.5 pl-5 text-xs text-muted-foreground">
              <li>MCD → Settings → Importing a Microsoft Profile: харилцагчийн Tenant ID-г оруулж «Send Email».</li>
              <li>Ирсэн урилгын холбоосыг харилцагчийн global admin portal.office.com-д нэвтэрч баталгаажуулна.</li>
              <li>Статус «Import Completed» болтол (~1 цаг) хүлээгээд MCA-г харилцагчийн нэрээр батална (дээрх «MCA» мөр ✓ байх ёстой).</li>
              <li>Catalog → бүтээгдэхүүн → Create: Payer = Нүүл Дижитал, Customer = энэ байгууллага{q.orgType === "EDUCATION" ? ", Academic шинж тэмдэг тавьж support-оор батлуулна" : ""}.</li>
              <li>Tenant байхгүй бол бид шинээр үүсгэж, домэйныг холбоод дээрх алхмыг хийнэ.</li>
              {azure && <li>Azure: «Administrator» талбарт дээрх Owner имэйлүүдийг (2 хүртэл) заавал бичиж, зарцуулалтын зогсоох хязгаарыг тавина.</li>}
              <li>Захиалгын Note талбарт үнийн саналын дугаарыг бичнэ{q.quoteNumber ? ` (${q.quoteNumber})` : ""}. «Creating» байхад давхар бүү үүсгэ.</li>
            </ol>
            <Link href="/admin/licensing/mcd" className="mt-2 inline-block text-xs text-accent hover:underline">MCD-ийн бүрэн заавар →</Link>
          </div>
        )}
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
              vendors={pickerVendors(vendors.map((v) => ({ slug: v.slug, name: v.name })))}
              action={adminSaveRequestItems}
            />
          </div>
        </details>
      </div>

      {/* Advice: variants, official rules, distributor guidance, reply text */}
      <LicenseAdvisor advice={advice} profileRows={profileLines(requestProfile)} />

      {/* Company confidential: what the distributor sees of this customer */}
      {(() => {
        const disclosure = readDisclosure(q);
        const seen = endUserForDistributor(q);
        const suggest = disclosureSuggestions(q);
        return (
          <div
            className={`mb-6 rounded-2xl border p-5 text-sm ${
              disclosure.disclosed ? "border-amber-400/30 bg-amber-400/[0.05]" : "border-emerald-400/25 bg-emerald-400/[0.04]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="size-4" /> Байгууллагын нууц — MONT-д харагдах эцсийн хэрэглэгч
              </div>
              <Link href="/admin/licensing/confidential" className="text-xs text-accent hover:underline">Дүрэм →</Link>
            </div>
            <p className="mt-2">
              MONT харж байгаа нь: <strong>{seen.name}</strong>
              {seen.regNumber ? ` (ТТД ${seen.regNumber})` : ""}
              {disclosure.disclosed ? (
                <span className="ml-2 text-warning">
                  · Нэр нээгдсэн: {discloseReasonLabel(disclosure.reason?.split(":")[0])}
                  {disclosure.reason?.startsWith("OTHER:") ? ` — ${disclosure.reason.slice(6).trim()}` : ""}
                  {disclosure.at ? ` (${formatDate(new Date(disclosure.at))}, ${disclosure.by ?? ""})` : ""}
                </span>
              ) : (
                <span className="ml-2 text-success">· Нэр, регистр, холбоо барих хүн, утас, имэйл, домэйн нууцлагдсан</span>
              )}
            </p>
            {!disclosure.disclosed && suggest.length > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Нэр хэрэгтэй байж магадгүй: {suggest.map((r) => discloseReasonLabel(r).split(" — ")[0]).join("; ")}. Шаардлагатай болсон үед л нээнэ.
              </p>
            )}
            {disclosure.disclosed ? (
              <form action={adminSetEndUserDisclosure} className="mt-3">
                <input type="hidden" name="id" value={q.id} />
                <input type="hidden" name="disclose" value="0" />
                <Button type="submit" size="sm" variant="outline">Дахин нууцлах</Button>
              </form>
            ) : (
              <form action={adminSetEndUserDisclosure} className="mt-3 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={q.id} />
                <input type="hidden" name="disclose" value="1" />
                <select name="reason" defaultValue={suggest[0] ?? ""} className="h-8 rounded-md border border-border bg-background px-2 text-xs">
                  <option value="" disabled>Нээх шалтгаан…</option>
                  {DISCLOSE_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
                <input name="note" placeholder="Тайлбар («Бусад» бол заавал)" className="h-8 min-w-[220px] flex-1 rounded-md border border-border bg-background px-2 text-xs" />
                <Button type="submit" size="sm" variant="outline">MONT-д нэрийг нээх</Button>
              </form>
            )}
          </div>
        );
      })()}

      {/* Automatic loop: distributor ↔ customer */}
      <div className="mb-6 admin-card p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Харилцаа: Харилцагч ↔ MONT ↔ Нүүл</h2>
            <ThreadLegend />
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <a href={distributorUrl(q.id)} target="_blank" rel="noreferrer" className="text-accent hover:underline">MONT-ийн хариу хуудас →</a>
            <a href={clarifyUrl(q.id)} target="_blank" rel="noreferrer" className="text-accent hover:underline">Харилцагчийн хуудас →</a>
          </div>
        </div>
        {thread.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {q.rfqSentAt
              ? "MONT руу хүсэлт явсан. MONT үнээ оруулбал харилцагчид үнийн санал автоматаар очно; асуулт асуувал харилцагч руу шууд очиж, хариулт нь MONT руу буцна."
              : "MONT руу хүсэлт хараахан явуулаагүй."}
          </p>
        ) : (
          <ThreadView thread={thread} />
        )}
        <form action={adminAskCustomer} className="mt-4 space-y-2">
          <input type="hidden" name="id" value={q.id} />
          <textarea
            name="text"
            required
            rows={3}
            placeholder="Харилцагч эсвэл MONT руу асуулт, тайлбар бичих…"
            className="w-full rounded-xl border border-white/10 bg-background px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="outline" size="sm">Харилцагч руу илгээх</Button>
            <Button type="submit" formAction={adminAskDistributor} variant="outline" size="sm">MONT руу илгээх</Button>
            <span className="self-center text-xs text-muted-foreground">Хариу энэ хэсэгт ирж, танд имэйлээр мэдэгдэнэ.</span>
          </div>
        </form>
      </div>

      {/* Sales pipeline: where this enquiry stands and the next automatic step */}
      <div className="mb-6 space-y-4 admin-card p-6">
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
            Дистрибьютор: {automation.distributorEmails.join(", ") || "тохируулаагүй"}{/microsoft/i.test(q.vendor ?? "") && automation.distributorChannelEmails.length ? ` (cc ${automation.distributorChannelEmails.join(", ")})` : ""} · лавлах {rfqReference(q)}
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
        <div className="mb-6 space-y-3">
          <form action={adminDuplicateQuote} className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <input type="hidden" name="id" value={q.id} />
            <span>Сонголтын хувилбаруудыг (жишээ нь жилийн ба байнгын лиценз) тусдаа үнийн санал болгох бол:</span>
            <button type="submit" className="rounded-lg border border-fg/15 px-3 py-1.5 text-foreground hover:border-accent hover:text-accent">
              Хувилбар үүсгэх (хуулбар)
            </button>
          </form>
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
        <div className="flex flex-col gap-5 admin-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            Хүсэлтийн мэдээлэл
            <span className="rounded-full border border-emerald-400/30 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-success">Байгууллагын нууц</span>
          </h2>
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
        <div className="flex flex-col gap-4 admin-card p-6">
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
