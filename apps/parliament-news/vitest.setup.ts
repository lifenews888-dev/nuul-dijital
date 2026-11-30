import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { assertTestDatabase } from "./lib/db-guard.mjs";

const here = dirname(fileURLToPath(import.meta.url));

config({ path: resolve(here, "../../.env") });

/**
 * Тест нь АЛСЫН сан дээр ажиллахгүй.
 *
 * `.db.test.ts` файлууд нь жинхэнэ мөр үүсгэж, УСТГАДАГ. Үндсэн `.env`
 * дэх `NEWS_DATABASE_URL`-ыг хэн нэгэн Supabase руу чиглүүлбэл — ихэвчлэн
 * `db push` хийхийн тулд түр зуур — дараагийн `pnpm test:db` нь
 * үйлдвэрлэлийн мэдээг устгана.
 *
 * Шалгуурыг ХОЛБОГДОХООС ӨМНӨ тавьж байгаа нь санаатай: Prisma-ийн
 * клиент нь эхний асуулга хүртэл холбогддоггүй тул «алдаа гарлаа» гэж
 * мэдэх үед аль хэдийн мөр устсан байна.
 */
assertTestDatabase(process.env.NEWS_DATABASE_URL);
