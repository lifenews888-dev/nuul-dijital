"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc, trpcMessage } from "../../../lib/trpc-client";
import { Panel, adminInput, adminButton, adminPrimary } from "./panel";

/**
 * ИРЦИЙН ТҮҮХИЙГ ЗАСАХ ХҮСНЭГТ.
 *
 * Өдөр тутмын мөр нь «Нэгдсэн хуралдаан» самбараас өөрөө бичигддэг тул
 * энд ихэнхдээ юу ч хийх шаардлагагүй. Энэ хүснэгт нь ХОЁР тохиолдлын
 * төлөө: мартсан өдрийг нөхөх, буруу бичсэнийг засах. Хоёулаа ховор
 * боловч аль нь ч боломжгүй байвал нийтэлсэн инфографик нь үүрд буруу
 * хэвээр үлдэнэ.
 */

export type DayRow = {
  date: string;
  attendance: number;
  seats: number;
  status: string;
  note: string;
};

export function AttendanceTable({
  rows,
  statuses,
  seats,
  today,
}: {
  rows: DayRow[];
  statuses: string[];
  seats: number;
  today: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<DayRow>({
    date: today,
    attendance: 0,
    seats,
    status: statuses[0] ?? "Завсарлага",
    note: "",
  });

  async function save(row: DayRow) {
    setBusy(row.date);
    setError(null);
    try {
      await trpc.studioAdmin.sessionDay.mutate({
        date: row.date,
        attendance: row.attendance,
        status: row.status,
        note: row.note || undefined,
      });
      router.refresh();
    } catch (e) {
      setError(trpcMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function remove(date: string) {
    setBusy(date);
    setError(null);
    try {
      await trpc.studioAdmin.sessionDayRemove.mutate({ date });
      router.refresh();
    } catch (e) {
      setError(trpcMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Panel
      title="Ирцийн бүртгэл"
      hint="Өдөр бүрийн мөр «Нэгдсэн хуралдаан» самбараас өөрөө үүснэ. Энд зөвхөн засна."
    >
      {/* ───────────── нөхөж бичих ───────────── */}
      <div className="mb-4 rounded-lg border border-line bg-inp p-3">
        <div className="mb-2 font-head text-[12.5px] font-semibold text-ink">
          Өдөр нөхөж бичих
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="font-head text-[12px] text-muted">
            Огноо
            <input
              type="date"
              className={`${adminInput} w-[150px]`}
              max={today}
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
            />
          </label>
          <label className="font-head text-[12px] text-muted">
            Ирц ({draft.attendance}/{seats})
            <input
              type="number"
              min={0}
              max={seats}
              className={`${adminInput} w-[90px]`}
              value={draft.attendance}
              onChange={(e) => setDraft({ ...draft, attendance: Number(e.target.value) })}
            />
          </label>
          <label className="font-head text-[12px] text-muted">
            Төлөв
            <select
              className={`${adminInput} w-[170px]`}
              value={draft.status}
              onChange={(e) => setDraft({ ...draft, status: e.target.value })}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={adminPrimary}
            disabled={busy !== null}
            onClick={() => void save(draft)}
          >
            Бичих
          </button>
        </div>
        <p className="mt-2 font-head text-[12px] text-muted">
          Ирц <b className="text-ink">0</b> гэдэг нь «хуралдаан болоогүй» — тэр өдөр дундажид
          орохгүй. Бүртгэхгүй орхивол тэр өдөр график дээр огт гарахгүй.
        </p>
      </div>

      {/* ───────────── байгаа мөрүүд ───────────── */}
      {rows.length === 0 ? (
        <p className="font-head text-[13px] text-muted">Бүртгэл хараахан алга.</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {rows.map((row) => (
            <Row
              key={row.date}
              row={row}
              seats={seats}
              statuses={statuses}
              busy={busy === row.date}
              onSave={save}
              onRemove={remove}
            />
          ))}
        </ul>
      )}

      {error ? (
        <p role="alert" className="mt-2 font-head text-[12.5px] font-semibold text-[#c0392b]">
          {error}
        </p>
      ) : null}
    </Panel>
  );
}

function Row({
  row,
  seats,
  statuses,
  busy,
  onSave,
  onRemove,
}: {
  row: DayRow;
  seats: number;
  statuses: string[];
  busy: boolean;
  onSave: (r: DayRow) => void;
  onRemove: (date: string) => void;
}) {
  const [v, setV] = useState(row);
  const dirty = v.attendance !== row.attendance || v.status !== row.status || v.note !== row.note;

  return (
    <li className="flex flex-wrap items-center gap-2 border-t border-line py-2">
      <span className="w-[104px] font-head text-[13px] font-semibold text-ink">{row.date}</span>

      <input
        type="number"
        min={0}
        max={seats}
        className={`${adminInput} w-[82px]`}
        value={v.attendance}
        onChange={(e) => setV({ ...v, attendance: Number(e.target.value) })}
      />

      <select
        className={`${adminInput} w-[160px]`}
        value={v.status}
        onChange={(e) => setV({ ...v, status: e.target.value })}
      >
        {statuses.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <input
        className={`${adminInput} min-w-[160px] flex-1`}
        placeholder="Тэмдэглэл (сонголттой)"
        maxLength={200}
        value={v.note}
        onChange={(e) => setV({ ...v, note: e.target.value })}
      />

      <button
        type="button"
        className={dirty ? adminPrimary : adminButton}
        disabled={busy || !dirty}
        onClick={() => onSave(v)}
      >
        {busy ? "…" : "Хадгалах"}
      </button>

      <button
        type="button"
        className={adminButton}
        disabled={busy}
        onClick={() => onRemove(row.date)}
      >
        Устгах
      </button>
    </li>
  );
}
