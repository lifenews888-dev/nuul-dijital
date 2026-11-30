"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { NewsRole } from "@nuul/db-news";
import { ROLE_LABELS, SECTIONS } from "../../../lib/permissions";
import { trpc, trpcMessage } from "../../../lib/trpc-client";
import type { TeamMember } from "../../../lib/studio-admin";
import { Panel, adminInput, adminButton, adminPrimary } from "./panel";
import { AvatarPicker } from "./avatar-picker";

const ROLES = Object.keys(ROLE_LABELS) as NewsRole[];

/**
 * Баг ба эрх — admin.html-ийн `v-users`.
 *
 * Зөвхөн СУПЕР АДМИН өөрчилнө. Хүн нэмэх нь энд БИШ: нууц үг нь
 * терминалаар үүсдэг (`pnpm db:seed:member`) бөгөөд вэб формоор
 * үүсгэвэл нууц үг сүлжээгээр, лог-оор дамжина.
 */
export function TeamTable({
  members,
  canEdit,
  meId,
}: {
  members: TeamMember[];
  canEdit: boolean;
  meId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Зохиосон нууц үг НЭГ УДАА харагдана. Сан дотор зөвхөн хэш үлдэх тул
   * энэ цонхыг хаасны дараа хаанаас ч сэргээх боломжгүй — дахин тавих л
   * үлдэнэ. Хүнд нь дамжуулаад арилгана.
   */
  const [fresh, setFresh] = useState<{ userId: string; password: string } | null>(null);

  /** Шинэ ажилтны маягт. */
  const [form, setForm] = useState({
    email: "",
    name: "",
    role: "REPORTER" as NewsRole,
    title: "",
    phone: "",
  });

  /** Мэдээллээ задалж засаж буй гишүүн. */
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: "", bio: "", phone: "" });
  const [added, setAdded] = useState<{ email: string; password: string | null } | null>(null);

  async function resetPassword(userId: string) {
    setBusy(userId);
    setError(null);
    setFresh(null);
    try {
      const res = await trpc.studioAdmin.memberPassword.mutate({ userId });
      setFresh({ userId, password: res.password });
      router.refresh();
    } catch (e) {
      setError(trpcMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function remove(userId: string, who: string) {
    /*
      Буцаах боломжгүй үйлдэл тул баталгаа асууна. Хүн нь устахгүй,
      бичсэн мэдээ нь нэртэйгээ үлдэнэ — зөвхөн нэвтрэх эрх нь хаагдана.
    */
    const sure = window.confirm(
      `${who} -г багаас хасах уу?\n\n` +
        "Нэвтрэх эрх нь бүрмөсөн хаагдана. Бичсэн мэдээ нь нэртэйгээ үлдэнэ.",
    );
    if (!sure) return;

    setBusy(userId);
    setError(null);
    setFresh(null);
    try {
      await trpc.studioAdmin.memberRemove.mutate({ userId });
      router.refresh();
    } catch (e) {
      setError(trpcMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function saveProfile(userId: string) {
    setBusy(userId);
    setError(null);
    try {
      await trpc.studioAdmin.memberProfile.mutate({ userId, ...draft });
      setEditing(null);
      router.refresh();
    } catch (e) {
      setError(trpcMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setBusy("нэмэх");
    setError(null);
    setAdded(null);
    try {
      const res = await trpc.studioAdmin.memberCreate.mutate(form);
      setAdded({ email: form.email.trim().toLowerCase(), password: res.password });
      setForm({ email: "", name: "", role: "REPORTER", title: "", phone: "" });
      router.refresh();
    } catch (err) {
      setError(trpcMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function change(userId: string, role: NewsRole, active: boolean) {
    setBusy(userId);
    setError(null);
    try {
      await trpc.studioAdmin.memberRole.mutate({ userId, role, active });
      router.refresh();
    } catch (e) {
      setError(trpcMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <Panel
        title="Эрх олгосон ажилтнууд"
        hint={
          canEdit
            ? "Үүрэг солиход нууц үг хөдлөхгүй. «Хаах» нь түр, «Хасах» нь бүрмөсөн — хоёулаа бичсэн мэдээг нь хөндөхгүй."
            : "Эрхийн тохиргоог зөвхөн супер админ хийнэ."
        }
      >
        {members.length === 0 ? (
          <p className="font-head text-[13px] text-muted">Гишүүн алга.</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {members.map((m) => (
              <li
                key={m.userId}
                className="grid grid-cols-1 items-center gap-2 border-t border-line py-2.5 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,1fr)_200px_auto]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {canEdit ? (
                    <AvatarPicker
                      image={m.image}
                      name={m.name}
                      size={44}
                      onSave={async (url) => {
                        await trpc.studioAdmin.memberAvatar.mutate({ userId: m.userId, url });
                      }}
                    />
                  ) : null}
                  <div className="min-w-0">
                  <b className="block font-head text-[14px] font-semibold text-ink">
                    {m.name ?? "(нэргүй)"}
                    {m.userId === meId ? (
                      <span className="ml-2 font-normal text-muted">— та</span>
                    ) : null}
                  </b>
                  {m.title ? (
                    <span className="block truncate font-head text-[12.5px] font-semibold text-cob">
                      {m.title}
                    </span>
                  ) : null}
                  <span className="block truncate font-head text-[12.5px] text-muted" dir="ltr">
                    {m.email} · {m.actions} үйлдэл (30 хоног)
                  </span>
                  </div>
                </div>

                {canEdit ? (
                  <select
                    className={adminInput}
                    value={m.role}
                    disabled={busy === m.userId}
                    onChange={(e) => void change(m.userId, e.target.value as NewsRole, m.active)}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r].name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="font-head text-[13px] text-muted">
                    {ROLE_LABELS[m.role].name}
                  </span>
                )}

                {canEdit ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      className={adminButton}
                      disabled={busy === m.userId}
                      onClick={() => void change(m.userId, m.role, !m.active)}
                    >
                      {m.active ? "Хаах" : "Нээх"}
                    </button>

                    {/* Өөрийн нууц үг нь «Миний бүртгэл» дээр — хуучнаа мэдэж байж. */}
                    {m.userId === meId ? null : (
                      <>
                        <button
                          type="button"
                          className={adminButton}
                          disabled={busy === m.userId}
                          onClick={() => {
                            setEditing(editing === m.userId ? null : m.userId);
                            setDraft({
                              title: m.title ?? "",
                              bio: m.bio ?? "",
                              phone: m.phone ?? "",
                            });
                          }}
                          title="Албан тушаал, танилцуулга, утас"
                        >
                          Мэдээлэл
                        </button>
                        <button
                          type="button"
                          className={adminButton}
                          disabled={busy === m.userId}
                          onClick={() => void resetPassword(m.userId)}
                          title="Шинэ нууц үг зохиож тавина — нэг удаа харагдана"
                        >
                          Нууц үг
                        </button>
                        <button
                          type="button"
                          className={adminButton}
                          disabled={busy === m.userId}
                          onClick={() => void remove(m.userId, m.name ?? m.email)}
                          title="Багаас хасна — нэвтрэх эрх хаагдана"
                        >
                          Хасах
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <span className="font-head text-[13px] text-muted">
                    {m.active ? "Идэвхтэй" : "Хаасан"}
                  </span>
                )}

                {editing === m.userId ? (
                  <div className="grid gap-2 md:col-span-3 md:grid-cols-[minmax(0,1fr)_200px_auto]">
                    <label className="font-head text-[12.5px] font-semibold text-muted">
                      Албан тушаал
                      <input
                        className={`${adminInput} mt-1`}
                        maxLength={80}
                        placeholder="Улс төрийн сурвалжлагч"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      />
                    </label>
                    <label className="font-head text-[12.5px] font-semibold text-muted">
                      Утас
                      <input
                        className={`${adminInput} mt-1`}
                        maxLength={40}
                        placeholder="+976 9911 2233"
                        value={draft.phone}
                        onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      />
                    </label>
                    <div className="flex items-end gap-1.5">
                      <button
                        type="button"
                        className={adminPrimary}
                        disabled={busy === m.userId}
                        onClick={() => void saveProfile(m.userId)}
                      >
                        Хадгалах
                      </button>
                      <button
                        type="button"
                        className={adminButton}
                        onClick={() => setEditing(null)}
                      >
                        Болих
                      </button>
                    </div>
                    <label className="font-head text-[12.5px] font-semibold text-muted md:col-span-3">
                      Товч танилцуулга
                      <textarea
                        className={`${adminInput} mt-1`}
                        rows={2}
                        maxLength={400}
                        placeholder="УИХ-ын чуулган хариуцдаг."
                        value={draft.bio}
                        onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                      />
                    </label>
                  </div>
                ) : null}

                {fresh?.userId === m.userId ? (
                  <div className="md:col-span-3 rounded-lg border border-warn bg-pan px-3 py-2">
                    <p className="font-head text-[12.5px] font-semibold text-warn">
                      Шинэ нууц үг — ЗӨВХӨН ОДОО харагдана. Хүнд нь дамжуулаад хаа.
                    </p>
                    <code className="mt-1 block select-all break-all font-mono text-[14px] text-ink">
                      {fresh.password}
                    </code>
                    <button
                      type="button"
                      className={`${adminButton} mt-2`}
                      onClick={() => setFresh(null)}
                    >
                      Нуух
                    </button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {error ? (
          <p role="alert" className="mt-2 font-head text-[12.5px] font-semibold text-[#c0392b]">
            {error}
          </p>
        ) : null}
      </Panel>

      {/*
        Ажилтан нэмэх заавар нь ЗӨВХӨН засах эрхтэйд. Команд нь нууц
        биш ч, хийж чадахгүй зүйлийн заавар харуулах нь төөрөгдүүлнэ.
      */}
      {canEdit ? (
      <Panel
        title="Ажилтан нэмэх"
        hint="Нууц үгийг СЕРВЕР зохионо; хөтчөөс сервер рүү нууц үг явахгүй. Хариуд нь НЭГ УДАА харагдана — хүнд нь дамжуулаад хаа."
      >
        <form className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_200px_auto]" onSubmit={addMember}>
          <label className="font-head text-[12.5px] font-semibold text-muted">
            Имэйл
            <input
              className={`${adminInput} mt-1`}
              type="email"
              required
              autoComplete="off"
              placeholder="bold@parlamentnews.mn"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>

          <label className="font-head text-[12.5px] font-semibold text-muted">
            Нэр
            <input
              className={`${adminInput} mt-1`}
              required
              minLength={2}
              placeholder="Б. Болд"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label className="font-head text-[12.5px] font-semibold text-muted">
            Үүрэг
            <select
              className={`${adminInput} mt-1`}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as NewsRole })}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r].name}
                </option>
              ))}
            </select>
          </label>

          <label className="font-head text-[12.5px] font-semibold text-muted">
            Албан тушаал <span className="font-normal">сонголттой</span>
            <input
              className={`${adminInput} mt-1`}
              maxLength={80}
              placeholder="Улс төрийн сурвалжлагч"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>

          <label className="font-head text-[12.5px] font-semibold text-muted">
            Утас <span className="font-normal">сонголттой</span>
            <input
              className={`${adminInput} mt-1`}
              maxLength={40}
              placeholder="+976 9911 2233"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>

          <div className="flex items-end md:col-span-2">
            <button type="submit" className={adminPrimary} disabled={busy === "нэмэх"}>
              {busy === "нэмэх" ? "Нэмж байна…" : "Нэмэх"}
            </button>
          </div>
        </form>

        {added ? (
          <div className="mt-3 rounded-lg border border-warn bg-pan px-3 py-2">
            {added.password ? (
              <>
                <p className="font-head text-[12.5px] font-semibold text-warn">
                  {added.email} нэмэгдлээ. Нууц үг — ЗӨВХӨН ОДОО харагдана.
                </p>
                <code className="mt-1 block select-all break-all font-mono text-[14px] text-ink">
                  {added.password}
                </code>
              </>
            ) : (
              <p className="font-head text-[12.5px] font-semibold text-warn">
                {added.email} нь аль хэдийн бүртгэлтэй байсан тул ЭРХ нь л нээгдлээ.
                Нууц үг нь хуучнаараа — хүн нь өөрөө мэднэ.
              </p>
            )}
            <button type="button" className={`${adminButton} mt-2`} onClick={() => setAdded(null)}>
              Нуух
            </button>
          </div>
        ) : null}

        <p className="mt-2 font-head text-[12.5px] text-muted">
          Нууц үгээ мартсан хүнд дээрх жагсаалтаас «Нууц үг» дарж шинийг тавина.
          Хүн өөрөө «Миний бүртгэл» хуудаснаас сольж болно.
        </p>
      </Panel>
      ) : null}

      <Panel title="Эрхийн төрлүүд" hint="Үүрэг бүр юу засаж чадахыг доорх хүснэгт харуулна.">
        <ul className="m-0 list-none p-0">
          {ROLES.map((r) => (
            <li key={r} className="border-t border-line py-2 first:border-t-0 first:pt-0">
              <b className="font-head text-[13.5px] font-semibold text-ink">
                {ROLE_LABELS[r].name}
              </b>
              <span className="ml-2 font-head text-[12px] text-muted">
                {SECTIONS[r].length === 0 ? "засварлахгүй" : SECTIONS[r].join(" · ")}
              </span>
              <p className="mt-0.5 font-head text-[12.5px] text-muted">{ROLE_LABELS[r].about}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
