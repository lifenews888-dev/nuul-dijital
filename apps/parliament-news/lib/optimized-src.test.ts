import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { optimizedSrc, optimizedSrcSet, allowedWidth, DEVICE_SIZES } from "./optimized-src";

/**
 * Уншигч ЭХ файлыг татаж байв.
 *
 * 2026-11-30-нд хэмжсэн: нийтлэлийн гол зураг 249 КБ JPEG, `srcset`
 * байхгүй, `/_next/image` нийт сайтад НЭГ Ч удаа хэрэглэгдээгүй.
 * Сэтгүүлч утаснаасаа 4 МБ зураг оруулбал уншигч бүр 4 МБ татна —
 * Монголын мобайл сүлжээнд энэ нь шууд мэдрэгдэнэ. Мөн тэр урсгал нь
 * Blob-ын төлбөртэй дамжуулалт болж тоологддог.
 */

const BLOB = "https://x.public.blob.vercel-storage.com/a.jpg";

describe("allowedWidth", () => {
  it("хүссэн өргөнөөс ДЭЭШ нь бөөрөнхийлнө", () => {
    expect(allowedWidth(300)).toBe(640);
    expect(allowedWidth(640)).toBe(640);
    expect(allowedWidth(700)).toBe(750);
  });

  it("хамгийн их өргөнөөс хэтрэхгүй", () => {
    expect(allowedWidth(99_999)).toBe(DEVICE_SIZES[DEVICE_SIZES.length - 1]);
  });

  /*
   * Next нь `w`-г `deviceSizes`-тай тулгаж, таарахгүй бол 400 буцаана.
   * Энэ жагсаалт `next.config.js`-ээс зөрвөл зураг бүр унана.
   */
  it("жагсаалт нь next.config.js-тэй зөрөхгүй", () => {
    const config = readFileSync(join(__dirname, "..", "next.config.js"), "utf8");
    const declared = /deviceSizes\s*:/.test(config);
    expect(declared).toBe(false);
  });
});

describe("optimizedSrc", () => {
  it("blob зургийг оновчлогчоор дамжуулна", () => {
    const src = optimizedSrc(BLOB, 600);
    expect(src).toContain("/_next/image?url=");
    expect(src).toContain(encodeURIComponent(BLOB));
    expect(src).toContain("w=640");
  });

  it("зөвшөөрөөгүй хостыг буцаахгүй", () => {
    expect(optimizedSrc("https://evil.example/a.jpg", 600)).toBeNull();
  });

  it("хоосон хаягийг буцаахгүй", () => {
    expect(optimizedSrc(null, 600)).toBeNull();
    expect(optimizedSrc("", 600)).toBeNull();
  });

  /*
   * Хавтас нь SVG. Next нь анхдагчаар SVG-г татгалздаг тул оновчлогч
   * руу явуулбал хавтас бүр алга болно.
   */
  it("хавтасны SVG-г оновчлогчид өгөхгүй", () => {
    expect(optimizedSrc("/cover/some-slug/plain", 600)).toBe("/cover/some-slug/plain");
  });

  it("чанарыг дамжуулна", () => {
    expect(optimizedSrc(BLOB, 600, 50)).toContain("q=50");
  });
});

describe("optimizedSrcSet", () => {
  it("1x ба 2x хоёуланг өгнө", () => {
    const set = optimizedSrcSet(BLOB, 400);
    expect(set).toMatch(/ 1x, .* 2x$/);
    expect(set).toContain("w=640");
    expect(set).toContain("w=828");
  });

  it("хавтасны SVG-д srcSet байхгүй", () => {
    expect(optimizedSrcSet("/cover/x/plain", 400)).toBeNull();
  });

  it("зөвшөөрөөгүй хостод srcSet байхгүй", () => {
    expect(optimizedSrcSet("https://evil.example/a.jpg", 400)).toBeNull();
  });

  it("дээд хязгаарт хүрвэл давхардсан мөр гаргахгүй", () => {
    expect(optimizedSrcSet(BLOB, 3840)).toBeNull();
  });
});
