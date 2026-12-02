import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { SETTINGS_TAG } from "@/lib/settings";

/**
 * Brand-level settings the owner edits in /admin/settings without a deploy:
 * the social profiles shown in the footer, and the list of platforms Nuul has
 * built and runs itself (the proof behind the "own platforms" figure).
 */

export const SOCIAL_LINKS_KEY = "socialLinks";
export const OWN_PLATFORMS_KEY = "ownPlatforms";

/** Only the Facebook page is known to exist; every other network is added from the admin. */
export const DEFAULT_SOCIAL_LINKS: Record<string, string> = {
  facebook: "https://facebook.com/nuul.digital",
};

export type OwnPlatform = { name: string; description: string; url?: string };

export const DEFAULT_OWN_PLATFORMS: OwnPlatform[] = [
  { name: "BizPrint", description: "Хэвлэлийн онлайн захиалгын платформ" },
  { name: "eseller.mn", description: "Олон борлуулагчтай онлайн худалдааны төв", url: "https://eseller.mn" },
  { name: "Yria", description: "Бизнесийн AI чатбот (SaaS)", url: "https://yria.mn" },
  { name: "MenuGo", description: "Рестораны QR меню, захиалгын систем", url: "https://e-menugo.com" },
  { name: "Илгээмж", description: "Хүргэлт, логистикийн систем" },
  { name: "Prinity", description: "Хэвлэл, дизайны платформ" },
  { name: "MODU", description: "Модульчлагдсан тавилгын платформ" },
  { name: "Bizco.mn", description: "AI-аар төсөл, ТЭЗҮ бичих платформ" },
];

function parseLinks(raw: string | undefined | null): Record<string, string> | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const out: Record<string, string> = {};
    for (const [k, url] of Object.entries(v)) {
      if (typeof url === "string" && /^https?:\/\//i.test(url.trim())) out[k] = url.trim();
    }
    return out;
  } catch {
    return null;
  }
}

export function parsePlatforms(raw: string | undefined | null): OwnPlatform[] | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return null;
    return v
      .filter((p) => p && typeof p.name === "string" && p.name.trim())
      .map((p) => ({
        name: String(p.name).trim(),
        description: typeof p.description === "string" ? p.description.trim() : "",
        url: typeof p.url === "string" && /^https?:\/\//i.test(p.url.trim()) ? p.url.trim() : undefined,
      }));
  } catch {
    return null;
  }
}

async function readSetting(key: string): Promise<string | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const row = await db.siteSetting.findUnique({ where: { key } });
    return row?.value ?? null;
  } catch {
    return null;
  }
}

/** Social profiles for the footer. A saved (even empty) admin value replaces the default. */
export const getSocialLinks = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const raw = await readSetting(SOCIAL_LINKS_KEY);
    if (raw === null) return DEFAULT_SOCIAL_LINKS;
    return parseLinks(raw) ?? {};
  },
  ["brand-social-links"],
  { tags: [SETTINGS_TAG], revalidate: 3600 }
);

export const getOwnPlatforms = unstable_cache(
  async (): Promise<OwnPlatform[]> => {
    const raw = await readSetting(OWN_PLATFORMS_KEY);
    if (raw === null) return DEFAULT_OWN_PLATFORMS;
    return parsePlatforms(raw) ?? DEFAULT_OWN_PLATFORMS;
  },
  ["brand-own-platforms"],
  { tags: [SETTINGS_TAG], revalidate: 3600 }
);

/** Uncached reads for the admin form. */
export async function readBrandSettingsForAdmin(): Promise<{ social: Record<string, string>; platforms: OwnPlatform[] }> {
  const [s, p] = await Promise.all([readSetting(SOCIAL_LINKS_KEY), readSetting(OWN_PLATFORMS_KEY)]);
  return {
    social: s === null ? DEFAULT_SOCIAL_LINKS : parseLinks(s) ?? {},
    platforms: p === null ? DEFAULT_OWN_PLATFORMS : parsePlatforms(p) ?? DEFAULT_OWN_PLATFORMS,
  };
}
