import { db } from "@/lib/db";

export type BankSettings = {
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankIban: string;
};

const KEYS = ["bankName", "bankAccountName", "bankAccountNumber", "bankIban"] as const;

// No made-up account: until the admin enters the real one, nothing shows
// and buyers are told the details come separately.
const FALLBACK: BankSettings = {
  bankName: "",
  bankAccountName: "",
  bankAccountNumber: "",
  bankIban: "",
};

/** Sample values an earlier version shipped as defaults — never a real account. */
const PLACEHOLDER_ACCOUNTS = ["5000000000"];

/** Bank transfer details from SiteSetting (admin-editable). */
export async function getBankSettings(): Promise<BankSettings> {
  if (!process.env.DATABASE_URL) return FALLBACK;

  try {
    const rows = await db.siteSetting.findMany({
      where: { key: { in: [...KEYS] } },
    });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      bankName: map.bankName || FALLBACK.bankName,
      bankAccountName: map.bankAccountName || FALLBACK.bankAccountName,
      bankAccountNumber: map.bankAccountNumber || FALLBACK.bankAccountNumber,
      bankIban: map.bankIban || FALLBACK.bankIban,
    };
  } catch {
    return FALLBACK;
  }
}

export function isBankConfigured(settings: BankSettings): boolean {
  const n = settings.bankAccountNumber?.trim() ?? "";
  return Boolean(n && settings.bankAccountName?.trim() && !PLACEHOLDER_ACCOUNTS.includes(n) && !/^0+$/.test(n));
}