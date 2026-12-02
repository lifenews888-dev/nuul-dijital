/**
 * Licence advisor for the admin: turns one request into ready-to-use advice.
 *
 * For every requested line it builds up to three variants — a cheaper option,
 * the recommended one and a fuller one — from the vendor's edition ladder,
 * adjusts the recommendation to what the buyer told us about their setup,
 * prices each variant from our SKU table and the vendor's public list price
 * where known, and gathers:
 *  - warnings from the vendor's official licensing rules (data/license-advisory)
 *  - the distributor's (MONT) sales guidance: buying signal, who decides,
 *    discovery question, demo/PoC, what to watch when quoting
 *  - official source links to verify against
 *  - a customer-ready Mongolian text comparing the variants.
 *
 * Pure: no database access, so it can run in any server component.
 */
import { guideFor, itemLabel, orgTypeLabel, type RequestedItem } from "@/data/license-guide";
import { playbookFor, type LicensingRule, type RequestProfile } from "@/data/license-advisory";
import { MONT_PAGES, type MontPage } from "@/data/mont-catalog";
import { findListPrice } from "@/data/list-prices";

export type AdviceOffer = { name: string; vendorSlug: string; unitMnt: number | null; termMonths: number };

export type Variant = {
  tier: "economy" | "recommended" | "premium" | "alternative";
  label: string;
  edition: string;
  why: string;
  hint?: string;
  /** Vendor public list price per unit per year, USD, with its label. */
  listUsd?: { perYear: number; label: string; source: string };
  /** Our live price per unit for one term, ₮, if the SKU is in the catalogue. */
  ourMnt?: number;
  /** Distributor's note on what to check for this line. */
  montDetail?: string;
};

export type ItemAdvice = {
  item: RequestedItem;
  title: string;
  variants: Variant[];
  warnings: string[];
  confirm: string[];
  terms: { label: string; note: string }[];
  rules: LicensingRule[];
  mont?: Pick<MontPage, "title" | "trigger" | "buyer" | "question" | "poc" | "watch" | "sources">;
};

export type Advice = { items: ItemAdvice[]; general: string[]; customerText: string };

const TIER_LABEL: Record<Variant["tier"], string> = {
  economy: "Хэмнэлттэй",
  recommended: "Санал болгох",
  premium: "Өргөтгөсөн",
  alternative: "Өөр сонголт",
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const same = (a: string, b: string) => norm(a) === norm(b) || norm(a).includes(norm(b)) || norm(b).includes(norm(a));
const num = (v: string | undefined) => {
  const n = Number(String(v ?? "").replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

function montLine(vendor: string, edition: string): { page?: MontPage; detail?: string } {
  for (const p of MONT_PAGES.filter((x) => x.vendorSlug === vendor)) {
    const line = p.lines.find((l) => same(l.name, edition));
    if (line) return { page: p, detail: line.detail };
  }
  return { page: MONT_PAGES.find((x) => x.vendorSlug === vendor) };
}

function priceFor(vendor: string, edition: string, offers: AdviceOffer[]) {
  const list = findListPrice(edition, vendor);
  const offer = offers.find((o) => o.vendorSlug === vendor && o.unitMnt != null && same(o.name, edition));
  return {
    listUsd: list ? { perYear: list.usdPerYear, label: list.label, source: list.source } : undefined,
    ourMnt: offer?.unitMnt ?? undefined,
  };
}

/**
 * Which edition the buyer's own answers point to. Returns null when the
 * answers do not change what they asked for.
 */
function profilePick(vendor: string, item: RequestedItem, answers: Record<string, string>, profile: RequestProfile): { edition: string; why: string } | null {
  if (vendor === "microsoft" && /business/i.test(item.edition ?? item.product)) {
    if ((profile.employees ?? 0) > 300) {
      return { edition: "Microsoft 365 E3", why: "Ажилтны тоо 300-аас их тул Business багцын хязгаараас хэтэрнэ." };
    }
    if (answers.security === "Тийм") {
      return { edition: "Microsoft 365 Business Premium", why: "Төхөөрөмж удирдлага, хамгаалалт хэрэгтэй гэж хариулсан." };
    }
    if (answers.desktopOffice === "Үгүй") {
      return { edition: "Microsoft 365 Business Basic", why: "Компьютерт Office суулгах шаардлагагүй гэж хариулсан." };
    }
    if (answers.desktopOffice === "Тийм") {
      return { edition: "Microsoft 365 Business Standard", why: "Компьютерт Office суулгаж ашиглана гэж хариулсан." };
    }
  }
  if (vendor === "kaspersky" && answers.level) {
    if (answers.level.startsWith("Үндсэн")) return { edition: "Kaspersky Next EDR Foundations", why: "Үндсэн хамгаалалт хангалттай гэж хариулсан." };
    if (answers.level.includes("EDR")) return { edition: "Kaspersky Next EDR Optimum", why: "Халдлагыг илрүүлж хариу арга хэмжээ авах хэрэгтэй гэж хариулсан." };
    if (answers.level.includes("XDR")) return { edition: "Kaspersky Next XDR Expert", why: "SOC баг, бүрэн хяналт хэрэгтэй гэж хариулсан." };
  }
  if (vendor === "adobe" && answers.work) {
    if (answers.work.startsWith("PDF")) return { edition: "Acrobat Pro", why: "PDF, гарын үсгийн ажил голлоно гэж хариулсан." };
    if (answers.work.startsWith("Олон")) return { edition: "Creative Cloud Pro (бүх апп)", why: "Олон программ ашиглана гэж хариулсан." };
  }
  return null;
}

function buildVariants(item: RequestedItem, answers: Record<string, string>, profile: RequestProfile, offers: AdviceOffer[]): { variants: Variant[]; note?: string } {
  const vendor = item.vendor;
  const requested = item.edition || item.product;
  const pb = playbookFor(vendor);
  const pick = profilePick(vendor, item, answers, profile);
  const target = pick?.edition ?? requested;

  const make = (tier: Variant["tier"], edition: string, why: string): Variant => {
    const g = guideFor(vendor);
    const hint = g?.families.flatMap((f) => f.editions).find((e) => same(e.name, edition))?.hint;
    return { tier, label: TIER_LABEL[tier], edition, why, hint, ...priceFor(vendor, edition, offers), montDetail: montLine(vendor, edition).detail };
  };

  const ladder = pb?.ladders.find((l) => l.some((e) => same(e, target)));
  if (ladder) {
    const i = ladder.findIndex((e) => same(e, target));
    const out: Variant[] = [];
    if (i > 0) out.push(make("economy", ladder[i - 1], "Зардлыг бууруулах хувилбар — шаардлагатай боломж багтаж байгаа эсэхийг шалгана."));
    out.push(
      make(
        "recommended",
        ladder[i],
        pick ? pick.why : same(ladder[i], requested) ? "Харилцагчийн хүссэн хувилбар." : "Хүсэлттэй хамгийн ойр хувилбар."
      )
    );
    if (i < ladder.length - 1) out.push(make("premium", ladder[i + 1], "Илүү өргөн боломж, хамгаалалт — өсөлт, аюулгүй байдлын шаардлагад."));
    const note = pick && !same(pick.edition, requested) ? `Харилцагч "${requested}" хүссэн ч хариултуудаас нь "${pick.edition}" илүү тохирохоор харагдаж байна.` : undefined;
    return { variants: out, note };
  }

  // No ladder: the requested line plus the other lines of the same family, so
  // the admin still sees what else could answer the same need.
  const g = guideFor(vendor);
  const fam = g?.families.find((f) => f.name === item.product || f.editions.some((e) => same(e.name, requested)));
  const out: Variant[] = [make("recommended", requested, "Харилцагчийн хүссэн бүтээгдэхүүн.")];
  for (const e of fam?.editions ?? []) {
    if (same(e.name, requested) || out.length >= 4) continue;
    out.push(make("alternative", e.name, e.hint ?? "Ижил ангиллын өөр шийдэл."));
  }
  return { variants: out };
}

function vendorWarnings(item: RequestedItem, answers: Record<string, string>, profile: RequestProfile, orgType?: string | null): string[] {
  const w: string[] = [];
  const qty = item.qty ?? 0;
  const ed = (item.edition ?? item.product ?? "").toLowerCase();
  switch (item.vendor) {
    case "microsoft":
      if (/business/.test(ed) && (qty > 300 || (profile.employees ?? 0) > 300)) {
        w.push("Business багц нэг байгууллагад 300 хэрэглэгчээс хэтрэхгүй — илүү хэсгийг E3/E5-аар холих эсвэл бүгдийг Enterprise руу шилжүүлнэ.");
      }
      if (answers.email?.startsWith("Gmail")) w.push("Google-ээс имэйл шилжүүлэх (migration) ажил нэмэгдэнэ — суулгалтын үнийг тусад нь санал болгоно.");
      if (answers.email?.startsWith("Microsoft 365")) w.push("Microsoft 365 аль хэдийн бий — шинэ tenant нээхгүй, одоогийн tenant дээр нэмэх/сунгах эсэхийг баталгаажуулна.");
      break;
    case "adobe":
      if (qty >= 10) w.push(`${qty} лиценз — 3 жилийн амлалт (3YC)-ын нөхцөл хангагдана; тогтмол үнийн хувилбарыг санал болгоно.`);
      if (qty >= 10 && qty < 50) w.push("Хөнгөлөлтийн 2-р түвшин (10–49 лиценз).");
      if (qty >= 50 && qty < 100) w.push("Хөнгөлөлтийн 3-р түвшин (50–99 лиценз).");
      if (qty >= 100) w.push("Хөнгөлөлтийн 4-р түвшин (100+ лиценз).");
      if (!answers.adminEmail) w.push("Admin Console-ын админ имэйл авагдаагүй — захиалга оруулахаас өмнө заавал авна.");
      break;
    case "autodesk": {
      if (qty >= 10) w.push(`${qty} захиалга — Premium план (SSO, 24/7 дэмжлэг) санал болгох нөхцөл хангагдана; ойролцоогоор жилд US$200/захиалга нэмэгдэнэ.`);
      if (answers.occasional === "Тийм") w.push("Хааяа ашиглагчид бий — тэдэнд Flex токен санал болгож, өдөр бүрийн хэрэглэгчдэд захиалга авбал хэмнэлттэй.");
      const daily = num(answers.dailyUsers);
      if (daily && qty && daily < qty) w.push(`Өдөр бүр ${daily} хүн ашиглана гэсэн ч ${qty} лиценз хүссэн — тоог дахин тулгана.`);
      break;
    }
    case "kaspersky": {
      const pcs = num(answers.pcs);
      const mobiles = num(answers.mobiles);
      const servers = num(answers.servers);
      if (pcs || mobiles) {
        const need = Math.max(pcs, Math.ceil(mobiles / 2));
        w.push(`Next EDR Foundations/Optimum-д 1 хэрэглэгчийн лиценз = 1 компьютер + 2 утас → наад зах нь ${need} лиценз хэрэгтэй (хүссэн: ${qty || "—"}).`);
      }
      if (servers) w.push(`${servers} сервер — серверийн хамгаалалтыг ямар лицензээр тооцохыг MONT-оор баталгаажуулна.`);
      if (/xdr|expert/.test(ed)) w.push("XDR/EDR Expert онлайнаар зарагддаггүй — үнийг дистрибьютороос заавал авна.");
      break;
    }
  }
  if (orgType === "GOVERNMENT" || orgType === "EDUCATION") {
    w.push(`${orgTypeLabel(orgType)} — үйлдвэрлэгчийн тусгай (GOV/EDU) үнэ байгаа эсэхийг MONT-оос асууна.`);
  }
  if (item.purchase === "RENEWAL") w.push("Сунгалт — одоогийн лицензийн дугаар, дуусах огноог RFQ-д заавал хавсаргана.");
  return w;
}

export function buildAdvice(input: {
  items: RequestedItem[];
  profile: RequestProfile | null;
  orgType?: string | null;
  procurement?: string | null;
  offers: AdviceOffer[];
}): Advice {
  const profile = input.profile ?? {};
  const items: ItemAdvice[] = input.items.map((item) => {
    const pb = playbookFor(item.vendor);
    const answers = profile.vendor?.[item.vendor] ?? {};
    const { variants, note } = buildVariants(item, answers, profile, input.offers);
    const warnings = [...(note ? [note] : []), ...vendorWarnings(item, answers, profile, input.orgType)];
    const { page } = montLine(item.vendor, item.edition || item.product);
    const unanswered = (pb?.collect ?? []).filter((c) => !answers[c.key]).map((c) => c.label);
    const famQ = guideFor(item.vendor)?.families.find((f) => f.name === item.product)?.question;
    const confirm = [...(famQ ? [famQ] : page?.question ? [page.question] : []), ...unanswered];
    return {
      item,
      title: itemLabel(item),
      variants,
      warnings,
      confirm,
      terms: pb?.terms ?? [],
      rules: pb?.rules ?? [],
      mont: page
        ? { title: page.title, trigger: page.trigger, buyer: page.buyer, question: page.question, poc: page.poc, watch: page.watch, sources: page.sources }
        : undefined,
    };
  });

  const general: string[] = [];
  if (input.procurement === "TENDER") general.push("Тендер — дилерийн эрхийн бичиг (MAF), техникийн тодорхойлолт, албан бланк дээрх үнийн саналыг MONT-оос урьдчилан хүснэ.");
  if (profile.setupHelp === "Тийм") general.push("Суулгалт, тохиргооны тусламж хүссэн — лицензээс гадна үйлчилгээний үнийг тусад нь санал болгоно.");
  if (profile.documents?.length) general.push(`Шаардлагатай баримт: ${profile.documents.join(", ")}.`);
  if (profile.budget && profile.budget !== "Тодорхойгүй") general.push(`Төсөв: ${profile.budget} — хувилбаруудыг энэ хүрээнд тааруулна.`);

  return { items, general, customerText: customerText(items) };
}

/** A reply the admin can paste into an e-mail and adjust. */
function customerText(items: ItemAdvice[]): string {
  const lines: string[] = [
    "Сайн байна уу,",
    "",
    "Таны лицензийн хүсэлтийг хүлээн авлаа. Хэрэгцээнд тань тохирох хувилбаруудыг доор санал болгож байна:",
  ];
  for (const a of items) {
    lines.push("", `■ ${a.title}${a.item.qty ? ` — ${a.item.qty}` : ""}`);
    for (const v of a.variants) {
      lines.push(`  • ${v.label}: ${v.edition}${v.hint ? ` — ${v.hint}` : ""}`);
    }
  }
  lines.push(
    "",
    "Сонгосон хувилбарыг тань үндэслэн албан ёсны үнийн саналыг нэхэмжлэх, И-баримттайгаар илгээнэ. Нэмэлт асуулт байвал энэ имэйлд хариулахад болно.",
    "",
    "Хүндэтгэсэн,",
    "Nuul Digital"
  );
  return lines.join("\n");
}
