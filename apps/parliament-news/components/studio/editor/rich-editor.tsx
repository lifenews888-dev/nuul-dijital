"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { upload } from "@vercel/blob/client";
import { PullQuote, NewsImage, NewsEmbed, NewsScene, NewsChart } from "./rich-nodes";
import { markupToDoc, docToMarkup, type PmNode } from "../../../lib/rich-markup";
import { checkUpload } from "../../../lib/upload";
import { autoFixWithin } from "../../../lib/autofix-within";
import { LIMITS } from "../../../lib/studio-post-input";

/**
 * МЭДЭЭНИЙ БИЕТ — бичсэн чигээрээ харагдах редактор.
 *
 * Өгөгдлийн санд ОДООГИЙН тэмдэглэгээ л очно (`lib/rich-markup.ts`).
 * Редактор нь зөвхөн бичих талын хэрэгсэл — нийтийн тал нь хэвээрээ
 * `parseRich` → React элемент бөгөөд HTML хаана ч үүсэхгүй.
 *
 * ЗОРИУД ХААСАН ЗҮЙЛС: код блок, зураас (hr), дарсан текст, дугаарласан
 * жагсаалт. Эдгээр нь тэмдэглэгээнд БАЙХГҮЙ тул редактор зөвшөөрвөл
 * сэтгүүлч бичээд, хадгалаад, алга болсныг нь дараа олж мэдэх байв.
 * Байхгүй товчлуур нь алга болдог агуулгаас дээр.
 */

type Prompt = { kind: "link" | "embed"; value: string } | null;

const BTN =
  "h-8 min-w-8 rounded-md px-2 font-head text-[13px] font-semibold " +
  "text-muted transition hover:bg-pan hover:text-ink disabled:opacity-40";
const ON = "bg-cob/15 text-cob hover:bg-cob/20 hover:text-cob";

function Btn({
  on,
  title,
  onClick,
  disabled,
  children,
}: {
  on?: boolean;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={on ?? false}
      disabled={disabled}
      /** `onMouseDown` нь фокус алдагдахаас сэргийлнэ — эс бөгөөс сонголт арилна. */
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`${BTN} ${on ? ON : ""}`}
    >
      {children}
    </button>
  );
}

export function RichEditor({
  value,
  onChange,
  autoFormat,
  placeholder,
}: {
  value: string;
  onChange: (markup: string) => void;
  autoFormat: boolean;
  placeholder?: string;
}) {
  const [prompt, setPrompt] = useState<Prompt>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /*
   * ДЭВСГЭРТ ТУСДАА ОРОЛТ.
   *
   * Эхлээд нэг оролтыг хуваалцаж, зангилааны төрлийг ref-д хадгалсан.
   * Гэвч дэвсгэр нь ВИДЕО ч байж болох тул `accept` нь өөр байх ёстой —
   * нэг оролтын `accept`-ийг товч дарах мөчид солих гэвэл React дахин
   * зурахаас өмнө `click()` явчихдаг тул хуучин утга нь үйлчилнэ.
   * Хоёр оролт нь энэ уралдааныг бүрмөсөн арилгана.
   */
  const sceneRef = useRef<HTMLInputElement>(null);
  const kindRef = useRef<"newsImage" | "newsScene">("newsImage");

  /**
   * Сүүлд ӨӨРСДӨӨ гаргасан тэмдэглэгээ. Гаднаас ирсэн `value` үүнтэй
   * ижил бол баримтыг ДАХИН ачаалахгүй — ачаалбал курсор эхэнд үсэрч,
   * бичиж буй хүн үг бүрээр эхлэл рүү шиднэ.
   */
  const emitted = useRef(value);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [3] },
        codeBlock: false,
        code: false,
        horizontalRule: false,
        strike: false,
        orderedList: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        protocols: ["https"],
        /** `http:` ба `javascript:` нь хадгалахад хаягдана — энд ч оруулахгүй. */
        validate: (href) => /^https:\/\//.test(href),
        HTMLAttributes: { rel: "noopener nofollow", target: "_blank" },
      }),
      Placeholder.configure({
        placeholder: placeholder ?? "Мэдээний бүтэн текст…",
      }),
      PullQuote,
      NewsImage,
      NewsScene,
      NewsEmbed,
      NewsChart,
    ],
    content: markupToDoc(value),
    editorProps: {
      attributes: { class: "pm", spellcheck: "false" },
    },
    onUpdate: ({ editor: ed }) => {
      const markup = docToMarkup(ed.getJSON() as { content?: PmNode[] });
      emitted.current = markup;
      onChange(markup);
    },
    onBlur: ({ editor: ed }) => {
      if (!autoFormat) return;
      const markup = docToMarkup(ed.getJSON() as { content?: PmNode[] });
      const fixed = autoFixWithin(markup, LIMITS.body);
      if (fixed === markup) return;
      emitted.current = fixed;
      ed.commands.setContent(markupToDoc(fixed), false);
      onChange(fixed);
    },
  });

  /** Гаднаас ӨӨР утга ирвэл (жишээ нь ноорог сэргээхэд) баримтыг солино. */
  useEffect(() => {
    if (!editor) return;
    if (value === emitted.current) return;
    emitted.current = value;
    editor.commands.setContent(markupToDoc(value), false);
  }, [editor, value]);

  const insertImage = useCallback(
    async (file: File) => {
      /*
       * Дэвсгэр нь видео байж болно. Төрлийг ФАЙЛААС нь тодорхойлно:
       * сэтгүүлч аль товч дарснаас үл хамааран сонгосон файлынх нь
       * жинхэнэ төрөл шалгагдана.
       */
      const kind = file.type.startsWith("video/") ? "video" : "image";
      const check = checkUpload(file, kind);
      if (!check.ok) {
        setError(check.reason);
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const blob = await upload(file.name, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          clientPayload: kind,
        });
        editor
          ?.chain()
          .focus()
          .insertContent({ type: kindRef.current, attrs: { url: blob.url, caption: "" } })
          .run();
      } catch (e) {
        /** Серверийн бичгийг дамжуулна — тохиргооны дутууг нуухгүй. */
        setError(
          e instanceof Error && e.message ? e.message : "Файл байршуулж чадсангүй.",
        );
      } finally {
        setBusy(false);
      }
    },
    [editor],
  );

  if (!editor) {
    return <div className="rounded-[12px] border border-line bg-pan px-3 py-6 text-center font-head text-[13px] text-muted">Редактор ачаалж байна…</div>;
  }

  const applyPrompt = () => {
    if (!prompt) return;
    const url = prompt.value.trim();
    if (!/^https:\/\//.test(url)) {
      setError("Хаяг https:// -ээр эхлэх ёстой.");
      return;
    }
    setError(null);
    if (prompt.kind === "link") {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    } else {
      editor.chain().focus().insertContent({ type: "newsEmbed", attrs: { url } }).run();
    }
    setPrompt(null);
  };

  return (
    <div className="overflow-hidden rounded-[12px] border border-line bg-paper">
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-pan px-2 py-1.5">
        <Btn title="Тод (Ctrl+B)" on={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <b>Б</b>
        </Btn>
        <Btn title="Налуу (Ctrl+I)" on={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <i>Н</i>
        </Btn>

        <span className="mx-1 h-5 w-px bg-line" />

        <Btn title="Дэд гарчиг" on={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          Гарчиг
        </Btn>
        <Btn title="Ишлэл" on={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          Ишлэл
        </Btn>
        <Btn
          title="Онцлох ишлэл — томоор, баганын дундуур"
          on={editor.isActive("pullQuote")}
          onClick={() => editor.chain().focus().toggleWrap("pullQuote").run()}
        >
          Онцлох
        </Btn>
        <Btn title="Жагсаалт" on={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          Жагсаалт
        </Btn>

        <span className="mx-1 h-5 w-px bg-line" />

        <Btn
          title="Холбоос"
          on={editor.isActive("link")}
          onClick={() => setPrompt({ kind: "link", value: editor.getAttributes("link").href ?? "https://" })}
        >
          Холбоос
        </Btn>
        {editor.isActive("link") ? (
          <Btn title="Холбоос авах" onClick={() => editor.chain().focus().unsetLink().run()}>
            Салгах
          </Btn>
        ) : null}
        <Btn
          title="Зураг нэмэх"
          disabled={busy}
          onClick={() => {
            kindRef.current = "newsImage";
            fileRef.current?.click();
          }}
        >
          {busy ? "Байршуулж…" : "Зураг"}
        </Btn>
        <Btn
          title="Бүтэн дэлгэцийн дэвсгэр — зураг эсвэл видео"
          disabled={busy}
          onClick={() => {
            kindRef.current = "newsScene";
            sceneRef.current?.click();
          }}
        >
          Дэвсгэр
        </Btn>
        <Btn title="Видео/сошиал шигтгээ" onClick={() => setPrompt({ kind: "embed", value: "https://" })}>
          Шигтгээ
        </Btn>
        <Btn
          title="Инфографик — багана эсвэл шугаман график"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertContent({
                type: "newsChart",
                attrs: { kind: "bar", title: "", data: "" },
              })
              .run()
          }
        >
          График
        </Btn>

        <span className="ml-auto" />
        <Btn title="Буцаах (Ctrl+Z)" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
          ↶
        </Btn>
        <Btn title="Дахих (Ctrl+Y)" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
          ↷
        </Btn>
      </div>

      {prompt ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-pan/60 px-3 py-2">
          <span className="font-head text-[13px] font-semibold text-muted">
            {prompt.kind === "link" ? "Холбоосын хаяг" : "Шигтгэх хаяг"}
          </span>
          <input
            autoFocus
            className="h-8 min-w-0 flex-1 rounded-md border border-line bg-paper px-2 font-body text-[13px]"
            value={prompt.value}
            onChange={(e) => setPrompt({ ...prompt, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyPrompt();
              }
              if (e.key === "Escape") setPrompt(null);
            }}
          />
          <button type="button" className={`${BTN} ${ON}`} onClick={applyPrompt}>
            Тавих
          </button>
          <button type="button" className={BTN} onClick={() => setPrompt(null)}>
            Болих
          </button>
        </div>
      ) : null}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void insertImage(file);
        }}
      />

      <input
        ref={sceneRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void insertImage(file);
        }}
      />

      <EditorContent editor={editor} />

      {error ? (
        <p role="alert" className="border-t border-line px-3 py-2 font-head text-[13px] font-semibold text-[#c0392b]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export type { Editor };
