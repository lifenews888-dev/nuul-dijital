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
}: {
  email: string;
  name: string | null;
  image: string | null;
}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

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
