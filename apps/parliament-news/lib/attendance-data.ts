import { cache } from "react";
import { requireTenant } from "./tenant";
import { forTenant } from "./tenant-db";
import type { DayRow } from "./attendance";

/**
 * ИРЦИЙН БҮРТГЭЛИЙН УНШИЛТ.
 *
 * `cache()` нь нэг хүсэлтэд нэг удаа уншина: инфографикийн хуудас нь
 * толгой, дүн, график гурваас нь шаарддаг бөгөөд гурвуулаа нэг
 * жагсаалтаас гарна. Үгүй бол нэг хуудас гурван удаа санд очно —
 * build хийхэд энэ нь холболтыг дуусгаж байсан туршлага бий
 * (`lib/tenant.ts`-ийн тайлбар).
 */

/** Нэг хуудсанд хэт олон мөр гаргахгүй: 2 жилийн ажлын өдөр ≈ 500. */
const MAX_DAYS = 800;

export const sessionDays = cache(async (from?: Date): Promise<DayRow[]> => {
  const tenant = await requireTenant();
  const db = forTenant(tenant.id);

  const rows = await db.sessionDay.findMany({
    where: from ? { date: { gte: from } } : {},
    orderBy: { date: "asc" },
    take: MAX_DAYS,
    select: { date: true, attendance: true, seats: true, status: true },
  });

  return rows;
});

/** Тухайн оны бүртгэл. Жилийн сонголт нь хуудасны хаягаас ирнэ. */
export async function daysOfYear(year: number): Promise<DayRow[]> {
  const all = await sessionDays();
  return all.filter((r) => r.date.getUTCFullYear() === year);
}

/** Бүртгэлтэй жилүүд, шинэхнээс нь. */
export async function recordedYears(): Promise<number[]> {
  const all = await sessionDays();
  const years = new Set(all.map((r) => r.date.getUTCFullYear()));
  return [...years].sort((a, b) => b - a);
}
