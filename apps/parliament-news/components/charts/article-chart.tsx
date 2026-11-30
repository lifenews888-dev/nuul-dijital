import type { ChartKind } from "../../lib/chart-block";
import type { Datum } from "../../lib/chart";
import { BarChart } from "./bar-chart";
import { LineChart } from "./line-chart";

/**
 * НИЙТЛЭЛ ДОТОРХ ГРАФИК — `[[chart:…]]` блокийн дүрслэл.
 *
 * Нийтийн тал ба онцгой нийтлэл хоёул ҮҮНИЙГ дууддаг. Хоёр тусдаа
 * хувилбар бичвэл эрт орой хэзээ нэгэн цагт зөрнө — нэг нь гарчигтай,
 * нөгөө нь гарчиггүй болж.
 */
export function ArticleChart({
  chart,
  title,
  data,
}: {
  chart: ChartKind;
  title: string | null;
  data: Datum[];
}) {
  return (
    <figure className="achart">
      {title ? <figcaption className="achart-t">{title}</figcaption> : null}

      {chart === "line" ? (
        <LineChart
          values={data.map((d) => d.value)}
          labels={data.map((d) => d.label)}
          height={250}
        />
      ) : (
        <BarChart data={data} height={270} />
      )}
    </figure>
  );
}
