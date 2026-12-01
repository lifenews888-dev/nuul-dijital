"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, Mail, MailCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/shared/logo";
import { GradientMesh } from "@/components/shared/gradient-mesh";

export default function AdminForgotPasswordPage() {
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    setMessage(null);
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    try {
      const res = await fetch("/api/admin/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) return setState("sent");
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setMessage(res.status === 429 ? data.error ?? null : null);
      setState("error");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <GradientMesh />
      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/10 bg-card p-8">
        <div className="flex flex-col items-center text-center">
          <LogoMark size={44} />
          <h1 className="mt-5 text-2xl font-bold">Нууц үг сэргээх</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Админы имэйлээ оруулбал нууц үг шинэчлэх холбоос илгээнэ.
          </p>
        </div>

        {state === "sent" ? (
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm">
            <MailCheck className="mt-0.5 size-5 shrink-0 text-accent" />
            <p>
              Хэрэв энэ имэйл админ эрхтэй бол нууц үг шинэчлэх холбоос илгээгдлээ. Ирсэн
              имэйлээ (Spam хавтсыг оролцуулан) шалгана уу. Холбоос 1 цаг хүчинтэй.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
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
            {state === "error" && (
              <p className="flex items-center gap-2 text-sm text-error" role="alert">
                <AlertCircle className="size-4" />
                {message ?? "Илгээж чадсангүй. Дахин оролдоно уу."}
              </p>
            )}
            <Button type="submit" variant="gradient" size="lg" disabled={state === "loading"}>
              {state === "loading" ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <>
                  <Mail className="size-4" /> Холбоос илгээх
                </>
              )}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm">
          <Link href="/admin/login" className="text-accent hover:underline">
            Нэвтрэх хуудас руу буцах
          </Link>
        </p>
      </div>
    </div>
  );
}
