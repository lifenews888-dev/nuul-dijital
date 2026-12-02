/**
 * Internal operating manual for the distributor's cloud subscription portal
 * (MONT B2B Partner Portal, "MCD" section), rewritten in Mongolian for our
 * team from "B2B Partner Portal — MCD Section, User Manual v1.8".
 *
 * Admin only. Never shown to customers: the portal, the distributor's name and
 * our partner identifiers stay internal.
 *
 * The manual dates from 2019–2020. Where Microsoft has changed the rules since
 * (partner programme name, new-commerce cancellation window) the newer rule is
 * written next to the old one, and the newer rule wins.
 */

export const MCD_MANUAL = {
  title: "B2B Partner Portal — MCD Section, User Manual",
  version: "1.8",
  supportEmail: "support@mont.com",
};

export type McdBlock = {
  /** Anchor id for the table of contents. */
  id: string;
  title: string;
  /** One or two plain sentences on what this part is for. */
  intro?: string;
  /** Ordered steps (rendered as a numbered list). */
  steps?: string[];
  /** Unordered facts. */
  points?: string[];
  /** Things that go wrong if ignored. */
  warn?: string[];
  /** How this applies to our own process (Nuul). */
  nuul?: string[];
};

export const MCD_BLOCKS: McdBlock[] = [
  {
    id: "overview",
    title: "MCD гэж юу вэ",
    intro:
      "Дистрибьюторын B2B порталын MCD хэсэг — үүлэн (cloud) лицензийн захиалга (subscription) үүсгэх, удирдах, статистик харах, санхүүгийн баримт татах газар. Бүх Microsoft CSP захиалга эндээс үүснэ.",
    points: [
      "Хэсгүүд: Catalog, Manage Subscriptions, Customers, Documents, Settings, Personal Account Settings.",
      "Эрх (Superlogin): «Full access» эсвэл «View only». Ажилтан бүрт тусдаа нэвтрэх нэр авбал хэн ямар захиалга үүсгэснийг «Login» баганаар харна. Нэмэлт хэрэглэгчийг техникийн дэмжлэгээс хүснэ.",
      "Нэвтрэх эрхийг гэрээ байгуулсны дараа өгдөг. Нууц үгээ мартвал «Send Password».",
    ],
    nuul: [
      "Порталын нууц үг, Partner ID-г системд, имэйлд, чатад хэзээ ч бичихгүй.",
      "Захиалга бүрийн «Note» талбарт манай үнийн саналын дугаарыг (NQ-…) бичнэ — дараа нь хоёр системийг холбоход хэрэгтэй.",
    ],
  },
  {
    id: "create",
    title: "Захиалга (subscription) үүсгэх",
    steps: [
      "Catalog → төрөл/вендор/ангиллаар эсвэл нэр, Part Number-аар хайна. Байнга захиалдаг бүтээгдэхүүнээ «Add to Favorites».",
      "Бүтээгдэхүүн → «Create». Тоо ширхэг, нэмэлт (add-on)-ийг сонгоход баруун талд нийт үнэ гарна.",
      "«Continue» → Payer (төлбөр төлөх хуулийн этгээд — бид), Customer (эцсийн хэрэглэгч байгууллага), Profile for Vendor (Microsoft-д дамжих харилцагчийн мэдээлэл)-ийг сонгоно. Шинээр нэмэх бол «+» дарж бөглөнө.",
      "Microsoft-ын шинэ профайл бол эхлээд Settings → Importing a Microsoft Profile-оор импортолсон байх ёстой (доорх хэсэг).",
      "Termination Date анхдагчаар хоосон = автоматаар сунгагдана. Хугацаатай бол гулсуурыг хөдөлгөж дуусах огноог тавина.",
      "Жилийн захиалгад «Receive Bill Immediately» сонговол идэвхжих, тоо нэмэх, сунгах бүрт нэхэмжлэл шууд Documents-д гарна.",
      "Note талбарт тэмдэглэл бичнэ (жишээ: NQ-20261202-ABCD, Сувд цаян).",
      "Billing conditions-ийг зөвшөөрөх чагтыг тавиад «Create Subscription». Товч зөвхөн бүх заавал талбар бөглөгдсөн үед идэвхжинэ.",
      "Захиалга «Creating» статустай үүснэ; вендор батлахад «Active» болно.",
    ],
    warn: [
      "«Creating» статустай байхад ижил бүтээгдэхүүнд дахин захиалга бүү үүсгэ — Microsoft хориг шалгалт (sanction verification) хийж байгаа тул удаж магадгүй. Давхар үүсгэвэл давхар төлбөр гарна.",
    ],
  },
  {
    id: "status",
    title: "Захиалгын статус",
    points: [
      "Creating — дөнгөж үүссэн, вендорын баталгаажуулалт хүлээж байна.",
      "Active — ажиллаж байгаа, үнийн нөхцлөөр төлбөр бодогдоно.",
      "Suspended — түр зогсоосон (төлбөр зогсооход). Дахин сэргээж (resume) болно.",
      "Error — идэвхжүүлэхэд алдаа гарсан. Менежер эсвэл техникийн дэмжлэгт хандана.",
      "Deactivated — жилийн захиалга эсвэл Autodesk гэрээ хаагдсан. Удирдах, сэргээх боломжгүй.",
    ],
    nuul: [
      "Манай лицензийн захиалгын хуудсанд MCD-ийн статусыг давхар тэмдэглэнэ — харилцагчид юу хэлэхээ тэндээс харна.",
    ],
  },
  {
    id: "manage",
    title: "Захиалгыг удирдах",
    intro:
      "Manage Subscriptions жагсаалт: үнэ, бүтээгдэхүүн, огноо, Part No., MONT дахь ID, тоо, вендорын subscription ID, Customer, Source, Login, Payer.",
    points: [
      "Шүүлтүүрүүдийг хамт хэрэглэж болно: дугаар/вендор ID/P-N/нэрээр хайх, үүсгэсэн/зогсоосон огноо, вендор, статус, хугацаа, Customer, Payer, Source, Login. «Clear Filter» — цэвэрлэх.",
      "Тохиргоо: «Planned Actions» (хойшлуулсан үйлдэлтэй), «Renewal Required» (сунгалт ойртсон), «Hide Errors».",
      "Excel рүү бүх захиалгыг экспортолж болно.",
      "Жагсаалтаас шууд toggle-оор зогсооно (баталгаажуулалт асууна). Бусдыг «Manage» → захиалгын хуудсаас.",
      "Засаж болох: тоо, зогсоох огноо, Azure зарцуулалтын хязгаар, автомат сунгалт, Reseller Information (Partner ID, Payer), Receive Bill Immediately, add-on, Kaspersky PIN.",
      "Харах: вендорын subscription мэдээлэл, статистик, лог (үйлдлийн түүх).",
      "Microsoft-ын харилцагчийн мэдээллийг Customer нэр дээр дарж засна — тухайн харилцагчийн бүх захиалгад хэрэгжинэ.",
      "Зөвхөн MCD-ээс үүссэн, Active захиалгын параметрийг засна. Бусад эх сурвалжийнхыг зөвхөн харна.",
    ],
  },
  {
    id: "hidden",
    title: "Нуусан захиалга",
    points: [
      "Ямар ч статустай захиалгыг «Hidden Subscriptions» руу нууж болно; нуусан үед засах боломжгүй, засахын тулд General List руу буцаана.",
      "Нуусан жагсаалт ижил шүүлтүүр, хайлттай. Ерөнхий жагсаалтаас хайхад нуусан захиалгыг ч олно («Hide Errors» асаалттай бол Error-уудыг харуулахгүй).",
    ],
    warn: ["Active захиалгыг нуусан ч төлбөр ердийнхөөрөө бодогдсоор байна!"],
  },
  {
    id: "partner-id",
    title: "Partner ID (хуучнаар MPN ID)",
    intro:
      "Борлуулалтыг манай Microsoft партнерын профайлд тооцуулах дугаар. Гарын авлагад «MPN ID» гэж бичсэн; Microsoft програмаа Microsoft AI Cloud Partner Program гэж нэрлэсэн тул одоо «Partner ID».",
    steps: [
      "Settings → Managing an MPN ID: Payer-ийг сонгоход дугаар автоматаар татагдаж хүчинтэй эсэхийг шалгана.",
      "Гараар оруулбал «Verify Status» дарж шалгуулаад, дуусах огноог (заавал биш) оруулж «Save Changes».",
      "Дугаар өөрчлөгдвөл: Changing the Subscriptions MPN ID → Payer-ийг сонгоод «Apply to All Subscriptions».",
      "Нэг захиалгынхыг солих: Manage → Parameters → Reseller Information → ID оруулах → «Verify Status» → ЗААВАЛ хадгалах, баталгаажуулах.",
    ],
    points: [
      "Хүчингүй болох шалтгаан: хугацаа дууссан, олдоогүй, Payer-ийн дугаар өөрчлөгдсөн. Засахдаа Microsoft Partner Center-т хандана.",
      "Дуусах огноог оруулбал дуусахаас өмнө мэдэгдэл ирнэ.",
      "Захиалгыг өөр login/reseller руу шилжүүлбэл ID-г гараар солино.",
    ],
    warn: [
      "Хүчингүй ID-тай борлуулалт манай профайлд тооцогдохгүй — урамшуулал, партнерын түвшинд нөлөөлнө.",
    ],
  },
  {
    id: "blocked",
    title: "Payer блоклогдвол",
    intro: "Хүчинтэй гэрээгүй бол Payer блоклогдоно. Шинэ захиалга үүсгэх боломжгүй болно.",
    points: [
      "Active захиалгууд автоматаар зогсохгүй, дараагийн хугацаанд автоматаар сунгагдана.",
      "Болох: үндсэн захиалга, add-on, Autodesk гэрээг зогсоох (хойшлуулсан үйлдэл ч), Payer солих (нэг партнер дотор), Partner ID солих, автомат сунгалтыг унтраах, хойшлуулсан үйлдлийг цуцлах.",
      "Болохгүй: тоо өөрчлөх, add-on нэмэх, Autodesk гэрээнд нэмэх, зогсоосныг сэргээх, автомат сунгалтыг асаах.",
    ],
    nuul: ["Гэрээний хугацааг календарьт тэмдэглэ — блоклогдвол харилцагчийн тоо нэмэх хүсэлтийг биелүүлж чадахгүй болно."],
  },
  {
    id: "customers",
    title: "Customers ба mysoft.cloud",
    intro:
      "mysoft.cloud — эцсийн харилцагч өөрийн захиалгыг (тоо, зогсоох гэх мэт) өөрөө удирдах портал. Үнэ, Partner ID, Kaspersky PIN, MCA тохиргоо харагдахгүй; харилцагч шинэ захиалга үүсгэж чадахгүй.",
    steps: [
      "Customers → байгууллага → хэрэглэгч нэмэх: имэйл, login (гараар эсвэл автоматаар) → «Create Login». Нэвтрэх мэдээлэл тэр имэйл рүү очно; параметр өөрчлөгдөх бүрт мэдэгдэл тэнд очно.",
      "Manage — хэрэглэгчийн статус: Access Sent (нууц үг үүсгээгүй), Activated, Blocked. Toggle-оор блоклох, дахин илгээх, засах.",
    ],
    nuul: [
      "Анхдагчаар харилцагчид mysoft.cloud эрх ӨГӨХГҮЙ: тэнд дистрибьюторын брэнд гарна, харилцагч тоо бууруулбал бидэнд мэдэгдэлгүйгээр төлбөр өөрчлөгдөнө. Хэрэв өгөх бол эхлээд Personal Account Settings-ээр өөрийн домэйн, лого, өнгөөр (white-label) тохируулна.",
    ],
  },
  {
    id: "documents",
    title: "Documents",
    points: [
      "Санхүүгийн баримтууд (нэхэмжлэл г.м.) үүссэн сараар эрэмбэлэгдэн татах холбоосоор гарна.",
    ],
    nuul: ["Сар бүрийн эхэнд MCD-ийн нэхэмжлэлийг манай борлуулалттай тулгана (захиалга бүрийн Note дахь NQ дугаараар)."],
  },
  {
    id: "tenant",
    title: "Tenant ID ба Microsoft профайл импортлох",
    intro:
      "Microsoft-ын захиалга үүсгэхийн тулд эцсийн хэрэглэгчийн tenant (Microsoft 365 / Azure бүртгэл) Payer-тай холбогдсон байх ёстой.",
    steps: [
      "Payer (бид)-ийн Tenant ID-г Settings → Tenant ID-д нэг удаа оруулна. Дараа нь засах боломжгүй — MPA, MCA-д шаардлагатай.",
      "Settings → Importing a Microsoft Profile: байгаа Customer-ийг сонгох эсвэл шинээр бөглөх.",
      "Customer ID талбарт харилцагчийн Tenant ID (GUID, жишээ 8-4-4-4-12 тэмдэгт) — домэйн нэр БИШ. Профайлд дурын нэр өгнө.",
      "«Send Email» — заавар, Microsoft-ын урилгын холбоос бидний имэйлд ирнэ.",
      "Хүсэлт жагсаалтад «Importing» статустай гарсан эсэхийг шалгана.",
      "Харилцагчийн global admin portal.office.com-д өөрийн админ эрхээр нэвтэрч, урилгын холбоосыг нээгээд зөвшөөрнө (бидэнд админ эрх байхгүй бол харилцагч өөрөө хийнэ).",
      "«Import Completed» болтол (~1 цаг) хүлээнэ. Үүний дараа энэ профайлд захиалга үүсгэнэ.",
      "«Editing Required» гарвал профайлын дутуу талбарыг бөглөнө → Import Completed болно.",
      "Алдаа гарвал (Tenant ID буруу, урилга зөвшөөрөөгүй г.м.) — дахин эхлүүлэх, устгах, эсвэл дэмжлэгт хандах.",
    ],
    nuul: [
      "Харилцагчийн Tenant ID, global admin имэйлийг үнийн санал авахдаа асуудаг (Microsoft tenant хэсэг). GUID хэлбэр буруу бол систем анхааруулна.",
      "Global admin-д урилга зөвшөөрөх албан зааврыг үнийн саналын хуудаснаас нэг товчоор илгээж болно.",
      "MCD-ийн маягтуудын заавал талбар — Customer: нэр, INN (регистр). Profile for Vendor: профайлын нэр, имэйл, байгууллагын нэр, нэр, овог, хот, хаяг, утас, шуудангийн код, улс, domain prefix, (боловсролын байгууллага эсэх). MCA: зөвшөөрсөн огноо, нэр, овог, имэйл, утас. Эдгээрийг үнийн саналын хуудасны «MCD-д хуулах мэдээлэл» хэсгээс хуулна.",
    ],
  },
  {
    id: "mca",
    title: "MCA ба MPA гэрээ",
    points: [
      "MCA (Microsoft Customer Agreement) — эцсийн харилцагч бүр зөвшөөрөх ёстой. Зөвшөөрөөгүй бол захиалга үүсгэх, засах боломжгүй.",
      "Зөвшөөрөх цэг: захиалга үүсгэх, удирдах, шинэ профайл үүсгэх, профайл засах үед «More Details» → «Customer Has Accepted the Agreement» чагт → Save. Маягт автоматаар илгээгдэж, амжилттай гэсэн мэдэгдэл гарна.",
      "Settings → Mass Creation of MCA Forms — MCA зөвшөөрөөгүй бүх профайлыг нэг дор харуулж «I Accept the Agreement»-ээр батална.",
      "MPA (Microsoft Partner Agreement) — бид (партнер) зөвшөөрнө. Зөвшөөрөөгүй бол: захиалга үүсгэх (trial-аас бусад), add-on нэмэх, тоо өөрчлөх, сунгах боломжгүй. Зогсоох, Payer/Partner ID солих, автомат сунгалт, Azure хязгаар — боломжтой.",
    ],
    nuul: [
      "MCD-д MCA-г зөвхөн харилцагч бодитоор зөвшөөрсний дараа чагтална. Манай систем харилцагч төлбөр хийхдээ зөвшөөрснийг (эсвэл утсаар зөвшөөрснийг гараар) огноо, нэртэй нь хадгалдаг — тэр ✓ байхгүй бол MCD-д чагтлахгүй.",
    ],
  },
  {
    id: "rules",
    title: "Тоо бууруулах, цуцлах, хойшлуулсан үйлдэл",
    points: [
      "Одоогийн дүрэм (Microsoft new commerce): жилийн ба түүнээс урт захиалгыг идэвхжсэн, сунгагдсан эсвэл тоо нэмсэнээс хойш 7 хоногийн дотор л бууруулах/цуцлах боломжтой; дараа нь сунгалт хүртэл түгжигдэнэ. Сарынхыг сарын төгсгөлд бууруулна.",
      "Гарын авлагын (хуучин) grace period-ийн дүрэм: тоо нэмэх — шууд; бууруулах — хугацааны сүүлийн өдөр шууд, бусад үед хойшлуулсан үйлдлээр; grace period дотор зогсоосныг тэр хугацаандаа сэргээж болно, хугацаа өнгөрвөл болохгүй. Microsoft-ын шинэ дүрэм зөрвөл шинэ нь давуу.",
      "Хойшлуулсан үйлдэл (deferred action): тарифын нөхцөл тухайн үед өөрчлөхийг зөвшөөрөхгүй бол дараагийн төлбөрийн хугацааны эхэнд хийгдэх үйлдэл товлоно. Хэзээ хэрэгжихийг огноотой харуулна; «Cancel Changes»-ээр цуцална.",
      "Зарим бүтээгдэхүүний тоо үнийн жагсаалтад тогтмол тул өөрчлөгдөхгүй.",
      "Payer солиход тухайн хугацааны бүх төлбөр шинэ Payer-т бодогдоно.",
    ],
    warn: [
      "Харилцагч жилийн лицензийн тоог бууруулах хүсвэл 7 хоногийн цонх өнгөрсөн эсэхийг манай захиалгын хуудаснаас (MCD идэвхжсэн огноо) шалгаад хариулна.",
    ],
  },
  {
    id: "azure",
    title: "Microsoft Azure",
    steps: [
      "Захиалга үүсгэх нь бусадтай адил, гэхдээ «Administrator» талбарт Azure-ийн Owner эрх авах хэрэглэгчийн имэйлийг ЗААВАЛ бичнэ (2 хүртэл).",
      "Owner зөвхөн харилцагчийн tenant-д холбогдсон домэйны хэрэглэгч байна (жишээ: it@company.mn, company.mn tenant-д холбогдсон бол).",
      "Owner-гүй бол харилцагч захиалгаа portal.azure.com-д харахгүй. Хандалт байхгүй бол дэмжлэгт хандана.",
      "Хязгаар (Manage → Settings): сарын зарцуулалт X-ээс хэтэрвэл зогсоох (Stopped), X-ээс хэтэрвэл мэдэгдэх, өдрийн өсөлт %-иас их бол мэдэгдэх.",
      "Statistics → «Cost Analysis»: нийт төлбөр, ангиллаар, огноогоор, нөөц (instance)-өөр; Partner/RRP үнээр харах, хугацаа, шүүлтүүр, Excel экспорт.",
    ],
    nuul: [
      "Azure зарагдвал зогсоох хязгаарыг үргэлж тавь (харилцагчтай тохирсон сарын дүн) — хэрэглээ хэтрэхэд эхлээд бид төлнө.",
    ],
  },
  {
    id: "other",
    title: "Бусад",
    points: [
      "Academic шинж: боловсролын байгууллагын үнээр авахад профайлд Academic-ийг тэмдэглээд support@mont.com руу статусыг шалгаж батлуулах хүсэлт илгээнэ.",
      "Олон Error гарвал «Hide Subscriptions with Errors» эсвэл нуух функцээр жагсаалтаас нууна.",
      "Kaspersky захиалгад PIN-ийг захиалгын хуудаснаас удирдана.",
      "Техникийн дэмжлэг: support@mont.com, порталын «Feedback» маягт (дэлгэцийн зураг хавсаргаж болно).",
    ],
  },
];

/**
 * One-time partner setup that must be in place before any Microsoft sale,
 * with where we stand. Update `done` / `note` as each step is confirmed.
 * Partner identifiers are deliberately not written here.
 */
export type PartnerStep = { text: string; done: boolean; note?: string };

export const MCD_PARTNER_CHECKLIST: PartnerStep[] = [
  {
    text: "Partner Center: компанийн баталгаажуулалт «Authorized».",
    done: true,
    note: "Шалгасан 2026-12-02. Microsoft AI Cloud Partner Program-д 2026-11-30-нд бүртгэгдсэн.",
  },
  {
    text: "Partner ID (PartnerLocation) тодорхой — MONT болон CSP захиалгад өгөх дугаар.",
    done: true,
    note: "PartnerGlobal дугаарыг Microsoft-ын дэмжлэгээс өөр хэнд ч өгөхгүй.",
  },
  {
    text: "Нүүл Дижиталын Microsoft tenant (NUULDIGITAL.onmicrosoft.com) ба Tenant ID тодорхой.",
    done: true,
  },
  {
    text: "Microsoft Partner Agreement (MPA)-д гарын үсэг зурсан, Programs хэсэгт CSP Indirect Reseller гарсан.",
    done: false,
    note: "2026-12-02-нд ЗУРААГҮЙ. MONT-оос indirect reseller урилга авч, Partner Center дээр захирал өөрөө зурна. Үүнгүйгээр Microsoft CSP захиалга үүсгэх эрх нээгдэхгүй байж магадгүй.",
  },
  {
    text: "MCD → Settings → Tenant ID-д Нүүл Дижиталын Tenant ID оруулсан (нэг л удаа, засах боломжгүй).",
    done: false,
    note: "MONT-оос оруулах эсэхийг баталгаажуулсны дараа.",
  },
  {
    text: "MCD-д Partner ID оруулж «Verify Status» хүчинтэй гарсан, дуусах огноо оруулсан.",
    done: false,
  },
  { text: "MCD нэвтрэх эрх ажиллаж байна, ажилтан бүр өөрийн login-тэй.", done: false },
  { text: "Дистрибьютортой гэрээ хүчинтэй (Payer блоклогдоогүй), дуусах огноо календарьт.", done: false },
  { text: "Сар бүрийн Documents-ийн нэхэмжлэлийг тулгах хүн тодорхой.", done: false },
];

/**
 * True once MPA is signed and the CSP Indirect Reseller enrolment shows in
 * Partner Center. Until then Microsoft cloud quotes carry a warning in admin.
 */
export const MS_CSP_READY = false;

/** Lifecycle of a subscription on the distributor portal. */
export const MCD_STATUSES = ["CREATING", "ACTIVE", "SUSPENDED", "ERROR", "DEACTIVATED"] as const;
export type McdStatus = (typeof MCD_STATUSES)[number];

export const MCD_STATUS_LABEL: Record<McdStatus, string> = {
  CREATING: "Creating — вендор батлахыг хүлээж байна",
  ACTIVE: "Active — ажиллаж байна",
  SUSPENDED: "Suspended — түр зогссон",
  ERROR: "Error — алдаа, дэмжлэгт хандах",
  DEACTIVATED: "Deactivated — хаагдсан",
};

/** Microsoft Customer (tenant) ID: a GUID, never a domain name. */
export const TENANT_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isTenantId = (v: string | null | undefined) => !!v && TENANT_ID_RE.test(v.trim());

/** New-commerce window for reducing or cancelling an annual Microsoft subscription. */
export const MS_REDUCE_WINDOW_DAYS = 7;

/** Last day an annual Microsoft subscription can still be reduced, from its activation (or last change). */
export function reduceWindowEnds(activatedAt: Date | string | null | undefined): Date | null {
  if (!activatedAt) return null;
  const d = new Date(activatedAt);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getTime() + MS_REDUCE_WINDOW_DAYS * 24 * 60 * 60 * 1000);
}

/**
 * What the public AI assistant may say about activating Microsoft licences.
 * Customer-facing: no distributor, no portal names, no partner identifiers.
 */
export const MCD_ASSISTANT_RULES = `MICROSOFT ЛИЦЕНЗ ИДЭВХЖҮҮЛЭХ (харилцагчид тайлбарлах):
- Microsoft 365, Azure зэрэг үүлэн лиценз нь харилцагчийн өөрийн Microsoft бүртгэл (tenant)-д идэвхжинэ. Бүртгэлгүй бол бид шинээр үүсгэж өгнө.
- Шаардлагатай: Microsoft-д бүртгэлтэй домэйн, Tenant ID (admin.microsoft.com → Settings → Org settings → Organization profile), Global admin-ий имэйл; Global admin бидний илгээх урилгыг зөвшөөрнө (~1 цаг).
- Байгууллага Microsoft Customer Agreement (MCA)-ыг зөвшөөрөх ёстой — Microsoft-ын шаардлага.
- Azure: Owner эрх авах 1–2 хүний имэйл (байгууллагын домэйн дээрх) хэрэгтэй.
- Жилийн лицензийн тоог хэзээ ч нэмж болно; бууруулах/цуцлахыг зөвхөн идэвхжсэн, сунгагдсан эсвэл тоо нэмсэнээс хойш 7 хоногийн дотор хийнэ.
- Нууц үг, нэвтрэх код хэзээ ч бүү асуу, харилцагчид ч илгээхгүй байхыг сануул.
- Дистрибьютор эсвэл түүний порталын нэрийг бүү дурд.`;
