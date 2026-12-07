import { db } from "@/lib/db";

/**
 * When the buyer opened their quotation page — through raw SQL, like
 * requestProfile: the columns stay out of the Prisma model so a database
 * without the migration never breaks the licence-request pages.
 *
 * The columns are added on first use if missing (ADD COLUMN IF NOT EXISTS —
 * adds nullable/defaulted columns only, never touches existing data), so the
 * feature works on deploy without a manual migration step.
 */
export type QuoteViews = { count: number; first: Date | null; last: Date | null };

const ENSURE = [
  `ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "quoteViewCount" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "quoteFirstViewedAt" TIMESTAMP(3)`,
  `ALTER TABLE "SoftwareQuote" ADD COLUMN IF NOT EXISTS "quoteLastViewedAt" TIMESTAMP(3)`,
];

const missingColumn = (err: unknown) => /quoteViewCount|quoteFirstViewedAt|quoteLastViewedAt|42703|does not exist/i.test(String(err));

async function ensureColumns(): Promise<void> {
  for (const sql of ENSURE) await db.$executeRawUnsafe(sql);
}

/** Count one buyer view of the quotation with this access token. Never throws. */
export async function recordQuoteView(token: string): Promise<boolean> {
  if (!process.env.DATABASE_URL) return false;
  const run = () =>
    db.$executeRaw`UPDATE "SoftwareQuote"
      SET "quoteViewCount" = "quoteViewCount" + 1,
          "quoteFirstViewedAt" = COALESCE("quoteFirstViewedAt", NOW()),
          "quoteLastViewedAt" = NOW()
      WHERE "accessToken" = ${token}`;
  try {
    return (await run()) > 0;
  } catch (err) {
    if (!missingColumn(err)) {
      console.error("[quote-view]", err);
      return false;
    }
    try {
      await ensureColumns();
      return (await run()) > 0;
    } catch (err2) {
      console.error("[quote-view]", err2);
      return false;
    }
  }
}

type Row = { id: string; quoteViewCount: number | null; quoteFirstViewedAt: Date | null; quoteLastViewedAt: Date | null };

/** Views for several requests at once; requests never opened (or an unmigrated database) map to nothing. */
export async function loadQuoteViews(ids: string[]): Promise<Map<string, QuoteViews>> {
  const out = new Map<string, QuoteViews>();
  if (!process.env.DATABASE_URL || !ids.length) return out;
  try {
    const rows = await db.$queryRaw<Row[]>`SELECT "id", "quoteViewCount", "quoteFirstViewedAt", "quoteLastViewedAt"
      FROM "SoftwareQuote" WHERE "id" = ANY(${ids})`;
    for (const r of rows) {
      if (r.quoteViewCount && r.quoteViewCount > 0) {
        out.set(r.id, { count: r.quoteViewCount, first: r.quoteFirstViewedAt, last: r.quoteLastViewedAt });
      }
    }
  } catch {
    /* columns not there yet: nothing has been viewed */
  }
  return out;
}

export async function loadQuoteView(id: string): Promise<QuoteViews | null> {
  return (await loadQuoteViews([id])).get(id) ?? null;
}

/** "12/07 14:05" in Ulaanbaatar time — built by hand: the mn-MN locale prints months as Roman numerals. */
const ubTime = (d: Date) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ulaanbaatar", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(d)
      .map((x) => [x.type, x.value])
  );
  return `${p.month}/${p.day} ${p.hour}:${p.minute}`;
};

/** "Харилцагч нээсэн · 3 удаа · сүүлд 12/07 14:05" or "Харилцагч нээгээгүй". */
export function quoteViewLabel(v: QuoteViews | null | undefined): string {
  if (!v || v.count <= 0) return "Харилцагч нээгээгүй";
  return `Харилцагч нээсэн · ${v.count} удаа${v.last ? ` · сүүлд ${ubTime(v.last)}` : ""}`;
}
