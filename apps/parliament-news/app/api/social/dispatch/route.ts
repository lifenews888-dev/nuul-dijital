import { cronAllowed } from "../../../../lib/cron-auth";
import { dispatchSocial } from "../../../../lib/social-dispatch";

/**
 * Сошиал дарааллыг илгээх ажиллагаа — Vercel Cron дуудна.
 *
 * Нууц үггүй бол 404: тохируулаагүй үед энэ зам БАЙХГҮЙ байх ёстой.
 * 401 буцаавал «энд ямар нэг зүйл бий» гэдгийг хэлнэ; 404 нь юу ч
 * хэлэхгүй.
 *
 * ХОЁР нууц үгийг хүлээн авна (`lib/cron-auth.ts`): Vercel Cron нь
 * `CRON_SECRET`-ийг автоматаар явуулдаг бол `SOCIAL_DISPATCH_SECRET`
 * нь гараар дуудах, оношлоход үлдэнэ. Эхэндээ зөвхөн хоёр дахийг нь
 * шалгадаг байсан тул cron бүр 404 аваад дараалал цэвэрлэгдэхгүй байв.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const allowed = cronAllowed(request.headers.get("authorization"), [
    process.env.CRON_SECRET,
    process.env.SOCIAL_DISPATCH_SECRET,
  ]);
  if (!allowed) return new Response("Not found", { status: 404 });

  const report = await dispatchSocial();
  return Response.json(report);
}
