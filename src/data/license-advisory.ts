/**
 * Licensing playbooks: what to ask the buyer, and what the vendor's own
 * licensing rules say, for the vendors Nuul sells most.
 *
 * Two kinds of knowledge live here and they are kept apart on purpose:
 *  - `rules`: facts from the vendor's official licensing pages (each with its
 *    source link), checked December 2026. They are the "эрх бүхий байгууллага"
 *    side of the advice and must be re-checked when a vendor changes terms.
 *  - `ladders`: how editions step up, so the advisor can offer a cheaper and a
 *    fuller alternative to whatever the buyer asked for.
 * The distributor's (MONT) sales guidance stays in src/data/mont-catalog.json
 * and is merged in by lib/licensing/advisor.ts.
 *
 * Pure data — imported by the public request form (questions only) and the
 * admin advisor (everything).
 */

export const ADVISORY_CHECKED = "2026-12-02";

export type CollectQuestion = {
  key: string;
  label: string;
  type: "select" | "number" | "text" | "yesno";
  options?: string[];
  hint?: string;
};

export type LicensingRule = {
  title: string;
  text: string;
  source: { label: string; url: string };
};

export type VendorPlaybook = {
  slug: string;
  name: string;
  /** Extra questions the public form asks when this vendor is in the request. */
  collect: CollectQuestion[];
  /** Vendor's official licensing rules worth knowing before quoting. */
  rules: LicensingRule[];
  /** Edition ladders, cheapest first. Names match src/data/license-guide.ts. */
  ladders: string[][];
  /** How the term choice changes the deal, for the variants table. */
  terms: { label: string; note: string }[];
};

const YES_NO = ["Тийм", "Үгүй", "Мэдэхгүй"];

export const PLAYBOOKS: VendorPlaybook[] = [
  {
    slug: "microsoft",
    name: "Microsoft",
    collect: [
      {
        key: "email",
        label: "Одоо имэйлээ юу ашиглаж байна вэ?",
        type: "select",
        options: ["Gmail / Google Workspace", "Өөрийн сервер (Exchange г.м.)", "Microsoft 365 аль хэдийн бий", "Хостингийн имэйл", "Байгууллагын имэйлгүй"],
      },
      {
        key: "desktopOffice",
        label: "Компьютерт Word, Excel, Outlook суулгаж ашиглах шаардлагатай юу?",
        type: "yesno",
        options: YES_NO,
        hint: "Үгүй бол веб/утасны Office хангалттай — хямд багц тохирно.",
      },
      {
        key: "security",
        label: "Компьютер, утсыг төвлөрсөн удирдах, халдлагаас хамгаалах хэрэгтэй юу?",
        type: "yesno",
        options: YES_NO,
        hint: "Intune, Defender — Business Premium-д багтдаг.",
      },
    ],
    rules: [
      {
        title: "300 хэрэглэгчийн хязгаар",
        text:
          "Business Basic, Standard, Premium болон Apps for business нь нэг байгууллагад (tenant) дээд тал нь 300 хэрэглэгчтэй. 300-аас олон бол Enterprise (E3/E5) багц руу шилжинэ.",
        source: { label: "microsoft.com — Business Premium", url: "https://www.microsoft.com/en-us/microsoft-365/business/microsoft-365-business-premium" },
      },
      {
        title: "Холимог лиценз",
        text:
          "300 Business Premium + үлдсэн хэрэглэгчид E3/E5 гэж холих нь дэмжигдэнэ; бүгдийг Enterprise руу шилжүүлэх албагүй. Гэхдээ Business Premium хэрэглэгчид E3/E5-ийн тусгай боломжийг авахгүй.",
        source: { label: "Microsoft Q&A", url: "https://learn.microsoft.com/en-us/answers/questions/5633445/if-i-have-tenant-with-350-users-is-it-compliant-to" },
      },
      {
        title: "Defender-ийн холимог хориг",
        text:
          "Business Premium-д багтдаг Defender for Business нь Defender for Endpoint Plan 2 (E5 Security)-той нэг tenant дотор холих лицензийг дэмждэггүй.",
        source: { label: "Microsoft Learn — Business Premium FAQ", url: "https://learn.microsoft.com/en-us/microsoft-365/business-premium/microsoft-365-business-faqs" },
      },
      {
        title: "Компьютерт суулгах Office",
        text:
          "Business Standard, Business Premium, Apps for business нь компьютерт суулгаж офлайн ашиглах Office апптай. Business Basic нь зөвхөн веб, утасны хувилбартай.",
        source: { label: "microsoft.com — Business Premium", url: "https://www.microsoft.com/en-us/microsoft-365/business/microsoft-365-business-premium" },
      },
    ],
    ladders: [
      ["Microsoft 365 Business Basic", "Microsoft 365 Business Standard", "Microsoft 365 Business Premium"],
      ["Office 365 E1", "Office 365 E3", "Microsoft 365 E3", "Microsoft 365 E5"],
      ["Exchange Online Plan 1", "Exchange Online Plan 2"],
      ["Windows Server 2025 Standard", "Windows Server 2025 Datacenter"],
      ["SQL Server 2022 Standard", "SQL Server 2022 Enterprise"],
      ["Visio Plan 1", "Visio Plan 2"],
      ["Project Plan 1", "Project Plan 3", "Project Plan 5"],
      ["Office Home & Business 2024", "Office LTSC Standard 2024", "Office LTSC Professional Plus 2024"],
    ],
    terms: [
      { label: "1 жил, жилээр төлөх", note: "Ихэнх байгууллагад тохиромжтой; жилийн дунд хэрэглэгч хасах боломжгүй." },
      { label: "1 жил, сар бүр төлөх", note: "Мөнгөн урсгалд амар; жилийн амлалт хэвээр." },
      { label: "Сар бүр (цуцлах боломжтой)", note: "Хамгийн уян хатан, нэгжийн үнэ өндөр — түр ажилтанд." },
    ],
  },
  {
    slug: "adobe",
    name: "Adobe",
    collect: [
      {
        key: "work",
        label: "Голчлон ямар ажилд ашиглах вэ?",
        type: "select",
        options: ["График дизайн, хэвлэл", "Видео эвлүүлэг", "Зураг засвар", "PDF, баримт бичиг, гарын үсэг", "Олон төрлийн (бүх апп)"],
      },
      {
        key: "adminEmail",
        label: "Adobe Admin Console-ын админ болох хүний имэйл",
        type: "text",
        hint: "Лиценз энэ имэйлээр удирдагдана.",
      },
      {
        key: "threeYear",
        label: "3 жилийн тогтмол үнэтэй гэрээ сонирхож байна уу? (10+ лиценз)",
        type: "yesno",
        options: YES_NO,
      },
    ],
    rules: [
      {
        title: "Нэрлэсэн хэрэглэгч",
        text:
          "VIP Marketplace-ийн үндсэн лиценз нь нэрлэсэн хэрэглэгчийнх: хүн бүрт нэг лиценз. Нэг лицензийг хоёр төхөөрөмж дээр идэвхжүүлж болно.",
        source: { label: "Adobe — VIP Marketplace offerings", url: "https://helpx.adobe.com/business/teams/vip-marketplace/offerings/all-segements-offerings.html" },
      },
      {
        title: "Хөнгөлөлтийн түвшин",
        text: "Лицензийн тооноос хамааран хөнгөлөлтийн түвшин тогтоно: 1–9 (1-р), 10–49 (2-р), 50–99 (3-р), 100+ (4-р түвшин).",
        source: { label: "Adobe — VIP Marketplace discount levels", url: "https://helpx.adobe.com/au/business/enterprise/vip/marketplace-volume-discount.html" },
      },
      {
        title: "3 жилийн амлалт (3YC)",
        text: "3 жилийн турш тогтмол түншийн үнээр авах боломжтой; хамгийн багадаа 10 лиценз амлана.",
        source: { label: "Adobe — VIP Marketplace discount levels", url: "https://helpx.adobe.com/ae_en/enterprise/vip/marketplace-volume-discount.html" },
      },
      {
        title: "Нэмэлт лиценз ба ойн өдөр",
        text:
          "Admin Console-оос нэмсэн лицензийн захиалгыг реселлер 7 хоногийн дотор Adobe-д оруулах ёстой, эс бөгөөс Adobe лицензийг хасна. Хугацааны дундуур нэмсэн лиценз гэрээний ойн өдөртэй хамт дуусна.",
        source: { label: "Adobe — Adding and deploying licenses", url: "https://helpx.adobe.com/au/business/enterprise/vip/marketplace-add-deploy-licenses.html" },
      },
      {
        title: "Хэрэглэгчийн улс",
        text: "Лицензийг багийн гишүүд оршин суугаа улсад зориулж худалдан авна.",
        source: { label: "Adobe — Adding and deploying licenses", url: "https://helpx.adobe.com/ph_fil/business/enterprise/vip/marketplace-add-deploy-licenses.html" },
      },
    ],
    ladders: [
      ["Acrobat Standard", "Acrobat Pro"],
      ["Photoshop", "Creative Cloud Pro (бүх апп)"],
      ["Illustrator", "Creative Cloud Pro (бүх апп)"],
      ["InDesign", "Creative Cloud Pro (бүх апп)"],
      ["Premiere Pro", "Creative Cloud Pro (бүх апп)"],
      ["After Effects", "Creative Cloud Pro (бүх апп)"],
    ],
    terms: [
      { label: "1 жил (Teams/VIP)", note: "Стандарт сонголт; хугацааны дундуур нэмсэн лиценз ойн өдөртэй хамт дуусна." },
      { label: "3 жил (VIP 3YC)", note: "10+ лиценз амлавал 3 жил тогтмол үнэ — төсвөө урьдчилан төлөвлөнө." },
    ],
  },
  {
    slug: "autodesk",
    name: "Autodesk",
    collect: [
      {
        key: "dailyUsers",
        label: "Өдөр бүр ашиглах хүний тоо",
        type: "number",
      },
      {
        key: "occasional",
        label: "Хааяа (сард хэдхэн өдөр) ашиглах хүмүүс бий юу?",
        type: "yesno",
        options: YES_NO,
        hint: "Тийм бол Flex (токен) хувилбар хэмнэлттэй байж болно.",
      },
      {
        key: "accountEmail",
        label: "Autodesk данс эзэмших админы имэйл",
        type: "text",
      },
    ],
    rules: [
      {
        title: "Нэрлэсэн хэрэглэгчийн захиалга",
        text:
          "Autodesk-ийн лиценз бүр нэрлэсэн хэрэглэгчид оноогдсон хугацаат захиалга. Серийн дугаартай хуучин лиценз болон олон хэрэглэгчийн захиалга зогссон.",
        source: { label: "Autodesk — Licensing options", url: "https://www.autodesk.com/ae/licensing/overview" },
      },
      {
        title: "Standard ба Premium план",
        text:
          "Бүх захиалгад Standard план багтдаг. Premium план руу шилжихэд Premium-д хамрагдах бүтээгдэхүүн дээр дор хаяж 10 захиалга хэрэгтэй, захиалга тутамд жилд ойролцоогоор US$200 нэмэгдэнэ. 3 жилийн Standard эсвэл Premium планд 10% хөнгөлөлт бий.",
        source: { label: "Autodesk — Plans", url: "https://www.autodesk.com/hk/maintenance-plan" },
      },
      {
        title: "Flex — өдрийн тариф",
        text: "Flex-ээр урьдчилж худалдаж авсан токеноор бүтээгдэхүүнийг өдрийн тарифаар ашиглана; хааяа ашиглагчдад тохиромжтой. Захиалга ба Flex-ийг хамт хэрэглэж болно.",
        source: { label: "Autodesk — Subscriptions and licenses", url: "https://www.autodesk.com/learn/ondemand/course/be-more-efficient-as-an-autodesk-account-administrator/unit/2quOKZyxGtJfV9PsneTr9l" },
      },
      {
        title: "Офлайн ажиллах",
        text: "Нэрлэсэн хэрэглэгчийн лицензээр 30 хоног хүртэл интернэтгүй ажиллаж болно; анх ашиглахдаа интернэт шаардлагатай.",
        source: { label: "Autodesk — Named user licensing FAQ", url: "https://autodesk.com/hk/support/account/admin/plans/licensing-authorization" },
      },
    ],
    ladders: [
      ["AutoCAD LT", "AutoCAD (бүрэн)", "AEC Collection"],
      ["Revit LT", "Revit", "AEC Collection"],
      ["Civil 3D", "AEC Collection"],
      ["Inventor Professional", "Product Design & Manufacturing Collection"],
      ["3ds Max", "Media & Entertainment Collection"],
      ["Maya", "Media & Entertainment Collection"],
    ],
    terms: [
      { label: "1 жил", note: "Стандарт сонголт." },
      { label: "3 жил", note: "Standard/Premium план 3 жилээр 10% хөнгөлөлттэй." },
      { label: "Сар бүр", note: "Богино төсөлд; нэгжийн үнэ өндөр." },
    ],
  },
  {
    slug: "kaspersky",
    name: "Kaspersky",
    collect: [
      { key: "pcs", label: "Компьютер (Windows/Mac) тоо", type: "number" },
      { key: "servers", label: "Серверийн тоо", type: "number" },
      { key: "mobiles", label: "Хамгаалах гар утасны тоо", type: "number" },
      {
        key: "level",
        label: "Ямар түвшний хамгаалалт хэрэгтэй вэ?",
        type: "select",
        options: ["Үндсэн хамгаалалт (вирус, вэб, имэйл)", "Халдлагыг илрүүлж хариу арга хэмжээ авах (EDR)", "Бүрэн хяналт, SOC баг (XDR)", "Мэдэхгүй — зөвлөгөө хэрэгтэй"],
      },
      {
        key: "console",
        label: "Удирдлагын консол",
        type: "select",
        options: ["Клауд (сервер шаардлагагүй)", "Өөрийн сервер дээр", "Мэдэхгүй"],
      },
    ],
    rules: [
      {
        title: "Kaspersky Next-ийн түвшнүүд",
        text: "Kaspersky Next нь EDR Foundations, EDR Optimum, XDR Expert гэсэн гурван үндсэн түвшинтэй; дээд түвшин бүр доод түвшний боломжийг агуулна.",
        source: { label: "Kaspersky — Next key features", url: "https://support.kaspersky.com/help/NextPro/1.0/en-US/144165.htm" },
      },
      {
        title: "Хэрэглэгчийн лиценз = 1 компьютер + 2 утас",
        text: "EDR Foundations болон EDR Optimum-ийн нэг хэрэглэгчийн лицензийг 1 PC/Mac, 2 гар утсанд хэрэглэнэ.",
        source: { label: "Kaspersky — Licences and minimum devices", url: "https://support.kaspersky.com/KSC/CloudConsole/fr-FR/195507.htm" },
      },
      {
        title: "Худалдан авах суваг",
        text: "EDR Foundations, EDR Optimum онлайнаар зарагддаг; XDR Optimum, EDR Expert, XDR Expert-ийг үйлдвэрлэгчтэй холбогдож авна — үнийг дистрибьютороос заавал асууна.",
        source: { label: "kaspersky.com — Kaspersky Next", url: "https://www.kaspersky.com/next?ignoreredirects=true" },
      },
    ],
    ladders: [["Kaspersky Next EDR Foundations", "Kaspersky Next EDR Optimum", "Kaspersky Next XDR Expert"]],
    terms: [
      { label: "1 жил", note: "Стандарт." },
      { label: "2 жил", note: "Жил тутмын үнэ бага зэрэг буурна — MONT-оор баталгаажуулна." },
      { label: "3 жил", note: "Урт хугацааны төсөвт; үнийг MONT-оор баталгаажуулна." },
    ],
  },
];

export const playbookFor = (slug: string | null | undefined): VendorPlaybook | undefined =>
  PLAYBOOKS.find((p) => p.slug === slug);

/* ---------------- What the buyer tells us about their setup ---------------- */

export const DEPLOYMENT_OPTIONS = ["Клауд", "Өөрийн сервер (on-premise)", "Холимог", "Мэдэхгүй"];
export const BUDGET_OPTIONS = ["5 сая ₮ хүртэл", "5–20 сая ₮", "20–50 сая ₮", "50 сая ₮-өөс дээш", "Тодорхойгүй"];
export const DOCUMENT_OPTIONS = [
  "Нэхэмжлэх",
  "Гэрээ",
  "И-баримт",
  "Албан бланк дээрх үнийн санал",
  "Дилерийн эрхийн бичиг (тендерт)",
  "Техникийн тодорхойлолт",
];

/** Environment and procurement facts the buyer gives on the request form. */
export type RequestProfile = {
  employees?: number;
  current?: string;
  deployment?: string;
  budget?: string;
  documents?: string[];
  setupHelp?: string;
  /** Answers to the vendor playbook questions: { microsoft: { desktopOffice: "Тийм" } } */
  vendor?: Record<string, Record<string, string>>;
};

export function readProfile(raw: unknown): RequestProfile | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return raw as RequestProfile;
}

/** Lines for e-mails and the admin, in the order a salesperson reads them. */
export function profileLines(p: RequestProfile | null): [string, string][] {
  if (!p) return [];
  const out: [string, string][] = [];
  if (p.employees) out.push(["Нийт ажилтан", String(p.employees)]);
  if (p.current) out.push(["Одоо ашиглаж буй", p.current]);
  if (p.deployment) out.push(["Байршуулалт", p.deployment]);
  if (p.budget) out.push(["Төсөв", p.budget]);
  if (p.setupHelp) out.push(["Суулгалт, тохиргоо", p.setupHelp]);
  if (p.documents?.length) out.push(["Шаардлагатай баримт", p.documents.join(", ")]);
  for (const [slug, answers] of Object.entries(p.vendor ?? {})) {
    const pb = playbookFor(slug);
    for (const [k, v] of Object.entries(answers)) {
      if (!v) continue;
      const q = pb?.collect.find((c) => c.key === k);
      out.push([`${pb?.name ?? slug}: ${q?.label ?? k}`, v]);
    }
  }
  return out;
}
