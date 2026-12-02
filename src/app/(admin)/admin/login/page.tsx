"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, Lock, AlertCircle, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/shared/logo";
import { GradientMesh } from "@/components/shared/gradient-mesh";
import { safeCallbackUrl } from "@/lib/auth-callback";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = safeCallbackUrl(params.get("callbackUrl"), "/admin");
  const justReset = params.get("reset") === "1";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(false);
    const fd = new FormData(e.currentTarget);
    const res = await signIn("admin", {
      email: String(fd.get("email")).trim(),
      password: String(fd.get("password")),
      redirect: false,
    });
    setLoading(false);
    if (res?.ok && !res.error) {
      router.push(callbackUrl);
      router.refresh();
    } else setError(true);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-[#0A0D16]/80 p-8 shadow-2xl shadow-black/60 backdrop-blur-xl"
    >
      <div className="flex flex-col items-center text-center">
        <span className="rounded-2xl bg-gradient-to-br from-accent/30 to-accent-cyan/20 p-2.5 ring-1 ring-white/10">
          <LogoMark size={40} />
        </span>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" /> secure · admin
        </span>
        <h1 className="mt-4 text-2xl font-bold">Админд нэвтрэх</h1>
        <p className="mt-1 text-sm text-muted-foreground">Nuul Digital удирдлагын самбар</p>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Имэйл</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="admin@nuul.digital"
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Нууц үг</Label>
            <Link href="/admin/forgot-password" className="text-xs text-accent hover:underline">
              Нууц үг мартсан уу?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
          />
        </div>
        {justReset && !error && (
          <p className="flex items-center gap-2 text-sm text-accent">
            <Check className="size-4" /> Нууц үг шинэчлэгдлээ. Шинэ нууц үгээрээ нэвтэрнэ үү.
          </p>
        )}
        {error && (
          <p className="flex items-center gap-2 text-sm text-error">
            <AlertCircle className="size-4" /> Имэйл эсвэл нууц үг буруу байна.
          </p>
        )}
        <Button type="submit" variant="gradient" size="lg" disabled={loading} className="mt-2">
          {loading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <>
              <Lock className="size-4" /> Нэвтрэх
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="admin-backdrop relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <GradientMesh />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
