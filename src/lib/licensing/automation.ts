import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { PRICING_KEYS } from "@/lib/licensing/pricing";

/**
 * Every automatic step in licence sales can be switched off from the admin.
 * Defaults are "on" — the point of the system is that nothing waits on a
 * person — except where noted.
 */
export type AutomationSettings = {
  /** Thank-you email to the buyer the moment an enquiry arrives. */
  ackEmail: boolean;
  /** Email the distributor a price request for anything we cannot price ourselves. */
  autoRfq: boolean;
  /** When the distributor enters its price on the reply page, send the quotation to the buyer at once. */
  autoQuote: boolean;
  /** Distributor sales desk: every price request and question goes To these. */
  distributorEmails: string[];
  /** Distributor channel manager (Microsoft CSP / MCD): copied on Microsoft requests. */
  distributorChannelEmails: string[];
  /** Distributor key account manager: copied when the sales desk stays silent. */
  distributorAccountEmails: string[];
  /** Remind the distributor (sales desk, account manager in copy) after 24h without a price. */
  distributorNudge: boolean;
  /** Alert the team about unanswered enquiries and silent distributors. */
  adminAlerts: boolean;
  /** One nudge to a buyer three days after an unanswered quotation. */
  quoteFollowUp: boolean;
  /** 30-day licence expiry heads-up to the customer. */
  renewalReminder: boolean;
  /** Pull the official USD rate from the Bank of Mongolia every morning. */
  fxAuto: boolean;
};

/** MONT TECH: sales desk for requests; the managers by role. */
export const DEFAULT_DISTRIBUTOR_EMAILS = ["sales@monttech.mn"];
export const DEFAULT_DISTRIBUTOR_CHANNEL = ["batmunkh.e@monttech.mn"];
export const DEFAULT_DISTRIBUTOR_ACCOUNT = ["ariuntuya.b@monttech.mn"];

const KEYS = {
  ackEmail: "licAutoAck",
  autoRfq: "licAutoRfq",
  autoQuote: "licAutoQuote",
  distributorEmails: "licDistributorEmails",
  distributorChannelEmails: "licDistributorChannel",
  distributorAccountEmails: "licDistributorAccount",
  distributorNudge: "licDistributorNudge",
  adminAlerts: "licAdminAlerts",
  quoteFollowUp: "licQuoteFollowUp",
  renewalReminder: "licRenewalReminder",
  fxAuto: "licFxAuto",
} as const;

export const AUTOMATION_KEYS = KEYS;

export const DEFAULT_AUTOMATION: AutomationSettings = {
  ackEmail: true,
  autoRfq: true,
  autoQuote: true,
  distributorEmails: DEFAULT_DISTRIBUTOR_EMAILS,
  distributorChannelEmails: DEFAULT_DISTRIBUTOR_CHANNEL,
  distributorAccountEmails: DEFAULT_DISTRIBUTOR_ACCOUNT,
  distributorNudge: false,
  adminAlerts: true,
  quoteFollowUp: true,
  renewalReminder: true,
  fxAuto: true,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseEmailList(raw: string): string[] {
  return raw
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => EMAIL_RE.test(e));
}

export async function getAutomationSettings(): Promise<AutomationSettings> {
  if (!process.env.DATABASE_URL) return DEFAULT_AUTOMATION;
  try {
    const rows = await db.siteSetting.findMany({ where: { key: { in: Object.values(KEYS) } } });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const flag = (k: keyof typeof KEYS, d: boolean) => (map[KEYS[k]] == null ? d : map[KEYS[k]] === "true");
    const list = (k: "distributorEmails" | "distributorChannelEmails" | "distributorAccountEmails", d: string[]) =>
      map[KEYS[k]] != null ? parseEmailList(map[KEYS[k]]) : d;
    const emails = list("distributorEmails", DEFAULT_DISTRIBUTOR_EMAILS);
    return {
      ackEmail: flag("ackEmail", DEFAULT_AUTOMATION.ackEmail),
      autoRfq: flag("autoRfq", DEFAULT_AUTOMATION.autoRfq),
      autoQuote: flag("autoQuote", DEFAULT_AUTOMATION.autoQuote),
      distributorEmails: emails,
      distributorChannelEmails: list("distributorChannelEmails", DEFAULT_DISTRIBUTOR_CHANNEL),
      distributorAccountEmails: list("distributorAccountEmails", DEFAULT_DISTRIBUTOR_ACCOUNT),
      distributorNudge: flag("distributorNudge", DEFAULT_AUTOMATION.distributorNudge),
      adminAlerts: flag("adminAlerts", DEFAULT_AUTOMATION.adminAlerts),
      quoteFollowUp: flag("quoteFollowUp", DEFAULT_AUTOMATION.quoteFollowUp),
      renewalReminder: flag("renewalReminder", DEFAULT_AUTOMATION.renewalReminder),
      fxAuto: flag("fxAuto", DEFAULT_AUTOMATION.fxAuto),
    };
  } catch {
    return DEFAULT_AUTOMATION;
  }
}

/**
 * Who gets a distributor email, by purpose:
 * - every request and question → the sales desk (To)
 * - Microsoft lines → the channel manager in copy (CSP / MCD activation)
 * - a reminder after silence → the key account manager in copy
 */
export function distributorRecipients(
  auto: AutomationSettings,
  opts: { microsoft?: boolean; escalate?: boolean } = {}
): { to: string[]; cc: string[] } {
  const to = auto.distributorEmails;
  const cc = [
    ...(opts.microsoft ? auto.distributorChannelEmails : []),
    ...(opts.escalate ? auto.distributorAccountEmails : []),
  ].filter((e, i, a) => !to.includes(e) && a.indexOf(e) === i);
  return { to, cc };
}

// ---------------- Exchange rate ----------------

export const FX_META_KEYS = { date: "licenseUsdRateDate", source: "licenseUsdRateSource" } as const;

export type FxResult =
  | { ok: true; rate: number; date: string; changed: boolean }
  | { ok: false; reason: string };

/**
 * Official Bank of Mongolia USD→MNT rate, via Frankfurter (free, no key):
 *   GET https://api.frankfurter.dev/v2/rate/USD/MNT?providers=BOM
 *   → { "date": "YYYY-MM-DD", "base": "USD", "quote": "MNT", "rate": 3603.46 }
 * A reply outside a plausible band is refused rather than trusted: one bad
 * number here would reprice the whole catalogue.
 */
export async function fetchOfficialUsdRate(): Promise<{ rate: number; date: string } | null> {
  try {
    const res = await fetch("https://api.frankfurter.dev/v2/rate/USD/MNT?providers=BOM", {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { rate?: unknown; date?: unknown; quote?: unknown };
    const rate = Number(j.rate);
    if (j.quote !== "MNT" || !Number.isFinite(rate) || rate < 1500 || rate > 10_000) return null;
    return { rate: Math.round(rate * 100) / 100, date: String(j.date ?? "").slice(0, 10) };
  } catch {
    return null;
  }
}

export async function syncUsdRate(): Promise<FxResult> {
  if (!process.env.DATABASE_URL) return { ok: false, reason: "no database" };
  const fresh = await fetchOfficialUsdRate();
  if (!fresh) return { ok: false, reason: "rate unavailable" };

  const current = await db.siteSetting.findUnique({ where: { key: PRICING_KEYS.usdRate } });
  const prev = Number(current?.value ?? 0);
  // A jump of more than 15% in a day is far more likely a bad feed than a
  // real move; keep the old rate and let a person decide.
  if (prev > 0 && Math.abs(fresh.rate - prev) / prev > 0.15) {
    return { ok: false, reason: `suspicious jump ${prev} → ${fresh.rate}` };
  }

  const upsert = (key: string, value: string) =>
    db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  await upsert(PRICING_KEYS.usdRate, String(fresh.rate));
  await upsert(FX_META_KEYS.date, fresh.date);
  await upsert(FX_META_KEYS.source, "Монголбанк (албан ханш)");

  const changed = prev !== fresh.rate;
  if (changed) {
    await logActivity({
      action: "UPDATE",
      entity: "SiteSetting",
      summary: `USD ханш автоматаар шинэчлэгдсэн: ${prev || "—"} → ${fresh.rate} (${fresh.date})`,
    });
  }
  return { ok: true, rate: fresh.rate, date: fresh.date, changed };
}

export async function getFxMeta(): Promise<{ date: string | null; source: string | null }> {
  if (!process.env.DATABASE_URL) return { date: null, source: null };
  try {
    const rows = await db.siteSetting.findMany({ where: { key: { in: Object.values(FX_META_KEYS) } } });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return { date: map[FX_META_KEYS.date] ?? null, source: map[FX_META_KEYS.source] ?? null };
  } catch {
    return { date: null, source: null };
  }
}
