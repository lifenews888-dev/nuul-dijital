import Image from "next/image";
import { Download, Presentation } from "lucide-react";
import { requireUser } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { CHAPTER_TITLES, COMPANY_DECK, PRODUCT_DECKS, type DeckEntry } from "@/lib/presentations";

export const dynamic = "force-dynamic";

function DeckCard({ deck, wide = false }: { deck: DeckEntry; wide?: boolean }) {
  return (
    <a
      href={`/api/admin/presentations/${deck.key}`}
      download
      className={`group flex overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] transition-colors hover:border-accent/40 hover:bg-white/[0.04] ${
        wide ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      <div className={`relative shrink-0 bg-[#070A12] ${wide ? "aspect-video sm:w-80" : "aspect-video"}`}>
        <Image src={deck.image} alt="" fill sizes={wide ? "320px" : "(min-width: 1280px) 25vw, 50vw"} className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">{deck.vendorName}</div>
        <div className={`font-semibold leading-snug ${wide ? "text-lg" : "text-sm"}`}>{deck.title}</div>
        {wide && (
          <p className="mt-1 text-sm text-white/55">
            Бидний тухай, үйлчилгээ, албан ёсны програм хангамж, ажлын явц, үнэт зүйлс, холбоо барих — 8 слайд.
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-medium text-accent group-hover:underline">
          <Download className="size-3.5" /> PowerPoint татах
        </span>
      </div>
    </a>
  );
}

export default async function AdminPresentationsPage() {
  await requireUser();
  const chapters = Object.entries(CHAPTER_TITLES).map(([id, title]) => ({
    id: Number(id),
    title,
    decks: PRODUCT_DECKS.filter((d) => d.chapter === Number(id)),
  }));

  return (
    <div>
      <AdminHeader
        title="Танилцуулга (PowerPoint)"
        description="Байгууллагад илгээх, танилцуулах бэлэн слайдууд. Файлыг татах бүрт каталогийн одоогийн мэдээллээр шинээр үүсгэнэ. Дотоод борлуулалтын тэмдэглэл ороогүй тул харилцагчид шууд илгээж болно."
      />

      <section className="mb-10">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/70">
          <Presentation className="size-4 text-accent" /> Компанийн танилцуулга
        </h2>
        <DeckCard deck={COMPANY_DECK} wide />
      </section>

      <p className="mb-6 text-sm text-white/50">
        Бүтээгдэхүүний танилцуулга: {PRODUCT_DECKS.length} файл, тус бүр 8 слайд (нүүр, товч танилцуулга, бүтээгдэхүүний шугам, тохирох салбар,
        давуу тал, худалдан авах үйл явц, түгээмэл асуулт, холбоо барих).
      </p>
      {chapters.map((c) => (
        <section key={c.id} className="mb-10">
          <h2 className="mb-3 text-sm font-semibold text-white/70">
            <span className="mr-2 font-mono text-xs text-accent-cyan">{String(c.id).padStart(2, "0")}</span>
            {c.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {c.decks.map((d) => (
              <DeckCard key={d.key} deck={d} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
