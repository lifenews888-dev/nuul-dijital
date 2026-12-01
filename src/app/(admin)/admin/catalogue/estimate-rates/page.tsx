import { requireUser } from "@/lib/admin";
import { saveEstimateRates } from "@/app/(admin)/admin/catalogue/actions";
import { AdminHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FEATURE, estimateBrief, formatMnt } from "@/lib/estimate";
import { readEstimateRates } from "@/lib/estimate-rates";

export const dynamic = "force-dynamic";

const ALL_FEATURES = Object.values(FEATURE);

/** Worked examples so the admin sees what a rate change does to real quotes. */
const EXAMPLES = [
  { label: "5 хуудастай танилцуулга сайт", brief: { services: ["Вэб хөгжүүлэлт"], features: [] } },
  {
    label: "Онлайн дэлгүүр (QPay, захиалга, бүртгэл)",
    brief: { services: ["E-commerce систем"], features: [FEATURE.qpay, FEATURE.orders, FEATURE.auth] },
  },
  {
    label: "Дэлгүүр + AI чатбот + И-баримт",
    brief: { services: ["E-commerce систем", "AI чатбот"], features: [FEATURE.qpay, FEATURE.ebarimt] },
  },
  {
    label: "Цаг захиалгатай үйлчилгээний сайт",
    brief: { services: ["Вэб хөгжүүлэлт"], features: [FEATURE.booking, FEATURE.qpay, FEATURE.notify] },
  },
];

export default async function EstimateRatesPage() {
  await requireUser();
  const rates = await readEstimateRates();
  const services = Object.entries(rates.services);

  return (
    <div className="max-w-5xl space-y-6">
      <AdminHeader
        title="Төслийн үнэлгээний тариф"
        description="Сайт, систем хийлгэх хүсэлтэд автоматаар гарах үнийн тооцоо эндээс хамаарна. Үйлчилгээ бүр багц — багцад багтсан функцийг дахин тооцохгүй. Нүүр хуудасны тооцоолуур болон админы үнэлгээ хоёулаа энэ тарифыг ашиглана."
      />

      <div className="rounded-2xl border border-white/10 bg-card p-5">
        <h2 className="mb-3 text-sm font-semibold">Одоогийн тарифаар жишээ үнэлгээ</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {EXAMPLES.map((e) => {
            const est = estimateBrief(e.brief, rates);
            return (
              <div key={e.label} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3 py-2 text-sm">
                <span className="min-w-0 text-muted-foreground">{e.label}</span>
                <span className="shrink-0 font-semibold text-accent-cyan">{formatMnt(est.min)} – {formatMnt(est.max)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <form action={saveEstimateRates} className="space-y-6">
        <div className="rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="mb-1 text-sm font-semibold">Үйлчилгээний багц</h2>
          <p className="mb-4 text-xs text-muted-foreground">Суурь үнэ (₮, НӨАТ-гүй) ба багцад аль хэдийн багтсан функцүүд.</p>
          <div className="space-y-4">
            {services.map(([name, s], i) => (
              <div key={name} className="grid gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0 md:grid-cols-[220px_160px_1fr] md:items-start">
                <div className="pt-2 text-sm font-medium">{name}</div>
                <Input name={`svc_${i}_base`} type="number" step="50000" defaultValue={s.base} aria-label={`${name} суурь үнэ`} />
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
                  {ALL_FEATURES.map((f) => (
                    <label key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <input type="checkbox" name={`svc_${i}_inc`} value={f} defaultChecked={s.includes.includes(f)} className="size-3.5" />
                      {f}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="mb-1 text-sm font-semibold">Нэмэлт функц</h2>
          <p className="mb-4 text-xs text-muted-foreground">Багцад багтаагүй функц сонгогдвол нэмэгдэнэ. Тэмдэглэсэн нь "хүнд" функц.</p>
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Энгийн функц (₮)</span><Input name="lightFeature" type="number" step="50000" defaultValue={rates.lightFeature} /></label>
            <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Хүнд функц (₮)</span><Input name="heavyFeature" type="number" step="50000" defaultValue={rates.heavyFeature} /></label>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {ALL_FEATURES.map((f) => (
              <label key={f} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <input type="checkbox" name="heavy" value={f} defaultChecked={rates.heavyFeatures.includes(f)} className="size-4" />
                {f}
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-4 rounded-2xl border border-white/10 bg-card p-5 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Багцад орох хуудас</span><Input name="pagesIncluded" type="number" defaultValue={rates.pagesIncluded} /></label>
          <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Нэмэлт хуудас бүр (₮)</span><Input name="extraPage" type="number" step="50000" defaultValue={rates.extraPage} /></label>
          <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Лого, брэнд (лого байхгүй үед, ₮)</span><Input name="branding" type="number" step="50000" defaultValue={rates.branding} /></label>
          <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Хоёр дахь үйлчилгээний хөнгөлөлт %</span><Input name="bundleDiscountPct" type="number" defaultValue={rates.bundleDiscountPct} /></label>
          <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Үнийн хүрээ ±%</span><Input name="spreadPct" type="number" defaultValue={rates.spreadPct} /></label>
          <label className="flex flex-col gap-1.5 text-sm"><span className="font-medium">Бөөрөнхийлөх (₮)</span><Input name="roundTo" type="number" defaultValue={rates.roundTo} /></label>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="submit">Тариф хадгалах</Button>
          <Button type="submit" name="reset" value="1" variant="outline">Анхны тариф руу буцаах</Button>
        </div>
      </form>
    </div>
  );
}
