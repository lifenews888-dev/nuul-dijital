import { describe, expect, it } from "vitest";

import { embedOf, facebookSrc, youtubeSrc } from "./social-embed";

describe("facebookSrc", () => {
  it("хуудасны хаягийг плагины хаяг болгоно", () => {
    const src = facebookSrc("https://www.facebook.com/parliamentnews.mn", 340);
    expect(src).toContain("https://www.facebook.com/plugins/page.php");
    expect(src).toContain("tabs=timeline");
    expect(src).toContain("width=340");
    expect(src).toContain(
      `href=${encodeURIComponent("https://www.facebook.com/parliamentnews.mn")}`,
    );
  });

  it("m. ба web. дэд домэйныг www рүү жигдэлнэ", () => {
    for (const host of ["m.facebook.com", "web.facebook.com", "facebook.com"]) {
      expect(facebookSrc(`https://${host}/parliamentnews.mn`, 340)).toContain(
        encodeURIComponent("https://www.facebook.com/parliamentnews.mn"),
      );
    }
  });

  it("нүцгэн хэрэглэгчийн нэрийг ч хүлээн авна", () => {
    expect(facebookSrc("parliamentnews.mn", 340)).toContain(
      encodeURIComponent("https://www.facebook.com/parliamentnews.mn"),
    );
  });

  it("хаягийн сүүл дэх зураас, асуултыг цэвэрлэнэ", () => {
    expect(facebookSrc("https://www.facebook.com/parliamentnews.mn/?ref=xyz", 340)).toContain(
      encodeURIComponent("https://www.facebook.com/parliamentnews.mn"),
    );
  });

  /*
   * ЭНЭ нь аюулгүйн гол шалгалт. `src` нь iframe-д шууд ордог тул
   * facebook.com-оос ӨӨР хаяг тэнд хэзээ ч орох ёсгүй. Эс бөгөөс
   * тохиргооны талбарт эрхтэй хүн дурын сайтыг манай нүүрэнд
   * суулгаж, уншигчийн өмнө манай нэрээр ярина.
   */
  it("танихгүй домэйныг ТАТГАЛЗАНА", () => {
    expect(facebookSrc("https://evil.example.com/page", 340)).toBeNull();
    expect(facebookSrc("https://facebook.com.evil.example.com/x", 340)).toBeNull();
    expect(facebookSrc("javascript:alert(1)", 340)).toBeNull();
    expect(facebookSrc("//evil.example.com", 340)).toBeNull();
  });

  it("хоосон хаягийг татгалзана", () => {
    expect(facebookSrc("", 340)).toBeNull();
    expect(facebookSrc("   ", 340)).toBeNull();
  });

  /** Meta-гийн хатуу хязгаар: 180-500px. Гадуур утгыг багтаана. */
  it("өргөнийг Meta-гийн хязгаарт багтаана", () => {
    expect(facebookSrc("parliamentnews.mn", 40)).toContain("width=180");
    expect(facebookSrc("parliamentnews.mn", 900)).toContain("width=500");
  });
});

describe("youtubeSrc", () => {
  it("видеоны хаягаас ID гаргана", () => {
    const want = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";
    expect(youtubeSrc("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(want);
    expect(youtubeSrc("https://youtu.be/dQw4w9WgXcQ")).toBe(want);
    expect(youtubeSrc("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe(want);
  });

  it("плейлистийг цувралаар тоглуулна", () => {
    expect(youtubeSrc("https://www.youtube.com/playlist?list=PLabcdefghijkl")).toBe(
      "https://www.youtube-nocookie.com/embed/videoseries?list=PLabcdefghijkl",
    );
  });

  /*
   * Сувгийн «сүүлийн видео»-г `UU` плейлистээр татах заль нь YouTube-ийн
   * талд ҮХСЭН (Error 153). Хүлээн авбал редакц хоосон тоглуулагч
   * суулгачихаад яагаад ажиллахгүйг нь ойлгохгүй.
   */
  it("сувгийн хаягийг татгалзана — автомат урсгал байхгүй", () => {
    expect(youtubeSrc("https://www.youtube.com/@parliamentnews")).toBeNull();
    expect(youtubeSrc("https://www.youtube.com/channel/UCBR8-60-B28hp2BmDPdntcQ")).toBeNull();
  });

  it("танихгүй домэйныг татгалзана", () => {
    expect(youtubeSrc("https://evil.example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(youtubeSrc("")).toBeNull();
  });
});

describe("embedOf", () => {
  it("унтраалттай үед юу ч буцаахгүй", () => {
    expect(embedOf({ kind: "off", url: "parliamentnews.mn" }, 340)).toBeNull();
  });

  it("хаяг буруу бол юу ч буцаахгүй", () => {
    expect(embedOf({ kind: "facebook", url: "https://evil.example.com" }, 340)).toBeNull();
  });

  it("Facebook-ийн өндөр нь урсгал харуулахад хангалттай", () => {
    const e = embedOf({ kind: "facebook", url: "parliamentnews.mn" }, 340);
    expect(e).not.toBeNull();
    expect(e!.height).toBeGreaterThanOrEqual(500);
  });

  it("YouTube нь 16:9 харьцаатай", () => {
    const e = embedOf({ kind: "youtube", url: "https://youtu.be/dQw4w9WgXcQ" }, 320);
    expect(e).not.toBeNull();
    expect(e!.height).toBe(180);
  });
});
