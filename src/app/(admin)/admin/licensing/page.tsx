import Link from "next/link";
import { AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser, safe } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckboxField } from "@/components/admin/fields";
import { readPricingSettings } from "@/lib/licensing/pricing";
import { effectiveUsdRate, formatMnt } from "@/lib/licensing/price";
import { getAutomationSettings, getFxMeta } from "@/lib/licensing/automation";
import { STAGES, effectiveStage } from "@/lib/licensing/stages";
import { saveAutomationSettings, syncRateNow } from "@/app/(admin)/admin/software-quotes/actions";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const HOUR = 3_600_000;

/**
 * One screen for licence sales: what needs a person today, where every enquiry
 * stands, what the exchange rate is, and which automatic steps are switched on.
 */
export default async function LicensingControlPage() {
  await requireUser();
  const now = new Date();
  const [quotes, pricing, fx, auto, ending, paid] = await Promise.all([
    safe(
      () =>
        db.softwareQuote.findMany({
          orderBy: { createdAt: "desc" },
          take: 300,
          select: {
            id: true, company: true, products: true, status: true, stage: true, createdAt: true,
            rfqSentAt: true, validUntil: true, totalMnt: true, quoteNumber: true, source: true,
          },
        }),
      []
    ),
    readPricingSettings(),
    getFxMeta(),
    getAutomationSettings(),
    safe(
      () =>
        db.subscription.findMany({
          where: { serviceType: "LICENSE", status: { in: ["ACTIVE", "PAST_DUE"] }, currentPeriodEnd: { lte: new Date(now.getTime() + 30 * 24 * HOUR) } },
          include: { organization: { select: { name: true } } },
          orderBy: { currentPeriodEnd: "asc" },
          take: 20,
        }),
      []
    ),
    safe(
      () =>
        db.serviceOrder.findMany({
          where: { serviceType: "LICENSE", status: { in: ["PAID", "FULFILLING"] } },
          orderBy: { createdAt: "asc" },
          take: 20,
        }),
      []
    ),
  ]);

  const counts = Object.fromEntries(STAGES.map((s) => [s.value, 0])) as Record<string, number>;
  for (const q of quotes) counts[effectiveStage(q)]++;

  const waitingUs = quotes.filter((q) => effectiveStage(q) === "NEW" && now.getTime() - q.createdAt.getTime() > 4 * HOUR);
  const waitingDistributor = quotes.filter(
    (q) => effectiveStage(q) === "RFQ_SENT" && q.rfqSentAt && now.getTime() - q.rfqSentAt.getTime() > 24 * HOUR
  );
  const expiringQuotes = quotes.filter(
    (q) => effectiveStage(q) === "QUOTED" && q.validUntil && q.validUntil > now && q.validUntil.getTime() - now.getTime() < 3 * 24 * HOUR
  );
  const mailOk = Boolean(process.env.RESEND_API_KEY);

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Лицензийн автоматжуулалт"
        description="Хүсэлт → дистрибьютор → үнийн санал → төлбөр → хүлээлгэн өгөх → сунгалт. Бүх алхам нэг дор."
      />

      {!mailOk && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <strong>Имэйл тохируулаагүй (RESEND_API_KEY).</strong> Автомат мэдэгдэл, MONT TECH-ийн хүсэлт, үнийн санал имэйлээр
            явахгүй. Vercel дээр RESEND_API_KEY-г нэмж, nuul.digital домэйнээ Resend-д баталгаажуулна уу.
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-5">
        {STAGES.map((s) => (
          <Link
            key={s.value}
            href={`/admin/software-quotes?stage=${s.value}`}
            className="rounded-2xl border border-white/10 bg-card p-4 transition-colors hover:border-white/25"
          >
            <div className="text-2xl font-bold">{counts[s.value]}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AttentionList title="4 цагаас дээш хариугүй хүсэлт" items={waitingUs.map((q) => ({ id: q.id, title: q.company, sub: q.products }))} />
        <AttentionList
          title="MONT TECH 24 цагт үнэ ирүүлээгүй"
          items={waitingDistributor.map((q) => ({ id: q.id, title: q.company, sub: `${q.products} · асуусан ${formatDate(q.rfqSentAt!)}` }))}
        />
        <AttentionList
          title="3 хоногт хугацаа нь дуусах үнийн санал"
          items={expiringQuotes.map((q) => ({ id: q.id, title: `${q.company} · ${q.quoteNumber}`, sub: `${q.totalMnt ? formatMnt(q.totalMnt) : ""} · ${formatDate(q.validUntil!)} хүртэл` }))}
        />
        <div className="rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="font-semibold">Төлөгдсөн, хүлээлгэн өгөөгүй лиценз</h2>
          {paid.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Байхгүй.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {paid.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/services/orders/${o.id}`} className="hover:text-accent hover:underline">
                    {o.orderNumber} · {o.company ?? o.customerName} · {formatMnt(o.totalAmount)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-card p-5 lg:col-span-2">
          <h2 className="font-semibold">30 хоногт дуусах лиценз</h2>
          {ending.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Байхгүй.</p>
          ) : (
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {ending.map((s) => (
                <li key={s.id}>
                  {s.organization.name} · {s.planKey} · <span className="text-amber-300">{formatDate(s.currentPeriodEnd)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="font-semibold">Валютын ханш</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Албан ханш (USD)</dt>
              <dd className="text-lg font-semibold">{pricing.usdRate ? `${pricing.usdRate.toLocaleString("mn-MN")}₮` : "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Тооцоолох ханш (+{pricing.fxBufferPct}%)</dt>
              <dd className="text-lg font-semibold text-accent">
                {pricing.usdRate ? `${Math.round(effectiveUsdRate(pricing)).toLocaleString("mn-MN")}₮` : "—"}
              </dd>
            </div>
            <div className="col-span-2 text-xs text-muted-foreground">
              {fx.date ? `${fx.source ?? ""} · ${fx.date}` : "Автоматаар татаж амжаагүй"} · ашиг {pricing.marginPct}% · татварын нэмэгдэл {pricing.vatPct}%
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <form action={syncRateNow}>
              <Button type="submit" variant="outline" size="sm">
                <RefreshCw className="size-4" /> Монголбанкнаас одоо татах
              </Button>
            </form>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/catalogue/licenses">
                Ашиг, нэмэгдэл, SKU <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        <form action={saveAutomationSettings} className="space-y-3 rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="font-semibold">Автомат алхмууд</h2>
          <CheckboxField name="ackEmail" label="Хүсэлт ирэхэд харилцагчид баталгаажуулах имэйл" defaultChecked={auto.ackEmail} />
          <CheckboxField name="autoRfq" label="Үнэгүй бүтээгдэхүүнд MONT TECH-ээс автоматаар үнэ асуух" defaultChecked={auto.autoRfq} />
          <CheckboxField name="autoQuote" label="MONT үнээ хариу хуудсанд оруулахад харилцагчид үнийн саналыг шууд илгээх" defaultChecked={auto.autoQuote} />
          <CheckboxField name="adminAlerts" label="Хариугүй хүсэлт, дистрибьюторын саатлын сануулга" defaultChecked={auto.adminAlerts} />
          <CheckboxField name="quoteFollowUp" label="3 хоногийн дараа харилцагчид дагалтын имэйл" defaultChecked={auto.quoteFollowUp} />
          <CheckboxField name="renewalReminder" label="Лиценз дуусахаас 30 хоногийн өмнө сануулга" defaultChecked={auto.renewalReminder} />
          <CheckboxField name="fxAuto" label="Монголбанкны ханшийг өдөр бүр автоматаар татах" defaultChecked={auto.fxAuto} />
          <CheckboxField name="distributorNudge" label="MONT 24 цагт үнэ ирүүлээгүй бол MONT-д нэг удаа сануулах (account manager-ийг cc-д)" defaultChecked={auto.distributorNudge} />
          <div className="space-y-3 rounded-xl border border-white/10 p-3">
            <div className="text-sm font-medium">MONT-ын хаягууд — зориулалтаар</div>
            <label className="flex flex-col gap-1.5 text-sm">
              <span>Борлуулалт (sales) — бүх үнийн хүсэлт, асуулт <em>To</em>-д</span>
              <Textarea name="distributorEmails" rows={1} defaultValue={auto.distributorEmails.join(", ")} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span>Channel manager — Microsoft (CSP, MCD) хүсэлтэд <em>cc</em></span>
              <Textarea name="distributorChannelEmails" rows={1} defaultValue={auto.distributorChannelEmails.join(", ")} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span>Key account manager — гэрээ, хариу удаашрахад сануулгын <em>cc</em></span>
              <Textarea name="distributorAccountEmails" rows={1} defaultValue={auto.distributorAccountEmails.join(", ")} />
            </label>
          </div>
          <Button type="submit" variant="gradient">Хадгалах</Button>
        </form>
      </div>
    </div>
  );
}

function AttentionList({ title, items }: { title: string; items: { id: string; title: string; sub: string }[] }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card p-5">
      <h2 className="flex items-center gap-2 font-semibold">
        {title}
        {items.length > 0 && <span className="rounded-full bg-amber-400/15 px-2 text-xs text-amber-300">{items.length}</span>}
      </h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Байхгүй.</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {items.slice(0, 8).map((i) => (
            <li key={i.id}>
              <Link href={`/admin/software-quotes/${i.id}`} className="font-medium hover:text-accent hover:underline">
                {i.title}
              </Link>
              <div className="line-clamp-1 text-xs text-muted-foreground">{i.sub}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
