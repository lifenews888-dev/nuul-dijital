import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { SETTINGS_TAG } from "@/lib/settings";
import { DEFAULT_RATES, normalizeRates, type EstimateRates } from "@/lib/estimate";

/** SiteSetting key holding the admin-edited rate card (JSON). */
export const ESTIMATE_RATES_KEY = "estimateRates";

export async function readEstimateRates(): Promise<EstimateRates> {
  if (!process.env.DATABASE_URL) return DEFAULT_RATES;
  try {
    const row = await db.siteSetting.findUnique({ where: { key: ESTIMATE_RATES_KEY } });
    return row?.value ? normalizeRates(JSON.parse(row.value)) : DEFAULT_RATES;
  } catch {
    return DEFAULT_RATES;
  }
}

/** Cached for public pages; the admin save revalidates SETTINGS_TAG. */
export const getEstimateRates = unstable_cache(readEstimateRates, ["estimate-rates"], {
  tags: [SETTINGS_TAG],
  revalidate: 300,
});
