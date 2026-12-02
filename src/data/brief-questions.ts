/**
 * The questions a senior consultant asks before scoping a website, system or
 * app — chosen per brief, phrased so the client sees we know the work.
 *
 * Each question says WHY we ask (the client learns something and answers
 * better) and, where we have one, OUR RECOMMENDATION (the professional default
 * they can simply accept). Answers are stored as structured data on the brief
 * and reused: in the development prompt, in the admin view and in the
 * per-question statistics that tell us which answers are typical.
 *
 * Pure module — safe on client and server.
 */
import { parseSpec } from "@/lib/dev-prompt";

export type BriefQuestionKind = "text" | "choice" | "multi";

export type BriefLike = {
  services: string[];
  projectTypes: string[];
  features: string[];
  about: string;
  goal: string;
  audience?: string | null;
  references: string[];
  hasLogo?: boolean | null;
  hosting?: boolean | null;
  domainStatus?: string | null;
  domainName?: string | null;
  timeline?: string | null;
  budget?: string | null;
  notes?: string | null;
  needsAuth?: boolean | null;
};

export type BriefQuestion = {
  id: string;
  topic: string;
  text: string;
  why: string;
  kind: BriefQuestionKind;
  options?: string[];
  /** Free-text box under the choices ("нэрийг бичнэ үү" etc.). */
  allowOther?: boolean;
  placeholder?: string;
  recommend?: string;
  /** 1 = needed to scope and price; 2 = needed to build; 3 = good to know. */
  priority: 1 | 2 | 3;
  /** Does the question apply to this brief? */
  when?: (b: BriefLike, c: Ctx) => boolean;
  /** Is it already answered by the brief itself? */
  known?: (b: BriefLike, c: Ctx) => boolean;
};

type Ctx = {
  ecommerce: boolean;
  booking: boolean;
  system: boolean;
  mobile: boolean;
  chatbot: boolean;
  website: boolean;
  auth: boolean;
  i18n: boolean;
  api: boolean;
  redo: boolean;
  intl: boolean;
  notes: string;
  spec: ReturnType<typeof parseSpec>["spec"];
};

const has = (xs: string[], re: RegExp) => xs.some((x) => re.test(x));

export function briefContext(b: BriefLike): Ctx {
  const all = [...b.services, ...b.projectTypes];
  return {
    ecommerce: has(all, /e-?commerce|дэлгүүр/i) || has(b.features, /QPay|Захиалгын систем/i),
    booking: has(b.features, /Цаг захиалга/i),
    // "E-commerce систем" is a shop, not an internal system — match the automation
    // service or an existing system being improved.
    system: has(b.services, /автоматжуулалт/i) || has(b.projectTypes, /систем/i),
    mobile: has(all, /мобайл|апп/i),
    chatbot: has(all, /чатбот/i) || has(b.features, /чатбот/i),
    website: has(all, /вэб|сайт|UI\/UX|брэнд/i) || all.length === 0,
    auth: b.needsAuth === true || has(b.features, /бүртгэл|нэвтрэлт/i),
    i18n: has(b.features, /Олон хэл/i),
    api: has(b.features, /API|холболт/i),
    redo: has(b.projectTypes, /шинэчил|сайжруул/i),
    intl: /олон улс|экспорт|импорт|гадаад|international|export/i.test(`${b.about} ${b.goal} ${b.audience ?? ""}`),
    notes: b.notes ?? "",
    spec: parseSpec(b.notes).spec,
  };
}

const BUDGETS = ["5 сая ₮ хүртэл", "5 – 15 сая ₮", "15 – 50 сая ₮", "50 сая ₮-с дээш"];

export const BRIEF_QUESTIONS: BriefQuestion[] = [
  // ── Зорилго ─────────────────────────────────────────────────────────────
  {
    id: "goal_kpi",
    topic: "Зорилго",
    text: "Төсөл амжилттай болсныг 6 сарын дараа ямар үзүүлэлтээр хэмжих вэ?",
    why: "Хэмжих үзүүлэлт тодорхой бол бид функц бүрийн ач холбогдлыг зөв эрэмбэлж, эхний хувилбарыг шаардлагагүй зүйлээр ачаалахгүй.",
    kind: "text",
    placeholder: "Жишээ: сард 300 онлайн захиалга авах; утасны дуудлагыг 30% бууруулах; сард 50 шинэ харилцагчийн хүсэлт",
    priority: 1,
  },
  {
    id: "decision",
    topic: "Зорилго",
    text: "Төслийн шийдвэрийг хэн гаргаж, үе шат бүрийг хэн батлах вэ?",
    why: "Дизайн, тест, хүлээлгэн өгөх үе шат бүрийн баталгаажуулалтын хуваарийг үүнд тааруулдаг. Баталгаажуулалт удах нь хугацаа сунжрах түгээмэл шалтгаан.",
    kind: "choice",
    options: ["Би өөрөө шийднэ", "Захирал / удирдлага батална", "Хэлтэс, баг хамтран шийднэ", "Тендер / худалдан авалтын журмаар"],
    priority: 2,
  },
  {
    id: "deadline_reason",
    topic: "Зорилго",
    text: "Хугацааг тодорхой үйл явдалтай уялдуулсан уу?",
    why: "Хатуу огноо байвал эхний ажиллах хувилбарыг (MVP) түүнд тааруулж, бусад функцийг дараагийн шатанд шилжүүлнэ.",
    kind: "text",
    placeholder: "Жишээ: 3-р сарын 1-нд шинэ салбар нээгдэнэ; тендерийн материалд хэрэгтэй",
    priority: 2,
    when: (b) => Boolean(b.timeline && !/уян/i.test(b.timeline)),
  },

  // ── Хэрэглэгч ───────────────────────────────────────────────────────────
  {
    id: "audience_detail",
    topic: "Хэрэглэгч",
    text: "Таны гол хэрэглэгчид хэн бэ, тэд ихэвчлэн юугаар хандах вэ?",
    why: "Гар утаснаас түлхүү хандах эсэх, хэрэглэгчийн нас, хэл зэргээс дизайн, үсгийн хэмжээ, төлбөрийн арга, хуудасны бүтэц шийдэгддэг.",
    kind: "text",
    placeholder: "Жишээ: 25–45 насны эмэгтэйчүүд, 80% нь гар утсаар Facebook-оос орж ирдэг",
    priority: 1,
    known: (b) => Boolean(b.audience && b.audience.length > 25),
  },

  {
    id: "intl_scope",
    topic: "Хэрэглэгч",
    text: "Аль улсуудад борлуулах вэ? Ямар валют, хэлээр, ямар хүргэлт, гаалийн нөхцөлтэй байх вэ?",
    why: "Олон улсын худалдаанд валютын ханш, олон улсын картаар төлөх, хэл, гаалийн баримт, гадаад хүргэлтийн үнэ зэрэг нь системийн бүтцийг үндсээр нь өөрчилдөг.",
    kind: "text",
    placeholder: "Жишээ: Хятад, Солонгос руу; USD, юань; Англи, Хятад хэл; DHL-ээр; B2B бөөний захиалга",
    priority: 1,
    when: (_b, c) => c.intl,
  },
  // ── Системийн тайлбар (spec) ────────────────────────────────────────────
  {
    id: "spec_users",
    topic: "Систем",
    text: "Системийг хэн хэрэглэх вэ — гаднын хэрэглэгч болон танай ажилтнууд, тус бүр хэдэн хүн?",
    why: "Хэрэглэгчийн төрөл бүрт тусдаа эрх, дэлгэц, мэдэгдэл хэрэгтэй. Энэ нь системийн цар хүрээг хамгийн их тодорхойлдог.",
    kind: "text",
    placeholder: "Жишээ: худалдан авагчид; 3 менежер (зөвхөн захиалга); 1 нярав (үлдэгдэл); 1 админ (бүгд)",
    priority: 1,
    when: (_b, c) => c.system || c.ecommerce || c.booking || c.mobile,
    known: (_b, c) => Boolean(c.spec.users?.trim()),
  },
  {
    id: "spec_flows",
    topic: "Систем",
    text: "Хамгийн чухал 2–3 үйлдлийг эхнээс нь дуустал алхам алхмаар бичнэ үү.",
    why: "Үйлдлийн урсгал нь дизайн, мэдэгдэл, төлөв (статус) бүрийн үндэс. Алхмууд тодорхой бол алдаатай тооцоо, дахин хийлт эрс багасна.",
    kind: "text",
    placeholder: "Жишээ: Хэрэглэгч бараа сонгоно → сагсална → QPay-ээр төлнө → менежерт мэдэгдэл → хүргэлт → «хүргэгдсэн» төлөв",
    priority: 1,
    when: (_b, c) => c.system || c.ecommerce || c.booking || c.mobile,
    known: (_b, c) => Boolean(c.spec.flows?.trim()),
  },
  {
    id: "spec_must",
    topic: "Систем",
    text: "Эхний хувилбарт ЗААВАЛ байх 3 зүйл юу вэ? Бусдыг дараагийн шатанд хийж болно.",
    why: "Эрэмбэ тодорхой бол төсөвт багтаан хурдан ашиглалтад оруулж, бодит хэрэглээний дагуу дараагийн шатыг төлөвлөнө.",
    kind: "text",
    placeholder: "Жишээ: 1) онлайн захиалга 2) QPay төлбөр 3) менежерийн самбар",
    recommend: "Бид эхний хувилбарыг 4–8 долоо хоногт ашиглалтад оруулахаар төлөвлөхийг зөвлөдөг.",
    priority: 1,
    when: (_b, c) => c.system || c.ecommerce || c.booking || c.mobile,
    known: (_b, c) => Boolean(c.spec.mustHave?.trim()),
  },

  // ── Одоогийн байдал ─────────────────────────────────────────────────────
  {
    id: "current_process",
    topic: "Одоогийн байдал",
    text: "Одоо энэ ажлыг яг яаж хийж байна вэ, хамгийн их цаг алддаг хэсэг нь аль вэ?",
    why: "Одоогийн процессыг ойлгосноор автоматжуулалтыг хамгийн их үр өгөх хэсгээс эхлүүлж, ажилтнуудад танил байдлаар зохион бүтээнэ.",
    kind: "text",
    placeholder: "Жишээ: захиалгыг Messenger-ээр авч Excel-д бичдэг, өдөр бүр 2 цаг үлдэгдэл тулгадаг",
    priority: 1,
    when: (_b, c) => c.system || c.redo,
  },
  {
    id: "migration",
    topic: "Одоогийн байдал",
    text: "Хуучин сайт, системээс шилжүүлэх өгөгдөл бий юу, хэр хэмжээтэй вэ?",
    why: "Өгөгдөл шилжүүлэлт (бараа, харилцагч, түүх) нь тусдаа ажил. Хэмжээ, хэлбэрийг нь эрт мэдвэл тооцоонд зөв тусгана.",
    kind: "choice",
    options: ["Шилжүүлэх өгөгдөл байхгүй", "Бага (Excel, хэдэн зуун мөр)", "Их (мянга гаруй мөр, хэд хэдэн хүснэгт)", "Хуучин системийн өгөгдлийн сан бий"],
    priority: 2,
    when: (_b, c) => c.redo || c.system,
  },
  {
    id: "roles_reports",
    topic: "Одоогийн байдал",
    text: "Удирдлагад ямар тайлан, ямар давтамжтай хэрэгтэй вэ?",
    why: "Тайлан хэрэгтэй өгөгдлийг эхнээс нь зөв бүртгэх ёстой; дараа нь нэмэхэд хуучин мэдээлэл дутуу байдаг.",
    kind: "text",
    placeholder: "Жишээ: өдрийн борлуулалт, сарын ашиг, менежер тус бүрийн гүйцэтгэл",
    priority: 2,
    when: (_b, c) => c.system || c.ecommerce,
  },

  // ── Онлайн худалдаа ─────────────────────────────────────────────────────
  {
    id: "sku_count",
    topic: "Онлайн худалдаа",
    text: "Хэдэн бараа байх вэ? Өнгө, хэмжээ зэрэг хувилбартай юу?",
    why: "Барааны тоо нь импорт, хайлт, шүүлтүүр, агуулахын бүтэц болон зураг бэлтгэх ажлын хэмжээг тодорхойлно.",
    kind: "choice",
    options: ["50 хүртэл", "50 – 500", "500 – 5,000", "5,000-с дээш"],
    allowOther: true,
    placeholder: "Хувилбарын тухай (жишээ: өнгө, размертай)",
    priority: 1,
    when: (_b, c) => c.ecommerce,
  },
  {
    id: "stock_source",
    topic: "Онлайн худалдаа",
    text: "Барааны үлдэгдэл, үнийг одоо хаана хөтөлдөг вэ?",
    why: "Холболт хийх эсэхийг шийдэж, нэг барааг хоёр газар давхар бүртгэх, онлайнаар дууссан бараа зарагдах эрсдэлээс сэргийлнэ.",
    kind: "choice",
    options: ["Excel / гараар", "Нягтлан бодох бүртгэл эсвэл ERP программ", "POS (касс) систем", "Хөтөлдөггүй"],
    allowOther: true,
    placeholder: "Программын нэр (жишээ: Acolous, Ачит, Odoo)",
    priority: 1,
    when: (_b, c) => c.ecommerce,
  },
  {
    id: "payments",
    topic: "Онлайн худалдаа",
    text: "Ямар төлбөрийн хэлбэр хүлээн авах вэ?",
    why: "Төлбөрийн хэлбэр бүр тусдаа гэрээ, холболт шаарддаг (QPay merchant, банкны гэрээ). Эрт мэдвэл гэрээний ажлыг зэрэг эхлүүлнэ.",
    kind: "multi",
    options: ["QPay", "SocialPay", "Банкны карт (Visa / Mastercard)", "Дансаар шилжүүлэх", "Хүргэлтээр бэлнээр"],
    recommend: "QPay + дансаар шилжүүлэх нь Монголд хамгийн өргөн хэрэглэгддэг, хурдан эхлэх хослол.",
    priority: 1,
    when: (_b, c) => c.ecommerce,
  },
  {
    id: "delivery",
    topic: "Онлайн худалдаа",
    text: "Хүргэлтийг хэрхэн зохион байгуулах вэ?",
    why: "Хүргэлтийн бүс, үнийн дүрэм, захиалгын төлөвийн дарааллыг системд яг танай ажлын дагуу тохируулна.",
    kind: "multi",
    options: ["Өөрсдийн хүргэлттэй", "Хүргэлтийн компаниар", "Очиж авна", "Орон нутаг руу хүргэнэ"],
    allowOther: true,
    placeholder: "Хүргэлтийн компанийн нэр, үнийн дүрэм",
    priority: 1,
    when: (_b, c) => c.ecommerce,
  },
  {
    id: "ebarimt",
    topic: "Онлайн худалдаа",
    text: "Захиалга бүрт И-баримт автоматаар гаргах шаардлагатай юу?",
    why: "И-баримтын холболт (PosAPI) нь бүртгэл, туршилт шаарддаг тул төлөвлөгөөнд эрт оруулах хэрэгтэй.",
    kind: "choice",
    options: ["Тийм, автоматаар", "Гараар гаргана", "Шаардлагагүй"],
    priority: 2,
    when: (b, c) => c.ecommerce && !has(b.features, /И-баримт/i),
  },
  {
    id: "legal",
    topic: "Онлайн худалдаа",
    text: "Үйлчилгээний нөхцөл, нууцлалын бодлого, буцаалтын журам бэлэн үү?",
    why: "Онлайн төлбөр, хувийн мэдээлэл авдаг сайтад эдгээр баримт заавал байх ёстой; төлбөрийн үйлчилгээ үзүүлэгчид ч шаарддаг.",
    kind: "choice",
    options: ["Бэлэн", "Хэсэгчлэн бэлэн", "Бэлтгэхэд туслах хэрэгтэй"],
    priority: 3,
    when: (_b, c) => c.ecommerce || c.auth,
  },

  // ── Цаг захиалга ────────────────────────────────────────────────────────
  {
    id: "booking_rules",
    topic: "Цаг захиалга",
    text: "Цаг захиалгын дүрмийг тодруулна уу: хэдэн ажилтан/өрөө, үйлчилгээ тус бүрийн үргэлжлэх хугацаа, урьдчилгаа төлбөр, цуцлах нөхцөл.",
    why: "Давхар захиалга, сул цаг, ирэхгүй үйлчлүүлэгчийн асуудлыг эдгээр дүрмээр шийддэг.",
    kind: "text",
    placeholder: "Жишээ: 4 эмч, үзлэг 30 мин, 20% урьдчилгаа, 24 цагийн өмнө цуцалбал буцаана",
    recommend: "Захиалгаас 24 цагийн өмнө SMS сануулга илгээх нь ирэхгүй үйлчлүүлэгчийг мэдэгдэхүйц бууруулдаг.",
    priority: 1,
    when: (_b, c) => c.booking,
  },

  // ── Гар утасны апп ──────────────────────────────────────────────────────
  {
    id: "platforms",
    topic: "Гар утасны апп",
    text: "Ямар платформ дээр гаргах вэ?",
    why: "Платформын тоо нь хөгжүүлэлт, тест, дэлгүүрт байршуулах ажлын хэмжээг шууд тодорхойлно.",
    kind: "multi",
    options: ["iOS (iPhone)", "Android", "Вэб хувилбар"],
    recommend: "Нэг кодоор iOS, Android хоёуланд гаргах (cross-platform) нь зардал, хугацааг 30–40% хэмнэдэг.",
    priority: 1,
    when: (_b, c) => c.mobile,
  },
  {
    id: "store_accounts",
    topic: "Гар утасны апп",
    text: "Apple Developer, Google Play хөгжүүлэгчийн бүртгэл танай байгууллагын нэр дээр байгаа юу?",
    why: "Апп танай байгууллагын нэр дээр дэлгүүрт гарах ёстой. Apple-ийн байгууллагын бүртгэл баталгаажихад 1–2 долоо хоног шаардагддаг.",
    kind: "choice",
    options: ["Хоёулаа байгаа", "Нэг нь байгаа", "Байхгүй — нээхэд туслах хэрэгтэй"],
    priority: 2,
    when: (_b, c) => c.mobile,
  },

  // ── AI чатбот ───────────────────────────────────────────────────────────
  {
    id: "bot_channels",
    topic: "AI чатбот",
    text: "Чатбот ямар сувгуудаар хариулах вэ?",
    why: "Суваг бүр тусдаа холболт, зөвшөөрөл (Meta-ийн баталгаажуулалт г.м.) шаарддаг.",
    kind: "multi",
    options: ["Facebook Messenger", "Instagram", "Вэбсайт", "Telegram"],
    allowOther: true,
    priority: 1,
    when: (_b, c) => c.chatbot,
  },
  {
    id: "bot_knowledge",
    topic: "AI чатбот",
    text: "Чатбот ямар мэдээлэлд тулгуурлан хариулах вэ, хэзээ ажилтан руу шилжүүлэх вэ?",
    why: "Хариултын чанар нь өгсөн мэдээллээс шууд хамаардаг. Хүн рүү шилжүүлэх нөхцөл тодорхой бол харилцагч гацахгүй.",
    kind: "text",
    placeholder: "Жишээ: үнийн жагсаалт, түгээмэл 30 асуулт, бүтээгдэхүүний каталог; гомдол, төлбөрийн асуудлыг менежерт",
    priority: 1,
    when: (_b, c) => c.chatbot,
  },

  // ── Хэрэглэгчийн бүртгэл, хэл, холболт ──────────────────────────────────
  {
    id: "login",
    topic: "Бүртгэл, нэвтрэлт",
    text: "Хэрэглэгч ямар аргаар бүртгүүлж, нэвтрэх вэ?",
    why: "Нэвтрэлтийн арга нь хэрэглэгчийн бүртгэлийн хувь, SMS зардал, аюулгүй байдалд нөлөөлнө.",
    kind: "multi",
    options: ["Утасны дугаар + нэг удаагийн код", "Имэйл + нууц үг", "Google", "Facebook"],
    recommend: "Монгол хэрэглэгчдэд утасны дугаар + нэг удаагийн код хамгийн хялбар байдаг.",
    priority: 2,
    when: (_b, c) => c.auth,
  },
  {
    id: "languages",
    topic: "Агуулга",
    text: "Ямар хэлүүдээр гаргах вэ, орчуулгыг хэн хийх вэ?",
    why: "Хэл бүр агуулга, дизайн (текстийн урт), хайлтын оновчлолд нөлөөлдөг.",
    kind: "multi",
    options: ["Монгол", "Англи", "Хятад", "Орос", "Солонгос", "Япон"],
    allowOther: true,
    placeholder: "Орчуулгыг хэн хийх вэ?",
    priority: 2,
    when: (_b, c) => c.i18n,
  },
  {
    id: "integrations_detail",
    topic: "Холболт",
    text: "Ямар систем, үйлчилгээтэй холбох вэ? Тэдгээр нь API-тай юу, хэн хариуцдаг вэ?",
    why: "Холболт бүрийн бэлэн байдал (баримт бичиг, туршилтын орчин) хугацаа, үнэд хамгийн их нөлөөлдөг хүчин зүйлсийн нэг.",
    kind: "text",
    placeholder: "Жишээ: нягтлангийн программ (API байгаа эсэхийг шалгана), банкны хуулга, хүргэлтийн компанийн систем",
    priority: 1,
    when: (_b, c) => c.api,
  },

  // ── Агуулга, дизайн ─────────────────────────────────────────────────────
  {
    id: "content_owner",
    topic: "Агуулга",
    text: "Сайтын текст, зураг, бүтээгдэхүүний мэдээллийг хэн бэлдэх вэ?",
    why: "Агуулга хоцрох нь вэб төсөл сунжрах хамгийн түгээмэл шалтгаан. Хэн хариуцахыг эрт тохирвол хугацаа баталгаатай болно.",
    kind: "choice",
    options: ["Бид бүрэн бэлэн өгнө", "Хэсэгчлэн бэлэн, үлдсэнд туслах хэрэгтэй", "Текст, зураг авалтыг бүрэн хийлгэх хэрэгтэй"],
    recommend: "Гол 5 хуудасны текстийг төсөл эхлэхээс өмнө бэлдвэл дизайн бодит агуулгаар хийгдэж, дахин засвар багасна.",
    priority: 1,
    when: (_b, c) => c.website || c.ecommerce,
  },
  {
    id: "brand_assets",
    topic: "Дизайн",
    text: "Брэндийн стандарт (лого, өнгө, фонт) ямар түвшинд бэлэн бэ?",
    why: "Брэнд бүрэн бэлэн бол дизайныг шууд эхлүүлнэ; үгүй бол эхлээд брэндийн суурийг тогтоох нь нийт дизайныг илүү нэгдмэл болгодог.",
    kind: "choice",
    options: ["Бүрэн брэндбүүк бий", "Зөвхөн лого бий", "Лого, брэндийг шинээр хийлгэнэ"],
    priority: 2,
    known: (b) => b.hasLogo === false,
  },
  {
    id: "references_detail",
    topic: "Дизайн",
    text: "Таалагддаг 2–3 сайт эсвэл апп-ын холбоос, юу нь таалагддагийг бичнэ үү.",
    why: "«Орчин үеийн, цэвэрхэн» гэдгийг хүн бүр өөрөөр ойлгодог. Бодит жишээ нь дизайны засварын давталтыг 2–3 дахин багасгадаг.",
    kind: "text",
    placeholder: "Жишээ: apple.com — цэвэрхэн, том зураг; shoppy.mn — шүүлтүүр нь хялбар",
    priority: 1,
    when: (_b, c) => c.website || c.ecommerce || c.mobile,
    known: (b) => b.references.length > 0,
  },
  {
    id: "competitors",
    topic: "Дизайн",
    text: "Гол өрсөлдөгчид хэн бэ, тэднээс юугаараа ялгарахыг хүсэж байна вэ?",
    why: "Өрсөлдөгчийн сайтыг шинжилж, танай давуу талыг нүүр хуудас, мессежид онцолно.",
    kind: "text",
    priority: 3,
  },

  // ── Дэд бүтэц, ашиглалт ─────────────────────────────────────────────────
  {
    id: "domain_name",
    topic: "Дэд бүтэц",
    text: "Танай домэйн нэр юу вэ, хэн дээр бүртгэлтэй вэ?",
    why: "Домэйн танай байгууллагын нэр дээр байх ёстой; DNS тохиргоог хэн хийхийг урьдчилан тохиролцоно.",
    kind: "text",
    placeholder: "Жишээ: company.mn — манай IT ажилтан удирддаг",
    priority: 2,
    when: (b) => b.domainStatus === "HAVE",
    known: (b) => Boolean(b.domainName),
  },
  {
    id: "maintenance",
    topic: "Ашиглалт",
    text: "Ашиглалтад орсны дараа агуулгыг хэн шинэчлэх, засвар үйлчилгээ хэрэгтэй юу?",
    why: "Хүлээлгэн өгсний дараах дэмжлэгийн хэлбэрээс хостинг, нөөцлөлт, сургалтын төлөвлөгөө хамаарна.",
    kind: "choice",
    options: ["Өөрсдөө шинэчилнэ — сургалт хэрэгтэй", "Сар бүрийн засвар үйлчилгээ", "Бүрэн хариуцлагатай (SLA) дэмжлэг"],
    recommend: "Эхний 3 сард сар бүрийн засвар үйлчилгээтэй байх нь ашиглалтын явцад гарах жижиг өөрчлөлтийг хурдан шийддэг.",
    priority: 2,
    known: (_b, c) => /Ашиглалтын дараах дэмжлэг/.test(c.notes),
  },

  // ── Төсөв ───────────────────────────────────────────────────────────────
  {
    id: "budget_range",
    topic: "Төсөв",
    text: "Энэ төслийн төсвийн хүрээг тодруулна уу.",
    why: "Төсвийн хүрээг мэдвэл бид 2 хувилбар бэлддэг: төсөвт багтах эхний шат, бүрэн хувилбар. Ингэснээр та харьцуулж шийднэ.",
    kind: "choice",
    options: BUDGETS,
    allowOther: true,
    placeholder: "Нэмэлт тайлбар (жишээ: 2 шаттай төлөх боломжтой)",
    priority: 1,
    known: (b) => Boolean(b.budget && !/Зөвлөгөө/i.test(b.budget)),
  },
];

/** How many questions one round asks: enough to scope, few enough to answer. */
export const MAX_QUESTIONS = 10;

export type Answer = { value: string | string[]; other?: string; unsure?: boolean; at: string };
export type ClarifyData = {
  round: number;
  questions: { id: string; text: string; topic: string }[];
  answers: Record<string, Answer>;
  sentAt?: string;
  answeredAt?: string;
};

/** Questions this brief still needs, most important first. */
export function questionsFor(b: BriefLike, answered: Record<string, Answer> = {}, limit = MAX_QUESTIONS): BriefQuestion[] {
  const c = briefContext(b);
  return BRIEF_QUESTIONS.filter((q) => !answered[q.id])
    .filter((q) => (q.when ? q.when(b, c) : true))
    .filter((q) => !(q.known && q.known(b, c)))
    .map((q, i) => ({ q, i }))
    .sort((a, z) => a.q.priority - z.q.priority || a.i - z.i)
    .slice(0, limit)
    .map((x) => x.q);
}

export const questionById = (id: string) => BRIEF_QUESTIONS.find((q) => q.id === id);

/** Human-readable answer. */
export function answerText(a: Answer | undefined): string {
  if (!a) return "";
  const v = Array.isArray(a.value) ? a.value.join(", ") : a.value;
  return [a.unsure ? "Мэдэхгүй — зөвлөгөө хэрэгтэй" : "", v, a.other].filter((x) => x && String(x).trim()).join(" · ");
}

export function readClarify(raw: unknown): ClarifyData | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Partial<ClarifyData>;
  return {
    round: typeof d.round === "number" ? d.round : 1,
    questions: Array.isArray(d.questions) ? d.questions : [],
    answers: d.answers && typeof d.answers === "object" ? d.answers : {},
    sentAt: d.sentAt,
    answeredAt: d.answeredAt,
  };
}
