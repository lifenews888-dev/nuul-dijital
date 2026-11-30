import { postBySlug } from "../../../../lib/posts";
import { coverSvg } from "../../../../lib/cover";
import { toCoverInput } from "../../../../lib/cover-input";
import { coverImageDataUri } from "../../../../lib/cover-embed";

/**
 * Текстгүй хавтас — зөвхөн дэвсгэр ба хээ.
 *
 * Сторины давхарга нь гарчиг, ангилал, огноог өөрөө дээр нь хэвлэдэг тул
 * дэвсгэрт бүтэн хавтас тавибал гарчиг хоёр удаа, зөрж харагдана.
 *
 * `../route.ts`-тэй ижил хаалга: `postBySlug` нь нийтийн уншилтаар дамждаг
 * тул ноорогийн хавтас ч 404.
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

  /* Гадаад `<image href>` нь `<img src="…svg">` дотор хоригддог. */
  const input = toCoverInput(post);
  const dataUri = await coverImageDataUri(input.imageUrl, originOf(request));

  return new Response(coverSvg({ ...input, imageUrl: dataUri ?? null, plain: true }), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=86400",
    },
  });
}
