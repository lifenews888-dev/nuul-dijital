import PptxGenJS from "pptxgenjs";
import JSZip from "jszip";
import { siteConfig } from "@/lib/site";

/**
 * Shared frame for every Nuul Digital PowerPoint: theme, slide layouts and the
 * small composition helpers the product and company decks are built from.
 *
 * Decks are structured — a theme with named colours, layouts with
 * placeholders — so a salesperson can retitle a slide or restyle the deck in
 * PowerPoint without fighting it. Colours are always scheme colours (C.*);
 * the real hex values live in THEME and are written into the file by
 * applyTheme() after pptxgenjs has produced it.
 */

export const THEME = {
  name: "Nuul Digital",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0F172A", // body text
    lt1: "FFFFFF",
    dk2: "070A12", // cover / closing background
    lt2: "F1F5FB", // card tint
    accent1: "2563EB", // brand blue
    accent2: "06B6D4", // brand cyan
    accent3: "111B33", // dark card
    accent4: "64748B", // muted text
    accent5: "22C55E",
    accent6: "CBD5E1", // light text on dark
    hlink: "2563EB",
    folHlink: "06B6D4",
  },
} as const;

/** 16:9 canvas, 10" × 5.625". */
export const W = 10;
export const H = 5.625;
export const M = 0.5;

/** Loads a file from /public as a pptxgenjs data string ("image/png;base64,…"). */
export type AssetLoader = (publicPath: string) => Promise<string>;

export type Deck = { pres: PptxGenJS; C: typeof PptxGenJS.SchemeColor };

export const LAYOUT = {
  cover: "NUUL_COVER",
  content: "NUUL_CONTENT",
  split: "NUUL_SPLIT",
} as const;

export function newDeck(opts: { title: string; subject: string; logo: string }): Deck {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_16x9";
  pres.author = "Nuul Digital";
  pres.company = "Nuul Digital";
  pres.title = opts.title;
  pres.subject = opts.subject;
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // Dark frame for cover and closing slides: the picture sits on the right.
  pres.defineSlideMaster({
    title: LAYOUT.cover,
    background: { color: C.text2 },
    objects: [
      {
        placeholder: {
          options: {
            name: "title",
            type: "title",
            x: M,
            y: 1.85,
            w: 4.1,
            h: 1.6,
            fontSize: 30,
            bold: true,
            color: C.background1,
            valign: "top",
            align: "left",
            margin: 0,
            fontFace: THEME.headFontFace,
          },
          text: "",
        },
      },
    ],
  });

  // Light content frame: title top-left, logo + site and slide number in the footer.
  pres.defineSlideMaster({
    title: LAYOUT.content,
    background: { color: C.background1 },
    margin: [0.4, M, 0.6, M],
    objects: [
      { image: { x: M, y: H - 0.42, w: 0.22, h: 0.22, data: opts.logo } },
      {
        text: {
          text: "Nuul Digital · nuul.digital",
          options: { x: M + 0.3, y: H - 0.45, w: 4, h: 0.28, fontSize: 9, color: C.accent4, margin: 0, valign: "middle" },
        },
      },
      {
        placeholder: {
          options: {
            name: "title",
            type: "title",
            x: M,
            y: 0.35,
            w: W - 2 * M,
            h: 0.7,
            fontSize: 28,
            bold: true,
            color: C.text1,
            valign: "middle",
            align: "left",
            margin: 0,
            fontFace: THEME.headFontFace,
          },
          text: "",
        },
      },
    ],
    slideNumber: { x: W - M - 0.5, y: H - 0.45, w: 0.5, h: 0.28, fontSize: 9, color: C.accent4, align: "right" },
  });

  // Picture on the left half, title and content on the right.
  pres.defineSlideMaster({
    title: LAYOUT.split,
    background: { color: C.background1 },
    objects: [
      {
        placeholder: {
          options: {
            name: "title",
            type: "title",
            x: 4.35,
            y: 0.45,
            w: W - 4.35 - M,
            h: 0.7,
            fontSize: 28,
            bold: true,
            color: C.text1,
            valign: "middle",
            align: "left",
            margin: 0,
            fontFace: THEME.headFontFace,
          },
          text: "",
        },
      },
    ],
    slideNumber: { x: W - M - 0.5, y: H - 0.45, w: 0.5, h: 0.28, fontSize: 9, color: C.accent4, align: "right" },
  });

  return { pres, C };
}

/** Image natural aspect ratio of the generated catalogue pictures (2688 × 1520). */
const PIC_ASPECT = 2688 / 1520;

/** Places a 16:9 picture so it fills the box, cropping the overflow. */
export function addCoverImage(
  slide: PptxGenJS.Slide,
  data: string,
  box: { x: number; y: number; w: number; h: number },
  name: string,
  altText: string
) {
  // pptxgenjs crops "cover" relative to the w/h it is given, so pass the
  // picture's own proportions scaled up to cover the box.
  const scale = Math.max(box.w / PIC_ASPECT, box.h);
  slide.addImage({
    data,
    x: box.x,
    y: box.y,
    w: scale * PIC_ASPECT,
    h: scale,
    sizing: { type: "cover", w: box.w, h: box.h },
    altText,
    objectName: name,
  });
}

/** Logo mark + wordmark, for dark slides. */
export function addBrand(slide: PptxGenJS.Slide, deck: Deck, logo: string, y = 0.45) {
  slide.addImage({ data: logo, x: M, y, w: 0.36, h: 0.36, altText: "Nuul Digital", objectName: "Brand mark" });
  slide.addText("Nuul Digital", {
    x: M + 0.48,
    y,
    w: 2.5,
    h: 0.36,
    fontSize: 14,
    bold: true,
    color: deck.C.background1,
    margin: 0,
    valign: "middle",
    isTextBox: true,
    objectName: "Brand name",
  });
}

/** A coloured circle with a white icon in it — the decks' recurring motif. */
export function addIconBadge(
  slide: PptxGenJS.Slide,
  deck: Deck,
  icon: string,
  x: number,
  y: number,
  size = 0.5,
  color?: string,
  name = "Icon"
) {
  slide.addShape("ellipse", { x, y, w: size, h: size, fill: { color: color ?? deck.C.accent1 }, line: { type: "none" }, objectName: `${name} circle` });
  const pad = size * 0.25;
  slide.addImage({ data: icon, x: x + pad, y: y + pad, w: size - 2 * pad, h: size - 2 * pad, objectName: `${name} icon`, altText: "" });
}

/** A soft rounded card. */
export function addCard(
  slide: PptxGenJS.Slide,
  deck: Deck,
  box: { x: number; y: number; w: number; h: number },
  name: string,
  dark = false
) {
  slide.addShape("roundRect", {
    ...box,
    rectRadius: 0.12,
    fill: { color: dark ? deck.C.accent3 : deck.C.background2 },
    line: { type: "none" },
    objectName: name,
  });
}

/** Numbered horizontal process — used for "how to buy" and the company's way of working. */
export function addProcess(
  slide: PptxGenJS.Slide,
  deck: Deck,
  steps: { title: string; text: string }[],
  top = 1.55
) {
  const n = steps.length;
  const colW = (W - 2 * M) / n;
  const dot = 0.56;
  // Connector behind the numbered circles.
  slide.addShape("line", {
    x: M + colW / 2,
    y: top + dot / 2,
    w: colW * (n - 1),
    h: 0,
    line: { color: deck.C.accent6, width: 2 },
    objectName: "Process connector",
  });
  steps.forEach((s, i) => {
    const cx = M + colW * i + colW / 2;
    slide.addShape("ellipse", {
      x: cx - dot / 2,
      y: top,
      w: dot,
      h: dot,
      fill: { color: i === 0 ? deck.C.accent1 : deck.C.background1 },
      line: { color: deck.C.accent1, width: 2 },
      objectName: `Step ${i + 1} circle`,
    });
    slide.addText(String(i + 1).padStart(2, "0"), {
      x: cx - dot / 2,
      y: top,
      w: dot,
      h: dot,
      fontSize: 14,
      bold: true,
      align: "center",
      valign: "middle",
      color: i === 0 ? deck.C.background1 : deck.C.accent1,
      margin: 0,
      isTextBox: true,
      objectName: `Step ${i + 1} number`,
    });
    slide.addText(s.title, {
      x: M + colW * i + 0.08,
      y: top + dot + 0.25,
      w: colW - 0.16,
      h: 0.55,
      fontSize: 15,
      bold: true,
      color: deck.C.text1,
      align: "center",
      valign: "top",
      margin: 0,
      isTextBox: true,
      objectName: `Step ${i + 1} title`,
    });
    slide.addText(s.text, {
      x: M + colW * i + 0.1,
      y: top + dot + 0.85,
      w: colW - 0.2,
      h: 1.5,
      fontSize: 12,
      color: deck.C.accent4,
      align: "center",
      valign: "top",
      margin: 0,
      isTextBox: true,
      objectName: `Step ${i + 1} text`,
    });
  });
}

/** Contact lines with icons on a dark slide. */
export async function addContacts(slide: PptxGenJS.Slide, deck: Deck, load: AssetLoader, top: number) {
  const rows: [string, string][] = [
    ["phone", siteConfig.phone],
    ["mail", siteConfig.email],
    ["globe", "nuul.digital"],
    ["map-pin", "Логос төв, 7 давхар, 701 тоот, Чингэлтэй дүүрэг, Улаанбаатар"],
  ];
  for (const [i, [icon, text]] of rows.entries()) {
    const y = top + i * 0.5;
    addIconBadge(slide, deck, await load(`/media/ppt-icons/${icon}.png`), M, y, 0.36, deck.C.accent1, `Contact ${icon}`);
    slide.addText(text, {
      x: M + 0.5,
      y,
      w: 3.8,
      h: 0.36,
      fontSize: 13,
      color: deck.C.background1,
      valign: "middle",
      margin: 0,
      isTextBox: true,
      objectName: `Contact ${icon} text`,
    });
  }
}

/** "2026 оны 12-р сар" */
export function editionLabel(d = new Date()) {
  return `${d.getFullYear()} оны ${d.getMonth() + 1}-р сар`;
}

/** First sentences of a text, kept under `max` characters. */
export function clip(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = "";
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  if (out.trim()) return out.trim();
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:—-]+$/, "") + "…";
}

/** Writes the deck, then puts the Nuul colours and theme name into its theme part. */
export async function finish(deck: Deck): Promise<Buffer> {
  const out = (await deck.pres.write({ outputType: "nodebuffer" })) as Buffer;
  const zip = await JSZip.loadAsync(out);
  const path = "ppt/theme/theme1.xml";
  const xml = await zip.file(path)!.async("string");
  const c = THEME.colors;
  const slot = (tag: string, hex: string) => `<a:${tag}><a:srgbClr val="${hex}"/></a:${tag}>`;
  const scheme =
    `<a:clrScheme name="${THEME.name}">` +
    slot("dk1", c.dk1) +
    slot("lt1", c.lt1) +
    slot("dk2", c.dk2) +
    slot("lt2", c.lt2) +
    slot("accent1", c.accent1) +
    slot("accent2", c.accent2) +
    slot("accent3", c.accent3) +
    slot("accent4", c.accent4) +
    slot("accent5", c.accent5) +
    slot("accent6", c.accent6) +
    slot("hlink", c.hlink) +
    slot("folHlink", c.folHlink) +
    `</a:clrScheme>`;
  const next = xml
    .replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/, scheme)
    .replace(/(<a:theme\b[^>]*\bname=")[^"]*(")/, `$1${THEME.name}$2`);
  if (next === xml) throw new Error("Theme colours could not be written");
  zip.file(path, next);
  // Repack without folder entries — they trip up some cloud viewers.
  const clean = new JSZip();
  for (const [name, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    clean.file(name, await entry.async("uint8array"), { createFolders: false });
  }
  return clean.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
