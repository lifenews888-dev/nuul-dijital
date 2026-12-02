"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BellRing, Check, Loader2, Send } from "lucide-react";
import { saveDigestEnabled, saveNotifyEmails, sendDigestNow, sendTestNotification } from "@/app/(admin)/admin/actions";
import { PushToggle } from "@/components/admin/push-toggle";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function NotifySettingsForm({ saved, fallback, digestOn }: { saved: string[]; fallback: string[]; digestOn: boolean }) {
  const router = useRouter();
  const [emails, setEmails] = useState(saved.join("\n"));
  const [busy, setBusy] = useState<"" | "save" | "test" | "digest">("");
  const [digest, setDigest] = useState(digestOn);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save");
    setMsg(null);
    try {
      const fd = new FormData();
      fd.set("emails", emails);
      const res = await saveNotifyEmails(fd);
      if (!res.ok) setMsg({ ok: false, text: res.error ?? "Хадгалж чадсангүй." });
      else {
        setEmails(res.saved.join("\n"));
        setMsg({ ok: true, text: res.saved.length ? `Хадгаллаа: ${res.saved.join(", ")}` : `Анхны утга: ${fallback.join(", ")}` });
        router.refresh();
      }
    } finally {
      setBusy("");
    }
  }

  async function onTest() {
    setBusy("test");
    setMsg(null);
    try {
      const res = await sendTestNotification();
      setMsg(res.ok ? { ok: true, text: `Туршилтын имэйл илгээлээ → ${res.to.join(", ")}` } : { ok: false, text: res.error ?? "Илгээж чадсангүй." });
    } finally {
      setBusy("");
    }
  }

  async function onDigestToggle(on: boolean) {
    setDigest(on);
    await saveDigestEnabled(on);
  }

  async function onDigestNow() {
    setBusy("digest");
    setMsg(null);
    try {
      const r = await sendDigestNow();
      setMsg(r.ok ? { ok: true, text: `Тойм илгээлээ: ${r.waiting} хүлээгдэж буй, сүүлийн 24 цагт ${r.arrived} ирсэн.` } : { ok: false, text: "Тойм илгээж чадсангүй." });
    } finally {
      setBusy("");
    }
  }

  return (
    <form onSubmit={onSave} className="max-w-xl rounded-2xl border border-white/10 bg-card p-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <BellRing className="size-5" />
        </div>
        <div>
          <h2 className="font-semibold">Хүсэлтийн мэдэгдэл хүлээн авах имэйл</h2>
          <p className="text-sm text-muted-foreground">
            Сайтаар ирсэн бүх хүсэлт, захиалга, лицензийн хариу, дэмжлэгийн тикет эдгээр хаяг руу шууд очно.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <Label htmlFor="notify-emails">Имэйл хаягууд (мөр бүрд нэг, 10 хүртэл)</Label>
        <textarea
          id="notify-emails"
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          rows={4}
          placeholder={fallback.join("\n")}
          className="w-full rounded-lg border border-white/10 bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <p className="text-xs text-muted-foreground">
          Хоосон бол: <span className="text-foreground">{fallback.join(", ")}</span>. Өдөр бүр шалгадаг хаягаа (жишээ нь хувийн Gmail) нэмээрэй.
          Бүх мэдэгдлийн гарчиг <b>[Nuul]</b>-ээр эхэлнэ — Gmail-д шүүлтүүр тавьж «Чухал» болгож болно.
        </p>
      </div>

      <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1" checked={digest} onChange={(e) => onDigestToggle(e.target.checked)} />
          <span>
            <span className="font-medium">Өглөө бүр 09:00-д товч тойм</span>
            <span className="block text-xs text-muted-foreground">
              Хүлээгдэж буй бүх зүйл нэг имэйлд: үнэ ирсэн ч илгээгээгүй санал, хариугүй MONT, тикет, төлбөр орсон захиалга.
            </span>
          </span>
        </label>
        <Button type="button" variant="ghost" size="sm" onClick={onDigestNow} disabled={busy !== ""}>
          {busy === "digest" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          Тоймыг одоо илгээж үзэх
        </Button>
        <PushToggle />
      </div>

      {msg && <p className={msg.ok ? "mt-3 text-sm text-emerald-400" : "mt-3 text-sm text-red-400"}>{msg.text}</p>}

      <div className="mt-5 flex flex-wrap gap-2">
        <Button type="submit" disabled={busy !== ""}>
          {busy === "save" ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          Хадгалах
        </Button>
        <Button type="button" variant="outline" onClick={onTest} disabled={busy !== ""}>
          {busy === "test" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          Туршилтын имэйл илгээх
        </Button>
      </div>
    </form>
  );
}
