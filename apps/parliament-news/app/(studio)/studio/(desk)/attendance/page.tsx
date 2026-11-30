import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStudio } from "../../../../../lib/studio-session";
import { canEditSettings } from "../../../../../lib/permissions";
import { forTenant } from "../../../../../lib/tenant-db";
import { SEATS, SESSION_STATUSES } from "../../../../../lib/live-input";
import { ubToday } from "../../../../../lib/format";
import { summarize, monthlyStats } from "../../../../../lib/attendance";
import { AttendanceTable } from "../../../../../components/studio/admin/attendance-table";
import { Panel } from "../../../../../components/studio/admin/panel";

export const metadata: Metadata = { title: "Ирцийн бүртгэл" };

/** Хүснэгтэд хэдэн өдөр харуулах вэ. Цааших нь инфографик дээр. */
const SHOW = 90;

const iso = (d: Date) => d.toISOString().slice(0, 10);

export default async function AttendancePage() {
  const { actor, tenantId } = await requireStudio();
  if (!canEditSettings(actor)) redirect("/studio");

  const db = forTenant(tenantId);
  const rows = await db.sessionDay.findMany({
    orderBy: { date: "desc" },
    take: SHOW,
    select: { date: true, attendance: true, seats: true, status: true, note: true },
  });

  const sum = summarize(rows);
  const months = monthlyStats(rows);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-baseline gap-3">
        <h1 className="font-head text-[26px] font-bold tracking-tight md:text-[30px]">
          Ирцийн бүртгэл
        </h1>
        <Link href="/irts" className="font-head text-sm text-cob underline">
          Нийтийн инфографикийг харах ↗
        </Link>
      </div>

      <Panel title="Сүүлийн 90 өдрийн дүн">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Num value={sum.sittings} label="Хуралдсан өдөр" />
          <Num value={sum.avg} label="Дундаж ирц" />
          <Num value={`${sum.quorumRate}%`} label="Хүчинтэй ирэлттэй" />
          <Num value={months.length} label="Бүртгэлтэй сар" />
        </div>
        <p className="mt-3 font-head text-[12.5px] leading-relaxed text-muted">
          Энэ тоонууд нь <Link href="/irts" className="text-cob underline">/irts</Link> хуудсан
          дээрх инфографикийг тэжээнэ. Өдөр бүрийн мөр нь «Сайтын тохиргоо» хуудасны «Нэгдсэн
          хуралдаан» самбарыг хадгалах бүрт өөрөө бичигддэг — энд зөвхөн алдаа засна.
        </p>
      </Panel>

      <AttendanceTable
        seats={SEATS}
        today={iso(ubToday())}
        statuses={[...SESSION_STATUSES]}
        rows={rows.map((r) => ({
          date: iso(r.date),
          attendance: r.attendance,
          seats: r.seats,
          status: r.status,
          note: r.note ?? "",
        }))}
      />
    </>
  );
}

function Num({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-lg border border-line bg-inp p-3">
      <b className="block font-head text-[26px] font-extrabold leading-none text-cob">{value}</b>
      <span className="mt-1.5 block font-head text-[12px] text-muted">{label}</span>
    </div>
  );
}
