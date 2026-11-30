import { describe, it, expect } from "vitest";
import { parseRich } from "./rich-text";
import { parseChartData, chartMarkup } from "./chart-block";
import { markupToDoc, docToMarkup } from "./rich-markup";

describe("[[chart:…]] тэмдэглэгээ", () => {
  it("баганан график болно", () => {
    const b = parseRich("[[chart:bar|Намуудын суудал|МАН=68, АН=42, ХҮН=8]]")[0];
    expect(b.kind).toBe("chart");
    if (b.kind !== "chart") return;
    expect(b.chart).toBe("bar");
    expect(b.title).toBe("Намуудын суудал");
    expect(b.data).toEqual([
      { label: "МАН", value: 68 },
      { label: "АН", value: 42 },
      { label: "ХҮН", value: 8 },
    ]);
  });

  it("шугаман график болно", () => {
    const b = parseRich("[[chart:line|Ирц|1-р сар=88, 2-р сар=99]]")[0];
    expect(b.kind === "chart" && b.chart).toBe("line");
  });

  it("гарчиггүй байж болно", () => {
    const b = parseRich("[[chart:bar||А=1, Б=2]]")[0];
    expect(b.kind === "chart" && b.title).toBeNull();
  });

  it("танихгүй төрөл блок үүсгэхгүй", () => {
    expect(parseRich("[[chart:pie|Гарчиг|А=1]]")).toHaveLength(0);
  });

  it("өгөгдөлгүй бол блок үүсгэхгүй — хоосон тэнхлэг гаргахаас дээр", () => {
    expect(parseRich("[[chart:bar|Гарчиг|]]")).toHaveLength(0);
  });

  it("тоо биш утга хаягдана", () => {
    const b = parseRich("[[chart:bar|Т|А=1, Б=тийм, В=3]]")[0];
    expect(b.kind === "chart" && b.data.map((d) => d.label)).toEqual(["А", "В"]);
  });
});

describe("parseChartData", () => {
  it("таслал, цэг таслалаар тусгаарлана", () => {
    expect(parseChartData("А=1; Б=2, В=3")).toHaveLength(3);
  });

  it("бутархай тоо ажиллана", () => {
    expect(parseChartData("А=1.5")[0].value).toBe(1.5);
  });

  it("сөрөг тоог тэг болгоно — багана доошоо ургадаггүй", () => {
    expect(parseChartData("А=-5")[0].value).toBe(0);
  });

  it("хувийн тэмдэг, зай тоонд саад болохгүй", () => {
    expect(parseChartData("А = 42 %")[0].value).toBe(42);
  });

  it("хоосон нэр хаягдана", () => {
    expect(parseChartData("=5, Б=2")).toHaveLength(1);
  });

  it("хэт олон цэгийг таслана", () => {
    const many = Array.from({ length: 60 }, (_, i) => `М${i}=${i}`).join(",");
    expect(parseChartData(many).length).toBeLessThanOrEqual(40);
  });
});

describe("chartMarkup", () => {
  it("буцаан тэмдэглэгээ болгоно", () => {
    expect(
      chartMarkup("bar", "Суудал", [
        { label: "МАН", value: 68 },
        { label: "АН", value: 42 },
      ]),
    ).toBe("[[chart:bar|Суудал|МАН=68, АН=42]]");
  });

  it("гарчиггүй ч зөв хэлбэртэй", () => {
    expect(chartMarkup("line", "", [{ label: "А", value: 1 }])).toBe("[[chart:line||А=1]]");
  });
});

describe("редактор ↔ тэмдэглэгээ", () => {
  const src = "[[chart:bar|Намуудын суудал|МАН=68, АН=42]]";

  it("newsChart зангилаа болно", () => {
    const doc = markupToDoc(src);
    expect(doc.content[0].type).toBe("newsChart");
  });

  it("эргүүлэхэд тэмдэглэгээ нь хэвээр", () => {
    expect(docToMarkup(markupToDoc(src))).toBe(src);
  });

  it("өгөгдөлгүй зангилаа хадгалагдахгүй", () => {
    expect(
      docToMarkup({ content: [{ type: "newsChart", attrs: { kind: "bar", data: "" } }] }),
    ).toBe("");
  });
});
