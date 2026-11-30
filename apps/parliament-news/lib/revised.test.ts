import { describe, it, expect } from "vitest";
import { revisedAt, REVISION_GRACE_MS } from "./revised";

/**
 * Уншигч мэдээ засагдсаныг МЭДЭХ эрхтэй — гэхдээ засвар бүрийг биш.
 *
 * Нийтэлсний дараах эхний минутад үсгийн алдаа засах нь ердийн зүйл.
 * Тэр бүрийг тэмдэглэвэл «шинэчлэгдсэн» гэдэг нь утгаа алдаж, жинхэнэ
 * агуулгын өөрчлөлт нүднээс мултарна.
 */

const at = (ms: number) => new Date(ms);
const BASE = Date.UTC(2026, 10, 30, 6, 0, 0);

describe("revisedAt", () => {
  it("засвар байхгүй бол null", () => {
    expect(revisedAt(at(BASE), at(BASE))).toBeNull();
  });

  it("хөнгөлөлтийн хугацаанд багтсан засварыг харуулахгүй", () => {
    expect(revisedAt(at(BASE), at(BASE + REVISION_GRACE_MS - 1))).toBeNull();
  });

  it("хөнгөлөлтөөс хойшхи засварыг харуулна", () => {
    const later = at(BASE + REVISION_GRACE_MS + 1);
    expect(revisedAt(at(BASE), later)?.getTime()).toBe(later.getTime());
  });

  it("хэдэн өдрийн дараах засварыг харуулна", () => {
    const later = at(BASE + 3 * 86_400_000);
    expect(revisedAt(at(BASE), later)?.getTime()).toBe(later.getTime());
  });

  /*
   * `publishedAt`-ыг редактор гараар хойшлуулж тавих боломжтой тул
   * `updatedAt` нь түүнээс ӨМНӨ байж болно. Тэр үед «шинэчлэгдсэн»
   * гэж өнгөрсөн огноо харуулах нь уншигчийг төөрөгдүүлнэ.
   */
  it("сөрөг зөрүүд юу ч харуулахгүй", () => {
    expect(revisedAt(at(BASE), at(BASE - 86_400_000))).toBeNull();
  });

  it("огноо дутуу бол null", () => {
    expect(revisedAt(null, at(BASE))).toBeNull();
    expect(revisedAt(at(BASE), null)).toBeNull();
    expect(revisedAt(undefined, undefined)).toBeNull();
  });

  it("хүчингүй огноо нь null", () => {
    expect(revisedAt(at(BASE), new Date("буруу"))).toBeNull();
  });
});
