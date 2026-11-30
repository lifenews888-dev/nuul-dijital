import type { Metadata } from "next";
import Link from "next/link";
import { daysOfYear, recordedYears } from "../../../lib/attendance-data";
import { monthlyStats, summarize, QUORUM } from "../../../lib/attendance";
import { monthName } from "../../../lib/chart";
import { mnNumericDate } from "../../../lib/format";
import { BarChart } from "../../../components/charts/bar-chart";
import { LineChart } from "../../../components/charts/line-chart";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "УИХ-ын чуулганы ирц — тоогоор",
  description:
    "Улсын Их Хурлын нэгдсэн хуралдааны ирцийн өдөр тутмын бүртгэл, сарын дундаж, " +
    "хүчинтэй ирцийн босго хангасан өдрүүд.",
};

type Params = { searchParams: { on?: string } };

/**
 * ИРЦИЙН ИНФОГРАФИК.
 *
 * Редакц нүүрний виджетийг өдөр бүр шинэчилдэг ба тэр бүрд нэг мөр
 * хадгалагдана (`studio-admin.ts`-ийн `live`). Энэ хуудас нь тэр
 * хуримтлалыг эргүүлж уншигчид өгнө: нэг өдрийн тоо биш, сар, жилийн
 * дүр зураг.
 *
 * ШИНЭ ӨГӨГДӨЛ ХЭРЭГГҮЙ: сэтгүүлч нэмэлт ажил хийхгүй, түүх нь
 * өөрөө ургана.
 */
export default async function AttendancePage({ searchParams }: Params) {
  const years = await recordedYears();
  const asked = Number(searchParams.on);
  const year = years.includes(asked) ? asked : (years[0] ?? new Date().getUTCFullYear());

  const days = await daysOfYear(year);
  const sum = summarize(days);
  const months = monthlyStats(days);

  /** Сүүлийн хуралдсан өдрүүд — сарын явцыг шугамаар. */
  const recent = days.filter((d) => d.attendance > 0).slice(-30);
  const seats = days[0]?.seats ?? 126;

  return (
    <article className="infg">
      <header className="infg-head">
        <p className="infg-kick">Инфографик · Нэгдсэн хуралдаан</p>
        <h1 className="infg-h1">УИХ-ын чуулганы ирц, {year} он</h1>
        <p className="infg-sub">
          Нэгдсэн хуралдаан бүрийн ирцийг өдөр бүр бүртгэж, сар жилээр нь эмхэтгэв. Хуралдаан
          болоогүй өдрүүд дундажид ороогүй.
        </p>
      </header>

      {sum.sittings === 0 ? (
        <p className="infg-empty">
          {year} оны бүртгэл хараахан алга. Редакц нэгдсэн хуралдааны ирцийг оруулмагц энэ
          хуудас өөрөө дүүрнэ.
        </p>
      ) : (
        <>
          <section className="infg-nums">
            <div className="infg-num">
              <b>{sum.avg}</b>
              <span>Дундаж ирц</span>
              <em>{seats} суудлаас</em>
            </div>
            <div className="infg-num">
              <b>{sum.sittings}</b>
              <span>Хуралдсан өдөр</span>
              <em>{year} онд</em>
            </div>
            <div className="infg-num">
              <b>{sum.quorumRate}%</b>
              <span>Хүчинтэй ирэлттэй</span>
              <em>
                {sum.quorumDays} өдөр {QUORUM(seats)}+ ирцтэй
              </em>
            </div>
            <div className="infg-num">
              <b>{sum.best?.attendance ?? 0}</b>
              <span>Хамгийн өндөр</span>
              <em>{sum.best ? mnNumericDate(sum.best.date) : "—"}</em>
            </div>
            <div className="infg-num">
              <b>{sum.worst?.attendance ?? 0}</b>
              <span>Хамгийн бага</span>
              <em>{sum.worst ? mnNumericDate(sum.worst.date) : "—"}</em>
            </div>
          </section>

          <section className="infg-sec">
            <h2 className="infg-h2">Сарын дундаж ирц</h2>
            <p className="infg-note">
              Багана бүр тухайн сард хуралдсан өдрүүдийн дундаж. Тасархай улаан шугам нь
              хүчинтэй ирцийн босго — {QUORUM(seats)} гишүүн.
            </p>
            <BarChart
              data={months.map((m) => ({ label: monthName(m.month), value: m.avg }))}
              max={seats}
              unit="гишүүн"
              warnBelow={QUORUM(seats)}
              height={320}
            />
          </section>

          {recent.length > 1 ? (
            <section className="infg-sec">
              <h2 className="infg-h2">Сүүлийн {recent.length} хуралдааны явц</h2>
              <p className="infg-note">
                Өдөр бүрийн ирц. Цэг дээр хулгана тулгахад яг тоо, огноо нь гарна.
              </p>
              <LineChart
                values={recent.map((d) => d.attendance)}
                labels={recent.map((d) => mnNumericDate(d.date).slice(5))}
                max={seats}
                unit="гишүүн"
                height={280}
              />
            </section>
          ) : null}

          {months.length > 0 ? (
            <section className="infg-sec">
              <h2 className="infg-h2">Сар бүрийн хамгийн өндөр ба хамгийн бага</h2>
              <p className="infg-note">
                Нэг сарын дотор ирц хэр хэлбэлзсэнийг харуулна. Зөрүү нь том байх тусам
                хуралдааны ирц тогтворгүй байсан гэсэн үг.
              </p>
              <BarChart
                data={months.map((m) => ({ label: monthName(m.month), value: m.max - m.min }))}
                unit="гишүүний зөрүү"
                height={240}
              />
            </section>
          ) : null}
        </>
      )}

      {years.length > 1 ? (
        <nav className="infg-sec" aria-label="Жил сонгох">
          <h2 className="infg-h2">Бусад жил</h2>
          <p className="infg-note">
            {years.map((y) => (
              <span key={y}>
                {y === year ? (
                  <b>{y}</b>
                ) : (
                  <Link href={`/irts?on=${y}`}>{y}</Link>
                )}{" "}
              </span>
            ))}
          </p>
        </nav>
      ) : null}

      <footer className="infg-foot">
        Эх сурвалж: Parliament News-ийн редакц нэгдсэн хуралдаан бүрийн ирцийг УИХ-ын албан
        ёсны мэдээллээр бүртгэв. Тоо нь хуралдаан эхлэх үеийн бүртгэл бөгөөд өдрийн явцад
        өөрчлөгдсөн байж болно. Алдаа байвал{" "}
        <Link href="/ads">редакцад мэдэгдэнэ үү</Link>.
      </footer>
    </article>
  );
}
