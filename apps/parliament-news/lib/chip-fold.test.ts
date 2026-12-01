import { describe, expect, it } from "vitest";

import { CHIPS_SHOWN, foldChips } from "./chip-fold";

const chips = (n: number) => Array.from({ length: n }, (_, i) => ({ key: `c${i}` }));
const keys = (rows: { key: string }[]) => rows.map((r) => r.key);

describe("foldChips", () => {
  it("цөөхөн чипийг хураахгүй", () => {
    const rows = chips(4);
    const out = foldChips(rows, "c0", false, 6);
    expect(keys(out.shown)).toEqual(["c0", "c1", "c2", "c3"]);
    expect(out.hidden).toBe(0);
  });

  it("яг хязгаартай үед хураахгүй", () => {
    const out = foldChips(chips(6), "c0", false, 6);
    expect(out.shown).toHaveLength(6);
    expect(out.hidden).toBe(0);
  });

  it("олон бол эхний хэдийг л үзүүлнэ", () => {
    const out = foldChips(chips(10), "c0", false, 6);
    expect(keys(out.shown)).toEqual(["c0", "c1", "c2", "c3", "c4", "c5"]);
    expect(out.hidden).toBe(4);
  });

  it("дэлгэсэн үед бүгдийг үзүүлнэ", () => {
    const out = foldChips(chips(10), "c0", true, 6);
    expect(out.shown).toHaveLength(10);
    expect(out.hidden).toBe(0);
  });

  /*
   * ХАМГИЙН ЧУХАЛ: уншигч нуугдсан чипээр шүүгээд хурааж болно. Идэвхтэй
   * чип нь алга болбол юугаар шүүж байгаагаа харахгүй — жагсаалт нь
   * богиносчихсон, шалтгаан нь нүднээс далд. Тиймээс идэвхтэйг нь
   * сүүлчийнхтэй СОЛИНО: тоо нь хэвээр, харагдац нь үнэн.
   */
  it("нуугдсан чип идэвхтэй бол түүнийг оруулж ирнэ", () => {
    const out = foldChips(chips(10), "c8", false, 6);
    expect(keys(out.shown)).toContain("c8");
    expect(out.shown).toHaveLength(6);
    expect(out.hidden).toBe(4);
  });

  it("идэвхтэйг оруулахдаа эхний чипийг хасахгүй", () => {
    const out = foldChips(chips(10), "c8", false, 6);
    expect(keys(out.shown)[0]).toBe("c0");
  });

  it("идэвхтэй нь аль хэдийн харагдаж байвал юу ч солихгүй", () => {
    const out = foldChips(chips(10), "c2", false, 6);
    expect(keys(out.shown)).toEqual(["c0", "c1", "c2", "c3", "c4", "c5"]);
  });

  it("танихгүй идэвхтэй түлхүүрт унахгүй", () => {
    const out = foldChips(chips(10), "байхгүй", false, 6);
    expect(out.shown).toHaveLength(6);
  });

  it("хоосон жагсаалтад унахгүй", () => {
    const out = foldChips([], "c0", false, 6);
    expect(out.shown).toEqual([]);
    expect(out.hidden).toBe(0);
  });

  it("анхны хязгаар нь эвтэйхэн тоо", () => {
    expect(CHIPS_SHOWN).toBeGreaterThanOrEqual(4);
    expect(CHIPS_SHOWN).toBeLessThanOrEqual(8);
  });
});
