import { describe, it, expect } from "vitest";
import { breadcrumbJsonLd } from "./breadcrumb";

/**
 * Хайлтын илэрцэд домэйн нэрийн оронд зам харагдана. Улс төрийн мэдээ
 * хайлтаар орж ирдэг тул энэ нь жижиг зүйл биш.
 *
 * `JSON.stringify`-ийг БҮТНЭЭР нь хэрэглэхгүй: тэр нь `</script>`-ийг
 * зугтаадаггүй тул гарчигт тэр тэмдэгт орвол хуудас эвдэрнэ.
 */
const SITE = "https://parlamentnews.mn";

describe("breadcrumbJsonLd", () => {
  it("алхам бүрийг дарааллаар нь дугаарлана", () => {
    const out = breadcrumbJsonLd(
      [
        { name: "Нүүр", path: "/" },
        { name: "Хуулийн мэдээ", path: "/c/khuuliin-medee" },
      ],
      SITE,
    );
    const parsed = JSON.parse(out);
    expect(parsed["@type"]).toBe("BreadcrumbList");
    expect(parsed.itemListElement).toHaveLength(2);
    expect(parsed.itemListElement[0].position).toBe(1);
    expect(parsed.itemListElement[1].position).toBe(2);
  });

  it("бүтэн хаяг болгоно", () => {
    const parsed = JSON.parse(breadcrumbJsonLd([{ name: "Нүүр", path: "/" }], SITE));
    expect(parsed.itemListElement[0].item).toBe("https://parlamentnews.mn/");
  });

  it("хоосон алхмыг алгасна", () => {
    const parsed = JSON.parse(
      breadcrumbJsonLd(
        [
          { name: "Нүүр", path: "/" },
          { name: "  ", path: "/x" },
        ],
        SITE,
      ),
    );
    expect(parsed.itemListElement).toHaveLength(1);
  });

  it("</script> нь хуудсыг эвдэхгүй", () => {
    const out = breadcrumbJsonLd([{ name: 'X</script><img onerror="x">', path: "/" }], SITE);
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).itemListElement[0].name).toContain("</script>");
  });

  it("хашилт, мөр таслалт нь зөв зугтана", () => {
    const out = breadcrumbJsonLd([{ name: 'Тэр "хэлэв"\nдараа', path: "/" }], SITE);
    expect(() => JSON.parse(out)).not.toThrow();
    expect(JSON.parse(out).itemListElement[0].name).toBe('Тэр "хэлэв"\nдараа');
  });
});
