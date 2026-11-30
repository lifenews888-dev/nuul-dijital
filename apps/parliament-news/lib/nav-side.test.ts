import { describe, it, expect } from "vitest";
import { navGroups, menuPreset } from "./nav-side";

const items = [
  { href: "/a", label: "A" },
  { href: "/b", label: "B" },
  { href: "/c", label: "C" },
  { href: "/d", label: "D" },
  { href: "/e", label: "E" },
];

/*
 * `lead` нь ЛОГОНЫ ӨМНӨ гарах мөрүүд, `main` нь ердийн байрандаа.
 *
 * Зүүн ба баруун хоёрт markup нь ИЖИЛ — ялгаа нь зөвхөн CSS (баруун нь
 * `margin-left:auto`). Энэ нь artifact-ийн толгойг хэвээр үлдээнэ:
 * анхдагч тохиргоотой сайт нь өмнөхтэйгөө яг адилхан зурагдана.
 */
describe("navGroups", () => {
  it("зүүнд — бүгд ердийн байрандаа, логоны өмнө юу ч байхгүй", () => {
    const g = navGroups(items, "left");
    expect(g.lead).toEqual([]);
    expect(g.main).toHaveLength(5);
  });

  it("баруунд — markup нь зүүнтэй ИЖИЛ, ялгаа нь зөвхөн CSS", () => {
    const g = navGroups(items, "right");
    expect(g.lead).toEqual([]);
    expect(g.main).toHaveLength(5);
  });

  it("хоёр талд — сондгой тоонд зүүн тал илүү авна", () => {
    const g = navGroups(items, "split");
    expect(g.lead.map((i) => i.label)).toEqual(["A", "B", "C"]);
    expect(g.main.map((i) => i.label)).toEqual(["D", "E"]);
  });

  it("хоёр талд — тэгш тоо тэн хагас", () => {
    const g = navGroups(items.slice(0, 4), "split");
    expect(g.lead).toHaveLength(2);
    expect(g.main).toHaveLength(2);
  });

  it("хоосон жагсаалт хоёр хоосон бүлэг", () => {
    const g = navGroups([], "split");
    expect(g.lead).toEqual([]);
    expect(g.main).toEqual([]);
  });

  it("нэг мөр хуваагдахгүй — ганц холбоос хоёр тийш сунахгүй", () => {
    const g = navGroups(items.slice(0, 1), "split");
    expect(g.lead).toEqual([]);
    expect(g.main).toHaveLength(1);
  });
});

/* ───────────────────────────── бэлэн цэс ───────────────────────────── */

const cats = [
  { slug: "niigem", name: "Нийгэм" },
  { slug: "video", name: "Видео" },
  { slug: "khuuliin-medee", name: "Хуулийн мэдээ" },
  { slug: "chuulgan", name: "Чуулган" },
];

describe("menuPreset", () => {
  it("парламентын тэнхлэгээр эрэмбэлнэ — чуулган, хууль нь нийгмийн өмнө", () => {
    const rows = menuPreset(cats).map((r) => r.label);
    expect(rows.indexOf("Чуулган")).toBeLessThan(rows.indexOf("Хуулийн мэдээ"));
    expect(rows.indexOf("Хуулийн мэдээ")).toBeLessThan(rows.indexOf("Нийгэм"));
  });

  it("эхний мөр нь Нүүр", () => {
    expect(menuPreset(cats)[0]).toEqual({ label: "Нүүр", href: "/", show: true });
  });

  it("видео нь ангилал ч гэсэн ТӨГСГӨЛД — өдөр тутмын мэдээний дараа", () => {
    const rows = menuPreset(cats).map((r) => r.label);
    expect(rows[rows.length - 1]).toBe("Видео");
  });

  it("жагсаалтад байхгүй ангилал ч алдагдахгүй", () => {
    const rows = menuPreset([...cats, { slug: "sport", name: "Спорт" }]);
    expect(rows.map((r) => r.label)).toContain("Спорт");
  });

  /** Монгол хэлний харьяалах нөхцөл: «хууль» → «хуулийн», «төсөв» → «төсвийн» */
  it("нөхцөл өөрчлөгдсөн нэрийг ч таньна", () => {
    const rows = menuPreset([
      { slug: "a", name: "Нийгмийн даатгал" },
      { slug: "b", name: "Төсвийн хяналт" },
      { slug: "c", name: "Хуулийн төсөл" },
    ]).map((r) => r.label);
    expect(rows.indexOf("Хуулийн төсөл")).toBeLessThan(rows.indexOf("Төсвийн хяналт"));
    expect(rows.indexOf("Төсвийн хяналт")).toBeLessThan(rows.indexOf("Нийгмийн даатгал"));
  });

  it("ангилал бүр /c/<slug> руу чиглэнэ", () => {
    const row = menuPreset(cats).find((r) => r.label === "Чуулган");
    expect(row?.href).toBe("/c/chuulgan");
  });

  it("схемийн 12 мөрийн хязгаарыг давахгүй", () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ slug: `c${i}`, name: `Ангилал ${i}` }));
    expect(menuPreset(many).length).toBeLessThanOrEqual(12);
  });

  it("ангилалгүй сайт ч цэстэй — Нүүр ба ирцийн инфографик", () => {
    expect(menuPreset([])).toEqual([
      { label: "Нүүр", href: "/", show: true },
      { label: "Ирц, тоогоор", href: "/irts", show: true },
    ]);
  });

  it("ирцийн инфографик нь ангиллуудын дунд орно", () => {
    const rows = menuPreset(cats).map((r) => r.href);
    expect(rows).toContain("/irts");
    expect(rows.indexOf("/irts")).toBeGreaterThan(0);
    expect(rows.indexOf("/irts")).toBeLessThan(rows.length - 1);
  });

  it("эхний 7 мөр харагдана, үлдсэн нь бургер цэсэнд", () => {
    const many = Array.from({ length: 11 }, (_, i) => ({ slug: `c${i}`, name: `Ангилал ${i}` }));
    const rows = menuPreset(many);
    expect(rows.filter((r) => r.show)).toHaveLength(7);
    expect(rows.filter((r) => !r.show).length).toBeGreaterThan(0);
  });
});
