import webpush, { type PushSubscription } from "web-push";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site";

/**
 * Phone / desktop push for admin alerts (Web Push, no third-party service).
 * Keys and subscriptions live in SiteSetting, so nothing needs configuring on
 * Vercel; VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY in the environment win if set.
 */
const VAPID_KEY = "pushVapidKeys";
const SUBS_KEY = "pushSubscriptions";
const MAX_SUBS = 30;

type Vapid = { publicKey: string; privateKey: string };
export type StoredSub = PushSubscription & { user?: string; device?: string; at: string };

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const row = await db.siteSetting.findUnique({ where: { key } }).catch(() => null);
  if (!row?.value) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(key: string, value: unknown) {
  const v = JSON.stringify(value);
  await db.siteSetting.upsert({ where: { key }, update: { value: v }, create: { key, value: v } });
}

export async function getVapidKeys(): Promise<Vapid> {
  const envPub = process.env.VAPID_PUBLIC_KEY?.trim();
  const envPriv = process.env.VAPID_PRIVATE_KEY?.trim();
  if (envPub && envPriv) return { publicKey: envPub, privateKey: envPriv };
  const saved = await readJson<Vapid | null>(VAPID_KEY, null);
  if (saved?.publicKey && saved.privateKey) return saved;
  const fresh = webpush.generateVAPIDKeys();
  await writeJson(VAPID_KEY, fresh);
  return fresh;
}

export async function listPushSubscriptions(): Promise<StoredSub[]> {
  if (!process.env.DATABASE_URL) return [];
  const subs = await readJson<StoredSub[]>(SUBS_KEY, []);
  return Array.isArray(subs) ? subs.filter((s) => s?.endpoint && s.keys?.p256dh && s.keys?.auth) : [];
}

export async function savePushSubscription(sub: PushSubscription, meta: { user?: string; device?: string }) {
  const subs = (await listPushSubscriptions()).filter((s) => s.endpoint !== sub.endpoint);
  subs.push({ endpoint: sub.endpoint, keys: sub.keys, user: meta.user, device: meta.device, at: new Date().toISOString() });
  await writeJson(SUBS_KEY, subs.slice(-MAX_SUBS));
  return subs.length;
}

export async function removePushSubscription(endpoint: string) {
  const subs = await listPushSubscriptions();
  const left = subs.filter((s) => s.endpoint !== endpoint);
  if (left.length !== subs.length) await writeJson(SUBS_KEY, left);
}

/**
 * Push one alert to every subscribed admin device. Best-effort: never throws,
 * drops subscriptions the browser has revoked (404/410).
 */
export async function sendAdminPush(p: { title: string; body?: string; url?: string; tag?: string }): Promise<number> {
  try {
    const subs = await listPushSubscriptions();
    if (!subs.length) return 0;
    const { publicKey, privateKey } = await getVapidKeys();
    const payload = JSON.stringify({
      title: p.title.slice(0, 120),
      body: (p.body ?? "").slice(0, 240),
      url: p.url ?? "/admin/inbox",
      tag: p.tag ?? p.url ?? "nuul-admin",
    });
    const dead: string[] = [];
    let sent = 0;
    await Promise.all(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification(s, payload, {
            TTL: 6 * 3600,
            urgency: "high",
            timeout: 5000,
            vapidDetails: { subject: `mailto:${siteConfig.email}`, publicKey, privateKey },
          });
          sent++;
        } catch (err) {
          const code = (err as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) dead.push(s.endpoint);
          else console.error("[push]", code, (err as Error).message);
        }
      })
    );
    if (dead.length) {
      const left = (await listPushSubscriptions()).filter((s) => !dead.includes(s.endpoint));
      await writeJson(SUBS_KEY, left);
    }
    return sent;
  } catch (err) {
    console.error("[push] send", err);
    return 0;
  }
}

/** Plain-text preview of an alert email body for the notification text. */
export function htmlToPreview(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<(br|\/p|\/div|\/tr|\/h\d)>/gi, " · ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s*·\s*(·\s*)+/g, " · ")
    .replace(/\s+/g, " ")
    .replace(/^[\s·]+|[\s·]+$/g, "")
    .slice(0, 200);
}
