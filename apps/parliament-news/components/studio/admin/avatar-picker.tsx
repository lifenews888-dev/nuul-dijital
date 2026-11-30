"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { checkUpload } from "../../../lib/upload";
import { adminButton } from "./panel";

/**
 * АЖИЛТНЫ ЗУРАГ — байршуулах, солих, хасах.
 *
 * Файл нь хөтчөөс blob руу ШУУД явна (`@vercel/blob/client`); сервер нь
 * зөвхөн богино хугацааны токен өгнө. Тиймээс энэ бүрэлдэхүүн нь
 * байршуулаад ЗӨВХӨН ХААЯГ-ийг mutation руу дамжуулна.
 *
 * `onSave` нь өөрийн эсвэл өөр хүний зургийг тавих хоёр mutation-ийн аль
 * нэгийг дуудна — эрхийн шийдвэр нь СЕРВЕР дээр, энд биш.
 */
export function AvatarPicker({
  image,
  name,
  onSave,
  size = 56,
}: {
  image: string | null;
  name: string | null;
  onSave: (url: string | null) => Promise<void>;
  size?: number;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Зурагггүй үед эхний үсэг — хоосон дөрвөлжин хүнийг танихад тус болохгүй. */
  const initial = (name ?? "?").trim().charAt(0).toUpperCase();

  async function pick(file: File) {
    const check = checkUpload(file, "image");
    if (!check.ok) {
      setError(check.reason);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        clientPayload: "image",
      });
      await onSave(blob.url);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Зураг тавьж чадсангүй.");
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    setBusy(true);
    setError(null);
    try {
      await onSave(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Хасаж чадсангүй.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <span
        className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-pan font-head font-bold text-muted"
        style={{ width: size, height: size, fontSize: Math.round(size / 2.4) }}
      >
        {image ? (
          /* eslint-disable-next-line */
          <img src={image} alt={name ?? "Ажилтан"} width={size} height={size} className="h-full w-full object-cover" />
        ) : (
          initial
        )}
      </span>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={adminButton}
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? "Тавьж байна…" : image ? "Солих" : "Зураг тавих"}
        </button>
        {image ? (
          <button type="button" className={adminButton} disabled={busy} onClick={() => void clear()}>
            Хасах
          </button>
        ) : null}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void pick(file);
        }}
      />

      {error ? (
        <p role="alert" className="font-head text-[12.5px] font-semibold text-[#c0392b]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
