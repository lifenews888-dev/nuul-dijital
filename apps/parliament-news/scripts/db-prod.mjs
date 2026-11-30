/**
 * ҮЙЛДВЭРЛЭЛИЙН санд схем тавих / үр суулгах — үндсэн `.env`-д ХҮРЭХГҮЙ.
 *
 * ЯАГААД ТУСДАА ЗАМ ВЭ:
 *
 * `vitest.setup.ts` ба `packages/db-news`-ийн `db:*` тушаалууд БҮГД
 * монорепогийн үндсэн `.env`-ийг уншдаг. Supabase-ийн мөрийг тэр файлд
 * тавих нь хамгийн ойлгомжтой алхам мэт боловч тэр мөчөөс эхлэн
 * `pnpm test:db` нь ҮЙЛДВЭРЛЭЛИЙН мэдээн дээр ажиллаж, мөр устгана.
 * `db-guard` нь түүнийг барих боловч барих шаардлага гарах ёсгүй:
 * үйлдвэрлэлийн итгэмжлэл нь ӨӨР файлд, ӨӨР тушаалаар л ордог.
 *
 *   ../../.env                   → локал Docker. Хөгжүүлэлт ба тест.
 *   ../../.env.parlamentnews.prod → Supabase. ЗӨВХӨН энэ скрипт.
 *
 * `.env.production.local` гэж НЭРЛЭЭГҮЙ нь санаатай: тэр нэрийг Next
 * өөрөө ачаалдаг тул локал `next build` санамсаргүйгээр үйлдвэрлэлийн
 * санд холбогдох байсан.
 *
 * ХЭРЭГЛЭЭ:
 *   node scripts/db-prod.mjs check          зорилтыг харуулаад зогсоно
 *   node scripts/db-prod.mjs push --yes     схемийг тавина
 *   node scripts/db-prod.mjs seed --yes     үр суулгана
 *
 * `--accept-data-loss`-ыг ЭНД ХЭЗЭЭ Ч дамжуулахгүй. Prisma баганыг
 * устгах шаардлагатай гэж үзвэл зогсох ёстой — тэр зогсолт нь мэдээллээ
 * алдахаас сэргийлж байгаа хэрэг.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { adminEmailProblem, databaseTarget, sameDatabase } from "../lib/db-guard.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "../../..");
const PROD_ENV = resolve(ROOT, ".env.parlamentnews.prod");
const BASE_ENV = resolve(ROOT, ".env");

const [, , action, ...rest] = process.argv;
const confirmed = rest.includes("--yes");

function die(message) {
  console.error("\n" + message + "\n");
  process.exit(1);
}

/** `dotenv`-гүйгээр: энэ скрипт process.env-ийг БОХИРДУУЛАХГҮЙ байх ёстой. */
function parseEnv(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m || line.trimStart().startsWith("#")) continue;
    out[m[1]] = m[2].trim().replace(/^["'](.*)["']$/, "$1");
  }
  return out;
}

if (!["check", "push", "seed"].includes(action)) {
  die("Хэрэглээ: node scripts/db-prod.mjs <check|push|seed> [--yes]");
}

if (!existsSync(PROD_ENV)) {
  die(
    `Файл алга: ${PROD_ENV}\n\n` +
      "Supabase → Connect → ORM → Prisma дэх хоёр мөрийг ТЭНД хуулна:\n" +
      "  NEWS_DATABASE_URL=…6543…?pgbouncer=true\n" +
      "  NEWS_DIRECT_URL=…5432…\n\n" +
      "Үндсэн `.env`-ийг БҮҮ соль — тэр нь локал Docker ба тестийнх.",
  );
}

const prod = parseEnv(PROD_ENV);
const base = parseEnv(BASE_ENV);

const url = prod.NEWS_DATABASE_URL;
const direct = prod.NEWS_DIRECT_URL;
const target = databaseTarget(url);

if (target.kind === "none") die(`${PROD_ENV} дотор NEWS_DATABASE_URL алга.`);
if (target.kind === "unparseable") die("NEWS_DATABASE_URL нь задрахгүй байна.");
if (target.kind === "local") {
  die(
    "NEWS_DATABASE_URL нь ЛОКАЛ сан руу чиглэж байна.\n" +
      "Локал санд `pnpm --filter @nuul/db-news db:push`-ыг хэрэглэнэ.",
  );
}

/*
 * nuul.mn-ийн сан руу ХЭЗЭЭ Ч. Хоёулаа Supabase дээр, хоёулаа `postgres`
 * нэртэй тул нүдээр ялгахад андуурахад амархан.
 */
if (sameDatabase(url, base.DATABASE_URL)) {
  die(
    "ЗОГС: энэ нь nuul.mn-ийн өгөгдлийн сан.\n" +
      "Parliament News нь ТУСДАА Supabase project дээр байх ёстой.",
  );
}

if (!direct) {
  die("NEWS_DIRECT_URL алга. Prisma нь схем тавихдаа session pooler (5432) шаардана.");
}

const directTarget = databaseTarget(direct);
if (!sameDatabase(url, direct)) {
  die(
    "NEWS_DATABASE_URL ба NEWS_DIRECT_URL нь ӨӨР сан руу чиглэж байна:\n" +
      `  pooler: ${target.host}/${target.database}\n` +
      `  direct: ${directTarget.host}/${directTarget.database}`,
  );
}

/*
 * Үрийн шаардлагыг ХОЛБОГДОХООС ӨМНӨ шалгана. `seed.ts` нь ADMIN_EMAIL
 * байхгүй бол шиддэг боловч тэр нь клиент үүссэний дараа болдог —
 * алдааны мессеж нь Prisma-ийн хог дунд алдагдана.
 *
 * БАЙГАА эсэхийг биш, ХЭЛБЭРИЙГ нь шалгана. 2026-11-30: энэ мөрөнд
 * имэйлийн АРД нууц үг нэг зайгаар залгагдсаныг `seed.ts` бүхэлд нь
 * имэйл гэж үзэж хадгалсан. Үр амжилттай дуусч, админ нэвтэрч
 * чадахгүй болж, нууц үг нь өгөгдлийн санд ил хэвтсэн.
 */
if (action === "seed") {
  const problem = adminEmailProblem(prod.ADMIN_EMAIL);
  if (problem) {
    die(
      `${PROD_ENV}\n${problem}\n\n` +
        "  ADMIN_EMAIL=admin@parlamentnews.mn\n" +
        "  ADMIN_PASSWORD=…          (сонголттой)\n\n" +
        "ADMIN_PASSWORD өгвөл үр нь нууц үгийг ХЭВЛЭХГҮЙ. Өгөхгүй бол\n" +
        "санамсаргүй нууц үг үүсгээд терминалд НЭГ удаа хэвлэнэ.",
    );
  }
}

console.log("Зорилт:");
console.log(`  хост   ${target.host}`);
console.log(`  сан    ${target.database}`);
console.log(`  pooler порт ${new URL(url).port}, direct порт ${new URL(direct).port}`);
console.log(`  pgbouncer=true ${url.includes("pgbouncer=true") ? "байна" : "АЛГА — нэмнэ үү"}`);

if (action === "check") {
  console.log("\nзөвхөн шалгалт — юу ч өөрчлөөгүй.");
  process.exit(0);
}

if (!confirmed) {
  die(`«${action}» нь энэ санг ӨӨРЧИЛНӨ. Зөвшөөрөхдөө --yes нэмнэ.`);
}

/*
 * Файлын БҮХ түлхүүрийг дамжуулна, зөвхөн хоёр URL-ыг биш: `seed.ts` нь
 * `ADMIN_EMAIL` (заавал) ба `ADMIN_PASSWORD` (сонголттой) уншдаг.
 * Зөвхөн URL дамжуулбал үр нь алсын санд холбогдсоны ДАРАА л унана.
 */
const env = { ...process.env, ...prod, NEWS_DATABASE_URL: url, NEWS_DIRECT_URL: direct };

/*
 * `--skip-generate`: `db push` нь дараа нь Prisma Client-ийг ДАХИН
 * үүсгэхийг оролддог. Энэ нь үйлдвэрлэлийн санд ямар ч хамаагүй —
 * схем нь ижил тул клиент аль хэдийн зөв — харин Windows дээр
 * `next dev` ажиллаж байвал query engine-ийн DLL түгжээтэй байдаг тул
 * EPERM өгч, амжилттай push-ыг бүтэлгүй мэт харагдуулна.
 */
const argv =
  action === "push"
    ? [
        "--filter",
        "@nuul/db-news",
        "exec",
        "prisma",
        "db",
        "push",
        "--schema=prisma/schema.prisma",
        "--skip-generate",
      ]
    : ["--filter", "@nuul/db-news", "exec", "tsx", "prisma/seed.ts"];

console.log(`\npnpm ${argv.join(" ")}\n`);
const run = spawnSync("pnpm", argv, { cwd: ROOT, env, stdio: "inherit", shell: true });
process.exit(run.status ?? 1);
