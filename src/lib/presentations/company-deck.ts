import { services } from "@/data/services";
import { SERVICE_LINES } from "@/data/service-lines";
import { processSteps, values } from "@/data/company";
import { MONT_PAGES } from "@/data/mont-catalog";
import { siteConfig } from "@/lib/site";
import { CHAPTER_TITLES } from "./product-deck";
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
  editionLabel,
  finish,
  newDeck,
  type AssetLoader,
} from "./deck-kit";

/** Lucide component name → icon file in /media/ppt-icons. */
const ICON_FILE: Record<string, string> = {
  Globe: "globe",
  Bot: "bot",
  Workflow: "workflow",
  ShoppingCart: "shopping-cart",
  Smartphone: "smartphone",
  Palette: "palette",
  Sparkles: "sparkles",
  Cloud: "cloud",
  Megaphone: "megaphone",
};

const LINE_ICON: Record<string, string> = { web: "globe", ai: "bot", studio: "palette", infra: "server" };
const VALUE_ICON = ["gem", "target", "eye", "refresh"];

/**
 * Nuul Digital's own introduction deck. Every claim comes from the site's own
 * data (services, service lines, process, values, catalogue) — no client
 * names, figures or partner tiers that are not already published.
 */
export async function buildCompanyDeck(load: AssetLoader): Promise<Buffer> {
  const logo = await load("/logo.png");
  const picture = await load("/media/catalog/nuul-digital.jpg");
  const icon = (n: string) => load(`/media/ppt-icons/${n}.png`);
  const deck = newDeck({ title: "Нүүл Дижитал — компанийн танилцуулга", subject: siteConfig.tagline, logo });
  const { pres, C } = deck;

  // 1 — Cover
  pres.addSection({ title: "Нүүр" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.cover, sectionTitle: "Нүүр" });
    addCoverImage(s, picture, { x: 4.9, y: 0, w: W - 4.9, h: H }, "Cover picture", "Нүүл Дижитал");
    addBrand(s, deck, logo);
    s.addText("НҮҮЛ ДИЖИТАЛ ХХК", {
      x: M, y: 1.4, w: 4.1, h: 0.35, fontSize: 12, bold: true, charSpacing: 3, color: C.accent2, margin: 0, isTextBox: true, objectName: "Company",
    });
    s.addText(siteConfig.tagline, { placeholder: "title" });
    s.addText("Вэб ба апп, AI автоматжуулалт, дизайн, клауд дэд бүтэц ба албан ёсны програм хангамж", {
      x: M, y: 3.55, w: 4.1, h: 0.65, fontSize: 14, color: C.accent6, valign: "top", margin: 0, isTextBox: true, objectName: "Subtitle",
    });
    s.addText(`Компанийн танилцуулга · ${editionLabel()}`, {
      x: M, y: H - 0.75, w: 4.1, h: 0.3, fontSize: 10, color: C.accent4, margin: 0, isTextBox: true, objectName: "Edition",
    });
    s.addNotes(siteConfig.description);
  }

  // 2 — About: four lines of work
  pres.addSection({ title: "Бидний тухай" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Бидний тухай" });
    s.addText("Бидний тухай", { placeholder: "title" });
    s.addText(
      [
        { text: "Монгол бизнесийн технологийн түнш.", options: { fontSize: 18, bold: true, color: C.text1, breakLine: true } },
        {
          text: "Нүүл Дижитал вэбсайт, вэб систем, AI шийдэл хөгжүүлж, Microsoft, Adobe, Autodesk, Kaspersky зэрэг үйлдвэрлэгчийн албан ёсны лицензийг нэхэмжлэх, И-баримттай нийлүүлдэг.",
          options: { fontSize: 14, color: C.accent4 },
        },
      ],
      { x: M, y: 1.3, w: 3.6, h: 3.4, valign: "top", margin: 0, paraSpaceAfter: 10, isTextBox: true, objectName: "About text" }
    );
    const gap = 0.25;
    const x0 = 4.4;
    const cw = (W - M - x0 - gap) / 2;
    const ch = 1.6;
    for (const [i, line] of SERVICE_LINES.entries()) {
      const x = x0 + (i % 2) * (cw + gap);
      const y = 1.3 + Math.floor(i / 2) * (ch + gap);
      addCard(s, deck, { x, y, w: cw, h: ch }, `Line ${i + 1} card`);
      addIconBadge(s, deck, await icon(LINE_ICON[line.id] ?? "layers"), x + 0.2, y + 0.2, 0.46, C.accent1, `Line ${i + 1}`);
      s.addText(line.title, {
        x: x + 0.78, y: y + 0.2, w: cw - 0.95, h: 0.46, fontSize: 14, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: `Line ${i + 1} title`,
      });
      s.addText(line.promise, {
        x: x + 0.2, y: y + 0.78, w: cw - 0.4, h: ch - 0.9, fontSize: 11, color: C.accent4, valign: "top", margin: 0, isTextBox: true, objectName: `Line ${i + 1} text`,
      });
    }
    s.addNotes(SERVICE_LINES.map((l) => `${l.title}: ${l.promise}`).join("\n"));
  }

  // 3 — Services
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Бидний тухай" });
    s.addText("Үйлчилгээ", { placeholder: "title" });
    const list = services.slice(0, 9);
    const cols = 3;
    const gap = 0.22;
    const cw = (W - 2 * M - gap * (cols - 1)) / cols;
    const ch = 1.1;
    for (const [i, sv] of list.entries()) {
      const x = M + (i % cols) * (cw + gap);
      const y = 1.25 + Math.floor(i / cols) * (ch + 0.15);
      addCard(s, deck, { x, y, w: cw, h: ch }, `Service ${i + 1} card`);
      addIconBadge(s, deck, await icon(ICON_FILE[sv.icon] ?? "layers"), x + 0.16, y + 0.18, 0.42, C.accent1, `Service ${i + 1}`);
      s.addText(
        [
          { text: sv.title, options: { fontSize: 13, bold: true, color: C.text1, breakLine: true } },
          { text: sv.short, options: { fontSize: 10, color: C.accent4 } },
        ],
        { x: x + 0.7, y: y + 0.12, w: cw - 0.85, h: ch - 0.24, valign: "top", margin: 0, isTextBox: true, objectName: `Service ${i + 1} text` }
      );
    }
    s.addNotes(list.map((sv) => `${sv.title}: ${sv.short}`).join("\n"));
  }

  // 4 — Software catalogue
  pres.addSection({ title: "Програм хангамж" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Програм хангамж" });
    s.addText("Албан ёсны програм хангамж", { placeholder: "title" });
    const vendors = new Set(MONT_PAGES.map((p) => p.vendorSlug)).size;
    const lines = MONT_PAGES.reduce((n, p) => n + p.lines.length, 0);
    const chapters = Object.keys(CHAPTER_TITLES).length;
    const stats: [string, string][] = [
      [String(chapters), "бүлэг"],
      [String(vendors), "үйлдвэрлэгч"],
      [`${lines}`, "бүтээгдэхүүний шугам"],
    ];
    for (const [i, [v, l]] of stats.entries()) {
      const y = 1.3 + i * 1.1;
      addCard(s, deck, { x: M, y, w: 2.6, h: 0.95 }, `Stat ${i + 1}`, true);
      s.addText(
        [
          { text: v, options: { fontSize: 30, bold: true, color: C.accent2, breakLine: true } },
          { text: l, options: { fontSize: 11, color: C.accent6 } },
        ],
        { x: M + 0.25, y: y + 0.05, w: 2.2, h: 0.85, valign: "middle", margin: 0, isTextBox: true, objectName: `Stat ${i + 1} text` }
      );
    }
    const x0 = 3.45;
    const colW = (W - M - x0 - 0.3) / 2;
    Object.entries(CHAPTER_TITLES).forEach(([id, title], i) => {
      const names = [...new Set(MONT_PAGES.filter((p) => p.category === Number(id)).map((p) => p.vendorName))];
      const x = x0 + Math.floor(i / 4) * (colW + 0.3);
      const y = 1.3 + (i % 4) * 0.82;
      s.addText(
        [
          { text: `${String(i + 1).padStart(2, "0")}  ${title}`, options: { fontSize: 13, bold: true, color: C.text1, breakLine: true } },
          { text: names.slice(0, 5).join(", ") + (names.length > 5 ? "…" : ""), options: { fontSize: 10, color: C.accent4 } },
        ],
        { x, y, w: colW, h: 0.72, valign: "top", margin: 0, isTextBox: true, objectName: `Chapter ${id}` }
      );
    });
    s.addNotes("Каталогийн бүх бүтээгдэхүүнийг nuul.digital/software/catalog хаягаар үзэж, үнийн санал авна.");
  }

  // 5 — How we work
  pres.addSection({ title: "Ажлын арга барил" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Ажлын арга барил" });
    s.addText("Ажлын явц", { placeholder: "title" });
    addProcess(s, deck, processSteps.map((p) => ({ title: p.title, text: p.description })));
    s.addNotes(processSteps.map((p) => `${p.step}. ${p.title}: ${p.description}`).join("\n"));
  }

  // 6 — Values
  {
    const s = pres.addSlide({ masterName: LAYOUT.split, sectionTitle: "Ажлын арга барил" });
    addCoverImage(s, picture, { x: 0, y: 0, w: 3.85, h: H }, "Side picture", "Нүүл Дижитал");
    s.addText("Үнэт зүйлс", { placeholder: "title" });
    const x0 = 4.35;
    for (const [i, v] of values.slice(0, 4).entries()) {
      const y = 1.3 + i * 0.98;
      addIconBadge(s, deck, await icon(VALUE_ICON[i] ?? "check"), x0, y + 0.04, 0.46, C.accent1, `Value ${i + 1}`);
      s.addText(
        [
          { text: v.title, options: { fontSize: 14, bold: true, color: C.text1, breakLine: true } },
          { text: v.description, options: { fontSize: 11, color: C.accent4 } },
        ],
        { x: x0 + 0.65, y, w: W - M - x0 - 0.65, h: 0.88, valign: "top", margin: 0, isTextBox: true, objectName: `Value ${i + 1} text` }
      );
    }
    s.addNotes(values.map((v) => `${v.title}: ${v.description}`).join("\n"));
  }

  // 7 — Why us
  {
    const s = pres.addSlide({ masterName: LAYOUT.content, sectionTitle: "Ажлын арга барил" });
    s.addText("Яагаад Нүүл Дижитал", { placeholder: "title" });
    const items: [string, string, string][] = [
      ["badge-check", "Microsoft AI Cloud Partner Program", "Баталгаажсан түнш байгууллага."],
      ["shield-check", "Албан ёсны дистрибьютор", "Түншийн гэрээтэй, жинхэнэ лиценз, байгууллагын нэр дээр."],
      ["receipt", "Нэхэмжлэх ба И-баримт", "Төгрөгөөр, QPay эсвэл банкны шилжүүлгээр."],
      ["zap", "Нэг цэгээс бүгдийг", "Систем хөгжүүлэлт, дизайн, клауд, лицензийг нэг багаас."],
    ];
    const gap = 0.3;
    const cw = (W - 2 * M - gap * 3) / 4;
    for (const [i, [ic, t, d]] of items.entries()) {
      const x = M + i * (cw + gap);
      addCard(s, deck, { x, y: 1.35, w: cw, h: 2.75 }, `Reason ${i + 1} card`, true);
      addIconBadge(s, deck, await icon(ic), x + 0.25, 1.65, 0.6, C.accent1, `Reason ${i + 1}`);
      s.addText(
        [
          { text: t, options: { fontSize: 14, bold: true, color: C.background1, breakLine: true } },
          { text: d, options: { fontSize: 12, color: C.accent6 } },
        ],
        { x: x + 0.25, y: 2.45, w: cw - 0.5, h: 1.95, valign: "top", margin: 0, paraSpaceAfter: 6, isTextBox: true, objectName: `Reason ${i + 1} text` }
      );
    }
    s.addNotes(items.map(([, t, d]) => `${t}: ${d}`).join("\n"));
  }

  // 8 — Contact
  pres.addSection({ title: "Холбоо барих" });
  {
    const s = pres.addSlide({ masterName: LAYOUT.cover, sectionTitle: "Холбоо барих" });
    addCoverImage(s, picture, { x: 4.9, y: 0, w: W - 4.9, h: H }, "Closing picture", "Нүүл Дижитал");
    addBrand(s, deck, logo);
    s.addText("Хамтран ажиллая", {
      x: M, y: 1.2, w: 4.1, h: 0.7, fontSize: 30, bold: true, fontFace: "Arial", color: C.background1, margin: 0, isTextBox: true, objectName: "Closing title",
    });
    s.addText("Төсөл, лиценз, клауд дэд бүтцийн хэрэгцээгээ бидэнтэй хуваалцаарай.", {
      x: M, y: 1.95, w: 4.1, h: 0.75, fontSize: 14, color: C.accent6, valign: "top", margin: 0, isTextBox: true, objectName: "Closing text",
    });
    await addContacts(s, deck, load, 2.95);
    s.addNotes(`${siteConfig.phone} · ${siteConfig.email} · nuul.digital`);
  }

  return finish(deck);
}
