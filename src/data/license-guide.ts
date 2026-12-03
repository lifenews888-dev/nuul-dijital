/**
 * What a distributor needs to price a licence, per vendor.
 *
 * A request like "Microsoft 365, 20 people" cannot be priced: Business Basic
 * and E5 differ tenfold. The request form walks the buyer through
 * product → edition → licence model, and a short "not sure" helper maps their
 * need to an edition. Anything not covered here is entered as free text and
 * the request is held for clarification instead of going to the distributor.
 *
 * Pure data — used by the public form, the API and the admin.
 */

import montCatalog from "@/data/mont-catalog.json";

export type Edition = { name: string; hint?: string; sectors?: string };
export type ProductFamily = {
  name: string;
  editions: Edition[];
  /** Licence models the distributor quotes for this family. */
  models: string[];
  /** What one licence covers — user, device, core… */
  unit?: string;
  /** From the MONT catalogue: the discovery question to ask the buyer… */
  question?: string;
  /** …and what to check before quoting. */
  watch?: string;
};
export type NeedOption = { label: string; family: string; edition: string };
export type NeedQuestion = { question: string; options: NeedOption[] };
export type VendorGuide = {
  slug: string;
  name: string;
  unit: string;
  families: ProductFamily[];
  /** "Not sure which one" helper: answer one question → suggested edition. */
  need?: NeedQuestion;
};

const SUB_TERMS = ["1 жил (жилээр төлөх)", "1 жил (сар бүр төлөх)", "3 жил", "Сар бүр (цуцлах боломжтой)"];

const CURATED: VendorGuide[] = [
  {
    slug: "microsoft",
    name: "Microsoft",
    unit: "хэрэглэгч",
    families: [
      {
        name: "Microsoft 365 (бизнес, 300 хүртэл хэрэглэгч)",
        unit: "хэрэглэгч",
        editions: [
          { name: "Microsoft 365 Business Basic", hint: "Имэйл, Teams, OneDrive, веб/утасны Office — компьютерт суулгах Office байхгүй" },
          { name: "Microsoft 365 Business Standard", hint: "Basic + компьютерт суулгах Word, Excel, PowerPoint, Outlook" },
          { name: "Microsoft 365 Business Premium", hint: "Standard + төхөөрөмж удирдлага, вирус/халдлагын хамгаалалт" },
          { name: "Microsoft 365 Apps for business", hint: "Зөвхөн компьютерийн Office программ, имэйлгүй" },
        ],
        models: SUB_TERMS,
      },
      {
        name: "Microsoft 365 / Office 365 Enterprise (300+ хэрэглэгч)",
        unit: "хэрэглэгч",
        editions: [
          { name: "Microsoft 365 E3" },
          { name: "Microsoft 365 E5" },
          { name: "Microsoft 365 F3", hint: "Үйлдвэр, худалдааны ажилтан — утас/планшет" },
          { name: "Office 365 E1", hint: "Веб Office + имэйл" },
          { name: "Office 365 E3" },
        ],
        models: SUB_TERMS,
      },
      {
        name: "Exchange Online (зөвхөн имэйл)",
        unit: "хэрэглэгч",
        editions: [{ name: "Exchange Online Plan 1", hint: "50 GB шуудан" }, { name: "Exchange Online Plan 2", hint: "100 GB, архив" }],
        models: SUB_TERMS,
      },
      {
        name: "Office (нэг удаа худалдан авах)",
        unit: "компьютер",
        editions: [
          { name: "Office Home & Business 2024" },
          { name: "Office LTSC Standard 2024" },
          { name: "Office LTSC Professional Plus 2024" },
        ],
        models: ["Байнгын (нэг удаагийн) лиценз"],
      },
      // Windows Pro is sold only as a one-time licence; the yearly product is
      // Enterprise E3/E5 on top of a genuine Pro (MONT, 2026-12-03).
      {
        name: "Windows 11 Pro (нэг удаагийн лиценз)",
        unit: "компьютер",
        editions: [
          {
            name: "Windows 11 Pro — шинэчлэл (Home → Pro)",
            hint: "Жинхэнэ Windows Home-той компьютерийг Pro болгоно",
          },
          {
            name: "Windows 11 Pro — хууль ёсны болгох (GGWA)",
            hint: "Windows нь албан ёсны лицензгүйгээр суусан компьютерт. Жинхэнэ Pro-той бол хэрэггүй",
          },
        ],
        models: ["Байнгын (нэг удаагийн) лиценз"],
        question: "Компьютерууд одоо ямар Windows-той, идэвхжсэн үү (Тохиргоо → Систем → Идэвхжүүлэлт)?",
        watch: "Компьютертэй хамт ирсэн, идэвхжсэн Pro бол Windows лиценз дахин авах шаардлагагүй.",
      },
      {
        name: "Windows Enterprise (жилийн захиалга)",
        unit: "хэрэглэгч",
        editions: [
          { name: "Windows 11 Enterprise E3", hint: "Жинхэнэ Pro дээр нэмэлт хамгаалалт, төвлөрсөн удирдлага" },
          { name: "Windows 11 Enterprise E5", hint: "E3 + Defender for Endpoint халдлагаас хамгаалалт" },
        ],
        models: SUB_TERMS,
        watch: "Компьютерууд жинхэнэ Windows Pro-той байх ёстой; E3/E5 нь Pro-г орлохгүй.",
      },
      {
        name: "Windows Server",
        unit: "сервер (цөмийн тоог тайлбарт)",
        editions: [
          { name: "Windows Server 2025 Standard", hint: "2 хүртэл виртуал машин" },
          { name: "Windows Server 2025 Datacenter", hint: "Хязгааргүй виртуал машин" },
          { name: "Windows Server CAL (хэрэглэгч/төхөөрөмж)" },
          { name: "Remote Desktop Services CAL" },
        ],
        models: ["Байнгын (нэг удаагийн) лиценз", "1 жил", "3 жил"],
      },
      {
        name: "SQL Server",
        unit: "сервер (цөмийн тоог тайлбарт)",
        editions: [{ name: "SQL Server 2022 Standard" }, { name: "SQL Server 2022 Enterprise" }, { name: "SQL Server CAL" }],
        models: ["Байнгын (нэг удаагийн) лиценз", "1 жил", "3 жил"],
      },
      {
        name: "Visio / Project",
        unit: "хэрэглэгч",
        editions: [
          { name: "Visio Plan 1" },
          { name: "Visio Plan 2" },
          { name: "Project Plan 1" },
          { name: "Project Plan 3" },
          { name: "Project Plan 5" },
        ],
        models: SUB_TERMS,
      },
    ],
    need: {
      question: "Юунд хэрэгтэй вэ?",
      options: [
        { label: "Байгууллагын имэйл, Teams л хэрэгтэй", family: "Microsoft 365 (бизнес, 300 хүртэл хэрэглэгч)", edition: "Microsoft 365 Business Basic" },
        { label: "Имэйл + компьютерт Word, Excel суулгах", family: "Microsoft 365 (бизнес, 300 хүртэл хэрэглэгч)", edition: "Microsoft 365 Business Standard" },
        { label: "Дээрх + төхөөрөмж, мэдээллийн хамгаалалт", family: "Microsoft 365 (бизнес, 300 хүртэл хэрэглэгч)", edition: "Microsoft 365 Business Premium" },
        { label: "Зөвхөн Office программ (имэйлгүй)", family: "Microsoft 365 (бизнес, 300 хүртэл хэрэглэгч)", edition: "Microsoft 365 Apps for business" },
        { label: "Office-ийг нэг удаа худалдаж авах", family: "Office (нэг удаа худалдан авах)", edition: "Office LTSC Standard 2024" },
      ],
    },
  },
  {
    slug: "adobe",
    name: "Adobe",
    unit: "хэрэглэгч",
    families: [
      {
        name: "Creative Cloud (байгууллагын)",
        unit: "хэрэглэгч",
        editions: [
          { name: "Creative Cloud Pro (бүх апп)", hint: "Photoshop, Illustrator, InDesign, Premiere Pro… бүгд" },
          { name: "Photoshop" },
          { name: "Illustrator" },
          { name: "InDesign" },
          { name: "Premiere Pro" },
          { name: "After Effects" },
          { name: "Lightroom" },
        ],
        models: ["1 жил (Teams/VIP)", "3 жил (VIP 3YC)"],
      },
      {
        name: "Acrobat (PDF)",
        unit: "хэрэглэгч",
        editions: [
          { name: "Acrobat Pro", hint: "Засах, хөрвүүлэх, харьцуулах, гарын үсэг" },
          { name: "Acrobat Standard", hint: "Засах, гарын үсэг — Pro-гоос цөөн боломжтой" },
        ],
        models: ["1 жил (Teams/VIP)", "3 жил (VIP 3YC)"],
      },
      {
        name: "Substance 3D / бусад",
        unit: "хэрэглэгч",
        editions: [{ name: "Substance 3D Collection" }, { name: "Adobe Express (Teams)" }],
        models: ["1 жил (Teams/VIP)"],
      },
    ],
    need: {
      question: "Ямар ажил хийх вэ?",
      options: [
        { label: "График дизайн, хэвлэл (олон программ)", family: "Creative Cloud (байгууллагын)", edition: "Creative Cloud Pro (бүх апп)" },
        { label: "Зөвхөн зураг засвар", family: "Creative Cloud (байгууллагын)", edition: "Photoshop" },
        { label: "Видео эвлүүлэг", family: "Creative Cloud (байгууллагын)", edition: "Premiere Pro" },
        { label: "PDF засах, гарын үсэг зурах", family: "Acrobat (PDF)", edition: "Acrobat Pro" },
      ],
    },
  },
  {
    slug: "autodesk",
    name: "Autodesk",
    unit: "хэрэглэгч",
    families: [
      {
        name: "AutoCAD",
        unit: "хэрэглэгч",
        editions: [
          { name: "AutoCAD LT", hint: "Зөвхөн 2D зураг" },
          { name: "AutoCAD (бүрэн)", hint: "2D + 3D, салбарын хэрэгслүүд" },
        ],
        models: ["1 жил", "3 жил", "Сар бүр"],
      },
      {
        name: "Барилга, BIM",
        unit: "хэрэглэгч",
        editions: [
          { name: "Revit" },
          { name: "Revit LT" },
          { name: "Civil 3D" },
          { name: "AEC Collection", hint: "Revit + AutoCAD + Civil 3D + Navisworks… багц" },
        ],
        models: ["1 жил", "3 жил", "Сар бүр"],
      },
      {
        name: "Үйлдвэрлэл, 3D",
        unit: "хэрэглэгч",
        editions: [
          { name: "Inventor Professional" },
          { name: "Fusion" },
          { name: "3ds Max" },
          { name: "Maya" },
          { name: "Product Design & Manufacturing Collection" },
          { name: "Media & Entertainment Collection" },
        ],
        models: ["1 жил", "3 жил", "Сар бүр"],
      },
    ],
    need: {
      question: "Ямар ажил хийх вэ?",
      options: [
        { label: "Зөвхөн 2D зураг төсөл", family: "AutoCAD", edition: "AutoCAD LT" },
        { label: "2D + 3D зураг", family: "AutoCAD", edition: "AutoCAD (бүрэн)" },
        { label: "Барилгын BIM загвар", family: "Барилга, BIM", edition: "Revit" },
        { label: "Барилга, зам, инженерийн олон программ", family: "Барилга, BIM", edition: "AEC Collection" },
        { label: "Интерьер/экстерьер 3D дүрслэл", family: "Үйлдвэрлэл, 3D", edition: "3ds Max" },
      ],
    },
  },
  {
    slug: "kaspersky",
    name: "Kaspersky",
    unit: "төхөөрөмж",
    families: [
      {
        name: "Жижиг байгууллага (25 хүртэл төхөөрөмж)",
        unit: "төхөөрөмж",
        editions: [{ name: "Kaspersky Small Office Security", hint: "Компьютер, утас + 1 файл сервер" }],
        models: ["1 жил", "2 жил", "3 жил"],
      },
      {
        name: "Байгууллагын хамгаалалт",
        unit: "төхөөрөмж",
        editions: [
          { name: "Kaspersky Next EDR Foundations", hint: "Үндсэн хамгаалалт + халдлагын шалтгаан" },
          { name: "Kaspersky Next EDR Optimum", hint: "+ халдлагыг илрүүлж хариу арга хэмжээ авах" },
          { name: "Kaspersky Next XDR Expert", hint: "Том байгууллага, SOC баг" },
          { name: "Endpoint Security for Business Select" },
          { name: "Endpoint Security for Business Advanced" },
        ],
        models: ["1 жил", "2 жил", "3 жил"],
      },
    ],
    need: {
      question: "Хэдэн төхөөрөмжийг хамгаалах вэ?",
      options: [
        { label: "25 хүртэл компьютер/утас", family: "Жижиг байгууллага (25 хүртэл төхөөрөмж)", edition: "Kaspersky Small Office Security" },
        { label: "25-аас олон, IT ажилтан байгаа", family: "Байгууллагын хамгаалалт", edition: "Kaspersky Next EDR Optimum" },
        { label: "25-аас олон, энгийн хамгаалалт хангалттай", family: "Байгууллагын хамгаалалт", edition: "Kaspersky Next EDR Foundations" },
      ],
    },
  },
];

/* ---- MONT Tech vendor portfolio (36 vendors) → guides ---- */

type CatalogPage = (typeof montCatalog.pages)[number];

const GENERIC_MODELS = ["1 жил", "2 жил", "3 жил", "Сар бүр", "Байнгын (нэг удаагийн) лиценз"];

function familyFromPage(p: CatalogPage): ProductFamily {
  // "Adobe: Creative Cloud" → "Creative Cloud"
  const name = p.title.includes(":") ? p.title.split(":").slice(1).join(":").trim() : p.title;
  return {
    name,
    editions: p.products.map((x) => ({ name: x.name, hint: x.desc, sectors: x.sectors })),
    models: GENERIC_MODELS,
    question: p.question,
    watch: p.watch,
  };
}

/** Curated vendors keep their exact editions; the catalogue adds what they lack. */
function buildGuides(): VendorGuide[] {
  const bySlug = new Map<string, VendorGuide>();
  for (const g of CURATED) bySlug.set(g.slug, { ...g, families: [...g.families] });
  for (const p of montCatalog.pages) {
    const fam = familyFromPage(p);
    const existing = bySlug.get(p.slug);
    if (!existing) {
      bySlug.set(p.slug, { slug: p.slug, name: p.vendor.replace(/\s*\(.*\)$/, ""), unit: "лиценз", families: [fam] });
      continue;
    }
    // Catalogue lines a curated family already covers only lend it their
    // discovery question; every line nobody covers yet stays selectable.
    const covers = (a: string, b: string) => a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase());
    const covered = (name: string) => existing.families.some((f) => f.editions.some((ce) => covers(ce.name, name)));
    const curatedHit = existing.families.find((f) => fam.editions.some((e) => f.editions.some((ce) => covers(ce.name, e.name))));
    if (curatedHit) {
      curatedHit.question ??= fam.question;
      curatedHit.watch ??= fam.watch;
    }
    const missing = fam.editions.filter((e) => !covered(e.name));
    if (missing.length) {
      const same = existing.families.find((f) => f.name === fam.name);
      if (same) same.editions = [...same.editions, ...missing];
      else existing.families.push({ ...fam, editions: missing });
    }
  }
  return [...bySlug.values()];
}

export const LICENSE_GUIDES: VendorGuide[] = buildGuides();

/** Vendors for the picker: the site's own list plus every catalogue vendor. */
export function pickerVendors(siteVendors: { slug: string; name: string }[]): { slug: string; name: string }[] {
  const seen = new Set(siteVendors.map((v) => v.slug));
  const extra = LICENSE_GUIDES.filter((g) => !seen.has(g.slug)).map((g) => ({ slug: g.slug, name: g.name }));
  return [...siteVendors, ...extra].sort((a, b) => a.name.localeCompare(b.name));
}

export const CATALOG_UPDATED = montCatalog.updated;

export const ORG_TYPES = [
  { value: "COMMERCIAL", label: "Арилжааны байгууллага" },
  { value: "GOVERNMENT", label: "Төрийн байгууллага" },
  { value: "EDUCATION", label: "Сургууль, боловсрол" },
  { value: "NONPROFIT", label: "Төрийн бус байгууллага" },
] as const;

export const orgTypeLabel = (v: string | null | undefined) => ORG_TYPES.find((o) => o.value === v)?.label ?? v ?? "";

export function guideFor(vendor: string | null | undefined): VendorGuide | undefined {
  if (!vendor) return undefined;
  const v = vendor.toLowerCase().trim();
  return LICENSE_GUIDES.find((g) => g.slug === v || g.name.toLowerCase() === v);
}

/* ------------- Requested lines and their completeness ------------- */

export type RequestedItem = {
  vendor: string;
  /** Display name of the vendor (slug alone reads badly in an email). */
  vendorName?: string;
  /** Product family from the guide, or free text for other vendors */
  product: string;
  edition?: string;
  model?: string;
  qty?: number;
  /** NEW | RENEWAL */
  purchase?: string;
  note?: string;
};

export function itemLabel(i: RequestedItem): string {
  const g = guideFor(i.vendor);
  const vendor = g?.name ?? (i.vendorName || (i.vendor === "other" ? "" : i.vendor));
  const name = i.edition || i.product;
  // "Microsoft 365 Business Standard" already says who makes it.
  if (vendor && name?.toLowerCase().startsWith(vendor.toLowerCase())) return name;
  return [vendor, name].filter(Boolean).join(" ");
}

export function emptyItem(vendor = ""): RequestedItem {
  return { vendor, product: "", edition: "", model: "", qty: undefined, purchase: "NEW", note: "" };
}

/** Questions to put to the buyer for one line; empty when the line can be priced. */
export function itemGaps(i: RequestedItem): string[] {
  const gaps: string[] = [];
  const g = guideFor(i.vendor);
  const fam = g?.families.find((f) => f.name === i.product);
  const label = itemLabel(i);
  if (!i.vendor) gaps.push("Аль үйлдвэрлэгчийн программ вэ?");
  else if (i.vendor === "other" && !/\s/.test(i.product.trim())) gaps.push("Аль үйлдвэрлэгчийн, ямар нэртэй программ вэ? (бүтэн нэрээр)");
  if (!i.product?.trim()) gaps.push(`${g?.name ?? "Энэ"} — ямар бүтээгдэхүүн хэрэгтэй вэ?`);
  else if (g && fam && !i.edition) {
    gaps.push(`${i.product} — аль хувилбар вэ? (${fam.editions.map((e) => e.name).join(" / ")})`);
  } else if (!g && !i.edition && (i.product.trim().split(/\s+/).length < 2)) {
    gaps.push(`${label} — яг ямар хувилбар/багц вэ? (нэр нь бүтнээрээ)`);
  }
  if (!i.qty || i.qty < 1) gaps.push(`${label} — хэдэн ${fam?.unit ?? g?.unit ?? "лиценз"} вэ?`);
  if (!i.model) gaps.push(`${label} — лицензийн хэлбэр, хугацаа? (${(fam?.models ?? ["1 жил", "3 жил"]).join(" / ")})`);
  if (fam?.unit?.includes("цөм") && !/цөм|core/i.test(i.note ?? "")) {
    gaps.push(`${label} — серверийн физик цөмийн (core) тоо хэд вэ?`);
  }
  return gaps;
}

export type RequestAssessment = { ready: boolean; questions: string[] };

/**
 * Can the distributor price this request as it stands?
 * Older requests carry only free text, which is never enough.
 */
export function assessRequest(q: {
  requestedItems?: unknown;
  purchaseType?: string | null;
  existingLicense?: string | null;
  orgType?: string | null;
  products?: string | null;
}): RequestAssessment {
  const items = Array.isArray(q.requestedItems) ? (q.requestedItems as RequestedItem[]) : [];
  const questions: string[] = [];
  if (!items.length) {
    questions.push(
      `Та "${(q.products ?? "").trim().slice(0, 80) || "программ"}" гэж бичсэн байна — яг аль бүтээгдэхүүн, аль хувилбар (жишээ нь Microsoft 365 Business Standard), хэдэн хэрэглэгч, ямар хугацаагаар хэрэгтэйг бичнэ үү.`
    );
  }
  for (const i of items) questions.push(...itemGaps(i));
  const renewal = q.purchaseType === "RENEWAL" || q.purchaseType === "BOTH" || items.some((i) => i.purchase === "RENEWAL");
  if (renewal && !q.existingLicense?.trim()) {
    questions.push("Сунгах лицензийн сериал / гэрээний дугаар, дуусах огноо?");
  }
  if (!q.orgType) questions.push("Байгууллагын төрөл: арилжааны, төрийн, боловсрол эсвэл ТББ? (үнэ үүнээс хамаарна)");
  return { ready: questions.length === 0, questions };
}

/** Plain-text summary kept in `products` for lists, search and older code. */
export function itemsSummary(items: RequestedItem[]): string {
  return items
    .map((i) => {
      const parts = [itemLabel(i)];
      if (i.qty) parts.push(`× ${i.qty}`);
      if (i.model) parts.push(`(${i.model})`);
      if (i.purchase === "RENEWAL") parts.push("— сунгалт");
      return parts.join(" ");
    })
    .join("; ");
}

/* ---- Distributor portal vs price request ---- */

/**
 * MONT shows these vendors' prices on its B2B portal (MCD) once the partner
 * contract is signed, so their lines are priced from our SKU table and never
 * sent to MONT as a price request.
 */
export const PORTAL_PRICED_VENDORS = ["microsoft", "kaspersky"];

export const isPortalPriced = (i: RequestedItem) => PORTAL_PRICED_VENDORS.includes(i.vendor);

/** Lines that still need MONT to quote a price. */
export function rfqItems(items: RequestedItem[]): RequestedItem[] {
  return items.filter((i) => !isPortalPriced(i));
}

/* ---- Microsoft tenant details (needed to provision through MCD) ---- */

export type MsTenant = {
  /** YES — already on Microsoft 365, NO — needs a new tenant */
  has?: "YES" | "NO" | "UNKNOWN";
  /** Existing domain / xxx.onmicrosoft.com, or the prefix wanted for a new one */
  domain?: string;
  tenantId?: string;
  /** Global admin who must accept the reseller invitation */
  adminEmail?: string;
  /** Microsoft Customer Agreement acceptance (see lib/licensing/microsoft-terms) */
  mcaAcceptedAt?: string;
  mcaAcceptedBy?: string;
  mcaVia?: "checkout" | "admin" | "setup";
  /** Azure: up to two users who get the Owner role (must be on the tenant's own domains). */
  azureOwners?: string[];
  /** Reseller invitation link to forward to the global admin (from the distributor's import email). */
  inviteUrl?: string;
  /** When we asked for these details / when the customer sent them from the setup page. */
  setupSentAt?: string;
  setupSubmittedAt?: string;
  /** Customer profile the distributor portal requires for Microsoft ("Profile for Vendor"). */
  profile?: { address?: string; city?: string; postalCode?: string };
  /** The person who accepted the MCA — the portal's MCA form needs name, surname, email and phone. */
  mcaAcceptor?: { firstName: string; lastName: string; title?: string; email: string; phone?: string };
};

export const needsMsTenant = (items: RequestedItem[]) => items.some((i) => i.vendor === "microsoft");

/** Azure needs named Owner users on the subscription, or the customer cannot see it. */
export const needsAzureOwner = (items: Pick<RequestedItem, "vendor" | "product" | "edition">[]) =>
  items.some((i) => (i.vendor ?? "").toLowerCase() === "microsoft" && /azure/i.test(`${i.product ?? ""} ${i.edition ?? ""}`));

/** "a@x.mn, b@x.mn" → at most two trimmed, lower-cased addresses. */
export function splitEmails(raw: string): string[] {
  return raw
    .split(/[,;\s]+/)
    .map((x) => x.trim().toLowerCase())
    .filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x))
    .slice(0, 2);
}

export const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** What is still missing before the subscription can be created in MCD. */
export function msTenantGaps(t: MsTenant | null | undefined, opts: { azure?: boolean } = {}): string[] {
  const gaps: string[] = [];
  if (t?.tenantId && !GUID_RE.test(t.tenantId.trim())) {
    gaps.push(`Tenant ID буруу хэлбэртэй («${t.tenantId}») — 8-4-4-4-12 тэмдэгттэй GUID байх ёстой, домэйн нэр биш`);
  }
  if (opts.azure && !(t?.azureOwners?.length)) {
    gaps.push("Azure-ийн Owner эрх авах 1–2 хэрэглэгчийн имэйл (tenant-д холбогдсон домэйн дээрх)");
  }
  if (!t?.has || t.has === "UNKNOWN") gaps.push("Microsoft 365 / Azure одоо ашиглаж байгаа эсэх (tenant байгаа эсэх)");
  if (t?.has === "YES") {
    if (!t.domain && !t.tenantId) gaps.push("Одоогийн Microsoft домэйн (жишээ: company.mn эсвэл company.onmicrosoft.com) эсвэл Tenant ID");
    if (!t.adminEmail) gaps.push("Global admin-ий имэйл — reseller урилгыг тэр хүн баталгаажуулна");
  }
  if (t?.has === "NO" && !t.domain) gaps.push("Шинэ tenant-ийн нэр (xxx.onmicrosoft.com-ийн xxx хэсэг)");
  if (!t?.profile?.address || !t?.profile?.city || !t?.profile?.postalCode) {
    gaps.push("Байгууллагын хаяг, хот, шуудангийн код (Microsoft-ын харилцагчийн профайлд заавал)");
  }
  if (t?.mcaAcceptedAt && t.mcaVia !== "checkout" && !t.mcaAcceptor?.email) {
    gaps.push("MCA зөвшөөрсөн хүний овог, нэр, имэйл, утас (MCA маягтад заавал)");
  }
  if (!t?.mcaAcceptedAt) gaps.push("Microsoft Customer Agreement (MCA)-ыг харилцагч зөвшөөрөөгүй — төлбөр хийхдээ зөвшөөрнө, эсвэл утсаар баталгаажуулаад тэмдэглэнэ");
  return gaps;
}
