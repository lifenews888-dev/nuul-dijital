import { Fragment } from "react";

import type { TlModel } from "../../lib/timeline-scale";

/**
 * Нүүрний доод талын цагийн шугам — artifact-ийн `buildTl()` (index.html:781).
 *
 * Өмнө нь шугам нь ҮРГЭЛЖ нэг жил, 12 сарын шошготой байв. Гэтэл hero
 * дээрх мэдээ ихэвчлэн нэг долоо хоногийнх: бүх цэг нэг пикселд овоорч,
 * шугам уншигчид юу ч хэлэхгүй байлаа. Мөн өмнөх оны мэдээ нь энэ оны
 * шугам дээр өөрийн сард буудаг тул энэ оных мэт харагддаг байв. Одоо
 * хуваарь нь мэдээнийхээ бодит хугацаанд тохирно (`lib/timeline-scale.ts`).
 *
 * Серверийн компонент: зураас, шошго, цэг бүр өөрчлөгдөхгүй тул HTML-д
 * шууд ирнэ. Зөвхөн хөдөлж байгаа `#dot`-ийн байрлалыг `Shelf3D`-ийн
 * кадрын давталт бичнэ.
 *
 * `aria-hidden`: шугам нь хараалын хэрэгсэл. `#hit` дээр дарж мэдээ солих нь
 * зөвхөн хулганд — гар, дэлгэц уншигчид тавиурын сум товч ба `.arr` товчнууд
 * ижил үйлдлийг хүртээмжтэйгээр өгнө.
 */
export function Timeline({ model }: { model: TlModel }) {
  const pct = (f: number) => `${f * 100}%`;

  return (
    <div className="tl" id="tl" aria-hidden="true">
      <div className="ln" />
      <div id="tks">
        {Array.from({ length: model.ticks + 1 }, (_, w) => (
          <div
            className="tk"
            key={`w${w}`}
            style={{ left: pct(w / model.ticks), height: 7, opacity: 0.4 }}
          />
        ))}
        {model.marks.map((m, i) => (
          <Fragment key={`m${i}`}>
            <div
              className="tk"
              style={{ left: pct(m.fraction), height: 13, opacity: 0.75 }}
            />
            {/*
              `odd` нь шошгыг доош шилжүүлж давхцахаас сэргийлнэ (artifact).
              Шошго олон байх тусам энэ ээлжлэлт чухал.
            */}
            <div
              className={`ty${i === 0 ? " first" : ""}${i % 2 ? " odd" : ""}`}
              style={{ left: pct(m.fraction) }}
            >
              {m.label}
            </div>
          </Fragment>
        ))}
        {model.events.map((f, i) => (
          <div className="ev" key={`e${i}`} style={{ left: pct(f) }} />
        ))}
      </div>
      <div className="dot" id="dot" />
      <div className="hit" id="hit" />
    </div>
  );
}
