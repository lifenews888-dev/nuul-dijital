/**
 * Licence knowledge base: what each licence type, channel and model means,
 * how vendors differ, the mistakes buyers make and how to choose.
 *
 * One source for three readers: the admin reference (/admin/licensing/knowledge),
 * the public buyer's guide (/software/guide) and the AI assistant's rules.
 * Pure data, plain Mongolian; vendor facts kept to what is stable and widely
 * documented — prices and current offers come from the distributor, not here.
 */

export type KnowledgeEntry = {
  id: string;
  /** Short name as buyers and vendors say it. */
  term: string;
  /** Mongolian name. */
  mn: string;
  /** One line: what it is. */
  short: string;
  /** How it works, in plain words. */
  detail: string;
  /** A concrete example. */
  example?: string;
  /** What goes wrong. */
  pitfalls?: string[];
  /** Show on the public guide (false = internal note). */
  public?: boolean;
};

export type KnowledgeGroup = { id: string; title: string; intro: string; entries: KnowledgeEntry[] };

export const LICENSE_KNOWLEDGE: KnowledgeGroup[] = [
  {
    id: "basics",
    title: "Үндсэн ойлголт",
    intro: "Лиценз бол программ биш — тухайн программыг ашиглах хууль ёсны эрх. Эрх нь хэн, хэдэн төхөөрөмж, хэр удаан ашиглахыг заадаг.",
    entries: [
      {
        id: "right-not-software",
        term: "License",
        mn: "Лиценз = ашиглах эрх",
        short: "Программыг суулгах нь эрх биш; эрх нь гэрээ, түлхүүр эсвэл бүртгэлээр баталгаажна.",
        detail:
          "Компьютерийг форматлаад дахин суулгахад шинэ эрх үүсдэггүй, байсан эрх ч алга болдоггүй. Эрх төхөөрөмжид (OEM), хүнд (named user) эсвэл байгууллагад (volume, CSP) уягдана.",
        example: "Үйлдвэрээс Windows Pro эрхтэй ирсэн компьютерийг форматлаад Pro суулгахад өөрөө, үнэгүй идэвхжинэ.",
        pitfalls: ["«Форматлаад шинээр суулгачихъя» гэдэг нь лицензгүй байдлыг шийдэхгүй."],
        public: true,
      },
      {
        id: "seat",
        term: "Seat / Named user / Device",
        mn: "Суудал: хэрэглэгч эсвэл төхөөрөмж",
        short: "Нэг лиценз = нэг хэрэглэгч (хэдэн ч төхөөрөмжид) эсвэл нэг төхөөрөмж (хэн ч ашиглаж болно).",
        detail:
          "Хэрэглэгчийн лиценз (named user): нэр бүхий хүн өөрийн хэд хэдэн төхөөрөмжид ашиглана — Microsoft 365, Adobe, Autodesk. Төхөөрөмжийн лиценз: тухайн компьютерт уягдана — Windows, Office 2024.",
        example: "Microsoft 365 Business Premium 1 хэрэглэгч = 5 компьютер + 5 таблет + 5 утас хүртэл.",
        pitfalls: ["Ээлжээр ажилладаг 3 хүн нэг компьютер ашиглавал хэрэглэгчийн лиценз 3 хэрэгтэй; төхөөрөмжийн лиценз 1 хангалттай."],
        public: true,
      },
    ],
  },
  {
    id: "models",
    title: "Төлбөрийн загвар — байнгын уу, захиалга уу",
    intro: "Ижил программ хоёр загвараар зарагдаж болно. Аль нь хямд вэ гэдэг нь хэдэн жил ашиглахаас хамаарна — 3 жилийн нийт зардлаар харьцуул.",
    entries: [
      {
        id: "perpetual",
        term: "Perpetual",
        mn: "Байнгын (нэг удаагийн) лиценз",
        short: "Нэг удаа төлж, тухайн хувилбарыг хугацаагүй ашиглана.",
        detail:
          "Шинэ том хувилбар (жишээ нь 2024 → 2027) орохгүй, үүлэн үйлчилгээ байхгүй. Аюулгүй байдлын засвар үйлдвэрлэгчийн дэмжлэгийн хугацаанд ирнэ. Удаан, тогтвортой ашиглах программд хямд.",
        example: "Windows 11 Pro, Office LTSC 2024, Office Home & Business 2024, Windows Server 2025.",
        pitfalls: ["Дэмжлэгийн хугацаа дуусахад засвар ирэхгүй — аюулгүй байдлын эрсдэл.", "Олон үйлдвэрлэгч (Adobe Creative Cloud, Autodesk-ийн ихэнх) байнгын хувилбараа зарахаа больсон."],
        public: true,
      },
      {
        id: "subscription",
        term: "Subscription",
        mn: "Захиалга (сар, жил)",
        short: "Хугацаанд нь төлж ашиглана; төлбөр зогсвол ашиглах эрх зогсоно.",
        detail:
          "Үргэлж хамгийн сүүлийн хувилбар, үүлэн үйлчилгээ (имэйл, хадгалах сан, хамтын ажил), хэрэглэгч нэмэх хасах уян хатан. Жилийн нийт зардал байнгынхаас өндөр байж болох ч эхний төлбөр бага.",
        example: "Microsoft 365, Adobe Creative Cloud, Autodesk, Kaspersky, Windows Enterprise E3.",
        public: true,
      },
      {
        id: "nce-terms",
        term: "Annual / Monthly commitment",
        mn: "Жилийн амлалт ба сарын захиалга (Microsoft)",
        short: "Жилээр амласан бол жилийн дунд тоог бууруулах боломжгүй; сар бүр цуцлах боломжтой нь ойролцоогоор 20% үнэтэй.",
        detail:
          "Microsoft-ын үүлэн лицензэд: 1 жил урьдчилж төлөх, 1 жил сар бүр төлөх (амлалт мөн 1 жил), эсвэл сарын захиалга. Жилийн амлалтад хэрэглэгч нэмж болно, хасах нь хугацааны төгсгөлд.",
        pitfalls: ["Түр ажилтанд жилийн лиценз авбал жилийн дунд хасах боломжгүй — сарын захиалга тохиромжтой."],
        public: true,
      },
      {
        id: "tco",
        term: "TCO",
        mn: "Нийт зардлаар харьцуулах",
        short: "Сонголтыг ашиглах хугацааны нийт зардлаар хий: захиалгын үнэ × жил ↔ байнгын үнэ (+ шинэчлэл).",
        detail:
          "Жишээ: компьютер бүрт жилийн 388,100₮-ийн захиалга 3 жилд 1,164,300₮ болно; 849,900₮-ийн байнгын лиценз нэг удаа. Гэхдээ эдгээр нь ижил зүйл мөн эсэхийг эхэлж шалга — нэг нь нөгөөгөө орлодоггүй тохиолдол бий.",
        public: true,
      },
    ],
  },
  {
    id: "channels",
    title: "Худалдах суваг ба лицензийн төрөл",
    intro: "Ижил «Windows 11 Pro» өөр өөр сувгаар өөр нөхцөлтэй зарагддаг. Суваг нь хэн ашиглах, шилжүүлэх эсэх, ямар компьютерт тохирохыг заана.",
    entries: [
      {
        id: "oem",
        term: "OEM",
        mn: "Компьютертэй хамт ирдэг лиценз",
        short: "Үйлдвэрлэгч компьютерт суулгаж зардаг; тухайн компьютерт насан туршдаа уягдана.",
        detail:
          "Шинэ компьютерт зориулагдсан. Өөр компьютерт шилжүүлэхгүй. Сүүлийн 10 гаруй жилийн компьютерт түлхүүр нь BIOS/UEFI-д бичигдсэн байдаг тул форматласны дараа өөрөө идэвхжинэ. Хуучин компьютерт түлхүүр наалт (COA) дээр байдаг.",
        example: "Dell, HP, Lenovo-гийн «Windows 11 Pro» гэсэн шинэ компьютер.",
        pitfalls: ["OEM лицензийг хуучин компьютерт худалдаж суулгах нь ихэвчлэн нөхцөлд нийцэхгүй — хууль ёсны болгоход GGWA хэрэглэнэ."],
        public: true,
      },
      {
        id: "retail",
        term: "Retail / FPP / ESD",
        mn: "Жижиглэн (хайрцагтай эсвэл цахим түлхүүр)",
        short: "Нэг төхөөрөмжид идэвхжүүлнэ; хуучин компьютероос устгаад шинэд шилжүүлж болно.",
        detail: "FPP = хайрцагтай, ESD = цахимаар ирэх түлхүүр. Нэг удаад нэг компьютер.",
        pitfalls: ["Нэг түлхүүрийг олон компьютерт идэвхжүүлэх нь зөрчил."],
        public: true,
      },
      {
        id: "volume",
        term: "Volume / CSP",
        mn: "Байгууллагын (тоогоор) лиценз",
        short: "Байгууллага олноор нь авна; Microsoft-д CSP (манай MCD-ээр) эсвэл Volume Licensing.",
        detail:
          "Байгууллагын нэр дээр Microsoft-ын системд бүртгэгдэнэ (tenant). Үүлэн лиценз (M365, E3) болон зарим байнгын бүтээгдэхүүн (Windows Server, Office LTSC, CAL) энэ сувгаар.",
        public: true,
      },
      {
        id: "upgrade",
        term: "Upgrade",
        mn: "Шинэчлэлийн лиценз",
        short: "Суурь лиценз дээр нэмэгдэж, илүү дээд хувилбар болгоно — суурь лицензгүйгээр хүчингүй.",
        detail:
          "Windows Home → Pro шинэчлэл; Windows Enterprise E3/E5 нь жинхэнэ Pro дээр ажиллах жилийн шинэчлэл. Суурь эрх байхгүй бол шинэчлэл нь хууль ёсны болгодоггүй.",
        example: "E3 бол байшингийн хамгаалалтын үйлчилгээ, Pro лиценз бол байшин өөрөө.",
        pitfalls: ["Лицензгүй компьютерт зөвхөн E3 авах нь хууль ёсны болгодоггүй."],
        public: true,
      },
      {
        id: "ggwa",
        term: "GGWA (Get Genuine)",
        mn: "Хууль ёсны болгох лиценз",
        short: "Лицензгүйгээр суусан Windows-ийг байгууллагын нэр дээр хууль ёсны болгоно (байнгын).",
        detail:
          "Microsoft-ын байгууллагын сувгаар зарагдана. Жинхэнэ Pro эрхтэй компьютерт хэрэггүй. Хууль ёсны болсны дараа E3 зэргийг нэмж болно.",
        public: true,
      },
      {
        id: "special-pricing",
        term: "GOV / EDU / NPO",
        mn: "Төр, боловсрол, ТББ-ийн тусгай үнэ",
        short: "Зарим үйлдвэрлэгч эрх бүхий байгууллагад хямд үнэтэй; эрхийг баримтаар шалгана.",
        detail: "Байгууллагын төрлийг үнийн санал авахаас өмнө тодорхой хэлэх хэрэгтэй — эрх нь үйлдвэрлэгч, бүтээгдэхүүнээс хамаарна.",
        public: true,
      },
    ],
  },
  {
    id: "server",
    title: "Сервер ба хандах эрх",
    intro: "Сервер програм хоёр төрлийн лиценз шаарддаг: серверийн өөрийнх, сервер рүү хандах хэрэглэгч/төхөөрөмжийн эрх.",
    entries: [
      {
        id: "core",
        term: "Core-based",
        mn: "Цөмөөр тооцох лиценз",
        short: "Windows Server, SQL Server-ийг серверийн процессорын цөмийн тоогоор лицензжүүлнэ.",
        detail:
          "Windows Server: нэг серверт хамгийн багадаа 16 цөм (процессор бүрт 8-аас доошгүй). Standard — 2 виртуал машин, Datacenter — хязгааргүй. SQL Server: цөмөөр, эсвэл Standard-д сервер + CAL.",
        pitfalls: ["Цөмийн тоог асуулгүй үнэ гаргавал буруу гарна."],
        public: true,
      },
      {
        id: "cal",
        term: "CAL",
        mn: "Хандах эрх (Client Access License)",
        short: "Сервер рүү холбогдох хэрэглэгч эсвэл төхөөрөмж бүрт нэг CAL.",
        detail: "User CAL — хүн бүрт (хэдэн ч төхөөрөмжөөс); Device CAL — төхөөрөмж бүрт. Remote Desktop-д тусдаа RDS CAL.",
        public: true,
      },
    ],
  },
];

/** Per-vendor notes the sales side needs most often. */
export const VENDOR_NOTES: { vendor: string; notes: string[] }[] = [
  {
    vendor: "Microsoft",
    notes: [
      "Windows Home — гэрийн; байгууллагад Pro (домэйн, удирдлага, BitLocker).",
      "Windows Pro — зөвхөн байнгын; жилийн «Pro» гэж байхгүй. Жилийн нь Enterprise E3/E5 (Pro дээр).",
      "Microsoft 365 Business (300 хүртэл хэрэглэгч): Basic — веб Office + имэйл; Standard — + компьютерийн Office; Premium — + төхөөрөмж удирдлага, хамгаалалт, Windows Business эрх.",
      "Office 2024 (байнгын): Home & Business — жижиг байгууллага; LTSC Standard/Pro Plus — байгууллагын, үүлэнгүй.",
      "Үүлэн лиценз (M365, E3) байгууллагын Microsoft tenant шаардана — манай MCD-ээр идэвхжүүлнэ.",
    ],
  },
  {
    vendor: "Adobe",
    notes: [
      "Creative Cloud — захиалгаар, хэрэглэгчийн (named user) лиценз; Teams — байгууллагын удирдлагатай.",
      "Acrobat (PDF) нь Creative Cloud-оос тусдаа захиалж болно.",
    ],
  },
  {
    vendor: "Autodesk",
    notes: [
      "Ихэнх бүтээгдэхүүн (AutoCAD, Revit, Navisworks) — зөвхөн захиалга, хэрэглэгчийн лиценз.",
      "Олон программыг багцаар (Collection) авбал тус тусад нь авахаас хямд байж болно.",
    ],
  },
  {
    vendor: "Антивирус (Kaspersky гэх мэт)",
    notes: [
      "1–3 жилийн захиалга; төхөөрөмж эсвэл хэрэглэгчээр. Сунгалт шинэ худалдан авалтаас хямд байдаг — хуучин лицензийн дугаарыг асуу.",
    ],
  },
];

/** How to choose, as questions to ask in order. */
export const CHOOSING_STEPS: string[] = [
  "Юу хийх гэж байна (оффис, дизайн, зураг төсөл, сервер, хамгаалалт)? → бүтээгдэхүүн, хувилбар.",
  "Хэдэн хүн, хэдэн төхөөрөмж? Хүн бүр өөрийн төхөөрөмжтэй юу, ээлжээр уу? → хэрэглэгчийн эсвэл төхөөрөмжийн лиценз.",
  "Одоо ямар лиценз байна (идэвхжсэн үү, компьютертэй хамт ирсэн үү, хуучин лицензийн дугаар)? → шинэ, шинэчлэл, сунгалт эсвэл хууль ёсны болгох.",
  "Хэдэн жил ашиглах вэ, үүлэн үйлчилгээ хэрэгтэй юу? → байнгын эсвэл захиалга (3 жилийн нийт зардлаар).",
  "Байгууллагын төрөл (арилжаа, төр, боловсрол, ТББ)? → тусгай үнэ.",
];

/** Compact text for the AI assistant's system prompt. */
export function licenseKnowledgeRules(): string {
  const lines = LICENSE_KNOWLEDGE.flatMap((g) => g.entries.map((e) => `- ${e.mn} (${e.term}): ${e.short}${e.pitfalls?.length ? ` Анхаар: ${e.pitfalls.join(" ")}` : ""}`));
  const vendors = VENDOR_NOTES.map((v) => `- ${v.vendor}: ${v.notes.join(" ")}`);
  return `ЛИЦЕНЗИЙН ОЙЛГОЛТ (хэрэглэгчид энгийнээр тайлбарла, «яагаад» гэдгийг хэл):
${lines.join("\n")}
ҮЙЛДВЭРЛЭГЧИЙН ОНЦЛОГ:
${vendors.join("\n")}
СОНГОХ ДАРААЛАЛ:
${CHOOSING_STEPS.map((s, i) => `${i + 1}. ${s}`).join("\n")}
- Байнгын ба захиалгыг 3 жилийн нийт зардлаар харьцуулж, аль нь юуг орлодог эсэхийг тодорхой хэл. Нэг загварыг үргэлж «зөв» гэж бүү хэл.
- Дэлгэрэнгүй гарын авлага: /software/guide`;
}
