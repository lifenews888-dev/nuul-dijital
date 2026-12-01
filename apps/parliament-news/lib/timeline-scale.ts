import { MONTH_LABELS } from "./timeline";

/**
 * Нүүрний цагийн шугамын ХУВААРЬ — цэвэр тооцоо.
 *
 * Өмнө нь шугам нь ҮРГЭЛЖ нэг жил, 12 сарын шошготой байв. Гэтэл hero
 * дээрх мэдээ ихэвчлэн нэг долоо хоногийнх байдаг: бүх цэг нэг пикселд
 * овоорч, шугам уншигчид юу ч хэлэхгүй. Бас өмнөх оны мэдээ нь энэ оны
 * шугам дээр өөрийн сард буудаг тул энэ оных мэт харагддаг.
 *
 * Одоо шугам нь мэдээнийхээ БОДИТ хугацаанд тохирно: өнөөдрийнх бол
 * цагаар, долоо хоногийнх бол өдрөөр, жилийнх бол сараар. Редакц
 * хүсвэл гараар тогтооно.
 *
 * Бүх тооцоо УЛААНБААТАРЫН цагаар. UTC-ээр бодвол «өдөр» нь орон нутгийн
 * 08:00 цагт солигдоно — Монголын уншигчийн хувьд өдрийн хил нь шөнө
 * дунд байх ёстой.
 */

const UB_OFFSET_MS = 8 * 3_600_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

export type TlScale = "hour" | "day" | "month" | "year";
export type TlChoice = "auto" | TlScale;

export type TlMark = { label: string; fraction: number };

export type TlModel = {
  scale: TlScale;
  /** Хүрээний хил, epoch мс */
  start: number;
  end: number;
  marks: TlMark[];
  /** Жижиг зураасны тоо (component нь `ticks + 1` ширхэг жигд тарааж зурна) */
  ticks: number;
  /** Мэдээ бүрийн байрлал, 0..1 */
  events: number[];
};

/** Шошгоны тоо үүнээс хэтэрвэл сийрэгжүүлнэ — бичвэр давхцана. */
const MAX_MARKS = 13;

/**
 * Хуваарь бүрийн ХАМГИЙН БАГА өргөн.
 *
 * Зорилго нь ЗӨВХӨН нэг агшны бөөгнөрлөөс хамгаалах: нэг минутын
 * өргөнтэй шугам утгагүй. Үүнээс цааш сунгах шалтгаан алга — гурван
 * цагийн зайтай мэдээ бол «өнөөдрийн гол мэдээ бүгд 13-16 цагийн
 * хооронд гарсан» гэсэн ҮНЭН мэдээлэл, түүнийг хиймлээр тэлэх нь
 * цэгүүдийг дахин бөөгнүүлнэ — яг засах гэсэн асуудал маань.
 */
const MIN_SPAN: Record<TlScale, number> = {
  hour: 3 * HOUR,
  day: 3 * DAY,
  month: 92 * DAY,
  year: 3 * 365 * DAY,
};

/** Улаанбаатарын хуанлийн талбарууд */
function ubParts(ms: number) {
  const d = new Date(ms + UB_OFFSET_MS);
  return {
    y: d.getUTCFullYear(),
    m: d.getUTCMonth(),
    d: d.getUTCDate(),
    h: d.getUTCHours(),
  };
}

/** Улаанбаатарын хуанлийн талбаруудаас epoch мс */
function ubMs(y: number, m: number, d: number, h = 0): number {
  return Date.UTC(y, m, d, h) - UB_OFFSET_MS;
}

export function pickScale(dates: Date[]): TlScale {
  if (dates.length === 0) return "day";

  const times = dates.map((d) => d.getTime());
  const span = Math.max(...times) - Math.min(...times);

  if (span <= 2 * DAY) return "hour";
  if (span <= 45 * DAY) return "day";
  if (span <= 400 * DAY) return "month";
  return "year";
}

export function fractionIn(start: number, end: number, d: Date): number {
  const width = end - start;
  /** Тэг өргөнд хуваах нь NaN — бүх цэг алга болно. */
  if (width <= 0) return 0;
  return Math.min(1, Math.max(0, (d.getTime() - start) / width));
}

/** Хуваарийн хилд буулгаж, дээш нь өргөнө */
function snap(min: number, max: number, scale: TlScale): { start: number; end: number } {
  const a = ubParts(min);
  const b = ubParts(max);

  let start: number;
  let end: number;

  if (scale === "hour") {
    start = ubMs(a.y, a.m, a.d, a.h);
    end = ubMs(b.y, b.m, b.d, b.h) + HOUR;
  } else if (scale === "day") {
    start = ubMs(a.y, a.m, a.d);
    end = ubMs(b.y, b.m, b.d) + DAY;
  } else if (scale === "month") {
    start = ubMs(a.y, a.m, 1);
    end = ubMs(b.y, b.m + 1, 1);
  } else {
    start = ubMs(a.y, 0, 1);
    end = ubMs(b.y + 1, 0, 1);
  }

  /*
   * Хамгийн бага өргөнд хүргэнэ. Илүүдлийг ХОЁР ТИЙШ нь тэнцүү хуваана.
   *
   * Эхлээд бүгдийг сүүл рүү нэмдэг байв. Үр дүнд нь шахуу бөөгнөрөл
   * зүүн заханд наалдаж, баруун тал нь хоосон үлдэж, шугам эвдэрсэн мэт
   * харагддаг байв. Голдоо суусан бөөгнөрөл нь санаатай харагдана.
   */
  const need = MIN_SPAN[scale];
  const short = need - (end - start);
  if (short > 0) {
    const half = Math.round(short / 2);
    start -= half;
    end += short - half;
  }

  return { start, end };
}

/** Шошгоны тоог MAX_MARKS дотор багтаана */
function thin(marks: TlMark[]): TlMark[] {
  if (marks.length <= MAX_MARKS) return marks;
  const step = Math.ceil(marks.length / MAX_MARKS);
  return marks.filter((_, i) => i % step === 0);
}

function buildMarks(start: number, end: number, scale: TlScale): TlMark[] {
  const out: TlMark[] = [];
  const at = (ms: number, label: string) => {
    if (ms >= start && ms <= end) out.push({ label, fraction: fractionIn(start, end, new Date(ms)) });
  };

  const a = ubParts(start);

  if (scale === "hour") {
    for (let t = start; t <= end; t += HOUR) {
      const p = ubParts(t);
      at(t, `${p.h}:00`);
    }
  } else if (scale === "day") {
    for (let t = start; t <= end; t += DAY) {
      const p = ubParts(t);
      /** `11.15` — сар нь үргэлж хамт, эс бөгөөс сар дамжихад ойлгомжгүй. */
      at(t, `${p.m + 1}.${p.d}`);
    }
  } else if (scale === "month") {
    for (let i = 0; ; i++) {
      const t = ubMs(a.y, a.m + i, 1);
      if (t > end) break;
      const p = ubParts(t);
      /** 1-р сар нь ОНЫГ заана — жил дамжсан шугам дээр гол тэмдэглэгээ. */
      at(t, p.m === 0 ? String(p.y) : MONTH_LABELS[p.m]);
    }
  } else {
    for (let i = 0; ; i++) {
      const t = ubMs(a.y + i, 0, 1);
      if (t > end) break;
      at(t, String(ubParts(t).y));
    }
  }

  return thin(out);
}

function tickCount(start: number, end: number, scale: TlScale): number {
  const span = end - start;
  const raw =
    scale === "hour"
      ? span / (HOUR / 2)
      : scale === "day"
        ? span / (DAY / 2)
        : scale === "month"
          ? span / (7 * DAY)
          : span / (30 * DAY);
  return Math.round(Math.min(60, Math.max(8, raw)));
}

export function buildTimeline(dates: Date[], want: TlChoice = "auto"): TlModel {
  const scale = want === "auto" ? pickScale(dates) : want;

  const times = dates.map((d) => d.getTime());
  /** Мэдээгүй ч шугам зурагдана: өнөөдрийг төвд нь аваад хоосон хуваарь. */
  const now = Date.now();
  const min = times.length ? Math.min(...times) : now;
  const max = times.length ? Math.max(...times) : now;

  const { start, end } = snap(min, max, scale);

  return {
    scale,
    start,
    end,
    marks: buildMarks(start, end, scale),
    ticks: tickCount(start, end, scale),
    events: dates.map((d) => fractionIn(start, end, d)),
  };
}
