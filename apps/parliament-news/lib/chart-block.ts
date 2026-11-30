import type { Datum } from "./chart";

/**
 * НИЙТЛЭЛ ДОТОРХ ГРАФИК — `[[chart:bar|Гарчиг|МАН=68, АН=42]]`.
 *
 * ЯАГААД ИНГЭЖ ЭНГИЙН ВЭ: сэтгүүлч мэдээ бичиж байгаад тоо харуулах
 * хэрэгтэй болдог. Хэрэв тэр мөчид «өгөгдлийн багц үүсгэ, талбар
 * тодорхойл, хадгал, дараа нь нийтлэлд холбо» гэсэн зам байвал
 * практикт хэн ч хийхгүй — Excel дээр зураад зураг болгон тавина.
 * Тэр зураг нь хайлтад олдохгүй, бараан горимд цагаан хэвээр, утсан
 * дээр уншигдахгүй.
 *
 * Нэг мөр бичихэд график гарч ирэх ёстой. Өгөгдөл нь нийтлэлийн эхэд
 * үлдэх тул засварлахад ч хялбар.
 *
 * ТӨРЛҮҮД: `bar` (аль нь их вэ), `line` (юу өөрчлөгдөж байна вэ).
 * Бялуун график ЗОРИУД БАЙХГҮЙ: хүн өнцгийг харьцуулж чаддаггүй тул
 * сэтгүүл зүйд багана нь бараг үргэлж дээр.
 */

export type ChartKind = "bar" | "line";

export const CHART_KINDS: ChartKind[] = ["bar", "line"];

export function isChartKind(v: string): v is ChartKind {
  return (CHART_KINDS as string[]).includes(v);
}

/** Нэг графикт хэдэн цэг. Үүнээс олон бол шошго нь уншигдахаа болино. */
const MAX_POINTS = 40;

/**
 * «МАН=68, АН=42» → цэгүүд.
 *
 * Тоонд зай, хувийн тэмдэг, таслал орж болно: сэтгүүлч эх сурвалжаасаа
 * хуулж буулгахад «42 %» гэж ирдэг. Тоо биш утга нь МӨРИЙГ хаяна,
 * бүтэн графикийг биш — нэг алдаатай нүд бүхэл графикийг устгах ёсгүй.
 */
export function parseChartData(raw: string): Datum[] {
  const out: Datum[] = [];

  for (const part of raw.split(/[,;]/)) {
    const at = part.indexOf("=");
    if (at < 0) continue;

    const label = part.slice(0, at).trim();
    if (!label) continue;

    const num = Number(part.slice(at + 1).replace(/[\s%]/g, "").replace(/,/g, "."));
    if (!Number.isFinite(num)) continue;

    out.push({ label, value: Math.max(num, 0) });
    if (out.length >= MAX_POINTS) break;
  }

  return out;
}

/** Цэгүүдийг буцаан тэмдэглэгээ болгоно — редактор хадгалахад. */
export function chartMarkup(kind: ChartKind, title: string, data: Datum[]): string {
  const body = data.map((d) => `${d.label}=${d.value}`).join(", ");
  return `[[chart:${kind}|${title.trim()}|${body}]]`;
}
