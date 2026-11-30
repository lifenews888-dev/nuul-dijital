import { safeImageSrc } from "./images";
import { parseChartData, isChartKind, type ChartKind } from "./chart-block";
import type { Datum } from "./chart";

/**
 * Хадгалсан мэдээний биетийг БҮТЭЦЛЭГДСЭН блок болгоно.
 *
 * Artifact-ийн `richBody()` ба `inl()`-ийн дүрэм, ГЭХДЭЭ HTML БИШ.
 * Artifact нь мөр үүсгээд `innerHTML`-д тавьдаг; бид React элемент болгох
 * блокуудыг буцаана. Ялгаа нь аюулгүй байдлын суурь: HTML огт үүсгэхгүй
 * тул `<script>`, `onerror=`, `javascript:` зэрэг нь ажиллах ЗАМГҮЙ —
 * sanitize хийх эсэх нь санал биш, боломжгүй зүйл болно.
 *
 * Тэмдэглэгээ (бүгд artifact-ынх, `>>` нь нэмэлт):
 *   `## Гарчиг`            → h3
 *   `> ишлэл`              → quote
 *   `>> онцлох ишлэл`      → pull   (НЭМЭЛТ: онцлох санааг томоор)
 *   `- мөр`                → list
 *   `[[img:URL|тайлбар]]`  → img
 *   `[[scene:URL|тайлбар]]` → scene (НЭМЭЛТ: бүтэн дэлгэцийн дэвсгэр)
 *   `[[embed:URL]]`        → embed  (НЭМЭЛТ: сошиал шигтгээ)
 *   `[[chart:bar|Гарчиг|А=1, Б=2]]` → chart (НЭМЭЛТ: инфографик)
 *   `**тод**  *налуу*  ***хоёулаа***  [текст](https://…)`
 *   Холбоосын ДОТОР онцлол байж болно: `[**УИХ**](https://…)`
 */

export type Span = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
};

export type Block =
  | { kind: "p" | "h3" | "quote" | "pull"; spans: Span[] }
  | { kind: "img"; url: string; caption: string | null }
  | { kind: "scene"; url: string; caption: string | null }
  | { kind: "chart"; chart: ChartKind; title: string | null; data: Datum[] }
  | { kind: "embed"; url: string }
  | { kind: "list"; items: Span[][] };

/**
 * Холбоос нь ЗӨВХӨН https. Artifact ч ялгаагүй: `http://` нь завсрын
 * халдлагад нээлттэй, `javascript:` нь гүйцэтгэгдэх код. Тохирохгүй бол
 * мөр нь бүтнээрээ ТЕКСТ болж үлдэнэ — уншигч юу бичсэнийг харна.
 */
/**
 * ОНЦЛОЛ: `***хоёулаа***`, `**тод**`, `*налуу*`.
 *
 * Гурвалсан нь ЭХЭНД байх ёстой: `**` нь `***`-ийн эхний хоёрыг идэх тул
 * дараалал буруу бол `***үг***` нь «тод `*үг`» болж задарна.
 */
const EMPHASIS = /\*\*\*([^*\n]+)\*\*\*|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;

const INLINE =
  /\[([^\]]{1,120})\]\((https:\/\/[^\s)"'<>]+)\)|\*\*\*([^*\n]+)\*\*\*|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;

/**
 * Зөвхөн онцлол — холбоосгүй. Холбоосын ДОТОР дуудагдана.
 *
 * Яагаад тусад нь: WYSIWYG редактор нь тодруулсан үгэнд холбоос тавихыг
 * саадгүй зөвшөөрдөг ба `[**УИХ**](https://…)` гэж хадгална. Үүнийг
 * задлахгүй бол хадгалаад дахин нээхэд сэтгүүлч өөрийн бичсэн текстийн
 * дунд од харна.
 */
function parseEmphasis(text: string): Span[] {
  const out: Span[] = [];
  let at = 0;

  for (const m of text.matchAll(EMPHASIS)) {
    const start = m.index ?? 0;
    if (start > at) out.push({ text: text.slice(at, start) });

    if (m[1]) out.push({ text: m[1], bold: true, italic: true });
    else if (m[2]) out.push({ text: m[2], bold: true });
    else if (m[3]) out.push({ text: m[3], italic: true });

    at = start + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });

  return out.length > 0 ? out : [{ text }];
}

const IMG = /^\[\[img:(\S+?)(?:\|([^\]]*))?\]\]$/;
/**
 * ДЭВСГЭР ЗУРАГ — онцгой нийтлэлийн бүлгийг эхлүүлнэ.
 *
 * `img`-аас ялгаатай нь багананд БИШ, бүтэн дэлгэцээр гарч дараагийн
 * догол мөрүүд нь түүн дээр уншигдана (`lib/scenes.ts` бүлэглэнэ).
 * Энгийн нийтлэлд ердийн зураг шиг харагдана — тэмдэглэгээ нь нэг,
 * дүрслэл нь хуудаснаасаа хамаарна.
 */
const SCENE = /^\[\[scene:(\S+?)(?:\|([^\]]*))?\]\]$/;
const EMBED = /^\[\[embed:(\S+?)\]\]$/;
/**
 * ГРАФИК: төрөл | гарчиг | өгөгдөл. Гарчиг хоосон байж болно.
 *
 * Өгөгдлийн хэсэгт `]]`-аас бусад юу ч байж болно — `lib/chart-block.ts`
 * түүнийг цэвэрлэнэ. Энд хатуу шалгавал нэг алдаатай нүд бүхэл мөрийг
 * текст болгон үлдээх байв.
 */
const CHART = /^\[\[chart:([a-z]+)\|([^|\]]*)\|([^\]]*)\]\]$/;

/** Нэг догол мөрийн текстийг span болгоно. */
export function parseSpans(line: string): Span[] {
  const out: Span[] = [];
  let at = 0;

  for (const m of line.matchAll(INLINE)) {
    const start = m.index ?? 0;
    if (start > at) out.push({ text: line.slice(at, start) });

    if (m[2]) for (const part of parseEmphasis(m[1])) out.push({ ...part, href: m[2] });
    else if (m[3]) out.push({ text: m[3], bold: true, italic: true });
    else if (m[4]) out.push({ text: m[4], bold: true });
    else if (m[5]) out.push({ text: m[5], italic: true });

    at = start + m[0].length;
  }
  if (at < line.length) out.push({ text: line.slice(at) });

  return out.length > 0 ? out : [{ text: line }];
}

function listOf(lines: string[]): Block | null {
  if (!lines.every((l) => /^-\s+/.test(l))) return null;
  return { kind: "list", items: lines.map((l) => parseSpans(l.replace(/^-\s+/, ""))) };
}

export function parseRich(body: string | null): Block[] {
  if (!body) return [];

  const blocks: Block[] = [];

  for (const raw of body.replace(/\r/g, "").split(/\n{2,}/)) {
    const chunk = raw.trim();
    if (!chunk) continue;

    const img = IMG.exec(chunk);
    if (img) {
      /** Зөвшөөрөгдөөгүй хост нь блок үүсгэхгүй: хоосон нүх үлдээхээс дээр. */
      const url = safeImageSrc(img[1]);
      if (url) blocks.push({ kind: "img", url, caption: img[2] ?? null });
      continue;
    }

    const scene = SCENE.exec(chunk);
    if (scene) {
      const url = safeImageSrc(scene[1]);
      if (url) blocks.push({ kind: "scene", url, caption: scene[2] ?? null });
      continue;
    }

    const chart = CHART.exec(chunk);
    if (chart) {
      const kind = chart[1];
      const data = parseChartData(chart[3]);
      /** Танихгүй төрөл, хоосон өгөгдөл нь блок үүсгэхгүй. */
      if (isChartKind(kind) && data.length > 0) {
        blocks.push({ kind: "chart", chart: kind, title: chart[2].trim() || null, data });
      }
      continue;
    }

    const embed = EMBED.exec(chunk);
    if (embed) {
      if (/^https:\/\//.test(embed[1])) blocks.push({ kind: "embed", url: embed[1] });
      continue;
    }

    if (/^##\s+/.test(chunk)) {
      blocks.push({ kind: "h3", spans: parseSpans(chunk.replace(/^##\s+/, "")) });
      continue;
    }
    if (/^>>\s*/.test(chunk)) {
      blocks.push({ kind: "pull", spans: parseSpans(chunk.replace(/^>>\s*/, "")) });
      continue;
    }
    if (/^>\s*/.test(chunk)) {
      blocks.push({ kind: "quote", spans: parseSpans(chunk.replace(/^>\s*/, "")) });
      continue;
    }

    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    const list = listOf(lines);
    if (list) {
      blocks.push(list);
      continue;
    }

    /**
     * Догол мөрийн доторх мөр таслалт нь ХАДГАЛАГДАНА (`\n` нь span-д үлдэнэ)
     * — `.dbody` нь `white-space:pre-line` тул дүрслэгч нь өөрөө таслана.
     */
    blocks.push({ kind: "p", spans: parseSpans(chunk) });
  }

  return blocks;
}
