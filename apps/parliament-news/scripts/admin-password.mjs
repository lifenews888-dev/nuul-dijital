/**
 * Редакцын админы НУУЦ ҮГ тавих ба SUPER эрх олгох.
 *
 * ЯАГААД ЭНЭ СКРИПТ БАЙНА ВЭ:
 *
 * Студид нууц үг солих хуудас БАЙХГҮЙ, хэрэглэгч үүсгэх ч боломжгүй
 * (`studio-admin.ts` нь зөвхөн `memberRole`-ыг солино). Үр нь байгаа
 * хэрэглэгчийн нууц үгэнд ЗОРИУД хүрдэггүй — дахин ажиллуулахад хүний
 * нууц үгийг чимээгүй солих нь аюултай. Тиймээс нууц үг мартагдвал
 * эсвэл эвдэрвэл системд буцаж орох ЦОРЫН ГАНЦ зам нь энэ.
 *
 * ХЭРЭГЛЭЭ (apps/parliament-news дотроос):
 *
 *   pnpm admin:prod  <имэйл> --yes        үйлдвэрлэл (Supabase)
 *   pnpm admin:local <имэйл> --yes        локал Docker
 *
 *   --from-env   нууц үгийг зохиохгүй, env файлын ADMIN_PASSWORD-ыг авна
 *                (тэгвэл юу ч ХЭВЛЭГДЭХГҮЙ)
 *
 * --yes-гүй бол ямар ч өөрчлөлт хийхгүй, зорилтоо л харуулна.
 *
 * НУУЦЛАЛ: зохиосон нууц үгийг ЗӨВХӨН энэ терминалд, НЭГ удаа хэвлэнэ.
 * Чат, тасалбар, лог руу бүү хуул. Зохиогчийн гар дээр ажиллуулах ёстой —
 * өөр хүний дэлгэц рүү хэвлүүлж болохгүй.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import bcrypt from "bcryptjs";
import { adminEmailProblem, databaseTarget, sameDatabase } from "../lib/db-guard.mjs";
import { generatePassword, passwordProblem } from "../lib/admin-password.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const APP = resolve(here, "..");
const ROOT = resolve(APP, "../..");
const CLIENT = resolve(ROOT, "packages/db-news/generated/client/index.js");

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith("--")));
const [email] = argv.filter((a) => !a.startsWith("--"));

const local = flags.has("--local");
const fromEnv = flags.has("--from-env");
const confirmed = flags.has("--yes");

function die(message) {
  console.error("\n" + message + "\n");
  process.exit(1);
}

/** `dotenv`-гүйгээр: энэ скрипт process.env-ийг БОХИРДУУЛАХГҮЙ. */
function parseEnv(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (line.trimStart().startsWith("#")) continue;
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^["'](.*)["']$/, "$1");
  }
  return out;
}

const problem = adminEmailProblem(email);
if (problem) {
  die(
    `${problem}\n\n` +
      "Хэрэглээ:\n" +
      "  pnpm admin:prod  sumkhuu@parlamentnews.mn --yes\n" +
      "  pnpm admin:local sumkhuu@parlamentnews.mn --yes",
  );
}
const wanted = email.trim().toLowerCase();

const ENV_FILE = local ? resolve(ROOT, ".env") : resolve(ROOT, ".env.parlamentnews.prod");
if (!existsSync(ENV_FILE)) die(`Файл алга: ${ENV_FILE}`);

const env = parseEnv(ENV_FILE);
const url = env.NEWS_DATABASE_URL;
const target = databaseTarget(url);

if (target.kind === "none") die(`${ENV_FILE} дотор NEWS_DATABASE_URL алга.`);
if (target.kind === "unparseable") die("NEWS_DATABASE_URL нь задрахгүй байна.");

/*
 * Зорилт нь ХҮЛЭЭСЭН төрөл мөн эсэх. Хоёр тийшээ барина: `--local`-оор
 * алсын санд хүрэх нь үйлдвэрлэлийн нууц үгийг мэдэлгүй солино, харин
 * `--local`-гүйгээр локал санд хүрэх нь «сольсон» гэж бодуулаад
 * үйлдвэрлэлийг хөндөөгүй үлдээнэ. Хоёулаа чимээгүй алддаг.
 */
if (local && target.kind !== "local") {
  die(`--local гэж дуудсан ч ${ENV_FILE} нь АЛСЫН сан руу чиглэж байна: ${target.host}`);
}
if (!local && target.kind === "local") {
  die(`${ENV_FILE} нь ЛОКАЛ сан руу чиглэж байна. Локалд --local нэмнэ.`);
}
if (!local && sameDatabase(url, parseEnv(resolve(ROOT, ".env")).DATABASE_URL)) {
  die("ЗОГС: энэ нь nuul.mn-ийн өгөгдлийн сан.");
}

const slug = (env.NEWS_TENANT_SLUG || "parlament").trim();

let password;
if (fromEnv) {
  const bad = passwordProblem(env.ADMIN_PASSWORD);
  if (bad) die(`${ENV_FILE}: ADMIN_PASSWORD — ${bad}`);
  password = env.ADMIN_PASSWORD;
} else {
  password = generatePassword();
}

console.log("Зорилт:");
console.log(`  файл   ${ENV_FILE}`);
console.log(`  хост   ${target.host}`);
console.log(`  сан    ${target.database}`);
console.log(`  tenant ${slug}`);
console.log(`  имэйл  ${wanted}`);
console.log(`  эрх    SUPER (идэвхтэй)`);
console.log(`  нууц үг ${fromEnv ? "ADMIN_PASSWORD-оос (хэвлэхгүй)" : "шинээр зохионо (нэг удаа хэвлэнэ)"}`);

if (!confirmed) die("Энэ нь нууц үгийг СОЛИНО. Зөвшөөрөхдөө --yes нэмнэ.");

const { PrismaClient } = await import(pathToFileURL(CLIENT).href);
const prisma = new PrismaClient({ datasources: { db: { url } } });

try {
  const tenant = await prisma.tenant.findFirst({ where: { slug } });
  if (!tenant) {
    die(
      `«${slug}» tenant энэ санд алга.\n\n` +
        "Эхлээд үрээ суулга: pnpm db:seed:prod --yes (эсвэл локалд db:seed).",
    );
  }

  const hash = await bcrypt.hash(password, 10);
  let user = await prisma.user.findFirst({ where: { email: wanted } });

  if (user) {
    await prisma.user.update({ where: { id: user.id }, data: { password: hash } });
    console.log(`\nхэрэглэгч: ${wanted} — нууц үг СОЛИГДЛОО`);
  } else {
    const name = (env.ADMIN_NAME || "").trim() || wanted.split("@")[0];
    user = await prisma.user.create({ data: { email: wanted, name, password: hash } });
    console.log(`\nхэрэглэгч: ${wanted} — ШИНЭЭР үүслээ (нэр «${name}»)`);
  }

  const member = await prisma.tenantMember.findFirst({
    where: { tenantId: tenant.id, userId: user.id },
  });

  if (!member) {
    await prisma.tenantMember.create({
      data: { tenantId: tenant.id, userId: user.id, role: "SUPER", active: true },
    });
    console.log("эрх: SUPER олголоо");
  } else if (member.role !== "SUPER" || !member.active) {
    await prisma.tenantMember.update({
      where: { id: member.id },
      data: { role: "SUPER", active: true },
    });
    console.log(`эрх: ${member.role}${member.active ? "" : " (идэвхгүй)"} → SUPER (идэвхтэй)`);
  } else {
    console.log("эрх: SUPER аль хэдийн байна");
  }

  if (!fromEnv) {
    console.log("\n  ⚠ Нууц үг — ЗӨВХӨН ОДОО харагдана:");
    console.log(`\n      ${wanted}\n      ${password}\n`);
    console.log("  Нууц үгийн сандаа хадгалаад энэ цонхоо хаа.");
    console.log("  Чат, тасалбар, лог руу бүү хуул.\n");
  }
} finally {
  await prisma.$disconnect();
}
