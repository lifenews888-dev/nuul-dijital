import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * OPEN GRAPH ЗУРГИЙН ФОНТ.
 *
 * 2026-11-30, үйлдвэрлэл дээр: нийтлэл бүрийн OG зураг 500 буцааж байв.
 *
 *   TypeError: Failed to parse URL from
 *   /_next/static/media/inter-tight-800.<hash>.ttf
 *
 * Код нь `fetch(new URL("./x.ttf", import.meta.url))` хэрэглэж байсан —
 * энэ нь Next-ийн баримтад байдаг хэв маяг боловч EDGE ажиллагаанд
 * зориулагдсан. Тэр зам нь Prisma хэрэглэдэг тул Node дээр ажилладаг ба
 * webpack нь URL-ыг вэб зам болгодог, Node-ийн `fetch` түүнийг задалж
 * чаддаггүй.
 *
 * Хуваалцсан холбоос зураггүй гарах нь мэдээний сайтад чимээгүй, гэхдээ
 * үнэтэй алдаа: Facebook дээр хоосон саарал тэгш өнцөгт гарна. `tsc`,
 * `lint`, unit тест аль нь ч үүнийг барихгүй — зөвхөн ажиллуулж байж
 * мэднэ. Иймд ДҮРМИЙГ нь энд барина.
 */

const APP = join(__dirname, "..");
const FONT = join(APP, "assets", "inter-tight-800.ttf");
const ROUTE = join(APP, "app", "(site)", "news", "[slug]", "opengraph-image.tsx");

describe("OG зургийн фонт", () => {
  it("фонт байрандаа байна", () => {
    expect(existsSync(FONT)).toBe(true);
  });

  it("фонт бүтэн — хоосон эсвэл заагч файл биш", () => {
    expect(statSync(FONT).size).toBeGreaterThan(50_000);
  });

  /*
   * `[slug]` доторх зам нь glob-д ТЭМДЭГТИЙН АНГИ гэж уншигдана
   * (`[slug]` = s, l, u, g-ийн аль нэг). Тийм зам дээр
   * `outputFileTracingIncludes` ажиллахгүй тул фонт нь динамик замын
   * хавтас дотор БАЙЖ БОЛОХГҮЙ.
   */
  it("фонт нь динамик замын хавтас дотор БИШ", () => {
    expect(existsSync(join(APP, "app", "(site)", "news", "[slug]", "inter-tight-800.ttf"))).toBe(
      false,
    );
  });

  it("build нь фонтыг функцийн багцад дагуулна", () => {
    const config = readFileSync(join(APP, "next.config.js"), "utf8");
    expect(config).toContain("outputFileTracingIncludes");
    expect(config).toMatch(/assets\/\*\.ttf/);
  });

  it("зам нь фонтыг fetch-ээр БИШ, файлын системээс уншина", () => {
    const source = readFileSync(ROUTE, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(source).toContain("readFile");
    expect(source).not.toMatch(/fetch\s*\(\s*new URL/);
    expect(source).not.toMatch(/import\.meta\.url/);
  });
});
