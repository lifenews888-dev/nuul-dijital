"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, BookOpen, Printer, Search, ShieldCheck, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type BookLine = { name: string; desc: string; sectors: string };
export type BookEntry = {
  key: string;
  /** Illustration for the entry (public path). */
  image?: string;
  vendorSlug: string;
  vendorName: string;
  title: string;
  intro: string;
  lines: BookLine[];
  /** Vendor page exists on the site */
  hasPage: boolean;
  /** Lowest live price (₮) for the vendor, if any SKU is priced */
  fromMnt: number | null;
};
export type BookChapter = {
  id: number;
  title: string;
  subtitle: string;
  need?: string;
  entries: BookEntry[];
};

const fmt = (n: number) => new Intl.NumberFormat("mn-MN").format(Math.round(n));
const norm = (s: string) => s.toLowerCase();

/**
 * The licence catalogue laid out like a printed book: cover, contents,
 * numbered chapters, one entry per vendor with its product lines. It stays a
 * normal scrolling page — no page-flip tricks — with a sticky contents rail,
 * a search that narrows the book, and a print stylesheet so "PDF болгох"
 * produces a clean document to send to a customer.
 */
export function CatalogBook({
  chapters,
  edition,
  vendorCount,
  lineCount,
}: {
  chapters: BookChapter[];
  edition: string;
  vendorCount: number;
  lineCount: number;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState<number>(chapters[0]?.id ?? 1);

  const filtered = useMemo(() => {
    const term = norm(q.trim());
    if (!term) return chapters;
    return chapters
      .map((c) => ({
        ...c,
        entries: c.entries.filter((e) =>
          [e.vendorName, e.title, e.intro, ...e.lines.flatMap((l) => [l.name, l.desc, l.sectors])]
            .join(" ")
            .toLowerCase()
            .includes(term)
        ),
      }))
      .filter((c) => c.entries.length > 0);
  }, [chapters, q]);

  // Highlight the chapter being read in the contents rail.
  useEffect(() => {
    const els = filtered.map((c) => document.getElementById(`ch-${c.id}`)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(Number(visible[0].target.getAttribute("data-ch")));
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [filtered]);

  const pad = (n: number) => String(n).padStart(2, "0");
  const total = filtered.reduce((n, c) => n + c.entries.length, 0);

  return (
    <div className="catalog-book print-isolate">
      {/* ---------- Cover ---------- */}
      <section className="dark-island relative overflow-hidden rounded-[2rem] border border-fg/10 bg-[#070A12] px-6 py-14 sm:px-12 sm:py-20 print:min-h-[250mm] print:rounded-none print:border-0 print:px-0">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-accent/20 blur-[120px] print:hidden" />
        <div className="pointer-events-none absolute inset-0 bg-grid-dark [background-size:40px_40px] opacity-50 [mask-image:linear-gradient(to_left,black,transparent_75%)] print:hidden" />
        <div className="relative max-w-3xl">
          <div className="font-mono text-xs uppercase tracking-[0.25em] text-fg/50">Nuul Digital · {edition.slice(0, 4)}</div>
          <h1 className="mt-6 text-display-xl font-light tracking-[-0.035em]">
            Програм хангамжийн <span className="text-gradient-accent">каталог</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg/70">
            Байгууллагын хэрэгцээнд тохирох албан ёсны програм хангамжийг 8 бүлэгт ангилав. Бүлэг бүрт үйлдвэрлэгч,
            тэдний бүтээгдэхүүний шугам, тохирох салбарыг товч танилцуулна.
          </p>
          <dl className="mt-10 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-2xl border border-fg/10 bg-fg/10">
            {[
              [String(chapters.length), "бүлэг"],
              [String(vendorCount), "үйлдвэрлэгч"],
              [String(lineCount), "бүтээгдэхүүн"],
            ].map(([v, l]) => (
              <div key={l} className="bg-[#070A12] p-4 text-center">
                <dt className="font-mono text-3xl font-bold">{v}</dt>
                <dd className="mt-1 text-xs text-fg/55">{l}</dd>
              </div>
            ))}
          </dl>
          <div className="no-print mt-10 flex flex-wrap gap-3">
            <a
              href="#contents"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-cyan px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/20"
            >
              <BookOpen className="size-4" /> Агуулга
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full border border-fg/15 bg-fg/5 px-5 py-2.5 text-sm font-medium hover:bg-fg/10"
            >
              <Printer className="size-4" /> PDF болгох / хэвлэх
            </button>
          </div>
          <p className="mt-8 flex items-center gap-2 text-xs text-fg/45">
            <ShieldCheck className="size-4 text-success" />
            Албан ёсны дистрибьютороор дамжуулан нийлүүлнэ. SKU, хувилбар, лицензийн нөхцөлийг үнийн санал гаргахдаа баталгаажуулна.
          </p>
        </div>
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-14 [&>*]:min-w-0">
        {/* ---------- Contents rail ---------- */}
        <aside id="contents" className="no-print scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Хайх: антивирус, CAD, нөөцлөлт…"
              className="h-11 w-full rounded-xl border border-fg/10 bg-fg/[0.03] pl-10 pr-9 text-sm outline-none placeholder:text-muted-foreground focus:border-accent/50"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Цэвэрлэх" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="size-4" />
              </button>
            )}
          </label>
          <div className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Агуулга</div>
          <ol className="mt-3 flex flex-col gap-0.5">
            {filtered.map((c) => (
              <li key={c.id}>
                <a
                  href={`#ch-${c.id}`}
                  className={cn(
                    "flex items-baseline gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    active === c.id ? "bg-accent/10 text-white" : "text-muted-foreground hover:bg-fg/[0.03] hover:text-foreground"
                  )}
                >
                  <span className={cn("font-mono text-xs", active === c.id ? "text-accent-cyan" : "text-fg/35")}>{pad(c.id)}</span>
                  <span className="flex-1 leading-snug">{c.title}</span>
                  <span className="text-[11px] text-fg/35">{c.entries.length}</span>
                </a>
              </li>
            ))}
          </ol>
          {q && (
            <p className="mt-4 px-3 text-xs text-muted-foreground">
              “{q}” — {total} үйлдвэрлэгч олдлоо
            </p>
          )}
        </aside>

        {/* ---------- Chapters ---------- */}
        <div className="flex flex-col gap-20">
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-fg/10 p-12 text-center text-muted-foreground">
              Илэрц олдсонгүй. Өөр үгээр хайх эсвэл{" "}
              <Link href="/software/request" className="text-accent-cyan hover:underline">
                үнийн санал хүсэх
              </Link>{" "}
              — бид 24 цагийн дотор хариулна.
            </div>
          )}

          {filtered.map((c) => (
            <section key={c.id} id={`ch-${c.id}`} data-ch={c.id} className="catalog-chapter scroll-mt-28">
              <header className="border-b border-fg/10 pb-6">
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-accent-cyan">Бүлэг {pad(c.id)}</div>
                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{c.title}</h2>
                <div className="mt-1 font-mono text-xs text-fg/40">{c.subtitle}</div>
                {c.need && <p className="mt-4 max-w-2xl text-muted-foreground">{c.need}</p>}
              </header>

              <div className="mt-8 flex flex-col gap-6">
                {c.entries.map((e) => (
                  <article
                    key={e.key}
                    className="catalog-entry overflow-hidden rounded-2xl border border-fg/10 bg-fg/[0.02] p-6 sm:p-7"
                  >
                    {e.image && (
                      <div className="dark-island relative -mx-6 -mt-6 mb-6 aspect-[2/1] sm:aspect-[3/1] overflow-hidden rounded-t-2xl border-b border-fg/10 bg-[#070A12] sm:-mx-7 sm:-mt-7 print:mx-0 print:mt-0 print:aspect-[3/1] print:rounded-xl">
                        <Image
                          src={e.image}
                          alt={`${e.vendorName} — ${e.title}`}
                          fill
                          sizes="(min-width: 1280px) 860px, (min-width: 1024px) 70vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-fg/45">{e.vendorName}</div>
                        <h3 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">{e.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        {e.fromMnt != null && (
                          <span className="rounded-full border border-fg/10 bg-fg/5 px-3 py-1 text-sm font-semibold">
                            ₮{fmt(e.fromMnt)}-өөс
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
                          <ShieldCheck className="size-3.5" /> Албан ёсны
                        </span>
                      </div>
                    </div>
                    <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">{e.intro}</p>

                    <div className="mt-5 divide-y divide-fg/[0.06] overflow-hidden rounded-xl border border-fg/[0.07]">
                      {e.lines.map((l) => (
                        <div key={l.name} className="grid gap-1 p-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)_minmax(0,1fr)] sm:gap-5">
                          <div className="font-semibold">{l.name}</div>
                          <div className="text-sm leading-relaxed text-muted-foreground">{l.desc}</div>
                          <div className="text-xs leading-relaxed text-fg/50 sm:text-right">{l.sectors}</div>
                        </div>
                      ))}
                    </div>

                    <div className="no-print mt-5 flex flex-wrap gap-2">
                      <Link
                        href={`/software/request?vendor=${encodeURIComponent(e.vendorSlug)}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90"
                      >
                        Үнийн санал авах
                      </Link>
                      {e.hasPage && (
                        <Link
                          href={`/software/${e.vendorSlug}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 px-4 py-2 text-sm text-fg/80 hover:bg-fg/5"
                        >
                          {e.vendorName} <ArrowUpRight className="size-3.5" />
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}

          {/* Colophon — the back page of the book */}
          <footer className="catalog-chapter rounded-2xl border border-fg/10 bg-fg/[0.02] p-6 text-sm text-muted-foreground sm:p-8">
            <div className="font-semibold text-foreground">Нүүл Дижитал ХХК · nuul.digital</div>
            <p className="mt-2">
              Логос төв, 7 давхар, 701 тоот, Чингэлтэй дүүрэг, Улаанбаатар · +976 8080 1677 · info@nuul.digital
            </p>
            <p className="mt-2 text-xs">
              Каталогийн хувилбар: {edition}. Бүтээгдэхүүний нэршлийг үйлдвэрлэгчийн албан ёсны нэрээр хадгалав. Үнэ, SKU, лицензийн
              нөхцөлийг үнийн санал гаргахдаа баталгаажуулна.
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
