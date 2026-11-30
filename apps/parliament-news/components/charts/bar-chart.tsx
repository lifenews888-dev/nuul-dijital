import { bars, axisTicks, niceCeil, type Datum } from "../../lib/chart";

/**
 * БАГАНАН ГРАФИК — сервер дээр бэлэн зурагдсан SVG.
 *
 * JavaScript БАЙХГҮЙ. Уншигчийн утас руу нэг ч килобайт графикийн сан
 * явахгүй, график нь HTML-тэй хамт ирнэ — гүйлгэж өнгөрөхөөс өмнө
 * бэлэн болно.
 *
 * ХУЛГАНА ТУЛГАХАД: багана бүр `<title>` агуулна — хөтөч өөрөө
 * бөмбөлөг гаргана, бид сонсогч бичихгүй. CSS нь өнгийг нь өөрчилнө.
 * Хүрэлцэх дэлгэц дээр `<title>` нь гарахгүй тул утга нь баганын дээр
 * шууд бичигдсэн байх ёстой — тийм учраас `showValues`.
 */

export type BarChartProps = {
  data: Datum[];
  /** Хэмжээсгүй бол өгөгдлөөс өөрөө гаргана. */
  max?: number;
  /** Тэнхлэгийн доорх нэгжийн тайлбар. */
  unit?: string;
  /** Баганын дээр тоо бичих эсэх. 20-оос олон багана бол нягт болно. */
  showValues?: boolean;
  /** Онцгой утгын босго — түүнээс доош улбар шар болно. */
  warnBelow?: number;
  height?: number;
  className?: string;
};

/* viewBox-ийн нэгжүүд. Хуудасны өргөн нь CSS-ээр тодорхойлогдоно. */
const W = 1000;
const PAD_L = 54;
const PAD_R = 8;
const PAD_T = 16;
const LABEL_H = 26;

export function BarChart({
  data,
  max,
  unit,
  showValues = true,
  warnBelow,
  height = 300,
  className,
}: BarChartProps) {
  const top = max ?? niceCeil(Math.max(0, ...data.map((d) => d.value)));
  const plotW = W - PAD_L - PAD_R;
  const plotH = height - PAD_T - LABEL_H;

  const geo = bars(data, { width: plotW, height: plotH, gap: plotW / data.length / 4, max: top });
  const ticks = axisTicks(top, 4);

  /** Нягт үед шошгыг сийрэгжүүлнэ — давхцсан текст нь тооноос дор. */
  const every = data.length > 16 ? Math.ceil(data.length / 12) : 1;

  return (
    <figure className={`chart ${className ?? ""}`}>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" className="chart-svg">
        {/* Хэмжээсийн шугамууд — өгөгдлийн АРД */}
        {ticks.map((t) => {
          const y = PAD_T + plotH - (t / top) * plotH;
          return (
            <g key={t}>
              <line className="chart-grid" x1={PAD_L} x2={W - PAD_R} y1={y} y2={y} />
              <text className="chart-tick" x={PAD_L - 10} y={y + 4} textAnchor="end">
                {Math.round(t)}
              </text>
            </g>
          );
        })}

        {geo.map((b, i) => {
          const warn = warnBelow !== undefined && b.value < warnBelow;
          return (
            <g key={i} className={`chart-bar${warn ? " warn" : ""}`}>
              <rect x={PAD_L + b.x} y={PAD_T + b.y} width={b.w} height={b.h} rx={2}>
                {/*
                  ЗААВАЛ НЭГ МӨР: React нь `<title>`-ийн хүүхдийг
                  массив байхыг зөвшөөрдөггүй — хөтөч түүнийг нэг
                  текст болгон уншдаг тул.
                */}
                <title>{`${b.label}: ${b.value}${unit ? ` ${unit}` : ""}`}</title>
              </rect>

              {showValues && data.length <= 16 ? (
                <text
                  className="chart-value"
                  x={PAD_L + b.x + b.w / 2}
                  y={PAD_T + b.y - 5}
                  textAnchor="middle"
                >
                  {b.value}
                </text>
              ) : null}

              {i % every === 0 ? (
                <text
                  className="chart-label"
                  x={PAD_L + b.x + b.w / 2}
                  y={height - 8}
                  textAnchor="middle"
                >
                  {b.label}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Доод тэнхлэг */}
        <line className="chart-axis" x1={PAD_L} x2={W - PAD_R} y1={PAD_T + plotH} y2={PAD_T + plotH} />

        {/* Онцгой босго — тасархай улаан шугам */}
        {warnBelow !== undefined ? (
          <line
            className="chart-threshold"
            x1={PAD_L}
            x2={W - PAD_R}
            y1={PAD_T + plotH - (warnBelow / top) * plotH}
            y2={PAD_T + plotH - (warnBelow / top) * plotH}
          />
        ) : null}
      </svg>
    </figure>
  );
}
