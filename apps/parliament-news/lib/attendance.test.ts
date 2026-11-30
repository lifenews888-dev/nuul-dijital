import { describe, it, expect } from "vitest";
import { monthlyStats, summarize, QUORUM, type DayRow } from "./attendance";

const day = (iso: string, attendance: number, status = "Хуралдаж байна"): DayRow => ({
  date: new Date(`${iso}T00:00:00Z`),
  attendance,
  seats: 126,
  status,
});

describe("monthlyStats", () => {
  const rows = [
    day("2026-01-05", 100),
    day("2026-01-06", 80),
    day("2026-02-10", 120),
  ];

  it("сар бүрээр бүлэглэж дунджийг гаргана", () => {
    const m = monthlyStats(rows);
    expect(m).toHaveLength(2);
    expect(m[0]).toMatchObject({ year: 2026, month: 1, days: 2, avg: 90 });
    expect(m[1]).toMatchObject({ year: 2026, month: 2, days: 1, avg: 120 });
  });

  it("хамгийн их, хамгийн багыг сар тус бүрт", () => {
    const m = monthlyStats(rows);
    expect(m[0].max).toBe(100);
    expect(m[0].min).toBe(80);
  });

  it("огноогоор эрэмбэлнэ — оруулсан дараалал хамаарахгүй", () => {
    const m = monthlyStats([day("2026-03-01", 10), day("2026-01-01", 20)]);
    expect(m.map((x) => x.month)).toEqual([1, 3]);
  });

  it("он дамжсан ч холилдохгүй", () => {
    const m = monthlyStats([day("2025-12-01", 10), day("2026-01-01", 20)]);
    expect(m).toHaveLength(2);
    expect(m[0].year).toBe(2025);
  });

  it("дундаж нь бүхэл тоо хүртэл бөөрөнхийлнө — 90.5 суудал гэж байхгүй", () => {
    const m = monthlyStats([day("2026-01-01", 90), day("2026-01-02", 91)]);
    expect(Number.isInteger(m[0].avg)).toBe(true);
  });

  it("хоосон бүртгэл хоосон дүн", () => {
    expect(monthlyStats([])).toEqual([]);
  });

  /**
   * ХУРАЛДААГҮЙ ӨДӨР дунджийг унагаах ЁСГҮЙ: завсарлагын өдрийн ирц 0 нь
   * «гишүүд ирээгүй» гэсэн үг биш, «хуралдаан болоогүй» гэсэн үг.
   */
  it("хуралдаагүй өдрийг дундажид оруулахгүй", () => {
    const m = monthlyStats([
      day("2026-01-01", 100),
      day("2026-01-02", 0, "Завсарлага"),
    ]);
    expect(m[0].avg).toBe(100);
    expect(m[0].days).toBe(1);
  });
});

describe("summarize", () => {
  const rows = [
    day("2026-01-05", 100),
    day("2026-01-06", 60),
    day("2026-01-07", 126),
    day("2026-01-08", 0, "Завсарлага"),
  ];

  it("хуралдсан өдрийн тоог тоолно", () => {
    expect(summarize(rows).sittings).toBe(3);
  });

  it("хамгийн өндөр, хамгийн бага өдрийг нэрлэнэ", () => {
    const s = summarize(rows);
    expect(s.best?.attendance).toBe(126);
    expect(s.worst?.attendance).toBe(60);
  });

  it("ирцийн босго хангасан өдрийн эзлэх хувь", () => {
    /** 126-гийн 50%+1 = 64. 100 ба 126 хангана, 60 хангахгүй → 2/3 */
    const s = summarize(rows);
    expect(s.quorumDays).toBe(2);
    expect(s.quorumRate).toBe(67);
  });

  it("босго нь суудлын талаас нэгээр илүү", () => {
    expect(QUORUM(126)).toBe(64);
    expect(QUORUM(100)).toBe(51);
  });

  it("бүртгэлгүй үед хоосон дүн, уналтгүй", () => {
    const s = summarize([]);
    expect(s.sittings).toBe(0);
    expect(s.best).toBeNull();
    expect(s.avg).toBe(0);
    expect(s.quorumRate).toBe(0);
  });

  it("зөвхөн хуралдаагүй өдрүүд — тэгд хуваахгүй", () => {
    const s = summarize([day("2026-01-01", 0, "Завсарлага")]);
    expect(s.sittings).toBe(0);
    expect(s.quorumRate).toBe(0);
    expect(s.avg).toBe(0);
  });
});
