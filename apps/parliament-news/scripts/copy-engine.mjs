/**
 * Prisma-ийн query engine-ийг аппын дотор руу хуулна.
 *
 * ЯАГААД ХЭРЭГТЭЙ ВЭ (2026-11-30, анхны үйлдвэрлэлийн deploy):
 *
 * Prisma client нь `packages/db-news/generated/client` дотор үүсдэг ба
 * `next.config.js`-ийн `transpilePackages` түүнийг Next-ийн chunk дотор
 * багцалдаг. Багцлахад `libquery_engine-*.node` рүү чиглэсэн зам
 * тасардаг — Next нь import-оор дагасан файлыг л функц рүү хуулдаг
 * бөгөөд бинар файл import-оор дагагддаггүй. Үр дүнд нь build үед
 * урьдчилан бүтсэн хуудсууд ажиллаж, хүсэлт бүрт санд ханддаг хуудсууд
 * 500 буцаана:
 *
 *   PrismaClientInitializationError: Prisma Client could not locate the
 *   Query Engine for runtime "rhel-openssl-3.0.x".
 *
 * Prisma унахдаа хайсан хавтсуудаа жагсаадаг ба тэдгээрийн ЭХНИЙХ нь
 * `<аппын хавтас>/generated/client`. Энэ скрипт engine-ийг яг тийш
 * тавина; `next.config.js`-ийн `outputFileTracingIncludes` нь түүнийг
 * функц рүү дагуулна. ХОЁУЛАА хэрэгтэй — аль нэг нь дутвал 500 эхэлнэ.
 *
 * Хуулбар хийх зүйл олдоогүй бол ЧАНГААР унана: чимээгүй өнгөрөх нь
 * ажиллаж байгаа мэт харагдаад үйлдвэрлэл дээр л илэрнэ.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const APP = resolve(here, "..");
const FROM = resolve(APP, "../../packages/db-news/generated/client");
const TO = resolve(APP, "generated/client");

if (!existsSync(FROM)) {
  console.error(
    `\nPrisma-ийн клиент олдсонгүй: ${FROM}\n\n` +
      "Энэ скриптийг `prisma generate`-ийн ДАРАА ажиллуулна.\n",
  );
  process.exit(1);
}

/** `.node` нь engine, `schema.prisma`-г Prisma зарим замд уншдаг. */
const wanted = readdirSync(FROM).filter(
  (name) => name.endsWith(".node") || name === "schema.prisma",
);

const engines = wanted.filter((name) => name.endsWith(".node"));
if (engines.length === 0) {
  console.error(
    `\n${FROM} дотор нэг ч query engine (*.node) алга.\n\n` +
      "`binaryTargets`-ээ шалгана уу: Vercel дээр `rhel-openssl-3.0.x`\n" +
      "хэрэгтэй (packages/db-news/prisma/schema.prisma).\n",
  );
  process.exit(1);
}

mkdirSync(TO, { recursive: true });
for (const name of wanted) copyFileSync(join(FROM, name), join(TO, name));

console.log(`Prisma engine → generated/client: ${wanted.join(", ")}`);
