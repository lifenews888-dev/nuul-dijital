import { Check, ShieldCheck, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { OFFICIAL_COMPARISON, OFFICIAL_PATH, OFFICIAL_POINTS } from "@/data/official-licence";
import { cn } from "@/lib/utils";

/** The four promises behind every licence we sell. */
export function OfficialLicencePoints({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {OFFICIAL_POINTS.map((p) => (
        <li
          key={p.title}
          className={cn(
            "flex items-start gap-3 rounded-2xl border p-4",
            light ? "border-emerald-200 bg-emerald-50" : "border-emerald-400/25 bg-emerald-500/[0.06]"
          )}
        >
          <ShieldCheck className={cn("mt-0.5 size-5 shrink-0", light ? "text-emerald-600" : "text-emerald-400")} aria-hidden />
          <div>
            <p className={cn("text-sm font-semibold", light && "text-zinc-900")}>{p.title}</p>
            <p className={cn("mt-0.5 text-sm leading-relaxed", light ? "text-zinc-600" : "text-muted-foreground")}>{p.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Official licence vs. the "too cheap" key — side by side. */
export function OfficialLicenceComparison({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-x-auto rounded-2xl border border-white/10", className)}>
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3" />
            <th className="px-4 py-3 text-emerald-400">Албан ёсны лиценз</th>
            <th className="px-4 py-3 text-red-400">Хэт хямд түлхүүр / дундын бүртгэл</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {OFFICIAL_COMPARISON.map((r) => (
            <tr key={r.row}>
              <td className="px-4 py-3 font-medium">{r.row}</td>
              <td className="px-4 py-3">
                <span className="inline-flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden />
                  {r.official}
                </span>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                <span className="inline-flex items-start gap-2">
                  <X className="mt-0.5 size-4 shrink-0 text-red-400" aria-hidden />
                  {r.cheap}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Section for the software pages: promises, comparison, link to the full page. */
export function OfficialLicenceSection({ className }: { className?: string }) {
  return (
    <section className={cn("container-wide py-14", className)}>
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">Албан ёсны лиценз</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Лиценз танай байгууллагынх байх ёстой</h2>
        <p className="mt-3 text-muted-foreground">
          Интернетэд албан үнээс хэд дахин хямд «лиценз» олон байдаг. Ихэнх нь өөр хүний бүртгэл, боловсролын эрх эсвэл дундын түлхүүр байдаг
          тул хэзээ ч хаагдаж болно. Бидний нийлүүлэх лиценз бүр танай нэр дээр бүртгэгдэнэ.
        </p>
      </div>
      <OfficialLicencePoints className="mt-8" />
      <OfficialLicenceComparison className="mt-6" />
      <Link href={OFFICIAL_PATH} className="mt-4 inline-block text-sm text-accent hover:underline">
        Лиценз албан ёсны эсэхийг яаж шалгах вэ? →
      </Link>
    </section>
  );
}
