/**
 * Жинхэнэ `next build` — dev серверийг ХӨНДӨХГҮЙ.
 *
 * `tsc`, `lint`, unit тест гурвуулаа webpack ажиллуулдаггүй. Клиент
 * бүрэлдэхүүн `node:crypto` импортлох зэрэг алдаа тэднээс мултарч,
 * зөвхөн үйлдвэрлэлийн build дээр илэрдэг (2026-11-30-нд яг ингэж
 * болсон). Энэ нь түүнийг ЛОКАЛД барина.
 *
 * `.next-check` нь тусдаа хавтас тул ажиллаж буй `next dev`-ийн
 * `.next`-ийг эвдэхгүй.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * ХОЛБОЛТЫГ ХЯЗГААРЛАНА.
 *
 * `next build` нь хуудсуудыг зэрэгцээ урьдчилан бүтээдэг ба процесс бүр
 * Prisma-гийн өөрийн сантай. Локал Postgres нь 100 холболттой тул
 * «sorry, too many clients already» гэж унана — энэ нь кодын алдаа БИШ,
 * локал сангийн хязгаар. Vercel дээр pgbouncer (6543) энэ ажлыг хийдэг.
 *
 * Хязгаарыг ЗӨВХӨН энэ шалгалтад тавина: үндсэн `.env`-ийг хөндөхгүй,
 * тест, dev сервер хэвээрээ.
 */
const here = dirname(fileURLToPath(import.meta.url));
const ROOT_ENV = resolve(here, "../../../.env");

const KEY = /^\s*NEWS_DATABASE_URL\s*=\s*(.*)$/;

function limitedUrl() {
  if (!existsSync(ROOT_ENV)) return null;

  for (const line of readFileSync(ROOT_ENV, "utf8").split(/\r?\n/)) {
    const m = KEY.exec(line);
    if (!m) continue;

    const url = m[1].trim().replace(/^["'](.*)["']$/, "$1");
    if (!url) return null;
    if (url.includes("connection_limit")) return url;

    return `${url}${url.includes("?") ? "&" : "?"}connection_limit=4`;
  }
  return null;
}

const dbUrl = limitedUrl();

const run = spawnSync("pnpm", ["exec", "next", "build"], {
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    NEXT_DIST_DIR: ".next-check",
    ...(dbUrl ? { NEWS_DATABASE_URL: dbUrl } : {}),
  },
});

process.exit(run.status ?? 1);
