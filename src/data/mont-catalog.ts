/**
 * MONT Tech vendor portfolio — reseller sales-enablement catalogue.
 *
 * Source: "MONT_Tech_Vendor_Catalog_MN.html", sent by MONT Tech (our distributor)
 * on 2026-12-01; their edition dated 2026-10-23. Regenerate this file
 * from a newer edition rather than editing it by hand.
 *
 * Public pages may show: title, intro and each line's name / desc / sectors.
 * Everything else (detail, trigger, buyer, question, poc, watch, sources) is
 * internal sales guidance — admin only. SKU, edition, availability and
 * licensing are always confirmed with MONT before a quotation.
 */

export type MontProductLine = {
  name: string;
  /** Customer-facing one-liner. */
  desc: string;
  /** Sectors it suits — customer-facing. */
  sectors: string;
  /** Internal: what to check before quoting. */
  detail: string;
};

export type MontPage = {
  /** Our vendor slug in src/data/software.ts. */
  vendorSlug: string;
  vendorName: string;
  /** MONT category id — see MONT_CATEGORIES. */
  category: number;
  title: string;
  intro: string;
  lines: MontProductLine[];
  /** Internal: the buying signal to listen for. */
  trigger: string;
  /** Internal: who signs off. */
  buyer: string;
  /** Internal: the discovery question to ask. */
  question: string;
  /** Internal: how to run a demo / proof of concept. */
  poc: string;
  /** Internal: what to watch for when quoting. */
  watch: string;
  sources: string[];
};

export type MontCategory = { id: number; title: string; mn: string; need: string };

export const MONT_CATALOG_EDITION = "2026-10-23";

export const MONT_CATEGORIES: MontCategory[] = [
  {
    "id": 1,
    "title": "Productivity & Business Apps",
    "mn": "Өдөр тутмын ажил ба бизнесийн процесс",
    "need": "Ажилтан, document, customer data болон workflow"
  },
  {
    "id": 2,
    "title": "Design & Engineering",
    "mn": "Content, design ба инженерийн тооцоо",
    "need": "Creative output, CAD/BIM, rendering болон structural analysis"
  },
  {
    "id": 3,
    "title": "Development & DevSecOps",
    "mn": "Software delivery ба application quality",
    "need": "Project, code, test болон secure development workflow"
  },
  {
    "id": 4,
    "title": "Cybersecurity & Exposure",
    "mn": "Халдлагыг илрүүлэх ба эрсдэлийг бууруулах",
    "need": "Endpoint, XDR, vulnerability, network болон application security"
  },
  {
    "id": 5,
    "title": "Data Security & DLP",
    "mn": "Sensitive data-г хамгаалах",
    "need": "Data discovery, classification, leakage control болон investigation"
  },
  {
    "id": 6,
    "title": "Identity & Privileged Access",
    "mn": "Хэн ямар эрхээр хандаж байгааг хянах",
    "need": "IAM, PAM, EPM, MFA, ITDR болон certificate lifecycle"
  },
  {
    "id": 7,
    "title": "Backup, DR & Cloud",
    "mn": "Үйлчилгээг сэргээх ба infrastructure шинэчлэх",
    "need": "Backup, recovery, virtualization болон private/public Cloud"
  },
  {
    "id": 8,
    "title": "Network & Mobility",
    "mn": "Сүлжээ ба төхөөрөмжийн тасралтгүй ажиллагаа",
    "need": "Monitoring, industrial connectivity, EMM болон mobile security"
  }
];

export const MONT_PAGES: MontPage[] = [
  {
    "vendorSlug": "microsoft",
    "vendorName": "Microsoft",
    "category": 1,
    "title": "Microsoft 365 Business",
    "intro": "Microsoft нь productivity, Cloud, business applications болон security шийдлүүдийг нэг ecosystem-д нэгтгэдэг.",
    "lines": [
      {
        "name": "Business Basic",
        "desc": "Business email, web/mobile Office apps болон Cloud collaboration ашиглана.",
        "sectors": "Үйлчилгээ, жижиг худалдаа, NGO",
        "detail": "Browser болон mobile app-аар ажилладаг хэрэглэгчид тохирно. Desktop Office хэрэгтэй эсэхийг хэрэглэгчийн ажлын процессоор шалгана. Teams-тэй эсэхийг тухайн SKU дээр баталгаажуулна."
      },
      {
        "name": "Business Standard",
        "desc": "Desktop Office apps, business email болон collaboration хэрэгслүүдийг ашиглана.",
        "sectors": "Мэргэжлийн үйлчилгээ, худалдаа, боловсрол",
        "detail": "Excel, Word, PowerPoint-ийн desktop application ашигладаг ажилтанд тохирно. Лиценз сонгохдоо mailbox-аас гадна desktop application болон collaboration-ийн хэрэгцээг хамтад нь үнэлнэ."
      },
      {
        "name": "Business Premium",
        "desc": "Productivity дээр identity, device management, endpoint protection нэмэгдэнэ.",
        "sectors": "Санхүүгийн үйлчилгээ, эмнэлэг, дунд түвшний бизнес",
        "detail": "Intune, Entra ID P1, Defender for Business зэрэг security боломжтой. Device enrollment, MFA болон Conditional Access-ийн deployment service дагалдуулж болно."
      },
      {
        "name": "Microsoft 365 Apps",
        "desc": "Desktop Office apps ашиглахад зориулсан subscription юм.",
        "sectors": "Зураг төсөл, нягтлан бодох, үйлдвэрлэл",
        "detail": "Өөр email platform ашигладаг боловч Office desktop хэрэгтэй хэрэглэгчийг илрүүлнэ. Apps for business / enterprise edition болон shared computer хэрэгцээг нягтална."
      }
    ],
    "trigger": "Office renewal хийх эсвэл domain email нэвтрүүлэх хэрэгцээ",
    "buyer": "IT manager, бизнес эзэмшигч",
    "question": "Хэдэн хүн desktop Office ашигладаг, хэд нь browser-оор ажиллах боломжтой вэ?",
    "poc": "5–10 хэрэглэгч дээр email, file sharing, device policy-г турших",
    "watch": "Business plans-ийн 300-user хязгаар, Teams inclusion болон add-on эрхийг quotation бэлтгэх бүрд шалгана.",
    "sources": [
      "https://learn.microsoft.com/en-us/office365/servicedescriptions/office-365-platform-service-description/office-365-plan-options",
      "https://learn.microsoft.com/en-us/microsoft-365/enterprise/microsoft-365-overview"
    ]
  },
  {
    "vendorSlug": "microsoft",
    "vendorName": "Microsoft",
    "category": 1,
    "title": "Microsoft 365 Enterprise ба Copilot",
    "intro": "Microsoft 365 plan-ийг ажилтны үүрэг, security болон compliance-ийн хэрэгцээнд нийцүүлэн сонгоно.",
    "lines": [
      {
        "name": "Microsoft 365 E3",
        "desc": "Enterprise productivity, Windows Enterprise, identity болон device management-ийг нэгтгэнэ.",
        "sectors": "Том байгууллага, төр, банк",
        "detail": "Олон салбар, төвлөрсөн IT policy болон enterprise deployment-тэй байгууллагад суурь сонголт. Office 365 E3 болон Microsoft 365 E3-ийн эрх ялгаатай."
      },
      {
        "name": "Microsoft 365 E5 / E7",
        "desc": "E5 нь security, compliance, analytics-тай. E7 нь Copilot, Agent 365, Entra Suite нэмнэ.",
        "sectors": "Банк, даатгал, харилцаа холбоо",
        "detail": "E5 нь enterprise security, compliance болон analytics-ийн хэрэгцээнд тохирно. E7 нь Microsoft 365 E5, Microsoft 365 Copilot, Microsoft Agent 365 болон Microsoft Entra Suite-ийг нэгтгэдэг. AI ашиглалт, agent governance-ийн бодит хэрэгцээнд үндэслэн E5, add-on болон E7 хувилбаруудыг харьцуулна."
      },
      {
        "name": "Microsoft 365 F3",
        "desc": "Frontline ажилтанд web/mobile productivity, device болон security боломж олгоно.",
        "sectors": "Жижиглэн худалдаа, логистик, үйлдвэрлэл",
        "detail": "Ээлжийн болон frontline хэрэглэгчийн ажлыг kiosk, shared device эсвэл mobile scenario-той нь уялдуулна. Desktop Office болон mailbox-ийн шаардлага F3-тэй нийцэх эсэхийг шалгана."
      },
      {
        "name": "Microsoft 365 Copilot",
        "desc": "Байгууллагын ажлын мэдээлэлд тулгуурлан тусалдаг AI assistant юм.",
        "sectors": "Мэргэжлийн үйлчилгээ, санхүү, удирдлага",
        "detail": "Meeting summary, draft, analysis зэрэг тодорхой ажлыг pilot-д сонгоно. Суурь plan, data permissions болон тухайн Copilot offer-ийн inclusion-ийг баталгаажуулна."
      }
    ],
    "trigger": "Enterprise renewal, AI pilot эсвэл security consolidation",
    "buyer": "CIO, IT manager, department head",
    "question": "Ямар ажлыг хурдан болгох, ямар өгөгдөлд хандах эрхийг хязгаарлах шаардлагатай вэ?",
    "poc": "Нэг department дээр ажлын хугацаа болон output-ийн чанарыг өмнөх түвшинтэй харьцуулах",
    "watch": "E5 security capabilities нь deployment, configuration болон ашиглалтын процесс шаарддаг.",
    "sources": [
      "https://learn.microsoft.com/en-us/microsoft-365/enterprise/microsoft-365-overview",
      "https://www.microsoft.com/en-us/security/pricing-overview",
      "https://www.microsoft.com/licensing/guidance/Microsoft-365-enterprise",
      "https://learn.microsoft.com/en-us/microsoft-365/copilot/microsoft-365-copilot-licensing"
    ]
  },
  {
    "vendorSlug": "microsoft",
    "vendorName": "Microsoft",
    "category": 1,
    "title": "Dynamics 365 ба Power Platform",
    "intro": "Dynamics 365 болон Power Platform нь бизнесийн үйл ажиллагаа, workflow, reporting-ийг хооронд нь холбодог.",
    "lines": [
      {
        "name": "Dynamics 365 Sales / Customer Service",
        "desc": "CRM, sales pipeline болон customer service workflow-г удирдана.",
        "sectors": "B2B худалдаа, банк, үйлчилгээ",
        "detail": "Sales нь lead-to-opportunity процесс, Customer Service нь case management-д төвлөрнө. Customer Insights болон Field Service-ийг marketing эсвэл field operation хэрэгцээтэй үед тусад нь үнэлнэ."
      },
      {
        "name": "Business Central",
        "desc": "Дунд түвшний бизнесийн finance, sales, inventory, operations-ийг нэгтгэнэ.",
        "sectors": "Бөөний худалдаа, үйлдвэрлэл, үйлчилгээ",
        "detail": "ERP implementation нь лицензээс гадна process mapping, data migration, localization болон integration шаарддаг. Монголын нягтлан бодох болон тайлагналын тохирцыг implementation partner-тай нягтална."
      },
      {
        "name": "Finance / Supply Chain Management",
        "desc": "Томоохон байгууллагын finance, procurement, manufacturing, supply chain-ийг удирдана.",
        "sectors": "Групп компани, уул уурхай, үйлдвэрлэл",
        "detail": "Олон legal entity, нарийн inventory, production planning бүхий байгууллагад үнэлнэ. Process owner болон integration scope-ийг урьдчилан тодорхойлно."
      },
      {
        "name": "Power Platform",
        "desc": "Power Apps, Power Automate, Power BI, Power Pages, Copilot Studio-г хамарна.",
        "sectors": "Төр, санхүү, жижиглэн худалдаа, логистик",
        "detail": "Power Apps нь business app, Automate нь workflow, Power BI нь analytics, Pages нь portal, Copilot Studio нь agent үүсгэнэ. Premium connector, data source, capacity болон governance-ийн хэрэгцээг тусад нь тооцно."
      }
    ],
    "trigger": "Excel-д түшиглэсэн процесс, давхар data entry ихэссэн",
    "buyer": "CFO, Operations director, Sales director",
    "question": "Аль процесс дээр мэдээллийг давтан оруулж, approval хүлээж байна вэ?",
    "poc": "Нэг approval workflow эсвэл sales reporting scenario-г бодит өгөгдлөөр турших",
    "watch": "",
    "sources": [
      "https://www.microsoft.com/en/dynamics-365/what-is-dynamics-365",
      "https://www.microsoft.com/en-us/dynamics-365/products/business-central",
      "https://learn.microsoft.com/en-us/power-platform/"
    ]
  },
  {
    "vendorSlug": "abbyy",
    "vendorName": "ABBYY",
    "category": 1,
    "title": "ABBYY: PDF, OCR ба Document AI",
    "intro": "ABBYY нь баримт таних, өгөгдөл ялган авах, бизнесийн процесс шинжлэх шийдлүүдээр мэргэшсэн.",
    "lines": [
      {
        "name": "FineReader PDF",
        "desc": "PDF засварлах, харьцуулах, хөрвүүлэх болон OCR хийх боломжтой.",
        "sectors": "Хууль, нягтлан бодох, төр, боловсрол",
        "detail": "Scanned PDF-ийг searchable эсвэл editable файл болгох хэрэглээтэй. Mongolian Cyrillic, хүснэгт болон scan quality-г хэрэглэгчийн жишиг баримт дээр шалгана."
      },
      {
        "name": "Vantage",
        "desc": "AI ашиглан document classification, extraction, validation хийнэ.",
        "sectors": "Банк, даатгал, логистик",
        "detail": "Invoice, application, claim зэрэг олон төрлийн баримтаас мэдээлэл ялган business system рүү дамжуулахад тохирно. Human review болон exception handling-ийг workflow-д тооцно."
      },
      {
        "name": "FlexiCapture",
        "desc": "Form болон бусад баримтыг төвлөрсөн document capture-аар боловсруулна.",
        "sectors": "Төр, shared service, санхүү",
        "detail": "Тогтсон form болон их хэмжээний structured/semi-structured document processing-д үнэлнэ. Template, validation rules, connector болон deployment edition-ийг тогтооно."
      },
      {
        "name": "Timeline",
        "desc": "Process mining ашиглан процессын саатал, давтан ажлыг шинжилнэ.",
        "sectors": "Санхүү, үйлдвэрлэл, shared service",
        "detail": "ERP болон workflow системийн event data-аас процессын саатал, дахин ажиллалтыг шинжилнэ. Event log-ийн чанар болон process owner-ийн зорилго амжилтыг тодорхойлно."
      }
    ],
    "trigger": "Manual data entry их, баримт боловсруулах хугацаа урт",
    "buyer": "Operations, finance, digital transformation",
    "question": "Сард хэдэн баримт боловсруулдаг, нэг баримтад хэдэн минут зарцуулдаг вэ?",
    "poc": "100 бодит баримт дээр extraction accuracy, manual review rate-ийг хэмжих",
    "watch": "",
    "sources": [
      "https://www.abbyy.com/products/",
      "https://support.abbyy.com/hc/en-us/articles/5021655129747-The-difference-between-FineReader-FineReader-Server-and-FlexiCapture"
    ]
  },
  {
    "vendorSlug": "abbyy",
    "vendorName": "ABBYY",
    "category": 1,
    "title": "ABBYY: Server болон SDK хэрэглээ",
    "intro": "ABBYY-ийн Server болон SDK шийдлүүд нь их хэмжээний баримт боловсруулах, OCR-ийг application-д нэгтгэхэд зориулагдсан.",
    "lines": [
      {
        "name": "FineReader Server",
        "desc": "Их хэмжээний scan болон archive-ийг төвлөрсөн OCR-оор боловсруулна.",
        "sectors": "Төрийн архив, номын сан, банк",
        "detail": "Batch processing, watched folders болон searchable archive хэрэгцээтэй хэрэглэгчид тохирно. Өдрийн page volume, language, output format болон processing window-ийг асууна."
      },
      {
        "name": "FineReader Engine",
        "desc": "Application-д OCR болон document conversion нэгтгэх SDK юм.",
        "sectors": "Software нийлүүлэгч, систем интегратор",
        "detail": "Өөрийн application дотор document recognition нэмэх development багт тохирно. Runtime distribution, developer license болон platform support-ийг quotation-д тодорхой тусгана."
      }
    ],
    "trigger": "Archive digitization эсвэл OCR integration төсөл эхэлсэн",
    "buyer": "Archive manager, application owner, developer",
    "question": "Ready-made application хэрэгтэй юу, эсвэл өөрийн системд OCR суулгах уу?",
    "poc": "Нэг batch эсвэл SDK integration prototype дээр throughput болон format retention-ийг шалгах",
    "watch": "Шинэ төсөл дээр product lifecycle, platform support болон одоогийн edition-ийг нягтална.",
    "sources": [
      "https://www.abbyy.com/products/",
      "https://support.abbyy.com/hc/en-us/articles/360018776140-ABBYY-Products-Lifecycle-Status/"
    ]
  },
  {
    "vendorSlug": "hclsoftware",
    "vendorName": "HCLSoftware",
    "category": 1,
    "title": "HCLSoftware: Business Applications",
    "intro": "HCLSoftware нь enterprise applications, automation, data management болон security шийдлүүд нийлүүлдэг.",
    "lines": [
      {
        "name": "Domino / Notes",
        "desc": "Business application хөгжүүлж, enterprise collaboration-ийг дэмжинэ.",
        "sectors": "Төр, банк, томоохон байгууллага",
        "detail": "Одоо байгаа Domino application-аа хадгалах, шинэчлэх эсвэл workflow хөгжүүлэх байгууллагын хэрэгцээг эхэлж судална. Application dependency нь email migration-ээс өргөн байж болно."
      },
      {
        "name": "Volt MX / Digital Experience",
        "desc": "Low-code mobile app болон enterprise portal хөгжүүлэхэд ашиглана.",
        "sectors": "Санхүү, төр, customer service",
        "detail": "Volt MX-ийг employee/customer app, Digital Experience-ийг portal болон web content scenario-д үнэлнэ. Back-end integration, identity болон mobile lifecycle шаардлагатай."
      },
      {
        "name": "Commerce+",
        "desc": "Enterprise B2B/B2C e-commerce platform юм.",
        "sectors": "Жижиглэн худалдаа, бөөний худалдаа, үйлдвэрлэл",
        "detail": "Complex catalog, pricing, account болон order process-той байгууллагад тохирно. Payment, ERP, inventory integration болон implementation зардлыг салгаж тооцно."
      },
      {
        "name": "Unica+",
        "desc": "Campaign, customer engagement болон marketing automation-ийг удирдана.",
        "sectors": "Банк, харилцаа холбоо, жижиглэн худалдаа",
        "detail": "Customer data-г сегментлэх, campaign удирдах болон personalization-д хэрэглэнэ. Data readiness, consent process болон campaign KPI-ийг discovery-д оруулна."
      }
    ],
    "trigger": "Legacy application шинэчлэх, customer journey сайжруулах хэрэгцээ",
    "buyer": "Application owner, CMO, CIO",
    "question": "Одоо ашиглаж буй application болон customer data аль системд байна вэ?",
    "poc": "Нэг workflow, portal эсвэл campaign scenario-г integration-тай нь харуулах",
    "watch": "",
    "sources": [
      "https://www.hcl-software.com/products",
      "https://www.hcl-software.com/about/faqs"
    ]
  },
  {
    "vendorSlug": "hclsoftware",
    "vendorName": "HCLSoftware",
    "category": 1,
    "title": "HCLSoftware: Automation ба Data",
    "intro": "HCLSoftware-ийн Automation болон Data шийдлүүд нь томоохон байгууллагын ажлын урсгал, data platform-ийг дэмждэг.",
    "lines": [
      {
        "name": "Workload Automation",
        "desc": "Batch job, dependency болон enterprise workflow-ийн schedule-ийг удирдана.",
        "sectors": "Банк, харилцаа холбоо, үйлдвэрлэл",
        "detail": "Өдрийн хаалт, ERP job болон олон систем дамнасан processing хугацаа алдагддаг орчинд тохирно. Dependency, rerun болон SLA-г хамтад нь үнэлнэ."
      },
      {
        "name": "Informix",
        "desc": "Enterprise болон embedded application-д зориулсан database platform юм.",
        "sectors": "Жижиглэн худалдаа, үйлдвэрлэл, харилцаа холбоо",
        "detail": "Одоо байгаа Informix workload, transaction болон embedded application-ийн шаардлагаар үнэлнэ. Version, platform, HA болон support-ийн хүрээг тогтооно."
      }
    ],
    "trigger": "Critical batch хоцордог, database lifecycle шинэчлэх шаардлагатай",
    "buyer": "IT operations, DBA, application owner",
    "question": "Хэрэв нэг job эсвэл database зогсвол ямар бизнесийн үйл ажиллагаа тасалдах вэ?",
    "poc": "Critical workflow-ийн dependency болон recovery process-ийг харуулах",
    "watch": "",
    "sources": [
      "https://www.hcl-software.com/products"
    ]
  },
  {
    "vendorSlug": "zimbra",
    "vendorName": "Zimbra",
    "category": 1,
    "title": "Zimbra: Email ба Collaboration",
    "intro": "Zimbra нь email, calendar болон collaboration-ийг нэгтгэдэг. Hosting болон data location-оо сонгох хэрэгцээнд тохирно.",
    "lines": [
      {
        "name": "Zimbra Collaboration",
        "desc": "Business email, calendar, contacts, tasks болон web client-ийг нэгтгэнэ.",
        "sectors": "Төр, боловсрол, ISP, дунд түвшний бизнес",
        "detail": "Domain email, shared calendar болон existing mail migration хэрэгцээгээр эхэлнэ. Network Edition-ийн сонголтыг mailbox, backup болон integration шаардлагатай уялдуулна."
      },
      {
        "name": "Zimbra Mobile",
        "desc": "Mobile sync болон ActiveSync ашиглан email, calendar-тай ажиллана.",
        "sectors": "Field service, жижиглэн худалдаа, логистик",
        "detail": "Mobile email, contacts, calendar ашиглах ажилтанд тохирно. Тухайн edition болон supported device-ийн эрхийг баталгаажуулна."
      },
      {
        "name": "Briefcase / Document collaboration",
        "desc": "Файл хадгалах, хуваалцах, document collaboration хийхэд ашиглана.",
        "sectors": "Боловсрол, мэргэжлийн үйлчилгээ",
        "detail": "Файл хуваалцах болон browser-based document editing боломж нь edition, version, integration-аас хамаарна. Office-ийн оронд санал болгохоос өмнө файлын format compatibility-г бодит жишээн дээр туршина."
      },
      {
        "name": "Chat / Video collaboration",
        "desc": "Real-time messaging болон video meeting integration-ийг дэмжинэ.",
        "sectors": "Олон байршлын баг, боловсрол, үйлчилгээ",
        "detail": "Chat, video болон connector-ийн inclusion-ийг тухайн хувилбараар шалгана. Эдгээрийг бүх mailbox plan-д багтсан гэж үзэхгүй."
      }
    ],
    "trigger": "Email platform renewal, hosting болон data control-ийн хэрэгцээ",
    "buyer": "IT manager, hosting provider",
    "question": "Email-ээ on-premises, private hosting эсвэл managed service хэлбэрээр авах уу?",
    "poc": "Mailbox migration, mobile sync, calendar sharing-ийг pilot хэрэглэгчээр шалгах",
    "watch": "Mobile, Docs, Chat зэрэг нь capability эсвэл add-on байж болно. Edition matrix-аар шалгана.",
    "sources": [
      "https://www.zimbra.com/product/edition-comparison/",
      "https://www.zimbra.com/wp-content/uploads/2025/08/Zimbra-Product-Datasheet.pdf"
    ]
  },
  {
    "vendorSlug": "adobe",
    "vendorName": "Adobe",
    "category": 2,
    "title": "Adobe: Creative Cloud",
    "intro": "Adobe Creative Cloud нь дизайн, зураг, видео болон хэвлэлийн контент боловсруулах application-уудыг нэгтгэдэг.",
    "lines": [
      {
        "name": "Photoshop / Illustrator",
        "desc": "Photoshop нь image editing, Illustrator нь vector design-д зориулагдсан.",
        "sectors": "Advertising, жижиглэн худалдаа marketing, хэвлэл",
        "detail": "Photoshop-ийг raster image, Illustrator-ийг scalable vector artwork хэрэгцээнд ялгана. Brand asset, packaging, campaign production-тэй багт тохирно."
      },
      {
        "name": "InDesign",
        "desc": "Хэвлэл болон digital publication-ийн layout бэлтгэнэ.",
        "sectors": "Хэвлэл, publishing, design agency",
        "detail": "Олон хуудаст brochure, report, magazine болон catalog үйлдвэрлэдэг багийн workflow-ийг судална. Collaboration болон font/file handoff-ийг нягтална."
      },
      {
        "name": "Premiere Pro / After Effects",
        "desc": "Видео эвлүүлэх, motion graphics болон visual effects боловсруулахад ашиглана.",
        "sectors": "Media, телевиз, content studio",
        "detail": "Premiere нь edit, After Effects нь motion/VFX production-д голлон хэрэглэгдэнэ. Workstation, storage, format болон collaboration шаардлагыг лицензтэй хамт тодруулна."
      },
      {
        "name": "Lightroom / Adobe Stock",
        "desc": "Lightroom нь photo workflow, Adobe Stock нь licensed creative assets-д зориулагдсан.",
        "sectors": "Photography, e-commerce, marketing",
        "detail": "Lightroom-ийг олон photo боловсруулах, Stock-ийг зураг/video asset авах хэрэгцээнд хэрэглэнэ. Stock asset license болон subscription scope-ийг тусад нь тайлбарлана."
      }
    ],
    "trigger": "Creative баг өргөжсөн эсвэл software renewal хийх хугацаа дөхсөн",
    "buyer": "Creative director, marketing manager",
    "question": "Ямар төрлийн content-ийг дотооддоо хийдэг, хэдэн creator ажилладаг вэ?",
    "poc": "Бодит campaign asset дээр production workflow харуулах",
    "watch": "Teams / Enterprise edition, named user болон AI/Stock entitlements-ийг offer бүрд шалгана.",
    "sources": [
      "https://www.adobe.com/products/catalog.html",
      "https://monttech.mn/en-mn/vendors/adobe"
    ]
  },
  {
    "vendorSlug": "adobe",
    "vendorName": "Adobe",
    "category": 2,
    "title": "Adobe: Acrobat, Express ба AI",
    "intro": "Adobe-ийн document болон AI шийдлүүд нь PDF боловсруулах, контент бүтээх, e-signature workflow удирдахад зориулагдсан.",
    "lines": [
      {
        "name": "Acrobat Pro",
        "desc": "PDF засварлах, хөрвүүлэх, OCR, compare, redact болон form tools ашиглана.",
        "sectors": "Хууль, санхүү, төр, procurement",
        "detail": "Хэрэглэгч зөвхөн PDF уншдаг уу эсвэл засварлаж, compare/redact хийдэг үү гэдгийг асууна. Sensitive document processing-ийн бодит scenario-аар demo хийнэ."
      },
      {
        "name": "Acrobat Sign",
        "desc": "Enterprise e-signature workflow болон business system integration-ийг дэмжинэ.",
        "sectors": "Банк, даатгал, HR, үйлчилгээ",
        "detail": "Signature request, approval, tracking болон business system integration хэрэгцээнд үнэлнэ. Монголын хэрэгцээнд шаардах signature төрөл, хүлээн зөвшөөрөлтийг захиалагчтай нягтална."
      },
      {
        "name": "Adobe Express / Firefly",
        "desc": "Template болон generative AI ашиглан контент бүтээнэ.",
        "sectors": "SMB, жижиглэн худалдаа, in-house marketing",
        "detail": "Express нь design specialist биш ажилтны хурдан content, Firefly нь image/video generation-д хэрэглэгдэнэ. Brand control, AI credits болон хэрэглээний эрхийг шалгана."
      },
      {
        "name": "Acrobat Studio / AI Assistant",
        "desc": "PDF дээр AI analysis хийж, collaboration болон content workflow-г дэмжинэ.",
        "sectors": "Мэргэжлийн үйлчилгээ, санхүү, management",
        "detail": "MONT-ийн Acrobat Studio offer нь Acrobat Pro, AI Assistant, Express Premium-ийг нэгтгэдэг. Баримтын summary, асуулт-хариулт болон share workflow-оор үнэ цэнийг харуулна."
      }
    ],
    "trigger": "PDF боловсруулах ажил давтагддаг, contract approval удаан",
    "buyer": "Finance, legal, HR, IT procurement",
    "question": "PDF-тэй холбоотой аль ажлыг өдөр бүр давтан хийдэг вэ?",
    "poc": "Нэг contract дээр compare, redaction, summary эсвэл signature process турших",
    "watch": "",
    "sources": [
      "https://monttech.mn/en-mn/vendors/adobe",
      "https://www.adobe.com/products/catalog.html"
    ]
  },
  {
    "vendorSlug": "autodesk",
    "vendorName": "Autodesk",
    "category": 2,
    "title": "Autodesk: Architecture ба Construction",
    "intro": "Autodesk нь зураг төсөл, BIM болон барилгын төслийн хамтын ажиллагаанд зориулсан software нийлүүлдэг.",
    "lines": [
      {
        "name": "AutoCAD / AutoCAD LT",
        "desc": "2D drafting, documentation хийнэ. AutoCAD нь 3D болон өргөн toolset-тэй.",
        "sectors": "Зураг төсөл, барилга, engineering service",
        "detail": "LT болон full AutoCAD-ийн functionality-г хэрэглэгчийн 3D, automation, specialized toolset хэрэгцээгээр ялгана. DWG interoperability болон existing workflow-г шалгана."
      },
      {
        "name": "Revit",
        "desc": "BIM ашиглан architecture, structure болон MEP design боловсруулна.",
        "sectors": "Architecture, барилгын зураг төсөл",
        "detail": "Олон discipline нэг model дээр ажиллах болон design coordination хэрэгцээнд тохирно. BIM skill, template, model standards болон training scope-ийг тооцно."
      },
      {
        "name": "Civil 3D",
        "desc": "Civil infrastructure, terrain, corridor design болон documentation хийнэ.",
        "sectors": "Авто зам, дэд бүтэц, survey",
        "detail": "Road, earthwork, drainage болон site design-ийн хэрэглээг тогтооно. Survey data, design standards болон quantity workflow-ийг pilot-д оруулна."
      },
      {
        "name": "Autodesk Construction Cloud",
        "desc": "Project document, design coordination болон construction workflow-г удирдана.",
        "sectors": "Барилгын contractor, developer",
        "detail": "Docs, BIM Collaborate, Build зэрэг бүтээгдэхүүний хэрэгцээг project role-оор тодорхойлно. Тус бүрийн inclusion болон шинэ нэршлийг current offer-оор нягтална."
      }
    ],
    "trigger": "Шинэ барилгын төсөл эхэлсэн эсвэл BIM шаардлага тавигдсан",
    "buyer": "Design manager, BIM manager, project director",
    "question": "Зураг төслийн аль шатанд rework болон coordination issue хамгийн их гардаг вэ?",
    "poc": "Нэг model, document revision эсвэл issue workflow дээр багуудыг холбох",
    "watch": "",
    "sources": [
      "https://www.autodesk.com/products",
      "https://www.autodesk.com/collections"
    ]
  },
  {
    "vendorSlug": "autodesk",
    "vendorName": "Autodesk",
    "category": 2,
    "title": "Autodesk: Manufacturing ба Media",
    "intro": "Autodesk-ийн энэ багц нь product design, manufacturing, 3D modeling болон animation-ийн хэрэгцээг хамардаг.",
    "lines": [
      {
        "name": "Inventor",
        "desc": "Mechanical 3D CAD, assembly болон engineering documentation боловсруулна.",
        "sectors": "Үйлдвэрлэл, тоног төхөөрөмж, engineering",
        "detail": "Machine, component болон assembly design-ийн хэмжээ, BOM болон drawing workflow-г асууна. Mechanical design-д зориулсан гол хэрэглээг онцолно."
      },
      {
        "name": "Autodesk Fusion",
        "desc": "CAD, CAM, CAE болон product development-ийг нэг орчинд нэгтгэнэ.",
        "sectors": "Жижиг үйлдвэрлэл, prototyping, CNC",
        "detail": "Design-аас manufacturing хүртэлх нэг workflow хэрэгцээнд тохирно. CAM capability болон extensions нь offer-аас хамаардаг тул machining scenario-г урьдчилан авна."
      },
      {
        "name": "Maya / 3ds Max / Arnold",
        "desc": "3D modeling, animation болон rendering-д ашиглана.",
        "sectors": "Animation, media, game, architectural visualization",
        "detail": "Maya-гийн animation workflow, 3ds Max-ийн modeling/visualization, Arnold rendering-ийн хэрэгцээг ялгана. Render capacity болон pipeline integration-ийг давхар үнэлнэ."
      },
      {
        "name": "Industry Collections",
        "desc": "AEC, Product Design & Manufacturing, Media & Entertainment багцуудыг санал болгоно.",
        "sectors": "AEC firm, үйлдвэрлэл, media studio",
        "detail": "Нэг хэрэглэгч олон application ашигладаг бол collection-ийг single-product хувилбартай харьцуулна. Bundle доторх current product list болон user assignment-ийг шалгана."
      }
    ],
    "trigger": "Design software нэгтгэх эсвэл шинэ production pipeline байгуулах",
    "buyer": "Engineering manager, design lead",
    "question": "Нэг designer ямар applications-ийг хамт ашиглаж байна вэ?",
    "poc": "Existing project-оор interoperability болон time-to-output харуулах",
    "watch": "",
    "sources": [
      "https://www.autodesk.com/products",
      "https://www.autodesk.com/collections"
    ]
  },
  {
    "vendorSlug": "chaos",
    "vendorName": "Chaos (V-Ray)",
    "category": 2,
    "title": "Chaos: V-Ray ба Visualization",
    "intro": "Chaos нь architecture, design болон VFX багийн rendering, real-time visualization, AI visualization ажлыг дэмждэг.",
    "lines": [
      {
        "name": "V-Ray",
        "desc": "Host application-тай уялдуулан photorealistic rendering хийнэ.",
        "sectors": "Architecture, product design, VFX",
        "detail": "3ds Max, SketchUp зэрэг тухайн host application-ийн compatible edition-ийг сонгоно. GPU/CPU, image quality болон rendering time-ийг demo-д хэмжинэ."
      },
      {
        "name": "Corona",
        "desc": "Архитектурын visualization-д зориулсан rendering шийдэл юм.",
        "sectors": "Architectural visualization, interior design",
        "detail": "Visualization studio-ийн production workflow-д тохирно. Existing scene, material library болон host compatibility-г туршина."
      },
      {
        "name": "Enscape",
        "desc": "Design application-тай холбогдон real-time visualization хийнэ.",
        "sectors": "Architecture, interior, real estate",
        "detail": "Design review болон client walkthrough-ийг шуурхай хийх хэрэгцээнд тохирно. Supported CAD/BIM host болон hardware requirement-ийг шалгана."
      },
      {
        "name": "Vantage / Veras",
        "desc": "Vantage нь real-time scene exploration, Veras нь AI visualization-д зориулагдсан.",
        "sectors": "Architecture, industrial/product design",
        "detail": "Vantage нь V-Ray/Corona scene-ийг interactive байдлаар үзүүлнэ. Veras нь design ideation-д AI ашиглана. AI output-ийг engineering accuracy-ийн баталгаа гэж тайлбарлахгүй."
      }
    ],
    "trigger": "Rendering удаан, захиалагчийн review cycle урт",
    "buyer": "Visualization lead, architect, studio owner",
    "question": "Final render хэрэгтэй юу, эсвэл design review хийх real-time walkthrough юу?",
    "poc": "Ижил scene дээр output quality болон turnaround time харьцуулах",
    "watch": "",
    "sources": [
      "https://www.chaos.com/all-products",
      "https://documentation.chaos.com/",
      "https://support.chaos.com/hc/en-us/articles/12796428292753-Enscape-V-Ray-or-Vantage"
    ]
  },
  {
    "vendorSlug": "lira",
    "vendorName": "LIRA",
    "category": 2,
    "title": "LIRA: Structural Analysis",
    "intro": "LIRA family нь structural analysis болон design-д зориулагдсан. Эх жагсаалтын “Lira”-гийн developer, SKU-г тодруулна.",
    "lines": [
      {
        "name": "LIRA-FEM / LIRA-SAPR",
        "desc": "Finite Element Analysis, static болон dynamic analysis хийнэ.",
        "sectors": "Барилга, structural engineering",
        "detail": "Энэ тайлбар нь LIRALAND-ийн LIRA-FEM, өмнөх LIRA-SAPR family-д тулгуурласан. “Lira” нэртэй өөр developer/edition байж болох тул MONT-оос developer-ийг тодруулна."
      },
      {
        "name": "LIRA-CAD / SAPFIR workflow",
        "desc": "Model preparation, BIM exchange болон reinforcement workflow-г дэмжинэ.",
        "sectors": "Зураг төсөл, BIM team",
        "detail": "Model үүсгэх, analysis system рүү дамжуулах болон үр дүнг drawing workflow-д ашиглах хэрэгцээнд тохирно. Product naming болон compatibility-г одоогийн release-ээр шалгана."
      },
      {
        "name": "Steel / RC design modules",
        "desc": "Steel болон reinforced concrete бүтээцийн member check, design хийнэ.",
        "sectors": "Барилга, industrial structures",
        "detail": "Эдгээр нь structural analysis family-ийн modules/capabilities. Design code, seismic requirement болон local acceptance-ийг инженер болон захиалагчтай баталгаажуулна."
      }
    ],
    "trigger": "Structural software renewal эсвэл шинэ design code-ийн шаардлага",
    "buyer": "Chief structural engineer, design institute",
    "question": "Ямар design code, material болон structural system ашигладаг вэ?",
    "poc": "Батлагдсан reference model дээр result consistency болон report format шалгах",
    "watch": "Тодруулах шаардлагатай: “Lira”-гийн developer, product family болон SKU-г MONT-оор баталгаажуулна.",
    "sources": [
      "https://www.liraland.com/lira/",
      "https://help.liraland.com/en-gb/video/sapfir-3d-lesson-5-export-to-lira-sapr.html"
    ]
  },
  {
    "vendorSlug": "atlassian",
    "vendorName": "Atlassian (Jira)",
    "category": 3,
    "title": "Atlassian: Jira ба Team Workflow",
    "intro": "Atlassian нь project management, knowledge sharing, IT service болон development workflow-г хооронд нь холбодог.",
    "lines": [
      {
        "name": "Jira",
        "desc": "Issue, task, project болон Agile planning-ийг удирдана.",
        "sectors": "Software, банкны digital team, харилцаа холбоо",
        "detail": "Backlog, sprint эсвэл business project workflow-д хэрэглэнэ. Team size, reporting болон workflow complexity-г үнэлнэ."
      },
      {
        "name": "Jira Service Management",
        "desc": "ITSM, service request, incident, change болон asset workflow-г нэгтгэнэ.",
        "sectors": "Enterprise IT, банк, MSP",
        "detail": "Service desk-ийг email inbox-оос structured workflow рүү шилжүүлэхэд тохирно. Agent count, SLA, Assets болон integration хэрэгцээг edition-тэй уялдуулна."
      },
      {
        "name": "Confluence",
        "desc": "Багийн knowledge, documentation болон хамтын ажиллагааг төвлөрүүлнэ.",
        "sectors": "Software, consulting, томоохон байгууллага",
        "detail": "Knowledge base, project documentation болон operating procedures-д тохирно. Owner, content lifecycle, access control-ийг тодорхойлно."
      },
      {
        "name": "Bitbucket",
        "desc": "Git repository, code review болон багийн development ажлыг дэмжинэ.",
        "sectors": "Software нийлүүлэгч, fintech, development team",
        "detail": "Pull request, repository control болон CI/CD workflow-д хэрэглэнэ. Existing Git platform, pipeline болон Cloud/Data Center төлөвлөгөөг асууна."
      }
    ],
    "trigger": "Project-ийн явц тодорхойгүй, service request email-д орхигддог",
    "buyer": "Engineering lead, PMO, IT service manager",
    "question": "Task, incident, documentation-аа одоо хаана удирдаж байна вэ?",
    "poc": "Нэг workflow-г request-ээс completion хүртэл Jira/Confluence-той холбох",
    "watch": "Cloud / Data Center lifecycle болон migration нөхцөлийг current Atlassian policy-оор шалгана.",
    "sources": [
      "https://www.atlassian.com/software"
    ]
  },
  {
    "vendorSlug": "atlassian",
    "vendorName": "Atlassian (Jira)",
    "category": 3,
    "title": "Atlassian: Product Discovery ба AI",
    "intro": "Atlassian-ийн нэмэлт шийдлүүд нь product planning, видео харилцаа, AI search болон identity control-ийг дэмждэг.",
    "lines": [
      {
        "name": "Jira Product Discovery",
        "desc": "Idea, feedback, prioritization болон product roadmap-ийг удирдана.",
        "sectors": "Software, fintech, product organization",
        "detail": "Product manager-ийн feedback болон roadmap decision-д хэрэглэнэ. Engineering delivery-тэй холбох шаардлагыг тодруулна."
      },
      {
        "name": "Loom",
        "desc": "Async video message, walkthrough болон knowledge sharing-д ашиглана.",
        "sectors": "Software, training, distributed service",
        "detail": "Тайлбар, handoff болон training-ийг давтан meeting-гүй хүргэх хэрэглээгээр үнэлнэ. Viewer access болон recording policy-г тогтооно."
      },
      {
        "name": "Rovo",
        "desc": "Enterprise search, chat болон agent боломжуудыг нэгтгэнэ.",
        "sectors": "Knowledge-intensive enterprise",
        "detail": "Atlassian болон холбогдсон source-оос мэдээлэл олох workflow-д тохирно. Connected data permissions, current plan inclusion болон AI governance-ийг нягтална."
      },
      {
        "name": "Atlassian Guard",
        "desc": "Cloud organization-ийн identity болон security control-ийг удирдана.",
        "sectors": "Банк, enterprise, regulated sector",
        "detail": "SSO, user lifecycle болон central controls шаардлагатай үед үнэлнэ. Edition, covered users болон organization scope-ийг quotation-д тусгана."
      }
    ],
    "trigger": "Мэдээлэл олон tool-д тархсан, Cloud governance шаардлагатай",
    "buyer": "Product manager, CIO, IT security",
    "question": "Хүмүүс мэдээлэл хайх болон access удирдахад хэр хугацаа зарцуулдаг вэ?",
    "poc": "Нэг knowledge source, user access болон search use case турших",
    "watch": "",
    "sources": [
      "https://www.atlassian.com/software",
      "https://support.atlassian.com/organization-administration/docs/manage-rovo-access/"
    ]
  },
  {
    "vendorSlug": "jetbrains",
    "vendorName": "JetBrains",
    "category": 3,
    "title": "JetBrains: Developer IDEs",
    "intro": "JetBrains нь programming language болон development workflow-д нийцсэн IDE, developer tools бүтээдэг.",
    "lines": [
      {
        "name": "IntelliJ IDEA",
        "desc": "Java болон Kotlin development-д зориулсан IDE юм.",
        "sectors": "Software нийлүүлэгч, fintech, enterprise IT",
        "detail": "Framework, code navigation, refactoring болон debugging хэрэгцээгээр үнэлнэ. Commercial feature set болон existing editor-оос шилжих workflow-г харуулна."
      },
      {
        "name": "PyCharm",
        "desc": "Python development, data болон web workflow-г дэмжинэ.",
        "sectors": "AI/data team, software, судалгаа",
        "detail": "Python project, notebook, framework болон deployment хэрэгцээгээр edition сонгоно. AI tool болон data source-уудын холболтыг шалгана."
      },
      {
        "name": "WebStorm / PhpStorm",
        "desc": "JavaScript/TypeScript болон PHP development-д зориулагдсан IDE-ууд юм.",
        "sectors": "Web agency, e-commerce, software",
        "detail": "WebStorm-ийг JS/TS, PhpStorm-ийг PHP stack-тэй багт чиглүүлнэ. Team-ийн language mix нь single IDE эсвэл All Products Pack сонголтыг тодорхойлно."
      },
      {
        "name": "Rider / ReSharper",
        "desc": "Rider нь .NET IDE; ReSharper нь Visual Studio-ийн бүтээмжийг нэмэгдүүлнэ.",
        "sectors": "Enterprise application, game, software",
        "detail": "Rider нь cross-platform .NET IDE, ReSharper нь Visual Studio extension. Existing IDE, code base болон debugging workflow-д тулгуурлан санал болгоно."
      }
    ],
    "trigger": "Шинэ developer авах эсвэл IDE renewal хийх хэрэгцээ",
    "buyer": "Engineering manager, development lead",
    "question": "Баг ямар language, framework, IDE ашиглаж байна вэ?",
    "poc": "Бодит repository дээр navigation, refactoring, debug scenario турших",
    "watch": "",
    "sources": [
      "https://www.jetbrains.com/products/",
      "https://www.jetbrains.com/idea/buy/"
    ]
  },
  {
    "vendorSlug": "jetbrains",
    "vendorName": "JetBrains",
    "category": 3,
    "title": "JetBrains: Team Tools ба Code Quality",
    "intro": "JetBrains-ийн багийн хэрэгслүүд нь build automation, issue tracking болон code quality-г сайжруулахад зориулагдсан.",
    "lines": [
      {
        "name": "GoLand / CLion / RustRover / DataGrip",
        "desc": "Go, C/C++, Rust development болон database-тэй ажиллах IDE-ууд юм.",
        "sectors": "Software, embedded/industrial, data team",
        "detail": "Language-specific хэрэгцээгээр IDE сонгоно. DataGrip нь developer/DBA-ийн database query workflow-д тохирно. Organization license болон хэрэглэгчийн бодит хэрэгцээгээр bundle үнэлнэ."
      },
      {
        "name": "TeamCity",
        "desc": "Continuous Integration болон build automation-ийг хэрэгжүүлнэ.",
        "sectors": "Software нийлүүлэгч, fintech, enterprise DevOps",
        "detail": "Build pipeline, test execution, artifact болон deployment integration-д хэрэглэнэ. Build agent, concurrency болон hosting model-ийг тодорхойлно."
      },
      {
        "name": "YouTrack",
        "desc": "Issue tracking, project management болон helpdesk-ийг нэгтгэнэ.",
        "sectors": "Software, IT service, product team",
        "detail": "Agile planning, issue workflow болон team reporting-ийг нэгтгэх хэрэглээнд тохирно. Existing tracker-оос migration болон integration-ийг шалгана."
      },
      {
        "name": "Qodana / JetBrains AI",
        "desc": "Static code quality analysis болон developer AI assistance санал болгоно.",
        "sectors": "Software, fintech, security-conscious teams",
        "detail": "Qodana-г CI quality gate, JetBrains AI-г coding assistant хэрэгцээнд ялгана. Code privacy, deployment options, AI entitlements болон policy-г нягтална."
      }
    ],
    "trigger": "Build удаан, code quality тогтворгүй",
    "buyer": "DevOps lead, engineering manager",
    "question": "Release-ийг ямар build эсвэл quality gate хамгийн их саатуулж байна вэ?",
    "poc": "Нэг repository дээр build, inspection болон issue traceability харуулах",
    "watch": "",
    "sources": [
      "https://www.jetbrains.com/products/",
      "https://www.jetbrains.com/help/qodana/qodana-ide-plugin.html"
    ]
  },
  {
    "vendorSlug": "testrail",
    "vendorName": "TestRail (Gurock)",
    "category": 3,
    "title": "TestRail: Test Management",
    "intro": "TestRail нь test case, test execution, үр дүн болон QA reporting-ийг нэг дор удирдах test management platform юм.",
    "lines": [
      {
        "name": "TestRail Essentials",
        "desc": "Жижиг QA багт Cloud test management ашиглах боломж олгоно.",
        "sectors": "Startup, жижиг software team",
        "detail": "Test cases, runs болон results-ийг spreadsheet-ээс нэг platform руу шилжүүлэх эхлэл. Current plan-ийн seat болон feature limits-ийг шалгана."
      },
      {
        "name": "TestRail Professional",
        "desc": "Test case, run, result, reporting болон integration-ийг удирдана.",
        "sectors": "Software нийлүүлэгч, fintech QA",
        "detail": "Manual болон automated test үр дүнг төвлөрүүлж release status-ийг харах хэрэглээнд тохирно. Test automation framework-ийг орлох гэж ойлгуулахгүй."
      },
      {
        "name": "TestRail Enterprise",
        "desc": "Governance, security болон enterprise control-ийн өргөн боломжтой.",
        "sectors": "Банк, харилцаа холбоо, том software organization",
        "detail": "SSO, audit болон team governance шаардлагыг plan matrix-тай тулгана. Regulated QA process-ийн traceability хэрэгцээг тодорхойлно."
      },
      {
        "name": "Cloud / Server deployment",
        "desc": "Hosted Cloud эсвэл өөрийн Server орчинд байрлуулах сонголттой.",
        "sectors": "Cloud-first software / data control шаардсан enterprise",
        "detail": "Deployment нь тусдаа product line гэхээсээ delivery сонголт. Server entitlement, minimum seats, hosting болон upgrade responsibility-г баталгаажуулна."
      }
    ],
    "trigger": "Test evidence олон spreadsheet-д тархсан",
    "buyer": "QA lead, release manager",
    "question": "Release хийхэд ямар test дутуу, ямар requirement coverage-гүй байгааг шууд харж чаддаг уу?",
    "poc": "Нэг release-ийн test plan, defect холбоос болон coverage report гаргах",
    "watch": "",
    "sources": [
      "https://www.testrail.com/pricing/",
      "https://support.testrail.com/hc/en-us/articles/16548874084628-TestRail-Server-vs-TestRail-Cloud"
    ]
  },
  {
    "vendorSlug": "derscanner",
    "vendorName": "DerScanner",
    "category": 3,
    "title": "DerScanner: Application Security Testing",
    "intro": "DerScanner нь application-ийн source code, dependency болон ажиллаж буй орчны security-г нэг platform-д шинжилдэг.",
    "lines": [
      {
        "name": "SAST / Binary Analysis",
        "desc": "Source code болон compiled application дахь vulnerability-г илрүүлнэ.",
        "sectors": "Software, банк, төрийн application",
        "detail": "Source code байхгүй vendor application болон legacy binary-г шалгах scenario боломжтой. Language, binary format, build access болон false-positive review-г pilot-д тусгана."
      },
      {
        "name": "DAST",
        "desc": "Ажиллаж буй web application-д security testing хийнэ.",
        "sectors": "E-commerce, банк, digital government",
        "detail": "Test environment, authentication, API scope болон allowed test window-г тогтооно. Production-д invasive testing хийхээс өмнө эзэмшигчийн scope approval шаардлагатай."
      },
      {
        "name": "SCA / SBOM",
        "desc": "Open-source dependency-ийн vulnerability болон component inventory-г шинжилнэ.",
        "sectors": "Software нийлүүлэгч, enterprise DevSecOps",
        "detail": "Dependency болон SBOM-ийг release process-тэй холбоно. Remediation owner, severity threshold болон component policy-г тогтооно."
      },
      {
        "name": "MAST",
        "desc": "Mobile application-д security analysis хийнэ.",
        "sectors": "Mobile banking, fintech, харилцаа холбоо",
        "detail": "Android/iOS package болон mobile release-ийн risk-ийг үнэлнэ. SAST, DAST, SCA-ийн үр дүнтэй уялдуулан triage хийх боломжийг харуулна."
      }
    ],
    "trigger": "Secure SDLC, application audit эсвэл third-party software review",
    "buyer": "AppSec lead, CISO, development manager",
    "question": "Source code, binary, running app-аас алийг шалгах эрх болон боломжтой вэ?",
    "poc": "Нэг application дээр scan, triage, developer remediation cycle харуулах",
    "watch": "",
    "sources": [
      "https://derscanner.com/",
      "https://derscanner.com/pricing",
      "https://derscanner.com/product/binary-analysis"
    ]
  },
  {
    "vendorSlug": "microsoft",
    "vendorName": "Microsoft",
    "category": 4,
    "title": "Microsoft Security",
    "intro": "Microsoft-ийн security шийдлүүд нь identity, endpoint, data protection болон SOC-ийн хэрэгцээг хамардаг.",
    "lines": [
      {
        "name": "Microsoft Defender",
        "desc": "Endpoint, email, identity болон Cloud threat protection-ийг хамарна.",
        "sectors": "Enterprise, банк, M365 хэрэглэгч",
        "detail": "Defender for Business, Endpoint, Office 365, Identity, Cloud болон Defender XDR нь өөр scope-той. Customer-ийн current plan болон security gap-ийг эхэлж тогтооно."
      },
      {
        "name": "Microsoft Entra / Intune",
        "desc": "Identity access control болон endpoint/device management-ийг хэрэгжүүлнэ.",
        "sectors": "Бүх салбар, distributed workforce",
        "detail": "Entra ID нь identity/Conditional Access, Intune нь device/application management. Identity болон managed device policy-г нэг customer scenario-д холбож харуулна."
      },
      {
        "name": "Microsoft Purview",
        "desc": "Data classification, DLP, information protection болон compliance-ийг дэмжинэ.",
        "sectors": "Банк, төр, хууль, enterprise",
        "detail": "Sensitive data, sharing, retention болон investigation хэрэгцээг mapping хийнэ. Workload, user болон edition entitlement-ийг feature бүрээр шалгана."
      },
      {
        "name": "Microsoft Sentinel",
        "desc": "SIEM, security analytics болон incident investigation-ийг нэгтгэнэ.",
        "sectors": "SOC, MSSP, харилцаа холбоо, санхүү",
        "detail": "Log sources, daily ingestion, retention болон automation requirements-ийг урьдчилан авна. Consumption болон SOC operation service-ийг license quote-оос тусад нь тооцно."
      }
    ],
    "trigger": "Microsoft 365 security-г өргөжүүлэх, SOC-ийг нэгтгэх хэрэгцээ",
    "buyer": "CISO, IT manager, SOC lead",
    "question": "Одоо байгаа Microsoft license-аас ямар capability ашиглаагүй үлдсэн бэ?",
    "poc": "Identity, endpoint эсвэл data incident-ийн нэг scenario дээр control ба response харуулах",
    "watch": "",
    "sources": [
      "https://learn.microsoft.com/en-us/security/zero-trust/security-platform",
      "https://www.microsoft.com/en-us/security/pricing-overview",
      "https://www.microsoft.com/licensing/guidance/Security-Suites"
    ]
  },
  {
    "vendorSlug": "kaspersky",
    "vendorName": "Kaspersky",
    "category": 4,
    "title": "Kaspersky Next: Endpoint-оос XDR хүртэл",
    "intro": "Kaspersky нь endpoint protection, enterprise threat detection болон industrial security шийдлүүд нийлүүлдэг.",
    "lines": [
      {
        "name": "Next EDR Foundations",
        "desc": "Endpoint protection, ransomware defense болон суурь visibility олгоно.",
        "sectors": "SMB, жижиглэн худалдаа, үйлчилгээ",
        "detail": "Centralized policy, endpoint coverage болон existing antivirus renewal-аас эхэлнэ. Supported OS дээрх capability нь ижил биш байж болох тул server/mobile scope-ийг шалгана."
      },
      {
        "name": "Next EDR Optimum",
        "desc": "Endpoint protection дээр investigation болон EDR response нэмэгдэнэ.",
        "sectors": "Дунд түвшний бизнес, банкны бус санхүү",
        "detail": "Олон тусдаа alert-ийг судлах IT багт тохирно. Incident context, root-cause analysis болон endpoint response-ийг demo-д харуулна."
      },
      {
        "name": "Next EDR Expert / XDR Expert",
        "desc": "Advanced investigation, threat hunting болон олон эх үүсвэрийн correlation хийнэ.",
        "sectors": "Банк, харилцаа холбоо, enterprise SOC",
        "detail": "EDR Expert нь endpoint investigation, XDR Expert нь өргөн telemetry болон security operation-д тохирно. SOC-ийн хүн, process болон integration readiness-ийг үнэлнэ."
      },
      {
        "name": "Next XDR / MXDR Optimum",
        "desc": "Detection-ийн хамрах хүрээг өргөжүүлэх эсвэл managed response авахад зориулагдсан.",
        "sectors": "Enterprise, security team хязгаарлагдмал байгууллага",
        "detail": "XDR болон managed service-ийн delivery, included products, response responsibility-г exact offer дээр нягтална. Монголд худалдаалах боломжийг MONT-оор баталгаажуулна."
      }
    ],
    "trigger": "Antivirus renewal эсвэл incident investigation-ийн хэрэгцээ",
    "buyer": "IT manager, CISO, SOC lead",
    "question": "Endpoint alert гарсны дараа хэн investigation болон response хийдэг вэ?",
    "poc": "Зөвшөөрсөн test scenario дээр detection, isolation болон investigation workflow харуулах",
    "watch": "Next, Symphony, KESB нь өөр packaging. Feature болон Mongolia availability-г SKU тус бүрээр баталгаажуулна.",
    "sources": [
      "https://www.kaspersky.com/next",
      "https://monttech.mn/en-mn/vendors/kaspersky"
    ]
  },
  {
    "vendorSlug": "kaspersky",
    "vendorName": "Kaspersky",
    "category": 4,
    "title": "Kaspersky Symphony",
    "intro": "Kaspersky Symphony нь security багийн чадавх, үйл ажиллагааны загварт нийцүүлэн сонгох regional portfolio юм.",
    "lines": [
      {
        "name": "Symphony Security",
        "desc": "Endpoint security болон хамгаалалтын төвлөрсөн удирдлага олгоно.",
        "sectors": "SMB, жижиглэн худалдаа, мэргэжлийн үйлчилгээ",
        "detail": "Суурь endpoint protection болон security administration хэрэгцээтэй байгууллагад үнэлнэ. Included control modules-ийг current comparison matrix-аар шалгана."
      },
      {
        "name": "Symphony MDR",
        "desc": "Vendor-ийн monitoring, threat hunting болон response expertise-ийг ашиглана.",
        "sectors": "Дунд түвшний байгууллага, эмнэлэг, үйлчилгээ",
        "detail": "Дотоод SOC хязгаарлагдмал үед managed service-ийн scope-ийг судална. Provider alert гаргах уу, containment хийх үү гэдгийг contract/service description-оор тодруулна."
      },
      {
        "name": "Symphony EDR",
        "desc": "Endpoint event-ийг шинжилж, investigation болон response хийнэ.",
        "sectors": "Банк, харилцаа холбоо, томоохон байгууллага",
        "detail": "Incident analysis хийх багтай байгууллагын endpoint visibility хэрэгцээнд тохирно. Data retention, response action болон deployment-ийг нягтална."
      },
      {
        "name": "Symphony XDR / XDR Core",
        "desc": "Endpoint, network, email болон бусад telemetry-г нэг platform-д холбоно.",
        "sectors": "Enterprise SOC, critical infrastructure",
        "detail": "XDR Core болон нэмэлт module-ийн заагийг тодруулна. SIEM, network analysis, sandbox зэрэг capability inclusion-ийг offer бүрээр шалгана."
      }
    ],
    "trigger": "SOC хөгжүүлэх эсвэл managed service авах хэрэгцээ",
    "buyer": "CISO, SOC manager, IT director",
    "question": "Detection ба response-ийг дотооддоо хариуцах уу, vendor service ашиглах уу?",
    "poc": "Нэг incident дээр telemetry correlation болон ownership workflow турших",
    "watch": "Symphony tier-ийг Next tier-тэй нэг-нэгээр нь автоматаар дүйцүүлэхгүй.",
    "sources": [
      "https://www.kaspersky.ru/enterprise-security/symphony",
      "https://b2b-compare.kaspersky.ru/symphony"
    ]
  },
  {
    "vendorSlug": "kaspersky",
    "vendorName": "Kaspersky",
    "category": 4,
    "title": "Kaspersky KESB ба Industrial Security",
    "intro": "KESB хэрэглэгчийн renewal болон industrial environment-ийн хамгаалалтыг тус тусын шаардлагад нийцүүлэн үнэлнэ.",
    "lines": [
      {
        "name": "KESB Select",
        "desc": "Endpoint protection болон security control-уудыг санал болгоно.",
        "sectors": "SMB, боловсрол, жижиглэн худалдаа",
        "detail": "Existing KESB estate-ийн user/device count, OS болон renewal date-г авна. Control болон server functionality-г product matrix-аар нягтална."
      },
      {
        "name": "KESB Advanced",
        "desc": "Select дээр systems management, patch болон encryption нэмэгдэнэ.",
        "sectors": "Дунд түвшний байгууллага, санхүү, төр",
        "detail": "Patch management болон encryption нь license-ээс гадна OS, infrastructure болон deployment-ээс хамаарна. Хэрэглэгчийн шаардсан үйлдэл бүрийг PoC-д шалгана."
      },
      {
        "name": "Total Security for Business",
        "desc": "Advanced дээр mail server болон internet gateway protection нэмэгдэнэ.",
        "sectors": "Enterprise, төр, санхүү",
        "detail": "Mail/web gateway болон on-premises infrastructure-тэй хэрэглэгчид тохирно. Total нэр нь бүх төрлийн DLP, SOC эсвэл XDR эрхийг агуулсан гэсэн утгагүй."
      },
      {
        "name": "Kaspersky Industrial CyberSecurity",
        "desc": "Industrial endpoint болон network-ийн visibility, security-г дэмжинэ.",
        "sectors": "Уул уурхай, эрчим хүч, үйлдвэрлэл",
        "detail": "IT болон OT scope-ийг салгаж discovery хийнэ. Production asset дээр installation, scan болон response action-ийг OT owner-тай тохирно."
      }
    ],
    "trigger": "KESB renewal, patch-ийн зөрүү эсвэл industrial site-ийн хамгаалалт",
    "buyer": "IT manager, OT engineer, CISO",
    "question": "Endpoint, server, mail gateway, OT asset-ийн аль хэсэг нь scope-д орж байна вэ?",
    "poc": "Өөр OS болон workload төрлөөс representative sample сонгож шалгах",
    "watch": "EDR эрхийг KESB/Total нэрээр таамаглахгүй. Edition, add-on болон regional availability-г шалгана.",
    "sources": [
      "https://me-en.kaspersky.com/small-to-medium-business-security/total",
      "https://support.kaspersky.com/KSC/FAQ/en-US/Kaspersky%20Security%20Center%20FAQ-English.pdf",
      "https://www.kaspersky.com/enterprise-security/products"
    ]
  },
  {
    "vendorSlug": "crowdstrike",
    "vendorName": "CrowdStrike",
    "category": 4,
    "title": "CrowdStrike: Falcon Platform",
    "intro": "CrowdStrike Falcon нь Cloud-оор хүргэдэг endpoint security, threat detection болон response platform юм.",
    "lines": [
      {
        "name": "Falcon Prevent",
        "desc": "Next-generation antivirus болон endpoint prevention хэрэгжүүлнэ.",
        "sectors": "Enterprise, санхүү, мэргэжлийн үйлчилгээ",
        "detail": "Malware болон ransomware prevention хэрэгцээтэй endpoint estate дээр үнэлнэ. OS болон server coverage-г exact policy/offer-оор шалгана."
      },
      {
        "name": "Falcon Insight XDR",
        "desc": "Endpoint telemetry, investigation болон XDR context-ийг нэгтгэнэ.",
        "sectors": "Банк, харилцаа холбоо, enterprise SOC",
        "detail": "Security analyst-ийн investigation болон threat hunting workflow-д тохирно. Data retention, integrations болон response action-ийг quotation-д тодорхойлно."
      },
      {
        "name": "Falcon Complete",
        "desc": "Managed Detection and Response үйлчилгээ санал болгоно.",
        "sectors": "SOC resource хязгаарлагдмал enterprise",
        "detail": "Тогтмол monitoring, investigation болон managed response-ийн scope-ийг судална. Covered products болон service responsibility-г гэрээгээр баталгаажуулна."
      },
      {
        "name": "Cloud / Identity / Next-Gen SIEM",
        "desc": "Cloud workload, identity threat болон log analytics-ийн хамгаалалтыг өргөжүүлнэ.",
        "sectors": "SaaS, fintech, харилцаа холбоо, томоохон байгууллага",
        "detail": "Falcon Cloud Security, Identity Security болон Next-Gen SIEM нь тус бүр өөр scope, license metric-тэй. Existing endpoint deal-аас нэмэлт шаардлагыг илрүүлнэ."
      }
    ],
    "trigger": "EDR солих эсвэл SOC шинэчлэх хэрэгцээ",
    "buyer": "CISO, SOC lead, IT security",
    "question": "Endpoint-оос гадна Cloud эсвэл identity risk-ийг хаанаас харж байна вэ?",
    "poc": "Нэг endpoint incident-ийг identity/cloud context-тай холбох",
    "watch": "",
    "sources": [
      "https://www.crowdstrike.com/en-us/pricing/",
      "https://www.crowdstrike.com/en-us/platform/endpoint-security/falcon-insight-xdr/",
      "https://www.crowdstrike.com/en-us/legal/crowdstrike-licensing/"
    ]
  },
  {
    "vendorSlug": "trendai",
    "vendorName": "Trend Micro / TrendAI",
    "category": 4,
    "title": "TrendAI: Vision One Platform",
    "intro": "TrendAI (Trend Micro) нь endpoint, Cloud, email, network security болон cyber risk-ийг Vision One platform-д нэгтгэдэг.",
    "lines": [
      {
        "name": "Vision One / Security Operations",
        "desc": "XDR investigation, threat correlation болон response хийнэ.",
        "sectors": "Банк, харилцаа холбоо, enterprise SOC",
        "detail": "Endpoint, email, server болон network signal-ийг нэг incident context-д холбох хэрэгцээнд тохирно. Existing product integration болон required credits/entitlements-ийг нягтална."
      },
      {
        "name": "Endpoint / Workload Security",
        "desc": "Endpoint, server болон workload protection хэрэгжүүлнэ.",
        "sectors": "Enterprise, эмнэлэг, үйлдвэрлэл",
        "detail": "Apex One, Deep Security, Cloud One зэрэг existing product base-тай харьцуулж current Vision One offer-ийг тодорхойлно. Migration болон compatibility-г шалгана."
      },
      {
        "name": "Cloud Security",
        "desc": "Cloud posture, workload, container болон code risk-ийг харах боломж олгоно.",
        "sectors": "SaaS, fintech, харилцаа холбоо",
        "detail": "Cloud account, workload болон container footprint-ийг inventory хийнэ. Developer болон security багийн remediation ownership-ийг тогтооно."
      },
      {
        "name": "Email and Collaboration Security",
        "desc": "Cloud email gateway болон API ашиглан collaboration орчныг хамгаална.",
        "sectors": "Бүх салбар, ялангуяа санхүү ба үйлчилгээ",
        "detail": "Microsoft 365/Google Workspace болон mail routing architecture-г судална. API protection ба MX/gateway deployment-ийн ялгааг тайлбарлана."
      }
    ],
    "trigger": "Security tool олон боловч incident-ийн нэгдсэн харагдацгүй",
    "buyer": "CISO, SOC lead, Cloud security lead",
    "question": "Одоогийн endpoint, email, Cloud alert-ууд хоорондоо холбогдож байна уу?",
    "poc": "Нэг phishing-to-endpoint scenario-г correlated incident байдлаар харуулах",
    "watch": "",
    "sources": [
      "https://www.trendmicro.com/en/business/products.html",
      "https://docs.trendmicro.com/documentation/trend-vision-one/",
      "https://success.trendmicro.com/en-US/solution/KA-0010862"
    ]
  },
  {
    "vendorSlug": "trendai",
    "vendorName": "Trend Micro / TrendAI",
    "category": 4,
    "title": "TrendAI: Network ба Managed Security",
    "intro": "TrendAI-ийн module-ийг одоогийн infrastructure болон security багийн ажиллах чадавхад нийцүүлэн сонгоно.",
    "lines": [
      {
        "name": "Cyber Risk Exposure Management",
        "desc": "Asset болон exposure risk-ийг үнэлж, ач холбогдлоор нь эрэмбэлнэ.",
        "sectors": "Enterprise, харилцаа холбоо, санхүү",
        "detail": "Security team-д бүх alert-ийг ижил priority-тай үзүүлэхээс илүү asset criticality болон exposure context хэрэгтэй эсэхийг асууна."
      },
      {
        "name": "TippingPoint / NDR",
        "desc": "Network IPS болон network detection/response хэрэгжүүлнэ.",
        "sectors": "Data center, харилцаа холбоо, critical infrastructure",
        "detail": "TippingPoint-ийн inline prevention болон NDR-ийн traffic visibility хэрэглээг ялгана. Throughput, network placement, encryption болон HA-г sizing-д оруулна."
      },
      {
        "name": "Worry-Free Services",
        "desc": "Жижиг бизнесийн endpoint security-г managed console-оор удирдана.",
        "sectors": "SMB, салбартай үйлчилгээ, MSP",
        "detail": "Олон жижиг customer удирдах reseller/MSP-д тохирох offer-ийг шалгана. Endpoint scope болон XDR option inclusion-ийг тодруулна."
      },
      {
        "name": "Managed XDR / MDR",
        "desc": "Vendor-ийн мэргэжилтнүүдээр detection болон response үйлчилгээ үзүүлнэ.",
        "sectors": "IT баг жижиг enterprise, үйлчилгээ",
        "detail": "Monitoring, escalation, response approval болон customer responsibility-г service description-оор нягтална. Service onboarding-ийг лицензийн activation-аас тусад нь төлөвлөнө."
      }
    ],
    "trigger": "Network visibility дутуу, SOC-ийн нөөц хүрэлцэхгүй",
    "buyer": "Network manager, CISO, MSP owner",
    "question": "24/7 alert хүлээн авах болон response хийх баг бий юу?",
    "poc": "Escalation, response approval, reporting process-ийг tabletop scenario-оор шалгах",
    "watch": "",
    "sources": [
      "https://www.trendmicro.com/en/business/products.html",
      "https://success.trendmicro.com/en-US/solution/KA-0019617"
    ]
  },
  {
    "vendorSlug": "tenable",
    "vendorName": "Tenable",
    "category": 4,
    "title": "Tenable: Exposure Management",
    "intro": "Tenable нь vulnerability болон attack surface-ийн эрсдэлийг илрүүлж, эрэмбэлэх шийдлүүд нийлүүлдэг.",
    "lines": [
      {
        "name": "Nessus Professional / Expert",
        "desc": "Vulnerability assessment, configuration assessment болон targeted scanning хийнэ.",
        "sectors": "Security consultant, MSP, enterprise IT",
        "detail": "Нэг удаагийн assessment болон consultant workflow-д үнэлнэ. Assessment tool-ийг enterprise vulnerability program-ийн бүх удирдлагатай адилтгахгүй."
      },
      {
        "name": "Tenable VM / Security Center",
        "desc": "Vulnerability management-ийг Cloud эсвэл on-premises орчинд хэрэгжүүлнэ.",
        "sectors": "Банк, төр, enterprise",
        "detail": "Asset inventory, continuous assessment, prioritization болон reporting хэрэгцээнд тохирно. Management location болон asset metric нь бүтээгдэхүүн сонголтыг шийднэ."
      },
      {
        "name": "Tenable One",
        "desc": "Олон domain-ийн exposure болон эрсдэлийг нэг дор харуулж, эрэмбэлнэ.",
        "sectors": "Томоохон байгууллага, харилцаа холбоо, санхүү",
        "detail": "IT, Cloud, identity, web болон OT зэрэг scope-ийг нэг business risk view-д холбох хэрэглээнд үнэлнэ. Included modules нь offer-оос хамаарна."
      },
      {
        "name": "OT / Cloud / Identity Exposure",
        "desc": "OT asset, Cloud environment болон identity risk-ийг үнэлнэ.",
        "sectors": "Уул уурхай, эрчим хүч / SaaS / банк",
        "detail": "OT-ийг industrial environment, Cloud Exposure-ийг public cloud, Identity Exposure-ийг AD/identity risk хэрэгцээнд чиглүүлнэ. Тус бүрийн deployment болон data collection аргыг шалгана."
      }
    ],
    "trigger": "Засварлаагүй vulnerability хуримтлагдсан, audit finding гарсан",
    "buyer": "CISO, vulnerability manager, OT security",
    "question": "Scan хийсний дараа юуг түрүүлж засахаа ямар үндэслэлээр шийддэг вэ?",
    "poc": "Нэг business-critical asset group дээр prioritized remediation report гаргах",
    "watch": "",
    "sources": [
      "https://www.tenable.com/products",
      "https://www.tenable.com/products/vulnerability-management",
      "https://www.tenable.com/products/security-center"
    ]
  },
  {
    "vendorSlug": "qualys",
    "vendorName": "Qualys",
    "category": 4,
    "title": "Qualys: TruRisk Platform",
    "intro": "Qualys нь asset visibility, vulnerability management, compliance болон remediation-ийг Cloud platform-д нэгтгэдэг.",
    "lines": [
      {
        "name": "VMDR",
        "desc": "Asset discovery, vulnerability detection, prioritization болон response хийнэ.",
        "sectors": "Банк, enterprise, MSP",
        "detail": "Endpoint/server asset-ийн coverage болон remediation workflow-д төвлөрнө. Cloud Agent болон scanner placement-ийн хэрэгцээг тодорхойлно."
      },
      {
        "name": "Patch Management",
        "desc": "Илэрсэн vulnerability-г patch deployment-тэй холбож удирдана.",
        "sectors": "Олон endpoint-тэй жижиглэн худалдаа, enterprise",
        "detail": "Scan-to-remediation хугацааг богиносгох хэрэглээнд тохирно. Supported OS/application, maintenance window, reboot болон rollback process-ийг шалгана."
      },
      {
        "name": "Policy Audit / Web App Scanning",
        "desc": "Configuration compliance болон web application assessment хийнэ.",
        "sectors": "Төр, санхүү, e-commerce",
        "detail": "Policy Audit нь configuration baseline, WAS нь web application vulnerability-д төвлөрнө. Audit requirement болон authenticated scan scope-ийг тогтооно."
      },
      {
        "name": "TotalCloud / TruRisk Management",
        "desc": "Cloud security posture болон enterprise risk-ийг нэгтгэн үнэлнэ.",
        "sectors": "SaaS, fintech, харилцаа холбоо",
        "detail": "TotalCloud-ийг Cloud account/workload эрсдэлд, ETM-ийг risk aggregation болон business context-д үнэлнэ. Connector болон module entitlement-ийг баталгаажуулна."
      }
    ],
    "trigger": "Vulnerability илэрдэг ч patch суулгах ажиллагаа удаан",
    "buyer": "IT security, endpoint operations",
    "question": "Олдсон vulnerability-г хэд хоногт засаж, засагдсаныг хэрхэн баталдаг вэ?",
    "poc": "Нэг asset group дээр detect, prioritize, patch, verify cycle харуулах",
    "watch": "",
    "sources": [
      "https://www.qualys.com/cloud-platform/",
      "https://www.qualys.com/apps/vmdr-patch",
      "https://www.qualys.com/solutions/compliance"
    ]
  },
  {
    "vendorSlug": "hclsoftware",
    "vendorName": "HCLSoftware",
    "category": 4,
    "title": "HCLSoftware: BigFix ба AppScan",
    "intro": "HCL BigFix болон AppScan нь endpoint management, patch compliance болон application security-г дэмждэг.",
    "lines": [
      {
        "name": "HCL BigFix",
        "desc": "Endpoint inventory, patch, compliance болон lifecycle-ийг удирдана.",
        "sectors": "Төр, банк, харилцаа холбоо, олон байршилтай байгууллага",
        "detail": "Олон OS, remote endpoint болон patch backlog-той environment-д үнэлнэ. BigFix-ийн edition/module, content coverage, management architecture-г тодруулна."
      },
      {
        "name": "HCL AppScan",
        "desc": "SAST, DAST болон application security testing шийдлүүдийг хамарна.",
        "sectors": "Банк, software, e-commerce",
        "detail": "Source, Standard, Enterprise болон Cloud offer-ийн ялгааг application scope-оор шийднэ. CI/CD integration, authentication болон remediation workflow-г PoC-д оруулна."
      }
    ],
    "trigger": "Patch compliance сул эсвэл secure SDLC шаардлагатай",
    "buyer": "Endpoint operations, CISO, AppSec",
    "question": "Endpoint risk уу, application code/runtime risk уу гэдгээ ялгасан уу?",
    "poc": "BigFix дээр patch cycle, AppScan дээр application scan-to-fix cycle сонгох",
    "watch": "",
    "sources": [
      "https://www.hcl-software.com/products",
      "https://www.hcl-software.com/about/faqs"
    ]
  },
  {
    "vendorSlug": "positive-technologies",
    "vendorName": "Positive Technologies",
    "category": 4,
    "title": "Positive Technologies: Detection ба Exposure",
    "intro": "Positive Technologies нь vulnerability management, халдлага илрүүлэх болон application security шийдлүүдээр мэргэшсэн.",
    "lines": [
      {
        "name": "MaxPatrol SIEM",
        "desc": "Security event цуглуулж, correlation болон incident detection хийнэ.",
        "sectors": "Банк, харилцаа холбоо, төрийн SOC",
        "detail": "Log source, EPS/data volume, retention болон SOC use cases-ийг тодорхойлно. SIEM product license дээр analyst operation service автоматаар дагалдахгүй."
      },
      {
        "name": "MaxPatrol VM",
        "desc": "Asset visibility болон vulnerability management-ийг хэрэгжүүлнэ.",
        "sectors": "Enterprise, санхүү, critical infrastructure",
        "detail": "Asset discovery, scan coverage, risk prioritization болон remediation workflow шаардлагатай хэрэглэгчид тохирно."
      },
      {
        "name": "PT Network Attack Discovery",
        "desc": "Network Traffic Analysis ашиглан халдлагыг илрүүлнэ.",
        "sectors": "Харилцаа холбоо, банк, data center",
        "detail": "Traffic mirror/TAP, encrypted traffic visibility болон network segment coverage-г урьдчилан судална."
      },
      {
        "name": "PT Application Firewall / AppInspector",
        "desc": "Web application protection болон application code analysis хийнэ.",
        "sectors": "E-commerce, fintech, digital government",
        "detail": "Application Firewall-ийг runtime traffic protection, AppInspector-ийг code analysis хэрэгцээнд ялгана. Web application list, API, code language болон deployment option-ийг шалгана."
      }
    ],
    "trigger": "SOC байгуулах эсвэл web application security сайжруулах хэрэгцээ",
    "buyer": "CISO, SOC lead, AppSec lead",
    "question": "Ямар critical system дээр халдлага гарвал бизнесийн хамгийн их нөлөөтэй вэ?",
    "poc": "Critical system-ийн нэг attack path болон response workflow-г харуулах",
    "watch": "Exact product edition, support болон Монголд нийлүүлэх нөхцөлийг MONT-оор шалгана.",
    "sources": [
      "https://global.ptsecurity.com/en/products/"
    ]
  },
  {
    "vendorSlug": "ideco",
    "vendorName": "Ideco",
    "category": 4,
    "title": "Ideco: Network Security",
    "intro": "Ideco нь network perimeter, салбар хоорондын холболт болон secure remote access-д зориулсан шийдлүүдтэй.",
    "lines": [
      {
        "name": "Ideco NGFW Novum",
        "desc": "L7 firewall, traffic filtering, IPS болон VPN хэрэгжүүлнэ.",
        "sectors": "Дунд түвшний байгууллага, жижиглэн худалдаа, боловсрол",
        "detail": "Internet perimeter, branch болон segmentation хэрэгцээнд үнэлнэ. Threat inspection-тэй throughput, concurrent sessions болон high availability-г sizing-д оруулна."
      },
      {
        "name": "Ideco Center",
        "desc": "Олон gateway-г нэг цэгээс төвлөрүүлэн удирдана.",
        "sectors": "Олон салбартай жижиглэн худалдаа, логистик, enterprise",
        "detail": "Policy distribution, monitoring болон multi-site administration хэрэгцээнд тохирно. Managed gateway count болон compatible versions-ийг шалгана."
      },
      {
        "name": "VPN / ZTNA",
        "desc": "Remote user-ийн resource access-ийг хянаж, удирдана.",
        "sectors": "Үйлчилгээ, enterprise, remote workforce",
        "detail": "Remote access scenario-г user, application, authentication болон network path-аар тодорхойлно. Capability inclusion нь edition-аас хамаарна."
      },
      {
        "name": "SD-WAN",
        "desc": "Салбаруудын connectivity болон traffic path-ийг удирдана.",
        "sectors": "Сүлжээ дэлгүүр, логистик, олон байршилтай байгууллага",
        "detail": "WAN link төрөл, failover болон application priority-ийг үнэлнэ. Router connectivity болон NGFW security-ийн үүргийг ялгана."
      }
    ],
    "trigger": "Firewall renewal эсвэл branch network өргөжүүлэх хэрэгцээ",
    "buyer": "Network manager, IT manager",
    "question": "Threat inspection асаалттай үед хэдэн Mbps/Gbps traffic хамгаалах вэ?",
    "poc": "Branch failover, VPN болон policy enforcement-ийг pilot дээр шалгах",
    "watch": "VPN, ZTNA, SD-WAN-ийг тусдаа license гэж таамаглахгүй. Current bundle-ийг нягтална.",
    "sources": [
      "https://monttech.mn/en-mn/vendors",
      "https://ideco.ru/ngfw-novum",
      "https://ideco.ru/ngfw-novum/compare-versions"
    ]
  },
  {
    "vendorSlug": "yazamtech",
    "vendorName": "YazamTech",
    "category": 4,
    "title": "YazamTech: Content Disarm and Reconstruction",
    "intro": "YazamTech нь CDR технологиор файл болон email-д агуулагдах аюултай content-ийг цэвэрлэх шийдлүүд нийлүүлдэг.",
    "lines": [
      {
        "name": "Yazam Email",
        "desc": "Email body болон attachment-д active sanitization хийнэ.",
        "sectors": "Банк, төр, даатгал",
        "detail": "Гадаад илгээгчээс олон document авдаг workflow-д тохирно. Mail flow, supported file types, original file retention болон exception process-ийг тодруулна."
      },
      {
        "name": "Processes / Directories",
        "desc": "Endpoint application болон network folder руу ирэх файлыг цэвэрлэнэ.",
        "sectors": "Shared service, document-heavy enterprise",
        "detail": "Processes нь application-аар хадгалсан file, Directories нь network folder workflow-д чиглэнэ. File pickup, quarantine болон user experience-г жишиг баримт дээр шалгана."
      },
      {
        "name": "Media / API",
        "desc": "Removable media болон application upload-д CDR хэрэгжүүлнэ.",
        "sectors": "Уул уурхай, үйлдвэрлэл / fintech, software",
        "detail": "Media нь USB/removable source, API нь customer application upload хамгаалахад тохирно. File fidelity, throughput болон unsupported format handling-ийг хэмжинэ."
      },
      {
        "name": "MFT / Diode / Bridge",
        "desc": "Secure file transfer болон тусгаарласан network хоорондын data flow-г дэмжинэ.",
        "sectors": "Эрчим хүч, төр, critical infrastructure",
        "detail": "MFT нь managed transfer-д sanitization нэмнэ. Diode нь нэг чиглэлийн hardware transfer, Bridge нь file/email routing workflow. Architecture болон directionality-г project бүрээр тодорхойлно."
      }
    ],
    "trigger": "Email attachment болон гаднаас ирэх файлын эрсдэл",
    "buyer": "CISO, email administrator, OT security",
    "question": "Аль entry point-оор гаднын файл дотоод системд орж байна вэ?",
    "poc": "Бодит file set дээр sanitation, usability болон exception handling шалгах",
    "watch": "CDR нь content-ийн идэвхтэй хэсгийг өөрчилж болно. Business document fidelity-г PoC-д шалгана.",
    "sources": [
      "https://www.yazamtech.com/solutions"
    ]
  },
  {
    "vendorSlug": "forcepoint",
    "vendorName": "Forcepoint",
    "category": 5,
    "title": "Forcepoint: Data Security",
    "intro": "Forcepoint нь sensitive data-г илрүүлэх, ангилах, хамгаалах болон ашиглалтыг нь хянах шийдлүүдтэй.",
    "lines": [
      {
        "name": "Forcepoint DLP",
        "desc": "Endpoint, network, email, web/Cloud data movement-д policy хэрэгжүүлнэ.",
        "sectors": "Банк, төр, эрүүл мэнд, үйлдвэрлэл",
        "detail": "Sensitive data болон business channel-уудыг map хийнэ. Endpoint, network болон Cloud deployment-ийн coverage нь architecture болон licensing-ээс хамаарна."
      },
      {
        "name": "DSPM",
        "desc": "Data discovery, classification, access risk болон posture analysis хийнэ.",
        "sectors": "Enterprise, банк, Cloud-heavy organization",
        "detail": "Өгөгдөл хаана байна, хэнд хэт их access байна гэдгийг тодруулах use case. Data stores, connector, scan volume болон remediation scope-ийг асууна."
      },
      {
        "name": "Data Classification",
        "desc": "Sensitive document-ийг автоматаар эсвэл хэрэглэгчийн оролцоотой ангилна.",
        "sectors": "Хууль, санхүү, engineering",
        "detail": "Labeling policy болон business taxonomy-тай байгууллагад тохирно. Classification болон DLP enforcement хоёрын үүргийг ялгана."
      },
      {
        "name": "Data Detection and Response",
        "desc": "Data activity болон эрсдэлийг илрүүлж, response workflow-г дэмжинэ.",
        "sectors": "Enterprise, санхүү, SaaS хэрэглэгч",
        "detail": "Data movement context болон suspicious usage-ийг investigation-д ашиглах хэрэгцээнд үнэлнэ. Included source, action болон service delivery-г баталгаажуулна."
      }
    ],
    "trigger": "Cloud data-ийн харагдац дутуу, DLP нэвтрүүлэх шаардлагатай",
    "buyer": "CISO, data governance, compliance",
    "question": "Хамгийн үнэ цэнтэй data хаана хадгалагдаж, хэн ашиглаж байгааг мэдэж байна уу?",
    "poc": "Нэг repository-ийн discovery-оос нэг DLP policy enforcement хүртэл турших",
    "watch": "",
    "sources": [
      "https://www.forcepoint.com/product/dlp-data-loss-prevention",
      "https://www.forcepoint.com/product/data-security-posture-management-dspm",
      "https://www.forcepoint.com/use-case/prevent-data-loss"
    ]
  },
  {
    "vendorSlug": "forcepoint",
    "vendorName": "Forcepoint",
    "category": 5,
    "title": "Forcepoint: Data Security Cloud / SSE",
    "intro": "Forcepoint-ийн Cloud болон SSE шийдлүүд нь Cloud application, remote user-ийн хандалтад data policy хэрэгжүүлдэг.",
    "lines": [
      {
        "name": "Secure Web Gateway",
        "desc": "Web access control болон internet threat protection хэрэгжүүлнэ.",
        "sectors": "Жижиглэн худалдаа, боловсрол, олон байршилтай байгууллага",
        "detail": "Remote болон office user-ийн web traffic path-ийг хамгаалах хэрэгцээнд тохирно. Proxy architecture, TLS inspection болон exception policy-г нягтална."
      },
      {
        "name": "CASB",
        "desc": "SaaS application-ийн хэрэглээ болон Cloud data-г хянана.",
        "sectors": "Банк, enterprise, SaaS-heavy team",
        "detail": "Sanctioned болон unsanctioned SaaS, data sharing болон DLP policy-г судална. API ба inline coverage-г ялгаж шаардлагад map хийнэ."
      },
      {
        "name": "ZTNA",
        "desc": "Private application-д identity-based access олгоно.",
        "sectors": "Remote workforce, enterprise, үйлчилгээ",
        "detail": "VPN replacement эсвэл application-level access project дээр үнэлнэ. Application protocol, user identity, device posture болон connector placement-ийг тодруулна."
      },
      {
        "name": "Remote Browser Isolation",
        "desc": "Web content-ийг тусгаарласан browser environment-д ажиллуулна.",
        "sectors": "Банк, contact center, high-risk users",
        "detail": "High-risk browsing болон unmanaged device scenario-д тохирно. Download/upload болон user experience шаардлагыг туршина."
      }
    ],
    "trigger": "Remote access болон SaaS governance шинэчлэх хэрэгцээ",
    "buyer": "Network security, CISO, Cloud owner",
    "question": "Web, SaaS, private app access аль хэсэгт control дутуу байна вэ?",
    "poc": "Remote хэрэглэгчийн нэг data-sharing journey дээр access ба DLP policy шалгах",
    "watch": "SWG, CASB, ZTNA, RBI нь SSE capabilities. Bundle ба тусдаа add-on-ийг quote дээр тодруулна.",
    "sources": [
      "https://support.forcepoint.com/",
      "https://www.forcepoint.com/newsroom/2023/forcepoint-delivers-data-security-everywhere-extending-dlp-policies-endpoints-cloud"
    ]
  },
  {
    "vendorSlug": "netwrix",
    "vendorName": "Netwrix",
    "category": 5,
    "title": "Netwrix: Data Security ба Audit",
    "intro": "Netwrix нь data security, audit болон identity security-г нэг portfolio-д багтаадаг.",
    "lines": [
      {
        "name": "Netwrix Auditor",
        "desc": "Change, access болон configuration-ийн audit report гаргана.",
        "sectors": "Банк, төр, enterprise",
        "detail": "Хэн, хэзээ, юу өөрчилснийг audit хийх хэрэгцээнд тохирно. AD, file server, M365 зэрэг required source-ийг exact product scope-той тулгана."
      },
      {
        "name": "Data Classification",
        "desc": "Sensitive data-г илрүүлж, ангилна.",
        "sectors": "Санхүү, legal, эрүүл мэнд",
        "detail": "Data repository доторх sensitive information-ийг олох, policy болон access review-д ашиглах хэрэглээнд тохирно."
      },
      {
        "name": "Endpoint Protector",
        "desc": "Endpoint DLP, device болон content-aware control хэрэгжүүлнэ.",
        "sectors": "Үйлдвэрлэл, санхүү, олон байршлын баг",
        "detail": "USB болон endpoint data movement control-д үнэлнэ. Windows/macOS/Linux дээрх feature parity болон supported channel-уудыг туршина."
      },
      {
        "name": "Access Analyzer",
        "desc": "Data access, permissions болон exposure-г шинжилнэ.",
        "sectors": "Enterprise, төр, мэргэжлийн үйлчилгээ",
        "detail": "Хэт өргөн permission болон excessive access-ийг илрүүлж remediation хийхэд тохирно. Data owner review болон least privilege workflow-г тогтооно."
      }
    ],
    "trigger": "Audit evidence дутуу, data access-ийн эрх хэт өргөн",
    "buyer": "IT security, audit, data governance",
    "question": "Sensitive folder-д хэн access-тэйг баталгаатай тайлагнаж чадах уу?",
    "poc": "Нэг repository дээр access review болон change audit report гаргах",
    "watch": "",
    "sources": [
      "https://netwrix.com/en/products/",
      "https://netwrix.com/en/products/auditor/",
      "https://docs.netwrix.com/"
    ]
  },
  {
    "vendorSlug": "infowatch",
    "vendorName": "InfoWatch",
    "category": 5,
    "title": "InfoWatch: DLP ба Insider Risk",
    "intro": "InfoWatch нь data leakage-ээс сэргийлэх, ажилтны үйлдлийн нөхцөл байдлыг ойлгох, incident investigation хийхэд төвлөрдөг.",
    "lines": [
      {
        "name": "Traffic Monitor / DLP",
        "desc": "Sensitive content таньж, data flow-г хянан policy хэрэгжүүлнэ.",
        "sectors": "Банк, төр, үйлдвэрлэл",
        "detail": "Customer records, financial data болон intellectual property-ийн leakage scenario-аар эхэлнэ. Email, web, removable media зэрэг channel-ийн actual coverage-г PoC-д шалгана."
      },
      {
        "name": "Employee Monitoring capabilities",
        "desc": "Online/offline user activity-г investigation-ийн нөхцөл байдалтай холбоно.",
        "sectors": "Contact center, enterprise, shared service",
        "detail": "Employee activity-г data incident-ийн context болгон ашиглах хэрэгцээнд үнэлнэ. Хэрэглэгчийн байгууллагын monitoring policy, authorized access болон evidence retention-ийг тодруулна."
      },
      {
        "name": "Insider Threat / Investigation",
        "desc": "Behavior analytics, communication graph болон incident evidence-ийг ашиглана.",
        "sectors": "Банк, critical industry, томоохон байгууллага",
        "detail": "Event-ээс хэрэглэгч, data movement болон холбоотой үйл явдлыг мөрдөх чадварыг demo хийнэ. Investigation ownership болон case workflow-г тогтооно."
      },
      {
        "name": "Document / Image / GenAI controls",
        "desc": "Document, sensitive image болон GenAI service-тэй холбоотой data risk-ийг хянана.",
        "sectors": "Санхүү, зураг төсөл, төр",
        "detail": "Эдгээр нь platform capabilities бөгөөд тусдаа бүтээгдэхүүн гэж үзэхгүй. AI prompt/file upload, scan болон custom application-ийн coverage-г бодит workflow дээр батална."
      }
    ],
    "trigger": "Sensitive data алдагдсан эсвэл insider incident гарсан",
    "buyer": "CISO, information security, data owner",
    "question": "Ямар өгөгдөл ямар сувгаар гарвал хамгийн их хохиролтой вэ?",
    "poc": "Нэг sensitive data type, хоёр channel, нэг investigation scenario турших",
    "watch": "Platform capability ба license module-ийн нэршлийг current MONT/vendor specification-оор баталгаажуулна.",
    "sources": [
      "https://infowatch.com/"
    ]
  },
  {
    "vendorSlug": "zecurion",
    "vendorName": "Zecurion",
    "category": 5,
    "title": "Zecurion: DLP, DCAP ба SWG",
    "intro": "Zecurion нь data leakage, data access болон web usage-тай холбоотой дотоод эрсдэлийг хянах шийдлүүдтэй.",
    "lines": [
      {
        "name": "Zecurion DLP",
        "desc": "Traffic, device болон sensitive data leakage-ийг хянана.",
        "sectors": "Банк, төр, үйлдвэрлэл",
        "detail": "Email/web/USB зэрэг channel-уудын actual application coverage-г шалгана. Legitimate transfer болон prohibited transfer-ийн ялгааг policy-д тусгана."
      },
      {
        "name": "DCAP",
        "desc": "Data-Centric Audit and Protection ашиглан data access, storage risk-ийг хянана.",
        "sectors": "Enterprise, төр, санхүү",
        "detail": "File repository, permissions болон sensitive data access-ийг audit хийх хэрэгцээнд тохирно. DLP-тэй хамт storage болон movement risk-ийг холбож болно."
      },
      {
        "name": "Secure Web Gateway",
        "desc": "Web access policy хэрэгжүүлж, traffic analysis хийнэ.",
        "sectors": "Боловсрол, жижиглэн худалдаа, enterprise",
        "detail": "Web usage control болон internet threat protection хэрэгцээгээр үнэлнэ. Gateway topology, category policy болон user attribution-ийг асууна."
      },
      {
        "name": "Staff Control / UBA",
        "desc": "Employee activity болон behavior analytics-ийг шинжилнэ.",
        "sectors": "Contact center, shared service, enterprise",
        "detail": "User activity-г incident investigation-д context болгох хэрэгцээг үнэлнэ. Monitoring policy, authorized reviewers болон retention-ийг customer-тай тодруулна."
      }
    ],
    "trigger": "Data leakage эсвэл хяналтгүй file access илэрсэн",
    "buyer": "Information security, data owner",
    "question": "Data хадгалж буй permission болон гадагшлах channel-ийн аль нь илүү эрсдэлтэй вэ?",
    "poc": "Нэг sensitive folder болон хоёр egress channel дээр policy турших",
    "watch": "",
    "sources": [
      "https://zecurion.com/products/",
      "https://zecurion.com/news/zecurion-unveils-next-generation-dlp-version-13-with-enhanced-features-for-advanced-data-security/",
      "https://zecurion.com/products/secure-web-gateway/"
    ]
  },
  {
    "vendorSlug": "netwrix",
    "vendorName": "Netwrix",
    "category": 6,
    "title": "Netwrix: Identity ба Privilege",
    "intro": "Netwrix-ийн identity шийдлүүд нь access governance, privileged access болон identity recovery-г хамардаг.",
    "lines": [
      {
        "name": "Privilege Secure",
        "desc": "Just-in-time privileged access болон session control хэрэгжүүлнэ.",
        "sectors": "Банк, enterprise, MSP",
        "detail": "Standing privilege багасгах болон privileged access audit хэрэгцээнд тохирно. Account discovery, approval, session болон access duration-ийг demo-д харуулна."
      },
      {
        "name": "Identity Manager",
        "desc": "Identity lifecycle болон access governance-ийг удирдана.",
        "sectors": "Enterprise, төр, боловсрол",
        "detail": "Joiner-mover-leaver болон role/access request process-ийг төвлөрүүлэх хэрэглээнд үнэлнэ. HR source, directory, target application connectors-ийг тогтооно."
      },
      {
        "name": "Identity Recovery",
        "desc": "Identity infrastructure-ийн backup болон recovery-г хэрэгжүүлнэ.",
        "sectors": "Банк, enterprise, critical services",
        "detail": "AD/identity failure эсвэл attack-ийн дараах recovery хэрэгцээгээр үнэлнэ. Backup scope, restore granularity болон recovery test-ийг тохирно."
      },
      {
        "name": "1Secure / PingCastle",
        "desc": "SaaS security visibility болон AD security assessment санал болгоно.",
        "sectors": "MSP / enterprise AD хэрэглэгч",
        "detail": "1Secure-ийг cloud-based visibility, PingCastle-ийг AD assessment хэрэгцээнд ялгана. Product module, edition болон customer scope-ийг баталгаажуулна."
      }
    ],
    "trigger": "Хэт өргөн account эрх, AD risk эсвэл audit finding",
    "buyer": "IAM lead, CISO, AD administrator",
    "question": "Ажилтан үүргээ солих эсвэл гарахад бүх access нь хэзээ цуцлагддаг вэ?",
    "poc": "Нэг lifecycle/access scenario эсвэл AD recovery rehearsal хийх",
    "watch": "",
    "sources": [
      "https://netwrix.com/en/products/",
      "https://docs.netwrix.com/"
    ]
  },
  {
    "vendorSlug": "segura",
    "vendorName": "Segura (senhasegura)",
    "category": 6,
    "title": "Segura: Privileged Access Management",
    "intro": "Segura (өмнө нь senhasegura) нь privileged access, credential болон machine identity security-д төвлөрдөг.",
    "lines": [
      {
        "name": "PAM Core",
        "desc": "Privileged credential vault, access control болон session management-ийг нэгтгэнэ.",
        "sectors": "Банк, харилцаа холбоо, enterprise",
        "detail": "Shared admin password, privileged session audit болон credential rotation хэрэгцээнд тохирно. Managed accounts, systems, sessions болон HA шаардлагыг тогтооно."
      },
      {
        "name": "Domum Remote Access",
        "desc": "Ажилтан болон third-party-д privileged remote access олгоно.",
        "sectors": "Үйлдвэрлэл, MSP, vendor support",
        "detail": "Гаднын support engineer-ийн access-ийг хязгаарлах, approval болон session visibility шаардлагатай орчинд үнэлнэ."
      },
      {
        "name": "DevOps Secrets Manager",
        "desc": "Application, automation болон machine credential-уудыг удирдана.",
        "sectors": "Software, fintech, Cloud team",
        "detail": "Pipeline, script болон service account-д хадгалсан secret-ийг inventory хийнэ. API integration болон rotation strategy-г developer багтай хамт төлөвлөнө."
      },
      {
        "name": "Certificate Manager",
        "desc": "Digital certificate-ийн lifecycle болон renewal automation-ийг удирдана.",
        "sectors": "Банк, харилцаа холбоо, e-commerce",
        "detail": "Certificate expiration-аас service тасалдах risk-тэй байгууллагад тохирно. Certificate store, owner, issuer болон renewal process-ийг тодорхойлно."
      }
    ],
    "trigger": "Shared admin account эсвэл third-party access audit-ийн шаардлага",
    "buyer": "CISO, infrastructure manager",
    "question": "Admin password болон vendor session-ийг одоо хэн хянадаг вэ?",
    "poc": "Нэг admin account onboarding, rotation, approved remote session харуулах",
    "watch": "",
    "sources": [
      "https://segura.security/products/",
      "https://segura.security/new-brand/"
    ]
  },
  {
    "vendorSlug": "admin-by-request",
    "vendorName": "Admin By Request",
    "category": 6,
    "title": "Admin By Request: Endpoint Privilege",
    "intro": "Admin By Request нь local admin rights болон remote access-ийг policy-д үндэслэн удирддаг.",
    "lines": [
      {
        "name": "Endpoint Privilege Management",
        "desc": "Local admin эрхийг хасаж, шаардлагатай app-д elevation олгоно.",
        "sectors": "Бүх салбар, developer болон office estate",
        "detail": "End-user productivity-г хадгалан least privilege хэрэгжүүлэх scenario-д тохирно. Windows/macOS/Linux support болон per-app approval process-ийг шалгана."
      },
      {
        "name": "Secure Remote Access",
        "desc": "Remote support болон хяналттай remote session хэрэгжүүлнэ.",
        "sectors": "MSP, олон байршилтай байгууллага, service desk",
        "detail": "Attended/unattended support, vendor access болон session audit хэрэгцээг тодруулна. Target OS, server/client scope болон MFA integration-ийг шалгана."
      },
      {
        "name": "Web Access Management",
        "desc": "Web access policy болон browser-тэй холбоотой control хэрэгжүүлнэ.",
        "sectors": "Enterprise, regulated office environments",
        "detail": "Энэ нь Admin By Request-ийн тусдаа product view. Supported OS/agent болон available controls-ийг current documentation-аар баталгаажуулна."
      }
    ],
    "trigger": "Local admin эрх хэт өргөн, support-ийн шийдвэрлэлт удаан",
    "buyer": "Endpoint manager, service desk, CISO",
    "question": "Local admin эрхгүй үед ажилтанд яг ямар application ажиллахгүй байна вэ?",
    "poc": "10 хэрэглэгчийн required apps дээр elevation, approval болон audit trail турших",
    "watch": "EPM нь credential vault төвтэй PAM-аас өөр хэрэглээтэй. Project scope-ийг ялгана.",
    "sources": [
      "https://www.adminbyrequest.com/en/endpoint-privilege-management",
      "https://www.adminbyrequest.com/en/secure-remote-access",
      "https://docs.adminbyrequest.com/editions-features.htm"
    ]
  },
  {
    "vendorSlug": "axidian",
    "vendorName": "Axidian",
    "category": 6,
    "title": "Axidian: Identity Security",
    "intro": "Axidian нь privileged access, authentication, identity threat detection болон certificate management шийдлүүд нийлүүлдэг.",
    "lines": [
      {
        "name": "Axidian Privilege",
        "desc": "Privileged access, password protection болон session audit хэрэгжүүлнэ.",
        "sectors": "Банк, төр, харилцаа холбоо",
        "detail": "Admin болон third-party access-ийг хянах шаардлагатай байгууллагад тохирно. Credentials, target systems болон session recording requirement-ийг авна."
      },
      {
        "name": "Axidian Shield",
        "desc": "Identity Threat Detection and Response хэрэгжүүлнэ.",
        "sectors": "Банк, enterprise, critical infrastructure",
        "detail": "Identity attack, lateral movement болон AD-related risk-ийн detection хэрэгцээнд тохирно. Existing identity system болон response workflow-г үнэлнэ."
      },
      {
        "name": "Axidian Access",
        "desc": "SSO, strong authentication болон MFA хэрэгжүүлнэ.",
        "sectors": "Төр, санхүү, эрүүл мэнд",
        "detail": "Smart card, biometric эсвэл centralized authentication хэрэгцээгээр үнэлнэ. Application compatibility болон user journey-г pilot-д шалгана."
      },
      {
        "name": "Axidian CertiFlow",
        "desc": "PKI, digital certificate болон smart card-ийн lifecycle-ийг удирдана.",
        "sectors": "Банк, төр, томоохон байгууллага",
        "detail": "Certificate issuance, renewal, revocation болон smart card process-ийг төвлөрүүлэхэд тохирно. Existing CA болон integration requirements-ийг тодруулна."
      }
    ],
    "trigger": "Privileged access, MFA эсвэл certificate lifecycle төсөл",
    "buyer": "CISO, IAM manager, infrastructure lead",
    "question": "Admin access, user authentication, identity threat-ийн аль асуудал нь гол вэ?",
    "poc": "Нэг identity journey дээр access, authentication эсвэл certificate renewal харуулах",
    "watch": "",
    "sources": [
      "https://monttech.mn/en-mn/vendors",
      "https://axidian.com/products-and-solutions"
    ]
  },
  {
    "vendorSlug": "veeam",
    "vendorName": "Veeam",
    "category": 7,
    "title": "Veeam: Data Platform",
    "intro": "Veeam нь backup, recovery болон data resilience-д зориулсан шийдлүүдээр мэргэшсэн.",
    "lines": [
      {
        "name": "Backup & Replication",
        "desc": "Virtual, physical болон Cloud workload-ийн backup, restore хийнэ.",
        "sectors": "Банк, enterprise, үйлдвэрлэл, эрүүл мэнд",
        "detail": "VM, server, application болон unstructured data-ийн scope-ийг inventory хийнэ. Restore test, application consistency болон immutable copy-г project-д тусгана."
      },
      {
        "name": "Veeam ONE",
        "desc": "Backup болон virtual infrastructure-ийн monitoring, reporting хийнэ.",
        "sectors": "Enterprise IT, MSP, data center",
        "detail": "Capacity, backup health болон operational reporting хэрэгцээнд тохирно. ONE нь Data Platform edition-оос хамааран included эсвэл тусдаа сонголт байж болно."
      },
      {
        "name": "Recovery Orchestrator",
        "desc": "Disaster Recovery plan, test болон recovery workflow-г автоматжуулна.",
        "sectors": "Банк, critical services, enterprise",
        "detail": "Олон workload-ийн recovery dependency болон DR rehearsal-ийг удирдах хэрэгцээнд үнэлнэ. Application owner-ийн RTO/RPO-г input болгон авна."
      },
      {
        "name": "Veeam Data Cloud Vault",
        "desc": "Managed immutable Cloud storage-д backup хадгална.",
        "sectors": "Enterprise, MSP, off-site backup хэрэгтэй SMB",
        "detail": "Off-site copy болон backup storage operations-ийг хялбарчлах хэрэглээнд тохирно. Compatible Veeam product, region, storage болон egress нөхцөлийг current offer-оор шалгана."
      }
    ],
    "trigger": "Backup renewal, ransomware recovery эсвэл DR test-ийн хэрэгцээ",
    "buyer": "Infrastructure manager, IT director",
    "question": "Backup амжилттай болсон эсэхээс гадна хамгийн сүүлд хэзээ restore хийсэн бэ?",
    "poc": "Нэг critical workload-ийн restore time, recoverable point болон clean recovery шалгах",
    "watch": "",
    "sources": [
      "https://www.veeam.com/products/veeam-data-platform/enterprise-packaging-pricing-options.html",
      "https://www.veeam.com/products/downloads.html",
      "https://helpcenter.veeam.com/docs/vdc/provider/vault.html"
    ]
  },
  {
    "vendorSlug": "veeam",
    "vendorName": "Veeam",
    "category": 7,
    "title": "Veeam: SaaS ба Kubernetes Protection",
    "intro": "Veeam-ийн SaaS болон Kubernetes шийдлүүд нь application data-г backup хийх, сэргээх хэрэгцээг хангадаг.",
    "lines": [
      {
        "name": "Backup for Microsoft 365",
        "desc": "Exchange Online, SharePoint, OneDrive болон Teams data-г сэргээнэ.",
        "sectors": "M365 ашигладаг бүх салбар",
        "detail": "Retention, accidental deletion болон account compromise scenario-г асууна. Protected objects, storage болон self-hosted management architecture-г нягтална."
      },
      {
        "name": "Veeam Data Cloud",
        "desc": "Managed backup үйлчилгээгээр data protection хэрэгжүүлнэ.",
        "sectors": "SMB, enterprise, MSP",
        "detail": "Microsoft 365 болон бусад supported SaaS/Cloud workload-ийн managed offer-ийг шалгана. Self-hosted backup software-оос service responsibility болон cost model-оор ялгана."
      },
      {
        "name": "Backup for Salesforce",
        "desc": "Salesforce data болон metadata-г хамгаална.",
        "sectors": "CRM ашигладаг санхүү, жижиглэн худалдаа, үйлчилгээ",
        "detail": "Record corruption, deletion болон configuration recovery scenario-д тохирно. Organization count, objects, APIs болон recovery granularity-г тодорхойлно."
      },
      {
        "name": "Veeam Kasten",
        "desc": "Kubernetes application-ийн backup, restore болон mobility-г дэмжинэ.",
        "sectors": "SaaS, fintech, харилцаа холбоо",
        "detail": "Namespace, persistent volume, cluster болон application-aware recovery хэрэгцээгээр үнэлнэ. Backup policy-г DevOps workflow болон application dependencies-тэй холбоно."
      }
    ],
    "trigger": "Microsoft 365, CRM эсвэл production Kubernetes нэвтрүүлсэн",
    "buyer": "Cloud owner, application owner, DevOps",
    "question": "Хэрэглэгчийн data эсвэл app configuration устсан үед хэрхэн сэргээх вэ?",
    "poc": "Нэг SaaS workload эсвэл Kubernetes application дээр backup, restore болон сэргээсэн өгөгдлийн бүрэн бүтэн байдлыг шалгах",
    "watch": "Microsoft 365, Salesforce, Kasten нь Data Platform-ийн бүх edition-д автоматаар багтахгүй.",
    "sources": [
      "https://www.veeam.com/products/saas/backup-microsoft-office-365.html",
      "https://www.veeam.com/data-resilience.html",
      "https://www.veeam.com/products/veeam-data-platform/enterprise-packaging-pricing-options.html"
    ]
  },
  {
    "vendorSlug": "microsoft",
    "vendorName": "Microsoft",
    "category": 7,
    "title": "Microsoft: Infrastructure ба Cloud",
    "intro": "Microsoft-ийн infrastructure шийдлүүд нь on-premises server-ээс public Cloud хүртэлх хэрэгцээг хамардаг.",
    "lines": [
      {
        "name": "Windows Server",
        "desc": "Server OS, Active Directory, file services болон virtualization-ийг дэмжинэ.",
        "sectors": "Бүх салбар, enterprise IT",
        "detail": "Standard/Datacenter, physical core count, virtualization rights болон CAL requirement-ийг workload-оор нягтална. Activation болон license entitlement-ийг тусад нь авч үзнэ."
      },
      {
        "name": "SQL Server",
        "desc": "Relational database, analytics болон application data platform санал болгоно.",
        "sectors": "Санхүү, жижиглэн худалдаа, ERP, enterprise applications",
        "detail": "Edition, core эсвэл Server+CAL, HA/DR болон virtualization rights-ийг бодит architecture-д тулгуурлан шалгана. Database sizing болон software license scope хоёр тусдаа ажил."
      },
      {
        "name": "Microsoft Azure",
        "desc": "Compute, storage, database, network болон AI services санал болгоно.",
        "sectors": "SaaS, fintech, enterprise, digital services",
        "detail": "VM, storage, managed database болон networking-ийг business workload-той холбож тооцно. Region, consumption, backup, connectivity болон operational ownership шаардлагатай."
      },
      {
        "name": "Windows / Surface for Business",
        "desc": "Business endpoint OS болон ажлын төхөөрөмжүүдийг хамарна.",
        "sectors": "Мэргэжлийн үйлчилгээ, mobile workforce",
        "detail": "Windows edition болон deployment rights-ийг device source-оор шалгана. Surface-ийн тухайн model, regional stock, warranty болон channel availability-г MONT-оор баталгаажуулна."
      }
    ],
    "trigger": "Server шинэчлэх, virtualization эсвэл Cloud migration төсөл",
    "buyer": "Infrastructure lead, CIO, procurement",
    "question": "Ямар workload-ийг хаана ажиллуулах, хэдэн core/device/user лицензжүүлэх вэ?",
    "poc": "Нэг workload-ийн architecture, migration path болон operating cost scenario гаргах",
    "watch": "Surface болон бусад hardware-ийн availability-г энэ deck баталгаажуулахгүй. Exact SKU quotation шаардлагатай.",
    "sources": [
      "https://www.microsoft.com/en-us/windows-server",
      "https://www.microsoft.com/en-us/sql-server",
      "https://azure.microsoft.com/en-us/products/",
      "https://www.microsoft.com/en-us/store/b/surfaceforbusiness",
      "https://support.microsoft.com/en-us/surface/drivers-firmware/which-edition-of-windows-comes-with-your-surface-device"
    ]
  },
  {
    "vendorSlug": "acronis",
    "vendorName": "Acronis",
    "category": 7,
    "title": "Acronis: Cyber Protection",
    "intro": "Acronis нь backup, cybersecurity болон IT management-ийг нэг platform-д хослуулдаг.",
    "lines": [
      {
        "name": "Acronis Cyber Protect",
        "desc": "Business workload-ийн backup, recovery болон endpoint protection хийнэ.",
        "sectors": "SMB, дунд түвшний байгууллага, remote branch",
        "detail": "Нэг баг backup болон security-г хамт удирдах хэрэгцээнд тохирно. Local/hybrid deployment, workload support болон security feature inclusion-ийг edition-оор шалгана."
      },
      {
        "name": "Cyber Protect Cloud / Cyber Platform",
        "desc": "MSP-д зориулсан multi-tenant cyber protection platform юм.",
        "sectors": "MSP, IT outsourcing, жижиг customer estate",
        "detail": "Олон customer-д backup/security service хүргэх reseller-д тохирно. Per-workload, storage, module болон service delivery model-ийг current partner offer-оор нягтална."
      },
      {
        "name": "Backup / Disaster Recovery services",
        "desc": "Off-site backup, workload recovery болон failover хэрэгжүүлнэ.",
        "sectors": "Үйлчилгээ, жижиглэн худалдаа, мэргэжлийн үйлчилгээ",
        "detail": "Backup болон DR хоёрын зорилгыг RPO/RTO-оор ялгана. Cloud region, network, workload dependency болон test failover-ийн зардлыг хамтад нь үнэлнэ."
      },
      {
        "name": "EDR / MDR / Email Security options",
        "desc": "Platform дээр detection, response болон email protection нэмнэ.",
        "sectors": "MSP, жижиг IT багтай бизнес",
        "detail": "Module-уудын inclusion болон response delivery-г баталгаажуулна. Backup + security bundle-ийг customer-ийн бодит operation чадварт тааруулна."
      }
    ],
    "trigger": "MSP service эхлүүлэх, backup болон security-г нэгтгэх хэрэгцээ",
    "buyer": "MSP owner, IT manager",
    "question": "Backup, security, patch-ийг нэг баг хэдэн customer дээр удирддаг вэ?",
    "poc": "Нэг tenant дээр policy deployment, alert болон restore workflow турших",
    "watch": "",
    "sources": [
      "https://www.acronis.com/en/products/cyber-protect/",
      "https://www.acronis.com/en/products/cloud/cyber-protect/",
      "https://www.acronis.com/en/products/"
    ]
  },
  {
    "vendorSlug": "acronis",
    "vendorName": "Acronis",
    "category": 7,
    "title": "Acronis: DLP сонголтууд",
    "intro": "Acronis-ийн DLP шийдлүүд нь sensitive data-гийн урсгалыг хянаж, алдагдлаас сэргийлэхэд зориулагдсан.",
    "lines": [
      {
        "name": "Advanced DLP for Cloud platform",
        "desc": "Sensitive data flow-д policy хэрэгжүүлж, leakage control нэмнэ.",
        "sectors": "MSP customer, санхүү, мэргэжлийн үйлчилгээ",
        "detail": "MSP-ийн managed data protection service-д тохирно. Supported OS, mail/web channel болон subscription entitlement-ийг одоогийн matrix-аар шалгана."
      },
      {
        "name": "Acronis DeviceLock DLP",
        "desc": "Endpoint device болон data movement-ийг хянана.",
        "sectors": "Төр, санхүү, үйлдвэрлэл",
        "detail": "USB, device болон endpoint channel control хэрэгцээнд үнэлнэ. DeviceLock-ийн module болон platform DLP-ийн ялгааг тусад нь тодорхойлно."
      }
    ],
    "trigger": "Managed security service-д data control нэмэх хэрэгцээ",
    "buyer": "MSP owner, information security",
    "question": "Backup-аас гадна sensitive data-г гадагшлуулахыг хязгаарлах шаардлага бий юу?",
    "poc": "Нэг endpoint дээр legitimate болон prohibited data transfer харьцуулж шалгах",
    "watch": "Backup нь DLP-ийг орлохгүй. Product, OS болон channel scope-ийг тусад нь quote хийнэ.",
    "sources": [
      "https://www.acronis.com/en/platform/dlp/",
      "https://www.acronis.com/en/products/"
    ]
  },
  {
    "vendorSlug": "commvault",
    "vendorName": "Commvault",
    "category": 7,
    "title": "Commvault: Enterprise Cyber Recovery",
    "intro": "Commvault нь hybrid infrastructure, SaaS болон Cloud data protection, cyber recovery-д төвлөрдөг.",
    "lines": [
      {
        "name": "Commvault Cloud Backup & Recovery",
        "desc": "VM, database, application, SaaS болон Cloud workload-ийг хамгаална.",
        "sectors": "Томоохон байгууллага, банк, харилцаа холбоо, эрүүл мэнд",
        "detail": "Олон төрлийн workload болон төвлөрсөн policy бүхий орчинд үнэлнэ. Application dependency, retention болон recovery tier-ийг business owner-той тодорхойлно."
      },
      {
        "name": "Air Gap Protect / AirGap",
        "desc": "Тусгаарласан Cloud backup copy болон protected storage ашиглана.",
        "sectors": "Банк, enterprise, critical services",
        "detail": "Ransomware эсвэл site failure-ийн үед independent recovery copy хэрэгтэй хэрэглэгчид тохирно. Region, workload coverage болон storage architecture-г шалгана."
      },
      {
        "name": "Cleanroom Recovery / Cleanroom",
        "desc": "Тусгаарласан орчинд recovery validation болон investigation хийнэ.",
        "sectors": "Critical infrastructure, санхүү, enterprise",
        "detail": "Cyber incident-ийн дараа production-оос тусгаарласан recovery test хийх хэрэгцээнд үнэлнэ. Runbook, recovery environment болон clean validation process-ийг тогтооно."
      },
      {
        "name": "HyperScale X / Clumio",
        "desc": "Scale-out backup infrastructure болон Cloud-native data protection санал болгоно.",
        "sectors": "Data center / Cloud-heavy enterprise",
        "detail": "HyperScale X-ийг on-premises backup infrastructure, Clumio-г Cloud workload data protection хэрэгцээнд ялгана. Product-specific workload support болон commercial availability-г нягтална."
      }
    ],
    "trigger": "Олон төрлийн workload, cyber recovery readiness-ийн шаардлага",
    "buyer": "CIO, backup architect, infrastructure lead",
    "question": "Critical services-ээ ямар дарааллаар, ямар isolated copy-оос сэргээх вэ?",
    "poc": "Нэг service-ийн dependency-aware recovery болон validation report гаргах",
    "watch": "",
    "sources": [
      "https://www.commvault.com/platform/backup-and-recovery",
      "https://www.commvault.com/solutions/hybrid-and-on-premises",
      "https://www.commvault.com/clumio/solutions"
    ]
  },
  {
    "vendorSlug": "zstack",
    "vendorName": "ZStack",
    "category": 7,
    "title": "ZStack: Virtualization ба Private Cloud",
    "intro": "ZStack нь virtualization, private/hybrid Cloud болон data center management software нийлүүлдэг.",
    "lines": [
      {
        "name": "ZStack ZSphere",
        "desc": "Virtualization platform болон VM management санал болгоно.",
        "sectors": "Enterprise, боловсрол, data center",
        "detail": "Virtualization alternative болон infrastructure refresh хэрэгцээнд үнэлнэ. Guest OS, backup ecosystem, migration болон hardware compatibility-г pilot дээр шалгана."
      },
      {
        "name": "ZStack Cloud",
        "desc": "Compute, network, storage-ийг private/hybrid IaaS-д нэгтгэнэ.",
        "sectors": "Төр, банк, харилцаа холбоо, hosting",
        "detail": "Self-service provisioning, resource pool болон multi-tenant Cloud хэрэгцээнд тохирно. Network architecture болон operations readiness-г тогтооно."
      },
      {
        "name": "HCI / Software-Defined Storage",
        "desc": "Hyperconverged infrastructure, Ceph болон storage pool-ийг хамарна.",
        "sectors": "Data center, enterprise, эрүүл мэнд",
        "detail": "Compute/storage capacity, redundancy, failure domain болон support hardware list-ийг sizing-д оруулна. HCI болон standalone storage option-ийг ялгана."
      },
      {
        "name": "CMP / ZCenter",
        "desc": "Multi-cloud болон ZStack орчныг төвлөрүүлэн удирдана.",
        "sectors": "Томоохон байгууллага, Cloud provider",
        "detail": "CMP нь олон Cloud resource management, ZCenter нь ZStack estate удирдах хэрэгцээнд тохирно. Supported connectors болон feature scope-ийг нягтална."
      }
    ],
    "trigger": "Virtualization renewal эсвэл private Cloud төсөл",
    "buyer": "Infrastructure architect, Cloud provider",
    "question": "Migration хийх VM, application dependency болон backup integration хэд байна вэ?",
    "poc": "Representative VM migration, HA, networking болон restore compatibility турших",
    "watch": "",
    "sources": [
      "https://monttech.mn/en-mn/vendors/zstack-cloud",
      "https://static.zstack.io/product/",
      "https://en.zstack.io/product-cmp/"
    ]
  },
  {
    "vendorSlug": "soti",
    "vendorName": "SOTI",
    "category": 8,
    "title": "SOTI: Business Mobility",
    "intro": "SOTI нь mobile болон rugged device-ийн lifecycle, support, performance-ийг удирдах шийдлүүдтэй.",
    "lines": [
      {
        "name": "SOTI MobiControl",
        "desc": "EMM, device/app deployment, kiosk болон remote control хэрэгжүүлнэ.",
        "sectors": "Жижиглэн худалдаа, логистик, field service, эрүүл мэнд",
        "detail": "Scanner, rugged handheld, POS болон mobile estate-ийг удирдах хэрэгцээнд тохирно. Device model, OS, ownership, connectivity болон deployment method-ийг авна."
      },
      {
        "name": "SOTI XSight",
        "desc": "Device diagnostics, operational analytics болон remote support хийнэ.",
        "sectors": "Агуулах, сүлжээ дэлгүүр, хүргэлт",
        "detail": "Device downtime, battery, network болон app performance-ийн root cause-ийг олох хэрэглээнд үнэлнэ. Helpdesk болон operation KPI-ийг pilot-д хэмжинэ."
      },
      {
        "name": "SOTI Connect",
        "desc": "Mobile болон industrial printer-ийн lifecycle-ийг удирдана.",
        "sectors": "Логистик, үйлдвэрлэл, жижиглэн худалдаа",
        "detail": "Label printer, warehouse printing болон distributed printer estate-д тохирно. Exact printer model, firmware, protocol болон supported feature-ийг нягтална."
      },
      {
        "name": "SOTI Snap",
        "desc": "Low-code mobile app, form болон workflow үүсгэнэ.",
        "sectors": "Field service, логистик, inspection",
        "detail": "Paper-based form, inspection болон data collection process-ийг mobile app болгоход үнэлнэ. Offline requirement болон back-end integration-ийг тодруулна."
      }
    ],
    "trigger": "Rugged device олноор нэвтрүүлсэн, газар дээрх support их шаарддаг",
    "buyer": "Operations manager, mobility lead, IT support",
    "question": "Төхөөрөмж зогсоход борлуулалт эсвэл delivery process хэдий хугацаагаар саатдаг вэ?",
    "poc": "Нэг device model дээр enrollment, kiosk, remote fix болон diagnostics харуулах",
    "watch": "",
    "sources": [
      "https://www.soti.net/mobicontrol/",
      "https://soti.net/sotiidentity/help/en/start/soti_one_platform.html",
      "https://monttech.mn/en-mn/vendors/soti"
    ]
  },
  {
    "vendorSlug": "soti",
    "vendorName": "SOTI",
    "category": 8,
    "title": "SOTI ONE: Platform Services",
    "intro": "SOTI ONE-ийн нэмэлт үйлчилгээнүүд нь access, хамтын ажиллагаа болон олон байршлын deployment-ийг дэмждэг.",
    "lines": [
      {
        "name": "SOTI Identity",
        "desc": "SOTI application-уудын access болон centralized sign-on-ийг удирдана.",
        "sectors": "Олон SOTI product ашигладаг enterprise",
        "detail": "SOTI ONE product access болон user management-ийг төвлөрүүлэхэд ашиглана. Ерөнхий enterprise IAM platform-тай хамрах хүрээг нь ялгана."
      },
      {
        "name": "SOTI Pulse",
        "desc": "Customer, partner болон product expert-үүдийн community юм.",
        "sectors": "Reseller, IT support, mobility teams",
        "detail": "Knowledge sharing болон product expertise олох ecosystem service. Үүнийг endpoint protection эсвэл тусдаа paid device management license гэж тайлбарлахгүй."
      },
      {
        "name": "SOTI XTreme Hub",
        "desc": "Олон байршилд app/data хүргэх ажиллагааг оновчтой болгоно.",
        "sectors": "Олон салбартай жижиглэн худалдаа, логистик",
        "detail": "Branch дахь олон Android device-д content түгээх үед bandwidth болон deployment time хэрэгцээг үнэлнэ. Supported topology болон entitlement-ийг шалгана."
      },
      {
        "name": "SOTI ONE Bundles",
        "desc": "MobiControl, XSight, Snap зэрэг product-ийг хэрэгцээнд нийцүүлэн багцална.",
        "sectors": "Жижиглэн худалдаа, логистик, үйлдвэрлэл",
        "detail": "ONE Platform нэр нь бүх бүтээгдэхүүн, тухайлбал Connect-ийг бүх offer-д автоматаар агуулна гэсэн үг биш. Current bundle composition болон device metric-ийг батална."
      }
    ],
    "trigger": "Олон салбартай, mobility-ийн хэд хэдэн асуудал зэрэг тулгарсан",
    "buyer": "Mobility lead, reseller solution architect",
    "question": "Device management-аас гадна analytics, printer эсвэл mobile form хэрэгтэй юу?",
    "poc": "Нэг branch-ийн deployment ба support workflow-г бүхэлд нь турших",
    "watch": "",
    "sources": [
      "https://soti.net/products/bundles",
      "https://www.soti.net/mobicontrol/",
      "https://soti.net/sotiidentity/help/en/start/structure.html"
    ]
  },
  {
    "vendorSlug": "solarwinds",
    "vendorName": "SolarWinds",
    "category": 8,
    "title": "SolarWinds: IT Operations",
    "intro": "SolarWinds нь network, infrastructure, database monitoring болон IT service management шийдлүүдтэй.",
    "lines": [
      {
        "name": "Observability / Network tools",
        "desc": "Network, server, application болон hybrid infrastructure-ийг хянана.",
        "sectors": "Харилцаа холбоо, enterprise, банк, data center",
        "detail": "NPM нь performance, NTA нь traffic, NCM нь configuration, SAM нь server/application monitoring-д чиглэнэ. SaaS болон Self-Hosted option-ийг architecture-аар сонгоно."
      },
      {
        "name": "DPA / SQL Sentry",
        "desc": "Database Performance Analyzer нь wait time, query, performance-ийг шинжилнэ.",
        "sectors": "Санхүү, жижиглэн худалдаа, ERP ашигладаг enterprise",
        "detail": "Application удаашрах үед database bottleneck-ийг тодруулах хэрэглээнд тохирно. Database engine, instance count болон DBA workflow-г авна."
      },
      {
        "name": "Service Desk / Web Help Desk",
        "desc": "ITSM, incident, request, asset болон service workflow-г удирдана.",
        "sectors": "Enterprise, боловсрол, төр",
        "detail": "Service ticket болон asset process-ийг төвлөрүүлэх хэрэглээнд тохирно. Cloud/on-premises хэрэгцээ, agent count болон integrations-ийг нягтална."
      },
      {
        "name": "Dameware / Serv-U",
        "desc": "Remote support болон Managed File Transfer хэрэгжүүлнэ.",
        "sectors": "IT support / санхүү, B2B enterprise",
        "detail": "Dameware-ийг remote troubleshooting, Serv-U-г controlled file transfer хэрэгцээнд ялгана. Authentication, access, audit болон architecture-г шалгана."
      }
    ],
    "trigger": "Outage-ийн шалтгаан олоход удаан, monitoring олон tool-д тархсан",
    "buyer": "IT operations, network manager, DBA",
    "question": "Application удаан гэхэд network, server, database-ийн алийг эхэлж шалгадаг вэ?",
    "poc": "Нэг service-ийн health, dependency болон incident workflow-г холбож харуулах",
    "watch": "",
    "sources": [
      "https://www.solarwinds.com/products",
      "https://www.solarwinds.com/database"
    ]
  },
  {
    "vendorSlug": "paessler",
    "vendorName": "Paessler",
    "category": 8,
    "title": "Paessler: PRTG Monitoring",
    "intro": "Paessler PRTG нь IT, network болон дэмжигдэх OT/IoT хэмжилтийг нэг monitoring орчинд нэгтгэдэг.",
    "lines": [
      {
        "name": "PRTG Network Monitor",
        "desc": "On-premises network, device, server болон service monitoring хийнэ.",
        "sectors": "SMB, enterprise, боловсрол",
        "detail": "SNMP, WMI, API болон бусад supported sensor-оор health/performance хэмжинэ. Device count-оос гадна monitoring metric буюу sensor count-ийг тооцно."
      },
      {
        "name": "PRTG Hosted Monitor",
        "desc": "Paessler-ийн hosting-той core server бүхий monitoring үйлчилгээ юм.",
        "sectors": "SMB, distributed IT, service provider",
        "detail": "Monitoring server өөрөө ажиллуулах хүсэлгүй хэрэглэгчид тохирно. Remote probe, connectivity, data location болон available scale-ийг шалгана."
      },
      {
        "name": "PRTG Enterprise Monitor",
        "desc": "Томоохон distributed infrastructure-ийг төвлөрсөн байдлаар хянана.",
        "sectors": "Харилцаа холбоо, сүлжээ дэлгүүр, томоохон байгууллага",
        "detail": "Олон PRTG instance болон location-ийн business service view хэрэгцээнд үнэлнэ. Sensor, instance болон reporting requirements-ийг sizing-д оруулна."
      }
    ],
    "trigger": "Network monitoring шинээр нэвтрүүлэх хэрэгцээ",
    "buyer": "IT manager, network operations",
    "question": "Нэг төхөөрөмжөөс ямар үзүүлэлтүүд хэмжих шаардлагатай вэ?",
    "poc": "10–20 representative device дээр alert quality болон dashboard usefulness шалгах",
    "watch": "Нэг sensor нь нэг monitored aspect. Нэг device олон sensor ашиглаж болно.",
    "sources": [
      "https://www.paessler.com/prtg/prtg-network-monitor",
      "https://www.paessler.com/prtg/prtg-hosted-monitor",
      "https://www.paessler.com/monitoring/network/enterprise-network-monitor"
    ]
  },
  {
    "vendorSlug": "teltonika",
    "vendorName": "Teltonika Networks",
    "category": 8,
    "title": "Teltonika Networks: Industrial Connectivity",
    "intro": "Teltonika Networks нь industrial router, gateway, switch болон remote management шийдлүүд нийлүүлдэг.",
    "lines": [
      {
        "name": "RUT / RUTX / RUTM routers",
        "desc": "Cellular/Ethernet connectivity, failover болон VPN хэрэгжүүлнэ.",
        "sectors": "Жижиглэн худалдаа, уул уурхай, тээвэр, remote site",
        "detail": "4G/5G, SIM, antenna, Ethernet, temperature болон mounting хэрэгцээг тухайн model-оор сонгоно. Cellular coverage болон operator band compatibility-г шалгана."
      },
      {
        "name": "TRB gateways",
        "desc": "Industrial device болон M2M connectivity-г хангана.",
        "sectors": "Эрчим хүч, үйлдвэрлэл, IoT integrator",
        "detail": "Meter, controller болон industrial equipment-ийг network-д холбох хэрэглээнд тохирно. Serial/Ethernet interface болон protocol requirement-ийг авна."
      },
      {
        "name": "TSW switches / TAP access points",
        "desc": "Industrial Ethernet, PoE болон wireless connectivity санал болгоно.",
        "sectors": "Үйлдвэрлэл, CCTV, жижиглэн худалдаа",
        "detail": "Port count, PoE budget, managed/unmanaged, power болон environmental requirement-ийг sizing-д оруулна. Бүх model ижил management capability-тай биш."
      },
      {
        "name": "RMS",
        "desc": "Төхөөрөмжүүдийн remote monitoring, management болон access-ийг удирдана.",
        "sectors": "Олон site-тэй жижиглэн худалдаа, MSP, логистик",
        "detail": "Router fleet болон connected device support-ийг төвөөс хийх хэрэгцээнд үнэлнэ. RMS license/credit, remote access scope болон service traffic-ийг тооцно."
      }
    ],
    "trigger": "Remote site connectivity эсвэл branch backup Internet хэрэгтэй",
    "buyer": "Network engineer, OT integrator, operations",
    "question": "Сүлжээ тасрахад ямар link ашиглах, site руу очихгүйгээр яаж support хийх вэ?",
    "poc": "Primary link failure, cellular failover болон RMS remote support турших",
    "watch": "",
    "sources": [
      "https://www.teltonika-networks.com/products",
      "https://www.teltonika-networks.com/"
    ]
  },
  {
    "vendorSlug": "zimperium",
    "vendorName": "Zimperium",
    "category": 8,
    "title": "Zimperium: Mobile Security",
    "intro": "Zimperium нь mobile device threat defense болон mobile application protection-д зориулсан шийдлүүдтэй.",
    "lines": [
      {
        "name": "Mobile Threat Defense",
        "desc": "Device, network, app болон phishing threat-ийг илрүүлнэ.",
        "sectors": "Банк, төр, mobile workforce",
        "detail": "MDM device policy дээр нэмэлт mobile threat visibility хэрэгтэй үед үнэлнэ. BYOD, privacy, MDM integration болон supported OS-ийг шалгана."
      },
      {
        "name": "zScan",
        "desc": "Mobile app-ийн security, privacy болон эрсдэлийг шинжилнэ.",
        "sectors": "Fintech, software, mobile banking",
        "detail": "App release-ээс өмнөх security assessment хэрэгцээнд тохирно. Build artifact, CI/CD болон developer remediation workflow-г тодорхойлно."
      },
      {
        "name": "zShield",
        "desc": "Application hardening, obfuscation болон tamper resistance хэрэгжүүлнэ.",
        "sectors": "Mobile banking, payment, software",
        "detail": "Reverse engineering болон code tampering risk-тэй application-д үнэлнэ. Build integration, performance болон compatibility-г pilot-д шалгана."
      },
      {
        "name": "zDefend / zKeyBox",
        "desc": "In-app runtime threat defense болон key protection хэрэгжүүлнэ.",
        "sectors": "Fintech, mobile payment, digital commerce",
        "detail": "zDefend нь runtime/device threat context-оор app-ийг хамгаална. zKeyBox нь cryptographic key protection-д чиглэнэ. SDK, deployment болон app lifecycle-ийг developer багтай нягтална."
      }
    ],
    "trigger": "Mobile banking нэвтрүүлэх эсвэл BYOD threat risk нэмэгдсэн",
    "buyer": "Mobile app owner, CISO, mobility lead",
    "question": "Ажилтны device-ийг хамгаалах уу, эсвэл customer-facing mobile app-аа хамгаалах уу?",
    "poc": "Нэг device policy эсвэл app build дээр detection/integration impact турших",
    "watch": "MDM/EMM нь device management, MTD/MAPS нь threat/application security. Хэрэгцээг ялгана.",
    "sources": [
      "https://zimperium.com/maps",
      "https://zimperium.com/maps/zdefend",
      "https://zimperium.com/hubfs/MAPS/WP/GEN/The_Practical_Guide_to_Application_Hardening_Zimperium.pdf"
    ]
  }
];

export const montPagesForVendor = (slug: string): MontPage[] =>
  MONT_PAGES.filter((p) => p.vendorSlug === slug);

export const montCategory = (id: number): MontCategory | undefined =>
  MONT_CATEGORIES.find((c) => c.id === id);
