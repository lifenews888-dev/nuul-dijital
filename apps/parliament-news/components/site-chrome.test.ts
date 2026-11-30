import { describe, it, expect } from "vitest";
import { headerModel, footerModel, chromeAttrs, type HeaderModel } from "./site-chrome";
import type { SettingOf } from "../lib/settings";

const cats = [
  { slug: "chuulgan", name: "Чуулган" },
  { slug: "video", name: "Видео" },
];

const header = (over: Partial<SettingOf<"header">> = {}): SettingOf<"header"> => ({
  pos: "left",
  size: 30,
  tagline: "",
  menu: "inline",
  side: "left",
  logoLight: "",
  logoDark: "",
  nav: [],
  ...over,
});

const footer = (over: Partial<SettingOf<"footer">> = {}): SettingOf<"footer"> => ({
  addr: "",
  phone: "",
  email: "",
  sales: "",
  about: "",
  policy: "",
  fb: "",
  yt: "",
  ig: "",
  x: "",
  ...over,
});

describe("headerModel", () => {
  it("цэсний ангиллыг /c/<slug> болгоно, нүүрийг эхэнд тавина", () => {
    expect(headerModel(header(), cats).items).toEqual([
      { href: "/", label: "Нүүр" },
      { href: "/c/chuulgan", label: "Чуулган" },
      { href: "/c/video", label: "Видео" },
    ]);
  });

  it("tagline ба зэрэгцүүлэлтийг дамжуулна", () => {
    const m = headerModel(
      header({ pos: "center", tagline: "Парламентын мэдээ", menu: "burger" }),
      cats,
    );
    expect(m.align).toBe("center");
    expect(m.tagline).toBe("Парламентын мэдээ");
    expect(m.menuMode).toBe("burger");
  });

  it("ангилал байхгүй бол зөвхөн нүүр", () => {
    expect(headerModel(header(), []).items).toEqual([{ href: "/", label: "Нүүр" }]);
  });

  it("логоны хэмжээг дамжуулна", () => {
    expect(headerModel(header({ size: 42 }), cats).logoScale).toBe(42);
  });
});

describe("footerModel", () => {
  it("зөвхөн бөглөсөн холбоо барих мөрийг гаргана", () => {
    const m = footerModel(footer({ addr: "Улаанбаатар", email: "a@b.mn" }));
    expect(m.contact).toEqual([
      { label: "Хаяг", value: "Улаанбаатар" },
      { label: "И-мэйл", value: "a@b.mn" },
    ]);
  });

  it("дөрвөн холбоо барих талбарыг тогтсон дарааллаар", () => {
    const m = footerModel(
      footer({ addr: "УБ", phone: "11-11", email: "a@b.mn", sales: "zar@b.mn" }),
    );
    expect(m.contact.map((c) => c.label)).toEqual([
      "Хаяг",
      "Утас",
      "И-мэйл",
      "Сурталчилгаа",
    ]);
  });

  it("хоосон сошиал холбоосыг гаргахгүй", () => {
    const m = footerModel(footer({ fb: "https://facebook.com/x" }));
    expect(m.socials).toEqual([{ kind: "fb", href: "https://facebook.com/x" }]);
  });

  it("дөрвөн сошиалыг тогтсон дарааллаар", () => {
    const m = footerModel(
      footer({
        fb: "https://facebook.com/x",
        yt: "https://youtube.com/x",
        ig: "https://instagram.com/x",
        x: "https://x.com/x",
      }),
    );
    expect(m.socials.map((s) => s.kind)).toEqual(["fb", "yt", "ig", "x"]);
  });

  // admin.html-д about нь 1500, policy нь 2000 тэмдэгтийн textarea —
  // холбоос биш, урт текст. Тиймээс footer-т текстийн блок болж гарна.
  it("about ба policy нь текстийн блок, холбоос биш", () => {
    const m = footerModel(footer({ about: "Бидний тухай", policy: "Нууцлалын бодлого" }));
    expect(m.texts).toEqual([
      { label: "Бидний тухай", body: "Бидний тухай" },
      { label: "Нууцлалын бодлого", body: "Нууцлалын бодлого" },
    ]);
  });

  it("бөглөөгүй бол текстийн блок гарахгүй", () => {
    expect(footerModel(footer()).texts).toEqual([]);
  });

  it("бүхэлдээ хоосон тохиргоонд ч унахгүй", () => {
    const m = footerModel(footer());
    expect(m.contact).toEqual([]);
    expect(m.socials).toEqual([]);
    expect(m.texts).toEqual([]);
  });
});

/**
 * ЛОГО ба ЦЭСНИЙ УДИРДЛАГА.
 *
 * Artifact-д лого нь файлын нэр, цэс нь ангиллаас автоматаар. Редакц
 * өөрийн лого тавих, цэсээ эрэмбэлэх, түр нуух зам байгаагүй.
 */
describe("headerModel — лого", () => {
  it("лого оруулаагүй бол anхны файл руу эргэнэ", () => {
    const m = headerModel(header(), []);
    expect(m.logoLight).toBe("/artifact/logo.png");
    expect(m.logoDark).toBe("/artifact/logo-white.png");
  });

  it("оруулсан blob лого хэрэглэгдэнэ", () => {
    const url = "https://pn.public.blob.vercel-storage.com/logo.png";
    expect(headerModel(header({ logoLight: url }), []).logoLight).toBe(url);
  });
});

describe("headerModel — цэс", () => {
  const cats2 = [{ slug: "tosov", name: "Төсөв" }];

  it("тохируулсан цэс нь ангиллыг ДАРНА", () => {
    const m = headerModel(
      header({ nav: [{ label: "Онцлох", href: "/c/ontsloh", show: true }] }),
      cats2,
    );
    expect(m.items).toEqual([{ href: "/c/ontsloh", label: "Онцлох" }]);
  });

  it("нуусан мөр гарахгүй", () => {
    const m = headerModel(
      header({
        nav: [
          { label: "Нэг", href: "/a", show: true },
          { label: "Хоёр", href: "/b", show: false },
        ],
      }),
      cats2,
    );
    expect(m.items.map((i) => i.label)).toEqual(["Нэг"]);
  });

  it("дарааллыг тохиргооных", () => {
    const m = headerModel(
      header({
        nav: [
          { label: "Б", href: "/b", show: true },
          { label: "А", href: "/a", show: true },
        ],
      }),
      cats2,
    );
    expect(m.items.map((i) => i.label)).toEqual(["Б", "А"]);
  });

  it("бүгдийг нуувал ангиллаар эргэнэ — хоосон цэс нь сайтыг түгждэг", () => {
    const m = headerModel(header({ nav: [{ label: "Нэг", href: "/a", show: false }] }), cats2);
    expect(m.items.map((i) => i.label)).toEqual(["Нүүр", "Төсөв"]);
  });
});

/**
 * Редактор «Логоны байрлал: Голд» гэж сонгоод хадгалахад «Хадгалагдлаа»
 * гэж гарах ч сайт дээр юу ч өөрчлөгддөггүй байв: загвар нь утгыг
 * тооцоолдог байсан ч `<html>` дээр хэзээ ч тавигддаггүй байсан.
 */
describe("chromeAttrs", () => {
  const model = (over: Partial<HeaderModel>): HeaderModel => ({
    align: "left",
    logoScale: 30,
    tagline: "",
    menuMode: "inline",
    navSide: "left",
    items: [],
    navLead: [],
    navMain: [],
    logoLight: "/a.png",
    logoDark: "/b.png",
    ...over,
  });

  it("зүүн байрлал, inline цэсэд шинж чанар алга", () => {
    const a = chromeAttrs(model({}));
    expect(a["data-logo"]).toBeUndefined();
    expect(a["data-menu"]).toBeUndefined();
  });

  it("голлосон логог тэмдэглэнэ", () => {
    expect(chromeAttrs(model({ align: "center" }))["data-logo"]).toBe("center");
  });

  it("цэсний горимуудыг дамжуулна", () => {
    expect(chromeAttrs(model({ menuMode: "below" }))["data-menu"]).toBe("below");
    expect(chromeAttrs(model({ menuMode: "burger" }))["data-menu"]).toBe("burger");
  });

  it("логоны өндрийг CSS хувьсагчаар өгнө", () => {
    /** `--lgh` нь ARTIFACT-ийн нэр — шинэ нэр нь түүний дээд хязгаарыг дардаг. */
    expect(chromeAttrs(model({ logoScale: 38 })).style).toEqual({ "--lgh": "38px" });
  });

  it("өндөр тохируулаагүй бол хувьсагч өгөхгүй", () => {
    expect(chromeAttrs(model({ logoScale: 0 })).style).toBeUndefined();
  });
});
