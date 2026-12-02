"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, BellRing, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { enablePush } from "@/components/admin/push-toggle";

/** Mirrors InboxItem in src/lib/admin-inbox.ts (kept local: that file is server-only). */
type Item = {
  key: string;
  kind: string;
  label: string;
  title: string;
  detail?: string;
  at: string;
  href: string;
  urgent?: boolean;
};

const SEEN_KEY = "nuul.inbox.seenAt";
const ANNOUNCED_KEY = "nuul.inbox.announced";
const SOUND_KEY = "nuul.inbox.sound";
const POLL_MS = 30_000;

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private mode — keep working in memory */
  }
}

/** Two short tones; browsers only allow it after the page has been clicked once. */
function chime() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    [880, 1320].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      const t = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.18);
    });
    setTimeout(() => ctx.close().catch(() => undefined), 800);
  } catch {
    /* no audio — the badge still shows */
  }
}

function ago(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "дөнгөж сая";
  if (s < 3600) return `${Math.floor(s / 60)} мин өмнө`;
  if (s < 86_400) return `${Math.floor(s / 3600)} цагийн өмнө`;
  return `${Math.floor(s / 86_400)} өдрийн өмнө`;
}

export type AdminInbox = ReturnType<typeof useAdminInbox>;

/** Polls the inbox once for the whole admin shell; both bells read this state. */
export function useAdminInbox() {
  const [items, setItems] = useState<Item[]>([]);
  const [seenAt, setSeenAt] = useState<string>("");
  const [sound, setSound] = useState(true);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("unsupported");
  const [error, setError] = useState(false);
  const announced = useRef<Set<string> | null>(null);
  const baseTitle = useRef<string>("");

  useEffect(() => {
    // First visit: treat the last 24h as unseen so today's requests show up.
    const stored = read(SEEN_KEY) ?? new Date(Date.now() - 86_400_000).toISOString();
    setSeenAt(stored);
    setSound(read(SOUND_KEY) !== "off");
    setPermission(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
    baseTitle.current = document.title.replace(/^\(\d+\)\s*/, "");
  }, []);

  const poll = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/inbox", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { items: Item[] };
      setError(false);
      setItems(data.items);

      const seen = read(SEEN_KEY) ?? new Date(Date.now() - 86_400_000).toISOString();
      if (!announced.current) {
        // First poll in this browser session: remember what is already there,
        // so reopening the admin does not replay old alerts.
        const prev = (read(ANNOUNCED_KEY) ?? "").split("\n").filter(Boolean);
        announced.current = new Set(prev);
        if (!prev.length) data.items.forEach((i) => announced.current!.add(i.key));
      }
      const fresh = data.items.filter((i) => i.at > seen && !announced.current!.has(i.key));
      if (fresh.length) {
        fresh.forEach((i) => announced.current!.add(i.key));
        write(ANNOUNCED_KEY, [...announced.current].slice(-300).join("\n"));
        if (read(SOUND_KEY) !== "off") chime();
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          const first = fresh[0];
          const n = new Notification(
            fresh.length > 1 ? `${fresh.length} шинэ хүсэлт ирлээ` : `${first.label}: ${first.title}`,
            {
              body: fresh.length > 1 ? fresh.slice(0, 4).map((i) => `${i.label}: ${i.title}`).join("\n") : first.detail ?? "",
              tag: "nuul-inbox",
              icon: "/icon",
            }
          );
          n.onclick = () => {
            window.focus();
            window.location.href = fresh.length > 1 ? "/admin/inbox" : first.href;
          };
        }
      } else if (announced.current.size && !read(ANNOUNCED_KEY)) {
        write(ANNOUNCED_KEY, [...announced.current].slice(-300).join("\n"));
      }
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    poll();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") poll();
    }, POLL_MS);
    // Hidden tabs are polled less often, but still — that's when alerts matter.
    const slow = setInterval(() => {
      if (document.visibilityState !== "visible") poll();
    }, POLL_MS * 2);
    const onFocus = () => poll();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(t);
      clearInterval(slow);
      window.removeEventListener("focus", onFocus);
    };
  }, [poll]);

  const unseen = seenAt ? items.filter((i) => i.at > seenAt) : [];

  useEffect(() => {
    if (!baseTitle.current) return;
    document.title = unseen.length ? `(${unseen.length}) ${baseTitle.current}` : baseTitle.current;
  }, [unseen.length]);

  const markAllSeen = useCallback(() => {
    const now = new Date().toISOString();
    write(SEEN_KEY, now);
    setSeenAt(now);
  }, []);

  const toggleSound = useCallback(() => {
    setSound((s) => {
      write(SOUND_KEY, s ? "off" : "on");
      if (!s) chime();
      return !s;
    });
  }, []);

  const [pushError, setPushError] = useState("");
  const askPermission = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    // Push (works with the admin closed); falls back to in-page notifications.
    const r = await enablePush().catch(() => ({ ok: false, error: "" }));
    setPermission(Notification.permission);
    setPushError(r.ok ? "" : r.error ?? "");
    if (Notification.permission === "granted") new Notification("Мэдэгдэл асаалаа", { body: "Шинэ хүсэлт ирэхэд мэдэгдэнэ.", tag: "nuul-inbox" });
  }, []);

  return { items, unseen, seenAt, sound, permission, error, pushError, markAllSeen, toggleSound, askPermission, refresh: poll };
}

export function InboxBell({ inbox, className }: { inbox: AdminInbox; className?: string }) {
  const [open, setOpen] = useState(false);
  const count = inbox.unseen.length;
  const urgent = inbox.unseen.some((i) => i.urgent);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          inbox.refresh();
        }}
        aria-label={count ? `${count} шинэ хүсэлт` : "Ирсэн хүсэлт"}
        className={cn(
          "relative flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground",
          count > 0 && "text-foreground",
          className
        )}
      >
        {count > 0 ? <BellRing className="size-5" /> : <Bell className="size-5" />}
        {count > 0 && (
          <span
            className={cn(
              "absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full px-1 text-center text-[11px] font-bold leading-[18px] text-white",
              urgent ? "bg-red-500" : "bg-accent"
            )}
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[60]" onClick={() => setOpen(false)} aria-hidden />
          <div
            role="dialog"
            aria-label="Ирсэн хүсэлт"
            className="fixed inset-x-3 top-14 z-[61] max-h-[75vh] overflow-hidden rounded-2xl border border-white/10 bg-card shadow-2xl sm:left-auto sm:right-4 sm:w-[400px] lg:left-[268px] lg:right-auto lg:top-3"
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="font-semibold">
                Ирсэн хүсэлт {count > 0 && <span className="text-accent">· {count} шинэ</span>}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={inbox.toggleSound}
                  title={inbox.sound ? "Дууг унтраах" : "Дууг асаах"}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                >
                  {inbox.sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
                </button>
                <button type="button" onClick={() => setOpen(false)} className="rounded-md p-1.5 text-muted-foreground hover:bg-white/5 hover:text-foreground" aria-label="Хаах">
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {inbox.permission === "default" && (
              <button
                type="button"
                onClick={inbox.askPermission}
                className="block w-full border-b border-white/10 bg-accent/10 px-4 py-2.5 text-left text-sm text-accent hover:bg-accent/15"
              >
                🔔 Мэдэгдэл асаах — админ хаалттай байсан ч утас, компьютерт хүсэлт ирмэгц мэдэгдэнэ
              </button>
            )}
            {inbox.permission === "denied" && (
              <div className="border-b border-white/10 px-4 py-2 text-xs text-muted-foreground">
                Браузерын мэдэгдэл хаалттай байна. Хаягийн мөрний 🔒 дүрс → Notifications → Allow.
              </div>
            )}
            {inbox.pushError && <div className="border-b border-white/10 px-4 py-2 text-xs text-amber-300">{inbox.pushError}</div>}
            {inbox.error && <div className="border-b border-white/10 px-4 py-2 text-xs text-red-400">Шинэчилж чадсангүй — дахин оролдож байна.</div>}

            <div className="max-h-[52vh] overflow-y-auto">
              {inbox.items.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">Сүүлийн 14 хоногт хүсэлт ирээгүй.</div>
              ) : (
                inbox.items.map((i) => {
                  const isNew = inbox.seenAt && i.at > inbox.seenAt;
                  return (
                    <Link
                      key={i.key}
                      href={i.href}
                      onClick={() => setOpen(false)}
                      className={cn("block border-b border-white/5 px-4 py-2.5 hover:bg-white/5", isNew && "bg-accent/[0.07]")}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className={cn("font-semibold uppercase tracking-wide", i.urgent && isNew ? "text-red-400" : isNew ? "text-accent" : "text-muted-foreground")}>
                          {isNew && "● "}
                          {i.label}
                        </span>
                        <span className="shrink-0 text-muted-foreground">{ago(i.at)}</span>
                      </div>
                      <div className="truncate text-sm font-medium">{i.title}</div>
                      {i.detail && <div className="truncate text-xs text-muted-foreground">{i.detail}</div>}
                    </Link>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-sm">
              <Link href="/admin/inbox" onClick={() => setOpen(false)} className="text-accent hover:underline">
                Бүгдийг харах
              </Link>
              {count > 0 && (
                <button type="button" onClick={inbox.markAllSeen} className="text-muted-foreground hover:text-foreground">
                  Бүгдийг харсан болгох
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
