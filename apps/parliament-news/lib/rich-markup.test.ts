import { describe, it, expect } from "vitest";
import { markupToDoc, docToMarkup } from "./rich-markup";

/**
 * Тэмдэглэгээ ↔ редакторын баримт.
 *
 * WYSIWYG редактор нь ProseMirror-ийн баримт дээр ажиллана, өгөгдлийн
 * санд харин ОДООГИЙН тэмдэглэгээ л хадгалагдана. Шалтгаан: нийтийн
 * талын дүрслэгч (`components/article/rich-body.tsx`) нь HTML огт
 * үүсгэдэггүй бөгөөд энэ нь XSS-ийг боломжгүй болгодог. Тэр давуу
 * талыг редактор солихын тулд алдах ёсгүй.
 *
 * Иймд ЭНД барих ёстой зүйл нь нэг л зүйл: нээгээд → засаад → хадгалахад
 * сэтгүүлчийн бичсэн зүйл ЁСТОЙ ХЭВЭЭРЭЭ үлдэх. Эргэх замдаа алдагддаг
 * тэмдэглэгээ нь хүнд «редактор миний ажлыг идлээ» гэж харагдана.
 */

/** Нээгээд шууд хадгалахад эх бичвэр өөрчлөгдөх ёсгүй. */
const round = (markup: string) => docToMarkup(markupToDoc(markup));

describe("markupToDoc", () => {
  it("хоосон биетээс нэг хоосон догол мөр гаргана", () => {
    const doc = markupToDoc("");
    expect(doc.type).toBe("doc");
    expect(doc.content).toHaveLength(1);
    expect(doc.content[0].type).toBe("paragraph");
  });

  it("## нь 3-р түвшний гарчиг", () => {
    const doc = markupToDoc("## Төсвийн хэлэлцүүлэг");
    expect(doc.content[0]).toMatchObject({ type: "heading", attrs: { level: 3 } });
  });

  it("> нь ишлэл, >> нь онцлох ишлэл — хоёр нь ӨӨР зангилаа", () => {
    expect(markupToDoc("> энгийн").content[0].type).toBe("blockquote");
    expect(markupToDoc(">> онцлох").content[0].type).toBe("pullQuote");
  });

  it("- мөрүүд нь нэг жагсаалт", () => {
    const list = markupToDoc("- нэг\n- хоёр\n- гурав").content[0];
    expect(list.type).toBe("bulletList");
    expect(list.content).toHaveLength(3);
  });

  it("[[img:…|тайлбар]] нь зургийн зангилаа тайлбартайгаа", () => {
    const doc = markupToDoc("[[img:https://x.public.blob.vercel-storage.com/a.webp|Чуулган]]");
    expect(doc.content[0]).toMatchObject({
      type: "newsImage",
      attrs: { caption: "Чуулган" },
    });
  });

  it("[[embed:…]] нь шигтгээний зангилаа", () => {
    const doc = markupToDoc("[[embed:https://www.youtube.com/watch?v=abc]]");
    expect(doc.content[0]).toMatchObject({
      type: "newsEmbed",
      attrs: { url: "https://www.youtube.com/watch?v=abc" },
    });
  });

  it("онцлолууд нь тэмдэг болно", () => {
    const p = markupToDoc("Энэ **тод** ба *налуу* ба ***хоёулаа***").content[0];
    const marks = (p.content ?? []).map((n) => (n.marks ?? []).map((m) => m.type).sort().join("+"));
    expect(marks).toContain("bold");
    expect(marks).toContain("italic");
    expect(marks).toContain("bold+italic");
  });

  it("холбоос нь link тэмдэг, хаягтайгаа", () => {
    const p = markupToDoc("[УИХ](https://parliament.mn)").content[0];
    const link = (p.content ?? [])[0].marks?.find((m) => m.type === "link");
    expect(link?.attrs?.href).toBe("https://parliament.mn");
  });

  it("догол мөрийн доторх мөр таслалт нь hardBreak", () => {
    const p = markupToDoc("эхний мөр\nхоёр дахь мөр").content[0];
    expect((p.content ?? []).some((n) => n.type === "hardBreak")).toBe(true);
  });
});

describe("docToMarkup — эргэх зам", () => {
  it.each([
    ["энгийн догол мөр", "Энгийн догол мөр."],
    ["гарчиг", "## Төсвийн хэлэлцүүлэг"],
    ["ишлэл", "> Энэ бол тэнцвэртэй төсөв."],
    ["онцлох ишлэл", ">> Хамгийн чухал нь энэ."],
    ["жагсаалт", "- нэг\n- хоёр"],
    ["тод", "Энэ **тод** үг."],
    ["налуу", "Энэ *налуу* үг."],
    ["тод налуу", "Энэ ***хоёулаа*** үг."],
    ["холбоос", "Эх сурвалж [УИХ](https://parliament.mn) дээр."],
    ["тод холбоос", "[**УИХ**](https://parliament.mn)"],
    ["шигтгээ", "[[embed:https://www.youtube.com/watch?v=abc]]"],
    ["мөр таслалт", "эхний мөр\nхоёр дахь мөр"],
    [
      "хоёр догол мөр",
      "Эхний догол мөр.\n\nХоёр дахь догол мөр.",
    ],
    [
      "холимог",
      "## Гарчиг\n\nДогол мөр **тод**-той.\n\n> Ишлэл\n\n- нэг\n- хоёр",
    ],
  ])("%s нь эргэхдээ өөрчлөгдөхгүй", (_name, markup) => {
    expect(round(markup)).toBe(markup);
  });

  it("зургийн блок эргэхдээ тайлбараа хадгална", () => {
    const m = "[[img:https://x.public.blob.vercel-storage.com/a.webp|Чуулган]]";
    expect(round(m)).toBe(m);
  });

  it("тайлбаргүй зураг нь хоосон тайлбарын зураас нэмэхгүй", () => {
    const m = "[[img:https://x.public.blob.vercel-storage.com/a.webp]]";
    expect(round(m)).toBe(m);
  });

  it("хоосон баримт нь хоосон мөр буцаана", () => {
    expect(docToMarkup({ type: "doc", content: [{ type: "paragraph" }] })).toBe("");
  });

  it("танихгүй зангилааг чимээгүй УСТГАХГҮЙ, текстийг нь үлдээнэ", () => {
    const doc = {
      type: "doc",
      content: [{ type: "codeBlock", content: [{ type: "text", text: "хэвээр" }] }],
    };
    expect(docToMarkup(doc)).toBe("хэвээр");
  });

  it("догол мөр хоорондын илүү хоосон мөрийг цэгцэлнэ", () => {
    expect(round("Нэг.\n\n\n\nХоёр.")).toBe("Нэг.\n\nХоёр.");
  });
});
