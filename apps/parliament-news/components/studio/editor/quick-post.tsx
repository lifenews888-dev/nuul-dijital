"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseEmbed } from "../../../lib/embeds";
import { trpc, trpcMessage } from "../../../lib/trpc-client";
import { LIMITS } from "../../../lib/studio-post-input";
import { Field, Section, inputClass } from "./field";

/**
 * ХУРДАН НИЙТЛЭЛ — нэг дэлгэц, цөөхөн талбар.
 *
 * ЯАГААД БҮТЭН РЕДАКТОРООС ТУСДАА ВЭ: бүтэн редактор нь арван хэсэгтэй
 * (зураг, хавтас, хуулийн төсөл, сошиалын бичвэр, эх сурвалж…). Чуулган
 * дээр болж буй зүйлийг хэдэн минутын дотор гаргах шаардлагатай үед тэр
 * бүхнийг алгасан гүйлгэх нь жинхэнэ саад болдог.
 *
 * ХОЁР ТӨРӨЛ, НЭГ ДЭЛГЭЦ: видео мэдээ (холбоос) ба богино текст мэдээ.
 * Хоёр тусдаа хуудас хийвэл сэтгүүлч аль нь вэ гэж бодох ёстой болно —
 * мөн хоёр тусдаа код нь эрт орой хэзээ нэгэн цагт зөрнө.
 *
 * ШИНЭ СЕРВЕРИЙН ЗАМ ҮҮСГЭХГҮЙ: байгаа `studioNews.save`-ийг л дууддаг.
 * Эрх, баталгаажуулалт, сошиал дараалал бүгд тэнд нэг л газар
 * шийдэгдэнэ. Хоёр дахь зам нэмбэл тэр шалгалтууд зөрнө — энэ алдаа
 * `publishedAt` ба сошиал дээр аль хэдийн хоёр удаа гарсан.
 */
type Kind = "video" | "text";

export function QuickPost({
  categories,
  today,
  canPublish,
}: {
  categories: string[];
  today: string;
  canPublish: boolean;
}) {
  const router = useRouter();

  const [kind, setKind] = useState<Kind>("video");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [lead, setLead] = useState("");
  const [body, setBody] = useState("");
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

  const ready =
    title.trim().length > 0 && (kind === "video" ? Boolean(embed) : body.trim().length > 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;

    setBusy(true);
    setError(null);
    try {
      const created = await trpc.studioNews.save.mutate({
        title: title.trim(),
        date,
        lead: lead.trim() || null,
        body: kind === "video" ? `[[embed:${url.trim()}]]` : body.trim(),
        categoryName: category || null,
        channels: ["Сайт", "Facebook"],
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

  const tab = (value: Kind, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => setKind(value)}
      aria-pressed={kind === value}
      className={`h-9 rounded-lg px-4 font-head text-[13px] font-semibold transition ${
        kind === value
          ? "bg-cob text-white"
          : "border border-line bg-pan text-muted hover:bg-soft"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={submit}>
      <Section title="Хурдан нийтлэл">
        <div className="mb-4 flex flex-wrap gap-2">
          {tab("video", "Видео")}
          {tab("text", "Богино текст")}
        </div>

        {kind === "video" ? (
          <>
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
          </>
        ) : null}

        <Field label="Гарчиг" value={title} max={LIMITS.title}>
          <input
            className={inputClass}
            maxLength={LIMITS.title}
            autoFocus={kind === "text"}
            placeholder={kind === "video" ? "Чуулганы шууд бичлэг" : "Юу болсныг нэг мөрөөр"}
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

        {kind === "text" ? (
          <Field label="Текст" value={body} max={LIMITS.body}>
            <textarea
              className={`${inputClass} font-body text-[15px] leading-relaxed`}
              rows={10}
              maxLength={LIMITS.body}
              placeholder="Догол мөрийг хоосон мөрөөр тусгаарлана. Дараа нь бүтэн редактороос засаж болно."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </Field>
        ) : null}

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
          disabled={busy || !ready}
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
