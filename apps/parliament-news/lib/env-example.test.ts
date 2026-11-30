import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * ЗАГВАР файлд ЖИНХЭНЭ итгэмжлэл БАЙЖ БОЛОХГҮЙ.
 *
 * Эдгээр нь git-д ХЯНАГДДАГ. `.env.parlamentnews.prod` нь ignore-д орсон
 * тул аюулгүй боловч хажууд нь байгаа `.env.parlamentnews.prod.example`
 * нь commit болдог. Хоёр нэрний ялгаа нь зөвхөн `.example`.
 *
 * Энэ нь онол биш. 2026-11-30-нд Supabase-ийн бүтэн холболтын мөр
 * нууц үгтэйгээ энэ файлын ТАЙЛБАР мөрөнд бичигдэж, улмаар commit
 * болсон. Нэг ч `KEY=` мөр өөрчлөгдөөгүй тул «утга хоосон эсэх»
 * төрлийн шалгуур түүнийг барихгүй байв.
 *
 * ЗӨВШӨӨРӨГДӨХ зүйл: локал байрлуулалтын жишээ утга
 * (`postgresql://parlament:parlament_local_dev@127.0.0.1:5447/…`).
 * Эдгээр нь зориуд commit хийгддэг — хөгжүүлэгчийн Docker савны гадна
 * ямар ч утгагүй.
 *
 * ТАТГАЛЗАХ зүйл: АЛСЫН хост руу чиглэсэн итгэмжлэл, мөн нууц үг шиг
 * өндөр энтропитой тэмдэгт — мөр нь `KEY=` байна уу, `#` тайлбар байна
 * уу гэдгээс үл хамааран.
 */

const repo = join(__dirname, "../../..");

const FILES = [
  ".env.parlamentnews.prod.example",
  "apps/parliament-news/.env.example",
  ".env.example",
];

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1", "host.docker.internal"];

/** `user:pass@host` хэлбэрийн холболтын мөр. */
const CONNECTION = /postgres(?:ql)?:\/\/[^\s"']*:[^\s"']*@([A-Za-z0-9._[\]-]+)/g;

/**
 * Нууц үг шиг тэмдэгт: том, жижиг үсэг БА тоо гурвуулаа нэг урт хэсэгт.
 *
 * Яагаад яг энэ гурав вэ: `aws-0-ap-southeast-1` (том үсэггүй),
 * `PostgreSQL` (тоогүй), `NEWS_DATABASE_URL` (жижиг үсэггүй),
 * `parlament_local_dev` (том үсэг, тоогүй) — бодит тайлбарт байдаг
 * зүйлс бүгд торддоггүй, харин хүний сонгосон нууц үг бараг үргэлж
 * гурвуулаа агуулдаг.
 */
const LONG_TOKEN = /[A-Za-z0-9@._%+-]{10,}/g;

function looksLikeSecret(token: string): boolean {
  return /[a-z]/.test(token) && /[A-Z]/.test(token) && /\d/.test(token);
}

describe.each(FILES)("%s", (rel) => {
  const path = join(repo, rel);
  const exists = existsSync(path);

  it("файл байрандаа байна", () => {
    expect(exists).toBe(true);
  });

  if (!exists) return;

  const lines = readFileSync(path, "utf8").split(/\r?\n/);

  it("алсын хост руу чиглэсэн холболтын мөр алга", () => {
    const hits: string[] = [];
    lines.forEach((line, i) => {
      for (const m of line.matchAll(CONNECTION)) {
        const host = m[1].toLowerCase();
        if (!LOCAL_HOSTS.includes(host)) hits.push(`${i + 1}-р мөр → ${host}`);
      }
    });
    expect(hits).toEqual([]);
  });

  it("нууц үг шиг тэмдэгт алга — тайлбарт ч", () => {
    const hits: string[] = [];
    lines.forEach((line, i) => {
      for (const token of line.match(LONG_TOKEN) ?? []) {
        if (looksLikeSecret(token)) hits.push(`${i + 1}-р мөр`);
      }
    });
    expect(hits).toEqual([]);
  });
});
