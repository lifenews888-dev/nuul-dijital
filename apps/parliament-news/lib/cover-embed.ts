import { safeImageSrc } from "./images";

/**
 * ХАВТАСНЫ ЗУРГИЙГ SVG ДОТОР ШИГТГЭНЭ.
 *
 * ЯАГААД ХЭРЭГТЭЙ ВЭ (2026-11-30, үйлдвэрлэл дээр):
 *
 * `coverSvg` нь зургийг `<image href="https://…blob…">` гэж ГАДААД
 * хаягаар заадаг байв. Тэр SVG нь `<img src="/cover/…">` дотор
 * үйлчилдэг — хөтөч ийм үед SVG-г «secure static mode»-оор зурдаг
 * бөгөөд ГАДААД нөөц ачаалахыг хориглодог. Үр дүнд нь номын хавтас
 * дээр зураг огт гарахгүй, зөвхөн дэвсгэр, гарчиг үлдэнэ. Алдаа
 * хаана ч гарахгүй: хөтөч чимээгүй орхино.
 *
 * `data:` хаяг нь гаднах нөөц биш тул энэ хоригт өртөхгүй.
 *
 * ХЭМЖЭЭ: эх зураг нь 250 КБ-аас хэдэн МБ хүртэл байж болно, base64 нь
 * дээр нь 33% нэмнэ. Иймд эхлээд Next-ийн ЗУРГИЙН ОНОВЧЛОГЧООР дамжуулж
 * жижиг WebP авахыг оролдоно — тэр нь аль хэдийн тохируулагдсан
 * (`next.config.js`-ийн `images`). Оновчлогч хүрэхгүй бол эх файлыг
 * авна; хэт том бол зургийг ОГТ тавихгүй — хавтас нь хээтэй хувилбар
 * руу унана. Хэдэн мегабайт base64-г хуудсанд суулгахаас хээ дээр нь.
 */

/**
 * Оновчлогчоос гуйх өргөн.
 *
 * Next нь `w`-г `images.deviceSizes` ба `imageSizes`-тай ТУЛГАДАГ:
 * жагсаалтад байхгүй утга нь 400 буцаана. 2026-11-30-нд энд 960 бичигдэж
 * байсан — тэр нь аль ч жагсаалтад байхгүй тул оновчлогч чимээгүй унаж,
 * код нь эх файл руу уначихдаг байв (хавтас 335 КБ). 640 нь анхдагч
 * `deviceSizes`-ийн эхний утга ба хавтасны 474px-д бүрэн хүрэлцэнэ.
 */
export const REQUEST_WIDTH = 640;

/** Next-ийн анхдагч `deviceSizes` — `next.config.js` үүнийг дарж бичдэггүй. */
export const NEXT_DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];

/** Шигтгэх дээд хэмжээ. Үүнээс дээш бол зураггүй хавтас нь дээр. */
export const MAX_EMBED_BYTES = 600_000;

export type FetchLike = (
  input: string,
  init?: { headers?: Record<string, string> },
) => Promise<{ ok: boolean; status: number; headers: { get(name: string): string | null }; arrayBuffer(): Promise<ArrayBuffer> }>;

/**
 * Next-ийн оновчлогчийн хаяг. `origin` нь ХҮСЭЛТЭЭС ирнэ, тохиргооноос
 * БИШ: `NEXT_PUBLIC_SITE_URL` нь домэйн холбогдохоос өмнө амьд биш
 * хаяг руу заадаг тул түүгээр өөр рүүгээ хандвал хүсэлт унана.
 */
export function optimizerUrl(origin: string, imageUrl: string, width = REQUEST_WIDTH): string {
  const q = new URLSearchParams({ url: imageUrl, w: String(width), q: "72" });
  return `${origin.replace(/\/+$/, "")}/_next/image?${q.toString()}`;
}

/** `Buffer`-гүйгээр: энэ модуль нь тестэд Node-гүй орчинд ч ажиллана. */
function toDataUri(bytes: ArrayBuffer, type: string): string {
  const view = new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < view.length; i += 1) binary += String.fromCharCode(view[i]);
  const base64 = typeof btoa === "function" ? btoa(binary) : Buffer.from(view).toString("base64");
  return `data:${type};base64,${base64}`;
}

async function tryFetch(
  fetchImpl: FetchLike,
  url: string,
): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  try {
    const res = await fetchImpl(url, { headers: { Accept: "image/webp,image/avif,image/*" } });
    if (!res.ok) return null;

    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!type.startsWith("image/")) return null;

    const bytes = await res.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_EMBED_BYTES) return null;

    return { bytes, type };
  } catch {
    /* Сүлжээ, цаг хугацаа — хавтас зураггүй ч гарах ёстой. */
    return null;
  }
}

/**
 * Хавтсанд шигтгэх `data:` хаяг. Боломжгүй бол `null` — дуудагч тэр
 * үед зураггүй хавтас угсарна.
 *
 * @param imageUrl Эх зургийн хаяг (манай blob)
 * @param origin   Энэ deploy-ийн гарал үүсэл, хүсэлтээс авсан
 */
export async function coverImageDataUri(
  imageUrl: string | null | undefined,
  origin: string | null,
  fetchImpl: FetchLike = fetch as unknown as FetchLike,
): Promise<string | null> {
  const safe = safeImageSrc(imageUrl);
  if (!safe) return null;

  /** Эхлээд оновчлогч — хэдэн зуун КБ-ыг хэдэн арван КБ болгоно. */
  if (origin) {
    const small = await tryFetch(fetchImpl, optimizerUrl(origin, safe));
    if (small) return toDataUri(small.bytes, small.type);
  }

  const raw = await tryFetch(fetchImpl, safe);
  return raw ? toDataUri(raw.bytes, raw.type) : null;
}
