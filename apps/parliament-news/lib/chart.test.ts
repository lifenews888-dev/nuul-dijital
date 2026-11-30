import { describe, it, expect } from "vitest";
import { niceCeil, axisTicks, bars, linePoints, polyline, monthName } from "./chart";

describe("niceCeil", () => {
  it("дээш нь «дугуй» тоо руу бөөрөнхийлнө", () => {
    expect(niceCeil(98)).toBe(100);
    expect(niceCeil(126)).toBe(150);
    expect(niceCeil(7)).toBe(10);
    expect(niceCeil(23)).toBe(25);
  });

  it("тэг ба сөрөг нь 1 буцаана — тэгд хуваахаас сэргийлнэ", () => {
    expect(niceCeil(0)).toBe(1);
    expect(niceCeil(-5)).toBe(1);
  });

  it("аль хэдийн дугуй тоог өсгөхгүй", () => {
    expect(niceCeil(100)).toBe(100);
    expect(niceCeil(50)).toBe(50);
  });
});

describe("axisTicks", () => {
  it("тэгээс дээд хүртэл жигд хуваана", () => {
    expect(axisTicks(100, 4)).toEqual([0, 25, 50, 75, 100]);
  });

  it("хуваалтын тоог хүндэтгэнэ", () => {
    expect(axisTicks(150, 3)).toEqual([0, 50, 100, 150]);
  });
});

/* ───────────────────────────── баганан график ───────────────────────── */

const box = { width: 300, height: 100, gap: 4 };

describe("bars", () => {
  const data = [
    { label: "1-р сар", value: 50 },
    { label: "2-р сар", value: 100 },
  ];

  it("хамгийн их утга нь бүтэн өндөр", () => {
    const g = bars(data, { ...box, max: 100 });
    expect(g[1].h).toBe(100);
    expect(g[1].y).toBe(0);
  });

  it("хагас утга нь хагас өндөр", () => {
    const g = bars(data, { ...box, max: 100 });
    expect(g[0].h).toBe(50);
    expect(g[0].y).toBe(50);
  });

  it("баганууд давхцахгүй, зайтай", () => {
    const g = bars(data, { ...box, max: 100 });
    expect(g[0].x + g[0].w).toBeLessThanOrEqual(g[1].x);
  });

  it("бүх багана хайрцагт багтана", () => {
    const g = bars(data, { ...box, max: 100 });
    expect(g[0].x).toBeGreaterThanOrEqual(0);
    expect(g[g.length - 1].x + g[g.length - 1].w).toBeLessThanOrEqual(box.width + 0.01);
  });

  it("тэг утга ч ҮЗЭГДЭНЭ — хоосон зай нь «өгөгдөл алга» гэж уншигдана", () => {
    const g = bars([{ label: "a", value: 0 }], { ...box, max: 100 });
    expect(g[0].h).toBeGreaterThan(0);
  });

  it("хоосон өгөгдөл хоосон массив", () => {
    expect(bars([], { ...box, max: 100 })).toEqual([]);
  });

  it("дээд хязгаараас давсан утга хайрцгаас гарахгүй", () => {
    const g = bars([{ label: "a", value: 999 }], { ...box, max: 100 });
    expect(g[0].h).toBeLessThanOrEqual(box.height);
    expect(g[0].y).toBeGreaterThanOrEqual(0);
  });
});

/* ───────────────────────────── шугаман график ───────────────────────── */

describe("linePoints", () => {
  it("эхний цэг зүүн ирмэгт, сүүлийнх баруун ирмэгт", () => {
    const p = linePoints([10, 20, 30], { width: 100, height: 50, max: 30 });
    expect(p[0].x).toBe(0);
    expect(p[2].x).toBe(100);
  });

  it("нэг цэг нь зүүн ирмэгт — тэгд хуваахгүй", () => {
    const p = linePoints([10], { width: 100, height: 50, max: 30 });
    expect(p).toHaveLength(1);
    expect(p[0].x).toBe(0);
  });

  it("polyline нь SVG-ийн цэгийн мөр болгоно", () => {
    const p = linePoints([0, 30], { width: 10, height: 10, max: 30 });
    expect(polyline(p)).toBe("0,10 10,0");
  });

  it("хоосон цуваа хоосон мөр", () => {
    expect(polyline([])).toBe("");
  });
});

describe("monthName", () => {
  it("1-ээс 12 хүртэл монголоор", () => {
    expect(monthName(1)).toBe("1-р сар");
    expect(monthName(12)).toBe("12-р сар");
  });
});
