import type { Metadata } from "next";
import { OfficialLicencePoints } from "@/components/software/official-licence";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site";
import { getCompanyProfile } from "@/lib/company-profile";
import { getBankSettings, isBankConfigured } from "@/lib/domains/bank-settings";
import { readQuotedItems } from "@/lib/licensing/quotes";
import { formatMnt, splitLineName, termLabel } from "@/lib/licensing/price";
import { mntInWords } from "@/lib/amount-words";
import { readPricingSettings } from "@/lib/licensing/pricing";
import { LogoMark } from "@/components/shared/logo";
import { PrintBar } from "@/components/admin/print-bar";
import { QuotePayButton } from "@/components/software/quote-pay-button";
import { QuoteViewBeacon } from "@/components/software/quote-view-beacon";
import { microsoftTerms } from "@/lib/licensing/microsoft-terms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Үнийн санал",
  robots: { index: false, follow: false },
};

const day = (d: Date) => d.toISOString().slice(0, 10);

/**
 * The public quotation a buyer opens from their email: letterhead, numbered,
 * dated, with an expiry and payment details. Prints to a clean PDF.
 * Reached only through its unguessable token.
 */
export default async function LicenseQuotePage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  setRequestLocale(locale);
  if (!process.env.DATABASE_URL || !/^[\w-]{16,64}$/.test(token)) notFound();

  const q = await db.softwareQuote.findUnique({ where: { accessToken: token } }).catch(() => null);
  if (!q) notFound();

  const [company, bank, pricing] = await Promise.all([
    getCompanyProfile(),
    getBankSettings(),
    readPricingSettings(),
  ]);
  const items = readQuotedItems(q);
  const total = q.totalMnt ?? items.reduce((s, i) => s + i.amountMnt, 0);
  const vatRate = pricing.vatPct / 100;
  const net = Math.round(total / (1 + vatRate));
  const expired = q.validUntil ? q.validUntil < new Date() : false;
  const single = items.length === 1 ? items[0] : null;
  const msTerms = microsoftTerms(items);
  // The quotation's own date (not the day the enquiry arrived): it is issued
  // quoteValidDays before it expires.
  const issued = q.validUntil ? new Date(q.validUntil.getTime() - company.quoteValidDays * 86_400_000) : q.createdAt;

  return (
    <section className="container-wide py-10">
      <div className="print-isolate print-doc mx-auto max-w-[820px] rounded-2xl bg-white p-8 text-zinc-900 shadow-2xl sm:p-10 print:rounded-none print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-zinc-200 pb-6">
          <div className="flex items-center gap-3">
            <LogoMark size={44} />
            <div>
              <div className="text-xl font-extrabold tracking-tight">{company.legalName || siteConfig.name}</div>
              <div className="text-xs text-zinc-500">
                {[company.regNumber && `ТТД: ${company.regNumber}`, company.vatNumber && `НӨАТ: ${company.vatNumber}`]
                  .filter(Boolean)
                  .join(" · ") || siteConfig.tagline}
              </div>
            </div>
          </div>
          <div className="text-right text-xs leading-relaxed text-zinc-600">
            <div>{siteConfig.address}</div>
            <div>{siteConfig.phone}</div>
            <div>{siteConfig.email}</div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">ҮНИЙН САНАЛ</h1>
            <div className="mt-1 font-mono text-sm text-zinc-500">№ {q.quoteNumber}</div>
          </div>
          <div className="text-right text-sm text-zinc-600">
            <div>Огноо: {day(issued)}</div>
            {q.validUntil && (
              <div className={expired ? "font-semibold text-red-600" : ""}>
                Хүчинтэй: {day(q.validUntil)} хүртэл{expired ? " (хугацаа дууссан)" : ""}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Хүлээн авагч</div>
            <div className="mt-1 font-semibold">{q.company}</div>
            {q.regNumber && <div className="text-sm text-zinc-600">ТТД: {q.regNumber}</div>}
            <div className="text-sm text-zinc-600">
              {q.contactName}
              {q.position ? `, ${q.position}` : ""}
            </div>
            <div className="text-sm text-zinc-600">
              {q.phone} · {q.email}
            </div>
          </div>
        </div>

        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b-2 border-zinc-900 text-left text-xs uppercase tracking-wide text-zinc-500">
              <th className="py-2 pr-2">#</th>
              <th className="py-2 pr-2">Бүтээгдэхүүн</th>
              <th className="py-2 pr-2">Хугацаа</th>
              <th className="py-2 pr-2 text-right">Тоо</th>
              <th className="py-2 pr-2 text-right">
                Нэгж үнэ
                <div className="whitespace-nowrap text-[10px] font-normal normal-case tracking-normal text-zinc-400">1 хэрэглэгчийн</div>
              </th>
              <th className="py-2 text-right">Дүн</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i, n) => (
              <tr key={i.sku} className="border-b border-zinc-200">
                <td className="py-2.5 pr-2 text-zinc-500">{n + 1}</td>
                <td className="py-2.5 pr-2">
                  <div className="font-medium">{splitLineName(i.name).title}</div>
                  {splitLineName(i.name).detail && (
                    <div className="mt-0.5 text-xs text-zinc-500">{splitLineName(i.name).detail}</div>
                  )}
                </td>
                <td className="py-2.5 pr-2">{termLabel(i.termMonths)}</td>
                <td className="py-2.5 pr-2 text-right">{i.seats}</td>
                <td className="whitespace-nowrap py-2.5 pr-2 text-right">{formatMnt(i.unitMnt)}</td>
                <td className="whitespace-nowrap py-2.5 text-right font-medium">{formatMnt(i.amountMnt)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {vatRate > 0 && company.vatNumber && (
              <>
                <tr>
                  <td colSpan={5} className="pt-4 pr-4 text-right text-zinc-600">НӨАТ-гүй дүн</td>
                  <td className="pt-4 text-right">{formatMnt(net)}</td>
                </tr>
                <tr>
                  <td colSpan={5} className="py-1 pr-4 text-right text-zinc-600">НӨАТ ({pricing.vatPct}%)</td>
                  <td className="py-1 text-right">{formatMnt(total - net)}</td>
                </tr>
              </>
            )}
            <tr>
              <td colSpan={5} className="pt-2 pr-4 text-right text-base font-bold">Нийт дүн</td>
              <td className="pt-2 text-right text-base font-bold">{formatMnt(total)}</td>
            </tr>
            <tr>
              <td colSpan={6} className="pt-1 text-right text-sm italic text-zinc-600">({mntInWords(total)})</td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Нөхцөл</h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-zinc-700">
              <li>Лицензийг албан ёсны дистрибьюторын сувгаар нийлүүлж, танай байгууллагын нэр дээр үйлдвэрлэгчийн системд бүртгэнэ.</li>
              <li>Төлбөр төгрөгөөр; И-баримтыг байгууллагын нэр дээр олгоно.</li>
              <li>Төлбөр орсны дараа идэвхжүүлэх мэдээллийг имэйлээр хүлээлгэн өгнө.</li>
              <li>Үнэ хүчинтэй хугацаандаа мөрдөгдөнө.</li>
              {msTerms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          {isBankConfigured(bank) && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Төлбөрийн данс</h2>
              <dl className="mt-2 space-y-1 text-sm text-zinc-700">
                <div>Банк: {bank.bankName}</div>
                <div>Данс: <span className="font-mono">{bank.bankAccountNumber}</span></div>
                <div>Хүлээн авагч: {bank.bankAccountName}</div>
                <div>Гүйлгээний утга: <span className="font-mono">{q.quoteNumber}</span></div>
              </dl>
            </div>
          )}
        </div>

        <div className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Албан ёсны лицензийн баталгаа</h2>
          <OfficialLicencePoints light className="mt-3" />
        </div>

        {/* Signature and seal — what makes the page an official document */}
        <div className="mt-12 flex flex-wrap items-end justify-between gap-8 break-inside-avoid">
          <div className="text-sm text-zinc-700">
            <div>Хүндэтгэсэн,</div>
            <div className="mt-1 font-semibold">{company.legalName || siteConfig.name}</div>
          </div>
          <div className="relative min-w-[360px] pt-[88px] text-sm text-zinc-700">
            {company.stampUrl && (
              // Seal over the title, signature over the line — as on a hand-signed page.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={company.stampUrl} alt="" className="pointer-events-none absolute left-12 top-2 h-32 w-auto" />
            )}
            <div className="relative flex items-end gap-3">
              <span className="whitespace-nowrap">{company.signatoryTitle || "Гүйцэтгэх захирал"}</span>
              <span className="mb-1 inline-block w-52 border-b border-zinc-400" aria-hidden />
              <span className="whitespace-nowrap font-semibold">{company.signatoryName || ""}</span>
            </div>
            {!company.stampUrl && <div className="mt-2 text-xs text-zinc-400">(Тамга)</div>}
          </div>
        </div>

        <div className="mt-10 border-t border-zinc-200 pt-4 text-[11px] leading-relaxed text-zinc-500">
          <span className="font-semibold text-zinc-700">{company.legalName || siteConfig.name}</span>
          {company.regNumber ? ` · ТТД ${company.regNumber}` : ""} · {siteConfig.address} · {siteConfig.phone} · {siteConfig.email} ·{" "}
          {siteConfig.url.replace(/^https?:\/\//, "")}
          <div className="mt-1">Дурдсан бүтээгдэхүүний нэр, барааны тэмдэг нь тухайн эрх эзэмшигчийн өмч юм.</div>
        </div>
      </div>

      {!expired && items.length > 0 && q.stage !== "WON" && (
        <div className="no-print mx-auto mt-6 flex max-w-[820px] flex-wrap justify-center gap-3">
          <QuotePayButton
            token={token}
            label={single ? single.name : `${items.length} бүтээгдэхүүн`}
            seats={items.reduce((s, i) => s + i.seats, 0)}
            termMonths={items[0].termMonths}
            totalMnt={total}
            microsoftTerms={msTerms.length ? msTerms : undefined}
          />
        </div>
      )}
      <PrintBar />
      <QuoteViewBeacon token={token} />
    </section>
  );
}
