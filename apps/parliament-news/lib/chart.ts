/**
 * ГРАФИКИЙН ГЕОМЕТР — цэвэр функцүүд, SVG биш.
 *
 * ЯАГААД ТУСДАА ВЭ: сайт дээрх бүх инфографик серверээс бэлэн зурагдсан
 * SVG болж ирнэ. JavaScript-ийн сан (Chart.js, Recharts) нь хоёр зүйл
 * авчирна: уншигчийн утас руу 50-200 КБ код, ба график нь JS ачаалагдах
 * хүртэл ХООСОН байх хором. Мэдээний хуудсанд тэр хоромд уншигч аль
 * хэдийн гүйлгэж өнгөрсөн байдаг.
 *
 * Тооцоолол нь энд, зураг нь `components/charts/`-д. Ингэснээр геометр
 * нь тесттэй болж, дүрслэл нь зөвхөн SVG-ийн шинж чанар болно.
 *
 * Бүх хэмжээс нь «хэрэглэгчийн нэгж» (viewBox) — пиксел БИШ. SVG нь
 * өөрөө хуудасны өргөнд тохируулж томруулна.
 */

export type Datum = { label: string; value: number };

/**
 * Дээд хязгаарыг «дугуй» тоо болгоно: 98 → 100, 126 → 150.
 *
 * Тэнхлэг дээр 126 гэсэн тоо бичигдэх нь тэнхлэг биш, өгөгдөл мэт
 * уншигдана. Дугуй тоо нь уншигчид харьцуулах тулгуур өгдөг.
 */
export function niceCeil(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;

  const mag = 10 ** Math.floor(Math.log10(value));
  const norm = value / mag;

  /**
   * 1, 1.5, 2, 2.5, 3, 4, 5, 10 — хүний тоолж дассан алхмууд.
   *
   * 3 ба 4 нь зайг хэмнэнэ: тэдгүйгээр 28.9 тэрбум нь 50 хүртэл
   * сунасан тэнхлэг авч, график нь хайрцгийнхаа хагасыг хоосон
   * үлдээж байв.
   *
   * 1.5 нь ЭНЭ сайтад зайлшгүй: УИХ 126 суудалтай бөгөөд түүнгүйгээр
   * ирцийн тэнхлэг 200 хүртэл сунаж, багана бүр хайрцгийн хагасыг ч
   * дүүргэхгүй — өдрүүдийн хоорондын ялгаа нүдэнд үл мэдэгдэх болно.
   */
  for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 10]) {
    if (norm <= step + 1e-9) return step * mag;
  }
  return 10 * mag;
}

/** Тэгээс дээд хүртэлх жигд хуваалтууд. */
export function axisTicks(max: number, count = 4): number[] {
  const out: number[] = [];
  for (let i = 0; i <= count; i++) out.push((max / count) * i);
  return out;
}

/* ───────────────────────────── баганан график ───────────────────────── */

export type BarBox = {
  width: number;
  height: number;
  /** Багана хоорондын зай, хэрэглэгчийн нэгжээр. */
  gap: number;
  max: number;
};

export type Bar = {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  value: number;
};

/**
 * Тэг утгын ХАМГИЙН БАГА өндөр.
 *
 * Тэг нь огт зурагдахгүй бол уншигч «өгөгдөл байхгүй» гэж уншина — тэр
 * хоёр нь ӨӨР зүйл. Чуулган хуралдаагүй өдөр ба ирц бүртгээгүй өдөр
 * хоёрыг ялгах ёстой: эхнийх нь нимгэн зураас, хоёр дахь нь багана
 * огт байхгүй (дуудагч тэр өдрийг жагсаалтад оруулахгүй).
 */
const MIN_BAR = 1.5;

export function bars(data: Datum[], box: BarBox): Bar[] {
  if (data.length === 0) return [];

  const slot = box.width / data.length;
  const w = Math.max(slot - box.gap, 0.5);
  const max = box.max > 0 ? box.max : 1;

  return data.map((d, i) => {
    const ratio = Math.min(Math.max(d.value, 0) / max, 1);
    const h = Math.max(ratio * box.height, MIN_BAR);
    return {
      x: i * slot + (slot - w) / 2,
      y: box.height - h,
      w,
      h,
      label: d.label,
      value: d.value,
    };
  });
}

/* ───────────────────────────── шугаман график ───────────────────────── */

export type LineBox = { width: number; height: number; max: number };
export type Point = { x: number; y: number };

export function linePoints(values: number[], box: LineBox): Point[] {
  if (values.length === 0) return [];

  /** Нэг цэг нь тэгд хуваагдахгүй — зүүн ирмэгт зогсоно. */
  const step = values.length > 1 ? box.width / (values.length - 1) : 0;
  const max = box.max > 0 ? box.max : 1;

  return values.map((v, i) => ({
    x: i * step,
    y: box.height - Math.min(Math.max(v, 0) / max, 1) * box.height,
  }));
}

/** SVG-ийн `points` шинж чанарын мөр. */
export function polyline(points: Point[]): string {
  return points.map((p) => `${round(p.x)},${round(p.y)}`).join(" ");
}

/** Хоёр оронтой хүртэл — SVG-д илүү орон нь зөвхөн файлыг томсгоно. */
function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/* ───────────────────────────── огнооны нэрс ────────────────────────── */

export function monthName(month: number): string {
  return `${month}-р сар`;
}

export const MONTHS_SHORT = Array.from({ length: 12 }, (_, i) => `${i + 1}`);
