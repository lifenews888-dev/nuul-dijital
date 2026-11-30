/**
 * Өгөгдлийн сангийн ЗОРИЛТЫГ ангилж, аюултай хослолыг зогсооно.
 *
 * `.mjs` байгаагийн шалтгаан: үүнийг ХОЁР газраас дууддаг —
 * `vitest.setup.ts` (TypeScript, Vite дамжуулдаг) ба
 * `scripts/db-prod.mjs` (жирийн Node, бүтээгч алхамгүй). `.ts` байсан бол
 * хоёр дахь нь `tsx` шаардана; логикийг хувилах нь түүнээс ч дор.
 *
 * ЗАРЧИМ: НОТЛОХ АРГАГҮЙ бол ЗӨВШӨӨРӨХГҮЙ. Задрахгүй мөрийг «локал биз
 * дээ» гэж тооцвол хамгаалалтын утга алга — тэр яг л тохиолдолд л
 * хүн алдаа гаргасан байдаг.
 */

/** Зөвхөн энэ хостууд нь хөгжүүлэгчийн машин дээрх сан гэж тооцогдоно. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]", "host.docker.internal"]);

/**
 * @typedef {{ kind: "none" | "local" | "remote" | "unparseable",
 *             host: string | null, database: string | null }} Target
 */

/**
 * Холболтын мөрийг ангилна. Хэрэглэгчийн нэр, нууц үгийг БУЦААХГҮЙ —
 * буцаах утга нь алдааны мессеж, логд ордог тул тэнд нууц зүйл байж
 * болохгүй.
 *
 * @param {string | undefined | null} url
 * @returns {Target}
 */
export function databaseTarget(url) {
  if (!url || !String(url).trim()) return { kind: "none", host: null, database: null };

  let parsed;
  try {
    parsed = new URL(String(url).trim());
  } catch {
    return { kind: "unparseable", host: null, database: null };
  }

  const host = (parsed.hostname || "").toLowerCase();
  if (!host) return { kind: "unparseable", host: null, database: null };

  const database = decodeURIComponent(parsed.pathname.replace(/^\//, "")) || null;

  return { kind: LOCAL_HOSTS.has(host) ? "local" : "remote", host, database };
}

/**
 * Тест нь ЗӨВХӨН локал сан дээр ажиллана.
 *
 * `.db.test.ts` файлууд нь мөр үүсгэж, устгадаг. Алсын сан руу
 * чиглүүлсэн тохиргоо нь — ихэвчлэн `db push` хийхийн тулд түр зуур
 * солисон мөр — үйлдвэрлэлийн мэдээг устгана. Холбогдохоос нь өмнө
 * зогсооно.
 *
 * @param {string | undefined | null} url
 */
export function assertTestDatabase(url) {
  const t = databaseTarget(url);

  if (t.kind === "none" || t.kind === "local") return;

  const where = t.kind === "unparseable" ? "задраагүй холболтын мөр" : t.host;

  throw new Error(
    `Тест АЛСЫН өгөгдлийн сан дээр ажиллахгүй: ${where}\n\n` +
      "`.db.test.ts` нь мөр үүсгэж, УСТГАДАГ. Үндсэн `.env` дэх\n" +
      "NEWS_DATABASE_URL нь локал Docker сан руу (127.0.0.1) чиглэх ёстой.\n" +
      "Үйлдвэрлэлийн санд схем тавихдаа `.env.production.local` ба\n" +
      "`pnpm db:push:prod`-ыг хэрэглэнэ — үндсэн `.env`-ийг битгий сольё.",
  );
}

/**
 * Хоёр холболтын мөр НЭГ САН руу чиглэж байна уу.
 *
 * Parliament News нь nuul.mn-ийн сангаас БҮРЭН тусдаа байх ёстой.
 * Хоёулаа Supabase дээр, хоёулаа `postgres` нэртэй тул нүдээр ялгахад
 * хялбархан андуурна — хост + сангийн нэрээр харьцуулна.
 *
 * @param {string | undefined | null} a
 * @param {string | undefined | null} b
 */
export function sameDatabase(a, b) {
  const x = databaseTarget(a);
  const y = databaseTarget(b);
  if (x.kind === "none" || y.kind === "none") return false;
  if (x.kind === "unparseable" || y.kind === "unparseable") return false;
  return x.host === y.host && x.database === y.database;
}

/**
 * `ADMIN_EMAIL` нь имэйл мөн үү. Асуудалгүй бол `null`.
 *
 * ЯАГААД ХЭРЭГТЭЙ ВЭ: `.env` файлын мөрөнд бүхэл утга нь нэг талбар
 * гэж үздэг. `ADMIN_EMAIL=hvn@site.mn нууцҮг` гэж бичвэл `seed.ts`
 * бүх мөрийг имэйл гэж авч, яг тэр чигээр нь хадгална. Үр нь амжилттай
 * дуусна, админ нь нэвтэрч чадахгүй, нууц үг нь имэйлийн талбарт ил
 * хэвтэнэ. Хэлбэрийг нь ХОЛБОГДОХООС ӨМНӨ барих нь гурвуулангаас
 * сэргийлнэ.
 *
 * Буцаах бичигт утгыг нь ХЭЗЭЭ Ч оруулахгүй: тэр нь нууц үг байж мэднэ,
 * алдааны бичиг нь лог руу ордог.
 *
 * @param {string | undefined | null} raw
 * @returns {string | null}
 */
export function adminEmailProblem(raw) {
  const value = (raw ?? "").trim();

  if (!value) return "ADMIN_EMAIL алга.";

  if (/\s/.test(value)) {
    return (
      "ADMIN_EMAIL дотор хоосон зай байна. Имэйлийн АРД өөр зүйл — " +
      "ихэвчлэн нууц үг — залгагдсан байх магадлалтай. Нууц үг нь " +
      "ТУСДАА ADMIN_PASSWORD мөрөнд орно (эсвэл хоосон орхивол үр нь " +
      "санамсаргүй нэгийг зохиож терминалд нэг удаа хэвлэнэ)."
    );
  }

  const parts = value.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1].includes(".") || /^[.]|[.]$/.test(parts[1])) {
    return "ADMIN_EMAIL нь имэйл хэлбэртэй биш (жишээ: admin@parlamentnews.mn).";
  }

  return null;
}
