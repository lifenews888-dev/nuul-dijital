import { absoluteUrl } from "./seo";

/**
 * ЧИГЛҮҮЛЭГЧИЙН JSON-LD (`BreadcrumbList`).
 *
 * Google нь хайлтын илэрцэд домэйн нэрийн оронд энэ замыг харуулдаг:
 * «parlamentnews.mn › Хуулийн мэдээ» нь нүцгэн хаягнаас илүү ойлгомжтой
 * бөгөөд дарагдах магадлал өндөр. Улс төрийн мэдээ хайлтаар орж ирдэг
 * тул энэ нь жижиг зүйл биш.
 *
 * `newsArticleJsonLd`-ийн журам: гараар мөр угсарна, `JSON.stringify`
 * биш — тэр нь `</script>`-ийг зугтаадаггүй тул хуудсанд оруулахад
 * тэмдэглэгээ эвдэрч болно.
 */
export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(crumbs: Crumb[], siteUrl: string): string {
  const items = crumbs
    .filter((c) => c.name.trim() && c.path.trim())
    .map(
      (c, i) =>
        `{"@type":"ListItem","position":${i + 1},` +
        `"name":"${jsonEscape(c.name)}",` +
        `"item":"${jsonEscape(absoluteUrl(c.path, siteUrl))}"}`,
    );

  return (
    `{"@context":"https://schema.org","@type":"BreadcrumbList",` +
    `"itemListElement":[${items.join(",")}]}`
  );
}

/**
 * JSON-ийн мөрөнд аюулгүй болгоно.
 *
 * `<` нь `\\u003C` болно: хөтөч `<script>` доторх `</script>`-ийг
 * агуулгын төгсгөл гэж үздэг тул гарчигт тэр тэмдэгт орвол хуудас
 * эвдэрнэ. `xmlEscape` нь ӨӨР зорилготой (XML текст) тул энд
 * хангалтгүй — JSON-ийн хашилт, ташуу зураасыг ч зохицуулах ёстой.
 */
function jsonEscape(value: string): string {
  return JSON.stringify(value).slice(1, -1).replace(/</g, "\\u003C");
}
