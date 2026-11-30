"use client";

import { useState } from "react";
import { trpc, trpcMessage } from "../../../lib/trpc-client";
import { Panel, adminInput, adminPrimary } from "./panel";
import { AvatarPicker } from "./avatar-picker";
import { MIN_LENGTH } from "../../../lib/password-rules.mjs";

/**
 * ӨӨРИЙН НУУЦ ҮГ.
 *
 * Хуучин нууц үгийг заавал асууна. Зөвхөн сешн хангалттай гэвэл орхисон
 * компьютер, хулгайлсан cookie нэг дарахад бүртгэлийг БҮРМӨСӨН
 * эзэмшүүлнэ — халдагч нууц үгийг сольчихвол эзэн нь буцаж орж чадахгүй.
 */
export function AccountForm({
  email,
  name,
  image,
  profile,
}: {
  email: string;
  name: string | null;
  image: string | null;
  profile: { title: string | null; bio: string | null; phone: string | null };
}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  /** Мэдээллийн хэсэг нь нууц үгнээс ТУСДАА хадгалагдана. */
  const [info, setInfo] = useState({
    title: profile.title ?? "",
    bio: profile.bio ?? "",
    phone: profile.phone ?? "",
  });
  const [infoBusy, setInfoBusy] = useState(false);
  const [infoDone, setInfoDone] = useState(false);
  const [infoError, setInfoError] = useState<string | null>(null);

  async function saveInfo(e: React.FormEvent) {
    e.preventDefault();
    setInfoBusy(true);
    setInfoError(null);
    setInfoDone(false);
    try {
      await trpc.studioAccount.profile.mutate(info);
      setInfoDone(true);
    } catch (err) {
      setInfoError(trpcMessage(err));
    } finally {
      setInfoBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);

    if (next !== again) {
      setError("Шинэ нууц үг хоёр талдаа таарахгүй байна.");
      return;
    }

    setBusy(true);
    try {
      await trpc.studioAccount.password.mutate({ current, next });
      setCurrent("");
      setNext("");
      setAgain("");
      setDone(true);
    } catch (err) {
      setError(trpcMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/*
        Зураг нь нууц үгнээс ТУСДАА самбар: хоёрыг нэг формд нийлүүлбэл
        зураг солихын тулд хуучин нууц үгээ бичих шаардлагатай мэт
        харагдана.
      */}
      <Panel
        title="Миний зураг"
        hint="Жагсаалт, багийн хуудсанд харагдана. JPEG, PNG, WebP, AVIF — 8 МБ хүртэл."
      >
        <AvatarPicker
          image={image}
          name={name}
          size={72}
          onSave={async (url) => {
            await trpc.studioAccount.avatar.mutate({ url });
          }}
        />
      </Panel>

      <Panel
        title="Миний мэдээлэл"
        hint="Албан тушаал нь ҮҮРГЭЭС өөр: үүрэг нь юу засаж чадахыг, албан тушаал нь юу хийдгийг хэлнэ."
      >
        <form className="grid max-w-[620px] gap-2.5 md:grid-cols-2" onSubmit={saveInfo}>
          <label className="font-head text-[13px] font-semibold text-muted">
            Албан тушаал
            <input
              className={`${adminInput} mt-1`}
              maxLength={80}
              placeholder="Улс төрийн сурвалжлагч"
              value={info.title}
              onChange={(e) => setInfo({ ...info, title: e.target.value })}
            />
          </label>

          <label className="font-head text-[13px] font-semibold text-muted">
            Утас
            <input
              className={`${adminInput} mt-1`}
              maxLength={40}
              placeholder="+976 9911 2233"
              value={info.phone}
              onChange={(e) => setInfo({ ...info, phone: e.target.value })}
            />
          </label>

          <label className="font-head text-[13px] font-semibold text-muted md:col-span-2">
            Товч танилцуулга
            <textarea
              className={`${adminInput} mt-1`}
              rows={3}
              maxLength={400}
              placeholder="УИХ-ын чуулган, байнгын хороодыг хариуцдаг."
              value={info.bio}
              onChange={(e) => setInfo({ ...info, bio: e.target.value })}
            />
          </label>

          <div className="flex items-center gap-3 md:col-span-2">
            <button type="submit" className={adminPrimary} disabled={infoBusy}>
              {infoBusy ? "Хадгалж байна…" : "Хадгалах"}
            </button>
            {infoDone ? (
              <span role="status" className="font-head text-[13px] font-semibold text-warn">
                Хадгаллаа.
              </span>
            ) : null}
          </div>

          {infoError ? (
            <p role="alert" className="font-head text-[12.5px] font-semibold text-[#c0392b] md:col-span-2">
              {infoError}
            </p>
          ) : null}
        </form>
      </Panel>

    <Panel
      title="Нууц үг солих"
      hint={`Хамгийн багадаа ${MIN_LENGTH} тэмдэгт. Хуучин нууц үгээ мэдэхгүй бол супер админаас шинийг тавиулна.`}
    >
      <p className="mb-3 font-head text-[13px] text-muted">
        {name ?? "(нэргүй)"} · <span dir="ltr">{email}</span>
      </p>

      <form className="grid max-w-[420px] gap-2.5" onSubmit={submit}>
        {/*
          `autoComplete` нь нууц үгийн менежерүүдэд зориулсан: буруу
          утгатай бол хөтөч хуучин нууц үгийг шинэ талбарт санал болгож,
          хүн анзааралгүй хуучнаараа үлдээнэ.
        */}
        <label className="font-head text-[13px] font-semibold text-muted">
          Хуучин нууц үг
          <input
            className={`${adminInput} mt-1`}
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            required
          />
        </label>

        <label className="font-head text-[13px] font-semibold text-muted">
          Шинэ нууц үг
          <input
            className={`${adminInput} mt-1`}
            type="password"
            autoComplete="new-password"
            minLength={MIN_LENGTH}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            required
          />
        </label>

        <label className="font-head text-[13px] font-semibold text-muted">
          Шинэ нууц үг дахин
          <input
            className={`${adminInput} mt-1`}
            type="password"
            autoComplete="new-password"
            minLength={MIN_LENGTH}
            value={again}
            onChange={(e) => setAgain(e.target.value)}
            required
          />
        </label>

        <div className="mt-1 flex items-center gap-3">
          <button type="submit" className={adminPrimary} disabled={busy}>
            {busy ? "Солиж байна…" : "Солих"}
          </button>
          {done ? (
            <span role="status" className="font-head text-[13px] font-semibold text-warn">
              Нууц үг солигдлоо.
            </span>
          ) : null}
        </div>

        {error ? (
          <p role="alert" className="font-head text-[12.5px] font-semibold text-[#c0392b]">
            {error}
          </p>
        ) : null}
      </form>
    </Panel>
    </>
  );
}
