/**
 * Read a MONT TECH price quotation pasted from their email into distributor
 * lines. Their table (2026-12) is:
 *
 *   Part number | Item name | Q-ty | Unit price USD (tax incl.) | Total USD | Comments
 *   …
 *   Subtotal / Service fee 1% / TOTAL
 *   "Үнийн санал нэг сарын хугацаанд хүчинтэй. Энэ үнэд НӨАТ болон Гаалийн Татвар багтсан."
 *
 * Copying a table out of Gmail gives tab- or newline-separated cells, and
 * thousands are sometimes split across lines ("6,\n016.79"), so the parser
 * works on the text between one part number and the next rather than on rows.
 *
 * Pure: no I/O, safe on the client.
 */

export type ParsedMontLine = {
  partNumber: string;
  name: string;
  seats: number;
  /** Per seat for the term, USD, tax included — exact when a line total is given. */
  cost: number;
  /** 0 = perpetual (one-time), otherwise months. */
  termMonths: number;
  /** How the term was decided, shown to the admin. */
  termNote: string;
  lineTotal: number | null;
};

export type ParsedMontQuote = {
  lines: ParsedMontLine[];
  /** "Service fee N%" row present in the table. */
  serviceFeePct: number | null;
  /** Distributor's own validity, ISO date (yyyy-mm-dd), when stated. */
  validUntil: string | null;
  /** Prices include VAT/customs (always so for MONT so far). */
  taxIncluded: boolean;
  warnings: string[];
};

// Microsoft CSP part numbers: CFQ7TTC0LGTX-0004-P1YY, DG7GMGF0L4TL-0003, AAA-12345 …
const PART_RE = /\b([A-Z0-9]{3,}(?:-[A-Z0-9]{2,6}){1,3})\b/g;

const MONTHS: Record<string, number> = { "1": 1, "2": 2, "3": 3, "6": 6, "12": 12 };

/** NCE term suffix: P1Y = one year, P3Y = three years, P1M = one month; last letter = billing. */
export function termFromPart(part: string, name: string): { months: number; note: string } {
  const m = part.match(/-P(\d)([YM])([YMT])$/i);
  if (m) {
    const n = Number(m[1]);
    const months = m[2].toUpperCase() === "Y" ? n * 12 : n;
    const billing = m[3].toUpperCase() === "Y" ? "урьдчилж" : m[3].toUpperCase() === "M" ? "сар бүр" : "";
    return { months, note: `${part.slice(-4)} → ${months === 1 ? "1 сар" : `${months / 12} жил`}${billing ? `, ${billing} төлөх` : ""}` };
  }
  if (/GGWA|legaliz|get genuine|perpetual|байнгын|OEM|FPP|\bESD\b|LTSC|20(19|21|22|24|25)\b/i.test(name)) {
    return { months: 0, note: "Нэрээс: байнгын (нэг удаагийн) лиценз" };
  }
  const y = name.match(/(\d+)\s*(year|жил)/i);
  if (y && MONTHS[String(Number(y[1]) * 12)]) return { months: Number(y[1]) * 12, note: `Нэрээс: ${y[1]} жил` };
  return { months: 12, note: "Хугацаа тодорхойгүй — 1 жил гэж үзлээ, шалгана уу" };
}

const num = (s: string) => Number(s.replace(/[,\s]/g, ""));

export function parseMontQuote(raw: string, today = new Date()): ParsedMontQuote {
  const warnings: string[] = [];
  // Join numbers broken across lines/cells: "6,\n016.79" → "6,016.79"
  const text = raw.replace(/ /g, " ").replace(/(\d),\s*[\r\n\t]+\s*(\d{3})/g, "$1,$2");

  const stop = text.search(/\bSubtotal\b|\bTOTAL\b|Нийт дүн/i);
  const body = stop > 0 ? text.slice(0, stop) : text;

  const hits = [...body.matchAll(PART_RE)].filter((m) => /\d/.test(m[1]) && /[A-Z]/.test(m[1]));
  const lines: ParsedMontLine[] = [];
  hits.forEach((m, i) => {
    const start = m.index! + m[0].length;
    const end = i + 1 < hits.length ? hits[i + 1].index! : body.length;
    const seg = body.slice(start, end);
    // Cells: trailing purely numeric cells are qty / unit / total; the rest is the name
    // (which may itself contain numbers: "Windows 11 Pro", "Office 2024").
    const cells = seg.split(/[\t\r\n]+/).map((c) => c.trim()).filter(Boolean);
    const isNum = (c: string) => /^\d[\d,]*(\.\d+)?$/.test(c);
    let k = cells.length;
    while (k > 0 && (isNum(cells[k - 1]) || cells[k - 1] === "-")) k--;
    let name = cells.slice(0, k).join(" ").replace(/\s+/g, " ").trim();
    let nums = cells.slice(k).filter(isNum).map(num);
    if (nums.length < 2) {
      // One line separated by spaces: "Name … 70 188.26 13,178.20"
      const t = seg.replace(/\s+/g, " ").trim().match(/^(.*?)\s+(\d+)\s+(\d[\d,]*(?:\.\d+)?)(?:\s+(\d[\d,]*(?:\.\d+)?))?\s*$/);
      if (t) {
        name = t[1].trim();
        nums = [t[2], t[3], t[4]].filter(Boolean).map((x) => num(x as string));
      }
    }
    if (!name || nums.length < 2) {
      warnings.push(`${m[1]}: тоо/үнийг уншиж чадсангүй — гараар оруулна уу`);
      return;
    }
    const seats = Math.round(nums[0]);
    const unit = nums[1];
    const total = nums.length >= 3 ? nums[2] : null;
    // Exact per-seat cost from the line total (MONT rounds the unit price to cents).
    let cost = unit;
    if (total && seats > 0) {
      const exact = total / seats;
      if (Math.abs(exact - unit) < 0.05) cost = Math.round(exact * 10000) / 10000;
      else warnings.push(`${m[1]}: нэгж үнэ × тоо (${(unit * seats).toFixed(2)}) нийт дүнтэй (${total}) таарахгүй байна`);
    }
    const term = termFromPart(m[1], name);
    lines.push({ partNumber: m[1], name, seats, cost, termMonths: term.months, termNote: term.note, lineTotal: total });
  });

  const fee = text.match(/Service fee\s*(\d+(?:\.\d+)?)\s*%/i);

  let validUntil: string | null = null;
  const v = text.match(/(нэг|хоёр|гурав|\d+)\s*(сар|хоног|өдөр)[а-яөү]*\s*(?:ын|ийн)?\s*хугацаа[а-яөү]*\s*хүчинтэй/i);
  if (v) {
    const word: Record<string, number> = { нэг: 1, хоёр: 2, гурав: 3 };
    const n = word[v[1].toLowerCase()] ?? Number(v[1]);
    const spec = text.match(/(\d{1,2})\/(\d{1,2})\/(20\d{2})/); // m/d/yyyy, "Date of specification"
    const from = spec ? new Date(Number(spec[3]), Number(spec[1]) - 1, Number(spec[2])) : today;
    const d = new Date(from);
    if (/сар/i.test(v[2])) d.setMonth(d.getMonth() + n);
    else d.setDate(d.getDate() + n);
    validUntil = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  if (!lines.length) warnings.push("Бүтээгдэхүүний код (part number) олдсонгүй — хүснэгтийг бүтнээр нь хуулна уу");

  return {
    lines,
    serviceFeePct: fee ? Number(fee[1]) : null,
    validUntil,
    taxIncluded: /татвар орсон|НӨАТ[^.]*багтсан|tax incl/i.test(text),
    warnings,
  };
}
