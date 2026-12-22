/**
 * Why an official licence — one source for the site, the quotation page, the
 * quotation email and the AI assistant, so every channel says the same thing.
 *
 * Keep every line true: no distributor name to buyers, no VAT wording (Nuul is
 * not a VAT payer yet — invoice + И-баримт instead), no named competitors, no
 * vendor-partner tier we do not hold. Microsoft AI Cloud Partner Program
 * verification was approved in Dec 2026; Adobe Certified Reseller (Adobe Partner
 * Connection) was approved on Dec 21, 2026 — always the full designation, never
 * "Adobe Partner" alone or words like exclusive/strategic/#1.
 */

export const OFFICIAL_PATH = "/software/official";

export const OFFICIAL_POINTS = [
  {
    title: "Танай байгууллагын нэр дээр",
    text: "Лиценз үйлдвэрлэгчийн системд (Microsoft 365 admin center, Adobe Admin Console, Autodesk Account, Kaspersky консол) танай байгууллагын нэрээр бүртгэгдэж, удирдах эрх танд байна.",
  },
  {
    title: "Албан ёсны сувгаар",
    text: "Үйлдвэрлэгчийн Монгол дахь албан ёсны дистрибьютороор, түншийн гэрээний дагуу нийлүүлнэ. Nuul Digital нь Adobe Certified Reseller бөгөөд Microsoft AI Cloud Partner Program-ын баталгаажсан түнш.",
  },
  {
    title: "Нэхэмжлэх, И-баримт, гэрээ",
    text: "Төсөв, худалдан авалт, тендер, аудитад шаардагдах баримт бичигтэй. Төлбөр төгрөгөөр.",
  },
  {
    title: "Хаагдахгүй, шинэчлэлт, дэмжлэгтэй",
    text: "Үйлдвэрлэгчийн шинэчлэлт, аюулгүй байдлын засвар, техникийн дэмжлэг хүчинтэй. Хугацаа дуусахаас өмнө сануулна.",
  },
] as const;

/** Official licence vs. the "too cheap" offers buyers find online. */
export const OFFICIAL_COMPARISON: { row: string; official: string; cheap: string }[] = [
  { row: "Хэний нэр дээр", official: "Танай байгууллага", cheap: "Ихэвчлэн өөр хүн, боловсролын эсвэл дундын бүртгэл" },
  { row: "Удирдах эрх", official: "Танд — хэрэглэгч нэмэх, хасах", cheap: "Худалдагчид үлддэг" },
  { row: "Хаагдах эрсдэл", official: "Үгүй", cheap: "Үйлдвэрлэгч илрүүлбэл хаагдаж, файл, өгөгдөлд хандах эрх алдагдана" },
  { row: "Нэхэмжлэх, И-баримт", official: "Тийм", cheap: "Ихэнхдээ үгүй" },
  { row: "Аудит, тендер", official: "Тэнцэнэ", cheap: "Тэнцэхгүй" },
  { row: "Үнэ", official: "Үйлдвэрлэгчийн албан үнэд суурилна", cheap: "Албан үнээс хэд дахин хямд — энэ нь өөрөө анхааруулах дохио" },
];

export const OFFICIAL_CHECKS = [
  { vendor: "Microsoft 365", how: "admin.microsoft.com → Billing → Your products хэсэгт танай байгууллагын нэр, захиалга харагдах ёстой." },
  { vendor: "Adobe", how: "adminconsole.adobe.com-д танай байгууллагын нэртэй консол байж, хэрэглэгчдийг та өөрөө нэмж хасах ёстой." },
  { vendor: "Autodesk", how: "manage.autodesk.com-д танай Team нэр харагдаж, Primary admin нь танай ажилтан байх ёстой." },
  { vendor: "Бүх лиценз", how: "Худалдагчаас нэхэмжлэх, И-баримт, лицензийн хугацаа, хэний нэр дээр бүртгэгдэхийг бичгээр аваарай." },
];

/** Short assurance for the quotation email (HTML, inline styles). */
export function officialLicenceEmailHtml(siteUrl: string): string {
  return `<div style="border:1px solid #d1fae5;background:#ecfdf5;border-radius:10px;padding:12px 16px;margin:16px 0;font-size:13px;color:#064e3b">
    <strong style="font-size:14px">✓ Албан ёсны лиценз</strong>
    <ul style="margin:6px 0 0;padding-left:18px">
      ${OFFICIAL_POINTS.map((p) => `<li><strong>${p.title}.</strong> ${p.text}</li>`).join("")}
    </ul>
    <p style="margin:8px 0 0">Албан үнээс хэт хямд санал ирвэл <a href="${siteUrl}${OFFICIAL_PATH}" style="color:#047857">ялгааг энд уншаарай</a>.</p>
  </div>`;
}

/** Rules for the AI sales assistant. */
export const OFFICIAL_ASSISTANT_RULES = `АЛБАН ЁСНЫ ЛИЦЕНЗ:
- Бидний бүх лиценз албан ёсны: танай байгууллагын нэр дээр үйлдвэрлэгчийн системд бүртгэгдэнэ, удирдах эрх харилцагчид, нэхэмжлэх ба И-баримттай, үйлдвэрлэгчийн дэмжлэгтэй.
- Хэрэглэгч "өөр газар хамаагүй хямд байна" гэвэл өрсөлдөгчийг нэрлэж, муулахгүй. Албан үнээс хэт хямд лиценз ихэвчлэн өөр хүний/боловсролын/дундын бүртгэл байж, хаагдах, аудитад тэнцэхгүй эрсдэлтэйг эелдгээр тайлбарлаж, ${OFFICIAL_PATH} хуудсыг санал болго.
- Үнээ буулгана гэж амлахгүй. Дистрибьюторын нэр хэлэхгүй — "албан ёсны дистрибьютор" гэж л хэл. НӨАТ гэж хэлэхгүй — "нэхэмжлэх, И-баримт" гэж хэл.`;
