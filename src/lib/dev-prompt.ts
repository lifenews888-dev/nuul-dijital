/**
 * Turns a customer's brief into a development prompt the team can hand
 * straight to Claude Code (or a developer), plus a list of what the customer
 * still has to tell us before the prompt is complete.
 *
 * The prompt is only as good as the customer's own words, so the wizard's
 * "describe your system" step (SPEC_FIELDS) is the main input; the checklist
 * shows the admin which of those answers are missing so they can ask for them.
 */

/** Questions the wizard asks; also the headings saved into the brief notes. */
export const SPEC_FIELDS = [
  {
    key: "users",
    label: "Хэн хэрэглэх вэ",
    hint: "Жишээ: худалдан авагч, манай 3 менежер, нярав, админ",
    required: true,
  },
  {
    key: "flows",
    label: "Гол үйлдлүүд — алхам алхмаар",
    hint: "Жишээ: Хэрэглэгч бараа сонгоно → сагсална → QPay-ээр төлнө → менежерт мэдэгдэл очно → хүргэлтийн төлөв шинэчилнэ",
    required: true,
  },
  {
    key: "data",
    label: "Ямар мэдээлэл хадгалах, удирдах вэ",
    hint: "Жишээ: 500 орчим бараа (нэр, үнэ, үлдэгдэл, зураг), захиалга, харилцагч",
    required: true,
  },
  {
    key: "integrations",
    label: "Одоо ашиглаж буй систем, холбох зүйл",
    hint: "Жишээ: Excel-ээр үлдэгдэл хөтөлдөг, И-баримт, Facebook хуудас, нягтлангийн программ",
    required: false,
  },
  {
    key: "mustHave",
    label: "Заавал байх ёстой 3 зүйл",
    hint: "Эхний хувилбарт байхгүй бол ашиглах боломжгүй зүйлс",
    required: true,
  },
  {
    key: "notWanted",
    label: "Хүсэхгүй байгаа, эсвэл одоогийн системийн дургүй зүйл",
    hint: "Жишээ: хэт олон алхамтай бүртгэл, гар утсан дээр эвдэрдэг",
    required: false,
  },
] as const;

export type SpecKey = (typeof SPEC_FIELDS)[number]["key"];
export type Spec = Partial<Record<SpecKey, string>>;

export const SPEC_HEADING = "## Системийн тайлбар (харилцагчийн үгээр)";

/** Serialises the wizard answers into the brief's notes (no schema change). */
export function specToNotes(spec: Spec): string {
  const lines = SPEC_FIELDS.filter((f) => spec[f.key]?.trim()).map((f) => `### ${f.label}\n${spec[f.key]!.trim().replace(/\n{2,}/g, "\n")}`);
  return lines.length ? `${SPEC_HEADING}\n${lines.join("\n")}` : "";
}

/** Reads the answers back out of the notes; the rest of the notes is returned too. */
export function parseSpec(notes: string | null | undefined): { spec: Spec; rest: string } {
  const spec: Spec = {};
  if (!notes) return { spec, rest: "" };
  const start = notes.indexOf(SPEC_HEADING);
  if (start < 0) return { spec, rest: notes.trim() };
  const before = notes.slice(0, start);
  const body = notes.slice(start + SPEC_HEADING.length);
  // The spec block ends at the first line that is not part of a ### section
  // and comes after a blank line, or at the end; the wizard always writes it first.
  const parts = body.split(/\n### /);
  let tail = "";
  parts.slice(1).forEach((chunk, i, arr) => {
    const nl = chunk.indexOf("\n");
    const label = (nl < 0 ? chunk : chunk.slice(0, nl)).trim();
    let value = nl < 0 ? "" : chunk.slice(nl + 1);
    if (i === arr.length - 1) {
      const split = value.split(/\n\n/);
      value = split[0];
      tail = split.slice(1).join("\n\n");
    }
    const field = SPEC_FIELDS.find((f) => f.label === label);
    if (field) spec[field.key] = value.trim();
  });
  return { spec, rest: [before.trim(), tail.trim()].filter(Boolean).join("\n\n") };
}

type BriefForPrompt = {
  name: string;
  company?: string | null;
  services: string[];
  projectTypes: string[];
  about: string;
  goal: string;
  audience?: string | null;
  pages: string[];
  features: string[];
  needsAuth?: boolean | null;
  domainStatus?: string | null;
  domainName?: string | null;
  hosting?: boolean | null;
  hasLogo?: boolean | null;
  colors?: string | null;
  references: string[];
  timeline?: string | null;
  budget?: string | null;
  notes?: string | null;
};

export type PromptGap = { label: string; question: string };

/** What the customer still has to answer before we can build from the prompt. */
export function promptGaps(b: BriefForPrompt): PromptGap[] {
  const { spec } = parseSpec(b.notes);
  const gaps: PromptGap[] = [];
  for (const f of SPEC_FIELDS) {
    if (f.required && !spec[f.key]?.trim()) gaps.push({ label: f.label, question: `${f.label}? (${f.hint})` });
  }
  if (!b.about.trim()) gaps.push({ label: "Бизнесийн танилцуулга", question: "Танай бизнес юу хийдэг, хэнд үйлчилдэг вэ?" });
  if (!b.references.length) gaps.push({ label: "Жишээ сайт", question: "Таалагддаг 1–2 сайт, апп-ын холбоос?" });
  if (b.hasLogo == null) gaps.push({ label: "Лого", question: "Лого, брэндийн өнгө бэлэн үү?" });
  if (!b.colors && b.hasLogo !== false) gaps.push({ label: "Өнгө, хэв маяг", question: "Ямар өнгө, ямар мэдрэмжтэй байвал таалагдах вэ?" });
  return gaps;
}

const list = (xs: string[]) => (xs.length ? xs.map((x) => `- ${x}`).join("\n") : "- (тодорхойгүй)");
const yn = (v: boolean | null | undefined) => (v === true ? "тийм" : v === false ? "үгүй" : "тодорхойгүй");

/** The prompt itself, in Mongolian, structured the way Claude Code works best. */
export function buildDevPrompt(b: BriefForPrompt): string {
  const { spec, rest } = parseSpec(b.notes);
  const gaps = promptGaps(b);
  const s = (k: SpecKey) => spec[k]?.trim() || "(харилцагч хариулаагүй — тодруулах)";

  return `# Төсөл: ${b.company || b.name} — ${b.services.join(" + ") || "вэб шийдэл"}

Чи Нүүл Дижитал ХХК-ийн ахлах хөгжүүлэгч. Доорх харилцагчийн шаардлагаар ажиллах систем хий.
Харилцагчийн хэлснээс давж функц нэмэхгүй; тодорхойгүй зүйлийг таамаглахын оронд "Нээлттэй асуулт" хэсэгт бич.

## Бизнес ба зорилго
- Харилцагч: ${b.company || b.name}
- Бизнес: ${b.about || "(тодруулах)"}
- Салбар: ${b.audience || "(тодруулах)"}
- Гол зорилго: ${b.goal || "(тодруулах)"}
- Эхлэл: ${b.projectTypes.join(", ") || "тодорхойгүй"}

## Хэрэглэгчид ба эрх
${s("users")}
- Бүртгэл/нэвтрэлт: ${yn(b.needsAuth)}

## Гол үйлдлүүд (user flow)
${s("flows")}

## Өгөгдөл
${s("data")}

## Функцууд (1-р үе шат)
${list(b.features)}

Заавал байх ёстой:
${s("mustHave")}

${b.pages.length ? `## Хуудаснууд\n${list(b.pages)}\n\n` : ""}## Холболт ба одоогийн систем
${s("integrations")}

## Дизайн
- Лого бэлэн: ${yn(b.hasLogo)}
- Өнгө/хэв маяг: ${b.colors || "тодруулах"}
- Жишээ сайт: ${b.references.length ? b.references.join(", ") : "өгөөгүй"}
- Хүсэхгүй зүйл: ${spec.notWanted?.trim() || "дурдаагүй"}

## Дэд бүтэц
- Домэйн: ${b.domainStatus ?? "тодорхойгүй"}${b.domainName ? ` (${b.domainName})` : ""}
- Хостинг бидэнд хэрэгтэй: ${yn(b.hosting)}

## Хугацаа, төсөв
- Хугацаа: ${b.timeline || "тодорхойгүй"}
- Төсөв: ${b.budget || "тодорхойгүй"}
${rest ? `\n## Нэмэлт тэмдэглэл\n${rest}\n` : ""}
## Техникийн шаардлага
- Next.js (App Router) + TypeScript + Tailwind, Prisma + PostgreSQL
- Монгол хэл үндсэн, гар утсанд бүрэн тохирсон
- Админ самбараас бүх агуулгыг удирддаг
${b.features.some((f) => f.includes("QPay")) ? "- QPay төлбөр, төлбөрийн баталгаажуулалт webhook-оор\n" : ""}${b.features.some((f) => f.includes("И-баримт")) ? "- И-баримт (ebarimt) холболт\n" : ""}
## Ажлын дараалал
1. Эхлээд өгөгдлийн загвар (schema) ба хуудасны бүтцийг санал болгож баталгаажуул.
2. Дараа нь гол user flow-г эхнээс нь дуустал ажилладаг болго.
3. Үлдсэн функцийг нэг нэгээр нэм, тус бүрийг шалгаж байж дараагийнх руу шил.
${gaps.length ? `\n## Нээлттэй асуулт (харилцагчаас авах)\n${gaps.map((g) => `- ${g.question}`).join("\n")}\n` : ""}`;
}
