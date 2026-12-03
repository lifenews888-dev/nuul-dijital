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

  veeam: [
    {
      product: "Veeam Data Platform",
      q: "Veeam-ийн лиценз юугаар тоологддог вэ?",
      a: "Veeam Data Platform нь Veeam Universal License (VUL) буюу хамгаалж буй ажлын ачааллаар (workload) тоологддог: нэг виртуал машин, физик сервер эсвэл үүлэн инстанс ихэвчлэн нэг лиценз эзэлнэ. Ажлын компьютер, Microsoft 365 зэрэг бусад төрлийг тодорхой харьцаагаар тооцно. Лиценз 10-аар багцлагдан зарагддаг.",
      sources: ["https://www.veeam.com/products/buy/universal-license.html", "https://www.veeam.com/licensing-policy.html"],
    },
    {
      product: "Veeam Data Platform",
      q: "Foundation, Advanced, Premium-ын аль нь хэрэгтэй вэ?",
      a: "Foundation нь нөөцлөх, сэргээх үндсэн боломж. Advanced дээр хяналт, тайлан (Veeam ONE), ransomware-ээс сэргэх нэмэлт хамгаалалт нэмэгдэнэ. Premium нь гамшгаас сэргээх төлөвлөгөөг автоматжуулах (orchestration) боломжтой — бизнесээ зогсоох эрсдэлгүй байх ёстой том байгууллагад тохирно.",
      sources: ["https://www.veeam.com/products/veeam-data-platform/enterprise-packaging-pricing-options.html"],
    },
    {
      q: "Лиценз VMware-ээс өөр виртуалчлал руу шилжиж болох уу?",
      a: "Болно. VUL нь зөөврийн лиценз тул VMware-ээс Hyper-V, Proxmox, Nutanix AHV эсвэл үүлэн орчин руу шилжихэд ажлын ачааллаа дагуулан шилжүүлж ашиглана. Хуучин CPU socket-оор тоологддог лицензтэй бол VUL руу хөрвүүлэх хувилбарыг сунгалтын үед харьцуулж өгнө.",
      sources: ["https://www.veeam.com/try-vul.html"],
    },
    {
      product: "Veeam Backup for Microsoft 365",
      q: "Microsoft 365-ийн имэйл, OneDrive-ыг нөөцлөх шаардлагатай юу?",
      a: "Microsoft үйлчилгээгээ ажиллуулах үүрэгтэй ч устгасан, хорлон өөрчилсөн өгөгдлийг урт хугацаанд сэргээх нь хэрэглэгчийн хариуцлага. Veeam Backup for Microsoft 365 нь Exchange, OneDrive, SharePoint, Teams-ийг хэрэглэгчийн тоогоор лицензлэн нөөцөлдөг.",
    },
    {
      q: "Захиалга дуусвал нөөцлөсөн өгөгдөл маань яах вэ?",
      a: "Нөөцлөсөн файл танай хадгалах төхөөрөмж дээр хэвээр үлдэнэ. Харин шинэ нөөцлөлт хийх, дэмжлэг авах боломж зогсдог тул сунгалтын огноог бид урьдчилан сануулна. Захиалгын хугацаанд 24/7 техникийн дэмжлэг багтдаг.",
      sources: ["https://www.veeam.com/faq.html"],
    },
  ],

  acronis: [
    {
      product: "Acronis Cyber Protect",
      q: "Acronis Cyber Protect-ийн Standard, Advanced, Backup Advanced-ын ялгаа юу вэ?",
      a: "Бүгд нөөцлөлт болон вирус, ransomware-ээс хамгаалалтыг нэг агентад нэгтгэдэг. Standard нь жижиг, дунд байгууллага, салбар офист зориулсан. Backup Advanced нь нөөцлөлтийн ахисан боломжид төвлөрдөг (төвлөрсөн нөөцлөлтийн төлөвлөгөө, соронзон хальс, SAN snapshot). Advanced нь хоёулангийнх нь ахисан боломж дээр EDR, нэг товшилтоор сэргээх зэргийг нэмнэ.",
      sources: ["https://www.acronis.com/en/products/cyber-protect/licensing/", "https://www.acronis.com/en-us/products/cyber-protect/purchasing/"],
    },
    {
      product: "Acronis Cyber Protect",
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Хамгаалж буй төхөөрөмж бүрт нэг лиценз хэрэгтэй бөгөөд төхөөрөмжийн төрлөөр ялгагдана: ажлын компьютер, сервер, виртуал хост. Жишээ нь 10 компьютер, 2 сервертэй бол 10 workstation, 2 server лиценз авна.",
      sources: ["https://acronis.com/en-us/company/licensing/"],
    },
    {
      q: "Үүлэн хадгалах сан багтсан уу?",
      a: "Захиалгат лиценз бүр Acronis-ийн үүлэн сангаас тодорхой хэмжээг (төхөөрөмжийн төрлөөс хамаарч 50–250 ГБ) үнэгүй агуулдаг. Илүү их зай хэрэгтэй бол нэмж авна, эсвэл өөрийн NAS, сервер рүү нөөцөлнө.",
      sources: ["https://www.acronis.com/en-eu/products/cyber-protect/"],
    },
    {
      q: "Интернэтгүй, дотоод сүлжээнд ажиллуулж болох уу?",
      a: "Болно. Удирдлагын серверийг өөрийн дотоод сүлжээнд суулгах (on-premises) хувилбар байдаг тул гадагш холболт хязгаарлагдмал байгууллагад тохирно. Үүлэн консолоор удирдах хувилбар нь сервер суулгах шаардлагагүй.",
    },
    {
      q: "1, 3, 5 жилийн захиалгын аль нь ашигтай вэ?",
      a: "Олон жилийн захиалга жилд ногдох үнээрээ хямд бөгөөд үнийн өсөлтөөс хамгаалдаг. Төхөөрөмжийн тоо тогтвортой бол 3 жил, ойрын хугацаанд өөрчлөгдөх бол 1 жил тохиромжтой.",
      sources: ["https://www.acronis.com/en/products/cyber-protect/purchasing/backup.md"],
    },
  ],

  crowdstrike: [
    {
      product: "CrowdStrike Falcon",
      q: "Falcon Go, Pro, Enterprise-ийн ялгаа юу вэ?",
      a: "Go нь шинэ үеийн антивирус, төхөөрөмж (USB) хяналттай суурь багц. Pro дээр firewall-ыг төвлөрсөн удирдах, аюулын мэдээлэл нэмэгдэнэ. Enterprise нь EDR буюу халдлагыг илрүүлж, шалгаж, хариу арга хэмжээ авах боломж, аюул идэвхтэй хайх үйлчилгээг нэмдэг. 24/7 мэргэжилтнээр хянуулах бол Falcon Complete MDR байна.",
      sources: ["https://crowdstrike.com/products"],
    },
    {
      product: "CrowdStrike Falcon",
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Хамгаалж буй төхөөрөмж (компьютер, сервер) тус бүрээр тоологдоно. Сар бүр эсвэл жилээр төлөх сонголттой бөгөөд жилийн төлбөр хямд тусна.",
      sources: ["https://www.crowdstrike.com/en-us/pricing/"],
    },
    {
      q: "Компьютер удаашруулах уу, сервер суулгах шаардлагатай юу?",
      a: "Falcon нь нэг хөнгөн агент, бүхэлдээ үүлэн дээрх консолтой тул дотоодод удирдлагын сервер суулгах шаардлагагүй. Агентыг хэдхэн минутад тараан суулгаж, бүх төхөөрөмжийг нэг консолоос хянана.",
      sources: ["https://crowdstrike.com/products/bundles/falcon-enterprise/"],
    },
    {
      q: "Туршиж үзэж болох уу?",
      a: "CrowdStrike 15 хоногийн туршилтын хувилбартай. Туршилтын үеэр одоогийн антивирустайгаа харьцуулж, илрүүлэлтийн үр дүнг хамт үнэлж болно.",
      sources: ["https://crowdstrike.com/pricing"],
    },
  ],

  trendai: [
    {
      q: "TrendAI гэж юу вэ, Trend Micro-той ямар холбоотой вэ?",
      a: "TrendAI нь Trend Micro компанийн байгууллагын аюулгүй байдлын шийдлийн шинэ брэнд. Үндсэн платформ нь TrendAI Vision One — endpoint, имэйл, сүлжээ, үүлэн орчин, хэрэглэгчийн эрхийн хамгаалалтыг нэг дор нэгтгэдэг.",
      sources: ["https://newsroom.trendmicro.com/2026-02-25-TrendAI-Flex-Delivers-Flexibility,-Scalability-and-Control-to-Streamline-Licensing"],
    },
    {
      product: "TrendAI Flex",
      q: "Кредитэд суурилсан лиценз (TrendAI Flex) хэрхэн ажилладаг вэ?",
      a: "Гэрээний хугацаанд хэрэглэх кредитээ урьдчилан худалдаж аваад, Vision One-ийн хүссэн шийдэлдээ (endpoint, имэйл, үүл гэх мэт) хуваарилна. Хэрэгцээ өөрчлөгдвөл ашиглагдаагүй кредитээ өөр шийдэл рүү шилжүүлж болно. Кредит гэрээний хугацаа дуусахад хүчингүй болдог тул бодит хэрэгцээгээрээ тооцох нь чухал.",
      sources: ["https://docs.trendmicro.com/en-us/documentation/article/trend-vision-one-what-is-trendai-flex-faq"],
    },
    {
      product: "Vision One Endpoint Security",
      q: "Endpoint Security-ийн Core, Essentials, Pro-ийн ялгаа юу вэ?",
      a: "Core нь суурь хамгаалалт, Essentials дээр нэмэлт хяналт, Pro нь серверийн ахисан хамгаалалт (эмзэг байдлыг нөхөх virtual patching гэх мэт) зэргийг агуулна. Багц бүр төхөөрөмж тутамд өөр хэмжээний кредит зарцуулдаг тул хэдэн компьютер, сервертэйгээ хэлбэл кредитийн тооцоог гаргаж өгнө.",
      sources: ["https://docs.trendmicro.com/en-us/documentation/article/trend-vision-one-credit-allocation-swp"],
    },
    {
      q: "Хуучин Apex One, Deep Security лицензтэй бол яах вэ?",
      a: "Хуучин лицензийг Vision One руу шилжүүлэхэд эрхийг нь кредит болгон хөрвүүлдэг тул хөрөнгө оруулалт алдагдахгүй. Шилжилтийн хувилбарыг сунгалтын үнийн санал дээр харьцуулж өгнө.",
      sources: ["https://docs.trendmicro.com/en-us/documentation/article/trend-vision-one-license-units-redeem"],
    },
  ],

  jetbrains: [
    {
      q: "Байгууллагын болон хувийн (personal) лицензийн ялгаа юу вэ?",
      a: "Байгууллагын лицензийг компани худалдаж аваад ажилтандаа оноож, ажилтан солигдоход шилжүүлнэ. Хувийн лиценз нь хувь хүн өөрийн мөнгөөр авдаг бөгөөд компани төлж, эсвэл ажилтан хооронд дамжуулж болохгүй. Компанийн нэхэмжлэхээр авах бол байгууллагын лиценз хэрэгтэй.",
      sources: ["https://sales.jetbrains.com/hc/en-gb/sections/201620005-License-types"],
    },
    {
      q: "Захиалгаа сунгахгүй бол програм ажиллахаа болих уу?",
      a: "Үгүй байж болно. 12 сар дараалан төлсөн захиалга «perpetual fallback license» олгодог — захиалга дууссан ч тухайн хугацааны эхэнд байсан хувилбарыг байнга ашиглах эрх. Зөвхөн шинэ хувилбар, шинэчлэлт авах эрх зогсоно.",
      sources: ["https://sales.jetbrains.com/hc/articles/207240845"],
    },
    {
      product: "All Products Pack",
      q: "All Products Pack хэзээ ашигтай вэ?",
      a: "IntelliJ IDEA Ultimate, PyCharm, WebStorm, Rider, GoLand, DataGrip зэрэг бүх IDE-г нэг лицензэд багтаадаг. Хөгжүүлэгч хоёроос дээш хэл, IDE ашигладаг бол тус тусад нь авахаас хямд тусна.",
      sources: ["https://www.componentsource.com/product/jetbrains-all-products-pack/factsheet"],
    },
    {
      q: "Нэг лицензийг хэдэн хөгжүүлэгч ашиглах вэ?",
      a: "Лиценз хүнд оногддог — хөгжүүлэгч бүр өөрийн лицензтэй байна. Тухайн хүн өөрийн хэд хэдэн компьютерт ашиглаж болно. Олон багт лицензийг хэрэгцээгээр нь хөдөлгөх бол JetBrains-ийн лиценз удирдах хэрэгслээр төвлөрсөн удирдана.",
      sources: ["https://www.jetbrains.com/help/webstorm/2024.1/product-licensing-and-special-offers-faq.html"],
    },
    {
      q: "Үнэгүй хувилбар бий юу?",
      a: "Оюутан, багш нарт All Products Pack-ийг үнэгүй олгох хөтөлбөр байдаг, мөн зарим IDE арилжааны бус хэрэглээнд үнэгүй. Байгууллагын арилжааны ажилд төлбөртэй лиценз шаардлагатай.",
      sources: ["https://www.jetbrains.com/help/webstorm/2024.1/product-licensing-and-special-offers-faq.html"],
    },
  ],

  atlassian: [
    {
      product: "Jira",
      q: "Jira-г үнэгүй ашиглаж болох уу?",
      a: "Jira Cloud-ын Free төлөвлөгөө 10 хүртэл хэрэглэгч, 2 ГБ хадгалах сантай, олон нийтийн форумын дэмжлэгтэй. Багийн тоо 10-аас хэтэрвэл Standard эсвэл Premium руу шилжинэ.",
      sources: ["https://www.atlassian.com/licensing/jira-software"],
    },
    {
      product: "Jira / Confluence Cloud",
      q: "Standard, Premium, Enterprise-ийн ялгаа юу вэ?",
      a: "Standard нь 250 ГБ сан, ажлын цагийн дэмжлэгтэй. Premium нь хязгааргүй сан, 24/7 дэмжлэг, 99.9% ажиллагааны баталгаа (SLA), олон багийн төлөвлөлтийн нэмэлт боломжтой. Enterprise нь олон сайт, илүү өндөр SLA, аюулгүй байдал, удирдлагын нарийн тохиргоо шаардсан том байгууллагад зориулагдсан.",
      sources: ["https://www.atlassian.com/software/jira/pricing"],
    },
    {
      q: "Өөрийн сервер дээр (Server, Data Center) суулгаж болох уу?",
      a: "Server хувилбарын дэмжлэг 2024 оны 2-р сард дууссан. Data Center хувилбарыг ч Atlassian аажмаар зогсоохоо зарласан тул шинээр эхлэх байгууллагад Cloud-ыг зөвлөдөг. Одоо Server, Data Center ашиглаж байгаа бол Cloud руу шилжих төлөвлөгөөг хамт гаргана.",
      sources: ["https://community.atlassian.com/forums/discussion/3179864/evolving-atlassian-hosting-models-from-jira-server-to-isolated-cloud"],
    },
    {
      q: "Сарын болон жилийн төлбөрийн ялгаа юу вэ?",
      a: "Сарын төлбөр бодит хэрэглэгчийн тоогоор тооцогдоно. Жилийн захиалга хэрэглэгчийн тоогоор шатлал (tier) сонгож урьдчилан төлдөг бөгөөд нэгж үнэ нь хямд тусах боломжтой. Багийн тоо тогтвортой бол жилийн, хурдан өсөж буй бол сарын төлбөр тохиромжтой.",
      sources: ["https://www.atlassian.com/software/jira/pricing"],
    },
  ],

  paessler: [
    {
      product: "PRTG Network Monitor",
      q: "PRTG-ийн лиценз юугаар тоологддог вэ?",
      a: "PRTG «сенсор»-оор тоологддог. Сенсор гэдэг нь нэг төхөөрөмжийн хянах нэг үзүүлэлт: CPU-ийн ачаалал, дискний зай, свичийн нэг порт гэх мэт. Лицензүүд зөвхөн сенсорын дээд тоогоороо ялгаатай, бүх боломж бүгдэд нь адил.",
      sources: ["https://helpdesk.paessler.com/en/support/solutions/articles/76000063989"],
    },
    {
      product: "PRTG Network Monitor",
      q: "Манайд хэдэн сенсор хэрэгтэй вэ?",
      a: "Дунджаар нэг серверт 5–10 сенсор, свичид порт бүрт нэг сенсор хэрэгтэй. Ойролцоогоор PRTG 500 нь 50 орчим, PRTG 1000 нь 100 орчим төхөөрөмж хянана. Сүлжээ өсөхөд сенсор хурдан нэмэгддэг тул нөөцтэй сонгохыг зөвлөдөг.",
      sources: ["https://helpdesk.paessler.com/en/support/solutions/articles/76000063989", "https://autoupdate.paessler.com/pricing"],
    },
    {
      product: "PRTG Network Monitor",
      q: "Хоёр лиценз нийлүүлж ашиглаж болох уу?",
      a: "Үгүй. Нэг PRTG суулгац зөвхөн нэг лицензийн түлхүүр хүлээн авдаг тул PRTG 500, PRTG 1000 хоёрыг худалдаж аваад 1,500 сенсортой болгож болохгүй. Илүү сенсор хэрэгтэй бол том лиценз рүү шилжүүлнэ.",
      sources: ["https://www.paessler.com/prtg/how-to-buy"],
    },
    {
      q: "Үнэгүй хувилбар, туршилт бий юу?",
      a: "PRTG 30 хоногийн туршилттай. Туршилт дуусахад 100 сенсорын үнэгүй хувилбар руу шилжиж ажилласаар үлдэнэ — маш жижиг сүлжээнд хангалттай.",
      sources: ["https://www.paessler.com/prtg/how-to-buy-hosted"],
    },
  ],

  solarwinds: [
    {
      product: "SolarWinds Observability Self-Hosted",
      q: "SolarWinds-ийн лиценз юугаар тоологддог вэ?",
      a: "SolarWinds Observability Self-Hosted (хуучнаар Hybrid Cloud Observability) нь хянаж буй зангилаагаар (node) — сервер, свич, роутер гэх мэт төхөөрөмжөөр тоологдоно. Лиценз зөвхөн захиалгат бөгөөд жил бүр төлөгддөг.",
      sources: ["https://www.solarwinds.com/hybrid-cloud-observability/pricing"],
    },
    {
      product: "SolarWinds Observability Self-Hosted",
      q: "Essentials, Advanced, Premier-ийн ялгаа юу вэ?",
      a: "Essentials нь сүлжээ, сервер, апп-ын хяналт, лог шинжилгээ, IP хаягийн удирдлагыг агуулна. Advanced дээр машин сургалтад суурилсан сэрэмжлүүлэг, сүлжээний гүн шинжилгээ, хадгалах төхөөрөмж, вэбийн гүйцэтгэлийн хяналт нэмэгдэнэ. Premier нь бусад системтэй өргөн уялдаатай хамгийн бүрэн хувилбар.",
      sources: ["https://documentation.solarwinds.com/en/Success_Center/orionplatform/Content/orion_platform_licensing_model.htm"],
    },
    {
      q: "Хуучин NPM, SAM зэрэг модулийн лицензтэй бол яах вэ?",
      a: "Тусдаа модулиудыг Observability Self-Hosted-ийн нэг лиценз рүү хөрвүүлж болно — хөрвүүлсний дараа хуучин модулийн лиценз нөөцөд хадгалагдаж, буцаж шилжих боломжтой. Сунгалтын үед хоёр хувилбарын үнийг харьцуулж өгнө.",
      sources: ["https://documentation.solarwinds.com/en/success_center/orionplatform/content/swo/activate-hco-license.htm"],
    },
    {
      q: "Өөрийн серверт суулгах уу, үүлэн дээр үү?",
      a: "Self-Hosted хувилбарыг өөрийн дотоод серверт эсвэл өөрийн удирддаг Azure, AWS, GCP орчинд суулгадаг тул хяналтын өгөгдөл танай мэдэлд үлдэнэ. Бүрэн үүлэн хувилбар нь SolarWinds Observability SaaS бөгөөд хоёрыг холбож ашиглаж болно.",
      sources: ["https://www.solarwinds.com/ja/hybrid-cloud-observability/pricing"],
    },
  ],

  tenable: [
    {
      product: "Tenable Nessus",
      q: "Nessus Professional, Nessus Expert хоёрын ялгаа юу вэ?",
      a: "Хоёулаа эмзэг байдлын болон тохиргооны стандартын шалгалт хийнэ. Expert дээр вэб аппликейшн шалгах (DAST), интернэтэд ил гарсан хөрөнгөө илрүүлэх (EASM), үүлэн тохиргоо шалгах боломж нэмэгддэг. Nessus нь нэг шалгагчийн захиалга бөгөөд дотоод сүлжээгээ тогтмол шалгадаг IT ажилтан, аудиторт тохирно.",
      sources: ["https://docs.tenable.com/quick-reference/licensing-guide/Content/tenable-nessus-licensing.htm"],
    },
    {
      q: "Tenable Vulnerability Management юугаар тоологддог вэ?",
      a: "Nessus-ээс бусад Tenable бүтээгдэхүүн хөрөнгөөр (asset) — шалгагдсан компьютер, сервер, төхөөрөмжөөр тоологдоно. Хэдий чинээ олон хөрөнгө авна, нэгжийн үнэ төдий чинээ буурдаг. Нэг төхөөрөмжийг олон удаа тоолохгүйн тулд систем давхардлыг автоматаар ялгадаг.",
      sources: ["https://docs.tenable.com/quick-reference/licensing-guide/Content/Welcome.htm", "https://docs.tenable.com/vulnerability-management/Content/GettingStarted/Licenses.htm"],
    },
    {
      q: "Nessus хангалттай юу, эсвэл Vulnerability Management хэрэгтэй юу?",
      a: "Цөөн сервертэй, нэг хүн шалгалт хийдэг бол Nessus Professional хангалттай. Олон салбар, олон зуун төхөөрөмж, агентаар тасралтгүй хянах, эрсдэлийг төвлөрсөн тайлагнах хэрэгтэй бол Tenable Vulnerability Management (үүлэн) эсвэл Security Center (дотоод) тохирно.",
    },
    {
      q: "Захиалга дуусвал юу болох вэ?",
      a: "Захиалга дуусахад Nessus шинэ эмзэг байдлын мэдээлэл (plugin), програмын шинэчлэлтийг авахаа больдог. Шинэ эмзэг байдал өдөр бүр гардаг тул шинэчлэлтгүй шалгагч хурдан хуучирна.",
      sources: ["https://docs.tenable.com/generalrequirements/Content/NessusLicensingRequirements.htm"],
    },
  ],

  qualys: [
    {
      product: "Qualys VMDR",
      q: "Qualys VMDR юугаар тоологддог вэ?",
      a: "VMDR нь хөрөнгөөр (asset) тоологддог бөгөөд бүхэлдээ үүлэн дээр ажилладаг тул шалгах програм суулгаж, шинэчлэх шаардлагагүй. Нэг төхөөрөмжийг сканнер, агент хоёулаа шалгасан ч нэг хөрөнгө гэж тооцно.",
      sources: ["https://www.qualys.com/forms/vmdr/qradar", "https://docs.qualys.com/en/qlu/latest/introduction_to_qlu/product_based_qlu_calculation.htm"],
    },
    {
      q: "Үнэгүй хувилбар бий юу?",
      a: "Qualys Community Edition үнэгүй: 16 дотоод, 3 гадаад хөрөнгө болон нэг вэб аппликейшныг шалгана. Жижиг байгууллага, туршилтад тохиромжтой.",
      sources: ["https://blog.qualys.com/news/2018/08/01/qualys-helps-smaller-organizations-secure-hybrid-it-with-free-offering"],
    },
    {
      q: "Сканнер, Cloud Agent хоёрын аль нь хэрэгтэй вэ?",
      a: "Cloud Agent-ыг компьютер, серверт суулгавал сүлжээнээс гадуур, алсаас ажиллаж буй төхөөрөмжийг ч тасралтгүй хянана. Агент суулгах боломжгүй свич, принтер зэргийг виртуал сканнераар шалгадаг. Ихэнх байгууллага хоёуланг хамт ашигладаг.",
      sources: ["https://qualys.eu/docs/vmdr-ebook.pdf"],
    },
    {
      q: "Засвар (patch) суулгалтыг Qualys-аар хийж болох уу?",
      a: "Болно. Patch Management модуль нь илрүүлсэн эмзэг байдлыг Cloud Agent ашиглан засвараар хаадаг — алсын болон үүлэн дээрх төхөөрөмжид ч хүрнэ. VMDR дээр нэмэлтээр авна.",
      sources: ["https://qualys.com/enterprises/qualysguard/web-application-firewall/pricing"],
    },
  ],

  commvault: [
    {
      q: "Commvault Cloud SaaS, өөрөө удирддаг (self-managed) хувилбарын ялгаа юу вэ?",
      a: "SaaS хувилбарт нөөцлөлтийн дэд бүтэц, хадгалах санг Commvault өөрөө удирдана — сервер суулгах шаардлагагүй. Self-managed хувилбарт програмыг өөрийн серверт суулгаж, өгөгдөл танай хадгалах төхөөрөмжид үлдэнэ. Дотоод журам, өгөгдлийн байршлын шаардлагаас хамаарч сонгоно.",
      sources: ["https://www.eon.io/blog/commvault-pricing"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Ажлын ачааллаас хамаарна: сервер, файлын өгөгдлийг нөөцлөхөд хамгаалж буй анхдагч өгөгдлийн хэмжээгээр (front-end терабайт) эсвэл виртуал машинаар, имэйл, Microsoft 365 зэрэг үйлчилгээг хэрэглэгчийн тоогоор тооцно.",
      sources: ["https://www.bechtle.com/gb/finder/product-family/commvault-cloud--0501M6001--f"],
    },
    {
      product: "Microsoft 365 Backup",
      q: "Microsoft 365-ийн нөөцлөлт юуг хамардаг вэ?",
      a: "Exchange Online, OneDrive, SharePoint, Teams-ийг, мөн хуваалцсан болон бүлгийн шуудангийн хайрцгийг нөөцөлнө. Standard, Enterprise багцууд нь хэрэглэгч тутамд багтсан хадгалах сангаараа ялгаатай.",
      sources: ["https://www.commvault.com/saas-pricing"],
    },
    {
      q: "Ransomware-ийн дараа сэргээхэд хэрхэн тусалдаг вэ?",
      a: "Нөөцлөлтийг өөрчлөх боломжгүй (immutable) хадгалж, нөөцөнд нуугдсан хортой програмыг сэргээхээс өмнө шалгаж, цэвэр цэгээс сэргээх боломж олгодог. Ийм боломжууд тусдаа кибер тэсвэржилтийн лицензээр нэмэгддэг.",
      sources: ["https://www.bechtle.com/be/finder/product-family/commvault-cloud--0501M6001--f"],
    },
  ],

  netwrix: [
    {
      product: "Netwrix Auditor",
      q: "Netwrix Auditor-ийн лиценз юугаар тоологддог вэ?",
      a: "Ихэнх модуль нь Active Directory болон Entra ID-ийн идэвхтэй хэрэглэгчийн тоогоор тоологдоно. Идэвхгүй болгосон, устгасан хэрэглэгч, компьютер, бүлгийн бүртгэл тоонд орохгүй. Сүлжээний төхөөрөмжийн модуль төхөөрөмжөөр, Oracle-ийн модуль процессороор тоологддог.",
      sources: ["https://docs.netwrix.com/docs/kb/auditor/features-and-operations/glossaries-and-faqs/netwrix-auditor-licensing-faqs", "https://docs.netwrix.com/docs/kb/auditor/configuration-and-setup/active-directory-auditing/determining-the-number-of-enabled-active-directory-user-accounts"],
    },
    {
      product: "Netwrix Auditor",
      q: "Netwrix Auditor юуг хянадаг вэ?",
      a: "Active Directory, файл сервер, SQL Server, VMware, Microsoft 365 зэрэгт хэн, юуг, хэзээ өөрчилснийг бүртгэж, сэжигтэй үйлдлийг мэдээлж, аудитын шаардлагад тохирсон бэлэн тайлан гаргана. Санхүү, төрийн байгууллагын хяналт шалгалтад ихэвчлэн шаардагддаг.",
    },
    {
      q: "Лицензийн тоог бууруулж болох уу?",
      a: "Болно. Хянах шаардлагагүй хэлтэс (OU), үйлчилгээний бүртгэлийг хяналтын хүрээнээс хасвал тоолох хэрэглэгчийн тоо буурна. Худалдан авахаасаа өмнө идэвхтэй хэрэглэгчийн бодит тоогоо тоолоход бид тусална.",
      sources: ["https://docs.netwrix.com/docs/kb/auditor/configuration-and-setup/active-directory-auditing/reducing-the-used-active-directory-and-entra-id-license-counts"],
    },
    {
      q: "Netwrix-ийн бусад бүтээгдэхүүн юугаар тоологддог вэ?",
      a: "Бүтээгдэхүүн бүр өөрийн хэмжүүртэй: Privilege Secure нь админ хэрэглэгчээр, Endpoint Protector нь ажлын компьютераар, PolicyPak нь төхөөрөмжөөр, Identity Manager нь хэрэглэгчээр тоологдоно.",
      sources: ["https://netwrix.com/en/legal/netwrix-product-licensing-and-unit-of-measurement-definitions/"],
    },
  ],

  forcepoint: [
    {
      product: "Forcepoint DLP",
      q: "Forcepoint DLP-ийн IP Protection, Compliance лицензийн ялгаа юу вэ?",
      a: "Compliance нь хувийн мэдээлэл, картын дугаар зэрэг зохицуулалтад хамаарах өгөгдлийг хамгаалахад төвлөрдөг. IP Protection нь үүн дээр оюуны өмч, нууц баримтыг илрүүлэх машин сургалтын ангилагч, эрсдэлээр зэрэглэх шинжилгээг нэмдэг. Нэг суулгацад хоёр төрлийг хольж болохгүй.",
      sources: ["https://help.forcepoint.com/dlp/10/dlphelp/D87ECAF0-7ABE-4B56-A884-E7AA07EEF3D5.html"],
    },
    {
      product: "Forcepoint DLP",
      q: "DLP ямар сувгийг хамгаалдаг вэ?",
      a: "Ажлын компьютер (USB, хэвлэх, хуулах), сүлжээ, имэйл, вэб, үүлэн апп болон файл сервер дэх нууц өгөгдлийг илрүүлэх (Discover) модулиуд байдаг. Аль сувгаар мэдээлэл алдагдах эрсдэл өндөр байгаагаас хамаарч модулиа сонгоно.",
      sources: ["https://help.forcepoint.com/dlp/891/dlphelp/D87ECAF0-7ABE-4B56-A884-E7AA07EEF3D5.html"],
    },
    {
      q: "DLP нэвтрүүлэхэд хэр хугацаа шаардах вэ?",
      a: "Технологи суулгах нь хурдан ч ямар өгөгдөл нууц болохыг тодорхойлох, бодлого тааруулах, ажилтнуудын ажлыг саатуулахгүй байх тохиргоо хийхэд хэдэн долоо хоног зарцуулдаг. Эхлээд зөвхөн хянах горимоор ажиллуулж, дараа нь хориглох горимд шилжүүлэхийг зөвлөдөг.",
    },
  ],

  abbyy: [
    {
      product: "FineReader PDF",
      q: "FineReader PDF Standard, Corporate хоёрын ялгаа юу вэ?",
      a: "Хоёулаа PDF засах, скан хийсэн баримтыг OCR-оор текст болгох боломжтой. Corporate дээр хоёр баримтыг харьцуулах, скан, хөрвүүлэлтийг автоматжуулах (сард 5,000 хуудас хүртэл) боломж нэмэгдэнэ. Бичиг хэргийн их урсгалтай албанд Corporate тохирно.",
      sources: ["https://digital.abbyy.com/hubfs/content/licensing-overview-abbyy-finereader-en.pdf"],
    },
    {
      product: "FineReader PDF",
      q: "Байгууллагад ямар төрлийн лиценз байдаг вэ?",
      a: "Per Seat нь нэг компьютерт, Remote User нь нэг хүнд (тэр хүн хаанаас ч ашиглана), Concurrent нь зэрэг ашиглах хүний тоогоор тоологддог. Concurrent нь зөвхөн Corporate-д байдаг бөгөөд ээлжээр ашигладаг олон хэрэглэгчтэй албанд хэмнэлттэй. Эдгээр нь 5-аас доошгүй лицензээр, 50-аас дээш бол бүх байгууллагын (site) лицензээр авдаг.",
      sources: ["https://pdf.abbyy.com/licensing/pricing/"],
    },
    {
      q: "Mac дээр ашиглаж болох уу?",
      a: "Болно, гэхдээ Mac хувилбарт байгууллагын лицензээс зөвхөн Per Seat төрөл боломжтой. Бусад төрлийн лиценз Windows-д зориулагдсан.",
      sources: ["https://pdf.abbyy.com/licensing/pricing/"],
    },
    {
      q: "Туршиж үзэж болох уу?",
      a: "Байгууллагын туршилтаар 5 лицензийг 30 хоног (эсвэл тус бүр 100 хуудас экспортлох хүртэл) ашиглаж болно.",
      sources: ["https://pdf.abbyy.com/licensing-test"],
    },
  ],

  "pdf-xchange": [
    {
      product: "PDF-XChange Editor",
      q: "PDF-XChange Editor, Editor Plus, PRO-гийн ялгаа юу вэ?",
      a: "Editor нь PDF унших, засах, тайлбар бичих, гарын үсэг зурах үндсэн хэрэгсэл. Editor Plus дээр сайжруулсан OCR, бөглөх маягт үүсгэх, динамик тамга, баримт харьцуулах зэрэг нэмэгдэнэ. PRO нь Editor Plus дээр олон файлыг бөөнөөр хөрвүүлэх PDF-Tools, PDF принтер болон SharePoint-ын нэмэлт уялдааг багтаадаг.",
      sources: ["https://www.pdf-xchange.com/product/pdf-xchange-pro", "https://pdf-xchange.com/product/pdf-xchange-editor"],
    },
    {
      q: "Лиценз нэг удаагийнх уу, захиалгат уу?",
      a: "PDF-XChange-ийн лиценз нэг удаа төлөөд байнга ашигладаг (perpetual) бөгөөд эхний жилийн засвар үйлчилгээ багтсан — энэ хугацаанд бүх шинэ хувилбарыг авна. Үүний дараа засвар үйлчилгээгээ сунгавал шинэчлэлтээ авсаар байна, сунгахгүй ч програм ажилласаар үлдэнэ.",
      sources: ["https://www.pdf-xchange.com/product/pdf-xchange-editor/features-group/100/features"],
    },
    {
      q: "Adobe Acrobat-ын оронд ашиглаж болох уу?",
      a: "Ихэнх өдөр тутмын ажилд — PDF засах, тайлбар, маягт бөглөх, OCR, цахим гарын үсэг — хангалттай бөгөөд нэг удаагийн лицензтэй тул урт хугацаанд хямд тусдаг. Adobe-ийн үүлэн үйлчилгээ, Acrobat Sign-тай нягт уялдаа хэрэгтэй бол Acrobat-ыг сонгоно.",
    },
    {
      q: "Олон хэрэглэгчид хямдралтай юу?",
      a: "Лиценз 3, 5, 10, 25, 50, 100-аас эхлээд бүх байгууллагын (site) багц хүртэл зарагддаг бөгөөд багц томрох тусам нэг хэрэглэгчид ногдох үнэ буурдаг.",
      sources: ["https://www.pdf-xchange.com/product/pdf-xchange-editor/features-group/89/features"],
    },
  ],

  chaos: [
    {
      product: "V-Ray",
      q: "V-Ray Solo, Premium, Enterprise-ийн ялгаа юу вэ?",
      a: "Solo нь нэг компьютерт бэхлэгдсэн лиценз. Premium нь сүлжээний (floating) лиценз тул аль ч компьютерт ашиглах бөгөөд Phoenix, Chaos Scans, Player, Cloud рендерийн кредит зэргийг нэмж багтаадаг. Enterprise нь Premium-тэй ижил боломжтой ч 5-аас дээш лиценз авахад нэгж үнэ нь хямд.",
      sources: ["https://design8.freshdesk.com/en/support/solutions/articles/47001236794-new-license-model-dated-july-2022"],
    },
    {
      product: "V-Ray",
      q: "3ds Max, SketchUp, Revit-д тусад нь лиценз авах уу?",
      a: "Үгүй. Нэг V-Ray лиценз 3ds Max, SketchUp, Revit, Rhino, Maya, Cinema 4D, Unreal зэрэг бүх дэмжигдсэн програмд ажилладаг.",
      sources: ["https://www.toolfarm.com/?p=82532"],
    },
    {
      q: "Рендерийг хэд хэдэн компьютер дээр хуваан хийж болох уу?",
      a: "Болно, гэхдээ ажлын компьютерийн лиценз ихэвчлэн рендер ферм хамардаггүй. Тусдаа render node лицензээр нэмэлт компьютеруудыг рендерт оролцуулна — ажлын станцын лицензээс хямд.",
      sources: ["https://www.chaos.com/vray/render-node"],
    },
    {
      q: "Corona, Enscape хоёр V-Ray-аас юугаараа ялгаатай вэ?",
      a: "Corona нь архитектурын дүрслэлд төвлөрсөн, тохиргоо цөөн, хурдан сурдаг рендерер. Enscape нь Revit, SketchUp дотор бодит цагаар харуулах, үйлчлүүлэгчид хурдан танилцуулахад зориулагдсан. V-Ray нь хамгийн өргөн хэрэглээтэй, кино, VFX хүртэл хамардаг.",
      sources: ["https://www.cgchannel.com/2025/05/chaos-updates-v-ray-corona-and-enscape-subscription-plans/"],
    },
  ],

  lira: [
    {
      q: "LIRA-SAPR гэж юу вэ?",
      a: "LIRA-SAPR нь барилгын бүтээцийг төгсгөлөг элементийн аргаар статик, динамик (газар хөдлөлт орно) тооцоолж, ган, төмөр бетон элементийг шалгаж, зохион бүтээдэг програм. Барилгын бүтээцийн инженерүүд ашигладаг.",
      sources: ["https://www.liraland.com/lira/"],
    },
    {
      q: "Архитектурын загвараа LIRA руу шилжүүлж болох уу?",
      a: "Болно. SAPFIR модуль нь BIM загварыг хүлээн авч, тооцооны загвар болгон LIRA руу дамжуулдаг тул бүтээцийг дахин зурах шаардлагагүй.",
      sources: ["https://help.liraland.com/en-gb/video/sapfir-3d-lesson-5-export-to-lira-sapr.html"],
    },
    {
      q: "Ямар хувилбар, модуль авах вэ?",
      a: "LIRA модульчлагдсан бүтээгдэхүүн: тооцооны цөм, ган, төмөр бетоны зохион бүтээх модуль, SAPFIR зэргийг ажлын хэрэгцээгээр нийлүүлдэг. Ямар төрлийн барилга (өндөр, үйлдвэрийн, гүүр гэх мэт) тооцдогоо хэлбэл тохирох багцыг сонгоно.",
    },
  ],

  zimbra: [
    {
      q: "Zimbra Open Source, Standard, Professional-ын ялгаа юу вэ?",
      a: "Open Source хувилбар үнэгүй ч ахисан боломж, албан техникийн дэмжлэггүй. Standard нь имэйл, календарь, харилцагчийн үндсэн боломжтой. Professional дээр Outlook-тэй холбогдох, утсанд ActiveSync-ээр синк хийх, архив, хайлт (Archiving & Discovery) нэмэгдэнэ.",
      sources: ["https://wiki.xmission.com/Purchasing_Zimbra_Licensing_and_Support"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Шуудангийн хайрцгаар (mailbox) тоологдоно. Жилийн захиалгаар эсвэл нэг удаагийн лицензээр авч болох бөгөөд нэг удаагийн лицензэд дор хаяж нэг жилийн дэмжлэгийн гэрээ хамт авах шаардлагатай.",
      sources: ["https://xmission.com/licensing", "https://www.cloudhosting.lv/eng/zimbra-collaboration-suite"],
    },
    {
      q: "Өөрийн сервер дээр имэйлээ барих нь ямар давуу талтай вэ?",
      a: "Имэйлийн өгөгдөл байгууллагын өөрийн сервер дээр үлдэх тул өгөгдлийн байршлын шаардлагатай төрийн болон санхүүгийн байгууллагад тохиромжтой. Харин серверийн засвар, нөөцлөлт, аюулгүй байдлыг өөрөө хариуцна.",
    },
  ],

  zstack: [
    {
      q: "ZStack юунд зориулагдсан бэ?",
      a: "ZStack нь серверүүд дээрээ виртуал машин ажиллуулах (ZSphere), хувийн үүл байгуулах (ZStack Cloud), хадгалах сан, тооцооллыг нэгтгэсэн гиперконвергент (HCI) дэд бүтэц үүсгэх платформ. VMware-ийн өөр хувилбар хайж буй байгууллагууд ихэвчлэн сонирхдог.",
      sources: ["https://static.zstack.io/product/"],
    },
    {
      q: "VMware-ээс шилжиж болох уу?",
      a: "Болно. Виртуал машинуудыг ZStack руу шилжүүлэх хэрэгсэл байдаг. Шилжилтийг эхлээд цөөн, чухал бус системээр туршиж, дараа нь үе шаттай хийхийг зөвлөдөг.",
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Ихэвчлэн серверийн физик процессор (CPU socket) эсвэл хост сервераар тоологддог бөгөөд хувилбар, модулиас хамаарна. Серверийн тоо, тохиргоогоо хэлбэл үнийн санал гаргана.",
    },
  ],

  soti: [
    {
      product: "SOTI MobiControl",
      q: "SOTI MobiControl юунд хэрэглэгддэг вэ?",
      a: "Ажлын гар утас, таблет, сканнер, хэвлэгч зэрэг төхөөрөмжийг төвлөрсөн удирдана: апп суулгах, тохиргоо түгээх, нэг аппын горимд (kiosk) түгжих, алсаас удирдаж тусламж үзүүлэх. Агуулах, логистик, худалдаа, хүргэлтийн байгууллагад түгээмэл.",
      sources: ["https://soti.net/mc/help/v2026.0/en/setup/activating/activation.html"],
    },
    {
      product: "SOTI MobiControl",
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Удирдаж буй төхөөрөмж тус бүрээр захиалгаар тоологдоно. Үүлэн (SOTI hosted) эсвэл өөрийн сервер дээрх хувилбар гэсэн хоёр төрөл бий.",
      sources: ["https://soti.net/mc/help/v2026.0/en/setup/activating/activation.html"],
    },
    {
      q: "Нэг удаагийн (perpetual) лиценз авч болох уу?",
      a: "Үгүй. SOTI 2023 оны 9-р сарын 1-нээс нэг удаагийн лиценз, түүний засвар үйлчилгээг шинээр зарахаа зогсоосон. Одоо зөвхөн захиалгат эсвэл үүлэн лицензээр нийлүүлдэг.",
      sources: ["https://soti.net/resources/blog/2024/perpetual-license-vs-subscription-what-s-changing-at-soti/"],
    },
    {
      product: "SOTI ONE",
      q: "SOTI ONE багц гэж юу вэ?",
      a: "MobiControl, XSight (төхөөрөмжийн оношилгоо, шинжилгээ), Snap (бага кодоор апп үүсгэх) зэрэг бүтээгдэхүүнийг нэг төхөөрөмжийн лицензэд нэгтгэсэн багц. Хэд хэдэн SOTI бүтээгдэхүүн хэрэгтэй бол тус тусад нь авахаас хялбар.",
      sources: ["https://aws.amazon.com/marketplace/pp/prodview-3dyfz2eowmwwa"],
    },
  ],

  zimperium: [
    {
      product: "Mobile Threat Defense",
      q: "Гар утсанд антивирус хэрэгтэй юу?",
      a: "Ажилтны утас имэйл, банк, дотоод системд хандах хэрэгсэл болсон тул хорлонтой апп, хуурамч Wi-Fi, SMS-ээр ирэх фишинг зэрэг эрсдэлтэй. Zimperium Mobile Threat Defense эдгээрийг утас дээр нь илрүүлж, MDM системтэй хамтран эрсдэлтэй утсыг байгууллагын өгөгдлөөс тусгаарладаг.",
      sources: ["https://zimperium.com/maps"],
    },
    {
      q: "Өөрсдийн гар утасны аппыг хамгаалах шийдэл бий юу?",
      a: "Бий. zScan нь апп-ын аюулгүй байдлыг гаргахаас өмнө шалгаж, zShield нь кодыг хуулбарлах, задлахаас хамгаалж, zDefend нь апп ажиллаж байх үед халдлагыг илрүүлдэг. Банк, санхүү, төлбөрийн апп хөгжүүлэгчдэд тохирно.",
      sources: ["https://zimperium.com/maps/zdefend"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Mobile Threat Defense нь хамгаалж буй төхөөрөмж эсвэл хэрэглэгчээр, апп хамгаалалтын бүтээгдэхүүн нь апп болон хэрэглээний хэмжээгээр тооцогддог. Хэрэгцээгээ хэлбэл үнийн санал гаргана.",
    },
  ],

  "teltonika-networks": [
    {
      product: "RMS",
      q: "Teltonika RMS гэж юу вэ, заавал хэрэгтэй юу?",
      a: "RMS нь Teltonika роутер, гарцуудыг үүлнээс алсаас хянах, тохируулах, програм хангамжийг шинэчлэх систем — нийтийн IP хаяггүй байсан ч ажиллана. Төхөөрөмж RMS-гүйгээр ч ажилладаг, гэхдээ олон байршилд тархсан төхөөрөмжтэй бол удирдлагыг ихээхэн хөнгөвчилдөг.",
      sources: ["https://teltonika-networks.com/products/remote-management-systems"],
    },
    {
      product: "RMS",
      q: "RMS-ийн лиценз хэрхэн тооцогддог вэ?",
      a: "Нэг кредит нь нэг төхөөрөмжийг 30 хоног удирдах эрх. Жишээ нь 12 кредитээр нэг роутерыг 12 сар, эсвэл 3 роутерыг 4 сар удирдана. Урт хугацаанд 6, 12 сар болон олон жилийн багцууд илүү хялбар.",
      sources: ["https://www.teltonika-networks.com/newsroom/managing-your-fleet-your-way-rms-packages-explained", "https://linovision.com/products/copy-of-rms-license-1-credit-for-teltonika-router-or-gateway"],
    },
    {
      q: "Шинэ роутерт RMS үнэгүй туршилт байдаг уу?",
      a: "Байдаг. Тохирох роутер, гарц бүр 30 хоногийн үнэгүй RMS туршилттай. Туршилт дууссаны дараа кредит эсвэл багцаар үргэлжлүүлнэ.",
      sources: ["https://www.signalboosters.com/teltonika-rms-license-1-credit/"],
    },
    {
      q: "Алсаас компьютер, камерт холбогдох (RMS Connect, VPN) тусдаа төлбөртэй юу?",
      a: "Тийм. Удирдлагаас гадна роутерын ард байгаа төхөөрөмжид HTTP, SSH, RDP, VNC-ээр хандах RMS Connect болон RMS VPN нь дамжуулсан өгөгдлийн хэмжээгээр тооцогддог тусдаа үйлчилгээ.",
      sources: ["https://docs.rs-online.com/e4a9/A700000014148099.pdf"],
    },
  ],

  hclsoftware: [
    {
      product: "HCL BigFix",
      q: "HCL BigFix юунд хэрэглэгддэг, лиценз юугаар тоологддог вэ?",
      a: "BigFix нь олон мянган компьютер, серверт засвар (patch) суулгах, програм хангамжийн тооллого, тохиргооны стандартыг мөрдүүлэх, эмзэг байдлыг арилгахыг төвлөрсөн удирддаг. Лиценз нь удирдаж буй төхөөрөмжөөр (компьютер, виртуал сервер) тоологдож, жилийн захиалгаар нийлүүлэгдэнэ.",
      sources: ["https://hcltechsw.com/partner-connect/resources/partner-pack"],
    },
    {
      product: "HCL Domino / Notes",
      q: "HCL Domino (Notes)-ийн лиценз хэрхэн тооцогддог вэ?",
      a: "Domino одоо зөвхөн хэрэглэгчээр тоологдох CCB лицензээр нийлүүлэгддэг: байгууллагын дотоод хэрэглэгч бүр нэг лиценз эзэлж, ямар ч клиент, ямар ч хэмжээний сервер ашиглана. Гадны түнш хэрэглэгчдэд CCX, зөвхөн имэйл хэрэглэгчдэд Messaging Express лиценз байдаг. Хуучин серверийн (PVU) лицензийг CCB руу хөрвүүлнэ.",
      sources: ["https://www.hcl-software.com/blog/domino/all-you-ever-wanted-to-know-about-domino-ccb-licensing-and-dlau-tool", "https://hcl-software.com/blog/domino/unlock-more-value-upgrade-to-hcl-domino-ccb-term-licensing"],
    },
    {
      product: "HCL AppScan",
      q: "HCL AppScan-ыг цөөн удаа ашиглах бол ямар сонголт бий вэ?",
      a: "AppScan-ын үүлэн хувилбарт удаа бүрийн шалгалтаар (SAST, DAST эсвэл SCA) төлөх багцууд байдаг бөгөөд 14 хоногийн туршилттай. Байнга шалгадаг хөгжүүлэлтийн багт жилийн захиалга ашигтай.",
      sources: ["https://www.hcl-software.com/appscan/marketplace"],
    },
  ],

  testrail: [
    {
      q: "TestRail-ийн Essentials, Professional, Enterprise-ийн ялгаа юу вэ?",
      a: "Essentials нь 5 хүртэл хэрэглэгчтэй жижиг багт, зөвхөн үүлэн дээр. Professional нь хязгааргүй хэрэглэгч, Jira, GitHub, GitLab-тай уялдаа, API, тайлагналтай. Enterprise дээр SSO, нарийвчилсан аудит, тест кейсийн хувилбар, батлах урсгал, автомат нөөцлөлт нэмэгдэнэ.",
      sources: ["https://www.testrail.com/pricing/"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Хэрэглэгч (тестер, хөгжүүлэгч, менежер) тус бүрээр тоологдож, жилийн эсвэл сарын төлбөртэй. Жилийн төлбөр нэгж үнээрээ хямд.",
      sources: ["https://www.testrail.com/pricing/"],
    },
    {
      q: "Өөрийн сервер дээр суулгаж болох уу?",
      a: "Болно. Server (on-premise) хувилбар Professional болон Enterprise-д байдаг бөгөөд хамгийн багадаа 10 хэрэглэгч, 12 сарын гэрээтэй авна. Essentials нь зөвхөн үүлэн дээр ажилладаг.",
      sources: ["https://www.testrail.com/pricing/", "https://support.testrail.com/hc/en-us/articles/16548874084628-TestRail-Server-vs-TestRail-Cloud"],
    },
  ],

  derscanner: [
    {
      q: "DerScanner юуг шалгадаг вэ?",
      a: "Нэг платформд эх кодын статик шинжилгээ (SAST), ажиллаж буй вэб аппыг гаднаас шалгах (DAST), нээлттэй эхийн сангуудын эрсдэл (SCA), гар утасны апп (MAST)-ын шалгалтыг нэгтгэдэг. Эх кодгүй байсан ч гүйцэтгэх (binary) файлыг шинжилж чаддаг нь хуучин системд тохиромжтой.",
      sources: ["https://cybersectools.com/tools/derscanner-full-cycle-application-security-testing"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "DerScanner хөгжүүлэгч, апп, кодын мөрөөр нэмэгддэг төлбөргүй — лицензийг хэрэгтэй програмчлалын хэл, баг, шалгалтын хүрээгээр тохируулдаг. Ямар хэл дээр, хэдэн систем шалгахаа хэлбэл үнийн санал гаргана.",
      sources: ["https://siteproxy.ruqli.workers.dev/https/derscanner.com/"],
    },
    {
      q: "Кодоо үүлэнд илгээхгүйгээр шалгаж болох уу?",
      a: "Болно. Үүлэн болон өөрийн серверт суулгах хувилбар хоёулаа байдаг тул эх кодоо гадагш гаргахгүй байх шаардлагатай байгууллага дотооддоо ажиллуулна.",
      sources: ["https://cybersectools.com/tools/derscanner-full-cycle-application-security-testing"],
    },
  ],

  "positive-technologies": [
    {
      product: "MaxPatrol SIEM",
      q: "MaxPatrol SIEM юунд хэрэглэгддэг вэ?",
      a: "Сервер, сүлжээ, хамгаалалтын системүүдийн бүртгэлийг (log) нэг дор цуглуулж, халдлагын шинж тэмдгийг илрүүлдэг SIEM систем. Байгууллагын IT хөрөнгийн бүрэн тооллогыг өөрчлөлтийнх нь түүхтэй хамт хадгалдаг нь мөрдөн шалгалтад тусалдаг.",
      sources: ["https://global.ptsecurity.com/products/mpsiem/"],
    },
    {
      product: "MaxPatrol VM",
      q: "MaxPatrol VM-ийн лиценз юугаар тоологддог вэ?",
      a: "IP хаягтай төхөөрөмж — сервер, компьютер, сүлжээний төхөөрөмж, виртуал машин зэрэг зангилааны (host) тоогоор тоологддог. SIEM-д эмзэг байдлын мэдээллийг харуулахад VM лиценз шаардлагатай.",
      sources: ["https://www.securitylab.ru/blog/company/ts-solution/352687.php", "https://global.ptsecurity.com/about/news/new-features-in-maxpatrol-siem-keep-infrastructure-information-up-to-date"],
    },
    {
      q: "Жижиг байгууллагад тохирох хувилбар бий юу?",
      a: "MaxPatrol SIEM All-in-One нь 1,000 хүртэл хосттой байгууллагад зориулсан хялбаршуулсан хувилбар. Илүү том, салбартай байгууллагад хэмжээгээрээ өргөждөг бүрэн хувилбар тохирно. Туршилт (pilot) зохион байгуулах боломжтой.",
      sources: ["https://ptsecurity.com/ww-en/products/mpsiem-all-in-one", "https://global.ptsecurity.com/about/news/maxpatrol-siem-now-processes-up-to-60-000-eps"],
    },
  ],

  ideco: [
    {
      q: "Ideco NGFW юунд хэрэглэгддэг вэ?",
      a: "Ideco NGFW нь байгууллагын интернэтийн гарц дээр суулгадаг дараа үеийн галт хана: вэб шүүлтүүр, халдлага илрүүлэх (IPS), VPN, хэрэглэгчээр хандалтын хяналт, траффикийн тайланг нэг дор агуулна.",
      sources: ["https://ideco.ru/ngfw-novum"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Ихэвчлэн хамгаалагдсан хэрэглэгч, төхөөрөмжийн тоо болон хугацаагаар тоологдож, техник хангамжийн төхөөрөмж эсвэл виртуал хувилбараар нийлүүлэгддэг. Ажилтны тоо, интернэтийн хурд, салбарын тоогоо хэлбэл тохирох хувилбарыг сонгоно.",
    },
  ],

  yazamtech: [
    {
      q: "Content Disarm and Reconstruction (CDR) гэж юу вэ?",
      a: "CDR нь имэйл, вэб, USB-ээр орж ирж буй файлыг задлаж, нуугдсан макро, скрипт зэрэг хортой хэсгийг арилгаад цэвэр хуулбарыг дахин бүтээдэг технологи. Антивирус танихгүй шинэ халдлагаас ч хамгаалдаг нь давуу тал.",
      sources: ["https://www.yazamtech.com/solutions"],
    },
    {
      q: "YazamTech-ийг юутай хамт ашигладаг вэ?",
      a: "Имэйлийн сервер, файл солилцох систем, USB-ийн кийоск зэрэгт нэмэлт хамгаалалтын давхарга болж ажилладаг. Одоо ашиглаж буй антивирус, имэйлийн хамгаалалтаа орлохгүй, харин нөхдөг.",
      sources: ["https://www.yazamtech.com/solutions"],
    },
  ],

  infowatch: [
    {
      q: "InfoWatch юунд хэрэглэгддэг вэ?",
      a: "InfoWatch нь байгууллагын нууц мэдээлэл имэйл, мессенжер, USB, хэвлэх, үүлэн сан зэргээр гадагш алдагдахаас сэргийлж, ажилтны үйлдэлд суурилсан дотоод эрсдэлийг (insider risk) хянадаг DLP шийдэл.",
      sources: ["https://infowatch.com/"],
    },
    {
      q: "DLP нэвтрүүлэхэд юуг анхаарах вэ?",
      a: "Ямар мэдээлэл нууц болохыг тодорхойлж, ажилтнуудад урьдчилан мэдэгдсэн журамтай байх нь чухал. Эхлээд зөвхөн хянах горимоор ажиллуулж, бодлогоо тааруулсны дараа хориглох горим руу шилжихийг зөвлөдөг.",
    },
  ],

  zecurion: [
    {
      q: "Zecurion-ий DLP, DCAP, SWG гэж юу вэ?",
      a: "DLP нь нууц мэдээлэл гадагш алдагдахаас сэргийлнэ. DCAP нь файл сервер дэх нууц файлуудыг олж, хэн хандаж байгааг хянана. SWG нь ажилтны интернэт хандалтыг шүүж, аюултай сайтаас хамгаална. Эдгээрийг тусад нь эсвэл хамтад нь авч болно.",
      sources: ["https://zecurion.com/products/"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Ихэвчлэн хамгаалж буй ажилтан эсвэл ажлын компьютерийн тоогоор, сонгосон модулиар тооцогддог. Ажилтны тоо, хянах сувгуудаа хэлбэл үнийн санал гаргана.",
    },
  ],

  segura: [
    {
      q: "Segura (хуучнаар senhasegura) PAM гэж юу вэ?",
      a: "Privileged Access Management (PAM) нь сервер, сүлжээний төхөөрөмж, мэдээллийн сангийн администраторын нууц үгийг сейфэд хадгалж, хандалтыг зөвшөөрлөөр олгож, админы сессийг бичлэг хийж хянадаг шийдэл. Хамгийн их эрхтэй бүртгэлийг хамгаалах нь халдлагын эрсдэлийг ихээхэн бууруулдаг.",
      sources: ["https://segura.security/products/"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Ихэвчлэн удирдаж буй төхөөрөмж, бүртгэл эсвэл эрх бүхий хэрэглэгчийн тоогоор, сонгосон модулиар тооцогддог. Хэдэн сервер, сүлжээний төхөөрөмж, админ хэрэглэгчтэй гэдгээ хэлбэл тохирох багцыг сонгоно.",
    },
  ],

  "admin-by-request": [
    {
      q: "Admin By Request юунд хэрэглэгддэг вэ?",
      a: "Ажилтнуудаас компьютерийн байнгын администраторын эрхийг авч, програм суулгах зэрэг үед түр хугацаагаар, хүсэлтээр эрх олгодог. Ингэснээр хортой програм ажилтны эрхээр системд гүн нэвтрэх эрсдэл буурч, IT-ийн ачаалал ч хөнгөрдөг.",
      sources: ["https://www.adminbyrequest.com/en/endpoint-privilege-management"],
    },
    {
      q: "Үнэгүй хувилбар бий юу?",
      a: "Бий. Хугацаагүй үнэгүй төлөвлөгөө нь 25 ажлын компьютер, 10 серверт бүх үндсэн боломжийг олгодог (Windows, macOS, Linux), гэхдээ техникийн дэмжлэггүй. Түүнээс олон төхөөрөмжтэй бол төлбөртэй төлөвлөгөө рүү шилжинэ.",
      sources: ["https://account.adminbyrequest.com/FreePlanDownload"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Хэрэглэгчээр биш, төхөөрөмжөөр тоологдоно: Admin By Request агент суусан компьютер, виртуал машин бүр нэг лиценз эзэлнэ.",
      sources: ["https://docs.adminbyrequest.com/resources/Documents/TN-All-Licensing 1.2.pdf"],
    },
  ],

  axidian: [
    {
      q: "Axidian юунд хэрэглэгддэг вэ?",
      a: "Axidian нь хэрэглэгчийн бүртгэл, эрхийн удирдлага (IdM/IGA), олон хүчин зүйлийн баталгаажуулалт (MFA), эрх бүхий хандалтын хяналт (PAM) зэрэг хэрэглэгчийн таних тэмдгийн аюулгүй байдлын бүтээгдэхүүнүүдтэй.",
      sources: ["https://axidian.com/products-and-solutions"],
    },
    {
      q: "Лиценз юугаар тоологддог вэ?",
      a: "Ихэвчлэн удирдаж буй хэрэглэгч эсвэл эрх бүхий бүртгэлийн тоогоор, сонгосон бүтээгдэхүүнээр тооцогддог. Хэрэглэгчийн тоо, холбох системүүдээ хэлбэл үнийн санал гаргана.",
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
      veeam: /(нөөцл|backup)/,
      jetbrains: /(intellij|pycharm|webstorm|rider|phpstorm|goland)/,
      atlassian: /(jira|confluence)/,
      crowdstrike: /falcon/,
      trendai: /(trend micro|vision one|apex one)/,
      paessler: /(prtg|сүлжээний хяналт)/,
      tenable: /nessus/,
      netwrix: /(аудит|auditor)/,
      forcepoint: /(dlp|мэдээлэл алдагд)/,
      abbyy: /(finereader|ocr)/,
      chaos: /(v-ray|vray|corona|enscape|рендер)/,
      lira: /(лира|сапр|бүтээцийн тооц)/,
      soti: /mobicontrol/,
      "teltonika-networks": /(teltonika|rms|роутер)/,
      hclsoftware: /(bigfix|domino|appscan|lotus notes)/,
      "positive-technologies": /(maxpatrol|siem)/,
      ideco: /(ngfw|галт хана|firewall)/,
      "admin-by-request": /(админ эрх|admin rights|local admin)/,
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
