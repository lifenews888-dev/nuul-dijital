import { montCategory, montPageImage, type MontPage } from "@/data/mont-catalog";
import { softwareVendors } from "@/data/software";
import { GENERAL_LICENCE_FAQ, VENDOR_FAQ, type ProductFaq } from "@/data/product-faq";
import {
  H,
  LAYOUT,
  M,
  W,
  addBrand,
  addCard,
  addContacts,
  addCoverImage,
  addIconBadge,
  addProcess,
  clip,
  editionLabel,
  finish,
  newDeck,
  type AssetLoader,
} from "./deck-kit";

/** Plain-Mongolian chapter names, same as the public catalogue. */
export const CHAPTER_TITLES: Record<number, string> = {
  1: "Оффис ба бизнесийн програм",
  2: "Дизайн ба инженерчлэл",
  3: "Програм хөгжүүлэлт",
  4: "Кибер аюулгүй байдал",
  5: "Мэдээллийн хамгаалалт",
  6: "Хандалт ба эрхийн удирдлага",
  7: "Нөөцлөл, сэргээлт ба клауд",
  8: "Сүлжээ ба төхөөрөмж",
};

/**
 * Only public catalogue fields go into a customer deck: title, intro, each
 * line's name / description / sectors, the vendor's public description and
 * the public FAQ. The internal sales guidance (detail, trigger, buyer, poc,
 * watch) never does — a deck gets forwarded.
 */
function faqFor(page: MontPage): ProductFaq[] {
  const own = VENDOR_FAQ[page.vendorSlug] ?? [];
  const lineNames = page.lines.map((l) => l.name.toLowerCase());
  const mentions = (f: ProductFaq) => {
    const p = (f.product ?? "").toLowerCase();
    return p && lineNames.some((n) => n.includes(p) || p.includes(n.split(" /")[0]));
  };
  const picked = [...own.filter(mentions), ...own.filter((f) => !f.product), ...own.filter((f) => f.product && !mentions(f))];
  const unique = picked.filter((f, i) => picked.findIndex((g) => g.q === f.q) === i);
  return [...unique, ...GENERAL_LICENCE_FAQ].slice(0, 4);
}

function sectorsOf(page: MontPage): string[] {
  const all = page.lines.flatMap((l) => l.sectors.split(/[,،;]/).map((s) => s.trim()).filter(Boolean));
  const seen = new Set<string>();
  return all.filter((s) => {
    const k = s.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 10);
}

export async function buildProductDeck(page: MontPage, load: AssetLoader): Promise<Buffer> {
  const vendor = softwareVendors.find((v) => v.slug === page.vendorSlug);
  const logo = await load("/logo.png");
  const picture = await load(montPageImage(page.key, "jpg"));
  const icon = (n: string) => load(`/media/ppt-icons/${n}.png`);
  const chapter = CHAPTER_TITLES[page.category] ?? montCategory(page.category)?.mn ?? "";
  const deck = newDeck({ title: `${page.title} — танилцуулга`, subject: `${page.vendorName} · Nuul Digital`, logo });
  const { pres, C } = deck;
  const alt = `${page.vendorName} — ${page.title}`;

  // 1 — Cover
  pres.addSection({ title: "Нүүр" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.cover, sectionTitle: "Нүүр" });
    addCoverImage(s, picture, { x: 4.9, y: 0, w: W - 4.9, h: H }, "Cover picture", alt);
    addBrand(s, deck, logo);
    s.addText(page.vendorName.toUpperCase(), {
      x: M, y: 1.4, w: 4.1, h: 0.35, fontSize: 12, bold: true, charSpacing: 3, color: C.accent2, margin: 0, isTextBox: true, objectName: "Vendor",
    });
    s.addText(page.title, { placeholder: "title" });
    s.addText("Байгууллагад зориулсан шийдлийн танилцуулга", {
      x: M, y: 3.55, w: 4.1, h: 0.4, fontSize: 14, color: C.accent6, margin: 0, isTextBox: true, objectName: "Subtitle",
    });
    s.addText(`Нүүл Дижитал ХХК · ${editionLabel()}`, {
      x: M, y: H - 0.75, w: 4.1, h: 0.3, fontSize: 10, color: C.accent4, margin: 0, isTextBox: true, objectName: "Edition",
    });
    s.addNotes(
      `${page.vendorName}-ийн ${page.title} шийдлийг танилцуулна. Нүүл Дижитал нь албан ёсны лицензийг байгууллагын нэр дээр нэхэмжлэх, И-баримттай нийлүүлж, нэвтрүүлэлтэд тусалдаг.`
    );
  }

  // 2 — Overview
  pres.addSection({ title: "Танилцуулга" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Танилцуулга" });
    s.addText("Товч танилцуулга", { placeholder: "title" });
    s.addText(page.intro, {
      x: M, y: 1.3, w: 5.3, h: 1.35, fontSize: 18, bold: true, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Intro",
    });
    if (vendor) {
      s.addText(clip(vendor.description, 260), {
        x: M, y: 2.8, w: 5.3, h: 1.9, fontSize: 14, color: C.accent4, valign: "top", margin: 0, paraSpaceAfter: 6, isTextBox: true, objectName: "Vendor description",
      });
    }
    const stats: [string, string, string][] = [
      ["layers", String(page.lines.length), "бүтээгдэхүүний шугам"],
      ["target", chapter, "каталогийн бүлэг"],
      ["badge-check", "Албан ёсны", "лиценз, байгууллагын нэр дээр"],
    ];
    for (const [i, [ic, value, label]] of stats.entries()) {
      const y = 1.3 + i * 1.12;
      addCard(s, deck, { x: 6.2, y, w: 3.3, h: 0.95 }, `Fact ${i + 1}`);
      addIconBadge(s, deck, await icon(ic), 6.38, y + 0.22, 0.5, C.accent1, `Fact ${i + 1}`);
      const long = value.length > 12;
      s.addText(
        [
          { text: value, options: { fontSize: long ? 14 : 22, bold: true, color: C.text1, breakLine: true } },
          { text: label, options: { fontSize: 11, color: C.accent4 } },
        ],
        { x: 7.05, y: y + 0.1, w: 2.35, h: 0.75, valign: "middle", margin: 0, isTextBox: true, objectName: `Fact ${i + 1} text` }
      );
    }
    s.addNotes(`${page.intro}${vendor ? ` ${vendor.description}` : ""}`);
  }

  // 3 — Product lines
  pres.addSection({ title: "Бүтээгдэхүүн" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Бүтээгдэхүүн" });
    s.addText("Бүтээгдэхүүний шугам", { placeholder: "title" });
    const n = page.lines.length;
    const cols = n === 4 ? 2 : n;
    const rows = Math.ceil(n / cols);
    const gap = 0.3;
    const top = 1.2;
    const areaH = H - top - 0.6;
    const cw = (W - 2 * M - gap * (cols - 1)) / cols;
    // A single row would stretch the cards to the footer; keep them compact
    // and close the slide with the quotation note instead.
    const ch = rows === 1 ? Math.min(n === 3 ? 2.75 : 2.35, areaH) : (areaH - gap * (rows - 1)) / rows;
    page.lines.forEach((l, i) => {
      const x = M + (i % cols) * (cw + gap);
      const y = top + Math.floor(i / cols) * (ch + gap);
      addCard(s, deck, { x, y, w: cw, h: ch }, `Line ${i + 1} card`);
      s.addShape("ellipse", { x: x + 0.22, y: y + 0.18, w: 0.42, h: 0.42, fill: { color: C.accent1 }, line: { type: "none" }, objectName: `Line ${i + 1} badge` });
      s.addText(String(i + 1), {
        x: x + 0.22, y: y + 0.18, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `Line ${i + 1} number`,
      });
      s.addText(l.name, {
        x: x + 0.78, y: y + 0.18, w: cw - 1.0, h: 0.42, fontSize: 16, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: `Line ${i + 1} name`,
      });
      const tall = rows === 1;
      s.addText(
        [
          { text: l.desc, options: { fontSize: rows === 1 ? 14 : 12, color: C.text1, breakLine: true } },
          { text: " ", options: { fontSize: 6, breakLine: true } },
          { text: `Тохирох салбар: ${l.sectors}`, options: { fontSize: rows === 1 ? 11 : 10, color: C.accent4 } },
        ],
        { x: x + 0.22, y: y + (tall ? 0.9 : 0.66), w: cw - 0.44, h: ch - (tall ? 1.0 : 0.72), valign: "top", margin: 0, isTextBox: true, objectName: `Line ${i + 1} text` }
      );
    });
    if (rows === 1) {
      const y = top + ch + 0.35;
      addIconBadge(s, deck, await icon("file-check"), M, y, 0.42, C.accent2, "Quote note");
      s.addText("Хувилбар, хэрэглэгчийн тоо, лицензийн хугацааг танай хэрэгцээнд тааруулж, үнийн санал гаргахдаа баталгаажуулна.", {
        x: M + 0.6, y: y - 0.04, w: W - 2 * M - 0.6, h: 0.5, fontSize: 13, color: C.accent4, valign: "middle", margin: 0, isTextBox: true, objectName: "Quote note text",
      });
    }
    s.addNotes(page.lines.map((l, i) => `${i + 1}. ${l.name} — ${l.desc} (${l.sectors})`).join("\n"));
  }

  // 4 — Who it is for
  {
    const s = pres.addSlide({ masterName: LAYOUT.split, sectionTitle: "Бүтээгдэхүүн" });
    addCoverImage(s, picture, { x: 0, y: 0, w: 3.85, h: H }, "Side picture", alt);
    s.addText("Хэнд тохирох вэ", { placeholder: "title" });
    const x0 = 4.35;
    const wR = W - x0 - M;
    if (vendor) {
      s.addText(vendor.audience, {
        x: x0, y: 1.3, w: wR, h: 0.95, fontSize: 15, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Audience",
      });
    }
    s.addText("Салбарууд", {
      x: x0, y: 2.35, w: wR, h: 0.3, fontSize: 11, bold: true, charSpacing: 2, color: C.accent1, margin: 0, isTextBox: true, objectName: "Sectors label",
    });
    // Chips flow left to right; width estimated from the text length.
    let cx = x0;
    let cy = 2.75;
    for (const [i, sec] of sectorsOf(page).entries()) {
      const w = Math.min(wR, 0.35 + sec.length * 0.085);
      if (cx + w > x0 + wR) {
        cx = x0;
        cy += 0.5;
      }
      if (cy > H - 0.9) break;
      s.addShape("roundRect", { x: cx, y: cy, w, h: 0.38, rectRadius: 0.19, fill: { color: C.background2 }, line: { type: "none" }, objectName: `Sector ${i + 1}` });
      s.addText(sec, { x: cx, y: cy, w, h: 0.38, fontSize: 12, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `Sector ${i + 1} text` });
      cx += w + 0.12;
    }
    s.addNotes(`Тохирох салбарууд: ${sectorsOf(page).join(", ")}.`);
  }

  // 5 — Why buy from us
  pres.addSection({ title: "Худалдан авалт" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Худалдан авалт" });
    s.addText("Яагаад Нүүл Дижиталаас авах вэ", { placeholder: "title" });
    const items: [string, string, string][] = [
      ["shield-check", "Албан ёсны лиценз", "Үйлдвэрлэгчийн албан ёсны сувгаар, танай байгууллагын нэр дээр бүртгэгдэнэ. Шинэчлэлт, дэмжлэг, аудитад бэлэн."],
      ["receipt", "Нэхэмжлэх ба И-баримт", "Төгрөгөөр, байгууллагын нэр дээр нэхэмжлэх, И-баримт гаргана. QPay эсвэл банкны шилжүүлгээр төлнө."],
      ["wrench", "Нэвтрүүлэлтийн дэмжлэг", "Суулгалт, тохиргоо, хэрэглэгч нэмэх, лиценз идэвхжүүлэхэд туслах үйлчилгээтэй."],
      ["headset", "Монгол хэлээр зөвлөгөө", "Хэрэгцээнд тохирох хувилбар, хэрэглэгчийн тоо, хугацааг хамтдаа тодорхойлно."],
    ];
    if (page.vendorSlug === "microsoft") {
      items[0] = ["badge-check", "Microsoft AI Cloud Partner Program", "Нүүл Дижитал нь баталгаажсан түнш байгууллага. Лицензийг танай байгууллагын нэр дээр бүртгэнэ."];
    }
    const gap = 0.3;
    const cw = (W - 2 * M - gap) / 2;
    const ch = 1.6;
    for (const [i, [ic, title, text]] of items.entries()) {
      const x = M + (i % 2) * (cw + gap);
      const y = 1.3 + Math.floor(i / 2) * (ch + gap);
      addCard(s, deck, { x, y, w: cw, h: ch }, `Reason ${i + 1} card`);
      addIconBadge(s, deck, await icon(ic), x + 0.25, y + 0.28, 0.56, C.accent1, `Reason ${i + 1}`);
      s.addText(
        [
          { text: title, options: { fontSize: 16, bold: true, color: C.text1, breakLine: true } },
          { text: text, options: { fontSize: 13, color: C.accent4 } },
        ],
        { x: x + 1.0, y: y + 0.2, w: cw - 1.2, h: ch - 0.4, valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true, objectName: `Reason ${i + 1} text` }
      );
    }
    s.addNotes("Албан ёсны лиценз, байгууллагын нэр дээрх нэхэмжлэх ба И-баримт, нэвтрүүлэлтийн дэмжлэг, монгол хэлээр зөвлөгөө.");
  }

  // 6 — How to buy
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Худалдан авалт" });
    s.addText("Худалдан авах үйл явц", { placeholder: "title" });
    addProcess(s, deck, [
      { title: "Хүсэлт", text: "Хэрэгцээ, хэрэглэгчийн тоогоо nuul.digital-аар эсвэл утсаар илгээнэ." },
      { title: "Үнийн санал", text: "Тохирох хувилбар, лицензийн хугацааг тодорхойлж үнийн санал гаргана." },
      { title: "Нэхэмжлэх", text: "Байгууллагын нэр дээр нэхэмжлэх, И-баримт. QPay эсвэл шилжүүлгээр төлнө." },
      { title: "Лиценз олгох", text: "Лицензийг танай нэр дээр бүртгэж, идэвхжүүлэхэд туслана." },
      { title: "Дэмжлэг", text: "Тохиргоонд туслах, сунгалтын хугацааг урьдчилан мэдэгдэнэ." },
    ]);
    s.addNotes("Хүсэлт → үнийн санал → нэхэмжлэх ба төлбөр → лиценз олгох → дэмжлэг ба сунгалт.");
  }

  // 7 — FAQ
  {
    const faq = faqFor(page);
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Худалдан авалт" });
    s.addText("Түгээмэл асуулт", { placeholder: "title" });
    const gap = 0.3;
    const cw = (W - 2 * M - gap) / 2;
    const ch = 1.75;
    faq.forEach((f, i) => {
      const x = M + (i % 2) * (cw + gap);
      const y = 1.25 + Math.floor(i / 2) * (ch + 0.2);
      addCard(s, deck, { x, y, w: cw, h: ch }, `FAQ ${i + 1} card`);
      s.addText(
        [
          { text: clip(f.q, 95), options: { fontSize: 13, bold: true, color: C.text1, breakLine: true } },
          { text: clip(f.a, 190), options: { fontSize: 11, color: C.accent4 } },
        ],
        { x: x + 0.22, y: y + 0.16, w: cw - 0.44, h: ch - 0.32, valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true, objectName: `FAQ ${i + 1} text` }
      );
    });
    s.addNotes(faq.map((f) => `А: ${f.q}\nХ: ${f.a}`).join("\n\n"));
  }

  // 8 — Closing
  pres.addSection({ title: "Холбоо барих" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.cover, sectionTitle: "Холбоо барих" });
    addCoverImage(s, picture, { x: 4.9, y: 0, w: W - 4.9, h: H }, "Closing picture", alt);
    addBrand(s, deck, logo);
    s.addText("Үнийн санал авах", {
      x: M, y: 1.2, w: 4.1, h: 0.7, fontSize: 30, bold: true, fontFace: "Arial", color: C.background1, margin: 0, isTextBox: true, objectName: "Closing title",
    });
    s.addText("Хэрэгцээгээ илгээвэл тохирох хувилбар, үнийн саналыг 24 цагийн дотор хүргэнэ.", {
      x: M, y: 1.95, w: 4.1, h: 0.75, fontSize: 14, color: C.accent6, valign: "top", margin: 0, isTextBox: true, objectName: "Closing text",
    });
    await addContacts(s, deck, load, 2.95);
    s.addNotes("Хүсэлтээ nuul.digital/software/request хаягаар, утсаар эсвэл имэйлээр илгээнэ.");
  }

  return finish(deck);
}
