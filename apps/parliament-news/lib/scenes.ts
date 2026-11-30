import type { Block } from "./rich-text";

/**
 * ОНЦГОЙ НИЙТЛЭЛИЙН БҮЛЭГЛЭЛТ.
 *
 * Онцгой нийтлэл (immersive longform) нь дараалсан «бүлгүүд»-ээс бүрдэнэ:
 * бүлэг бүр нь бүтэн дэлгэцийн гэрэл зураг ба түүн дээр уншигдах хэдэн
 * догол мөр. Уншигч гүйлгэх тусам зураг солигдож, текст нь зургийн
 * хар болгосон хэсэг дээр урсана.
 *
 * ЯАГААД ШИНЭ ХЭЛБЭР БИШ ВЭ: сэтгүүлч нэг л тэмдэглэгээ сурна.
 * `[[scene:…]]` нь ердийн нийтлэлд ердийн зураг шиг гарна, онцгой
 * нийтлэлд дэвсгэр болно. Хоёр тусдаа редактор, хоёр тусдаа хадгалах
 * хэлбэр хийвэл нэг нь үргэлж хоцрогдоно.
 *
 * ПУРЕ ФУНКЦ: дүрслэлээс хараат бус тул тестлэгдэнэ. `immersive.tsx` нь
 * зөвхөн буцаасан бүлгүүдийг зурна.
 */

export type Chapter = {
  /** Дэвсгэр зураг. `null` бол цагаан дэвсгэр дээрх жирийн хэсэг. */
  url: string | null;
  caption: string | null;
  blocks: Block[];
};

export function chaptersOf(blocks: Block[]): Chapter[] {
  const out: Chapter[] = [];

  /**
   * Эхний дэвсгэрээс ӨМНӨХ текст нь зураггүй бүлэг болно — удиртгал
   * хаягдвал нийтлэл дундаасаа эхлэх байв.
   */
  let current: Chapter | null = null;

  for (const block of blocks) {
    if (block.kind === "scene") {
      if (current) out.push(current);
      current = { url: block.url, caption: block.caption, blocks: [] };
      continue;
    }

    if (!current) current = { url: null, caption: null, blocks: [] };
    current.blocks.push(block);
  }

  if (current) out.push(current);

  return out;
}

/** Нийтлэл дэвсгэр зурагтай эсэх — редакторын сануулгад хэрэгтэй. */
export function hasScene(blocks: Block[]): boolean {
  return blocks.some((b) => b.kind === "scene");
}
