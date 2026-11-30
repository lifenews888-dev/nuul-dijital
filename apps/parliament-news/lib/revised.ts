/**
 * «ШИНЭЧЛЭГДСЭН ОГНОО» — хэзээ харуулах вэ.
 *
 * Нийтлэгдсэний дараа мэдээ засагдвал уншигч түүнийг МЭДЭХ эрхтэй:
 * улс төрийн мэдээнд тоо, нэр, иш татсан үг нь өөрчлөгдсөн эсэх нь
 * чухал. Хэвлэлийн ёс зүйн нийтлэг шаардлага ч тийм.
 *
 * Гэхдээ ЗАСВАР БҮРИЙГ биш. Нийтэлсний дараах хэдэн минутад үсгийн
 * алдаа, хоосон зай засах нь ердийн зүйл; тэр бүрийг «шинэчлэгдсэн»
 * гэж тэмдэглэвэл тэмдэг нь утгаа алдаж, жинхэнэ агуулгын өөрчлөлт
 * нүднээс мултарна.
 */

/** Үүнээс хойшхи засварыг л уншигчид мэдэгдэнэ. */
export const REVISION_GRACE_MS = 15 * 60 * 1000;

/**
 * Харуулах огноо, эсвэл `null`.
 *
 * @param publishedAt Нийтэлсэн хором
 * @param updatedAt   Сүүлд засагдсан хором
 */
export function revisedAt(
  publishedAt: Date | null | undefined,
  updatedAt: Date | null | undefined,
): Date | null {
  if (!publishedAt || !updatedAt) return null;

  const gap = updatedAt.getTime() - publishedAt.getTime();
  if (!Number.isFinite(gap)) return null;

  /*
   * Сөрөг зөрүү нь цагийн алдаа эсвэл гараар тавьсан `publishedAt`.
   * Ийм үед юу ч харуулахгүй нь буруу огноо харуулахаас дээр.
   */
  if (gap < REVISION_GRACE_MS) return null;

  return updatedAt;
}
