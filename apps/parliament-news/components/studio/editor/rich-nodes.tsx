"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { parseEmbed } from "../../../lib/embeds";

/**
 * Сайтын тэмдэглэгээнд БАЙГАА, харин StarterKit-д байхгүй зангилаанууд.
 *
 * Эдгээр нь `lib/rich-markup.ts`-ийн нэрстэй ЯГ таарах ёстой
 * (`pullQuote`, `newsImage`, `newsEmbed`). Нэр зөрвөл хөрвүүлэлт
 * чимээгүй блок алдана — сэтгүүлч хадгалаад дахин нээхэд зураг нь
 * алга болсон байна.
 */

/* ───────────────────────────── онцлох ишлэл ───────────────────────── */

/**
 * `>> текст`. Энгийн ишлэлээс ӨӨР зангилаа — нэгийг нь нөгөөгийн
 * хувилбар болгож хийвэл редакторт хоёрыг нь сольж чадахгүй болно.
 */
export const PullQuote = Node.create({
  name: "pullQuote",
  group: "block",
  content: "paragraph+",
  defining: true,

  parseHTML() {
    return [{ tag: 'aside[data-pull="1"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["aside", mergeAttributes(HTMLAttributes, { "data-pull": "1" }), 0];
  },
});

/* ──────────────────────────────── зураг ───────────────────────────── */

function ImageView({ node, updateAttributes, selected }: NodeViewProps) {
  const url = String(node.attrs.url ?? "");
  const caption = String(node.attrs.caption ?? "");

  return (
    <NodeViewWrapper
      className={`pm-img${selected ? " pm-sel" : ""}`}
      data-drag-handle
      contentEditable={false}
    >
      <img src={url} alt={caption || "Мэдээний зураг"} />
      {/*
        Тайлбар нь зургийн ДООР, яг нийтийн талд харагдах байрандаа.
        `contentEditable={false}` нь зөвхөн ГАДНА бүрхүүлд — input нь
        өөрөө бичигдэнэ, эс бөгөөс ProseMirror товчлуур бүрийг иднэ.
      */}
      <input
        className="pm-cap"
        value={caption}
        placeholder="Зургийн тайлбар (сонголттой)"
        onChange={(e) => updateAttributes({ caption: e.target.value })}
      />
    </NodeViewWrapper>
  );
}

export const NewsImage = Node.create({
  name: "newsImage",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      url: { default: "" },
      caption: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "figure[data-news-image]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["figure", mergeAttributes(HTMLAttributes, { "data-news-image": "1" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageView);
  },
});

/* ─────────────────────────────── шигтгээ ──────────────────────────── */

/**
 * Шигтгээг редакторт iframe-ээр ҮЗҮҮЛЭХГҮЙ: гадны хуудас редакторын
 * товчлуур, фокусыг иддэг ба бичиж байхад видео тоглож эхэлдэг. Оронд
 * нь танигдсан эсэхийг нь шууд хэлнэ — танигдаагүй хаяг нь нийтийн талд
 * ЭНГИЙН ХОЛБООС болж гарах тул редактор түүнийг нуух ёсгүй.
 */
function EmbedView({ node, selected }: NodeViewProps) {
  const url = String(node.attrs.url ?? "");
  const known = parseEmbed(url);

  return (
    <NodeViewWrapper
      className={`pm-emb${selected ? " pm-sel" : ""}`}
      data-drag-handle
      contentEditable={false}
    >
      <span className="pm-emb-tag">{known ? known.host : "танигдаагүй хаяг"}</span>
      <span className="pm-emb-url">{url}</span>
      {known ? null : (
        <span className="pm-emb-warn">
          Энэ хаяг шигтгээ болохгүй — уншигчид энгийн холбоос харагдана.
        </span>
      )}
    </NodeViewWrapper>
  );
}

export const NewsEmbed = Node.create({
  name: "newsEmbed",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return { url: { default: "" } };
  },

  parseHTML() {
    return [{ tag: "div[data-news-embed]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-news-embed": "1" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(EmbedView);
  },
});

/* ───────────────────────────── дэвсгэр зураг ──────────────────────── */

/**
 * ОНЦГОЙ НИЙТЛЭЛИЙН ДЭВСГЭР (`[[scene:…]]`).
 *
 * Зурагтай ижил атрибуттай ч ТУСДАА зангилаа: редакторт хоёрыг нь
 * нүдээр ялгах ёстой. Нэг зангилааны «төрөл» атрибут болгож хийвэл
 * сэтгүүлч аль нь дэвсгэр, аль нь зураг болохыг харахгүй — дараа нь
 * нийтлэл нь юу ч үзүүлэхгүй болоод л илэрнэ.
 */
function SceneView({ node, updateAttributes, selected }: NodeViewProps) {
  const url = String(node.attrs.url ?? "");
  const caption = String(node.attrs.caption ?? "");

  return (
    <NodeViewWrapper
      className={`pm-scene${selected ? " pm-sel" : ""}`}
      data-drag-handle
      contentEditable={false}
    >
      <span className="pm-scene-tag">БҮТЭН ДЭЛГЭЦИЙН ДЭВСГЭР</span>
      <img src={url} alt={caption || "Дэвсгэр зураг"} />
      <span className="pm-scene-note">
        Дараах догол мөрүүд энэ зураг дээр уншигдана. Дараагийн дэвсгэр хүртэл.
      </span>
      <input
        className="pm-cap"
        value={caption}
        placeholder="Гэрэл зургийн тайлбар (сонголттой)"
        onChange={(e) => updateAttributes({ caption: e.target.value })}
      />
    </NodeViewWrapper>
  );
}

export const NewsScene = Node.create({
  name: "newsScene",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      url: { default: "" },
      caption: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "figure[data-news-scene]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["figure", mergeAttributes(HTMLAttributes, { "data-news-scene": "1" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(SceneView);
  },
});
