"use client";

import { useEffect, useRef, useState } from "react";
import { SERVICE_PACKAGES } from "@/data/service-packages";
import { useTranslations } from "next-intl";
import { Send, Check, Loader2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";

export function ContactForm() {
  const t = useTranslations("forms");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // Coming from a package's «Захиалах» (/contact?package=slug): start the message for them.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("package");
    const pkg = SERVICE_PACKAGES.find((p) => p.slug === slug);
    if (pkg && messageRef.current && !messageRef.current.value) {
      messageRef.current.value = `«${pkg.title}» багц (${pkg.priceMnt.toLocaleString("mn-MN")}₮) захиалах хүсэлтэй байна.\n\nМанай байгууллага / бүтээгдэхүүн: `;
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setState("done");
        track("contact_submit");
        e.currentTarget.reset();
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-accent/30 bg-accent/10 p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent text-white">
          <Check className="size-7" />
        </div>
        <h3 className="text-xl font-semibold">{t("contact.doneTitle")}</h3>
        <p className="text-muted-foreground">{t("contact.doneText")}</p>
        <Button variant="outline" onClick={() => setState("idle")}>
          {t("contact.again")}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">{t("name")} *</Label>
          <Input id="name" name="name" required placeholder={t("namePlaceholder")} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t("email")} *</Label>
          <Input id="email" name="email" type="email" required placeholder={t("emailPlaceholder")} />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">{t("phone")}</Label>
          <Input id="phone" name="phone" placeholder="+976 ..." />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="company">{t("company")}</Label>
          <Input id="company" name="company" placeholder={t("companyPlaceholder")} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="message">{t("contact.message")} *</Label>
        <Textarea
          id="message"
          name="message"
          ref={messageRef}
          required
          placeholder={t("contact.messagePlaceholder")}
        />
      </div>
      {state === "error" && (
        <p className="flex items-center gap-2 text-sm text-red-400">
          <AlertCircle className="size-4" /> {t("error")}
        </p>
      )}
      <Button type="submit" variant="gradient" size="lg" disabled={state === "loading"}>
        {state === "loading" ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <>
            {t("contact.submit")} <Send className="size-4" />
          </>
        )}
      </Button>
    </form>
  );
}
