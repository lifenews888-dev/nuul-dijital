import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { MONT_CATALOG_EDITION, MONT_CATEGORIES, MONT_PAGES, type MontPage } from "@/data/mont-catalog";
import { cn } from "@/lib/utils";
import { ADVISORY_CHECKED, PLAYBOOKS } from "@/data/license-advisory";

export const dynamic = "force-dynamic";

function matches(p: MontPage, q: string) {
  const hay = [
    p.vendorName,
    p.title,
    p.intro,
    p.trigger,
    p.buyer,
    ...p.lines.flatMap((l) => [l.name, l.desc, l.sectors, l.detail]),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

/**
 * Internal sales guide built from the distributor's (MONT Tech) reseller
 * catalogue: per vendor — when to bring it up, who decides, what to ask, how
 * to run a proof of concept and what to check before quoting. Not public.
 */
export default async function LicensingGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  await requireUser();
  const { q: rawQ, cat: rawCat } = await searchParams;
  const q = (rawQ ?? "").trim().toLowerCase();
  const cat = Number(rawCat) || 0;

  const pages = MONT_PAGES.filter(
    (p) => (!cat || p.category === cat) && (q.length < 2 || matches(p, q))
  );
  const vendorCount = new Set(MONT_PAGES.map((p) => p.vendorSlug)).size;
  const lineCount = MONT_PAGES.reduce((n, p) => n + p.lines.length, 0);

  const href = (next: { q?: string; cat?: number }) => {
    const sp = new URLSearchParams();
    const nq = next.q ?? rawQ ?? "";
    const nc = next.cat ?? cat;
    if (nq) sp.set("q", nq);
    if (nc) sp.set("cat", String(nc));
    const s = sp.toString();
    return `/admin/licensing/guide${s ? `?${s}` : ""}`;
  };

  return (
    <div>
      <AdminHeader
        title="Борлуулалтын гарын авлага"
        description={`MONT Tech-ийн борлуулагчийн каталог (${MONT_CATALOG_EDITION}) — ${vendorCount} вендор, ${lineCount} бүтээгдэхүүний шугам. Зөвхөн дотоод хэрэглээнд. SKU, хувилбар, үнийг үнийн санал бэлдэхдээ MONT-оор баталгаажуулна.`}
      />

      {/* Vendors' own licensing rules — the official side of the advice */}
      {!q && !cat && (
        <section className="admin-card mb-8 p-6">
          <h2 className="text-lg font-semibold">Үйлдвэрлэгчийн албан ёсны лицензийн дүрэм</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Microsoft, Adobe, Autodesk, Kaspersky-ийн өөрсдийн хуудаснаас шалгасан дүрэм ({ADVISORY_CHECKED}). Лицензийн хүсэлт бүрийн «Зөвлөмж ба хувилбарууд» хэсэгт автоматаар гарна. Үйлдвэрлэгч нөхцөлөө өөрчилбөл src/data/license-advisory.ts-д шинэчилнэ.
          </p>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {PLAYBOOKS.map((pb) => (
              <details key={pb.slug} className="rounded-xl border border-white/10 p-4" open={pb.slug === "microsoft"}>
                <summary className="cursor-pointer font-semibold">
                  {pb.name} <span className="text-xs font-normal text-muted-foreground">· {pb.rules.length} дүрэм</span>
                </summary>
                <ul className="mt-3 space-y-3 text-sm">
                  {pb.rules.map((r) => (
                    <li key={r.title}>
                      <div className="font-medium">{r.title}</div>
                      <p className="text-muted-foreground">{r.text}</p>
                      <a href={r.source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
                        {r.source.label} <ExternalLink className="size-3" />
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-white/10 pt-3 text-xs text-muted-foreground">
                  Хувилбарын шат: {pb.ladders.slice(0, 3).map((l) => l.join(" → ")).join(" · ")}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      <form action="/admin/licensing/guide" className="mb-5 flex flex-wrap gap-2">
        {cat ? <input type="hidden" name="cat" value={cat} /> : null}
        <input
          name="q"
          defaultValue={rawQ ?? ""}
          placeholder="Вендор, бүтээгдэхүүн, салбар хайх…"
          className="h-10 min-w-[16rem] flex-1 rounded-xl border border-white/10 bg-card px-3 text-sm outline-none focus:border-accent/50"
        />
        <button className="h-10 rounded-xl border border-white/10 px-4 text-sm hover:border-white/25">
          Хайх
        </button>
      </form>

      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href={href({ cat: 0 })}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs",
            !cat ? "border-accent/50 bg-accent/10 text-accent" : "border-white/10 text-muted-foreground hover:text-foreground"
          )}
        >
          Бүгд
        </Link>
        {MONT_CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={href({ cat: c.id })}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs",
              cat === c.id
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-white/10 text-muted-foreground hover:text-foreground"
            )}
          >
            {c.mn}
          </Link>
        ))}
      </div>

      {(() => {
        const c = MONT_CATEGORIES.find((x) => x.id === cat);
        return c && (c.need || c.vendors) ? (
          <div className="-mt-4 mb-8 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
            <p className="font-medium">{c.mn}</p>
            {c.need ? <p className="mt-1 text-muted-foreground">Хэрэгцээ: {c.need}</p> : null}
            {c.vendors ? <p className="mt-1 text-muted-foreground">Вендорууд: {c.vendors}</p> : null}
          </div>
        ) : null;
      })()}

      {pages.length === 0 ? (
        <p className="text-sm text-muted-foreground">Илэрц олдсонгүй.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {pages.map((p) => (
            <article key={p.title} className="admin-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold">{p.title}</h2>
                <Link
                  href={`/software/${p.vendorSlug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                >
                  Сайт дээрх хуудас <ExternalLink className="size-3" />
                </Link>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{p.intro}</p>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <dt className="text-xs font-medium text-muted-foreground">Худалдан авах дохио</dt>
                  <dd className="mt-1">{p.trigger}</dd>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <dt className="text-xs font-medium text-muted-foreground">Шийдвэр гаргагч</dt>
                  <dd className="mt-1">{p.buyer}</dd>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <dt className="text-xs font-medium text-muted-foreground">Асуух асуулт</dt>
                  <dd className="mt-1">{p.question}</dd>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <dt className="text-xs font-medium text-muted-foreground">Demo / PoC</dt>
                  <dd className="mt-1">{p.poc}</dd>
                </div>
                <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 sm:col-span-2">
                  <dt className="text-xs font-medium text-amber-300">Үнийн санал бэлдэхэд анхаарах</dt>
                  <dd className="mt-1">{p.watch}</dd>
                </div>
              </dl>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[40rem] text-left text-sm">
                  <thead className="text-xs text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Бүтээгдэхүүн</th>
                      <th className="py-2 pr-4 font-medium">Тайлбар</th>
                      <th className="py-2 pr-4 font-medium">Тохирох салбар</th>
                      <th className="py-2 font-medium">Шалгах зүйл</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.lines.map((l) => (
                      <tr key={l.name} className="border-t border-white/5 align-top">
                        <td className="py-2 pr-4 font-medium">{l.name}</td>
                        <td className="py-2 pr-4 text-muted-foreground">{l.desc}</td>
                        <td className="py-2 pr-4 text-muted-foreground">{l.sectors}</td>
                        <td className="py-2 text-muted-foreground">{l.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {p.sources.length > 0 ? (
                <div className="mt-4 border-t border-white/5 pt-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Албан эх сурвалж (вендорын баримт бичиг)
                  </p>
                  <ul className="mt-1.5 flex flex-col gap-1 text-xs">
                    {p.sources.map((u) => (
                      <li key={u}>
                        <a
                          href={u}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 break-all text-accent hover:underline"
                        >
                          {u.replace(/^https?:\/\//, "")} <ExternalLink className="size-3 shrink-0" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
