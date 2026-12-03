/**
 * Customer-facing licence FAQs, per vendor, in Mongolian.
 *
 * Written in our own words from the vendors' official documentation (links in
 * `sources`) and the distributor catalogue. Rules for anyone adding to this:
 * - Answer the way we would on the phone: short, plain, no marketing.
 * - No prices here — prices change and live in the catalogue / quotes.
 * - Never name the distributor; say "албан ёсны дистрибьютор".
 * - Never write "НӨАТ" — we issue нэхэмжлэх ба И-баримт.
 * - A vendor rule that changes often (credit counts, terms) gets
 *   "одоогийн нөхцөлөөр" so the reader knows it can move.
 *
 * Shown on /software/[vendor] (with FAQPage structured data) and given to the
 * AI assistant when a conversation mentions that vendor.
 */

export type ProductFaq = {
  q: string;
  a: string;
  /** Product or family the question is about, when it is not vendor-wide. */
  product?: string;
  /** Official pages the answer was checked against. */
  sources?: string[];
};

/** Questions every vendor page answers the same way — how buying from us works. */
export const GENERAL_LICENCE_FAQ: ProductFaq[] = [
  {
    q: "Та нар албан ёсны лиценз нийлүүлдэг үү?",
    a: "Тийм. Лицензийг үйлдвэрлэгчийн албан ёсны дистрибьюторын сувгаар авч, танай байгууллагын нэр дээр бүртгүүлнэ. Лиценз үйлдвэрлэгчийн системд бүртгэгдсэн байх тул шинэчлэлт, техникийн дэмжлэг, аудитын үед асуудалгүй.",
  },
  {
    q: "Ямар валютаар төлөх вэ, ямар баримт өгдөг вэ?",
    a: "Үнэ төгрөгөөр, төлбөрийг нэхэмжлэхээр эсвэл QPay-ээр хийнэ. Төлбөр бүрт И-баримт гаргана. Үнийн санал PDF хэлбэрээр, хүчинтэй хугацаатайгаа ирдэг тул худалдан авалтын баримт бичигт шууд хавсаргаж болно.",
  },
  {
    q: "Захиалснаас хойш хэр хурдан идэвхжих вэ?",
    a: "Ихэнх захиалгат (subscription) лиценз төлбөр баталгаажсанаас хойш хэдхэн ажлын өдөрт идэвхждэг. Төрийн болон боловсролын байгууллагын тусгай үнэ, том хэмжээний гэрээ зэрэг үйлдвэрлэгчийн баталгаажуулалт шаардсан тохиолдолд хугацаа уртасч болох бөгөөд үүнийг үнийн саналд урьдчилан тэмдэглэнэ.",
  },
  {
    q: "Төрийн байгууллага, сургуульд тусгай үнэ бий юу?",
    a: "Зарим үйлдвэрлэгч (жишээ нь Microsoft, Adobe, Autodesk) төрийн болон боловсролын байгууллагад тусгай нөхцөлтэй. Эрх нь байгууллагын төрлөөр баталгаажих тул үнийн санал авахдаа байгууллагынхаа төрлийг хэлээрэй — тохирох хувилбарыг бид сонгоно. Тендерт шаардагдах албан бичиг, үнийн саналыг гаргаж өгнө.",
  },
  {
    q: "Лицензийн хугацаа дуусвал юу болох вэ?",
    a: "Захиалгат лицензийн хугацаа дуусахаас өмнө бид сануулж, сунгалтын үнийн санал илгээнэ. Сунгахгүй бол програм ажиллахаа больж, үүлэн үйлчилгээ хязгаарлагдана. Нэг удаагийн (байнгын) лиценз хугацаагүй тул цааш ажилласаар байна, харин шинэ хувилбар руу үнэгүй шилжих эрх ихэвчлэн байдаггүй.",
  },
  {
    q: "Хэрэглэгчийн тоогоо дараа нь нэмж, хасаж болох уу?",
    a: "Нэмэх нь ихэвчлэн хүссэн үедээ боломжтой бөгөөд нэмсэн лиценз одоогийн гэрээний үлдсэн хугацаатай тэгшитгэгдэнэ. Хасах нь үйлдвэрлэгчийн нөхцөлөөс хамаарна — ихэнх жилийн гэрээ хугацааны дундуур тоо бууруулахыг зөвшөөрдөггүй. Тиймээс эхлээд бодит хэрэгцээгээр нь авахыг зөвлөдөг.",
  },
  {
    q: "Суулгах, тохируулахад тусалдаг уу?",
    a: "Лиценз идэвхжүүлэх, админ консолд хэрэглэгч нэмэх, лиценз хуваарилах зааврыг бид лицензтэй хамт өгч, утсаар зөвлөнө. Байгууллагын бүх компьютерт газар дээр нь суулгах, шилжүүлэлт хийх ажлыг тусдаа үйлчилгээгээр хийж болох бөгөөд хамрах хүрээг урьдчилан тохиролцоно.",
  },
  {
    q: "Худалдаж авахаасаа өмнө туршиж үзэж болох уу?",
    a: "Ихэнх үйлдвэрлэгч хугацаатай туршилтын хувилбартай. Аль хувилбар танд тохирохыг шийдэхэд туршилт зохион байгуулах, үр дүнг нь хамт үнэлэхэд бид тусална.",
  },
];

/** Vendor-specific questions, keyed by our vendor slug (src/data/software.ts). */
export const VENDOR_FAQ: Record<string, ProductFaq[]> = {
  microsoft: [
    {
      product: "Microsoft 365 Business",
      q: "Microsoft 365 Business Basic, Standard, Premium-ын ялгаа юу вэ?",
      a: "Basic нь бизнес имэйл, Teams, 1 ТБ OneDrive болон Word, Excel, PowerPoint-ийн зөвхөн вэб ба гар утасны хувилбартай. Standard дээр компьютерт суулгадаг бүрэн Office програмууд нэмэгдэнэ. Premium нь Standard дээр төхөөрөмжийн удирдлага (Intune), хэрэглэгчийн эрхийн хамгаалалт (Entra ID P1) болон Defender for Business-ийг нэмдэг — мэдээллийн аюулгүй байдал чухал байгууллагад тохирно.",
      sources: [
        "https://www.microsoft.com/licensing/faqs/5",
        "https://learn.microsoft.com/microsoft-365/admin/admin-overview/what-is-microsoft-365-for-business",
      ],
    },
    {
      product: "Microsoft 365 Business",
      q: "Нэг лицензээр хэдэн төхөөрөмжид суулгаж болох вэ?",
      a: "Standard, Premium болон Microsoft 365 Apps-ийн нэг хэрэглэгчийн лиценз нь тухайн хүний 5 компьютер (PC эсвэл Mac), 5 таблет, 5 гар утсанд Office суулгах эрхтэй. Лиценз хүнд оногддог тул нэг лицензийг хэд хэдэн ажилтан хуваалцаж болохгүй. Basic-д суулгадаг програм байхгүй, вэб ба гар утасны апп ашиглана.",
      sources: ["https://learn.microsoft.com/microsoft-365/admin/admin-overview/what-is-microsoft-365-for-business"],
    },
    {
      product: "Microsoft 365 Business",
      q: "300-аас олон ажилтантай бол аль нь тохирох вэ?",
      a: "Business төлөвлөгөөнүүд (Basic, Standard, Premium) нэг байгууллагад нийлбэр дүнгээрээ 300 хүртэл лицензээр хязгаарлагддаг. Түүнээс олон хэрэглэгчтэй бол Microsoft 365 E3 эсвэл E5 зэрэг Enterprise төлөвлөгөө сонгоно. Хоёрыг хольж ашиглах боломжтой.",
      sources: ["https://learn.microsoft.com/microsoft-365/business-premium/microsoft-365-business-faqs"],
    },
    {
      product: "Microsoft 365",
      q: "Сарын болон жилийн гэрээний ялгаа юу вэ?",
      a: "Жилийн гэрээ хямд бөгөөд үнэ нь жилийн турш тогтмол байна, гэхдээ захиалснаас хойш 7 хоногийн дотор л цуцлах, тоо бууруулах боломжтой — дараа нь жилийн төлбөр бүтнээрээ хүчинтэй. Сарын гэрээг сар бүр цуцалж, тоог өөрчилж болох ч нэгжийн үнэ нь одоогийн нөхцөлөөр ойролцоогоор 20%-иар өндөр. Тогтвортой ажилтнуудад жилийн, түр ажилтанд сарын гэрээ тохиромжтой.",
      sources: ["https://learn.microsoft.com/partner-center/new-commerce-cancellation-policy"],
    },
    {
      product: "Office 2024 / Microsoft 365",
      q: "Microsoft 365 ба нэг удаагийн Office 2024-ийн аль нь дээр вэ?",
      a: "Office 2024 нь нэг удаа төлөөд нэг компьютерт байнга ашигладаг, гэхдээ шинэ боломж нэмэгддэггүй, имэйл, OneDrive, Teams ордоггүй. Microsoft 365 нь жил бүр төлдөг ч програм үргэлж шинэчлэгдэж, бизнес имэйл, үүлэн хадгалалт, хамтын ажиллагааны хэрэгслүүдтэй, нэг хүн хэд хэдэн төхөөрөмжид ашиглана. Зөвхөн баримт бичиг засах цөөн компьютерт Office 2024, хамтарч ажилладаг багт Microsoft 365 тохирно.",
    },
    {
      product: "Windows 11 Pro",
      q: "Байгууллагын компьютерт Windows-ийн аль лиценз авах вэ?",
      a: "Шинэ компьютер ихэвчлэн үйлдвэрээс Windows-той ирдэг. Windows Home-той компьютерийг ажлын сүлжээнд (домэйн, BitLocker, бүлгийн бодлого) холбох бол Pro болгож шинэчилнэ. Лицензгүй эсвэл баталгаагүй Windows-той компьютерийг хууль ёсны болгох тусгай нэг удаагийн лиценз байдаг. Олон компьютерийг төвлөрсөн удирдах, нэмэлт хамгаалалт хэрэгтэй бол Windows Enterprise-ийг жилийн захиалгаар авна. Аль нь хэрэгтэйг тодорхойлохын тулд компьютерийн одоогийн Windows хувилбарыг шалгана.",
    },
    {
      product: "Microsoft 365",
      q: "Имэйлийн хайрцаг, хадгалах сан хэдэн гигабайт вэ?",
      a: "Business төлөвлөгөөнд хэрэглэгч бүр 50 ГБ имэйлийн хайрцаг болон 1 ТБ OneDrive үүлэн сантай. Өөрийн домэйнтой (жишээ нь нэр@компани.mn) имэйл ашиглана.",
      sources: ["https://learn.microsoft.com/microsoft-365/admin/admin-overview/what-is-microsoft-365-for-business"],
    },
    {
      product: "Microsoft 365",
      q: "Одоо ашиглаж буй имэйлээ Microsoft 365 руу шилжүүлж болох уу?",
      a: "Болно. Домэйноо Microsoft 365-д холбож, хуучин имэйлийн хайрцгуудаа (Gmail, хостингийн имэйл гэх мэт) шилжүүлнэ. Шилжүүлэлтийн үеэр имэйл тасалдахгүй байхаар төлөвлөж, ажлыг тусдаа үйлчилгээгээр гүйцэтгэж болно.",
    },
    {
      product: "Microsoft 365 Copilot",
      q: "Copilot-ыг хэрхэн авах вэ?",
      a: "Microsoft 365 Copilot нь нэмэлт (add-on) лиценз бөгөөд Microsoft 365-ийн үндсэн лицензтэй хэрэглэгчид нэмж авна. Байгууллагын имэйл, баримт, уулзалтын мэдээлэлд тулгуурлан ажилладаг тул эхлээд цөөн хэрэглэгчээр туршиж, үр ашгийг нь үзээд өргөжүүлэхийг зөвлөдөг.",
    },
  ],

  adobe: [
    {
      product: "Creative Cloud",
      q: "Creative Cloud Pro болон нэг програмын захиалгын ялгаа юу вэ?",
      a: "Creative Cloud Pro (хуучнаар All Apps) нь Photoshop, Illustrator, InDesign, Premiere Pro, After Effects, Acrobat Pro зэрэг 20 гаруй програмыг нэг лицензэд багтаадаг. Нэг програмын захиалга нь зөвхөн тухайн програмыг (жишээ нь Photoshop) агуулна. Ажилтан 2–3-аас олон Adobe програм ашигладаг бол Pro ихэвчлэн хямд тусна.",
      sources: ["https://helpx.adobe.com/creative-cloud/policy-pricing/changes-to-teams-plan.html"],
    },
    {
      product: "Creative Cloud for teams",
      q: "Байгууллагад хувь хүний биш teams төлөвлөгөө яагаад хэрэгтэй вэ?",
      a: "Teams төлөвлөгөөнд лиценз байгууллагын мэдэлд байна: админ консолоос ажилтанд оноож, ажилтан солигдоход лицензийг шинэ хүнд шилжүүлнэ, байгууллагын нэр дээр нэхэмжлэл гарна. Хувь хүний захиалга тухайн хүний бүртгэлд үлддэг тул байгууллагын хэрэглээнд тохиромжгүй.",
    },
    {
      product: "Creative Cloud",
      q: "Нэг лицензийг хэдэн компьютерт ашиглаж болох вэ?",
      a: "Програмыг олон компьютерт суулгаж болох ч нэг хэрэглэгч зэрэг 2 компьютерт нэвтэрч, нэг удаад зөвхөн нэг дээр нь ашиглана (жишээ нь ажлын болон гэрийн компьютер). Гурав дахь компьютерт нэвтрэхэд өмнөхийн аль нэгээс гарах шаардлагатай.",
      sources: ["https://helpx.adobe.com/download-install/using/install-apps-number-of-computers.html"],
    },
    {
      product: "Creative Cloud",
      q: "Нэг лицензийг хоёр дизайнер хуваалцаж болох уу?",
      a: "Үгүй. Adobe-ийн лиценз нэг хүнд (нэг бүртгэлд) оногддог тул хоёр хүн нэг бүртгэлээр ажиллах нь нөхцөл зөрчих бөгөөд нэг нь ажиллаж байхад нөгөө нь ашиглах боломжгүй. Ажилтан бүрт тусдаа лиценз хэрэгтэй.",
    },
    {
      product: "Acrobat",
      q: "Acrobat Pro, Acrobat Standard-ын ялгаа юу вэ?",
      a: "Хоёулаа PDF үүсгэх, засах, хөрвүүлэх, гарын үсэг цуглуулах боломжтой. Pro нь үүн дээр нууц мэдээллийг бүрмөсөн арилгах (redact), хоёр баримтын ялгааг харьцуулах, скан хийсэн баримтыг засварлах боломжтой текст болгох, хэвлэлд бэлтгэх зэрэг ахисан хэрэгслүүдтэй. Хуулийн, санхүүгийн, бичиг хэргийн их ажилтай албанд Pro, энгийн хэрэглээнд Standard хангалттай.",
    },
    {
      product: "Firefly / generative AI",
      q: "Generative AI (Firefly) кредит гэж юу вэ?",
      a: "Photoshop-ын Generative Fill, Firefly зэрэг AI боломжууд кредит зарцуулдаг. Одоогийн нөхцөлөөр Creative Cloud Pro for teams нь зураг, векторын стандарт AI боломжийг хязгааргүй, видео, дуу зэрэг премиум AI боломжид сар бүр тодорхой хэмжээний кредит олгодог. Кредит сар бүр шинэчлэгдэж, дутвал нэмэлт кредитийн багц авна.",
      sources: ["https://adobe.com/creativecloud/business-plans"],
    },
    {
      product: "Creative Cloud for teams",
      q: "Гэрээ хэдэн хугацаатай, дундуур нь лиценз нэмж болох уу?",
      a: "Байгууллагын төлөвлөгөө жилийн гэрээтэй. Хугацааны дундуур лиценз нэмж болох бөгөөд нэмсэн лицензийн төлбөр гэрээний үлдсэн хугацаагаар тооцогдож, бүх лиценз нэг өдөр сунгагдана.",
    },
    {
      product: "Education",
      q: "Сургууль, их сургуульд зориулсан хувилбар бий юу?",
      a: "Бий. Боловсролын байгууллагад багш, ажилтан болон оюутанд зориулсан тусгай нөхцөлтэй төлөвлөгөөнүүд байдаг. Эрх нь байгууллагын төрлөөр баталгаажина. Оюутны хувийн хөнгөлөлттэй захиалгыг байгууллагын арилжааны ажилд ашиглах боломжгүй.",
      sources: ["https://helpx.adobe.com/creative-cloud/apps/manage-plans/changes-to-higher-education-plans.html"],
    },
  ],

  autodesk: [
    {
      q: "AutoCAD, Revit-ийг нэг удаагийн (байнгын) лицензээр авч болох уу?",
      a: "Үгүй. Autodesk шинэ байнгын лиценз зарахаа зогсоосон бөгөөд одоо програмууд нь зөвхөн захиалгат (1 жил, 3 жил гэх мэт) лицензээр нийлүүлэгддэг. Захиалгын хугацаанд хамгийн сүүлийн хувилбар, техникийн дэмжлэгийг авна.",
    },
    {
      q: "Нэг лицензийг хэдэн компьютерт ашиглах вэ?",
      a: "Лиценз нэрлэсэн хэрэглэгчид (Autodesk бүртгэлд) оногддог. Тухайн хүн програмыг хэд хэдэн төхөөрөмжид суулгаж болох ч нэг удаад зөвхөн нэг дээр нь нэвтэрч ашиглана. Нэг бүртгэлээр хоёр хүн ажиллахыг нөхцөл зөвшөөрдөггүй.",
      sources: ["https://www.autodesk.com/company/terms-of-use/en/subscription-types"],
    },
    {
      product: "AutoCAD / AutoCAD LT",
      q: "AutoCAD, AutoCAD LT хоёрын аль нь надад хэрэгтэй вэ?",
      a: "AutoCAD LT нь 2D зураг төсөл, баримтжуулалтад зориулагдсан, хямд хувилбар. AutoCAD нь үүн дээр 3D загварчлал, архитектур, MEP, цахилгаан, механик зэрэг салбарын тусгай хэрэгслийн багц (toolset), гүнзгий автоматжуулалттай. Зөвхөн 2D зураг зурдаг бол LT, 3D болон салбарын хэрэгсэл хэрэгтэй бол AutoCAD.",
      sources: ["https://www.autodesk.com/products/autocad/compare"],
    },
    {
      product: "AEC Collection",
      q: "AEC Collection гэж юу вэ, хэзээ ашигтай вэ?",
      a: "Architecture, Engineering & Construction Collection нь Revit, AutoCAD (бүх toolset-тэй), Civil 3D, Navisworks зэрэг барилга, инженерийн програмуудыг нэг лицензэд багтаадаг. Нэг инженер хоёр, гурваас дээш Autodesk програм ашигладаг бол тус тусад нь авахаас ихэвчлэн хямд тусна.",
      sources: ["https://www.autodesk.com/collections"],
    },
    {
      q: "Хуучин хувилбараа ашиглаж болох уу?",
      a: "Болно. Захиалгатай хэрэглэгч тодорхой хэдэн өмнөх хувилбарыг Autodesk бүртгэлээсээ татаж ашиглах эрхтэй — хамтран ажилладаг байгууллага хуучин хувилбартай үед хэрэгтэй. Нийт ашиглалт нь худалдаж авсан лицензийн тооноос хэтрэхгүй.",
      sources: ["https://www.autodesk.com/support/account/manage/versions/previous-versions"],
    },
    {
      q: "Интернэтгүй ажиллаж болох уу?",
      a: "Нэвтэрсний дараа нэг хэрэглэгчийн захиалгат лиценз интернэтгүйгээр 30 хүртэл хоног тасралтгүй ажиллана. Энэ хугацаанд дор хаяж нэг удаа интернэтэд холбогдож нэвтрэлтээ шинэчлэх шаардлагатай.",
      sources: ["https://www.autodesk.com/support/account/admin/plans/licensing-authorization"],
    },
    {
      q: "Оюутны үнэгүй хувилбарыг ажилдаа ашиглаж болох уу?",
      a: "Үгүй. Боловсролын лиценз зөвхөн сурах, заахад зориулагдсан бөгөөд захиалагчид хүлээлгэн өгөх төсөл, арилжааны ажилд ашиглахыг хориглодог. Байгууллагын ажилд арилжааны лиценз шаардлагатай.",
    },
    {
      product: "Autodesk Flex",
      q: "Програмыг ховор ашигладаг бол хямд арга бий юу?",
      a: "Autodesk Flex нь токен худалдаж аваад програмыг ашигласан өдрөөрөө токен зарцуулдаг хэлбэр. Сард хэдхэн өдөр Revit, AutoCAD зэрэг програм ашигладаг ажилтанд бүтэн захиалгаас хямд тусаж болно. Байнга ашигладаг хэрэглэгчид захиалгат лиценз ашигтай.",
    },
  ],

  kaspersky: [
    {
      product: "Kaspersky Next",
      q: "Kaspersky Next-ийн EDR Foundations, EDR Optimum, XDR Expert-ийн ялгаа юу вэ?",
      a: "EDR Foundations нь вирус, ransomware-ээс хамгаалах суурь хамгаалалт, төхөөрөмжийн хяналт, халдлагын эх үүсвэрийг тодорхойлох шинжилгээтэй. EDR Optimum дээр халдлагыг шалгах, хариу арга хэмжээ авах EDR боломж, засварын (patch) удирдлага, IT ажилтны сургалт нэмэгдэнэ. XDR Expert нь олон эх үүсвэрийн мэдээллийг холбож, аюул идэвхтэй хайх, автомат хариу үйлдэлтэй — өөрийн аюулгүй байдлын багтай байгууллагад тохирно.",
      sources: ["https://www.kaspersky.com/next", "https://support.kaspersky.com/help/NextPro/1.0/en-US/101540.htm"],
    },
    {
      product: "Kaspersky Next",
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Kaspersky Next хэрэглэгчээр тоологддог: нэг хэрэглэгчийн лиценз нэг компьютер, зөөврийн компьютер эсвэл файл сервер, мөн 2 хүртэл гар утас, таблетыг хамгаална. Иймд хамгаалах компьютер, файл серверийнхээ тоогоор лиценз тооцно.",
      sources: ["https://support.kaspersky.com/help/NextPro/1.0/en-US/180753.htm"],
    },
    {
      q: "Удирдлагын консол үүлэн дээр үү, өөрийн сервер дээр үү?",
      a: "Хоёулаа боломжтой. Үүлэн консолоор сервер суулгалгүй, хаанаас ч удирдана. Дотоод сүлжээгээ гадагш холбохгүй байх шаардлагатай байгууллага Kaspersky Security Center-ийг өөрийн сервер дээр суулгаж удирддаг.",
    },
    {
      product: "Kaspersky Small Office Security",
      q: "Цөөн ажилтантай жижиг байгууллагад аль нь тохирох вэ?",
      a: "Kaspersky Small Office Security нь 50 хүртэл хэрэглэгчтэй жижиг албанд зориулагдсан, тохиргоо бага шаарддаг шийдэл бөгөөд хэрэглэгчийн тоогоор файл серверийг давхар хамгаалдаг. Төвлөрсөн удирдлага, EDR хэрэгтэй бол Kaspersky Next EDR Foundations-оос эхэлнэ.",
      sources: ["https://support.kaspersky.com/16240"],
    },
    {
      q: "Гэрийн Kaspersky-г ажлын компьютерт суулгаж болох уу?",
      a: "Үгүй. Гэрийн хэрэглээний лиценз (Kaspersky Standard, Plus, Premium) хувь хүний хэрэглээнд зориулагдсан, төвлөрсөн удирдлагагүй. Байгууллагын компьютерт бизнесийн лиценз ашиглавал бүх төхөөрөмжийн хамгаалалтыг нэг консолоос харж, бодлогоо нэг дор тохируулна.",
    },
    {
      q: "Серверүүдийг яаж хамгаалах вэ?",
      a: "Файл серверийг ердийн endpoint лицензээр хамгаална. Виртуалчлал, үүлэн орчин, олон тооны сервертэй бол Kaspersky Hybrid Cloud Security зэрэг серверт зориулсан тусдаа лиценз хэрэглэдэг. Серверийн тоо, төрлийг хэлбэл тохирох хувилбарыг сонгож өгнө.",
    },
    {
      q: "Одоо KESB (Select, Advanced) ашиглаж байна. Next рүү шилжих ёстой юу?",
      a: "Заавал биш — одоогийн лиценз хугацаа дуустлаа ажиллана. Сунгах үедээ Next-ийн тохирох шатлалыг сонговол EDR боломж нэмэгдэж, үүлэн консолоор удирдах боломжтой болно. Шилжилтийн хувилбарыг сунгалтын үнийн санал дээр харьцуулж өгнө.",
    },
    {
      product: "Kaspersky Next",
      q: "Туршиж үзэх боломжтой юу?",
      a: "Kaspersky Next туршилтын горимтой бөгөөд туршилтын хугацаанд 100 хүртэл төхөөрөмжийг хамгаалж болно. Эхлээд цөөн компьютер дээр тохиргоогоо шалгаад дараа нь бүх байгууллагад нэвтрүүлэхийг зөвлөдөг.",
      sources: ["https://support.kaspersky.com/help/Next/2.0/en-US/143266.htm"],
    },
  ],
};

/** Vendor questions first, then how buying from us works. */
export function faqForVendor(slug: string): ProductFaq[] {
  return [...(VENDOR_FAQ[slug] ?? []), ...GENERAL_LICENCE_FAQ];
}

export function hasVendorFaq(slug: string): boolean {
  return (VENDOR_FAQ[slug]?.length ?? 0) > 0;
}

/** FAQPage structured data for a list of questions. */
export function faqJsonLd(items: ProductFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * FAQ text for the AI assistant: the vendors a conversation mentions get their
 * full answers; everything else stays out, so the prompt stays small.
 * `vendorNames` maps slug → display name from the live catalogue.
 */
export function faqKnowledgeFor(text: string, vendorNames: Record<string, string>): string {
  const t = text.toLowerCase();
  const hits = Object.keys(VENDOR_FAQ).filter((slug) => {
    const name = (vendorNames[slug] ?? slug).toLowerCase();
    if (t.includes(slug) || t.includes(name)) return true;
    // Product names a customer says instead of the vendor's.
    const aliases: Record<string, RegExp> = {
      microsoft: /(office|365|windows|outlook|teams|copilot|excel|word)/,
      adobe: /(photoshop|illustrator|indesign|premiere|acrobat|creative cloud|firefly)/,
      autodesk: /(autocad|revit|civil 3d|3ds max|maya|inventor|fusion)/,
      kaspersky: /(антивирус|antivirus|касперск)/,
    };
    return aliases[slug]?.test(t) ?? false;
  });
  if (hits.length === 0) return "";
  const blocks = hits.slice(0, 3).map((slug) => {
    const rows = VENDOR_FAQ[slug].map((f) => `- А: ${f.q}\n  Х: ${f.a}`).join("\n");
    return `${vendorNames[slug] ?? slug}:\n${rows}`;
  });
  return `ТҮГЭЭМЭЛ АСУУЛТ-ХАРИУЛТ (албан эх сурвалжаар шалгасан — эдгээрийг өөрийн үгээр, товч ашигла):\n${blocks.join("\n\n")}`;
}
