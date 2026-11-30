import { linePoints, polyline, axisTicks, niceCeil } from "../../lib/chart";

/**
 * ШУГАМАН ГРАФИК — чиг хандлага харуулахад.
 *
 * Баганан нь «аль нь их вэ» гэсэн асуултад, шугаман нь «юу өөрчлөгдөж
 * байна вэ» гэсэн асуултад хариулдаг. Ирцийн сарын явцад хоёр дахь нь
 * тохирно.
 */

export type LineChartProps = {
  values: number[];
  labels: string[];
  max?: number;
  unit?: string;
  height?: number;
  /** Доогуур нь будах эсэх — нэг цувааны хувьд хандлагыг тодруулна. */
  fill?: boolean;
  className?: string;
};

const W = 1000;
const PAD_L = 54;
const PAD_R = 14;
const PAD_T = 18;
const LABEL_H = 26;

export function LineChart({
  values,
  labels,
  max,
  unit,
  height = 260,
  fill = true,
  className,
}: LineChartProps) {
  const top = max ?? niceCeil(Math.max(0, ...values));
  const plotW = W - PAD_L - PAD_R;
  const plotH = height - PAD_T - LABEL_H;

  const pts = linePoints(values, { width: plotW, height: plotH, max: top });
  const moved = pts.map((p) => ({ x: p.x + PAD_L, y: p.y + PAD_T }));
  const ticks = axisTicks(top, 4);

  const every = values.length > 14 ? Math.ceil(values.length / 10) : 1;

  /** Будах талбай: шугамын дор, доод тэнхлэг хүртэл. */
  const area =
    moved.length > 1
      ? `${moved[0].x},${PAD_T + plotH} ${polyline(moved)} ${moved[moved.length - 1].x},${PAD_T + plotH}`
      : "";

  return (
    <figure className={`chart ${className ?? ""}`}>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" className="chart-svg">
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

        {fill && area ? <polygon className="chart-area" points={area} /> : null}
        {moved.length > 1 ? (
          <polyline className="chart-line" points={polyline(moved)} />
        ) : null}

        {moved.map((p, i) => (
          <g key={i} className="chart-dot">
            <circle cx={p.x} cy={p.y} r={4}>
              <title>{`${labels[i]}: ${values[i]}${unit ? ` ${unit}` : ""}`}</title>
            </circle>
            {i % every === 0 ? (
              <text className="chart-label" x={p.x} y={height - 8} textAnchor="middle">
                {labels[i]}
              </text>
            ) : null}
          </g>
        ))}

        <line className="chart-axis" x1={PAD_L} x2={W - PAD_R} y1={PAD_T + plotH} y2={PAD_T + plotH} />
      </svg>
    </figure>
  );
}
