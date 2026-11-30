import { postBySlug } from "../../../lib/posts";
import { coverSvg } from "../../../lib/cover";
import { toCoverInput } from "../../../lib/cover-input";
import { coverImageDataUri } from "../../../lib/cover-embed";

/**
 * Номын хавтасны SVG-г кэшлэгдэх файл болгож үйлчилнэ.
 *
 * Яагаад inline биш гэдгийг `components/shelf-model.ts`-д бичсэн: нүүрэнд
 * 12 хавтас шингэвэл client component-ийн props нь HTML-д ба RSC payload-д
 * хоёр удаа цувруулагдаж ~84 KB болно. Хаягаар үйлчилбэл HTML жижиг үлдэж,
 * хавтас нь CDN-д кэшлэгдэнэ.
 *
 * Нийтлэгдээгүй мэдээний хавтас ч 404 — `postBySlug` нь нийтийн хаалгаар
 * дамждаг тул ноорогийн гарчиг зургаар ч гоожихгүй.
 */
export const revalidate = 300;

/**
 * `origin` нь ХҮСЭЛТЭЭС — тохиргооноос БИШ. `NEXT_PUBLIC_SITE_URL` нь
 * домэйн холбогдохоос өмнө амьд биш хаяг руу заадаг тул түүгээр өөр
 * рүүгээ хандвал зургийн оновчлогч хүрэхгүй.
 */
function originOf(request: Request): string | null {
  try {
    return new URL(request.url).origin;
  } catch {
    return null;
  }
}


export async function GET(
  request: Request,
  { params }: { params: { slug: string } },
) {
  const post = await postBySlug(params.slug);
  if (!post) {
    return new Response("Мэдээ олдсонгүй", { status: 404 });
  }

  /*
   * Зургийг ШИГТГЭНЭ. Гадаад `<image href>` нь `<img src="…svg">` дотор
   * хөтчөөр хоригддог тул хавтас зураггүй гарч байв.
   */
  const input = toCoverInput(post);
  const dataUri = await coverImageDataUri(input.imageUrl, originOf(request));

  return new Response(coverSvg({ ...input, imageUrl: dataUri ?? null }), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=86400",
    },
  });
}
