"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Check, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/shared/logo";
import { GradientMesh } from "@/components/shared/gradient-mesh";

const MIN_LENGTH = 10;

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return <Invalid />;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < MIN_LENGTH) return setError(`Нууц үг дор хаяж ${MIN_LENGTH} тэмдэгт байна.`);
    if (password !== confirm) return setError("Хоёр нууц үг таарахгүй байна.");

    setState("loading");
    try {
      const res = await fetch("/api/admin/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password, confirmPassword: confirm }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setState("done");
        setTimeout(() => router.push("/admin/login?reset=1"), 1500);
        return;
      }
      setState("error");
      setError(
        data.error === "INVALID_TOKEN"
          ? "Холбоос хүчингүй эсвэл хугацаа нь дууссан байна. Шинэ холбоос авна уу."
          : res.status === 429
            ? data.error ?? "Хэт олон оролдлого. Түр хүлээнэ үү."
            : "Нууц үгийг хадгалж чадсангүй. Дахин оролдоно уу."
      );
    } catch {
      setState("error");
      setError("Сүлжээний алдаа. Дахин оролдоно уу.");
    }
  }

  return (
    <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/10 bg-card p-8">
      <div className="flex flex-col items-center text-center">
        <LogoMark size={44} />
        <h1 className="mt-5 text-2xl font-bold">Шинэ нууц үг</h1>
        <p className="mt-1 text-sm text-muted-foreground">Админы шинэ нууц үгээ тохируулна уу.</p>
      </div>

      {state === "done" ? (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm">
          <Check className="mt-0.5 size-5 shrink-0 text-accent" />
          <p>Нууц үг шинэчлэгдлээ. Нэвтрэх хуудас руу шилжиж байна…</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">Шинэ нууц үг</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={MIN_LENGTH}
                required
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
                aria-label={show ? "Нууц үгийг нуух" : "Нууц үгийг харуулах"}
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">Дор хаяж {MIN_LENGTH} тэмдэгт.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-password">Нууц үг давтах</Label>
            <Input
              id="confirm-password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              minLength={MIN_LENGTH}
              required
            />
          </div>
          {error && (
            <p className="flex items-start gap-2 text-sm text-error" role="alert">
              <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
            </p>
          )}
          <Button type="submit" variant="gradient" size="lg" disabled={state === "loading"}>
            {state === "loading" ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                <Lock className="size-4" /> Нууц үг хадгалах
              </>
            )}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href="/admin/forgot-password" className="text-accent hover:underline">
          Шинэ холбоос авах
        </Link>
      </p>
    </div>
  );
}

function Invalid() {
  return (
    <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/10 bg-card p-8 text-center">
      <p className="text-sm text-error">Холбоос буруу байна.</p>
      <Link href="/admin/forgot-password" className="mt-4 inline-block text-sm text-accent hover:underline">
        Шинэ холбоос авах
      </Link>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <GradientMesh />
      <Suspense fallback={null}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
