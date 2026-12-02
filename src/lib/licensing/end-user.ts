import type { SoftwareQuote } from "@prisma/client";
import { orgTypeLabel, type RequestedItem } from "@/data/license-guide";
import type { ThreadMsg } from "@/lib/licensing/rfq-thread";

/**
 * Company confidential (байгууллагын нууц): who our customers are.
 *
 * The distributor prices products, not people. By default it sees the kind of
 * organisation and the quantities, never the organisation's name, registration
 * number, people, phones, e-mails or domains. We disclose the name only when a
 * request cannot be served without it, on an admin's decision with a reason,
 * and that decision is logged.
 */

export type Disclosure = { disclosed: boolean; reason?: string; at?: string; by?: string };

export const DISCLOSE_REASONS = [
  { value: "CSP", label: "Microsoft үүлэн лиценз (CSP) — MCD-д харилцагчийн профайл үүсгэнэ" },
  { value: "SPECIAL_PRICE", label: "Төрийн / боловсролын / ТББ-ийн тусгай үнэ, хөнгөлөлт — эрхийг шалгана" },
  { value: "RENEWAL", label: "Сунгалт — хуучин лиценз тухайн байгууллагад бүртгэлтэй" },
  { value: "DEAL_REG", label: "Deal registration — хэлцлийг манай нэр дээр хамгаалуулах" },
  { value: "OTHER", label: "Бусад (тайлбар бичнэ)" },
] as const;

export const discloseReasonLabel = (v?: string) => DISCLOSE_REASONS.find((r) => r.value === v)?.label ?? v ?? "";

// The Prisma client is regenerated on deploy; until then the column is typed here.
type Q = object;

export function readDisclosure(q: Q): Disclosure {
  const d = (q as { endUserDisclosure?: unknown }).endUserDisclosure;
  return d && typeof d === "object" && !Array.isArray(d) ? (d as unknown as Disclosure) : { disclosed: false };
}

export const isDisclosed = (q: Q) => readDisclosure(q).disclosed === true;

/** What the distributor sees in place of the name. */
export function maskedEndUser(q: Pick<SoftwareQuote, "orgType">): string {
  const kind = orgTypeLabel(q.orgType) || "Байгууллага";
  return `${kind} (нэр нууцлагдсан)`;
}

/** Name and registration number as the distributor may see them. */
export function endUserForDistributor(q: Pick<SoftwareQuote, "company" | "regNumber" | "orgType"> & Q) {
  return isDisclosed(q)
    ? { name: q.company, regNumber: q.regNumber ?? null, masked: false }
    : { name: maskedEndUser(q), regNumber: null, masked: true };
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Removes anything that identifies the customer from free text the distributor
 * will read: e-mails, phone numbers, web/domain names, and the customer's own
 * name, contact person, registration number and Microsoft domain.
 */
export function scrubForDistributor(
  text: string | null | undefined,
  q: Pick<SoftwareQuote, "company" | "contactName" | "regNumber" | "email" | "msTenant"> & Q
): string {
  if (!text) return "";
  if (isDisclosed(q)) return text;
  let t = text;
  const tenant = q.msTenant && typeof q.msTenant === "object" ? (q.msTenant as { domain?: string }) : {};
  const names = [q.company, q.contactName, q.regNumber, q.email, tenant.domain]
    .filter((x): x is string => !!x && x.trim().length >= 3)
    .map((x) => x.trim());
  // Whole names, then their distinctive words (e.g. "Байгаль орчны газар" inside a longer sentence).
  for (const n of names) t = t.replace(new RegExp(escapeRe(n), "gi"), "[нууцлагдсан]");
  // Distinctive words of the name in any grammatical form (Монгол нөхцөл: «газрын», «Байгалийн»…),
  // and the contact person's given name on its own.
  const GENERIC = /^(ххк|ххн|тбб|нөхөрлөл|газар|компани|байгууллага|төв|сургууль|яам|агентлаг|алба|хороо|групп|llc|ltd|inc)$/i;
  const stems = [
    ...(q.company ?? "").split(/[\s,.()«»"'-]+/).filter((w) => w.length >= 5 && !GENERIC.test(w)).map((w) => w.slice(0, Math.max(4, w.length - 2))),
    ...(q.contactName ?? "").split(/[\s,.]+/).filter((w) => w.length >= 3),
  ];
  for (const st of stems) t = t.replace(new RegExp(`(?<!\\p{L})${escapeRe(st)}\\p{L}*`, "giu"), "[нууцлагдсан]");
  t = t
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[имэйл нууцлагдсан]")
    .replace(/(\+?976[\s-]?)?\b\d{4}[\s-]?\d{4}\b/g, "[утас нууцлагдсан]")
    .replace(/\bhttps?:\/\/\S+/gi, "[холбоос нууцлагдсан]")
    .replace(/\b[\w-]+\.(mn|com|org|net|gov\.mn|edu\.mn|onmicrosoft\.com)\b/gi, "[домэйн нууцлагдсан]");
  return t;
}

/**
 * Only the part of the conversation the distributor was part of: its own
 * messages, ours to it, and the buyer's answers to its questions — never what
 * we wrote to the buyer or the buyer wrote to us.
 */
export function threadForDistributor(thread: ThreadMsg[]): ThreadMsg[] {
  const out: ThreadMsg[] = [];
  let lastAskBy: "distributor" | "nuul" | null = null;
  for (const m of thread) {
    if (m.from === "distributor") {
      out.push(m);
      if (m.to !== "nuul" && m.kind !== "price") lastAskBy = "distributor";
    } else if (m.from === "nuul" && m.to === "distributor") {
      out.push(m);
    } else if (m.from === "nuul" && m.to === "customer") {
      lastAskBy = "nuul";
    } else if (m.from === "customer" && lastAskBy === "distributor") {
      out.push(m);
    }
  }
  return out;
}

/** When the name probably has to be given — shown to the admin as a suggestion, never applied by itself. */
export function disclosureSuggestions(
  q: Pick<SoftwareQuote, "orgType" | "purchaseType" | "requestedItems" | "vendor" | "message">
): string[] {
  const out: string[] = [];
  const items = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  const msCloud = items.some(
    (i) => i.vendor === "microsoft" && /365|azure|teams|exchange|copilot|dynamics|intune|entra/i.test(`${i.product} ${i.edition ?? ""}`)
  );
  if (msCloud) out.push("CSP");
  if (q.orgType && q.orgType !== "COMMERCIAL") out.push("SPECIAL_PRICE");
  if (q.purchaseType === "RENEWAL" || q.purchaseType === "BOTH" || items.some((i) => i.purchase === "RENEWAL")) out.push("RENEWAL");
  return out;
}
