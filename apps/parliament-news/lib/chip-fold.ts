/**
 * Чипийн эгнээг хураах — ЦЭВЭР дүрэм.
 *
 * Ангилал нэмэгдэх тусам цэсний чипүүд хоёр, гурван мөр эзэлж, уншигч
 * мэдээний жагсаалтад хүрэхийн тулд гүйлгэх болно. Эхний мөр нь хамгийн
 * чухал нь байдаг тул үлдсэнийг нь нугална.
 */

/** Хураасан үед харагдах чипийн тоо */
export const CHIPS_SHOWN = 6;

export type Fold<T> = { shown: T[]; hidden: number };

export function foldChips<T extends { key: string }>(
  chips: readonly T[],
  active: string,
  expanded: boolean,
  shown: number = CHIPS_SHOWN,
): Fold<T> {
  if (expanded || chips.length <= shown) {
    return { shown: [...chips], hidden: 0 };
  }

  const head = chips.slice(0, shown);
  const hidden = chips.length - shown;

  /*
   * Идэвхтэй чип нь нугаснаас цааш байвал түүнийг оруулж ирнэ.
   *
   * Яагаад: уншигч чипээр шүүгээд эгнээг хураах эсвэл сонголтоо хадгалсан
   * хэвээр буцаж ирэх боломжтой. Тэр үед идэвхтэй нь нүднээс далд бол
   * жагсаалт яагаад богино байгаа нь ойлгомжгүй болно — шалтгаан нь
   * хаа нэгтээ нуугдаж байдаг.
   *
   * СҮҮЛЧИЙНХ нь солигдоно, эхнийх нь биш: эхний чип бол «Бүгд» —
   * шүүлтээс гарах зам. Түүнийг алдах нь илүү муу.
   */
  const at = chips.findIndex((c) => c.key === active);
  if (at >= shown) head[head.length - 1] = chips[at];

  return { shown: head, hidden };
}
