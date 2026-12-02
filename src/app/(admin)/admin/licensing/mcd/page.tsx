import Link from "next/link";
import { requireUser } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { MCD_BLOCKS, MCD_MANUAL, MCD_PARTNER_CHECKLIST, MS_CSP_READY } from "@/data/mcd-guide";

export const dynamic = "force-dynamic";

/**
 * Internal manual for the distributor's cloud subscription portal (MCD):
 * how to create and run Microsoft / Azure subscriptions, in Mongolian, with
 * our own rules alongside. Not public.
 */
export default async function McdGuidePage() {
  await requireUser();

  return (
    <div className="max-w-4xl">
      <AdminHeader
        title="MCD — үүлэн лицензийн порталын заавар"
        description={`Дистрибьюторын «${MCD_MANUAL.title}» v${MCD_MANUAL.version}-ийг манай ажлын дарааллаар монгол болгосон. Зөвхөн дотоод хэрэглээнд — харилцагчид порталын болон дистрибьюторын нэрийг дурдахгүй.`}
      />

      <div className="mb-6 flex flex-wrap gap-2 text-xs">
        <Link href="/admin/licensing" className="rounded-full border border-white/10 px-3 py-1.5 text-muted-foreground hover:text-foreground">
          ← Лицензийн самбар
        </Link>
        <Link href="/admin/licensing/guide" className="rounded-full border border-white/10 px-3 py-1.5 text-muted-foreground hover:text-foreground">
          Борлуулалтын гарын авлага
        </Link>
      </div>

      <section className="mb-8 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-5">
        <h2 className="font-semibold text-amber-300">
          Microsoft борлуулахаас өмнө нэг удаа шалгах ({MCD_PARTNER_CHECKLIST.filter((c) => c.done).length}/{MCD_PARTNER_CHECKLIST.length})
        </h2>
        {!MS_CSP_READY && (
          <p className="mt-2 text-sm text-warning">
            MPA зурагдаж CSP Indirect Reseller нээгдэх хүртэл Microsoft-ын үүлэн лицензийн захиалгыг MCD-д үүсгэж чадахгүй байж магадгүй — харилцагчид идэвхжүүлэх хугацааг амлахаас өмнө шалга.
          </p>
        )}
        <ul className="mt-3 space-y-2 text-sm">
          {MCD_PARTNER_CHECKLIST.map((c) => (
            <li key={c.text} className="flex gap-2">
              <span className={c.done ? "text-success" : "text-amber-300"}>{c.done ? "✓" : "☐"}</span>
              <span>
                {c.text}
                {c.note && <span className="block text-xs text-muted-foreground">{c.note}</span>}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <nav className="mb-8 rounded-2xl border border-white/10 bg-card p-5">
        <div className="text-xs font-medium text-muted-foreground">Агуулга</div>
        <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
          {MCD_BLOCKS.map((b, i) => (
            <li key={b.id}>
              <a href={`#${b.id}`} className="text-accent hover:underline">
                {i + 1}. {b.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex flex-col gap-6">
        {MCD_BLOCKS.map((b, i) => (
          <section key={b.id} id={b.id} className="scroll-mt-20 rounded-2xl border border-white/10 bg-card p-5">
            <h2 className="text-lg font-semibold">
              {i + 1}. {b.title}
            </h2>
            {b.intro && <p className="mt-2 text-sm text-muted-foreground">{b.intro}</p>}
            {b.steps && (
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">
                {b.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            )}
            {b.points && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
                {b.points.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
            {b.warn && (
              <div className="mt-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm">
                {b.warn.map((s) => (
                  <p key={s}>⚠ {s}</p>
                ))}
              </div>
            )}
            {b.nuul && (
              <div className="mt-3 rounded-xl border border-accent/20 bg-accent/[0.05] p-3 text-sm">
                <div className="text-xs font-medium text-accent">Манайд</div>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {b.nuul.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Эх сурвалж: {MCD_MANUAL.title}, v{MCD_MANUAL.version} (2019–2020). Microsoft-ын дүрэм шинэчлэгдсэн хэсэгт шинэ дүрмийг давуу гэж тэмдэглэсэн.
      </p>
    </div>
  );
}
