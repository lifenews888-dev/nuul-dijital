import { parseRich, type Block, type Span } from "./rich-text";
import { isChartKind } from "./chart-block";

/**
 * Тэмдэглэгээ ↔ редакторын баримт (ProseMirror JSON).
 *
 * ЯАГААД ХОЁР ДУНДАХ ДАВХАРГА ВЭ:
 *
 * WYSIWYG редактор нь баримтын модоор ажилладаг, харин өгөгдлийн санд
 * ОДООГИЙН тэмдэглэгээ л хадгалагдана. HTML хаана ч үүсэхгүй — нийтийн
 * талын `rich-body.tsx` нь `dangerouslySetInnerHTML` огт хэрэглэдэггүй
 * бөгөөд тэр нь XSS-ийг боломжгүй болгодог. Редактор солихын тулд тэр
 * давуу талыг алдах нь буруу наймаа байх байв.
 *
 * Унших тал нь `parseRich`-ийг ДАХИН АШИГЛАНА — тэмдэглэгээг хоёр
 * тийшээ ойлгодог хоёр өөр код бичих нь эрт орой хэзээ нэгэн цагт зөрнө.
 *
 * МЭДЭГДЭЖ БУЙ ХЯЗГААР: тэмдэглэгээнд «мултрах» (escape) бичлэг байхгүй.
 * Нэг догол мөрөнд хоёр од (`*`) тусад нь бичвэл эргэхдээ налуу болж
 * хувирна. Мэдээний бичвэрт ховор тул зориуд хүлээж авсан; хэрэв асуудал
 * болвол задлагчид `\*` нэмэх шаардлагатай (дүрслэгчийг ч хамт).
 */

export type PmMark = { type: string; attrs?: Record<string, unknown> };

export type PmNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: PmNode[];
  marks?: PmMark[];
  text?: string;
};

export type PmDoc = { type: "doc"; content: PmNode[] };

/* ─────────────────────────── тэмдэглэгээ → баримт ─────────────────── */

/**
 * Span-ийг текстийн зангилаа болгоно.
 *
 * Догол мөрийн доторх `\n` нь span-ийн текст дотор үлддэг (задлагч нь
 * зориуд хадгалдаг — `.dbody` нь `white-space:pre-line`). ProseMirror-ийн
 * текстийн зангилаа мөр таслалт агуулж болохгүй тул `hardBreak` болгоно.
 */
function spansToNodes(spans: Span[]): PmNode[] {
  const out: PmNode[] = [];

  for (const span of spans) {
    const marks: PmMark[] = [];
    if (span.bold) marks.push({ type: "bold" });
    if (span.italic) marks.push({ type: "italic" });
    if (span.href) marks.push({ type: "link", attrs: { href: span.href } });

    const pieces = span.text.split("\n");
    pieces.forEach((piece, i) => {
      if (i > 0) out.push({ type: "hardBreak" });
      if (piece) out.push({ type: "text", text: piece, ...(marks.length ? { marks } : {}) });
    });
  }

  return out;
}

/** Текст агуулагч блок — хоосон бол `content` огт бичихгүй (PM-ийн журам). */
function wrap(type: string, spans: Span[], attrs?: Record<string, unknown>): PmNode {
  const content = spansToNodes(spans);
  return {
    type,
    ...(attrs ? { attrs } : {}),
    ...(content.length ? { content } : {}),
  };
}

function blockToNode(block: Block): PmNode {
  switch (block.kind) {
    case "h3":
      return wrap("heading", block.spans, { level: 3 });

    case "quote":
      return { type: "blockquote", content: [wrap("paragraph", block.spans)] };

    case "pull":
      return { type: "pullQuote", content: [wrap("paragraph", block.spans)] };

    case "list":
      return {
        type: "bulletList",
        content: block.items.map((item) => ({
          type: "listItem",
          content: [wrap("paragraph", item)],
        })),
      };

    case "img":
      return {
        type: "newsImage",
        attrs: { url: block.url, caption: block.caption ?? "" },
      };

    case "scene":
      return {
        type: "newsScene",
        attrs: { url: block.url, caption: block.caption ?? "" },
      };

    case "chart":
      return {
        type: "newsChart",
        attrs: {
          kind: block.chart,
          title: block.title ?? "",
          data: block.data.map((d) => `${d.label}=${d.value}`).join(", "),
        },
      };

    case "embed":
      return { type: "newsEmbed", attrs: { url: block.url } };

    default:
      return wrap("paragraph", block.spans);
  }
}

/**
 * Хадгалсан тэмдэглэгээг редактор нээж чадах баримт болгоно.
 *
 * Хоосон биет ч НЭГ хоосон догол мөр буцаана: агуулгагүй баримтыг
 * ProseMirror хүчингүй гэж үзээд унадаг.
 */
export function markupToDoc(markup: string | null | undefined): PmDoc {
  const blocks = parseRich(markup ?? "");
  const content = blocks.map(blockToNode);
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

/* ─────────────────────────── баримт → тэмдэглэгээ ─────────────────── */

/** Хоосон биш эсэхийг шалгахад `trim` хангалтгүй: зөвхөн зайтай мөр ч хоосон. */
const blank = (s: string) => s.trim().length === 0;

/**
 * Текстийн зангилааг тэмдэглэгээ болгоно.
 *
 * Дараалал чухал: холбоос нь ГАДНА талдаа байна (`[**УИХ**](https://…)`),
 * учир нь задлагч нь холбоосыг эхэлж таньж, дараа нь дотоод онцлолыг
 * уншина. Эсрэгээр бичвэл (`**[УИХ](https://…)**`) задлагч холбоосыг
 * олохгүй.
 */
function inlineToMarkup(nodes: PmNode[]): string {
  let out = "";

  for (const node of nodes) {
    if (node.type === "hardBreak") {
      out += "\n";
      continue;
    }

    if (node.type !== "text" || !node.text) {
      /** Текст биш зангилаа дотор текст нуугдсан байж болно — алдахгүй. */
      if (node.content) out += inlineToMarkup(node.content);
      continue;
    }

    const types = new Set((node.marks ?? []).map((m) => m.type));
    let piece = node.text;

    if (types.has("bold") && types.has("italic")) piece = `***${piece}***`;
    else if (types.has("bold")) piece = `**${piece}**`;
    else if (types.has("italic")) piece = `*${piece}*`;

    const link = (node.marks ?? []).find((m) => m.type === "link");
    const href = typeof link?.attrs?.href === "string" ? link.attrs.href : null;
    if (href && /^https:\/\//.test(href)) piece = `[${piece}](${href})`;

    out += piece;
  }

  return out;
}

/** Блок зангилааны доторх мөрийг цуглуулна (ишлэл нь догол мөр агуулдаг). */
function innerText(node: PmNode): string {
  if (!node.content) return "";
  const first = node.content[0];
  if (first && (first.type === "paragraph" || first.type === "heading")) {
    return node.content.map((child) => inlineToMarkup(child.content ?? [])).join("\n");
  }
  return inlineToMarkup(node.content);
}

function nodeToMarkup(node: PmNode): string {
  switch (node.type) {
    case "heading":
      return `## ${inlineToMarkup(node.content ?? [])}`;

    case "blockquote":
      return `> ${innerText(node)}`;

    case "pullQuote":
      return `>> ${innerText(node)}`;

    case "bulletList":
    case "orderedList":
      return (node.content ?? [])
        .map((item) => `- ${innerText(item)}`)
        .filter((line) => !blank(line.slice(2)))
        .join("\n");

    case "newsImage": {
      const url = String(node.attrs?.url ?? "");
      const caption = String(node.attrs?.caption ?? "").trim();
      if (!url) return "";
      return caption ? `[[img:${url}|${caption}]]` : `[[img:${url}]]`;
    }

    case "newsScene": {
      const url = String(node.attrs?.url ?? "");
      const caption = String(node.attrs?.caption ?? "").trim();
      if (!url) return "";
      return caption ? `[[scene:${url}|${caption}]]` : `[[scene:${url}]]`;
    }

    case "newsChart": {
      const kind = String(node.attrs?.kind ?? "bar");
      const data = String(node.attrs?.data ?? "").trim();
      if (!data || !isChartKind(kind)) return "";
      /** Тоонуудыг ДАХИН задлахгүй: редакторын бичсэнийг хэвээр нь. */
      return `[[chart:${kind}|${String(node.attrs?.title ?? "").trim()}|${data}]]`;
    }

    case "newsEmbed": {
      const url = String(node.attrs?.url ?? "");
      return url ? `[[embed:${url}]]` : "";
    }

    default:
      return inlineToMarkup(node.content ?? []);
  }
}

/**
 * Редакторын баримтыг хадгалах тэмдэглэгээ болгоно.
 *
 * Хоосон блокууд ХАЯГДАНА: редакторт төгсгөлд нь хоосон догол мөр үлдэх
 * нь энгийн зүйл ба тэр бүр нь хадгалагдвал мэдээ бүр нэмэгдэх хоосон
 * зайтай ургана.
 */
export function docToMarkup(
  doc: { type?: string; content?: PmNode[] } | null | undefined,
): string {
  const chunks = (doc?.content ?? []).map(nodeToMarkup).filter((chunk) => !blank(chunk));
  return chunks.join("\n\n");
}
