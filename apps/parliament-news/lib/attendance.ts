/**
 * УИХ-ЫН ИРЦИЙН ТҮҮХ — өдөр тутмын бүртгэлээс сар, жилийн дүр зураг.
 *
 * Редакц нүүр хуудасны ирцийн виджетийг өдөр бүр шинэчилдэг. Тэр тоо
 * урьд нь ЗӨВХӨН өнөөдрийнхөөрөө үлдэж, маргааш дарагдаж алга болдог
 * байв. Одоо өдөр бүр нэг мөр болж хадгалагдана — нэг жилийн дараа
 * «чуулганы ирц хэрхэн өөрчлөгдсөн бэ» гэсэн асуултад хариулах өгөгдөл
 * өөрөө хуримтлагдана.
 *
 * Цэвэр функцүүд: өгөгдлийн сангаас уншсан мөрүүдийг л авна.
 */

export type DayRow = {
  date: Date;
  attendance: number;
  seats: number;
  status: string;
};

/**
 * ХУРАЛДСАН эсэх.
 *
 * Завсарлагын өдрийн «ирц 0» нь гишүүд ирээгүй гэсэн үг БИШ — хуралдаан
 * болоогүй гэсэн үг. Хоёрыг ялгахгүй бол амралтын өдрүүд дунджийг
 * доош татаж, «УИХ-ын ирц 40%» гэсэн худал тоо гарна.
 */
function sat(row: DayRow): boolean {
  return row.attendance > 0;
}

/** Хүчинтэй ирц: нийт суудлын талаас нэгээр илүү (УИХ-ын дүрэм). */
export function QUORUM(seats: number): number {
  return Math.floor(seats / 2) + 1;
}

const key = (d: Date) => d.getUTCFullYear() * 100 + (d.getUTCMonth() + 1);

export type MonthStat = {
  year: number;
  month: number;
  /** ХУРАЛДСАН өдрийн тоо. */
  days: number;
  avg: number;
  max: number;
  min: number;
};

export function monthlyStats(rows: DayRow[]): MonthStat[] {
  const buckets = new Map<number, DayRow[]>();

  for (const row of rows) {
    if (!sat(row)) continue;
    const k = key(row.date);
    const list = buckets.get(k);
    if (list) list.push(row);
    else buckets.set(k, [row]);
  }

  return [...buckets.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([k, list]) => {
      const values = list.map((r) => r.attendance);
      return {
        year: Math.floor(k / 100),
        month: k % 100,
        days: list.length,
        avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
        max: Math.max(...values),
        min: Math.min(...values),
      };
    });
}

export type Summary = {
  /** Хуралдсан өдрийн тоо. */
  sittings: number;
  avg: number;
  best: DayRow | null;
  worst: DayRow | null;
  quorumDays: number;
  /** Босго хангасан өдрийн эзлэх хувь, бүхэл тоогоор. */
  quorumRate: number;
};

export function summarize(rows: DayRow[]): Summary {
  const sittings = rows.filter(sat);

  if (sittings.length === 0) {
    return { sittings: 0, avg: 0, best: null, worst: null, quorumDays: 0, quorumRate: 0 };
  }

  let best = sittings[0];
  let worst = sittings[0];
  let sum = 0;
  let quorumDays = 0;

  for (const row of sittings) {
    sum += row.attendance;
    if (row.attendance > best.attendance) best = row;
    if (row.attendance < worst.attendance) worst = row;
    if (row.attendance >= QUORUM(row.seats)) quorumDays++;
  }

  return {
    sittings: sittings.length,
    avg: Math.round(sum / sittings.length),
    best,
    worst,
    quorumDays,
    quorumRate: Math.round((quorumDays / sittings.length) * 100),
  };
}
