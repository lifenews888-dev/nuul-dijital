"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseEmbed } from "../../../lib/embeds";
import { trpc, trpcMessage } from "../../../lib/trpc-client";
import { LIMITS } from "../../../lib/studio-post-input";
import { Field, Section, inputClass } from "./field";

/**
 * ХУРДАН ВИДЕО — нэг дэлгэц, таван талбар.
 *
 * ЯАГААД ТУСДАА ДЭЛГЭЦ ВЭ: видео мэдээ нь ихэвчлэн гарчиг, холбоос
 * хоёроос бүрдэнэ. Бүтэн редактор нь зураг, хавтас, хуулийн төсөл,
 * сошиалын бичвэр гэх мэт арван хэсэгтэй — видео тавих хүн тэр бүгдийг
 * алгасан гүйлгэх шаардлагатай болдог. Чуулганы шууд бичлэгийг хэдэн
 * минутын дотор гаргах шаардлага байдаг тул энэ нь жинхэнэ саад.
 *
 * ШИНЭ СЕРВЕРИЙН ЗАМ ҮҮСГЭХГҮЙ: байгаа `studioNews.save`-ийг л дууддаг.
 * Эрх, баталгаажуулалт, сошиал дараалал бүгд тэнд нэг л газар
 * шийдэгдэнэ — хоёр дахь зам нэмбэл тэр шалгалтууд эрт орой хэзээ нэгэн
 * цагт зөрнө.
 */
export function QuickVideo({
  categories,
  today,
  canPublish,
}: {
  categories: string[];
  today: string;
  canPublish: boolean;
}) {
  const router = useRouter();

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [lead, setLead] = useState("");
  const [category, setCategory] = useState(
    categories.find((c) => c.toLowerCase() === "видео") ?? categories[0] ?? "",
  );
  const [date, setDate] = useState(today);
  const [publish, setPublish] = useState(canPublish);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Танигдсан эсэхийг БИЧИЖ БАЙХАД хэлнэ — хадгалаад мэдэх нь оройтсон. */
  const embed = useMemo(() => (url.trim() ? parseEmbed(url.trim()) : null), [url]);
  const urlTyped = url.trim().length > 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!embed) {
      setError("Видеоны холбоосыг танихгүй байна. YouTube, Facebook, X-ийн хаяг тавина уу.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const created = await trpc.studioNews.save.mutate({
        title: title.trim(),
        date,
        lead: lead.trim() || null,
        body: `[[embed:${url.trim()}]]`,
        categoryName: category || null,
        channels: ["Сайт", "YouTube", "Facebook"],
      });

      if (publish) {
        /*
         * Шинэ мэдээ ҮРГЭЛЖ ноорог болж үүснэ (сервер тэгж хатуу
         * бичсэн) тул нийтлэх нь хоёр дахь дуудлага. Тэр дуудлага нь
         * сошиал дараалал, шууд илгээлтийг өөрөө асаана.
         */
        await trpc.studioNews.save.mutate({
          id: created.id,
          title: title.trim(),
          date,
          status: "PUBLISHED",
        });
      }

      router.push(`/studio/news/${created.id}`);
      router.refresh();
    } catch (err) {
      setError(trpcMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <Section title="Видео мэдээ">
        <Field label="Видеоны холбоос" value={url} max={400}>
          <input
            className={inputClass}
            dir="ltr"
            autoFocus
            placeholder="https://www.youtube.com/watch?v=…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </Field>

        <p
          className={`mb-3 font-head text-[13px] font-semibold ${
            !urlTyped ? "text-muted" : embed ? "text-warn" : "text-[#c0392b]"
          }`}
        >
          {!urlTyped
            ? "YouTube, Facebook, X — холбоосыг буулгана."
            : embed
              ? `${embed.host} таньлаа — нийтлэлд тоглуулагч болж орно.`
              : "Энэ хаягийг танихгүй байна. Нийтлэлд энгийн холбоос болж гарна."}
        </p>

        <Field label="Гарчиг" value={title} max={LIMITS.title}>
          <input
            className={inputClass}
            maxLength={LIMITS.title}
            placeholder="Чуулганы шууд бичлэг"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </Field>

        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Ангилал" value="" max={0}>
            <select
              className={inputClass}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Огноо" value="" max={0}>
            <input
              className={inputClass}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
        </div>

        <Field label="Товч агуулга" value={lead} max={LIMITS.lead}>
          <textarea
            className={inputClass}
            rows={2}
            maxLength={LIMITS.lead}
            placeholder="1–2 өгүүлбэр. Хоосон байж болно."
            value={lead}
            onChange={(e) => setLead(e.target.value)}
          />
        </Field>

        {canPublish ? (
          <label className="flex items-center gap-2 font-head text-[13px] text-muted">
            <input
              type="checkbox"
              checked={publish}
              onChange={(e) => setPublish(e.target.checked)}
            />
            Шууд нийтлэх — сошиал сувгууд руу тэр дор нь илгээнэ
          </label>
        ) : (
          <p className="font-head text-[13px] text-muted">
            Ноорог болж хадгалагдана — нийтлэх эрх шаардлагатай.
          </p>
        )}
      </Section>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 bg-gradient-to-t from-paper via-paper/90 to-transparent py-3">
        <button
          type="submit"
          className="h-11 rounded-lg bg-cob px-5 font-head text-base font-bold text-white disabled:opacity-60"
          disabled={busy || !title.trim() || !embed}
        >
          {busy ? "Хадгалж байна…" : publish ? "Нийтлэх" : "Ноорог хадгалах"}
        </button>
        <span className="font-head text-[13px] text-muted">
          Дараа нь бүтэн редактороос зураг, эх сурвалж нэмж болно.
        </span>
      </div>

      {error ? (
        <p role="alert" className="font-head text-[13px] font-semibold text-[#c0392b]">
          {error}
        </p>
      ) : null}
    </form>
  );
}
