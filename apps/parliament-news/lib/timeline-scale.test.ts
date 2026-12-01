import { describe, expect, it } from "vitest";

import { buildTimeline, fractionIn, pickScale } from "./timeline-scale";

/** Улаанбаатарын цагаар огноо үүсгэнэ (UTC+8, зуны цаггүй). */
const ub = (y: number, m: number, d: number, h = 12, min = 0) =>
  new Date(Date.UTC(y, m - 1, d, h - 8, min));

describe("pickScale", () => {
  it("нэг өдрийн дотор бол ЦАГ", () => {
    expect(pickScale([ub(2026, 12, 1, 9), ub(2026, 12, 1, 18)])).toBe("hour");
  });

  it("долоо хоногийн дотор бол ӨДӨР", () => {
    expect(pickScale([ub(2026, 11, 25), ub(2026, 12, 1)])).toBe("day");
  });

  it("хэдэн сарын дотор бол САР", () => {
    expect(pickScale([ub(2026, 6, 1), ub(2026, 12, 1)])).toBe("month");
  });

  it("хэдэн жилийн турш бол ЖИЛ", () => {
    expect(pickScale([ub(2021, 1, 1), ub(2026, 12, 1)])).toBe("year");
  });

  it("ганц мэдээ, хоосон жагсаалтад унахгүй", () => {
    expect(pickScale([])).toBe("day");
    expect(pickScale([ub(2026, 12, 1)])).toBe("hour");
  });
});

describe("fractionIn", () => {
  it("эхлэл 0, төгсгөл 1", () => {
    const a = Date.UTC(2026, 0, 1);
    const b = Date.UTC(2026, 0, 11);
    expect(fractionIn(a, b, new Date(a))).toBe(0);
    expect(fractionIn(a, b, new Date(b))).toBe(1);
    expect(fractionIn(a, b, new Date(Date.UTC(2026, 0, 6)))).toBeCloseTo(0.5, 5);
  });

  it("хүрээнээс гадуурхыг хавчина", () => {
    const a = Date.UTC(2026, 0, 1);
    const b = Date.UTC(2026, 0, 11);
    expect(fractionIn(a, b, new Date(Date.UTC(2025, 0, 1)))).toBe(0);
    expect(fractionIn(a, b, new Date(Date.UTC(2030, 0, 1)))).toBe(1);
  });

  it("эхлэл төгсгөл тэнцүү бол 0-д унана, NaN гаргахгүй", () => {
    const a = Date.UTC(2026, 0, 1);
    expect(fractionIn(a, a, new Date(a))).toBe(0);
  });
});

describe("buildTimeline", () => {
  it("хоосон жагсаалтад ч бүтэн загвар буцаана", () => {
    const m = buildTimeline([], "auto");
    expect(m.events).toEqual([]);
    expect(m.marks.length).toBeGreaterThan(0);
    expect(m.end).toBeGreaterThan(m.start);
  });

  it("гар сонголт автоматыг дарна", () => {
    const dates = [ub(2026, 12, 1, 9), ub(2026, 12, 1, 18)];
    expect(buildTimeline(dates, "auto").scale).toBe("hour");
    expect(buildTimeline(dates, "year").scale).toBe("year");
    expect(buildTimeline(dates, "month").scale).toBe("month");
  });

  /*
   * ГОЛ ЗОРИЛГО. Өмнө нь шугам нь ҮРГЭЛЖ 12 сарын байсан тул нэг
   * долоо хоногийн мэдээ бүгд нэг цэг дээр овоорч, шугам уншигчид
   * юу ч хэлэхгүй байв. Одоо цэгүүд өргөнөө дүүргэнэ.
   */
  it("цэгүүд өргөнөө дүүргэнэ, нэг дээр овоорохгүй", () => {
    const dates = [ub(2026, 11, 28), ub(2026, 11, 30), ub(2026, 12, 2)];
    const m = buildTimeline(dates, "auto");
    const spread = Math.max(...m.events) - Math.min(...m.events);
    expect(spread).toBeGreaterThan(0.3);
  });

  it("цэг бүр 0..1 дотор, дарааллаа хадгална", () => {
    const dates = [ub(2026, 1, 5), ub(2026, 6, 5), ub(2026, 11, 5)];
    const m = buildTimeline(dates, "auto");
    expect(m.events).toHaveLength(3);
    for (const f of m.events) {
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThanOrEqual(1);
    }
    expect(m.events[0]).toBeLessThan(m.events[1]);
    expect(m.events[1]).toBeLessThan(m.events[2]);
  });

  it("шошго нь хэтэрхий олон болохгүй", () => {
    const m = buildTimeline([ub(2026, 1, 1), ub(2026, 12, 31)], "day");
    expect(m.marks.length).toBeLessThanOrEqual(14);
  });

  it("жижиг зураас нь боломжийн тоотой", () => {
    for (const s of ["hour", "day", "month", "year"] as const) {
      const m = buildTimeline([ub(2026, 1, 1), ub(2026, 12, 31)], s);
      expect(m.ticks).toBeGreaterThanOrEqual(8);
      expect(m.ticks).toBeLessThanOrEqual(60);
    }
  });

  it("шошго нь хуваарьтаа тохирно", () => {
    expect(buildTimeline([ub(2026, 12, 1, 9), ub(2026, 12, 1, 18)], "hour").marks[0].label)
      .toMatch(/^\d{1,2}:00$/);
    expect(buildTimeline([ub(2026, 11, 25), ub(2026, 12, 1)], "day").marks[0].label)
      .toMatch(/^\d{1,2}\.\d{1,2}$/);
    expect(buildTimeline([ub(2026, 6, 1), ub(2026, 11, 1)], "month").marks.some((x) =>
      /-р сар$/.test(x.label),
    )).toBe(true);
    expect(buildTimeline([ub(2021, 1, 1), ub(2026, 1, 1)], "year").marks[0].label)
      .toMatch(/^\d{4}$/);
  });

  /*
   * Нэг агшинд гарсан мэдээнүүдэд шугам нь 0 өргөнтэй болох ёсгүй —
   * хуваах үйлдэл NaN өгч, бүх цэг алга болно.
   */
  it("бүгд нэг агшнаас ирсэн ч шугам нурахгүй", () => {
    const t = ub(2026, 12, 1, 10);
    const m = buildTimeline([t, t, t], "auto");
    expect(m.end - m.start).toBeGreaterThan(0);
    for (const f of m.events) expect(Number.isFinite(f)).toBe(true);
  });

  /*
   * Шугам сунгах шаардлагатай үед илүүдлийг нь БҮГДИЙГ сүүл рүү нэмж
   * байв. Үр дүнд нь гурван цагийн зайтай мэдээ 13 цагийн шугамын зүүн
   * дөрөвний нэгд бөөгнөрч, баруун тал нь хоосон үлдэв — энэ нь яг
   * засах гэсэн асуудлаа жижигрүүлж давтаж байгаа хэрэг. Илүүдлийг
   * хоёр тийш нь тэнцүү хуваана: бөөгнөрөл нь голдоо суувал санаатай
   * харагдана, зүүн захад наалдвал эвдэрсэн мэт.
   */
  it("шахуу бөөгнөрөл голдоо сууна, зүүн захад наалдахгүй", () => {
    const t = ub(2026, 12, 1, 14);
    const m = buildTimeline([t, new Date(t.getTime() + 20 * 60_000)], "hour");
    const mid = (Math.min(...m.events) + Math.max(...m.events)) / 2;
    expect(mid).toBeGreaterThan(0.3);
    expect(mid).toBeLessThan(0.7);
  });

  /*
   * Гурван цагийн зайтай мэдээ нь ҮНЭН мэдээлэл: «өнөөдрийн гол мэдээ
   * бүгд 13-16 цагийн хооронд гарсан». Тийм шугамыг хиймлээр сунгах
   * шалтгаан алга — хамгийн бага өргөн нь зөвхөн нэг агшны бөөгнөрлөөс
   * хамгаалах ёстой.
   */
  it("хэдэн цагийн зайтай мэдээ өргөнөө дүүргэнэ", () => {
    const base = ub(2026, 12, 1, 13);
    const m = buildTimeline(
      [base, ub(2026, 12, 1, 15), ub(2026, 12, 1, 16)],
      "hour",
    );
    const spread = Math.max(...m.events) - Math.min(...m.events);
    expect(spread).toBeGreaterThan(0.6);
  });

  it("сарын хуваарьт 1-р сар нь ОНЫГ заана", () => {
    const m = buildTimeline([ub(2026, 10, 1), ub(2027, 3, 1)], "month");
    expect(m.marks.some((x) => x.label === "2027")).toBe(true);
  });
});
