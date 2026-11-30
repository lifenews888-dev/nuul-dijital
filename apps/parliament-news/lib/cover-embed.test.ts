import { describe, it, expect } from "vitest";
import {
  coverImageDataUri,
  optimizerUrl,
  MAX_EMBED_BYTES,
  REQUEST_WIDTH,
  NEXT_DEVICE_SIZES,
  type FetchLike,
} from "./cover-embed";

/**
 * Хавтасны зураг SVG дотор ШИГТГЭГДЭХ ёстой.
 *
 * 2026-11-30, үйлдвэрлэл дээр: номын хавтас дээр зураг огт гарахгүй
 * байв. `coverSvg` нь `<image href="https://…">` гэж гадаад хаяг бичдэг
 * ба тэр SVG нь `<img src>` дотор үйлчилдэг — хөтөч ийм үед гадаад
 * нөөц ачаалахыг хориглодог. Хаана ч алдаа гарахгүй, зүгээр л хоосон.
 */

const BLOB = "https://x.public.blob.vercel-storage.com/a.jpg";

function fakeFetch(
  routes: Record<string, { status?: number; type?: string; size?: number }>,
): FetchLike {
  return async (url) => {
    const hit = Object.entries(routes).find(([key]) => url.includes(key));
    const conf = hit?.[1];
    if (!conf) throw new Error("хүрэхгүй хаяг");
    const size = conf.size ?? 10;
    return {
      ok: (conf.status ?? 200) < 400,
      status: conf.status ?? 200,
      headers: { get: (n: string) => (n === "content-type" ? (conf.type ?? "image/webp") : null) },
      arrayBuffer: async () => new ArrayBuffer(size),
    };
  };
}

describe("optimizerUrl", () => {
  it("Next-ийн оновчлогчийн хаяг угсарна", () => {
    const u = optimizerUrl("https://site.mn", BLOB);
    expect(u).toContain("https://site.mn/_next/image?");
    expect(u).toContain(encodeURIComponent(BLOB));
    expect(u).toMatch(/w=\d+/);
  });

  /*
   * Next нь `w`-г зөвшөөрөгдсөн өргөнүүдтэй тулгаж, таарахгүй бол 400
   * буцаана. Код нь тэр үед эх файл руу чимээгүй унадаг тул хавтас
   * 22 дахин том болно — алдаа хаана ч гарахгүй. 2026-11-30-нд яг
   * ингэж болсон (960 гэж бичигдсэн байв).
   */
  it("гуйх өргөн нь Next зөвшөөрдөг утга байна", () => {
    expect(NEXT_DEVICE_SIZES).toContain(REQUEST_WIDTH);
  });

  it("garal дээрх нэмэлт ташуу зураасыг давхарлахгүй", () => {
    expect(optimizerUrl("https://site.mn/", BLOB)).toContain("https://site.mn/_next/image?");
  });
});

describe("coverImageDataUri", () => {
  it("оновчлогчоос жижиг хувилбар авч data: болгоно", async () => {
    const uri = await coverImageDataUri(
      BLOB,
      "https://site.mn",
      fakeFetch({ "_next/image": { type: "image/webp", size: 1000 } }),
    );
    expect(uri).toMatch(/^data:image\/webp;base64,/);
  });

  it("оновчлогч унавал ЭХ файлыг авна", async () => {
    const uri = await coverImageDataUri(
      BLOB,
      "https://site.mn",
      fakeFetch({
        "_next/image": { status: 500 },
        "blob.vercel-storage.com/a.jpg": { type: "image/jpeg", size: 2000 },
      }),
    );
    expect(uri).toMatch(/^data:image\/jpeg;base64,/);
  });

  it("garal мэдэгдэхгүй бол шууд эх файл руу", async () => {
    const uri = await coverImageDataUri(
      BLOB,
      null,
      fakeFetch({ "blob.vercel-storage.com": { type: "image/jpeg", size: 500 } }),
    );
    expect(uri).toMatch(/^data:image\/jpeg;base64,/);
  });

  /*
   * Хэдэн мегабайт base64-г хуудас бүрт суулгахаас хээтэй хавтас дээр.
   * Хязгаарыг давсан зураг нь ЧИМЭЭГҮЙ орхигдоно — хавтас өөрөө гарна.
   */
  it("хэт том зургийг шигтгэхгүй", async () => {
    const uri = await coverImageDataUri(
      BLOB,
      "https://site.mn",
      fakeFetch({
        "_next/image": { type: "image/webp", size: MAX_EMBED_BYTES + 1 },
        "blob.vercel-storage.com/a.jpg": { type: "image/jpeg", size: MAX_EMBED_BYTES + 1 },
      }),
    );
    expect(uri).toBeNull();
  });

  it("зураг биш хариултыг авахгүй", async () => {
    const uri = await coverImageDataUri(
      BLOB,
      "https://site.mn",
      fakeFetch({
        "_next/image": { type: "text/html", size: 100 },
        "blob.vercel-storage.com/a.jpg": { type: "text/html", size: 100 },
      }),
    );
    expect(uri).toBeNull();
  });

  it("хоосон хариултыг авахгүй", async () => {
    const uri = await coverImageDataUri(
      BLOB,
      null,
      fakeFetch({ "blob.vercel-storage.com": { type: "image/jpeg", size: 0 } }),
    );
    expect(uri).toBeNull();
  });

  it("сүлжээ унавал null — хавтас зураггүй ч гарна", async () => {
    const uri = await coverImageDataUri(BLOB, "https://site.mn", async () => {
      throw new Error("сүлжээ алга");
    });
    expect(uri).toBeNull();
  });

  /** Зөвшөөрөөгүй хост нь сүлжээнд ч хүрэхгүй. */
  it("гадны хостыг огт татахгүй", async () => {
    let called = false;
    const uri = await coverImageDataUri("https://evil.example/a.jpg", "https://site.mn", async () => {
      called = true;
      throw new Error("хүрэх ёсгүй");
    });
    expect(uri).toBeNull();
    expect(called).toBe(false);
  });

  it("хаяггүй бол null", async () => {
    expect(await coverImageDataUri(null, "https://site.mn")).toBeNull();
    expect(await coverImageDataUri("", "https://site.mn")).toBeNull();
  });
});
