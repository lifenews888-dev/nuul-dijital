"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

const SW_URL = "/admin-sw.js";
const SCOPE = "/admin/";

function b64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

/** iPhone/iPad only allow push from an app added to the Home Screen. */
export function needsHomeScreen(): boolean {
  if (typeof window === "undefined") return false;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
  return ios && !standalone;
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration(SCOPE);
  return (await reg?.pushManager.getSubscription()) ?? null;
}

/** Ask permission, register the worker and send this device's subscription to the server. */
export async function enablePush(): Promise<{ ok: boolean; error?: string }> {
  if (!pushSupported()) return { ok: false, error: "Энэ браузер push дэмжихгүй." };
  if (needsHomeScreen()) return { ok: false, error: "iPhone дээр эхлээд Safari → Share → «Add to Home Screen» хийгээд, тэр аппаас асаана." };
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return { ok: false, error: "Мэдэгдлийн зөвшөөрөл өгөөгүй байна." };
  const reg = await navigator.serviceWorker.register(SW_URL, { scope: SCOPE });
  await navigator.serviceWorker.ready;
  const res = await fetch("/api/admin/push", { cache: "no-store" });
  if (!res.ok) return { ok: false, error: "Түлхүүр авч чадсангүй." };
  const { publicKey } = (await res.json()) as { publicKey: string };
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(publicKey) }));
  const save = await fetch("/api/admin/push", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON() }),
  });
  return save.ok ? { ok: true } : { ok: false, error: "Бүртгэж чадсангүй." };
}

export async function disablePush(): Promise<void> {
  const sub = await currentSubscription();
  if (!sub) return;
  await fetch("/api/admin/push", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
  await sub.unsubscribe().catch(() => undefined);
}

/** Settings card row: turn push on/off for this device and send a test. */
export function PushToggle() {
  const [state, setState] = useState<"loading" | "unsupported" | "off" | "on">("loading");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [devices, setDevices] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    if (!pushSupported()) return setState("unsupported");
    const sub = await currentSubscription().catch(() => null);
    setState(sub && Notification.permission === "granted" ? "on" : "off");
    const r = await fetch("/api/admin/push", { cache: "no-store" }).catch(() => null);
    if (r?.ok) setDevices(((await r.json()) as { devices: number }).devices);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function toggle() {
    setBusy(true);
    setMsg(null);
    try {
      if (state === "on") {
        await disablePush();
        setMsg({ ok: true, text: "Энэ төхөөрөмжид push унтарлаа." });
      } else {
        const r = await enablePush();
        setMsg(r.ok ? { ok: true, text: "Асаалаа. «Туршилт» дарж шалгаарай." } : { ok: false, text: r.error ?? "Асааж чадсангүй." });
      }
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/admin/push?test=1", { method: "POST" });
      const j = (await r.json().catch(() => ({}))) as { sent?: number };
      setMsg(j.sent ? { ok: true, text: `${j.sent} төхөөрөмж рүү илгээлээ.` } : { ok: false, text: "Илгээх төхөөрөмж алга эсвэл амжилтгүй." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-start gap-3">
        <Smartphone className="mt-0.5 size-4 shrink-0 text-accent" />
        <div>
          <div className="font-medium">Утас / компьютерт push мэдэгдэл</div>
          <div className="text-xs text-muted-foreground">
            Админ хаалттай байсан ч хүсэлт ирмэгц утсанд мэдэгдэл гарна. Төхөөрөмж бүр дээр нэг удаа асаана.
            {devices !== null && ` Одоо ${devices} төхөөрөмж бүртгэлтэй.`}
          </div>
          {state === "unsupported" && <div className="mt-1 text-xs text-amber-300">Энэ браузер push дэмжихгүй (Chrome, Edge, Safari 16.4+ хэрэгтэй).</div>}
          {state !== "on" && needsHomeScreen() && (
            <div className="mt-1 text-xs text-amber-300">iPhone: Safari → Share → «Add to Home Screen» → тэр «Nuul Admin» аппаас энд орж асаана.</div>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pl-7">
        <Button type="button" variant={state === "on" ? "outline" : "default"} size="sm" onClick={toggle} disabled={busy || state === "loading" || state === "unsupported"}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : null}
          {state === "on" ? "Энэ төхөөрөмжид унтраах" : "Энэ төхөөрөмжид асаах"}
        </Button>
        {devices ? (
          <Button type="button" variant="ghost" size="sm" onClick={test} disabled={busy}>
            Туршилт илгээх
          </Button>
        ) : null}
      </div>
      {msg && <p className={msg.ok ? "pl-7 text-xs text-emerald-400" : "pl-7 text-xs text-red-400"}>{msg.text}</p>}
    </div>
  );
}
