import { describe, it, expect } from "vitest";
import { parseRich } from "./rich-text";
import { chaptersOf } from "./scenes";
import { markupToDoc, docToMarkup } from "./rich-markup";

describe("[[scene:…]] тэмдэглэгээ", () => {
  it("дэвсгэр зургийн блок болно", () => {
    const b = parseRich("[[scene:https://cspfpsjh0olltksg.public.blob.vercel-storage.com/a.jpg]]")[0];
    expect(b.kind).toBe("scene");
    expect(b.kind === "scene" && b.url).toContain("a.jpg");
  });

  it("тайлбартай байж болно", () => {
    const b = parseRich(
      "[[scene:https://cspfpsjh0olltksg.public.blob.vercel-storage.com/a.jpg|Чуулганы танхим]]",
    )[0];
    expect(b.kind === "scene" && b.caption).toBe("Чуулганы танхим");
  });

  it("зөвшөөрөгдөөгүй хост блок үүсгэхгүй", () => {
    expect(parseRich("[[scene:https://evil.mn/a.jpg]]")).toHaveLength(0);
  });

  it("зураг ба дэвсгэр хоёр ӨӨР блок", () => {
    const blocks = parseRich(
      "[[img:https://cspfpsjh0olltksg.public.blob.vercel-storage.com/a.jpg]]\n\n" +
        "[[scene:https://cspfpsjh0olltksg.public.blob.vercel-storage.com/b.jpg]]",
    );
    expect(blocks.map((b) => b.kind)).toEqual(["img", "scene"]);
  });
});

/* ───────────────────────────── бүлэглэх ───────────────────────────── */

const P = (t: string) => ({ kind: "p" as const, spans: [{ text: t }] });
const S = (n: string) => ({ kind: "scene" as const, url: `https://x.mn/${n}.jpg`, caption: null });

describe("chaptersOf", () => {
  it("дэвсгэр бүр шинэ бүлэг эхлүүлнэ", () => {
    const ch = chaptersOf([S("a"), P("нэг"), S("b"), P("хоёр")]);
    expect(ch).toHaveLength(2);
    expect(ch[0].url).toContain("a.jpg");
    expect(ch[0].blocks).toHaveLength(1);
    expect(ch[1].url).toContain("b.jpg");
  });

  it("дэвсгэрээс өмнөх текст нь зурaггүй бүлэг", () => {
    const ch = chaptersOf([P("удиртгал"), S("a"), P("нэг")]);
    expect(ch).toHaveLength(2);
    expect(ch[0].url).toBeNull();
    expect(ch[0].blocks).toHaveLength(1);
  });

  it("дэвсгэргүй мэдээ нэг бүлэг", () => {
    const ch = chaptersOf([P("нэг"), P("хоёр")]);
    expect(ch).toHaveLength(1);
    expect(ch[0].url).toBeNull();
    expect(ch[0].blocks).toHaveLength(2);
  });

  it("текстгүй дэвсгэр ч бүлэг хэвээр — бүтэн дэлгэцийн зураг", () => {
    const ch = chaptersOf([S("a")]);
    expect(ch).toHaveLength(1);
    expect(ch[0].blocks).toEqual([]);
  });

  it("хоосон эхлэл бүлэг үүсгэхгүй", () => {
    expect(chaptersOf([])).toEqual([]);
  });

  it("тайлбар бүлэгт дамжина", () => {
    const ch = chaptersOf([{ kind: "scene", url: "https://x.mn/a.jpg", caption: "Гэрэл зураг" }]);
    expect(ch[0].caption).toBe("Гэрэл зураг");
  });
});

/* ──────────────────────── редактор ↔ тэмдэглэгээ ───────────────────── */

const URL_A = "https://cspfpsjh0olltksg.public.blob.vercel-storage.com/a.jpg";

describe("дэвсгэр зураг редактороор", () => {
  it("тэмдэглэгээ нь newsScene зангилаа болно", () => {
    const doc = markupToDoc(`[[scene:${URL_A}|Танхим]]`);
    expect(doc.content[0].type).toBe("newsScene");
    expect(doc.content[0].attrs).toEqual({ url: URL_A, caption: "Танхим" });
  });

  it("зангилаа нь тэмдэглэгээ болж эргэнэ", () => {
    const src = `[[scene:${URL_A}|Танхим]]`;
    expect(docToMarkup(markupToDoc(src))).toBe(src);
  });

  it("тайлбаргүй дэвсгэр ч эргэнэ", () => {
    const src = `[[scene:${URL_A}]]`;
    expect(docToMarkup(markupToDoc(src))).toBe(src);
  });

  it("хаяггүй зангилаа хадгалагдахгүй", () => {
    expect(docToMarkup({ content: [{ type: "newsScene", attrs: { url: "" } }] })).toBe("");
  });
});
