import type { IconKey } from "@/lib/icon-registry";

/**
 * Software licensing catalogue — 37 manufacturers across 61 product categories.
 *
 * Free of prices on purpose: prices live per SKU in the SoftwareProduct table
 * (admin → Лицензийн үнэ), derived from the distributor's cost. A vendor with
 * priced SKUs gets a live configurator; everything else ends at the quote form.
 *
 * Product names are the ones each vendor publishes. For TrendAI, Ideco and
 * Axidian the entries describe the capability areas rather than exact SKUs —
 * reconcile those against the distributor portal once the agreement is signed.
 * Partner claims stay exactly as true as they are: Microsoft AI Cloud Partner
 * Program membership (approved Dec 2026), Adobe Certified Reseller (approved
 * Dec 21, 2026) and a signed distributor agreement —
 * see components/software/trust-strip.tsx. Still no vendor logos.
 */

export type VendorFocus = "creative" | "productivity" | "security" | "infrastructure";
export type CategoryGroup = "application" | "security" | "infrastructure" | "other" | "home";

export type SoftwareVendor = {
  slug: string;
  name: string;
  /** Key into the shared icon registry — see @/lib/icon-registry. */
  icon: IconKey;
  tagline: string;
  description: string;
  products: string[];
  editions?: string[];
  audience: string;
  focus: VendorFocus;
  featured: boolean;
  /** Display order on the index page; lower sorts first. */
  priority: number;
  accent?: "blue" | "cyan";
  /** Set from the admin once a vendor is managed in the database. */
  image?: string;
  gallery?: string[];
  videoUrl?: string;
  priceMnt?: number;
  priceNote?: string;
};

export type SoftwareCategory = {
  slug: string;
  title: string;
  /** One or two sentences of its own, so each category page carries real content. */
  description: string;
  group: CategoryGroup;
  vendors: string[];
};

export const FOCUS_LABELS: Record<VendorFocus, string> = {
  creative: "Бүтээлч ажил",
  productivity: "Оффис ба бүтээмж",
  security: "Мэдээллийн аюулгүй байдал",
  infrastructure: "Дэд бүтэц",
};

export const GROUP_LABELS: Record<CategoryGroup, string> = {
  application: "Хэрэглээний программ хангамж",
  security: "Мэдээллийн аюулгүй байдал",
  infrastructure: "Дэд бүтэц",
  other: "Бусад",
  home: "Гэрийн хэрэглээ",
};

export const GROUP_ORDER: CategoryGroup[] = [
  "application",
  "security",
  "infrastructure",
  "other",
  "home",
];

// ---------------------------------------------------------------------------
// Vendors — 37
// ---------------------------------------------------------------------------

export const softwareVendors: SoftwareVendor[] = [
  {
    slug: "adobe",
    name: "Adobe",
    icon: "Palette",
    tagline: "Бүтээлч ажлын дэлхийн стандарт",
    description:
      "Creative Cloud, Document Cloud, Adobe Express болон Acrobat Studio — дизайн, видео, PDF, цахим гарын үсгийн бүрэн шийдэл. Байгууллагын лицензийг Teams болон Enterprise хувилбараар.",
    products: [
      "Creative Cloud — 20+ бүтээлч аппликейшн",
      "Photoshop, Illustrator, InDesign",
      "Premiere Pro, After Effects",
      "Acrobat Pro — PDF засварлалт",
      "Acrobat Sign — цахим гарын үсэг",
      "Acrobat AI Assistant",
      "Adobe Express",
      "Adobe Firefly — генератив AI",
      "Acrobat Studio",
    ],
    editions: ["For Teams", "For Enterprise"],
    audience:
      "Дизайн студи, зар сурталчилгааны агентлаг, хэвлэлийн газар, маркетингийн баг, медиа компани",
    focus: "creative",
    featured: true,
    priority: 1,
    accent: "blue",
  },
  {
    slug: "microsoft",
    name: "Microsoft",
    icon: "Boxes",
    tagline: "Байгууллагын өдөр тутмын ажлын орчин",
    description:
      "Microsoft 365, Office, Windows, Azure, Teams, SharePoint — ажлын байрны программаас үүлэн дэд бүтэц хүртэл. CSP төлөвлөгөөний хүрээнд сарын болон жилийн захиалгаар.",
    products: [
      "Microsoft 365 (Business, Enterprise)",
      "Office аппликейшнууд",
      "Windows үйлдлийн систем",
      "Windows Server",
      "Azure үүлэн үйлчилгээ",
      "Teams — видео хурал, харилцаа",
      "SharePoint, OneDrive",
      "Power BI — өгөгдлийн аналитик",
      "Microsoft Project",
      "Microsoft Defender",
      "Microsoft Sentinel (SIEM)",
      "Visual Studio",
    ],
    editions: ["Business", "Enterprise"],
    audience: "Бүх төрлийн байгууллага — 1 хэрэглэгчээс 1000+ хүртэл",
    focus: "productivity",
    featured: true,
    priority: 2,
    accent: "cyan",
  },
  {
    slug: "autodesk",
    name: "Autodesk",
    icon: "PencilRuler",
    tagline: "Зураг төсөл, барилга, үйлдвэрлэл",
    description:
      "AutoCAD, Revit болон бусад CAD/BIM шийдэл — архитектур, барилга, инженерийн салбарын дэлхийн стандарт.",
    products: [
      "AutoCAD",
      "AutoCAD LT",
      "Revit",
      "Civil 3D",
      "Inventor",
      "Fusion",
      "3ds Max",
      "AEC Collection",
      "Product Design & Manufacturing Collection",
    ],
    audience: "Барилга, архитектур, инженер, үйлдвэрлэлийн компаниуд",
    focus: "creative",
    featured: true,
    priority: 3,
    accent: "blue",
  },
  {
    slug: "kaspersky",
    name: "Kaspersky",
    icon: "ShieldCheck",
    tagline: "Аюулгүй байдлын өргөн цогцолбор",
    description:
      "Эндпойнт хамгаалалтаас XDR, SIEM, Threat Intelligence хүртэл — каталогийн 21 ангилалд хамрагдсан хамгийн өргөн хүрээтэй аюулгүй байдлын вендор.",
    products: [
      "Endpoint Security for Business",
      "Kaspersky EDR / XDR",
      "Security for Mail Server",
      "Automated Security Awareness Platform",
      "Password Manager",
      "Threat Intelligence",
      "Industrial CyberSecurity (ICS)",
      "Security for Virtualization",
      "Anti Targeted Attack (Sandbox)",
      "Security for Mobile",
    ],
    editions: ["Select", "Advanced", "Total"],
    audience: "Банк, санхүү, төрийн байгууллага, дунд болон том ААН",
    focus: "security",
    featured: true,
    priority: 4,
    accent: "cyan",
  },
  {
    slug: "acronis",
    name: "Acronis",
    icon: "DatabaseBackup",
    tagline: "Нөөцлөлт, сэргээлт ба кибер хамгаалалт",
    description:
      "Өгөгдлийн нөөцлөлт, гамшгийн сэргээлт, DLP болон кибер хамгаалалтыг нэг платформ дээр нэгтгэсэн шийдэл.",
    products: [
      "Acronis Cyber Protect",
      "Acronis Cyber Backup",
      "Acronis Cyber Protect Cloud",
      "Disaster Recovery",
      "Advanced DLP",
    ],
    audience: "Дата төв, IT баг, хостинг болон MSP үйлчилгээ үзүүлэгч, дунд овъёрын ААН",
    focus: "infrastructure",
    featured: true,
    priority: 5,
    accent: "blue",
  },
  {
    slug: "commvault",
    name: "Commvault",
    icon: "HardDrive",
    tagline: "Байгууллагын өгөгдлийн хамгаалалт",
    description:
      "Том хэмжээний өгөгдлийн нөөцлөлт, сэргээлт болон өгөгдлийн аюулгүй байдлын (DCAP, DAG, DSPM) шийдэл.",
    products: [
      "Commvault Cloud",
      "Backup & Recovery",
      "Disaster Recovery",
      "Threat Scan / Data Security",
      "Cloud болон hybrid орчны хамгаалалт",
    ],
    audience: "Дата төв, том ААН, олон салбартай байгууллага",
    focus: "infrastructure",
    featured: false,
    priority: 6,
    accent: "blue",
  },
  {
    slug: "crowdstrike",
    name: "CrowdStrike",
    icon: "Radar",
    tagline: "Дэлхийн тэргүүлэгч XDR платформ",
    description:
      "Falcon платформ дээр суурилсан үүлэн суурьт XDR — эндпойнт, ажлын ачаалал, хэрэглэгчийн танилтыг нэг дор хамгаална.",
    products: [
      "Falcon — эндпойнт хамгаалалт (NGAV)",
      "Falcon EDR / XDR",
      "Falcon Identity Protection",
      "Falcon Cloud Security",
      "Threat Intelligence",
    ],
    audience: "Өндөр эрсдэлтэй салбар — банк, финтек, дата төв, олон улсын компани",
    focus: "security",
    featured: true,
    priority: 7,
    accent: "cyan",
  },
  {
    slug: "forcepoint",
    name: "Forcepoint",
    icon: "FileLock2",
    tagline: "Мэдээлэл төвтэй аюулгүй байдал",
    description:
      "DLP, вэб болон үүлний аюулгүй байдал, өгөгдлийн ангилал, WAAP — мэдээллийн урсгалыг хянаж, алдагдлаас сэргийлэх шийдэл.",
    products: [
      "Forcepoint DLP",
      "Forcepoint ONE (SSE — CASB, SWG, ZTNA)",
      "Web Security",
      "Email Security",
      "Data Classification",
    ],
    audience: "Мэдээлэл хамгаалах өндөр шаардлагатай салбар — санхүү, эрүүл мэнд, төрийн байгууллага",
    focus: "security",
    featured: false,
    priority: 8,
    accent: "blue",
  },
  {
    slug: "qualys",
    name: "Qualys",
    icon: "ScanSearch",
    tagline: "Эмзэг байдал ба комплаенсийн удирдлага",
    description:
      "Эмзэг байдлын илрүүлэлт, автомат нэвтрэлтийн туршилт, үүл болон контейнерийн аюулгүй байдал — үүлэн платформ дээр.",
    products: [
      "Qualys VMDR — эмзэг байдлын удирдлага",
      "Web Application Scanning",
      "Policy Compliance",
      "Container Security",
      "TotalCloud — үүлний аюулгүй байдал",
      "CyberSecurity Asset Management",
    ],
    audience: "Аудит, ISO/PCI комплаенсийн шаардлагатай байгууллага, IT аюулгүй байдлын баг",
    focus: "security",
    featured: false,
    priority: 9,
    accent: "cyan",
  },
  {
    slug: "trendai",
    name: "TrendAI",
    icon: "BrainCircuit",
    tagline: "AI-д суурилсан аюулгүй байдлын платформ",
    description:
      "AI аюулгүй байдал, XDR, ASM, контейнер болон үүлний хамгаалалт, ICS/IoT — каталогийн 13 ангилалд хамрагдсан өргөн шийдэл.",
    products: [
      "AI Security",
      "XDR — өргөтгөсөн илрүүлэлт",
      "Attack Surface Management (ASM)",
      "Эндпойнт хамгаалалт (EPP/EDR)",
      "Үүл ба контейнерийн аюулгүй байдал",
      "Шуудангийн хамгаалалт",
      "Sandbox",
      "ICS / IoT аюулгүй байдал",
      "WAAP",
    ],
    audience: "Шинэ технологи нэвтрүүлэхэд нээлттэй дунд болон том ААН",
    focus: "security",
    featured: false,
    priority: 10,
    accent: "blue",
  },
  {
    slug: "soti",
    name: "SOTI",
    icon: "TabletSmartphone",
    tagline: "Талбарын төхөөрөмжийн удирдлага",
    description:
      "Мобайл болон IoT төхөөрөмжийг алсаас удирдах, хянах, аюулгүй байлгах платформ — салбарын ажилтантай бизнест.",
    products: [
      "SOTI MobiControl — MDM/EMM",
      "SOTI XSight — онош, аналитик",
      "SOTI Connect — IoT төхөөрөмжийн удирдлага",
      "SOTI Snap — апп бүтээх",
    ],
    audience: "Логистик, жижиглэн худалдаа, агуулах, салбарын ажилтантай компани",
    focus: "infrastructure",
    featured: false,
    priority: 11,
    accent: "cyan",
  },
  {
    slug: "zimperium",
    name: "Zimperium",
    icon: "ShieldAlert",
    tagline: "Мобайл төхөөрөмж ба аппын хамгаалалт",
    description:
      "Гар утасны түвшний аюулыг илрүүлэх, мобайл аппликейшныг халдлагаас хамгаалах тусгай шийдэл.",
    products: [
      "Mobile Threat Defense (MTD)",
      "Mobile Application Protection Suite (MAPS)",
      "Аппын кодын хамгаалалт, шифрлэлт",
    ],
    audience: "Мобайл апптай банк, финтек, эрүүл мэнд, төрийн үйлчилгээ",
    focus: "security",
    featured: false,
    priority: 12,
    accent: "cyan",
  },
  {
    slug: "axidian",
    name: "Axidian",
    icon: "Fingerprint",
    tagline: "Хэрэглэгчийн танилт ба хандалтын удирдлага",
    description:
      "Олон хүчин зүйлийн танилт, биометр, онцгой эрхийн хандалтын удирдлага (PAM) болон ITDR.",
    products: [
      "Axidian Access — MFA, SSO",
      "Axidian Privilege — PAM",
      "Axidian CertiFix — PKI, гэрчилгээний удирдлага",
      "Биометр танилтын систем",
    ],
    audience: "Банк, санхүү, төрийн байгууллага — хандалтын хатуу хяналт шаардлагатай орчин",
    focus: "security",
    featured: false,
    priority: 13,
    accent: "blue",
  },
  {
    slug: "ideco",
    name: "Ideco",
    icon: "Router",
    tagline: "Сүлжээний хамгаалалт ба хандалтын хяналт",
    description:
      "Дараа үеийн галт хана (NGFW/UTM), VPN, Zero Trust хандалт болон вэб аппын хамгаалалт.",
    products: [
      "Ideco NGFW / UTM — галт хана",
      "VPN — алсын аюулгүй хандалт",
      "Zero Trust хандалтын хяналт",
      "Вэб аппын галт хана (WAF)",
    ],
    audience: "Дунд овъёрын ААН, салбартай байгууллага, боловсролын байгууллага",
    focus: "security",
    featured: false,
    priority: 14,
    accent: "blue",
  },
  {
    slug: "admin-by-request",
    name: "Admin by Request",
    icon: "UserCog",
    tagline: "Онцгой эрх ба алсын хандалт",
    description:
      "Хэрэглэгчид админ эрхийг зөвхөн хэрэгтэй үед, хяналттайгаар олгох шийдэл — эрсдэлийг бууруулж, IT багийн ачааллыг хөнгөвчилнө.",
    products: [
      "Endpoint Privilege Management (EPM)",
      "Secure Remote Access",
      "Аппликейшны хяналт (allowlist)",
    ],
    audience: "IT багтай дунд овъёрын ААН, олон ажлын байртай байгууллага",
    focus: "security",
    featured: false,
    priority: 15,
    accent: "cyan",
  },
  {
    slug: "zstack",
    name: "ZStack",
    icon: "Layers",
    tagline: "Виртуальчлал ба хувийн үүл",
    description:
      "Сервер виртуальчлал болон хувийн үүлэн дэд бүтэц байгуулах платформ — VMware-ээс шилжих боломжит хувилбар.",
    products: [
      "ZStack Cloud — хувийн үүл (IaaS)",
      "Сервер виртуальчлал",
      "Хадгалалт ба сүлжээний виртуальчлал",
    ],
    audience: "Дата төв, өөрийн дэд бүтэцтэй ААН, төрийн байгууллага",
    focus: "infrastructure",
    featured: false,
    priority: 16,
    accent: "blue",
  },
  {
    slug: "pdf-xchange",
    name: "PDF-XChange",
    icon: "FileText",
    tagline: "Хэмнэлттэй PDF шийдэл",
    description:
      "PDF засварлалт, хөрвүүлэлт, OCR болон маягтын ажил — Acrobat-ын боломжийн үнэтэй хувилбар.",
    products: [
      "PDF-XChange Editor",
      "PDF-XChange Editor Plus",
      "PDF-XChange PRO",
      "PDF-Tools",
      "PDF-XChange Standard — виртуал принтер",
    ],
    audience: "Төсөв хязгаарлагдмал байгууллага, олон ажлын байранд PDF засварлалт хэрэгтэй баг",
    focus: "productivity",
    featured: false,
    priority: 17,
    accent: "cyan",
  },
  // — MONT Tech portfolio (2026-12) —
  {
    slug: "abbyy",
    name: "ABBYY",
    icon: "ScanSearch",
    tagline: "PDF, OCR ба баримтын AI",
    description:
      "ABBYY нь баримт таних, өгөгдөл ялган авах, бизнесийн процесс шинжлэх шийдлүүдээр мэргэшсэн. ABBYY-ийн Server болон SDK шийдлүүд нь их хэмжээний баримт боловсруулах, OCR-ийг application-д нэгтгэхэд зориулагдсан.",
    products: [
      "FineReader PDF — PDF засварлах, харьцуулах, хөрвүүлэх болон OCR хийх боломжтой",
      "Vantage — AI ашиглан document classification, extraction, validation хийнэ",
      "FlexiCapture — Form болон бусад баримтыг төвлөрсөн document capture-аар боловсруулна",
      "Timeline — Process mining ашиглан процессын саатал, давтан ажлыг шинжилнэ",
      "FineReader Server — Их хэмжээний scan болон archive-ийг төвлөрсөн OCR-оор боловсруулна",
      "FineReader Engine — Application-д OCR болон document conversion нэгтгэх SDK юм",
    ],
    audience: "Хууль, нягтлан бодох, төр, боловсрол, банк, даатгал, логистик, shared service",
    focus: "productivity",
    featured: false,
    priority: 18,
    accent: "blue",
  },
  {
    slug: "hclsoftware",
    name: "HCLSoftware",
    icon: "Workflow",
    tagline: "Бизнес аппликейшн, автоматжуулалт, endpoint удирдлага",
    description:
      "HCLSoftware нь enterprise applications, automation, data management болон security шийдлүүд нийлүүлдэг. HCLSoftware-ийн Automation болон Data шийдлүүд нь томоохон байгууллагын ажлын урсгал, data platform-ийг дэмждэг. HCL BigFix болон AppScan нь endpoint management, patch compliance болон application security-г дэмждэг.",
    products: [
      "Domino / Notes — Business application хөгжүүлж, enterprise collaboration-ийг дэмжинэ",
      "Volt MX / Digital Experience — Low-code mobile app болон enterprise portal хөгжүүлэхэд ашиглана",
      "Commerce+ — Enterprise B2B/B2C e-commerce platform юм",
      "Unica+ — Campaign, customer engagement болон marketing automation-ийг удирдана",
      "Workload Automation — Batch job, dependency болон enterprise workflow-ийн schedule-ийг удирдана",
      "Informix — Enterprise болон embedded application-д зориулсан database platform юм",
      "HCL BigFix — Endpoint inventory, patch, compliance болон lifecycle-ийг удирдана",
      "HCL AppScan — SAST, DAST болон application security testing шийдлүүдийг хамарна",
    ],
    audience: "Төр, банк, томоохон байгууллага, санхүү, customer service, жижиглэн худалдаа, бөөний худалдаа, үйлдвэрлэл",
    focus: "productivity",
    featured: false,
    priority: 19,
    accent: "cyan",
  },
  {
    slug: "zimbra",
    name: "Zimbra",
    icon: "Mail",
    tagline: "Өөрийн сервер дээрх корпорацийн имэйл",
    description:
      "Zimbra нь email, calendar болон collaboration-ийг нэгтгэдэг. Hosting болон data location-оо сонгох хэрэгцээнд тохирно.",
    products: [
      "Zimbra Collaboration — Business email, calendar, contacts, tasks болон web client-ийг нэгтгэнэ",
      "Zimbra Mobile — Mobile sync болон ActiveSync ашиглан email, calendar-тай ажиллана",
      "Briefcase / Document collaboration — Файл хадгалах, хуваалцах, document collaboration хийхэд ашиглана",
      "Chat / Video collaboration — Real-time messaging болон video meeting integration-ийг дэмжинэ",
    ],
    audience: "Төр, боловсрол, ISP, дунд түвшний бизнес, field service, жижиглэн худалдаа, логистик, мэргэжлийн үйлчилгээ",
    focus: "productivity",
    featured: false,
    priority: 20,
    accent: "blue",
  },
  {
    slug: "chaos",
    name: "Chaos (V-Ray)",
    icon: "Sparkles",
    tagline: "Архитектурын рендер ба визуализаци",
    description:
      "Chaos нь architecture, design болон VFX багийн rendering, real-time visualization, AI visualization ажлыг дэмждэг.",
    products: [
      "V-Ray — Host application-тай уялдуулан photorealistic rendering хийнэ",
      "Corona — Архитектурын visualization-д зориулсан rendering шийдэл юм",
      "Enscape — Design application-тай холбогдон real-time visualization хийнэ",
      "Vantage / Veras — Vantage нь real-time scene exploration, Veras нь AI visualization-д зориулагдсан",
    ],
    audience: "Architecture, product design, VFX, architectural visualization, interior design, interior, real estate, industrial/product design",
    focus: "creative",
    featured: false,
    priority: 21,
    accent: "cyan",
  },
  {
    slug: "lira",
    name: "LIRA",
    icon: "PencilRuler",
    tagline: "Барилгын бүтээцийн тооцоо",
    description:
      "LIRA family нь structural analysis болон design-д зориулагдсан. Эх жагсаалтын “Lira”-гийн developer, SKU-г тодруулна.",
    products: [
      "LIRA-FEM / LIRA-SAPR — Finite Element Analysis, static болон dynamic analysis хийнэ",
      "LIRA-CAD / SAPFIR workflow — Model preparation, BIM exchange болон reinforcement workflow-г дэмжинэ",
      "Steel / RC design modules — Steel болон reinforced concrete бүтээцийн member check, design хийнэ",
    ],
    audience: "Барилга, structural engineering, зураг төсөл, BIM team, industrial structures",
    focus: "creative",
    featured: false,
    priority: 22,
    accent: "blue",
  },
  {
    slug: "atlassian",
    name: "Atlassian",
    icon: "Workflow",
    tagline: "Jira, Confluence — багийн ажлын урсгал",
    description:
      "Atlassian нь project management, knowledge sharing, IT service болон development workflow-г хооронд нь холбодог. Atlassian-ийн нэмэлт шийдлүүд нь product planning, видео харилцаа, AI search болон identity control-ийг дэмждэг.",
    products: [
      "Jira — Issue, task, project болон Agile planning-ийг удирдана",
      "Jira Service Management — ITSM, service request, incident, change болон asset workflow-г нэгтгэнэ",
      "Confluence — Багийн knowledge, documentation болон хамтын ажиллагааг төвлөрүүлнэ",
      "Bitbucket — Git repository, code review болон багийн development ажлыг дэмжинэ",
      "Jira Product Discovery — Idea, feedback, prioritization болон product roadmap-ийг удирдана",
      "Loom — Async video message, walkthrough болон knowledge sharing-д ашиглана",
      "Rovo — Enterprise search, chat болон agent боломжуудыг нэгтгэнэ",
      "Atlassian Guard — Cloud organization-ийн identity болон security control-ийг удирдана",
    ],
    audience: "Software, банкны digital team, харилцаа холбоо, enterprise IT, банк, MSP, consulting, томоохон байгууллага",
    focus: "productivity",
    featured: false,
    priority: 23,
    accent: "cyan",
  },
  {
    slug: "jetbrains",
    name: "JetBrains",
    icon: "AppWindow",
    tagline: "Хөгжүүлэгчийн IDE ба багийн хэрэгсэл",
    description:
      "JetBrains нь programming language болон development workflow-д нийцсэн IDE, developer tools бүтээдэг. JetBrains-ийн багийн хэрэгслүүд нь build automation, issue tracking болон code quality-г сайжруулахад зориулагдсан.",
    products: [
      "IntelliJ IDEA — Java болон Kotlin development-д зориулсан IDE юм",
      "PyCharm — Python development, data болон web workflow-г дэмжинэ",
      "WebStorm / PhpStorm — JavaScript/TypeScript болон PHP development-д зориулагдсан IDE-ууд юм",
      "Rider / ReSharper — Rider нь .NET IDE; ReSharper нь Visual Studio-ийн бүтээмжийг нэмэгдүүлнэ",
      "GoLand / CLion / RustRover / DataGrip — Go, C/C++, Rust development болон database-тэй ажиллах IDE-ууд юм",
      "TeamCity — Continuous Integration болон build automation-ийг хэрэгжүүлнэ",
      "YouTrack — Issue tracking, project management болон helpdesk-ийг нэгтгэнэ",
      "Qodana / JetBrains AI — Static code quality analysis болон developer AI assistance санал болгоно",
    ],
    audience: "Software нийлүүлэгч, fintech, enterprise IT, AI/data team, software, судалгаа, web agency, e-commerce",
    focus: "productivity",
    featured: false,
    priority: 24,
    accent: "blue",
  },
  {
    slug: "testrail",
    name: "TestRail",
    icon: "ScanSearch",
    tagline: "Тестийн удирдлага",
    description:
      "TestRail нь test case, test execution, үр дүн болон QA reporting-ийг нэг дор удирдах test management platform юм.",
    products: [
      "TestRail Essentials — Жижиг QA багт Cloud test management ашиглах боломж олгоно",
      "TestRail Professional — Test case, run, result, reporting болон integration-ийг удирдана",
      "TestRail Enterprise — Governance, security болон enterprise control-ийн өргөн боломжтой",
      "Cloud / Server deployment — Hosted Cloud эсвэл өөрийн Server орчинд байрлуулах сонголттой",
    ],
    audience: "Startup, жижиг software team, software нийлүүлэгч, fintech QA, банк, харилцаа холбоо, том software organization, cloud-first software / data control шаардсан enterprise",
    focus: "productivity",
    featured: false,
    priority: 25,
    accent: "cyan",
  },
  {
    slug: "derscanner",
    name: "DerScanner",
    icon: "ScanSearch",
    tagline: "Аппликейшны аюулгүй байдлын шалгалт",
    description:
      "DerScanner нь application-ийн source code, dependency болон ажиллаж буй орчны security-г нэг platform-д шинжилдэг.",
    products: [
      "SAST / Binary Analysis — Source code болон compiled application дахь vulnerability-г илрүүлнэ",
      "DAST — Ажиллаж буй web application-д security testing хийнэ",
      "SCA / SBOM — Open-source dependency-ийн vulnerability болон component inventory-г шинжилнэ",
      "MAST — Mobile application-д security analysis хийнэ",
    ],
    audience: "Software, банк, төрийн application, E-commerce, digital government, software нийлүүлэгч, enterprise DevSecOps, mobile banking",
    focus: "security",
    featured: false,
    priority: 26,
    accent: "blue",
  },
  {
    slug: "tenable",
    name: "Tenable",
    icon: "Radar",
    tagline: "Эмзэг байдал ба exposure менежмент",
    description:
      "Tenable нь vulnerability болон attack surface-ийн эрсдэлийг илрүүлж, эрэмбэлэх шийдлүүд нийлүүлдэг.",
    products: [
      "Nessus Professional / Expert — Vulnerability assessment, configuration assessment болон targeted scanning хийнэ",
      "Tenable VM / Security Center — Vulnerability management-ийг Cloud эсвэл on-premises орчинд хэрэгжүүлнэ",
      "Tenable One — Олон domain-ийн exposure болон эрсдэлийг нэг дор харуулж, эрэмбэлнэ",
      "OT / Cloud / Identity Exposure — OT asset, Cloud environment болон identity risk-ийг үнэлнэ",
    ],
    audience: "Security consultant, MSP, enterprise IT, банк, төр, enterprise, томоохон байгууллага, харилцаа холбоо",
    focus: "security",
    featured: false,
    priority: 27,
    accent: "cyan",
  },
  {
    slug: "positive-technologies",
    name: "Positive Technologies",
    icon: "ShieldAlert",
    tagline: "SIEM, эмзэг байдал, сүлжээний халдлага илрүүлэлт",
    description:
      "Positive Technologies нь vulnerability management, халдлага илрүүлэх болон application security шийдлүүдээр мэргэшсэн.",
    products: [
      "MaxPatrol SIEM — Security event цуглуулж, correlation болон incident detection хийнэ",
      "MaxPatrol VM — Asset visibility болон vulnerability management-ийг хэрэгжүүлнэ",
      "PT Network Attack Discovery — Network Traffic Analysis ашиглан халдлагыг илрүүлнэ",
      "PT Application Firewall / AppInspector — Web application protection болон application code analysis хийнэ",
    ],
    audience: "Банк, харилцаа холбоо, төрийн SOC, enterprise, санхүү, critical infrastructure, data center, E-commerce",
    focus: "security",
    featured: false,
    priority: 28,
    accent: "blue",
  },
  {
    slug: "yazamtech",
    name: "YazamTech",
    icon: "FileLock2",
    tagline: "Файл цэвэрлэх (CDR) — имэйл ба файл дамжуулалт",
    description:
      "YazamTech нь CDR технологиор файл болон email-д агуулагдах аюултай content-ийг цэвэрлэх шийдлүүд нийлүүлдэг.",
    products: [
      "Yazam Email — Email body болон attachment-д active sanitization хийнэ",
      "Processes / Directories — Endpoint application болон network folder руу ирэх файлыг цэвэрлэнэ",
      "Media / API — Removable media болон application upload-д CDR хэрэгжүүлнэ",
      "MFT / Diode / Bridge — Secure file transfer болон тусгаарласан network хоорондын data flow-г дэмжинэ",
    ],
    audience: "Банк, төр, даатгал, shared service, document-heavy enterprise, уул уурхай, үйлдвэрлэл / fintech, software",
    focus: "security",
    featured: false,
    priority: 29,
    accent: "cyan",
  },
  {
    slug: "netwrix",
    name: "Netwrix",
    icon: "Fingerprint",
    tagline: "Өгөгдлийн аудит, identity ба privilege",
    description:
      "Netwrix нь data security, audit болон identity security-г нэг portfolio-д багтаадаг. Netwrix-ийн identity шийдлүүд нь access governance, privileged access болон identity recovery-г хамардаг.",
    products: [
      "Netwrix Auditor — Change, access болон configuration-ийн audit report гаргана",
      "Data Classification — Sensitive data-г илрүүлж, ангилна",
      "Endpoint Protector — Endpoint DLP, device болон content-aware control хэрэгжүүлнэ",
      "Access Analyzer — Data access, permissions болон exposure-г шинжилнэ",
      "Privilege Secure — Just-in-time privileged access болон session control хэрэгжүүлнэ",
      "Identity Manager — Identity lifecycle болон access governance-ийг удирдана",
      "Identity Recovery — Identity infrastructure-ийн backup болон recovery-г хэрэгжүүлнэ",
      "1Secure / PingCastle — SaaS security visibility болон AD security assessment санал болгоно",
    ],
    audience: "Банк, төр, enterprise, санхүү, legal, эрүүл мэнд, үйлдвэрлэл, олон байршлын баг",
    focus: "security",
    featured: false,
    priority: 30,
    accent: "blue",
  },
  {
    slug: "infowatch",
    name: "InfoWatch",
    icon: "FileLock2",
    tagline: "DLP ба дотоод эрсдэл",
    description:
      "InfoWatch нь data leakage-ээс сэргийлэх, ажилтны үйлдлийн нөхцөл байдлыг ойлгох, incident investigation хийхэд төвлөрдөг.",
    products: [
      "Traffic Monitor / DLP — Sensitive content таньж, data flow-г хянан policy хэрэгжүүлнэ",
      "Employee Monitoring capabilities — Online/offline user activity-г investigation-ийн нөхцөл байдалтай холбоно",
      "Insider Threat / Investigation — Behavior analytics, communication graph болон incident evidence-ийг ашиглана",
      "Document / Image / GenAI controls — Document, sensitive image болон GenAI service-тэй холбоотой data risk-ийг хянана",
    ],
    audience: "Банк, төр, үйлдвэрлэл, contact center, enterprise, shared service, critical industry, томоохон байгууллага",
    focus: "security",
    featured: false,
    priority: 31,
    accent: "cyan",
  },
  {
    slug: "zecurion",
    name: "Zecurion",
    icon: "FileLock2",
    tagline: "DLP, DCAP ба вэб гарц",
    description:
      "Zecurion нь data leakage, data access болон web usage-тай холбоотой дотоод эрсдэлийг хянах шийдлүүдтэй.",
    products: [
      "Zecurion DLP — Traffic, device болон sensitive data leakage-ийг хянана",
      "DCAP — Data-Centric Audit and Protection ашиглан data access, storage risk-ийг хянана",
      "Secure Web Gateway — Web access policy хэрэгжүүлж, traffic analysis хийнэ",
      "Staff Control / UBA — Employee activity болон behavior analytics-ийг шинжилнэ",
    ],
    audience: "Банк, төр, үйлдвэрлэл, enterprise, санхүү, боловсрол, жижиглэн худалдаа, contact center",
    focus: "security",
    featured: false,
    priority: 32,
    accent: "blue",
  },
  {
    slug: "segura",
    name: "Segura",
    icon: "UserCog",
    tagline: "Онцгой эрхийн хандалтын удирдлага (PAM)",
    description:
      "Segura (өмнө нь senhasegura) нь privileged access, credential болон machine identity security-д төвлөрдөг.",
    products: [
      "PAM Core — Privileged credential vault, access control болон session management-ийг нэгтгэнэ",
      "Domum Remote Access — Ажилтан болон third-party-д privileged remote access олгоно",
      "DevOps Secrets Manager — Application, automation болон machine credential-уудыг удирдана",
      "Certificate Manager — Digital certificate-ийн lifecycle болон renewal automation-ийг удирдана",
    ],
    audience: "Банк, харилцаа холбоо, enterprise, үйлдвэрлэл, MSP, vendor support, software, fintech",
    focus: "security",
    featured: false,
    priority: 33,
    accent: "cyan",
  },
  {
    slug: "veeam",
    name: "Veeam",
    icon: "DatabaseBackup",
    tagline: "Нөөцлөлт ба сэргээлт",
    description:
      "Veeam нь backup, recovery болон data resilience-д зориулсан шийдлүүдээр мэргэшсэн. Veeam-ийн SaaS болон Kubernetes шийдлүүд нь application data-г backup хийх, сэргээх хэрэгцээг хангадаг.",
    products: [
      "Backup & Replication — Virtual, physical болон Cloud workload-ийн backup, restore хийнэ",
      "Veeam ONE — Backup болон virtual infrastructure-ийн monitoring, reporting хийнэ",
      "Recovery Orchestrator — Disaster Recovery plan, test болон recovery workflow-г автоматжуулна",
      "Veeam Data Cloud Vault — Managed immutable Cloud storage-д backup хадгална",
      "Backup for Microsoft 365 — Exchange Online, SharePoint, OneDrive болон Teams data-г сэргээнэ",
      "Veeam Data Cloud — Managed backup үйлчилгээгээр data protection хэрэгжүүлнэ",
      "Backup for Salesforce — Salesforce data болон metadata-г хамгаална",
      "Veeam Kasten — Kubernetes application-ийн backup, restore болон mobility-г дэмжинэ",
    ],
    audience: "Банк, enterprise, үйлдвэрлэл, эрүүл мэнд, enterprise IT, MSP, data center, critical services",
    focus: "infrastructure",
    featured: false,
    priority: 34,
    accent: "blue",
  },
  {
    slug: "solarwinds",
    name: "SolarWinds",
    icon: "Server",
    tagline: "IT дэд бүтцийн хяналт ба service desk",
    description:
      "SolarWinds нь network, infrastructure, database monitoring болон IT service management шийдлүүдтэй.",
    products: [
      "Observability / Network tools — Network, server, application болон hybrid infrastructure-ийг хянана",
      "DPA / SQL Sentry — Database Performance Analyzer нь wait time, query, performance-ийг шинжилнэ",
      "Service Desk / Web Help Desk — ITSM, incident, request, asset болон service workflow-г удирдана",
      "Dameware / Serv-U — Remote support болон Managed File Transfer хэрэгжүүлнэ",
    ],
    audience: "Харилцаа холбоо, enterprise, банк, data center, санхүү, жижиглэн худалдаа, ERP ашигладаг enterprise, боловсрол",
    focus: "infrastructure",
    featured: false,
    priority: 35,
    accent: "cyan",
  },
  {
    slug: "paessler",
    name: "Paessler PRTG",
    icon: "Radar",
    tagline: "Сүлжээ ба серверийн хяналт",
    description:
      "Paessler PRTG нь IT, network болон дэмжигдэх OT/IoT хэмжилтийг нэг monitoring орчинд нэгтгэдэг.",
    products: [
      "PRTG Network Monitor — On-premises network, device, server болон service monitoring хийнэ",
      "PRTG Hosted Monitor — Paessler-ийн hosting-той core server бүхий monitoring үйлчилгээ юм",
      "PRTG Enterprise Monitor — Томоохон distributed infrastructure-ийг төвлөрсөн байдлаар хянана",
    ],
    audience: "SMB, enterprise, боловсрол, distributed IT, service provider, харилцаа холбоо, сүлжээ дэлгүүр, томоохон байгууллага",
    focus: "infrastructure",
    featured: false,
    priority: 36,
    accent: "blue",
  },
  {
    slug: "teltonika-networks",
    name: "Teltonika Networks",
    icon: "Router",
    tagline: "Үйлдвэрийн чиглэлийн router, gateway",
    description:
      "Teltonika Networks нь industrial router, gateway, switch болон remote management шийдлүүд нийлүүлдэг.",
    products: [
      "RUT / RUTX / RUTM routers — Cellular/Ethernet connectivity, failover болон VPN хэрэгжүүлнэ",
      "TRB gateways — Industrial device болон M2M connectivity-г хангана",
      "TSW switches / TAP access points — Industrial Ethernet, PoE болон wireless connectivity санал болгоно",
      "RMS — Төхөөрөмжүүдийн remote monitoring, management болон access-ийг удирдана",
    ],
    audience: "Жижиглэн худалдаа, уул уурхай, тээвэр, remote site, эрчим хүч, үйлдвэрлэл, ioT integrator, CCTV",
    focus: "infrastructure",
    featured: false,
    priority: 37,
    accent: "cyan",
  },
];

// ---------------------------------------------------------------------------
// Categories — 61
// ---------------------------------------------------------------------------

export const softwareCategories: SoftwareCategory[] = [
  // — application —
  {
    slug: "ai-document-processing",
    title: "AI дээр суурилсан баримт боловсруулалт",
    description:
      "Гэрээ, тайлан, нэхэмжлэх зэрэг баримтаас мэдээлэл автоматаар уншиж, хураангуйлж, боловсруулах хиймэл оюунд суурилсан хэрэгслүүд.",
    group: "application",
    vendors: ["adobe", "abbyy"],
  },
  {
    slug: "bpm",
    title: "Бизнес процессийн удирдлага (BPM)",
    description:
      "Байгууллагын дотоод урсгал — батлах, хянах, гарын үсэг зурах алхмуудыг цахимжуулж, дахин давтагдах ажлыг автоматжуулна.",
    group: "application",
    vendors: ["adobe", "microsoft", "hclsoftware"],
  },
  {
    slug: "cad",
    title: "CAD — зураг төслийн систем",
    description:
      "Барилга, архитектур, машин механизмын зураг төслийг 2D болон 3D-ээр боловсруулах мэргэжлийн систем.",
    group: "application",
    vendors: ["autodesk", "chaos", "lira"],
  },
  {
    slug: "data-analytics",
    title: "Өгөгдлийн удирдлага, аналитик (ETL, MDM, BI)",
    description:
      "Өгөгдөл цуглуулах, цэвэрлэх, нэгтгэх болон дүрслэн харуулах — шийдвэр гаргалтад зориулсан аналитикийн бүрэн гинжин хэлхээ.",
    group: "application",
    vendors: ["microsoft"],
  },
  {
    slug: "enterprise-communication",
    title: "Байгууллагын харилцаа холбоо",
    description:
      "Ажилтнуудын чат, дуудлага, файл хуваалцах болон хамтын ажиллагааг нэг орчинд нэгтгэсэн шийдэл.",
    group: "application",
    vendors: ["microsoft", "hclsoftware", "zimbra"],
  },
  {
    slug: "ide",
    title: "Хөгжүүлэлтийн орчин (IDE)",
    description:
      "Программ хөгжүүлэгчдэд зориулсан код бичих, дибаг хийх, хувилбар удирдах мэргэжлийн орчин.",
    group: "application",
    vendors: ["microsoft", "jetbrains"],
  },
  {
    slug: "iot",
    title: "Интернэт оф Тингс (IoT)",
    description:
      "Мэдрэгч, төхөөрөмжөөс өгөгдөл цуглуулж, алсаас удирдах платформ — үйлдвэрлэл, логистик, ухаалаг барилгад.",
    group: "application",
    vendors: ["microsoft", "soti", "teltonika-networks"],
  },
  {
    slug: "office-applications",
    title: "Оффисын программууд",
    description:
      "Баримт, хүснэгт, презентац боловсруулах өдөр тутмын ажлын үндсэн хэрэглүүрүүд.",
    group: "application",
    vendors: ["microsoft"],
  },
  {
    slug: "project-management",
    title: "Төслийн удирдлага",
    description:
      "Ажлын төлөвлөгөө, нөөц, хугацаа, төсвийг хянах — олон оролцогчтой төслийг цэгцтэй авч явах хэрэгсэл.",
    group: "application",
    vendors: ["microsoft", "atlassian"],
  },
  {
    slug: "science-education",
    title: "Шинжлэх ухаан, боловсрол",
    description:
      "Сургалт, судалгаанд зориулсан программ хангамж болон боловсролын байгууллагад тусгайлан санал болгодог лицензийн хөтөлбөрүүд.",
    group: "application",
    vendors: ["microsoft"],
  },
  {
    slug: "creative-editors",
    title: "Видео, дуу, график засварлагч",
    description:
      "Зураг боловсруулах, видео монтаж, дуу засварлах мэргэжлийн хэрэглүүр — контент бүтээх багт.",
    group: "application",
    vendors: ["adobe", "chaos"],
  },
  {
    slug: "video-conferencing",
    title: "Видео дуудлага, вэб хурал",
    description:
      "Алсын зайн хурал, вебинар, дэлгэц хуваалцах шийдэл — тархай байрлалтай багийн ажиллагаанд.",
    group: "application",
    vendors: ["microsoft"],
  },
  {
    slug: "pdf",
    title: "PDF-тэй ажиллах",
    description:
      "PDF үүсгэх, засварлах, хөрвүүлэх, OCR хийх болон цахим гарын үсэг зурах хэрэгслүүд.",
    group: "application",
    vendors: ["adobe", "pdf-xchange", "abbyy"],
  },

  // — security —
  {
    slug: "ai-security",
    title: "AI аюулгүй байдал",
    description:
      "Хиймэл оюуны загвар болон түүнд ашиглагдах өгөгдлийг халдлага, урвуулан ашиглалтаас хамгаалах шинэ үеийн шийдэл.",
    group: "security",
    vendors: ["trendai"],
  },
  {
    slug: "network-traffic-analysis",
    title: "Сүлжээний урсгалын шинжилгээ (NTA)",
    description:
      "Сүлжээгээр дамжих урсгалыг тасралтгүй хянаж, ердийн бус зан төлөв, далд халдлагыг илрүүлнэ.",
    group: "security",
    vendors: ["kaspersky", "trendai", "positive-technologies"],
  },
  {
    slug: "anti-fraud",
    title: "Анти-фрод — луйврын хяналт",
    description:
      "Онлайн гүйлгээ, хэрэглэгчийн үйлдлээс залилангийн шинжийг бодит цаг хугацаанд илрүүлэх систем — банк, финтекэд.",
    group: "security",
    vendors: ["kaspersky"],
  },
  {
    slug: "attack-surface-management",
    title: "Халдлагын гадаргуугийн удирдлага (ASM)",
    description:
      "Байгууллагын интернэтэд ил байгаа бүх хөрөнгийг илрүүлж, халдагчийн нүдээр эмзэг цэгүүдийг үнэлнэ.",
    group: "security",
    vendors: ["trendai", "tenable"],
  },
  {
    slug: "security-awareness",
    title: "Аюулгүй байдлын мэдлэг олгох платформ",
    description:
      "Ажилтнуудыг фишинг болон нийгмийн инженерчлэлээс сэргийлэх сургалт — дадлагажуулах симуляцтай.",
    group: "security",
    vendors: ["kaspersky"],
  },
  {
    slug: "autopentest",
    title: "Автомат нэвтрэлтийн туршилт",
    description:
      "Халдагчийн аргаар системээ автоматаар туршиж, бодит эмзэг цэгийг гараар хийхээс хурдан илрүүлнэ.",
    group: "security",
    vendors: ["qualys"],
  },
  {
    slug: "biometric-auth",
    title: "Биометр танилтын систем",
    description:
      "Хурууны хээ, царайны танилтаар хэрэглэгчийг баталгаажуулах — нууц үгээс найдвартай нэвтрэлт.",
    group: "security",
    vendors: ["axidian"],
  },
  {
    slug: "cloud-security",
    title: "Үүл ба виртуал орчны хамгаалалт",
    description:
      "Үүлэн орчны тохиргоо, ажлын ачаалал, хандалтыг хянаж, буруу тохиргооноос үүдэх эрсдэлийг бууруулна.",
    group: "security",
    vendors: ["forcepoint", "kaspersky", "qualys", "trendai", "tenable"],
  },
  {
    slug: "container-security",
    title: "Контейнерийн аюулгүй байдал",
    description:
      "Docker, Kubernetes орчны образ болон ажиллаж буй контейнерийн эмзэг байдлыг илрүүлж хянана.",
    group: "security",
    vendors: ["kaspersky", "qualys", "trendai"],
  },
  {
    slug: "dlp",
    title: "Мэдээлэл алдагдахаас сэргийлэх (DLP)",
    description:
      "Нууц баримт байгууллагаас гадагш гарахаас сэргийлэх — имэйл, USB, үүлэн сан дахь урсгалыг хянана.",
    group: "security",
    vendors: ["acronis", "forcepoint", "netwrix", "infowatch", "zecurion"],
  },
  {
    slug: "data-security",
    title: "Өгөгдлийн аюулгүй байдал (DCAP, DAG, DSPM)",
    description:
      "Ямар өгөгдөл хаана байгаа, хэн хандаж байгааг тодорхойлж, эмзэг мэдээллийн хандалтыг зохицуулна.",
    group: "security",
    vendors: ["commvault", "forcepoint", "qualys", "netwrix", "infowatch"],
  },
  {
    slug: "ddos-protection",
    title: "DDoS халдлагаас сэргийлэх",
    description:
      "Сүлжээг зориудаар ачаалалд оруулах халдлагыг шүүж, вэб үйлчилгээг тасралтгүй ажиллуулна.",
    group: "security",
    vendors: ["kaspersky"],
  },
  {
    slug: "devsecops",
    title: "DevSecOps",
    description:
      "Аюулгүй байдлын шалгалтыг хөгжүүлэлтийн урсгалд шингээж, код нийтлэгдэхээс өмнө эрсдэлийг илрүүлнэ.",
    group: "security",
    vendors: ["microsoft", "hclsoftware", "atlassian", "jetbrains", "testrail", "derscanner"],
  },
  {
    slug: "endpoint-protection",
    title: "Төгсгөлийн төхөөрөмжийн хамгаалалт (EPP, EDR)",
    description:
      "Компьютер, зөөврийн төхөөрөмж дэх хортой программыг илрүүлж, халдлагын дараах мөрдөн шалгалтыг боломжтой болгоно.",
    group: "security",
    vendors: ["kaspersky", "microsoft", "qualys", "trendai"],
  },
  {
    slug: "xdr",
    title: "Өргөтгөсөн илрүүлэлт, хариу арга хэмжээ (XDR)",
    description:
      "Эндпойнт, сүлжээ, үүл, шуудангийн дохиог нэг дор нэгтгэж, халдлагын бүтэн зургийг харуулна.",
    group: "security",
    vendors: ["crowdstrike", "kaspersky", "microsoft", "qualys", "trendai"],
  },
  {
    slug: "firewall",
    title: "Галт хана (NGFW/UTM)",
    description:
      "Сүлжээний хилийн хамгаалалт — урсгалыг шүүж, аппликейшны түвшинд бодлого хэрэгжүүлнэ.",
    group: "security",
    vendors: ["ideco"],
  },
  {
    slug: "itdr",
    title: "Танилтын аюулын илрүүлэлт (ITDR)",
    description:
      "Хэрэглэгчийн бүртгэл, эрхийн урвуулан ашиглалтыг илрүүлж, хулгайлагдсан данснаас үүдэх халдлагыг таслана.",
    group: "security",
    vendors: ["axidian", "netwrix"],
  },
  {
    slug: "ics-security",
    title: "Үйлдвэрлэлийн удирдлагын систем (ICS)",
    description:
      "Үйлдвэр, эрчим хүчний технологийн сүлжээг тусгайлан хамгаалах — ажиллагааг тасалдуулахгүй шийдэл.",
    group: "security",
    vendors: ["kaspersky", "trendai"],
  },
  {
    slug: "iot-security",
    title: "IoT аюулгүй байдал",
    description:
      "Сүлжээнд холбогдсон мэдрэгч, камер, ухаалаг төхөөрөмжийг илрүүлж, тэдгээрээр дамжих халдлагаас хамгаална.",
    group: "security",
    vendors: ["kaspersky", "trendai"],
  },
  {
    slug: "mail-security",
    title: "Шуудангийн серверийн хамгаалалт",
    description:
      "Фишинг, спам, хортой хавсралтыг ирэх шуудангаас шүүж, байгууллагын имэйлийг хамгаална.",
    group: "security",
    vendors: ["kaspersky", "trendai", "yazamtech"],
  },
  {
    slug: "mdm-security",
    title: "Мобайл төхөөрөмжийн удирдлага (MDM)",
    description:
      "Ажилтны утас, таблет дээрх байгууллагын өгөгдлийг тусгаарлаж, алдагдсан төхөөрөмжийг алсаас цэвэрлэнэ.",
    group: "security",
    vendors: ["kaspersky", "microsoft", "trendai", "zimperium"],
  },
  {
    slug: "mfa",
    title: "Олон хүчин зүйлийн танилт (MFA)",
    description:
      "Нууц үгээс гадна нэмэлт баталгаажуулалт шаардаж, данс хулгайлагдах эрсдэлийг эрс бууруулна.",
    group: "security",
    vendors: ["axidian"],
  },
  {
    slug: "password-manager",
    title: "Нууц үгийн менежер",
    description:
      "Ажилтнуудын нууц үгийг шифрлэн хадгалж, багийн хооронд аюулгүй хуваалцах боломж олгоно.",
    group: "security",
    vendors: ["kaspersky", "segura"],
  },
  {
    slug: "pam",
    title: "Онцгой эрхийн хандалтын удирдлага (PAM)",
    description:
      "Админ эрхтэй хандалтыг бүртгэж, бичлэг хийж, зөвхөн шаардлагатай хугацаанд олгоно.",
    group: "security",
    vendors: ["axidian", "netwrix", "segura"],
  },
  {
    slug: "sandbox",
    title: "Sandbox — тусгаарлагдсан шинжилгээ",
    description:
      "Сэжигтэй файлыг тусгаарлагдсан орчинд ажиллуулж, бодит зан төлөвөөр нь аюултай эсэхийг тогтооно.",
    group: "security",
    vendors: ["kaspersky", "trendai", "yazamtech"],
  },
  {
    slug: "sd-wan",
    title: "SD-WAN",
    description:
      "Салбар хоорондын сүлжээг программаар удирдаж, урсгалыг оновчлон, зардлыг бууруулна.",
    group: "security",
    vendors: ["kaspersky", "teltonika-networks"],
  },
  {
    slug: "siem",
    title: "Аюулгүй байдлын үйл явдлын удирдлага (SIEM)",
    description:
      "Систем бүрийн лог мэдээллийг нэг дор цуглуулж, хамааралд нь дүн шинжилгээ хийн халдлагыг илрүүлнэ.",
    group: "security",
    vendors: ["kaspersky", "microsoft", "positive-technologies"],
  },
  {
    slug: "swg",
    title: "Аюулгүй вэб гарц (SWG)",
    description:
      "Ажилтнуудын интернэт хандалтыг шүүж, хортой болон зохисгүй сайтуудаас хамгаална.",
    group: "security",
    vendors: ["kaspersky", "zecurion"],
  },
  {
    slug: "threat-intelligence",
    title: "Аюулын хяналт ба Threat Intelligence",
    description:
      "Дэлхий дахины аюулын мэдээллийн санг ашиглан, өөрийн орчинд тохирох эрсдэлийг урьдчилан мэдэж ажиллана.",
    group: "security",
    vendors: ["kaspersky"],
  },
  {
    slug: "vpn-zero-trust",
    title: "VPN, Zero Trust хандалт",
    description:
      "Алсаас ажиллах ажилтанд аюулгүй холболт өгч, хэрэглэгч бүрийг тухай бүрд нь баталгаажуулна.",
    group: "security",
    vendors: ["ideco"],
  },
  {
    slug: "vulnerability-management",
    title: "Эмзэг байдлын удирдлага",
    description:
      "Систем дэх эмзэг цэгүүдийг тогтмол илрүүлж, эрсдэлийн түвшнээр эрэмбэлэн засварлах дарааллыг гаргана.",
    group: "security",
    vendors: ["kaspersky", "qualys", "tenable", "positive-technologies"],
  },
  {
    slug: "waap",
    title: "Вэб аппын галт хана ба API хамгаалалт (WAAP)",
    description:
      "Вэб аппликейшн болон API руу чиглэсэн халдлагыг шүүж, бот болон урвуулан ашиглалтаас хамгаална.",
    group: "security",
    vendors: ["forcepoint", "ideco", "trendai", "positive-technologies"],
  },

  // — infrastructure —
  {
    slug: "cloud-platforms",
    title: "Үүлэн платформ",
    description:
      "Сервер, сан, сүлжээг үүлэн орчинд байршуулах — хэрэгцээгээрээ өргөтгөх боломжтой дэд бүтэц.",
    group: "infrastructure",
    vendors: ["microsoft"],
  },
  {
    slug: "container-platform",
    title: "Контейнер платформ",
    description:
      "Аппликейшныг контейнерээр багцалж, автоматаар байршуулах, өргөтгөх орчин.",
    group: "infrastructure",
    vendors: ["microsoft"],
  },
  {
    slug: "dbms",
    title: "Өгөгдлийн сангийн удирдлагын систем (DBMS)",
    description:
      "Байгууллагын өгөгдлийг найдвартай хадгалах, өндөр ачаалалд ажиллуулах мэргэжлийн өгөгдлийн сан.",
    group: "infrastructure",
    vendors: ["microsoft"],
  },
  {
    slug: "enterprise-backup",
    title: "Байгууллагын нөөцлөлт, сэргээлт",
    description:
      "Сервер, ажлын станц, үүлэн үйлчилгээний өгөгдлийг тогтмол нөөцөлж, гамшгийн үед хурдан сэргээнэ.",
    group: "infrastructure",
    vendors: ["acronis", "commvault", "microsoft", "veeam"],
  },
  {
    slug: "mdm-infrastructure",
    title: "Мобайл төхөөрөмжийн удирдлага — дэд бүтэц",
    description:
      "Байгууллагын бүх төхөөрөмжийг нэг консолоос бүртгэж, тохируулж, шинэчлэлтийг төвлөрүүлнэ.",
    group: "infrastructure",
    vendors: ["microsoft", "soti"],
  },
  {
    slug: "it-monitoring",
    title: "IT дэд бүтцийн хяналт, удирдлага",
    description:
      "Сервер, сүлжээ, үйлчилгээний ажиллагааг тасралтгүй хянаж, доголдлыг эрт илрүүлнэ.",
    group: "infrastructure",
    vendors: ["microsoft", "solarwinds", "paessler"],
  },
  {
    slug: "operating-systems",
    title: "Үйлдлийн систем",
    description:
      "Ажлын станц болон серверийн үйлдлийн системийн лиценз — байгууллагын хэмжээнд төвлөрсөн удирдлагатай.",
    group: "infrastructure",
    vendors: ["microsoft"],
  },
  {
    slug: "remote-device-management",
    title: "Алсын төхөөрөмжийн удирдлага",
    description:
      "Ажилтны компьютерт алсаас холбогдож засвар үйлчилгээ хийх, эрхийг хяналттай олгох шийдэл.",
    group: "infrastructure",
    vendors: ["admin-by-request", "microsoft", "soti", "hclsoftware", "solarwinds"],
  },
  {
    slug: "storage-systems",
    title: "Хадгалалтын систем (SDS)",
    description:
      "Программаар удирдагдах хадгалалт — тоног төхөөрөмжөөс хамааралгүйгээр багтаамжаа өргөтгөнө.",
    group: "infrastructure",
    vendors: ["microsoft"],
  },
  {
    slug: "virtualization-classic",
    title: "Виртуальчлал — сонгодог",
    description:
      "Нэг физик серверт олон виртуал машин ажиллуулж, тоног төхөөрөмжийн ашиглалтыг нэмэгдүүлнэ.",
    group: "infrastructure",
    vendors: ["microsoft", "zstack"],
  },
  {
    slug: "virtualization-private-cloud",
    title: "Виртуальчлал — хувийн үүл",
    description:
      "Өөрийн дата төв дээр үүлэн загварын өөрөө үйлчлэх дэд бүтэц байгуулах платформ.",
    group: "infrastructure",
    vendors: ["microsoft", "zstack"],
  },
  {
    slug: "virtualization-vdi",
    title: "Виртуальчлал — VDI",
    description:
      "Ажлын ширээг төвлөрсөн серверт байршуулж, ажилтан аль ч төхөөрөмжөөс аюулгүй хандана.",
    group: "infrastructure",
    vendors: ["microsoft"],
  },

  // — other —
  {
    slug: "macos-software",
    title: "Mac OS программ хангамж",
    description:
      "macOS орчинд ажиллах байгууллагын программ болон аюулгүй байдлын шийдлүүд.",
    group: "other",
    vendors: ["kaspersky", "microsoft"],
  },
  {
    slug: "mobile-apps",
    title: "Мобайл аппликейшн",
    description:
      "Гар утас, таблетад зориулсан байгууллагын лицензит аппликейшнууд.",
    group: "other",
    vendors: ["kaspersky"],
  },

  // — home —
  {
    slug: "home-accounting",
    title: "Бүртгэл бодох, баримт бүрдүүлэлт",
    description:
      "Жижиг бизнес болон хувь хүнд зориулсан бүртгэл, тайлан боловсруулах хэрэглүүр.",
    group: "home",
    vendors: ["microsoft"],
  },
  {
    slug: "games-entertainment",
    title: "Тоглоом, зугаа цэнгэл",
    description:
      "Гэрийн хэрэглээний тоглоом болон зугаа цэнгэлийн лицензит үйлчилгээ.",
    group: "home",
    vendors: ["microsoft"],
  },
];

// ---------------------------------------------------------------------------
// Helpers
//
// These take the catalogue as an argument rather than closing over the static
// arrays above, so the same functions serve both sources: the bundled data and
// the admin-managed rows the content layer returns.
// ---------------------------------------------------------------------------

export type SoftwareCatalogue = {
  vendors: SoftwareVendor[];
  categories: SoftwareCategory[];
};

/** The bundled catalogue, used as the fallback when no rows exist yet. */
export const staticCatalogue: SoftwareCatalogue = {
  vendors: softwareVendors,
  categories: softwareCategories,
};

export const findVendor = (vendors: SoftwareVendor[], slug: string) =>
  vendors.find((v) => v.slug === slug);

export const findCategory = (categories: SoftwareCategory[], slug: string) =>
  categories.find((c) => c.slug === slug);

export const sortVendors = (vendors: SoftwareVendor[]): SoftwareVendor[] =>
  [...vendors].sort((a, b) => a.priority - b.priority);

export const featuredVendors = (vendors: SoftwareVendor[]): SoftwareVendor[] =>
  sortVendors(vendors).filter((v) => v.featured);

/** Categories a vendor appears in — drives the coverage badge and vendor page. */
export const categoriesForVendor = (categories: SoftwareCategory[], slug: string) =>
  categories.filter((c) => c.vendors.includes(slug));

export const vendorCoverage = (categories: SoftwareCategory[], slug: string): number =>
  categoriesForVendor(categories, slug).length;

export const categoriesByGroup = (
  categories: SoftwareCategory[]
): { group: CategoryGroup; label: string; items: SoftwareCategory[] }[] =>
  GROUP_ORDER.map((group) => ({
    group,
    label: GROUP_LABELS[group],
    items: categories.filter((c) => c.group === group),
  })).filter((g) => g.items.length > 0);

export const vendorsByFocus = (
  vendors: SoftwareVendor[]
): { focus: VendorFocus; label: string; items: SoftwareVendor[] }[] =>
  (Object.keys(FOCUS_LABELS) as VendorFocus[])
    .map((focus) => ({
      focus,
      label: FOCUS_LABELS[focus],
      items: sortVendors(vendors).filter((v) => v.focus === focus),
    }))
    .filter((g) => g.items.length > 0);

/** Free-text search over vendor names, their products, and category titles. */
export function searchCatalogue(catalogue: SoftwareCatalogue, query: string) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return { vendors: [] as SoftwareVendor[], categories: [] as SoftwareCategory[] };
  return {
    vendors: catalogue.vendors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.tagline.toLowerCase().includes(q) ||
        v.products.some((p) => p.toLowerCase().includes(q))
    ),
    categories: catalogue.categories.filter(
      (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    ),
  };
}

/**
 * Categories surfaced on the /software index — the full set lives on
 * /software/catalog. Missing slugs are skipped, so an admin can retire a
 * category without leaving a dead card behind.
 */
export const FEATURED_CATEGORY_SLUGS = [
  "creative-editors",
  "office-applications",
  "pdf",
  "endpoint-protection",
  "xdr",
  "enterprise-backup",
  "cloud-platforms",
  "mdm-security",
] as const;

export const featuredCategories = (categories: SoftwareCategory[]): SoftwareCategory[] =>
  FEATURED_CATEGORY_SLUGS.map((slug) => findCategory(categories, slug)).filter(
    (c): c is SoftwareCategory => Boolean(c)
  );

export const catalogueStats = (catalogue: SoftwareCatalogue) => ({
  vendors: catalogue.vendors.length,
  categories: catalogue.categories.length,
  groups: GROUP_ORDER.length,
});
