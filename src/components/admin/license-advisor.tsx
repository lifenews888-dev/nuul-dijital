import { AlertTriangle, BookOpenCheck, ExternalLink, HelpCircle, Lightbulb, Scale, UserRound } from "lucide-react";
import type { Advice, Variant } from "@/lib/licensing/advisor";
import { ADVISORY_CHECKED } from "@/data/license-advisory";
import { CopyText } from "@/components/admin/copy-text";
import { cn } from "@/lib/utils";

const fmtMnt = (n: number) => `₮${new Intl.NumberFormat("mn-MN").format(Math.round(n))}`;
const fmtUsd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

const TIER_STYLE: Record<Variant["tier"], string> = {
  economy: "border-white/10",
  recommended: "border-accent/50 bg-accent/[0.06] ring-1 ring-accent/30",
  premium: "border-white/10",
  alternative: "border-white/10",
};

/**
 * Admin-only advice for one licence request: variants to offer, warnings from
 * the vendor's official rules, the distributor's sales guidance, questions
 * still to confirm, official sources, and a reply the admin can paste.
 */
export function LicenseAdvisor({ advice, profileRows }: { advice: Advice; profileRows: [string, string][] }) {
  if (!advice.items.length && !profileRows.length) return null;

  return (
    <section className="admin-card mb-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-accent-cyan/10 text-accent-cyan">
            <Lightbulb className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold">Зөвлөмж ба хувилбарууд</h2>
            <p className="text-xs text-muted-foreground">
              Үйлдвэрлэгчийн албан ёсны дүрэм ({ADVISORY_CHECKED}) + MONT-ын борлуулалтын зөвлөмж + харилцагчийн хариулт дээр үндэслэв.
            </p>
          </div>
        </div>
      </div>

      {profileRows.length > 0 && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            <UserRound className="size-3.5" /> Харилцагчийн орчин
          </div>
          <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {profileRows.map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <dt className="shrink-0 text-muted-foreground">{k}:</dt>
                <dd className="min-w-0">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {advice.general.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm">
          {advice.general.map((g) => (
            <li key={g} className="flex gap-2">
              <span className="text-accent-cyan">→</span> {g}
            </li>
          ))}
        </ul>
      )}

      {advice.items.map((a, idx) => (
        <div key={idx} className="mt-6 border-t border-white/[0.07] pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold">
              {a.title}
              {a.item.qty ? <span className="text-muted-foreground"> × {a.item.qty}</span> : null}
            </h3>
            {a.item.model && <span className="text-xs text-muted-foreground">Хүссэн хэлбэр: {a.item.model}</span>}
          </div>

          {/* Variants */}
          <div className={cn("mt-4 grid gap-3", a.variants.length >= 3 ? "lg:grid-cols-3" : a.variants.length === 2 ? "sm:grid-cols-2" : "")}>
            {a.variants.map((v) => (
              <div key={v.tier + v.edition} className={cn("rounded-xl border p-4", TIER_STYLE[v.tier])}>
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("font-mono text-[10px] uppercase tracking-[0.16em]", v.tier === "recommended" ? "text-accent-cyan" : "text-muted-foreground")}>
                    {v.label}
                  </span>
                  {v.tier === "recommended" && <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold text-white">★</span>}
                </div>
                <div className="mt-2 font-semibold">{v.edition}</div>
                {v.hint && <p className="mt-1 text-xs text-muted-foreground">{v.hint}</p>}
                <p className="mt-2 text-xs">{v.why}</p>
                <div className="mt-3 space-y-0.5 text-xs">
                  {v.ourMnt != null && (
                    <div>
                      Манай үнэ: <span className="font-semibold text-success">{fmtMnt(v.ourMnt)}</span>/нэгж
                      {a.item.qty ? <span className="text-muted-foreground"> · нийт {fmtMnt(v.ourMnt * a.item.qty)}</span> : null}
                    </div>
                  )}
                  {v.listUsd && (
                    <div className="text-muted-foreground">
                      Үйлдвэрлэгчийн жагсаалтын үнэ: {fmtUsd(v.listUsd.perYear)}/жил ({v.listUsd.source})
                      {a.item.qty ? ` · нийт ${fmtUsd(v.listUsd.perYear * a.item.qty)}` : ""}
                    </div>
                  )}
                  {v.ourMnt == null && !v.listUsd && <div className="text-muted-foreground">Үнэ: MONT-оос авна</div>}
                </div>
                {v.montDetail && (
                  <details className="mt-3 text-xs">
                    <summary className="cursor-pointer text-accent">MONT: юуг шалгах</summary>
                    <p className="mt-1 text-muted-foreground">{v.montDetail}</p>
                  </details>
                )}
              </div>
            ))}
          </div>

          {/* Term variants */}
          {a.terms.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-white/5">
                  {a.terms.map((t) => (
                    <tr key={t.label}>
                      <td className="w-48 py-1.5 pr-3 font-medium">{t.label}</td>
                      <td className="py-1.5 text-muted-foreground">{t.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            {a.warnings.length > 0 && (
              <div className="rounded-xl border border-warning/30 bg-warning/[0.05] p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-warning">
                  <AlertTriangle className="size-4" /> Анхаарах
                </div>
                <ul className="space-y-1.5 text-sm">
                  {a.warnings.map((w) => (
                    <li key={w}>• {w}</li>
                  ))}
                </ul>
              </div>
            )}
            {a.confirm.length > 0 && (
              <div className="rounded-xl border border-white/10 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <HelpCircle className="size-4 text-accent-cyan" /> Харилцагчаас баталгаажуулах
                </div>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  {a.confirm.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Official rules */}
          {a.rules.length > 0 && (
            <details className="mt-4 rounded-xl border border-white/10 p-4">
              <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <Scale className="size-4 text-accent-cyan" /> Үйлдвэрлэгчийн албан ёсны дүрэм ({a.rules.length})
              </summary>
              <ul className="mt-3 space-y-3 text-sm">
                {a.rules.map((r) => (
                  <li key={r.title}>
                    <div className="font-medium">{r.title}</div>
                    <p className="text-muted-foreground">{r.text}</p>
                    <a href={r.source.url} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs text-accent hover:underline">
                      {r.source.label} <ExternalLink className="size-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}

          {/* Distributor guidance */}
          {a.mont && (
            <details className="mt-3 rounded-xl border border-white/10 p-4">
              <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <BookOpenCheck className="size-4 text-accent-cyan" /> MONT-ын зөвлөмж — {a.mont.title}
              </summary>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                {(
                  [
                    ["Худалдан авалтын дохио", a.mont.trigger],
                    ["Шийдвэр гаргагч", a.mont.buyer],
                    ["Асуух асуулт", a.mont.question],
                    ["Demo / PoC", a.mont.poc],
                    ["Үнийн санал гаргахад анхаарах", a.mont.watch],
                  ] as const
                )
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                      <dd className="mt-0.5">{v}</dd>
                    </div>
                  ))}
              </dl>
              {a.mont.sources.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  {a.mont.sources.map((s) => (
                    <a key={s} href={s} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                      {s.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)} <ExternalLink className="size-3" />
                    </a>
                  ))}
                </div>
              )}
            </details>
          )}
        </div>
      ))}

      {advice.items.length > 0 && (
        <div className="mt-6 border-t border-white/[0.07] pt-6">
          <div className="mb-2 text-sm font-medium">Харилцагчид илгээх зөвлөмжийн текст</div>
          <CopyText text={advice.customerText} />
        </div>
      )}
    </section>
  );
}
