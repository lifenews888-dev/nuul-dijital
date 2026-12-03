import type { RequestedItem } from "@/data/license-guide";

/**
 * The licence term a buyer asked for, in months (0 = perpetual), read from the
 * request's own wording. Used to prefill nothing on the distributor page (they
 * must choose) and to refuse auto-sending a quote whose term differs.
 */
export function termFromText(m?: string | null): number | null {
  if (!m) return null;
  const t = m.toLowerCase();
  if (t.includes("байнгын") || t.includes("perpetual") || t.includes("нэг удаагийн")) return 0;
  if (t.includes("3 жил")) return 36;
  if (t.includes("2 жил")) return 24;
  if (t.includes("сар")) return 1;
  if (t.includes("жил")) return 12;
  return null;
}

export function requestedTerms(q: { requestedItems?: unknown; term?: string | null }): (number | null)[] {
  const items = Array.isArray(q.requestedItems) ? (q.requestedItems as RequestedItem[]) : [];
  return items.length ? items.map((r) => termFromText(r.model)) : [termFromText(q.term)];
}
