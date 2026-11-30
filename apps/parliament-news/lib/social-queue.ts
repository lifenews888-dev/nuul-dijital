import { tenantData, type TenantClient } from "./tenant-db";
import { queueableChannels, composeText } from "./social";
import { absoluteUrl } from "./seo";

/**
 * Нийтлэгдсэн мэдээг сошиал дараалалд оруулна.
 *
 * Илгээлтийг ЭНД хийхгүй: «Нийтлэх» товч нь Facebook-ийн хариу хүлээж
 * зогсох ёсгүй. Мөр үүсгээд шууд буцна; `/api/social/dispatch` түүнийг
 * хожим илгээнэ.
 *
 * Давхардахгүй: `@@unique([tenantId, postId, channel])` тул дахин
 * нийтлэхэд шинэ мөр үүсэхгүй. Нэг мэдээг хоёр удаа постлох нь
 * уншигчийн хувьд спам.
 */
export async function enqueueSocial(
  db: TenantClient,
  post: {
    id: string;
    slug: string;
    title: string;
    lead: string | null;
    channels: string[];
    /** Сэтгүүлчийн бичсэн бичвэр. Хоосон бол автоматаар угсарна. */
    socialText?: string | null;
  },
  siteUrl: string,
): Promise<number> {
  const keys = queueableChannels(post.channels);
  if (keys.length === 0) return 0;

  /*
   * Сэтгүүлчийн бичсэн бичвэр нь ДАВУУ. Нэг мэдээ сайт дээр, сошиал
   * дээр өөр өнгөтэй байх нь ердийн зүйл — гарчиг нь сошиалд хуурай
   * сонсогдож болно. Бичээгүй бол автоматаар угсарна: сэтгүүлчид
   * нэмэлт үүрэг үүсэхгүй.
   */
  const written = post.socialText?.trim();
  const url = absoluteUrl(`/news/${post.slug}`, siteUrl);
  const text = written
    ? `${written}\n\n${url}`
    : composeText({ title: post.title, lead: post.lead, url });

  const made = await db.socialPost.createMany({
    data: keys.map((channel) => tenantData({ postId: post.id, channel, text })),
    skipDuplicates: true,
  });

  return made.count;
}
