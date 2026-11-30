import { safeImageSrc } from "./images";

/**
 * ЗУРГИЙГ NEXT-ИЙН ОНОВЧЛОГЧООР ДАМЖУУЛНА.
 *
 * ЯАГААД `next/image` БИШ ВЭ: нийтийн талын зургууд нь artifact-ийн
 * бэлэн бүтэц, CSS дотор сууж, зарим нь ачаалагдахдаа жинхэнэ хэмжээгээ
 * хэмжүүлдэг (`components/article/gallery.tsx`). `next/image` нь өөрийн
 * боодол, байрлалын дүрмүүдийг авчирдаг тул тэр бүтцийг дахин бичих
 * шаардлагатай болно — artifact-тай ижил харагдах нь төслийн заавал
 * биелэх шаардлага.
 *
 * Оновчлогч нь зүгээр нэг ХАЯГ: `next/image` өөрөө яг ийм хаяг үүсгэдэг.
 * Иймд `<img src>`-ийг солиход л WebP/AVIF, хэмжээ тохируулалт, CDN
 * кэш бүгд ирнэ — нэг ч мөр байршлын код хөдлөхгүй.
 *
 * 2026-11-30-нд хэмжсэн: нийтлэлийн гол зураг 249 КБ JPEG байсан нь
 * 640px-ийн WebP болоход 11.5 КБ. Монголын мобайл сүлжээнд 22 дахин
 * бага.
 */

/**
 * Next зөвшөөрдөг өргөнүүд (`images.deviceSizes`-ийн анхдагч).
 *
 * Жагсаалтад БАЙХГҮЙ утга нь 400 буцаана — тэр үед зураг огт гарахгүй.
 * `next.config.js` нь эдгээрийг дарж бичдэггүй; дарж бичвэл ЭНД мөн
 * шинэчилнэ (`optimized-src.test.ts` нь зөрүүг барина).
 */
export const DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920, 2048, 3840] as const;

/** Хамгийн ойрын ЗӨВШӨӨРӨГДСӨН өргөн — доошоо биш, дээш нь бөөрөнхийлнө. */
export function allowedWidth(want: number): number {
  for (const w of DEVICE_SIZES) if (w >= want) return w;
  return DEVICE_SIZES[DEVICE_SIZES.length - 1];
}

/**
 * Оновчилсон хаяг. Хост зөвшөөрөгдөөгүй бол `null` — дуудагч тэр үед
 * хавтасны зураг руу унана.
 *
 * @param url   Эх зураг
 * @param want  Хүсэх өргөн (CSS пиксел)
 * @param q     Чанар. 72 нь гэрэл зурагт нүдэнд мэдэгдэхгүй.
 */
export function optimizedSrc(
  url: string | null | undefined,
  want: number,
  q = 72,
): string | null {
  const safe = safeImageSrc(url);
  if (!safe) return null;

  /*
   * SVG-г оновчлогчоор дамжуулахгүй: вектор нь аль хэдийн жижиг ба
   * Next нь анхдагчаар SVG-г татгалздаг (`dangerouslyAllowSVG`).
   * Манай хавтас нь `/cover/<slug>` — тэр нь SVG.
   */
  if (/\.svg($|\?)/i.test(safe) || safe.startsWith("/cover/")) return safe;

  const w = allowedWidth(want);
  return `/_next/image?url=${encodeURIComponent(safe)}&w=${w}&q=${q}`;
}

/**
 * 1x ба 2x-ийн `srcSet`. Retina дэлгэцэд бүдэг зураг гарахаас сэргийлнэ.
 *
 * Хэт том өргөн гуйхгүй: 2x нь зөвшөөрөгдсөн жагсаалтын дээд хязгаарт
 * тулвал давхардсан мөр үүснэ — тэр үед нэг л мөр буцаана.
 */
export function optimizedSrcSet(
  url: string | null | undefined,
  want: number,
  q = 72,
): string | null {
  const one = optimizedSrc(url, want, q);
  if (!one || one.startsWith("/cover/") || !one.startsWith("/_next/image")) return null;

  const two = optimizedSrc(url, want * 2, q);
  if (!two || two === one) return null;

  return `${one} 1x, ${two} 2x`;
}
